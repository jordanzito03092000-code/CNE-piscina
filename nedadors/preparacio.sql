-- PROPOSTA, NO APLICADA. Preparació física: rutines, prescripcions individuals, prerequisits i restriccions.
-- Va després d'acces.sql. Per desfer-ho: preparacio.down.sql. No toca cap taula que ja existeixi.
-- El catàleg (famílies, fitxes, classificació, dosis, transferència, validacions) és al codi, públic i sense dades de ningú. Aquí només hi ha el que és del club o d'un nedador.
-- Principi: el que es prescriu no es reescriu. Es tanca i se'n fa una de nova. Per això gairebé tot només admet afegir files.
-- No s'hi desa cap dada de salut: una restricció diu quin exercici no es fa, mai per què. No hi ha cap camp de text lliure sobre un nedador.
begin;

-- Una rutina i les seves versions. Cada versió guarda la còpia de les fitxes i les petjades que tenia aquell dia (shared/versions.js, congela()).
create table public.prep_routines (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 80),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid()
);
create table public.prep_routine_versions (
  routine_id bigint not null references public.prep_routines on delete restrict,
  v int not null check (v > 0),
  blocks jsonb not null check (jsonb_typeof(blocks) = 'array' and jsonb_array_length(blocks) between 1 and 10 and pg_column_size(blocks) < 60000),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  primary key (routine_id, v)
);

-- Què no pot fer un nedador ara. Val l'última fila de cada exercici. Una prescripció no la pot saltar.
create table public.prep_restrictions (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  ex text not null check (ex ~ '^([a-z0-9-]{1,40}|\*)$'),               -- '*' = tot el treball en sec
  active boolean not null,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid()
);
create index on public.prep_restrictions (swimmer_key, ex, id desc);

-- Prerequisits tècnics comprovats per l'entrenador, i permís per fer un exercici sense ell. Val l'última fila.
-- El material, l'ancoratge, el terra i com es troba el nedador es miren cada dia i no es desen: només valen per a aquella sessió.
create table public.prep_checks (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  ex text not null check (ex ~ '^[a-z0-9-]{1,40}$'),
  kind text not null check (kind in ('prerequisit','permis')),
  ref text not null default '' check (char_length(ref) <= 120),         -- quin prerequisit, tal com surt a la fitxa
  variant text not null default '' check (variant ~ '^[a-zA-Z0-9-]{0,40}$'), -- un permís val per a una variant, no per a totes
  valid_until date,                                                      -- fins quan val el permís. Es retira afegint una fila amb ok = false
  h text not null check (h ~ '^[a-z0-9]{1,16}$'),                        -- petjada de la fitxa que es va comprovar: si canvia, es torna a mirar
  ok boolean not null,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  check ((kind = 'permis') = (ref = '')),
  check (kind <> 'permis' or not ok or valid_until is not null)
);
create index on public.prep_checks (swimmer_key, ex, id desc);

-- Prescripció individual: exercicis, dosi i mode de pràctica, congelats.
create table public.prep_prescriptions (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  routine_id bigint, routine_v int,                                      -- d'on surt, si ve d'una rutina
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 20 and pg_column_size(items) < 40000),
                                                                          -- [{ex, variant, obj, h:{petjades}, nom, com, no, dosi:{ser,q,u,per,des,resist,assist,rel,rir,capRep,capData,vel,mant,exc,fi}, mode:'sol'|'adult'|'entrenador', permis:true si cal autorització per fer-lo sense l'entrenador}]
  accepted jsonb not null default '[]' check (jsonb_typeof(accepted) = 'array' and pg_column_size(accepted) < 8000),
                                                                          -- advertències acceptades: [{regla, v, on, motiu, quan}]
  starts_on date not null default current_date,
  review_on date not null,                                               -- cap prescripció sense data de revisió. Arribat el dia, deixa de sortir
  replaces bigint references public.prep_prescriptions,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  foreign key (routine_id, routine_v) references public.prep_routine_versions (routine_id, v),
  check (review_on > starts_on and review_on <= starts_on + 120)
);
create index on public.prep_prescriptions (swimmer_key, id desc);
create table public.prep_ends (
  prescription_id bigint primary key references public.prep_prescriptions on delete cascade,
  ended_at timestamptz not null default now(),
  ended_by uuid not null default auth.uid()
);

create function public.prep_restricted(p_key text, p_ex text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(bool_or(active), false) from (select distinct on (ex) active from public.prep_restrictions where swimmer_key = p_key and ex in (p_ex, '*') order by ex, id desc) r
$$;

-- Permís vigent per a un exercici i una variant. Val l'última fila: si s'ha retirat o ha caducat, ja no n'hi ha.
create function public.prep_allowed(p_key text, p_ex text, p_variant text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select ok and valid_until > current_date from public.prep_checks where swimmer_key = p_key and ex = p_ex and kind = 'permis' and variant = p_variant order by id desc limit 1), false)
$$;

-- El servidor torna a comprovar el que no depèn del navegador: restriccions, unitats i forma de cada exercici.
create function public.prep_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare i jsonb;
begin
  for i in select x from jsonb_array_elements(new.items) x loop
    if coalesce(i ->> 'ex', '') !~ '^[a-z0-9-]{1,40}$' or jsonb_typeof(i -> 'h') is distinct from 'object' then raise exception 'EXERCICI'; end if;
    if coalesce(i #>> '{dosi,u}', '') not in ('rep','s','min','resp','m','contacte') or i #> '{dosi,q}' is null or i #> '{dosi,q}' = 'null' or i #> '{dosi,ser}' is null or i #> '{dosi,ser}' = 'null' then raise exception 'DOSI'; end if;
    if coalesce(i #>> '{dosi,per}', '') not in ('total','costat','cama','peu','braç','posició','sentit','cama i sentit') then raise exception 'PER'; end if;
    if coalesce(i #>> '{dosi,fi}', '') not in ('quantitat','tecnica','velocitat','respiracio') then raise exception 'FI'; end if;  -- la fallada no hi és
    if coalesce(i ->> 'obj', '') = '' or i ->> 'variant' is null then raise exception 'OBJECTIU'; end if;
    -- Força màxima, hipertròfia i potència: una prescripció incompleta no s'assigna. Les repeticions en reserva són opcionals, i zero és la fallada.
    if i ->> 'obj' in ('fm','hip') and (coalesce(i #>> '{dosi,resist}', '') = '' or coalesce(i #>> '{dosi,rel}', '') not in ('moderada','elevada') or i ->> 'obj' = 'fm' and i #>> '{dosi,rel}' <> 'elevada') then raise exception 'INTENSITAT'; end if;
    if i ->> 'obj' = 'pot' and coalesce(i #>> '{dosi,vel}', '') = '' then raise exception 'INTENSITAT'; end if;
    if coalesce(i #>> '{dosi,rir}', '1') !~ '^[1-9][0-9]?$' then raise exception 'RESERVA'; end if;
    if coalesce(i ->> 'mode', '') not in ('sol','adult','entrenador') then raise exception 'MODE'; end if;
    if jsonb_typeof(i -> 'permis') is distinct from 'boolean' then raise exception 'PERMIS'; end if;
    if (i ->> 'permis')::boolean and i ->> 'mode' <> 'entrenador' and not public.prep_allowed(new.swimmer_key, i ->> 'ex', i ->> 'variant') then raise exception 'PERMIS'; end if;
    if public.prep_restricted(new.swimmer_key, i ->> 'ex') then raise exception 'RESTRICCIO'; end if;
  end loop;
  if new.replaces is not null then
    perform 1 from public.prep_prescriptions where id = new.replaces and swimmer_key = new.swimmer_key;
    if not found then raise exception 'SUBSTITUEIX'; end if;
    insert into public.prep_ends(prescription_id, ended_by) values (new.replaces, new.created_by) on conflict do nothing;
  end if;
  return new;
end $$;
create trigger prep_guard before insert on public.prep_prescriptions for each row execute function public.prep_guard();

alter table public.prep_routines enable row level security;
alter table public.prep_routine_versions enable row level security;
alter table public.prep_restrictions enable row level security;
alter table public.prep_checks enable row level security;
alter table public.prep_prescriptions enable row level security;
alter table public.prep_ends enable row level security;
revoke all on public.prep_routines, public.prep_routine_versions, public.prep_restrictions, public.prep_checks, public.prep_prescriptions, public.prep_ends from anon, authenticated;
-- Llegir i afegir. Canviar o esborrar, no: ni l'entrenador pot reescriure una prescripció antiga.
grant select, insert on public.prep_routines, public.prep_routine_versions, public.prep_restrictions, public.prep_checks, public.prep_prescriptions, public.prep_ends to authenticated;
grant update (name, archived) on public.prep_routines to authenticated;
create policy "llegir" on public.prep_routines for select to authenticated using (public.is_coach());
create policy "afegir" on public.prep_routines for insert to authenticated with check (public.is_coach() and created_by = auth.uid());
create policy "nom i arxiu" on public.prep_routines for update to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "llegir" on public.prep_routine_versions for select to authenticated using (public.is_coach());
create policy "afegir" on public.prep_routine_versions for insert to authenticated with check (public.is_coach() and created_by = auth.uid());
create policy "llegir" on public.prep_restrictions for select to authenticated using (public.can_swimmer(swimmer_key));
create policy "afegir" on public.prep_restrictions for insert to authenticated with check (public.can_swimmer(swimmer_key) and created_by = auth.uid());
create policy "llegir" on public.prep_checks for select to authenticated using (public.can_swimmer(swimmer_key));
create policy "afegir" on public.prep_checks for insert to authenticated with check (public.can_swimmer(swimmer_key) and created_by = auth.uid());
create policy "llegir" on public.prep_prescriptions for select to authenticated using (public.can_swimmer(swimmer_key));
create policy "afegir" on public.prep_prescriptions for insert to authenticated with check (public.can_swimmer(swimmer_key) and created_by = auth.uid());
create policy "llegir" on public.prep_ends for select to authenticated using (exists (select 1 from public.prep_prescriptions p where p.id = prescription_id));
create policy "afegir" on public.prep_ends for insert to authenticated with check (ended_by = auth.uid() and exists (select 1 from public.prep_prescriptions p where p.id = prescription_id));

-- El que veu el nedador: els seus exercicis vigents i prou. Sense rutina, objectiu, advertències ni qui ho ha posat, i sense res que ara tingui restringit.
create function public.my_prep() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('ex', i -> 'ex', 'variant', i -> 'variant', 'nom', i -> 'nom', 'com', i -> 'com', 'no', i -> 'no', 
      -- Si el permís s'ha retirat o ha caducat, passa a ser només amb l'entrenador.
      'mode', case when (i ->> 'permis')::boolean and not public.prep_allowed(p.swimmer_key, i ->> 'ex', i ->> 'variant') then 'entrenador' else i ->> 'mode' end,
      'dosi', jsonb_build_object('ser', i #> '{dosi,ser}', 'q', i #> '{dosi,q}', 'u', i #> '{dosi,u}', 'per', i #> '{dosi,per}', 'des', i #> '{dosi,des}', 'resist', i #> '{dosi,resist}', 'mant', i #> '{dosi,mant}', 'exc', i #> '{dosi,exc}', 'fi', i #> '{dosi,fi}')) order by p.id, n), '[]')
  from public.prep_prescriptions p cross join lateral jsonb_array_elements(p.items) with ordinality x(i, n)
  where p.swimmer_key = public.my_swimmer_id() and p.starts_on <= current_date and p.review_on > current_date
    and not exists (select 1 from public.prep_ends e where e.prescription_id = p.id)
    and not public.prep_restricted(p.swimmer_key, i ->> 'ex')
$$;
revoke all on function public.my_prep(), public.prep_restricted(text, text), public.prep_allowed(text, text, text), public.prep_guard() from public, anon, authenticated;
grant execute on function public.my_prep() to authenticated;

-- Dret de supressió: si s'esborra l'últim compte d'un nedador, s'esborra tot el que és seu.
create function public.prep_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.prep_prescriptions where swimmer_key = old.swimmer_id;
    delete from public.prep_checks where swimmer_key = old.swimmer_id;
    delete from public.prep_restrictions where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;
revoke all on function public.prep_cleanup() from public, anon, authenticated;
create trigger prep_cleanup after delete on public.profiles for each row execute function public.prep_cleanup();
commit;
