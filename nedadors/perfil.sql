-- Perfil del nedador i resultats privats. Només afegeix coses noves; no canvia cap taula existent.
-- Cada nedador llegeix les seves dades amb my_profile(); les taules senceres només les veuen els entrenadors.
-- Per desfer-ho: perfil.down.sql. No conté dades de nedadors.
begin;

-- Resultats i sèries de la FAN. Hi escriu només la funció fan-import (GitHub Actions), mai una app.
create table public.club_data (
  id text primary key check (id in ('resultats','series','baixes')),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
-- Avaluació tècnica. published_at null = esborrany, que el nedador no veu. Cada validació queda guardada.
create table public.tech_reviews (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  items jsonb not null check (jsonb_typeof(items) = 'array' and pg_column_size(items) < 20000),  -- [{a:àmbit, t:què, l:1-3, nx:següent pas}]
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create unique index tech_reviews_un_esborrany on public.tech_reviews (swimmer_key) where published_at is null;
create index on public.tech_reviews (swimmer_key, published_at desc);
create table public.swimmer_awards (
  id bigint generated always as identity primary key,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  title text not null check (char_length(title) between 1 and 60),
  day date not null default current_date,
  created_by uuid default auth.uid()
);
create index on public.swimmer_awards (swimmer_key);
-- Objectiu que posa l'entrenador per a una competició.
create table public.comp_focus (
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  ev text not null check (char_length(ev) between 1 and 60),
  txt text not null check (char_length(txt) between 1 and 200),
  updated_at timestamptz not null default now(),
  primary key (swimmer_key, ev)
);
-- Preferències del nedador: {"100|Lliure":"v"}. v = la vull, i = m'és igual, n = prefereixo que no.
create table public.event_prefs (
  swimmer_key text not null default public.my_swimmer_id() check (char_length(swimmer_key) between 1 and 80),
  ev text not null check (char_length(ev) between 1 and 60),
  prefs jsonb not null check (jsonb_typeof(prefs) = 'object' and pg_column_size(prefs) < 4000),
  updated_at timestamptz not null default now(),
  primary key (swimmer_key, ev)
);

alter table public.club_data enable row level security;
alter table public.tech_reviews enable row level security;
alter table public.swimmer_awards enable row level security;
alter table public.comp_focus enable row level security;
alter table public.event_prefs enable row level security;
revoke all on public.club_data, public.tech_reviews, public.swimmer_awards, public.comp_focus, public.event_prefs from anon, authenticated;
grant select on public.club_data to authenticated;
grant select, insert, update, delete on public.tech_reviews, public.swimmer_awards, public.comp_focus, public.event_prefs to authenticated;
create policy "entrenadors llegeixen" on public.club_data for select to authenticated using (public.is_coach());
create policy "entrenadors" on public.tech_reviews for all to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "entrenadors" on public.swimmer_awards for all to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "entrenadors" on public.comp_focus for all to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "llegir les propies o entrenador" on public.event_prefs for select to authenticated using (public.is_coach() or swimmer_key = public.my_swimmer_id());
create policy "el nedador crea les seves" on public.event_prefs for insert to authenticated with check (swimmer_key = public.my_swimmer_id());
create policy "el nedador canvia les seves" on public.event_prefs for update to authenticated using (swimmer_key = public.my_swimmer_id()) with check (swimmer_key = public.my_swimmer_id());
create policy "el nedador esborra les seves" on public.event_prefs for delete to authenticated using (swimmer_key = public.my_swimmer_id());

-- Tot el que pot veure el nedador que ha entrat, i de ningú més.
create function public.my_profile() returns jsonb language plpgsql stable security definer set search_path = '' as $$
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

-- Publica l'esborrany: els entrenadors el validen i, a partir d'aquí, el nedador el veu.
create function public.tech_publish(p_key text) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare t public.tech_reviews;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  update public.tech_reviews set published_at = now(), updated_at = now(), updated_by = auth.uid() where swimmer_key = p_key and published_at is null returning * into t;
  if not found then raise exception 'SENSE_ESBORRANY'; end if;
  return jsonb_build_object('items', t.items, 'day', t.published_at::date);
end $$;
revoke all on function public.my_profile(), public.tech_publish(text) from public, anon;
grant execute on function public.my_profile(), public.tech_publish(text) to authenticated;

-- En esborrar un compte s'esborra també el que se n'ha escrit al perfil (dret de supressió).
create function public.profile_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.tech_reviews where swimmer_key = old.swimmer_id;
    delete from public.swimmer_awards where swimmer_key = old.swimmer_id;
    delete from public.comp_focus where swimmer_key = old.swimmer_id;
    delete from public.event_prefs where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;
revoke all on function public.profile_cleanup() from public, anon, authenticated;
create trigger perfil_esborrat after delete on public.profiles for each row execute function public.profile_cleanup();

-- PDF de sèries: privats, només entrenadors.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('series', 'series', false, 20971520, array['application/pdf']);
create policy "series: entrenadors llegeixen" on storage.objects for select to authenticated using (bucket_id = 'series' and public.is_coach());
commit;
