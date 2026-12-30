-- CNE Nedadors, fase 3: reflexió després de cada competició, amb les tres preguntes de Nereu.
-- Dictamen de privacitat de Nereu del 30/12/2026. Va després de desenvolupament.sql. Per desfer-ho: reflexions.down.sql.
-- NOMÉS PER A PROVES AMB DADES INVENTADES fins que ho aprovin el club i l'assessor de protecció de dades.
-- Una reflexió només arriba aquí si el nedador decideix enviar-la. La que no s'envia no surt del mòbil i no es guarda enlloc.
begin;

create table public.comp_reflections (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  comp_key text not null check (char_length(comp_key) between 1 and 120),   -- competició: id de la FAN o dia~títol
  comp_title text check (char_length(comp_title) <= 120),
  comp_date date,
  fet text check (fet in ('si','part','no')),                              -- 1. Què has aconseguit fer del que havies preparat?
  millora text[] not null default '{}' check (millora <@ array['sortida','viratges','ritme','arribada','respiracio','tecnica','cap']::text[]),   -- 2. Què canviaries
  accio text[] not null default '{}' check (accio <@ array['sortida','viratges','ritme','arribada','respiracio','tecnica','cap']::text[]),       -- 3. Quina acció
  t1 text check (char_length(t1) between 1 and 280),
  t2 text check (char_length(t2) between 1 and 280),
  t3 text check (char_length(t3) between 1 and 280),
  created_at timestamptz not null default now(),
  unique (user_id, comp_key)
);

-- Pilot: la reflexió només la té qui l'entrenador ha activat un per un (reflexio = true). Per defecte, ningú.
-- Text: si l'entrenador diu que no, el servidor tampoc no l'accepta. Null = segons el nivell (ho decideix l'app).
alter table public.swimmer_settings add column reflexio boolean, add column reflexio_text boolean;

create function public.my_reflexio_activa() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select s.reflexio from public.profiles p join public.swimmer_settings s on s.swimmer_key = p.swimmer_id where p.id = auth.uid()), false) $$;
revoke all on function public.my_reflexio_activa() from public, anon;
grant execute on function public.my_reflexio_activa() to authenticated;
create function public.my_reflexio_text() returns boolean language sql stable security definer set search_path = '' as $$
  select s.reflexio_text from public.profiles p join public.swimmer_settings s on s.swimmer_key = p.swimmer_id where p.id = auth.uid() $$;
revoke all on function public.my_reflexio_text() from public, anon;
grant execute on function public.my_reflexio_text() to authenticated;

alter table public.comp_reflections enable row level security;
revoke all on public.comp_reflections from anon, authenticated;
grant select, insert, delete on public.comp_reflections to authenticated;
-- Llegeixen: el mateix compte i els entrenadors que porten el nedador (igual que «Com estàs»). Ningú no la pot canviar.
create policy "reflexions: llegir" on public.comp_reflections for select to authenticated using (user_id = auth.uid() or public.can_user(user_id));
create policy "reflexions: enviar" on public.comp_reflections for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'nedador') and public.my_reflexio_activa()
  and (coalesce(public.my_reflexio_text(), true) or (t1 is null and t2 is null and t3 is null)));
create policy "reflexions: esborrar la meva" on public.comp_reflections for delete to authenticated using (user_id = auth.uid());

-- Conservació provisional: 12 mesos. Cada enviament nou esborra les que en tenen més (no cal cap tasca programada).
create function public.comp_reflections_neteja() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.comp_reflections where created_at < now() - interval '12 months';
  return null;
end $$;
revoke all on function public.comp_reflections_neteja() from public, anon, authenticated;
create trigger neteja after insert on public.comp_reflections for each statement execute function public.comp_reflections_neteja();

-- my_profile(): el mateix que a desenvolupament.sql i, a la vista, si l'entrenador deixa escriure.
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
    -- Fase 2 (i 3: a la vista, si l'entrenador deixa escriure a la reflexió). Objectius actius i assolits (els arxivats no), els tres últims comentaris publicats i com es veu l'app.
    'objectius', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'kind', o.kind, 'title', o.title, 'ev', o.ev, 'target', o.target, 'steps', o.steps,
        'status', o.status, 'agreed', o.agreed_on, 'review', o.review_on, 'upd', o.updated_at::date) order by o.status, o.agreed_on desc, o.id)
      from public.swimmer_goals o where o.swimmer_key = k and o.status <> 'arxivat'), '[]'),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('t', n.txt, 'd', n.published_at::date) order by n.published_at desc)
      from (select * from public.coach_notes where swimmer_key = k and published_at is not null order by published_at desc limit 3) n), '[]'),
    'vista', (select jsonb_build_object('nivell', v.nivell, 'minimes', v.minimes, 'reflexio', v.reflexio, 'text', v.reflexio_text) from public.swimmer_settings v where v.swimmer_key = k));
end $$;
commit;
