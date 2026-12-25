-- Assistència i grups (fase 1 de l'ampliació). ESBORRANY: no s'ha d'aplicar al projecte real sense l'aprovació d'en Jordan.
-- Només afegeix taules i funcions noves; no canvia cap taula existent. Per desfer-ho: assistencia.down.sql.
begin;

create table public.assist_groups (
  id text primary key check (char_length(id) between 1 and 60),
  name text not null check (char_length(name) between 1 and 60),
  sched jsonb not null default '[]' check (jsonb_typeof(sched) = 'array'),     -- [{from:'2026-12-25', slots:[{d:0-6, t:'18:15', min:75}]}]
  meters int check (meters between 0 and 15000),
  members jsonb not null default '[]' check (jsonb_typeof(members) = 'array'), -- [{k:swimmer_key, n:nom, days:[0-6]}]
  deleted boolean not null default false,
  version int not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table public.assist_sessions (
  id text primary key check (char_length(id) between 1 and 90),                -- dia|grup|hora
  group_id text not null references public.assist_groups on delete restrict,
  day date not null,
  time text not null check (time ~ '^\d{2}:\d{2}$'),
  minutes int check (minutes between 1 and 300),
  done boolean not null default true,                                          -- false: l'entrenament no es va fer
  plan_m int check (plan_m between 0 and 15000),
  done_m int check (done_m between 0 and 15000),                               -- null: metres encara per confirmar
  version int not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create index on public.assist_sessions (day);
-- Sense motiu a les justificades: el motiu pot ser de salut.
create table public.assist_marks (
  session_id text not null references public.assist_sessions on delete cascade,
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  name text not null check (char_length(name) <= 80),
  status text not null check (status in ('p','a','j')),
  extra boolean not null default false,                                        -- ha vingut un dia que no li tocava
  primary key (session_id, swimmer_key)
);
create index on public.assist_marks (swimmer_key);

-- Només entrenadors. Els nedadors encara no hi tenen accés (arribarà amb el perfil, fase 4).
alter table public.assist_groups enable row level security;
alter table public.assist_sessions enable row level security;
alter table public.assist_marks enable row level security;
create policy "entrenadors" on public.assist_groups for all to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "entrenadors" on public.assist_sessions for all to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "entrenadors" on public.assist_marks for all to authenticated using (public.is_coach()) with check (public.is_coach());
revoke all on public.assist_groups, public.assist_sessions, public.assist_marks from anon;

create function public.assist_group_json(g public.assist_groups) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('id', g.id, 'name', g.name, 'sched', g.sched, 'm', g.meters, 'members', g.members, 'deleted', g.deleted, 'v', g.version) $$;
create function public.assist_session_json(s public.assist_sessions) returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'g', s.group_id, 'd', s.day, 't', s.time, 'min', s.minutes, 'done', s.done, 'pm', s.plan_m, 'm', s.done_m, 'v', s.version,
    'l', coalesce((select jsonb_object_agg(k.swimmer_key, jsonb_build_object('n', k.name, 's', k.status) || case when k.extra then '{"x":true}'::jsonb else '{}'::jsonb end) from public.assist_marks k where k.session_id = s.id), '{}'::jsonb)) $$;

create function public.assist_pull(p_since date) returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  return jsonb_build_object(
    'groups', coalesce((select jsonb_agg(public.assist_group_json(g)) from public.assist_groups g), '[]'::jsonb),
    'sessions', coalesce((select jsonb_agg(public.assist_session_json(s)) from public.assist_sessions s where s.day >= p_since), '[]'::jsonb));
end $$;

-- Desa un grup o una sessió sencera. p_base: versió que tenia el mòbil (0 = nova).
-- Si algú altre l'ha canviat entremig no es trepitja res: es retorna el conflicte amb les dades del servidor.
-- Repetir el mateix enviament (resposta perduda per falta de cobertura) no duplica res.
create function public.assist_push(p_kind text, p_row jsonb, p_base int) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v_id text := p_row ->> 'id'; g public.assist_groups; s public.assist_sessions; cur jsonb;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  if v_id is null then raise exception 'FALTA_ID'; end if;
  perform pg_advisory_xact_lock(hashtextextended('assist|' || p_kind || '|' || v_id, 0));
  if p_kind = 'g' then
    select * into g from public.assist_groups where id = v_id;
    if found then
      cur := public.assist_group_json(g);
      if cur - 'v' = p_row - 'v' then return jsonb_build_object('result', 'ok', 'v', g.version); end if;
      if g.version <> p_base then return jsonb_build_object('result', 'conflicte', 'server', cur); end if;
      update public.assist_groups set name = p_row ->> 'name', sched = p_row -> 'sched', meters = (p_row ->> 'm')::int, members = p_row -> 'members',
        deleted = coalesce((p_row ->> 'deleted')::boolean, false), version = g.version + 1, updated_at = now(), updated_by = auth.uid() where id = v_id;
      return jsonb_build_object('result', 'ok', 'v', g.version + 1);
    end if;
    insert into public.assist_groups (id, name, sched, meters, members, deleted)
    values (v_id, p_row ->> 'name', p_row -> 'sched', (p_row ->> 'm')::int, p_row -> 'members', coalesce((p_row ->> 'deleted')::boolean, false));
    return jsonb_build_object('result', 'ok', 'v', 1);
  elsif p_kind = 's' then
    select * into s from public.assist_sessions where id = v_id;
    if found then
      cur := public.assist_session_json(s);
      if cur - 'v' = p_row - 'v' then return jsonb_build_object('result', 'ok', 'v', s.version); end if;
      if s.version <> p_base then return jsonb_build_object('result', 'conflicte', 'server', cur); end if;
      update public.assist_sessions set done = (p_row ->> 'done')::boolean, plan_m = (p_row ->> 'pm')::int, done_m = (p_row ->> 'm')::int, minutes = (p_row ->> 'min')::int,
        version = s.version + 1, updated_at = now(), updated_by = auth.uid() where id = v_id;
      delete from public.assist_marks where session_id = v_id;
    else
      insert into public.assist_sessions (id, group_id, day, time, minutes, done, plan_m, done_m)
      values (v_id, p_row ->> 'g', (p_row ->> 'd')::date, p_row ->> 't', (p_row ->> 'min')::int, (p_row ->> 'done')::boolean, (p_row ->> 'pm')::int, (p_row ->> 'm')::int);
    end if;
    insert into public.assist_marks (session_id, swimmer_key, name, status, extra)
      select v_id, e.key, e.value ->> 'n', e.value ->> 's', coalesce((e.value ->> 'x')::boolean, false) from jsonb_each(coalesce(p_row -> 'l', '{}'::jsonb)) e;
    return jsonb_build_object('result', 'ok', 'v', coalesce(s.version, 0) + 1);
  end if;
  raise exception 'TIPUS_DESCONEGUT';
end $$;
revoke all on function public.assist_pull(date), public.assist_push(text, jsonb, int), public.assist_group_json(public.assist_groups), public.assist_session_json(public.assist_sessions) from public, anon;
grant execute on function public.assist_pull(date), public.assist_push(text, jsonb, int), public.assist_group_json(public.assist_groups), public.assist_session_json(public.assist_sessions) to authenticated;
commit;
