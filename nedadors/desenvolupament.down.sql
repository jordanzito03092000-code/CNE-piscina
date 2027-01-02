-- Desfà desenvolupament.sql. Esborra objectius, comentaris i nivells: fes-ne una còpia abans.
-- Torna my_profile() i profile_cleanup() a com eren a perfil.sql.
begin;
-- L'històric d'objectius (concurrencia.sql) no es perd per descuit: primer se'n desa una còpia i s'esborra expressament, amb l'autorització que calgui.
do $$ begin if to_regclass('public.swimmer_goal_log') is not null then raise exception 'HISTORIC'; end if; end $$;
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
    -- Assistència: els seus grups (sense els companys) i les sessions d'aquests grups, amb la seva marca i prou.
    'grups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'sched', g.sched, 'days', m.v -> 'days'))
      from public.assist_groups g cross join lateral (select x as v from jsonb_array_elements(g.members) x where x ->> 'k' = k limit 1) m where not g.deleted), '[]'),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'g', a.group_id, 'd', a.day, 't', a.time, 'min', a.minutes, 'done', a.done, 'm', a.done_m, 's', b.status, 'x', b.extra))
      from public.assist_sessions a left join public.assist_marks b on b.session_id = a.id and b.swimmer_key = k
      where a.day >= (case when extract(month from current_date) >= 9 then date_trunc('year', current_date) else date_trunc('year', current_date) - interval '1 year' end + interval '8 months')::date
        and (b.status is not null or exists (select 1 from public.assist_groups g, jsonb_array_elements(g.members) x where g.id = a.group_id and x ->> 'k' = k))), '[]'),
    'tecnica', (select jsonb_build_object('items', t.items, 'day', t.published_at::date) from public.tech_reviews t where t.swimmer_key = k and t.published_at is not null order by t.published_at desc limit 1),
    'assoliments', coalesce((select jsonb_agg(jsonb_build_object('t', w.title, 'd', w.day) order by w.day, w.id) from public.swimmer_awards w where w.swimmer_key = k), '[]'),
    'focus', coalesce((select jsonb_object_agg(f.ev, f.txt) from public.comp_focus f where f.swimmer_key = k), '{}'),
    'prefs', coalesce((select jsonb_object_agg(p.ev, p.prefs) from public.event_prefs p where p.swimmer_key = k), '{}'));
end $$;

create or replace function public.profile_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.tech_reviews where swimmer_key = old.swimmer_id;
    delete from public.swimmer_awards where swimmer_key = old.swimmer_id;
    delete from public.comp_focus where swimmer_key = old.swimmer_id;
    delete from public.event_prefs where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;

drop function public.goal_percep(bigint, int, text);
drop table public.swimmer_goals, public.coach_notes, public.swimmer_settings;
commit;
