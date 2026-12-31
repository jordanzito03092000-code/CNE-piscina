-- PROPOSTA, NO APLICADA. Preparació física: rutines, prescripcions individuals, prerequisits i restriccions.
-- Va després d'acces.sql. Per desfer-ho: preparacio.down.sql. No toca cap taula que ja existeixi.
-- El catàleg s'escriu al codi, públic i sense dades de ningú, i se'n carrega aquí una còpia versionada (preparacio-cataleg.sql). Per decidir què es pot fer, mana la còpia del servidor, no el que digui l'app.
-- Cap pantalla no pot escriure al catàleg: només s'hi entra carregant el fitxer. L'entrenador responsable en signa les parts, i cada signatura val per a aquella versió.
-- Principi: el que es prescriu no es reescriu. Es tanca i se'n fa una de nova. Per això gairebé tot només admet afegir files.
-- No s'hi desa cap dada de salut: una restricció diu quin exercici no es fa, mai per què. No hi ha cap camp de text lliure sobre un nedador.
begin;

-- ── Registre d'exercicis ──
-- Què demana cada objectiu. Surt de shared/dosi.js.
create table public.prep_goals (
  k text primary key, presc boolean not null, int text not null default '' check (int in ('','carrega','velocitat')), rel text[] not null default '{}'
);
-- Cada canvi d'una fitxa és una versió nova. No se'n reescriu cap.
-- data: {nom, estat:'cataleg'|'candidata'|'retirada', com, no, h:{part:petjada}, req:[{k,o,t}], vars:{id:{com, obj:[objectius], aut, presc, sup:''|'adult'|'entrenador', exigeix:['mant'|'exc'|'assist']}}}
create table public.prep_catalog (
  ex text not null check (ex ~ '^[a-z0-9-]{1,40}$'),
  v int not null check (v > 0),
  data jsonb not null check (data ->> 'estat' in ('cataleg','candidata','retirada') and jsonb_typeof(data -> 'vars') = 'object' and jsonb_typeof(data -> 'req') = 'array' and jsonb_typeof(data -> 'h') = 'object'),
  created_at timestamptz not null default now(),
  primary key (ex, v)
);
-- Signatures de l'entrenador responsable, amb el dia que Nereu ho va revisar. Val l'última fila de cada part, i només per a la petjada que tenia.
create table public.prep_signs (
  id bigint generated always as identity primary key,
  ex text not null, v int not null,
  part text not null check (part in ('textos','permisos','animacio','biomecanica')),
  h text,                                                                -- la posa el servidor
  nereu_on date not null check (nereu_on <= current_date),
  ok boolean not null,                                                   -- false: es retira la validació
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  foreign key (ex, v) references public.prep_catalog (ex, v)
);
create index on public.prep_signs (ex, part, id desc);
-- Carrega el catàleg. Només ho pot fer qui administra la base de dades. Si una fitxa no ha canviat, no fa res.
create function public.prep_load(p_goals jsonb, p_cat jsonb) returns int language plpgsql set search_path = '' as $$
declare n int; begin
  insert into public.prep_goals (k, presc, int, rel) select x ->> 'k', (x ->> 'presc')::boolean, x ->> 'int', array(select jsonb_array_elements_text(x -> 'rel')) from jsonb_array_elements(p_goals) x
    on conflict (k) do update set presc = excluded.presc, int = excluded.int, rel = excluded.rel;
  insert into public.prep_catalog (ex, v, data) select e.key, coalesce(c.v, 0) + 1, e.value from jsonb_each(p_cat) e
    left join lateral (select v, data from public.prep_catalog where ex = e.key order by v desc limit 1) c on true where c.data is distinct from e.value;
  get diagnostics n = row_count; return n;
end $$;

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
  v int not null,                                                        -- versió de la fitxa que es va comprovar: si en canvien els textos o els permisos, es torna a mirar
  ok boolean not null,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  foreign key (ex, v) references public.prep_catalog (ex, v),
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
                                                                          -- L'app envia {ex, variant, v, obj, mode:'sol'|'adult'|'entrenador', dosi:{ser,q,u,per,des,resist,assist,rel,rir,capRep,capData,vel,mant,exc,fi}}. El nom, les consignes i les petjades els posa el servidor.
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

-- La versió vigent d'una fitxa, i si una versió anterior diu el mateix als textos, als permisos, als prerequisits i a les variants.
create function public.prep_cat(p_ex text) returns jsonb language sql stable security definer set search_path = '' as $$
  select data || jsonb_build_object('v', v) from public.prep_catalog where ex = p_ex order by v desc limit 1
$$;
create function public.prep_same(p_ex text, p_v int) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select data #> '{h,textos}' = c #> '{h,textos}' and data #> '{h,permisos}' = c #> '{h,permisos}' and data -> 'req' = c -> 'req' and data -> 'vars' = c -> 'vars' from public.prep_catalog, public.prep_cat(p_ex) c where ex = p_ex and v = p_v), false)
$$;
-- 0: les quatre parts signades per a la versió vigent. 1: en falta alguna. 2: s'ha retirat expressament.
create function public.prep_unsigned(p_ex text) returns int language sql stable security definer set search_path = '' as $$
  select coalesce(max(case when s.ok = false then 2 when s.ok and s.h = public.prep_cat(p_ex) -> 'h' ->> p.part then 0 else 1 end), 1)
  from unnest(array['textos','permisos','animacio','biomecanica']) p(part) left join lateral (select ok, h from public.prep_signs where ex = p_ex and part = p.part order by id desc limit 1) s on true
$$;
-- Permís vigent per a un exercici i una variant. Val l'última fila: si s'ha retirat, ha caducat o la fitxa ha canviat, ja no n'hi ha.
create function public.prep_allowed(p_key text, p_ex text, p_variant text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select ok and valid_until > current_date and public.prep_same(ex, v) from public.prep_checks where swimmer_key = p_key and ex = p_ex and kind = 'permis' and variant = p_variant order by id desc limit 1), false)
$$;
-- Prerequisits tècnics obligatoris que no consten com a superats.
create function public.prep_missing(p_key text, p_ex text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from jsonb_array_elements(public.prep_cat(p_ex) -> 'req') q where q ->> 'k' = 'tec' and (q ->> 'o')::boolean
    and not coalesce((select ok and public.prep_same(ex, v) from public.prep_checks where swimmer_key = p_key and ex = p_ex and kind = 'prerequisit' and ref = q ->> 't' order by id desc limit 1), false))
$$;
-- Un número o un interval [mínim, màxim]. El límit només atura errors d'escriptura: no és cap criteri esportiu.
create function public.prep_num(x jsonb, p_max numeric, p_enter boolean) returns boolean language sql immutable set search_path = '' as $$
  select case jsonb_typeof(x) when 'number' then (x #>> '{}')::numeric > 0 and (x #>> '{}')::numeric <= p_max and (not p_enter or (x #>> '{}')::numeric % 1 = 0)
    when 'array' then case when jsonb_array_length(x) in (1, 2) and not exists (select 1 from jsonb_array_elements(x) e where jsonb_typeof(e) <> 'number')
      then (x ->> 0)::numeric > 0 and (x ->> 0)::numeric <= (x ->> -1)::numeric and (x ->> -1)::numeric <= p_max and (not p_enter or ((x ->> 0)::numeric % 1 = 0 and (x ->> -1)::numeric % 1 = 0)) else false end
    else false end
$$;
-- Una dosi és vàlida si està sencera i és coherent amb l'objectiu. No compara amb els rangs orientatius: això ho avisa l'app i ho decideix l'entrenador.
create function public.prep_dose(d jsonb, p_goal text, p_need jsonb) returns text[] language plpgsql stable security definer set search_path = '' as $$
declare m text[] := '{}'; g public.prep_goals; k text; begin
  if jsonb_typeof(d) is distinct from 'object' then return '{DOSI}'; end if;
  select * into g from public.prep_goals where prep_goals.k = p_goal;
  if not found then return '{OBJECTIU}'; end if;  -- un objectiu que el registre no coneix no té manera de comprovar-se: no passa
  if coalesce(d ->> 'u', '') not in ('rep','s','min','resp','m','contacte') or not public.prep_num(d -> 'ser', 20, true) or not public.prep_num(d -> 'q', 999, false) then m := m || 'DOSI'::text;
  elsif (case jsonb_typeof(d -> 'ser') when 'array' then d #>> '{ser,-1}' else d ->> 'ser' end)::numeric > 1 and not public.prep_num(d -> 'des', 1800, false) then m := m || 'DESCANS'::text; end if;
  if coalesce(d ->> 'per', '') not in ('total','costat','cama','peu','braç','posició','sentit','cama i sentit') then m := m || 'PER'::text; end if;
  if coalesce(d ->> 'fi', '') not in ('quantitat','tecnica','velocitat','respiracio') then m := m || 'FI'::text; end if;  -- la fallada no hi és
  for k in select jsonb_array_elements_text(coalesce(p_need, '[]')) loop
    if (case when k = 'assist' then coalesce(d ->> k, '') = '' else not public.prep_num(d -> k, 999, false) end) then m := m || 'DOSI'::text; end if;
  end loop;
  -- Força màxima, hipertròfia i potència: incompleta no s'assigna. Les repeticions en reserva són opcionals, i zero és la fallada.
  if g.int = 'carrega' and (coalesce(d ->> 'resist', '') = '' or not coalesce(d ->> 'rel', '') = any (g.rel)) or g.int = 'velocitat' and coalesce(d ->> 'vel', '') = '' then m := m || 'INTENSITAT'::text; end if;
  if jsonb_typeof(d -> 'rir') is not null and jsonb_typeof(d -> 'rir') <> 'null' and coalesce(d ->> 'rir', '') !~ '^[1-9][0-9]?$' then m := m || 'RESERVA'::text; end if;
  return m;
end $$;
-- Tot el que impedeix fer un exercici, segons el registre del servidor. {} = es pot. p_nou: s'està prescrivint ara. Si no, és una prescripció ja feta i es mira si encara val.
create function public.prep_why(p_key text, i jsonb, p_nou boolean) returns text[] language plpgsql stable security definer set search_path = '' as $$
declare e text := i ->> 'ex'; c jsonb := public.prep_cat(e); va jsonb := c -> 'vars' -> (i ->> 'variant'); mo text := coalesce(i ->> 'mode', ''); s int; pr boolean; m text[] := '{}'; begin
  if c is null then return '{EXERCICI}'; end if;
  if va is null then return '{VARIANT}'; end if;
  if c ->> 'estat' <> 'cataleg' then m := m || 'NO_ES_AL_CATALEG'::text; end if;
  s := public.prep_unsigned(e); if s = 2 or p_nou and s > 0 then m := m || 'VALIDACIO'::text; end if;
  if (case when p_nou then i ->> 'v' is distinct from c ->> 'v' else not public.prep_same(e, (i ->> 'v')::int) end) then m := m || 'VERSIO'::text; end if;
  select presc into pr from public.prep_goals where k = i ->> 'obj';
  if pr is null or not coalesce(va -> 'obj' ? (i ->> 'obj'), false) then m := m || 'OBJECTIU'::text; end if;
  if mo not in ('sol','adult','entrenador') then m := m || 'MODE'::text;
  elsif (va ->> 'sup' = 'entrenador' or pr) and mo <> 'entrenador' or va ->> 'sup' = 'adult' and mo = 'sol' then m := m || 'SUPERVISIO'::text;
  elsif (va ->> 'aut')::boolean and mo <> 'entrenador' and not public.prep_allowed(p_key, e, i ->> 'variant') then m := m || 'PERMIS'::text; end if;
  if public.prep_missing(p_key, e) then m := m || 'PREREQUISIT'::text; end if;
  if public.prep_restricted(p_key, e) then m := m || 'RESTRICCIO'::text; end if;
  return m;
end $$;

-- En prescriure, el servidor ho torna a comprovar tot amb el seu registre i hi posa els textos vigents. El que l'app digui de permisos, noms o consignes no compta.
create function public.prep_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare i jsonb; c jsonb; va jsonb; m text[]; o jsonb := '[]'; begin
  if not public.can_swimmer(new.swimmer_key) then raise exception 'SENSE_PERMIS' using errcode = '42501'; end if;  -- abans de res, perquè els motius no expliquin res d'un nedador que no és seu
  for i in select x from jsonb_array_elements(new.items) x loop
    m := public.prep_why(new.swimmer_key, i, true); c := public.prep_cat(i ->> 'ex'); va := c -> 'vars' -> (i ->> 'variant');
    if va is not null then m := m || public.prep_dose(i -> 'dosi', i ->> 'obj', va -> 'exigeix'); end if;
    if cardinality(m) > 0 then raise exception '%', (select string_agg(z, ', ' order by n) from (select z, min(n) n from unnest(m) with ordinality u(z, n) group by z) q); end if;
    o := o || jsonb_build_object('ex', i -> 'ex', 'variant', i -> 'variant', 'v', c -> 'v', 'obj', i -> 'obj', 'mode', i -> 'mode', 'dosi', i -> 'dosi', 'nom', c -> 'nom', 'com', coalesce(va -> 'com', c -> 'com'), 'no', c -> 'no', 'h', c -> 'h');
  end loop;
  new.items := o;
  if new.replaces is not null then
    perform 1 from public.prep_prescriptions where id = new.replaces and swimmer_key = new.swimmer_key;
    if not found then raise exception 'SUBSTITUEIX'; end if;
    insert into public.prep_ends(prescription_id, ended_by) values (new.replaces, new.created_by) on conflict do nothing;
  end if;
  return new;
end $$;
-- Una signatura val per a la versió vigent i la fa l'entrenador responsable. Una candidata no es pot signar.
create function public.prep_sign_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare c jsonb := public.prep_cat(new.ex); begin
  if not public.is_head() then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if c is null then raise exception 'EXERCICI'; end if;
  new.h := c -> 'h' ->> new.part;
  if new.ok and new.v::text <> c ->> 'v' then raise exception 'VERSIO'; end if;
  if new.ok and (c ->> 'estat' <> 'cataleg' or new.h is null) then raise exception 'NO_ES_AL_CATALEG'; end if;
  return new;
end $$;
-- Un permís o un prerequisit ha de ser d'un exercici, una variant i una versió que existeixin. Retirar-lo sempre es pot.
create function public.prep_check_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare c jsonb := public.prep_cat(new.ex); va jsonb := c -> 'vars' -> new.variant; begin
  if not public.can_swimmer(new.swimmer_key) then raise exception 'SENSE_PERMIS' using errcode = '42501'; end if;
  if c is null then raise exception 'EXERCICI'; end if;
  if not new.ok then return new; end if;
  if new.v::text <> c ->> 'v' then raise exception 'VERSIO'; end if;
  if new.kind = 'permis' then
    if va is null then raise exception 'VARIANT'; end if;
    if va ->> 'sup' = 'entrenador' then raise exception 'SUPERVISIO'; end if;  -- cap permís no substitueix l'entrenador
  elsif not c -> 'req' @> jsonb_build_array(jsonb_build_object('k', 'tec', 't', new.ref)) then raise exception 'PREREQUISIT'; end if;
  return new;
end $$;
-- Aturar un exercici que no existeix no aturaria res: s'ha de dir.
create function public.prep_stop_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_swimmer(new.swimmer_key) then raise exception 'SENSE_PERMIS' using errcode = '42501'; end if;
  if new.ex <> '*' and public.prep_cat(new.ex) is null then raise exception 'EXERCICI'; end if; return new; end $$;
create trigger prep_sign_guard before insert on public.prep_signs for each row execute function public.prep_sign_guard();
create trigger prep_check_guard before insert on public.prep_checks for each row execute function public.prep_check_guard();
create trigger prep_stop_guard before insert on public.prep_restrictions for each row execute function public.prep_stop_guard();
create trigger prep_guard before insert on public.prep_prescriptions for each row execute function public.prep_guard();

alter table public.prep_goals enable row level security;
alter table public.prep_catalog enable row level security;
alter table public.prep_signs enable row level security;
alter table public.prep_routines enable row level security;
alter table public.prep_routine_versions enable row level security;
alter table public.prep_restrictions enable row level security;
alter table public.prep_checks enable row level security;
alter table public.prep_prescriptions enable row level security;
alter table public.prep_ends enable row level security;
revoke all on public.prep_goals, public.prep_catalog, public.prep_signs, public.prep_routines, public.prep_routine_versions, public.prep_restrictions, public.prep_checks, public.prep_prescriptions, public.prep_ends from anon, authenticated;
-- Llegir i afegir. Canviar o esborrar, no: ni l'entrenador pot reescriure una prescripció antiga.
grant select on public.prep_goals, public.prep_catalog, public.prep_signs, public.prep_routines, public.prep_routine_versions, public.prep_restrictions, public.prep_checks, public.prep_prescriptions, public.prep_ends to authenticated;
-- La data i la petjada les posa el servidor: no s'hi poden escriure.
grant insert (ex, v, part, nereu_on, ok, created_by) on public.prep_signs to authenticated;
grant insert (name, archived, created_by) on public.prep_routines to authenticated;
grant insert (routine_id, v, blocks, created_by) on public.prep_routine_versions to authenticated;
grant insert (swimmer_key, ex, active, created_by) on public.prep_restrictions to authenticated;
grant insert (swimmer_key, ex, kind, ref, variant, valid_until, v, ok, created_by) on public.prep_checks to authenticated;
grant insert (swimmer_key, routine_id, routine_v, items, accepted, starts_on, review_on, replaces, created_by) on public.prep_prescriptions to authenticated;
grant insert (prescription_id, ended_by) on public.prep_ends to authenticated;
grant update (name, archived) on public.prep_routines to authenticated;
create policy "llegir" on public.prep_goals for select to authenticated using (public.is_coach());
create policy "llegir" on public.prep_catalog for select to authenticated using (public.is_coach());
create policy "llegir" on public.prep_signs for select to authenticated using (public.is_coach());
create policy "signar" on public.prep_signs for insert to authenticated with check (public.is_head() and created_by = auth.uid());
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

-- El que veu el nedador: els seus exercicis vigents i prou. Sense rutina, objectiu, advertències ni qui ho ha posat, i sense res que ara tingui aturat.
-- Si un permís s'ha retirat o ha caducat, falta un prerequisit o la fitxa ha canviat, l'exercici queda en pausa, sense consignes ni quantitat. No passa sol a fer-se amb l'entrenador: ho ha de confirmar ell amb una prescripció nova.
create function public.my_prep() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(case when cardinality(w.m) > 0 then jsonb_build_object('ex', i -> 'ex', 'variant', i -> 'variant', 'nom', i -> 'nom', 'estat', 'pausat') else
      jsonb_build_object('ex', i -> 'ex', 'variant', i -> 'variant', 'nom', i -> 'nom', 'estat', 'vigent', 'com', i -> 'com', 'no', i -> 'no', 'mode', i ->> 'mode',
      'abans', (select coalesce(jsonb_agg(q ->> 't'), '[]') from jsonb_array_elements(public.prep_cat(i ->> 'ex') -> 'req') q where q ->> 'k' <> 'tec' and (q ->> 'o')::boolean),
      'dosi', jsonb_build_object('ser', i #> '{dosi,ser}', 'q', i #> '{dosi,q}', 'u', i #> '{dosi,u}', 'per', i #> '{dosi,per}', 'des', i #> '{dosi,des}', 'resist', i #> '{dosi,resist}', 'mant', i #> '{dosi,mant}', 'exc', i #> '{dosi,exc}', 'fi', i #> '{dosi,fi}')) end order by p.id, n), '[]')
  from public.prep_prescriptions p cross join lateral jsonb_array_elements(p.items) with ordinality x(i, n) cross join lateral (select public.prep_why(p.swimmer_key, i, false) m) w
  where p.swimmer_key = public.my_swimmer_id() and p.starts_on <= current_date and p.review_on > current_date
    and not exists (select 1 from public.prep_ends e where e.prescription_id = p.id)
    and not 'RESTRICCIO' = any (w.m)
$$;
-- Pot fer aquest exercici ara el nedador que ho pregunta? Si no, per què. Que una fitxa es vegi no vol dir que es pugui fer.
create function public.my_prep_can(p_ex text, p_variant text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); i jsonb; c jsonb := public.prep_cat(p_ex); va jsonb := c -> 'vars' -> p_variant; m text[]; begin
  if k is null then return '{"pot":false,"motius":["SENSE_FITXA"]}'; end if;
  select x.i into i from public.prep_prescriptions p cross join lateral jsonb_array_elements(p.items) x(i) where p.swimmer_key = k and x.i ->> 'ex' = p_ex and x.i ->> 'variant' = p_variant
    and p.starts_on <= current_date and p.review_on > current_date and not exists (select 1 from public.prep_ends e where e.prescription_id = p.id) order by p.id desc limit 1;
  if i is not null then m := public.prep_why(k, i, false);
  else m := public.prep_why(k, jsonb_build_object('ex', p_ex, 'variant', p_variant, 'v', c -> 'v', 'obj', va #> '{obj,0}', 'mode', 'sol'), true) || 'PRESCRIPCIO'::text; end if;
  return jsonb_build_object('pot', cardinality(m) = 0, 'mode', i ->> 'mode', 'motius', to_jsonb(m));
end $$;
-- Per a l'entrenador: quines prescripcions vigents han quedat en pausa, i per què.
create function public.prep_paused(p_key text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'ex', i -> 'ex', 'variant', i -> 'variant', 'motius', to_jsonb(w.m)) order by p.id, n), '[]')
  from public.prep_prescriptions p cross join lateral jsonb_array_elements(p.items) with ordinality x(i, n) cross join lateral (select public.prep_why(p.swimmer_key, i, false) m) w
  where public.can_swimmer(p_key) and p.swimmer_key = p_key and p.review_on > current_date and not exists (select 1 from public.prep_ends e where e.prescription_id = p.id) and cardinality(w.m) > 0
$$;
revoke all on function public.my_prep(), public.my_prep_can(text, text), public.prep_paused(text), public.prep_restricted(text, text), public.prep_allowed(text, text, text), public.prep_missing(text, text), public.prep_cat(text), public.prep_same(text, int), public.prep_unsigned(text),
  public.prep_num(jsonb, numeric, boolean), public.prep_dose(jsonb, text, jsonb), public.prep_why(text, jsonb, boolean), public.prep_load(jsonb, jsonb), public.prep_guard(), public.prep_sign_guard(), public.prep_check_guard(), public.prep_stop_guard() from public, anon, authenticated;
grant execute on function public.my_prep(), public.my_prep_can(text, text), public.prep_paused(text) to authenticated;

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
