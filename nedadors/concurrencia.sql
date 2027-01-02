-- PROPOSTA, tercera revisió (2027-01-02), amb el segon dictamen de Nereu sobre la LAB v2.4. NO aplicada. Cal l'autorització expressa de l'entrenador responsable.
-- Objectius, preferències i accés: dos mòbils poden escriure alhora, o tard, sense desfer el que ha fet un altre. Ordre i comprovacions: CONCURRENCIA.md.
--  · Tot s'escriu amb funcions del servidor. Cap app no toca les taules directament: les versions antigues llegeixen, però no hi poden escriure.
--  · Cada camp té un número de revisió. Qui escriu diu quina revisió veia. Si ja no és aquella, no es canvia res i rep com ha quedat.
--  · Repetir una petició no fa res. Una petició vella no desfà mai una decisió posterior, encara que el valor hagi tornat al d'abans.
-- No esborra cap dada. Es pot tornar a aplicar després de concurrencia.down.sql: no canvia cap identificador que ja existeixi.
begin;
set local lock_timeout = '5s';
do $$ begin if exists (select 1 from pg_trigger where tgname = 'goal_guarda' and not tgisinternal) then raise exception 'JA_APLICADA'; end if; end $$;
-- Mentre dura, ningú no hi escriu. Quan acaba, les escriptures antigues ja no tenen permís.
lock table public.swimmer_goals, public.event_prefs in share row exclusive mode;

-- ── Abans de tocar res: estructura, tipus i nuls ──
do $$ declare n int; begin
  select count(*) into n from public.swimmer_goals g where jsonb_typeof(g.steps) is distinct from 'array'; if n > 0 then raise exception 'OBJECTIUS_MALFORMATS: %', n; end if;
  select count(*) into n from public.swimmer_goals g, jsonb_array_elements(g.steps) x where jsonb_typeof(x) is distinct from 'object'; if n > 0 then raise exception 'PASSOS_MALFORMATS: %', n; end if;
  select count(*) into n from public.swimmer_goals g, jsonb_array_elements(g.steps) x where jsonb_typeof(x -> 't') is distinct from 'string' or char_length(btrim(x ->> 't')) not between 1 and 120
    or coalesce(x ->> 'n', 'si') not in ('si', 'mig', 'no') or coalesce(jsonb_typeof(x -> 'e'), 'null') not in ('boolean', 'null') or coalesce(x ->> 'id', 'aaaaaaaaaaaa') !~ '^[0-9a-f]{12}$'; if n > 0 then raise exception 'PASSOS_MALFORMATS: %', n; end if;
  select count(*) into n from (select 1 from public.swimmer_goals g, jsonb_array_elements(g.steps) x where x ? 'id' group by g.id, x ->> 'id' having count(*) > 1) d; if n > 0 then raise exception 'PASSOS_REPETITS: %', n; end if;
  select count(*) into n from public.event_prefs p, jsonb_each(p.prefs) x where x.value not in ('"v"', '"i"', '"n"'); if n > 0 then raise exception 'PREFERENCIES_MALFORMADES: %', n; end if;
end $$;

-- ── Objectius: identificador de cada pas i revisió de cada camp ──
-- Pas: {id, t, n, nd, nr, e, ed, er}. nr i er: quantes vegades han canviat la percepció (n) i la confirmació (e).
-- Un identificador que ja hi era es conserva. Les revisions pugen: si mentrestant hi havia escrit una app antiga, ningú no continua amb el que veia abans.
update public.swimmer_goals g set steps = (select jsonb_agg(x || jsonb_build_object('id', coalesce(x ->> 'id', left(replace(gen_random_uuid()::text, '-', ''), 12)), 'nr', coalesce((x ->> 'nr')::int, 0) + 1, 'er', coalesce((x ->> 'er')::int, 0) + 1) order by o)
  from jsonb_array_elements(g.steps) with ordinality q(x, o)) where jsonb_array_length(g.steps) > 0;
alter table public.swimmer_goals add column if not exists estat_rev int not null default 0;
alter table public.swimmer_goals add column if not exists ref uuid;       -- el posa el mòbil en crear-lo: enviar-ho dues vegades no en fa dos
create unique index if not exists swimmer_goals_ref on public.swimmer_goals (ref);
update public.swimmer_goals set estat_rev = estat_rev + 1;

-- Guarda de la taula. Val per a tothom, també per a les funcions i l'administració.
create function public.goal_guarda() returns trigger language plpgsql set search_path = '' as $$
declare i int; a jsonb; b jsonb; o jsonb := '[]'; avui date := (now() at time zone 'Europe/Andorra')::date;
begin
  if jsonb_typeof(new.steps) is distinct from 'array' then raise exception 'PAS'; end if;
  if tg_op = 'INSERT' then
    -- Un objectiu neix actiu, sense respostes ni confirmacions.
    if new.status is distinct from 'actiu' then raise exception 'TRANSICIO'; end if;
    for b in select x from jsonb_array_elements(new.steps) with ordinality q(x, k) order by k loop
      if jsonb_typeof(b) is distinct from 'object' or jsonb_typeof(b -> 't') is distinct from 'string' or char_length(btrim(b ->> 't')) not between 1 and 120 then raise exception 'PAS'; end if;
      o := o || jsonb_build_array(jsonb_build_object('id', left(replace(gen_random_uuid()::text, '-', ''), 12), 't', btrim(b ->> 't'), 'nr', 0, 'er', 0));
    end loop;
    new.steps := o; new.estat_rev := 0; return new;
  end if;
  if old.status = 'arxivat' then raise exception 'ARXIVAT'; end if;
  if new.swimmer_key is distinct from old.swimmer_key or new.ref is distinct from old.ref then raise exception 'CAMP'; end if;
  if jsonb_array_length(new.steps) <> jsonb_array_length(old.steps) then raise exception 'PAS'; end if;
  for i in 0 .. jsonb_array_length(new.steps) - 1 loop
    a := old.steps -> i; b := new.steps -> i;
    if b ->> 't' is distinct from a ->> 't' or b ->> 'id' is distinct from a ->> 'id' then raise exception 'PAS'; end if;
    if coalesce(b ->> 'n', 'si') not in ('si', 'mig', 'no') or coalesce(b ->> 'e', 'true') <> 'true' then raise exception 'VALOR'; end if;
    -- Dia i revisió els posa el servidor, i només si el camp canvia. Cap altra clau no hi entra.
    if b ->> 'n' is distinct from a ->> 'n' then a := a || jsonb_build_object('n', b -> 'n', 'nd', avui, 'nr', coalesce((a ->> 'nr')::int, 0) + 1); end if;
    if b ->> 'e' is distinct from a ->> 'e' then a := a || jsonb_build_object('e', b -> 'e', 'ed', case when b ->> 'e' = 'true' then avui end, 'er', coalesce((a ->> 'er')::int, 0) + 1); end if;
    o := o || jsonb_build_array(a);
  end loop;
  if new.status is distinct from old.status then
    if not ((old.status = 'actiu' and new.status in ('assolit', 'arxivat')) or (old.status = 'assolit' and new.status in ('actiu', 'arxivat'))) then raise exception 'TRANSICIO'; end if;
    new.estat_rev := old.estat_rev + 1;
  else new.estat_rev := old.estat_rev; end if;
  new.steps := o; new.updated_at := now(); new.updated_by := auth.uid();
  return new;
end $$;
create trigger goal_guarda before insert or update on public.swimmer_goals for each row execute function public.goal_guarda();

-- ── Històric: des de quin compte es va canviar què i quan. Ningú no el pot canviar des de les apps ──
-- «compte del nedador» vol dir això i prou: el comparteixen el nedador i la família, i no se sap quin dels dos ho ha fet.
-- Sense clau forana a propòsit: si s'elimina un objectiu, l'històric es queda i hi consta. concurrencia.down.sql tampoc no l'esborra.
create table if not exists public.swimmer_goal_log (
  id bigint generated always as identity primary key,
  goal_id bigint not null,
  swimmer_key text not null,
  at timestamptz not null default clock_timestamp(),
  by uuid default auth.uid(),
  canal text not null check (canal in ('entrenador', 'compte del nedador', 'administració')),
  que text not null check (que in ('creat', 'percepcio', 'confirmacio', 'estat', 'eliminat')),
  pas_id text,
  pas text,                                                              -- text del pas; a «creat» i «eliminat», el títol de l'objectiu
  abans text,
  ara text,
  rev int                                                                -- revisió que en queda
);
create index if not exists swimmer_goal_log_goal on public.swimmer_goal_log (goal_id, at);
create index if not exists swimmer_goal_log_key on public.swimmer_goal_log (swimmer_key);
alter table public.swimmer_goal_log enable row level security;
revoke all on public.swimmer_goal_log from public, anon, authenticated;
grant select on public.swimmer_goal_log to authenticated;
drop policy if exists "entrenadors llegeixen" on public.swimmer_goal_log;
create policy "entrenadors llegeixen" on public.swimmer_goal_log for select to authenticated using (public.is_coach() and public.can_swimmer(swimmer_key));

create or replace function public.goal_log() returns trigger language plpgsql security definer set search_path = '' as $$
declare i int; a jsonb; b jsonb; c text := case when auth.uid() is null then 'administració' when public.is_coach() then 'entrenador' else 'compte del nedador' end;
begin
  if tg_op = 'INSERT' then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, canal, que, pas, ara, rev) values (new.id, new.swimmer_key, c, 'creat', new.title, new.status, new.estat_rev); return null;
  elsif tg_op = 'DELETE' then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, canal, que, pas, abans, rev) values (old.id, old.swimmer_key, c, 'eliminat', old.title, old.status, old.estat_rev); return null;
  end if;
  if new.status is distinct from old.status then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, canal, que, abans, ara, rev) values (new.id, new.swimmer_key, c, 'estat', old.status, new.status, new.estat_rev);
  end if;
  for i in 0 .. greatest(jsonb_array_length(new.steps), jsonb_array_length(old.steps)) - 1 loop
    a := old.steps -> i; b := new.steps -> i;
    if a ->> 'n' is distinct from b ->> 'n' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, canal, que, pas_id, pas, abans, ara, rev) values (new.id, new.swimmer_key, c, 'percepcio', coalesce(a ->> 'id', b ->> 'id'), coalesce(a ->> 't', b ->> 't'), a ->> 'n', b ->> 'n', (b ->> 'nr')::int); end if;
    if a ->> 'e' is distinct from b ->> 'e' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, canal, que, pas_id, pas, abans, ara, rev) values (new.id, new.swimmer_key, c, 'confirmacio', coalesce(a ->> 'id', b ->> 'id'), coalesce(a ->> 't', b ->> 't'), a ->> 'e', b ->> 'e', (b ->> 'er')::int); end if;
  end loop;
  return null;
end $$;
drop trigger if exists goal_log on public.swimmer_goals;
create trigger goal_log after insert or update or delete on public.swimmer_goals for each row execute function public.goal_log();

-- ── Funcions d'objectius ──
-- Una autorització només val si el servidor diu que sí: un resultat nul és un no (is distinct from true).
-- Totes tornen {result: 'ok' | 'conflicte', goal | steps}. En un conflicte no s'ha canviat res.
create function public.goal_crea(p_ref uuid, p_key text, p_kind text, p_title text, p_ev text, p_target numeric, p_passos jsonb, p_revisio date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals;
begin
  if public.is_coach() is distinct from true or public.can_swimmer(p_key) is distinct from true then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if p_ref is null or p_key is null or jsonb_typeof(p_passos) is distinct from 'array' then raise exception 'VALOR'; end if;
  insert into public.swimmer_goals (ref, swimmer_key, kind, title, ev, target, steps, review_on, updated_by)
    values (p_ref, p_key, p_kind, btrim(p_title), p_ev, p_target, coalesce((select jsonb_agg(jsonb_build_object('t', x) order by o) from jsonb_array_elements(p_passos) with ordinality q(x, o)), '[]'), p_revisio, auth.uid())
    on conflict (ref) do nothing returning * into g;
  if g.id is null then select * into g from public.swimmer_goals where ref = p_ref and swimmer_key = p_key; if not found then raise exception 'VALOR'; end if; end if;
  return jsonb_build_object('result', 'ok', 'goal', to_jsonb(g) - 'updated_by');
end $$;

-- p_val és el que ha de quedar, no «el contrari d'ara». p_rev és la revisió (er) que veia l'entrenador.
create function public.goal_confirma(p_id bigint, p_pas text, p_val boolean, p_rev int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals; i int; r text := 'ok';
begin
  if public.is_coach() is distinct from true then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if p_id is null or p_pas is null or p_val is null or p_rev is null then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or public.can_swimmer(g.swimmer_key) is distinct from true then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  select o - 1 into i from jsonb_array_elements(g.steps) with ordinality q(x, o) where x ->> 'id' = p_pas;
  if i is null then raise exception 'PAS'; end if;
  if coalesce(g.steps -> i ->> 'e', 'false') <> p_val::text then
    if g.status = 'arxivat' or (g.steps -> i ->> 'er')::int is distinct from p_rev then r := 'conflicte';
    else update public.swimmer_goals set steps = jsonb_set(steps, array[i::text, 'e'], case when p_val then 'true'::jsonb else 'null'::jsonb end) where id = p_id returning * into g; end if;
  end if;
  return jsonb_build_object('result', r, 'goal', to_jsonb(g) - 'updated_by');
end $$;

-- Actiu i assolit van d'un a l'altre o s'arxiven. Arxivat és final.
create function public.goal_estat(p_id bigint, p_a text, p_rev int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals; r text := 'ok';
begin
  if public.is_coach() is distinct from true then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if p_id is null or p_rev is null or p_a is null or p_a not in ('actiu', 'assolit', 'arxivat') then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or public.can_swimmer(g.swimmer_key) is distinct from true then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if g.status <> p_a then
    if g.status = 'arxivat' or g.estat_rev is distinct from p_rev then r := 'conflicte';
    else update public.swimmer_goals set status = p_a where id = p_id returning * into g; end if;
  end if;
  return jsonb_build_object('result', r, 'goal', to_jsonb(g) - 'updated_by');
end $$;

-- Com es veu un pas, des del compte del nedador. p_rev és la revisió (nr) que tenia a la pantalla.
create function public.goal_percep(p_id bigint, p_pas text, p_val text, p_rev int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); g public.swimmer_goals; i int; r text := 'ok';
begin
  if k is null or public.is_coach() is distinct from false then raise exception 'SENSE_FITXA' using errcode = '42501'; end if;
  if p_id is null or p_pas is null or p_rev is null or (p_val is not null and p_val not in ('si', 'mig', 'no')) then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id and swimmer_key = k and status = 'actiu' for update;
  if not found then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  select o - 1 into i from jsonb_array_elements(g.steps) with ordinality q(x, o) where x ->> 'id' = p_pas;
  if i is null then raise exception 'PAS'; end if;
  if g.steps -> i ->> 'n' is distinct from p_val then
    if (g.steps -> i ->> 'nr')::int is distinct from p_rev then r := 'conflicte';
    else update public.swimmer_goals set steps = jsonb_set(steps, array[i::text, 'n'], coalesce(to_jsonb(p_val), 'null'::jsonb)) where id = p_id returning * into g; end if;
  end if;
  return jsonb_build_object('result', r, 'steps', g.steps);
end $$;
-- La de les apps antigues, per posició, no diu què veia qui l'envia. No es pot fer segura: ja no escriu res i demana actualitzar.
create or replace function public.goal_percep(p_id bigint, p_step int, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin raise exception 'Actualitza l''app: tanca-la del tot i torna-la a obrir.' using errcode = 'P0001', hint = 'ACTUALITZA'; end $$;

-- ── Calendari oficial ──
-- Quines competicions i proves existeixen. Surt de la federació; aquí no hi ha cap nedador. Només l'actualitza la coordinació, o l'administració.
-- La planificació del grup (train_plans), la convocatòria (comp_convocatories) i les preferències (event_prefs) són a part i cadascuna té qui la porta.
create table if not exists public.comp_calendari (
  ev text primary key check (char_length(ev) between 1 and 60),
  estat text not null default 'oberta' check (estat in ('oberta', 'ajornada', 'cancellada')),
  fins date not null,                                                    -- últim dia per dir què es vol nedar
  proves text[] not null check (cardinality(proves) between 1 and 120),  -- «100|Lliure»
  versio int not null default 1,                                         -- puja quan canvia el programa o l'estat
  font_at timestamptz not null,                                          -- de quan és la lectura de la federació
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.comp_calendari_log (
  id bigint generated always as identity primary key, at timestamptz not null default clock_timestamp(), by uuid default auth.uid(),
  ev text not null, versio int not null, estat text not null, fins date not null, proves text[] not null, font_at timestamptz not null);
alter table public.comp_calendari enable row level security;
alter table public.comp_calendari_log enable row level security;
revoke all on public.comp_calendari, public.comp_calendari_log from public, anon, authenticated;   -- només s'hi arriba amb les funcions
create or replace function public.cal_guarda() returns trigger language plpgsql set search_path = '' as $$
begin
  new.versio := old.versio + case when (new.proves, new.estat) is distinct from (old.proves, old.estat) then 1 else 0 end;
  if (new.fins, new.proves, new.estat) is distinct from (old.fins, old.proves, old.estat) then new.updated_at := now(); new.updated_by := auth.uid(); end if;
  return new;
end $$;
create or replace function public.cal_log() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or (new.fins, new.proves, new.estat) is distinct from (old.fins, old.proves, old.estat) then
    insert into public.comp_calendari_log (ev, versio, estat, fins, proves, font_at) values (new.ev, new.versio, new.estat, new.fins, new.proves, new.font_at); end if;
  return null;
end $$;
drop trigger if exists cal_guarda on public.comp_calendari;
drop trigger if exists cal_log on public.comp_calendari;
create trigger cal_guarda before update on public.comp_calendari for each row execute function public.cal_guarda();
create trigger cal_log after insert or update on public.comp_calendari for each row execute function public.cal_log();

-- p_at: de quan és la lectura. Una lectura més antiga, o la mateixa, no canvia res: una app vella no pot restaurar un programa obsolet.
-- No treu cap competició ni en canvia l'estat: que falti al web no vol dir que s'hagi cancel·lat.
create function public.calendari_posa(p_at timestamptz, p_rows jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if public.is_head() is distinct from true then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if p_at is null or p_at > now() + interval '10 minutes' or jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 300 then raise exception 'VALOR'; end if;
  if exists (select 1 from jsonb_array_elements(p_rows) r where jsonb_typeof(r -> 'proves') is distinct from 'array' or r ->> 'ev' is null or r ->> 'fins' is null) then raise exception 'VALOR'; end if;
  if exists (select 1 from jsonb_array_elements(p_rows) r, jsonb_array_elements_text(r -> 'proves') v where v is null or v !~ '^[0-9]{1,5}[|][^<>]{1,54}$') then raise exception 'VALOR'; end if;
  insert into public.comp_calendari as c (ev, fins, proves, font_at)
    select distinct on (r ->> 'ev') r ->> 'ev', (r ->> 'fins')::date, array(select jsonb_array_elements_text(r -> 'proves')), p_at from jsonb_array_elements(p_rows) r
    on conflict (ev) do update set fins = excluded.fins, proves = excluded.proves, font_at = excluded.font_at where c.font_at < excluded.font_at;
  get diagnostics n = row_count; return n;
end $$;
-- Ajornada o cancel·lada: ho diu la coordinació, amb la versió que té a la pantalla. Les preferències es queden com estaven.
create function public.calendari_estat(p_ev text, p_estat text, p_versio int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.comp_calendari; r text := 'ok';
begin
  if public.is_head() is distinct from true then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if p_ev is null or p_versio is null or p_estat is null or p_estat not in ('oberta', 'ajornada', 'cancellada') then raise exception 'VALOR'; end if;
  select * into c from public.comp_calendari where ev = p_ev for update;
  if not found then raise exception 'COMPETICIO'; end if;
  if c.estat <> p_estat then if c.versio <> p_versio then r := 'conflicte'; else update public.comp_calendari set estat = p_estat where ev = p_ev returning * into c; end if; end if;
  return jsonb_build_object('result', r, 'estat', c.estat, 'versio', c.versio);
end $$;

-- ── Preferències de proves: manifestació d'interès, mai una inscripció ──
-- revs: {prova: {r: vegades que ha canviat, v: versió del calendari quan es va marcar}}.
alter table public.event_prefs add column if not exists revs jsonb not null default '{}';
update public.event_prefs p set revs = coalesce((select jsonb_object_agg(k, coalesce(p.revs -> k, '{}') || jsonb_build_object('r', coalesce((p.revs -> k ->> 'r')::int, 0) + 1)) from (select jsonb_object_keys(p.prefs) union select jsonb_object_keys(p.revs)) x(k)), '{}');

create function public.pref_posa(p_ev text, p_prova text, p_val text, p_rev int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); p public.event_prefs; c public.comp_calendari; n int; r text := 'ok';
begin
  if k is null or public.is_coach() is distinct from false then raise exception 'SENSE_FITXA' using errcode = '42501'; end if;
  if p_ev is null or p_prova is null or p_rev is null or (p_val is not null and p_val not in ('v', 'i', 'n')) then raise exception 'VALOR'; end if;
  -- Es bloqueja abans de llegir: dos tocs alhora van l'un darrere l'altre, també si encara no hi ha fila.
  perform pg_advisory_xact_lock(hashtextextended(k || chr(31) || p_ev, 0));
  select * into p from public.event_prefs where swimmer_key = k and ev = p_ev;
  n := coalesce((p.revs -> p_prova ->> 'r')::int, 0);
  if p.prefs ->> p_prova is distinct from p_val then
    if n <> p_rev then r := 'conflicte';
    else
      select * into c from public.comp_calendari where ev = p_ev for share;
      if not found then raise exception 'COMPETICIO'; end if;
      if c.estat <> 'oberta' then raise exception '%', upper(c.estat); end if;
      if c.fins < (now() at time zone 'Europe/Andorra')::date then raise exception 'TANCADA'; end if;
      -- Una preferència d'una prova que ja no hi és es pot treure, però no posar-ne cap de nova.
      if p_val is not null and not p_prova = any (c.proves) then raise exception 'PROVA'; end if;
      insert into public.event_prefs as e (swimmer_key, ev, prefs, revs) values (k, p_ev, case when p_val is null then '{}' else jsonb_build_object(p_prova, p_val) end, jsonb_build_object(p_prova, jsonb_build_object('r', n + 1, 'v', c.versio)))
        on conflict (swimmer_key, ev) do update set prefs = case when p_val is null then e.prefs - p_prova else e.prefs || excluded.prefs end, revs = e.revs || excluded.revs, updated_at = now() returning * into p;
    end if;
  end if;
  -- Enviar el mateix valor amb la revisió d'ara vol dir «ho mantinc»: queda lligat al programa vigent.
  if r = 'ok' and n = p_rev and p_val is not null then
    update public.event_prefs e set revs = jsonb_set(e.revs, array[p_prova, 'v'], to_jsonb(q.versio)) from public.comp_calendari q
      where e.swimmer_key = k and e.ev = p_ev and q.ev = p_ev and q.estat = 'oberta' and p_prova = any (q.proves) and (e.revs -> p_prova ->> 'v')::int is distinct from q.versio returning e.* into p;
    if not found then select * into p from public.event_prefs where swimmer_key = k and ev = p_ev; end if;
  end if;
  return jsonb_build_object('result', r, 'prefs', coalesce(p.prefs, '{}'), 'revs', coalesce(p.revs, '{}'));
end $$;
-- Les meves preferències amb la revisió, i què ha canviat a la competició des que es van marcar. No es reinterpreten: es diu i prou.
create function public.prefs_meves() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(p.ev, jsonb_build_object('prefs', p.prefs, 'revs', p.revs, 'estat', c.estat, 'canvis', coalesce((select jsonb_object_agg(x.k, case when x.k = any (c.proves) then 'canviada' else 'fora' end)
      from jsonb_object_keys(p.prefs) x(k) where not x.k = any (c.proves) or c.versio > (p.revs -> x.k ->> 'v')::int), '{}'))), '{}')
  from public.event_prefs p left join public.comp_calendari c on c.ev = p.ev where p.swimmer_key = public.my_swimmer_id() $$;

-- ── Accés ──
-- Quins grups i nedadors pot veure ara aquest entrenador. El mòbil ho compara amb el que té i treu el que ja no li toca.
create function public.access_mine() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a public.coach_access;
begin
  if public.is_coach() is distinct from true then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  select * into a from public.coach_access where user_id = auth.uid();
  if coalesce(a.tot, false) then return jsonb_build_object('tot', true); end if;
  return jsonb_build_object('tot', false, 'grups', coalesce((select jsonb_agg(g.id order by g.id) from public.assist_groups g where g.id = any (a.grups) and not g.deleted), '[]'),
    'qui', coalesce((select jsonb_agg(distinct m ->> 'k') from public.assist_groups g cross join lateral jsonb_array_elements(g.members) m where g.id = any (a.grups) and not g.deleted), '[]'));
end $$;

-- Quan s'esborra l'últim compte d'un nedador marxa el mateix que a desenvolupament.sql i, a més, l'històric dels objectius.
-- NO és un procediment de supressió complet: falten resultats, llistes, còpies i mòbils. Vegeu SUPRESSIO.md.
create or replace function public.profile_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.tech_reviews where swimmer_key = old.swimmer_id;
    delete from public.swimmer_awards where swimmer_key = old.swimmer_id;
    delete from public.comp_focus where swimmer_key = old.swimmer_id;
    delete from public.event_prefs where swimmer_key = old.swimmer_id;
    delete from public.swimmer_goals where swimmer_key = old.swimmer_id;
    delete from public.swimmer_goal_log where swimmer_key = old.swimmer_id;   -- després dels objectius: el seu esborrat també s'hi apunta
    delete from public.coach_notes where swimmer_key = old.swimmer_id;
    delete from public.swimmer_settings where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;

-- ── Permisos, tots escrits ──
revoke insert, update, delete on public.swimmer_goals, public.event_prefs from anon, authenticated;
revoke all on function public.goal_guarda(), public.goal_log(), public.cal_guarda(), public.cal_log(), public.profile_cleanup() from public, anon, authenticated;
revoke all on function public.goal_crea(uuid, text, text, text, text, numeric, jsonb, date), public.goal_confirma(bigint, text, boolean, int), public.goal_estat(bigint, text, int), public.goal_percep(bigint, text, text, int), public.goal_percep(bigint, int, text),
  public.pref_posa(text, text, text, int), public.prefs_meves(), public.calendari_posa(timestamptz, jsonb), public.calendari_estat(text, text, int), public.access_mine() from public, anon, authenticated;
grant execute on function public.goal_crea(uuid, text, text, text, text, numeric, jsonb, date), public.goal_confirma(bigint, text, boolean, int), public.goal_estat(bigint, text, int), public.goal_percep(bigint, text, text, int), public.goal_percep(bigint, int, text),
  public.pref_posa(text, text, text, int), public.prefs_meves(), public.calendari_posa(timestamptz, jsonb), public.calendari_estat(text, text, int), public.access_mine() to authenticated;

-- ── Abans de donar-ho per bo ── Si alguna cosa no quadra, es desfà tota la migració.
do $$ declare t text; r text; f regprocedure; begin
  foreach t in array array['swimmer_goals', 'event_prefs', 'swimmer_goal_log', 'comp_calendari', 'comp_calendari_log'] loop
    if not (select relrowsecurity from pg_class where oid = ('public.' || t)::regclass) then raise exception 'SENSE_RLS: %', t; end if;
    foreach r in array array['anon', 'authenticated'] loop if has_table_privilege(r, 'public.' || t, 'insert, update, delete, truncate') or has_any_column_privilege(r, 'public.' || t, 'insert, update') then raise exception 'ESCRIPTURA_OBERTA: % %', r, t; end if; end loop;
  end loop;
  for f in select oid from pg_proc where pronamespace = 'public'::regnamespace and prosecdef and proname in ('goal_crea', 'goal_confirma', 'goal_estat', 'goal_percep', 'goal_log', 'pref_posa', 'prefs_meves', 'calendari_posa', 'calendari_estat', 'cal_log', 'access_mine', 'is_coach', 'is_head', 'can_swimmer', 'my_swimmer_id', 'profile_cleanup') loop
    if has_function_privilege('anon', f, 'execute') then raise exception 'OBERTA_SENSE_COMPTE: %', f; end if;
    if not exists (select 1 from pg_proc where oid = f and proconfig::text ~ 'search_path') then raise exception 'SENSE_SEARCH_PATH: %', f; end if;
  end loop;
end $$;
commit;
