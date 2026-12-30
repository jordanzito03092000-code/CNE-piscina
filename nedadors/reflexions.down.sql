-- Desfà reflexions.sql: torna my_profile() a desenvolupament.sql i treu la taula de reflexions.
-- ESBORRA les reflexions enviades: només amb permís explícit si mai s'ha fet servir amb dades reals.
begin;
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
drop trigger if exists neteja on public.comp_reflections;
drop function if exists public.comp_reflections_neteja();
drop table if exists public.comp_reflections;
drop function if exists public.my_reflexio_text();
drop function if exists public.my_reflexio_activa();
alter table public.swimmer_settings drop column if exists reflexio_text, drop column if exists reflexio;
commit;
