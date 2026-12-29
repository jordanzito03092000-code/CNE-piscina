-- CNE Nedadors, fase 2: objectius acordats, comentaris de l'entrenador i nivell de l'app per nedador.
-- Contrastat amb Nereu el 29/12/2026. Va després de perfil.sql i acces.sql. Per desfer-ho: desenvolupament.down.sql.
-- El nedador no hi escriu text lliure: només diu com veu cada pas (sí, a vegades, encara no).
begin;

-- Objectius de procés o de resultat. Els escriu l'entrenador, acordats amb el nedador.
-- A cada pas hi ha, per separat, el que diu el nedador (n) i el que confirma l'entrenador (e). El resultat mesurat surt de les marques.
create table public.swimmer_goals (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  kind text not null check (kind in ('proces','resultat')),
  title text not null check (char_length(title) between 1 and 140),
  ev text check (char_length(ev) between 1 and 40),                      -- prova, si és de resultat: «100 lliures»
  target numeric(7,2) check (target > 0),                                -- temps en segons, si és de resultat
  steps jsonb not null default '[]' check (jsonb_typeof(steps) = 'array' and jsonb_array_length(steps) <= 6 and pg_column_size(steps) < 6000),
                                                                          -- [{t: pas, n: 'si'|'mig'|'no'|null, nd: dia, e: true|null, ed: dia}]
  status text not null default 'actiu' check (status in ('actiu','assolit','arxivat')),
  agreed_on date not null default current_date,                         -- quan es va acordar amb el nedador
  review_on date,                                                        -- quan es revisa
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  check (kind = 'proces' or (ev is not null and target is not null))
);
create index on public.swimmer_goals (swimmer_key, status);

-- Comentari individual de l'entrenador. published_at null = esborrany, que el nedador no veu.
create table public.coach_notes (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  txt text not null check (char_length(txt) between 1 and 400),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index on public.coach_notes (swimmer_key, published_at desc);

-- Com es veu l'app per a cada nedador. Null = segons la categoria. Configura la interfície, no classifica el nedador.
create table public.swimmer_settings (
  swimmer_key text primary key check (char_length(swimmer_key) between 1 and 80),
  nivell smallint check (nivell between 1 and 5),
  minimes boolean,                                                       -- null = segons el nivell
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

alter table public.swimmer_goals enable row level security;
alter table public.coach_notes enable row level security;
alter table public.swimmer_settings enable row level security;
revoke all on public.swimmer_goals, public.coach_notes, public.swimmer_settings from anon, authenticated;
grant select, insert, update, delete on public.swimmer_goals, public.coach_notes, public.swimmer_settings to authenticated;
-- Només els entrenadors que porten el nedador. El nedador ho llegeix amb my_profile() i marca els passos amb goal_percep().
create policy "entrenadors" on public.swimmer_goals for all to authenticated using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
create policy "entrenadors" on public.coach_notes for all to authenticated using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
create policy "entrenadors" on public.swimmer_settings for all to authenticated using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));

-- El nedador diu com veu un pas d'un objectiu seu i actiu. Només això: no en pot canviar el text ni el que ha confirmat l'entrenador.
create function public.goal_percep(p_id bigint, p_step int, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); g public.swimmer_goals;
begin
  if k is null then raise exception 'SENSE_FITXA'; end if;
  if p_val is not null and p_val not in ('si','mig','no') then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id and swimmer_key = k and status = 'actiu' for update;
  if not found then raise exception 'NO_TROBAT'; end if;
  if p_step < 0 or p_step >= jsonb_array_length(g.steps) then raise exception 'PAS'; end if;
  update public.swimmer_goals set steps = jsonb_set(steps, array[p_step::text], (steps -> p_step) || jsonb_build_object('n', p_val, 'nd', current_date)), updated_at = now()
    where id = p_id returning * into g;
  return g.steps;
end $$;
revoke all on function public.goal_percep(bigint, int, text) from public, anon;
grant execute on function public.goal_percep(bigint, int, text) to authenticated;

-- my_profile(): el mateix que a perfil.sql i, a més, objectius, comentaris publicats i nivell.
create or replace function public.my_profile() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); r jsonb; s jsonb;
begin
  if k is null then return '{}'::jsonb; end if;
  select data into r from public.club_data where id = 'resultats';
  select data into s from public.club_data where id = 'series';
  return jsonb_build_object(
    'resultats', jsonb_build_object(
      'checked', r -> 'checked', 'pool', r -> 'pool',
      'swimmers', coalesce((select jsonb_agg(jsonb_build_object('id', x -> 'id', 'name', x -> 'name', 'year', x -> 'year', 'sex', x -> 'sex')) from jsonb_array_elements(r -> 'swimmers') x where x ->> 'id' = k), '[]'),
      'marks', coalesce((select jsonb_agg(x) from jsonb_array_elements(r -> 'marks') x where x ->> 's' = k), '[]'),
      'comps', coalesce((select jsonb_agg(jsonb_build_object('id', c -> 'id', 'title', c -> 'title', 'date', c -> 'date', 'city', c -> 'city')) from jsonb_array_elements(r -> 'comps') c
        where exists (select 1 from jsonb_array_elements(r -> 'marks') x where x ->> 's' = k and x ->> 'c' = c ->> 'id')), '[]')),
    'series', coalesce((select jsonb_agg(jsonb_build_object('ev', d -> 'ev', 'title', d -> 'title', 'date', d -> 'date', 'city', d -> 'city', 'rows', q.rows))
      from jsonb_array_elements(s -> 'docs') d
      cross join lateral (select jsonb_agg(jsonb_build_object('n', c -> 'n', 'heat', c -> 'heat', 'lane', c -> 'lane', 'entry', c -> 'entry',
          'name', (select e -> 'name' from jsonb_array_elements(d -> 'events') e where e -> 'n' = c -> 'n' limit 1))) as rows
        from jsonb_array_elements(d -> 'club') c where c ->> 'sid' = k and not coalesce((c ->> 'relay')::boolean, false)) q
      where q.rows is not null), '[]'),
    'grups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'sched', g.sched, 'days', m.v -> 'days'))
      from public.assist_groups g cross join lateral (select x as v from jsonb_array_elements(g.members) x where x ->> 'k' = k limit 1) m where not g.deleted), '[]'),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'g', a.group_id, 'd', a.day, 't', a.time, 'min', a.minutes, 'done', a.done, 'm', a.done_m, 's', b.status, 'x', b.extra))
      from public.assist_sessions a left join public.assist_marks b on b.session_id = a.id and b.swimmer_key = k
      where a.day >= (case when extract(month from current_date) >= 9 then date_trunc('year', current_date) else date_trunc('year', current_date) - interval '1 year' end + interval '8 months')::date
        and (b.status is not null or exists (select 1 from public.assist_groups g, jsonb_array_elements(g.members) x where g.id = a.group_id and x ->> 'k' = k))), '[]'),
    'tecnica', (select jsonb_build_object('items', t.items, 'day', t.published_at::date) from public.tech_reviews t where t.swimmer_key = k and t.published_at is not null order by t.published_at desc limit 1),
    'assoliments', coalesce((select jsonb_agg(jsonb_build_object('t', w.title, 'd', w.day) order by w.day, w.id) from public.swimmer_awards w where w.swimmer_key = k), '[]'),
    'focus', coalesce((select jsonb_object_agg(f.ev, f.txt) from public.comp_focus f where f.swimmer_key = k), '{}'),
    'prefs', coalesce((select jsonb_object_agg(p.ev, p.prefs) from public.event_prefs p where p.swimmer_key = k), '{}'),
    -- Fase 2. Objectius actius i assolits (els arxivats no), els tres últims comentaris publicats i com es veu l'app.
    'objectius', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'kind', o.kind, 'title', o.title, 'ev', o.ev, 'target', o.target, 'steps', o.steps,
        'status', o.status, 'agreed', o.agreed_on, 'review', o.review_on, 'upd', o.updated_at::date) order by o.status, o.agreed_on desc, o.id)
      from public.swimmer_goals o where o.swimmer_key = k and o.status <> 'arxivat'), '[]'),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('t', n.txt, 'd', n.published_at::date) order by n.published_at desc)
      from (select * from public.coach_notes where swimmer_key = k and published_at is not null order by published_at desc limit 3) n), '[]'),
    'vista', (select jsonb_build_object('nivell', v.nivell, 'minimes', v.minimes) from public.swimmer_settings v where v.swimmer_key = k));
end $$;

-- En esborrar un compte s'esborra també el que se n'ha escrit (dret de supressió), ara també objectius, comentaris i vista.
create or replace function public.profile_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.tech_reviews where swimmer_key = old.swimmer_id;
    delete from public.swimmer_awards where swimmer_key = old.swimmer_id;
    delete from public.comp_focus where swimmer_key = old.swimmer_id;
    delete from public.event_prefs where swimmer_key = old.swimmer_id;
    delete from public.swimmer_goals where swimmer_key = old.swimmer_id;
    delete from public.coach_notes where swimmer_key = old.swimmer_id;
    delete from public.swimmer_settings where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;
commit;
