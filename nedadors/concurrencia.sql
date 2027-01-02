-- PROPOSTA (2027-01-02, segona revisió, amb el dictamen de Nereu sobre la LAB v2.3). NO aplicada. Cal l'autorització de l'entrenador responsable.
-- Objectius, preferències i accés: dos mòbils poden escriure alhora sense trepitjar-se. Va després de desenvolupament.sql i convocatories.sql.
-- Abans: l'entrenador enviava tots els passos d'un objectiu, també el que deia el nedador. Si el nedador acabava de respondre, la resposta es perdia.
-- Ara: cadascú canvia només el seu camp, al servidor i amb la fila bloquejada. També si el mòbil encara té una versió antiga de l'app.
-- No esborra cap dada. L'únic canvi a les que hi ha: cada pas d'un objectiu guanya un identificador.
-- Després d'aplicar-la s'ha d'omplir comp_calendari: node scripts/calendari-sql.cjs. Per desfer-ho tot: concurrencia.down.sql.
begin;

-- ── Passos amb identificador propi: el text i la posició ja no decideixen res ──
update public.swimmer_goals g set steps = (select jsonb_agg(x || jsonb_build_object('id', left(replace(gen_random_uuid()::text, '-', ''), 12)) order by o)
  from jsonb_array_elements(g.steps) with ordinality q(x, o)) where jsonb_array_length(g.steps) > 0;

-- Guarda de la taula. Val per a tothom; «directe» és qui hi escriu des d'una app sense passar per les funcions (versions antigues).
create function public.goal_guarda() returns trigger language plpgsql set search_path = '' as $$
declare directe boolean := current_user in ('authenticated', 'anon'); i int; n int := 0; a jsonb; b jsonb; o jsonb := '[]'; avui date := (now() at time zone 'Europe/Andorra')::date;
begin
  if jsonb_typeof(new.steps) is distinct from 'array' then raise exception 'PAS'; end if;
  if tg_op = 'INSERT' then
    if directe and new.status <> 'actiu' then raise exception 'TRANSICIO'; end if;
    for b in select x from jsonb_array_elements(new.steps) with ordinality q(x, k) order by k loop
      if jsonb_typeof(b) <> 'object' or coalesce(char_length(btrim(b ->> 't')), 0) not between 1 and 120 then raise exception 'PAS'; end if;
      -- Un objectiu neix sense respostes ni confirmacions.
      if directe then b := jsonb_build_object('t', b ->> 't'); end if;
      o := o || jsonb_build_array(jsonb_build_object('id', left(replace(gen_random_uuid()::text, '-', ''), 12)) || b);
    end loop;
  else
    if jsonb_array_length(new.steps) <> jsonb_array_length(old.steps) then raise exception 'PAS'; end if;
    for i in 0 .. jsonb_array_length(new.steps) - 1 loop
      a := old.steps -> i; b := new.steps -> i;
      if b ->> 't' is distinct from a ->> 't' or (b ? 'id' and b ->> 'id' is distinct from a ->> 'id') then raise exception 'PAS'; end if;
      if directe then
        -- Una app antiga envia tots els passos. Només se n'agafa la confirmació que ha canviat: el que ha dit el nedador no es toca.
        if coalesce(b ->> 'e', 'false') is distinct from coalesce(a ->> 'e', 'false') then
          n := n + 1; b := a || case when coalesce(b ->> 'e', 'false') = 'true' then jsonb_build_object('e', true, 'ed', avui) else '{"e":null,"ed":null}'::jsonb end;
        else b := a; end if;
      else b := b || jsonb_build_object('id', a -> 'id'); end if;
      if coalesce(b ->> 'n', 'si') not in ('si', 'mig', 'no') or coalesce(b ->> 'e', 'true') <> 'true' then raise exception 'VALOR'; end if;
      o := o || jsonb_build_array(b);
    end loop;
    -- Una app antiga canvia un pas cada vegada. Si en canvien dos, la seva còpia és vella i desfaria el que ha fet un altre.
    if n > 1 then raise exception 'CONFLICTE'; end if;
    if new.status is distinct from old.status and not ((old.status = 'actiu' and new.status in ('assolit', 'arxivat')) or (old.status = 'assolit' and new.status in ('actiu', 'arxivat'))) then raise exception 'TRANSICIO'; end if;
  end if;
  new.steps := o;
  if directe then new.updated_at := now(); new.updated_by := auth.uid(); end if;
  return new;
end $$;
create trigger goal_guarda before insert or update on public.swimmer_goals for each row execute function public.goal_guarda();

-- ── Històric: qui va dir què i quan. Només s'hi afegeix; ningú no el pot canviar des de l'app ──
-- Sense clau forana a propòsit: si algú elimina un objectiu des de l'administració, l'històric es queda i hi consta.
-- Quan s'esborra l'últim compte d'un nedador, s'esborra també l'històric (dret de supressió, profile_cleanup).
create table public.swimmer_goal_log (
  id bigint generated always as identity primary key,
  goal_id bigint not null,
  swimmer_key text not null,
  at timestamptz not null default clock_timestamp(),
  by uuid default auth.uid(),                                            -- null = des de l'administració
  que text not null check (que in ('creat','percepcio','confirmacio','estat','eliminat')),
  pas_id text,
  pas text,                                                              -- text del pas; a «creat» i «eliminat», el títol de l'objectiu
  abans text,
  ara text
);
create index on public.swimmer_goal_log (goal_id, at);
create index on public.swimmer_goal_log (swimmer_key);
alter table public.swimmer_goal_log enable row level security;
revoke all on public.swimmer_goal_log from public, anon, authenticated;
grant select on public.swimmer_goal_log to authenticated;
-- Entrenador en actiu i amb el nedador al seu àmbit ara mateix. Ni nedadors, ni famílies, ni entrenadors d'altres grups.
create policy "entrenadors llegeixen" on public.swimmer_goal_log for select to authenticated using (public.is_coach() and public.can_swimmer(swimmer_key));

create function public.goal_log() returns trigger language plpgsql security definer set search_path = '' as $$
declare i int; a jsonb; b jsonb;
begin
  if tg_op = 'INSERT' then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas, ara) values (new.id, new.swimmer_key, 'creat', new.title, new.status); return null;
  elsif tg_op = 'DELETE' then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas, abans) values (old.id, old.swimmer_key, 'eliminat', old.title, old.status); return null;
  end if;
  if new.status is distinct from old.status then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, que, abans, ara) values (new.id, new.swimmer_key, 'estat', old.status, new.status);
  end if;
  for i in 0 .. jsonb_array_length(new.steps) - 1 loop
    a := old.steps -> i; b := new.steps -> i;
    if a ->> 'n' is distinct from b ->> 'n' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas_id, pas, abans, ara) values (new.id, new.swimmer_key, 'percepcio', b ->> 'id', b ->> 't', a ->> 'n', b ->> 'n'); end if;
    if a ->> 'e' is distinct from b ->> 'e' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas_id, pas, abans, ara) values (new.id, new.swimmer_key, 'confirmacio', b ->> 'id', b ->> 't', a ->> 'e', b ->> 'e'); end if;
  end loop;
  return null;
end $$;
create trigger goal_log after insert or update or delete on public.swimmer_goals for each row execute function public.goal_log();

-- ── Funcions ──
-- L'entrenador confirma un pas, o en treu la confirmació. p_val és el que ha de quedar, no «el contrari d'ara»: enviar-ho dues vegades no fa res.
create function public.goal_confirma(p_id bigint, p_pas text, p_val boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals; i int;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if p_id is null or p_pas is null or p_val is null then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or not public.can_swimmer(g.swimmer_key) then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if g.status = 'arxivat' then raise exception 'ESTAT'; end if;
  select o - 1 into i from jsonb_array_elements(g.steps) with ordinality q(x, o) where x ->> 'id' = p_pas;
  if i is null then raise exception 'PAS'; end if;
  if coalesce((g.steps -> i ->> 'e')::boolean, false) is distinct from p_val then
    update public.swimmer_goals set steps = jsonb_set(steps, array[i::text], (steps -> i) || jsonb_build_object('e', case when p_val then true end, 'ed', case when p_val then (now() at time zone 'Europe/Andorra')::date end)),
      updated_at = now(), updated_by = auth.uid() where id = p_id returning * into g;
  end if;
  return to_jsonb(g) - 'updated_by';
end $$;

-- Canvi d'estat: només si l'objectiu encara és com el veia l'entrenador. Si no, torna el que hi ha ara i no toca res.
-- Actiu i assolit poden anar d'un a l'altre o arxivar-se. Un objectiu arxivat ja no canvia.
create function public.goal_estat(p_id bigint, p_de text, p_a text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if p_id is null or p_de is null or p_a is null or p_de not in ('actiu', 'assolit', 'arxivat') or p_a not in ('actiu', 'assolit', 'arxivat') then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or not public.can_swimmer(g.swimmer_key) then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if g.status = p_a then return jsonb_build_object('result', 'ok', 'goal', to_jsonb(g) - 'updated_by'); end if;
  if g.status <> p_de then return jsonb_build_object('result', 'conflicte', 'goal', to_jsonb(g) - 'updated_by'); end if;
  update public.swimmer_goals set status = p_a, updated_at = now(), updated_by = auth.uid() where id = p_id returning * into g;   -- la guarda valida la transició
  return jsonb_build_object('result', 'ok', 'goal', to_jsonb(g) - 'updated_by');
end $$;

-- El nedador diu com veu un pas d'un objectiu seu i actiu. Ara, per identificador.
create function public.goal_percep(p_id bigint, p_pas text, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); g public.swimmer_goals; i int;
begin
  if k is null or public.is_coach() then raise exception 'SENSE_FITXA' using errcode = '42501'; end if;
  if p_id is null or p_pas is null or (p_val is not null and p_val not in ('si', 'mig', 'no')) then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id and swimmer_key = k and status = 'actiu' for update;
  if not found then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  select o - 1 into i from jsonb_array_elements(g.steps) with ordinality q(x, o) where x ->> 'id' = p_pas;
  if i is null then raise exception 'PAS'; end if;
  if g.steps -> i ->> 'n' is distinct from p_val then
    update public.swimmer_goals set steps = jsonb_set(steps, array[i::text], (steps -> i) || jsonb_build_object('n', p_val, 'nd', (now() at time zone 'Europe/Andorra')::date)), updated_at = now()
      where id = p_id returning * into g;
  end if;
  return g.steps;
end $$;
-- La que fan servir les apps antigues, per posició. La guarda no deixa moure ni reescriure passos, i per això la posició encara és segura.
create or replace function public.goal_percep(p_id bigint, p_step int, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_pas text;
begin
  select steps -> p_step ->> 'id' into v_pas from public.swimmer_goals where id = p_id and swimmer_key = public.my_swimmer_id() and p_step >= 0;
  if v_pas is null then raise exception 'PAS'; end if;
  return public.goal_percep(p_id, v_pas, p_val);
end $$;

-- Permisos de la taula: res d'esborrar (s'arxiva) ni de canviar títol, prova, temps o nedador. Confirmació i estat, sempre amb la guarda.
revoke update, delete on public.swimmer_goals from authenticated;
grant update (steps, status, updated_at) on public.swimmer_goals to authenticated;

-- ── Preferències de proves ──
-- Quines competicions i proves existeixen. El calendari és públic i surt de la web de la federació; aquí no hi ha cap nedador.
create table public.comp_calendari (
  ev text primary key check (char_length(ev) between 1 and 60),
  fins date not null,                                                    -- últim dia per dir què es vol nedar
  proves text[] not null check (cardinality(proves) between 1 and 120),  -- «100|Lliure»
  updated_at timestamptz not null default now()
);
alter table public.comp_calendari enable row level security;
revoke all on public.comp_calendari from public, anon, authenticated;     -- només s'hi arriba amb les funcions

-- L'app dels entrenadors l'envia quan el calendari canvia. Només afegeix o actualitza: no treu mai cap competició.
create function public.calendari_posa(p_rows jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not exists (select 1 from public.coach_access a join public.profiles p on p.id = a.user_id where a.user_id = auth.uid() and p.role = 'entrenador' and (a.tot or cardinality(a.grups) > 0)) then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 300 then raise exception 'VALOR'; end if;
  if exists (select 1 from jsonb_array_elements(p_rows) r where jsonb_typeof(r -> 'proves') is distinct from 'array' or r ->> 'ev' is null or r ->> 'fins' is null) then raise exception 'VALOR'; end if;
  if exists (select 1 from jsonb_array_elements(p_rows) r, jsonb_array_elements_text(r -> 'proves') v where v is null or v !~ '^[0-9]{1,5}[|][^<>]{1,54}$') then raise exception 'VALOR'; end if;
  insert into public.comp_calendari as c (ev, fins, proves)
    select distinct on (r ->> 'ev') r ->> 'ev', (r ->> 'fins')::date, array(select jsonb_array_elements_text(r -> 'proves')) from jsonb_array_elements(p_rows) r
    on conflict (ev) do update set fins = excluded.fins, proves = excluded.proves, updated_at = now() where (c.fins, c.proves) is distinct from (excluded.fins, excluded.proves);
  get diagnostics n = row_count; return n;
end $$;

-- Cada canvi de preferències passa per aquí, també el d'una app antiga: la competició existeix i és oberta, la prova és del seu programa i canvia d'una en una.
create function public.pref_guarda() returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; q text[]; c public.comp_calendari;
begin
  select prefs into v from public.event_prefs where swimmer_key = new.swimmer_key and ev = new.ev;
  q := array(select k from (select jsonb_object_keys(new.prefs) union select jsonb_object_keys(coalesce(v, '{}'))) x(k) where new.prefs -> k is distinct from v -> k);
  if cardinality(q) = 0 then return new; end if;
  if v is not null and cardinality(q) > 1 then raise exception 'CONFLICTE'; end if;
  select * into c from public.comp_calendari where ev = new.ev;
  if not found then raise exception 'COMPETICIO'; end if;
  if c.fins < (now() at time zone 'Europe/Andorra')::date then raise exception 'TANCADA'; end if;
  if not q <@ c.proves then raise exception 'PROVA'; end if;
  if exists (select 1 from unnest(q) k where new.prefs ? k and coalesce(new.prefs ->> k, '') not in ('v', 'i', 'n')) then raise exception 'VALOR'; end if;
  return new;
end $$;
create trigger pref_guarda before insert or update on public.event_prefs for each row execute function public.pref_guarda();
revoke delete on public.event_prefs from authenticated;

-- El nedador i la família fan servir el mateix compte en dos mòbils. Cada toc canvia una prova, no tota la llista. p_val null = sense marcar.
create function public.pref_posa(p_ev text, p_prova text, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); r jsonb;
begin
  if k is null or public.is_coach() then raise exception 'SENSE_FITXA' using errcode = '42501'; end if;
  if p_ev is null or p_prova is null or (p_val is not null and p_val not in ('v', 'i', 'n')) then raise exception 'VALOR'; end if;
  -- Es bloqueja abans de llegir: dos tocs alhora van l'un darrere l'altre.
  perform pg_advisory_xact_lock(hashtextextended(k || chr(31) || p_ev, 0));
  select prefs into r from public.event_prefs where swimmer_key = k and ev = p_ev;
  r := case when p_val is null then coalesce(r, '{}') - p_prova else coalesce(r, '{}') || jsonb_build_object(p_prova, p_val) end;
  insert into public.event_prefs (swimmer_key, ev, prefs) values (k, p_ev, r) on conflict (swimmer_key, ev) do update set prefs = excluded.prefs, updated_at = now() returning prefs into r;
  return r;
end $$;

-- ── Accés ──
-- Quins grups i nedadors pot veure ara aquest entrenador. El mòbil ho compara amb el que té i treu el que ja no li toca.
create function public.access_mine() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a public.coach_access;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  select * into a from public.coach_access where user_id = auth.uid();
  if coalesce(a.tot, false) then return jsonb_build_object('tot', true); end if;
  return jsonb_build_object('tot', false, 'grups', coalesce((select jsonb_agg(g.id order by g.id) from public.assist_groups g where g.id = any (a.grups) and not g.deleted), '[]'),
    'qui', coalesce((select jsonb_agg(distinct m ->> 'k') from public.assist_groups g cross join lateral jsonb_array_elements(g.members) m where g.id = any (a.grups) and not g.deleted), '[]'));
end $$;

-- Dret de supressió: el mateix que a desenvolupament.sql i, a més, l'històric dels objectius.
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

revoke all on function public.goal_guarda(), public.goal_log(), public.pref_guarda() from public, anon, authenticated;
revoke all on function public.goal_confirma(bigint, text, boolean), public.goal_estat(bigint, text, text), public.goal_percep(bigint, text, text), public.pref_posa(text, text, text), public.calendari_posa(jsonb), public.access_mine() from public, anon;
grant execute on function public.goal_confirma(bigint, text, boolean), public.goal_estat(bigint, text, text), public.goal_percep(bigint, text, text), public.pref_posa(text, text, text), public.calendari_posa(jsonb), public.access_mine() to authenticated;
commit;
