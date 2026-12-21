-- Nereu · Fase 1: esquema esportiu central (esport), compte d'assistent i seguretat.
-- NO s'aplica a producció sense l'aprovació de Jordan. Reversió: 20261221120000_nereu_fase1.down.sql
--
-- Què fa:
--  1. Afegeix el rol 'assistent' (el compte amb què Nereu entra des de ChatGPT). No és entrenador.
--  2. Polítiques RESTRICTIVES a les taules de benestar: l'assistent i qualsevol token emès a un client OAuth
--     (ChatGPT, Claude...) no hi poden llegir ni escriure. Per a nedadors i entrenadors no canvia res.
--  3. Arregla els avisos de seguretat de Supabase i aplica la migració pendent (reiniciar contrasenyes, esborrar comptes).
--  4. Crea l'esquema esport amb RLS, versions (conflictes), esborrat lògic i registre d'activitat automàtic.
-- Totes les taules noves comencen buides; cap app les fa servir encara.

begin;

-- ── 1. Rol d'assistent ─────────────────────────────────────────────────
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('nedador','entrenador','assistent'));
alter table public.invites drop constraint if exists invites_role_check;
alter table public.invites add constraint invites_role_check check (role in ('nedador','entrenador','assistent'));

create or replace function public.is_assistant() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'assistent');
$$;

-- Un token emès pel servidor OAuth de Supabase a una app externa porta el claim client_id.
-- Els inicis de sessió normals de les apps del club no el porten.
create or replace function public.is_oauth_client() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(nullif(auth.jwt() ->> 'client_id', ''), null) is not null;
$$;

-- ── 2. Benestar i dades privades tancades a Nereu ──────────────────────
-- Una política RESTRICTIVE s'afegeix (AND) a les existents: no dona permisos nous a ningú.
create policy "nereu: sense acces" on public.feedback as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense acces" on public.anon_notes as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense acces" on public.goals as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense acces" on public.invites as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense acces" on public.coach_sync as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense acces" on public.exercises as restrictive for all to authenticated
  using (not public.is_assistant() and not public.is_oauth_client())
  with check (not public.is_assistant() and not public.is_oauth_client());
-- Perfils: l'assistent només veu el seu (per comprovar el rol en entrar).
create policy "nereu: nomes el propi perfil" on public.profiles as restrictive for all to authenticated
  using (id = auth.uid() or (not public.is_assistant() and not public.is_oauth_client()))
  with check (not public.is_assistant() and not public.is_oauth_client());
create policy "nereu: sense videos" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'exercicis' or (not public.is_assistant() and not public.is_oauth_client()))
  with check (bucket_id <> 'exercicis' or (not public.is_assistant() and not public.is_oauth_client()));

-- ── 3. Avisos de seguretat i migració pendent ──────────────────────────
alter function public.ping() set search_path = '';
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_coach() from public, anon;
revoke execute on function public.my_swimmer_id() from public, anon;
revoke execute on function public.is_assistant() from public, anon;
grant execute on function public.is_coach(), public.my_swimmer_id(), public.is_assistant(), public.is_oauth_client() to authenticated;
-- check_invite i ping han de continuar oberts a anon (alta amb codi i manteniment del projecte gratuït).

create or replace function public.coach_reset_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_coach() or public.is_oauth_client() then raise exception 'NOMES_ENTRENADORS'; end if;
  if char_length(p_password) < 8 then raise exception 'CONTRASENYA_CURTA'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf'))
   where id = p_user;
end $$;
create or replace function public.coach_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_coach() or public.is_oauth_client() then raise exception 'NOMES_ENTRENADORS'; end if;
  if p_user = auth.uid() then raise exception 'NO_ET_POTS_ESBORRAR'; end if;
  delete from auth.users where id = p_user;
end $$;
revoke all on function public.coach_reset_password(uuid, text) from public, anon;
revoke all on function public.coach_delete_user(uuid) from public, anon;
grant execute on function public.coach_reset_password(uuid, text) to authenticated;
grant execute on function public.coach_delete_user(uuid) to authenticated;
drop policy if exists "notes: esborrar" on public.anon_notes;
create policy "notes: esborrar" on public.anon_notes for delete to authenticated using (public.is_coach());
-- Fitxes que ja no calen (baixes): les pot esborrar l'entrenador.
drop policy if exists "fitxa: entrenadors esborren" on public.coach_sync;
create policy "fitxa: entrenadors esborren" on public.coach_sync for delete to authenticated using (public.is_coach());

-- ── 4. Esquema esport ──────────────────────────────────────────────────
create schema if not exists esport;
grant usage on schema esport to authenticated;

-- Permisos de Nereu. Només un entrenador els dona o els treu.
create table esport.nereu_grants (
  user_id uuid primary key references auth.users on delete cascade,
  granted_by uuid references auth.users on delete set null,
  can_read boolean not null default true,
  can_write boolean not null default false,
  can_publish boolean not null default false,
  expires_at timestamptz,
  revoked_at timestamptz,
  note text check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);

create or replace function esport.nereu_can(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_assistant() and exists (
    select 1 from esport.nereu_grants g
     where g.user_id = auth.uid() and g.revoked_at is null and (g.expires_at is null or g.expires_at > now())
       and case p when 'read' then g.can_read when 'write' then g.can_read and g.can_write
                  when 'publish' then g.can_read and g.can_write and g.can_publish else false end);
$$;
-- Entrenador amb la sessió de l'app (no des d'un client OAuth).
create or replace function esport.is_coach_app() returns boolean
language sql stable set search_path = '' as $$ select public.is_coach() and not public.is_oauth_client() $$;
create or replace function esport.can_read() returns boolean
language sql stable set search_path = '' as $$ select esport.is_coach_app() or esport.nereu_can('read') $$;

-- Registre d'activitat: només el poden llegir els entrenadors; ningú no el pot editar.
create table esport.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  role text,
  client_id text,
  table_name text not null,
  row_id text,
  action text not null,
  old jsonb,
  new jsonb
);

-- Accions de Nereu que esperen confirmació (caduquen als 15 minuts).
create table esport.pending_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tool text not null check (char_length(tool) <= 60),
  payload jsonb not null,
  summary text not null check (char_length(summary) <= 2000),
  expires_at timestamptz not null default now() + interval '15 minutes',
  status text not null default 'pendent' check (status in ('pendent','feta','espera_entrenador','rebutjada')),
  confirmed_at timestamptz,
  decided_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

-- Columnes comunes de les dades esportives: qui i quan, versió (per detectar conflictes) i esborrat lògic.
create table esport.swimmers (
  id uuid primary key default gen_random_uuid(),
  swimmer_key text not null unique check (char_length(swimmer_key) <= 80),  -- id FAN o 'man-nom' (com coach_sync)
  name text not null check (char_length(name) between 1 and 80),
  birth_year int check (birth_year between 1930 and 2030),
  sex text check (sex in ('F','M')),
  active boolean not null default true,
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
-- Sense número de soci, IBAN, observacions ni cap dada de salut: no hi han de ser.

create table esport.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  season text not null check (season ~ '^\d{4}-\d{2}$'),            -- p. ex. 2026-27
  categories text[] not null default '{}',
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz,
  unique (season, name)
);

create table esport.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references esport.groups on delete restrict,
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  from_date date not null default current_date,
  to_date date check (to_date is null or to_date >= from_date),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz,
  unique (group_id, swimmer_id, from_date)
);

create table esport.competitions (
  id text primary key check (char_length(id) <= 120),               -- mateix id que fan-data / resultats-data
  title text not null check (char_length(title) <= 200),
  start_date date not null,
  end_date date check (end_date is null or end_date >= start_date),
  city text check (char_length(city) <= 80),
  pool text check (pool in ('25 m','50 m')),
  source text not null default 'fan' check (source in ('fan','fcn','rfen','club')),
  url text check (char_length(url) <= 400),
  program jsonb,
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);

create table esport.results (
  id uuid primary key default gen_random_uuid(),
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  competition_id text references esport.competitions on delete restrict,
  comp_title text check (char_length(comp_title) <= 200),
  date date not null,
  pool text not null check (pool in ('25 m','50 m')),
  stroke text not null check (stroke in ('Lliure','Esquena','Braça','Papallona','Estils')),
  distance int not null check (distance in (25,50,100,200,400,800,1500)),
  time_s numeric(8,2) not null check (time_s > 5 and time_s < 7200),
  splits jsonb,
  round text not null default 'final' check (round in ('final','eliminatoria','semifinal','contrarellotge','relleu')),
  source text not null check (source in ('fan','fcn','manual','nereu')),
  status text not null default 'oficial' check (status in ('oficial','pendent')),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
-- Un mateix resultat no es pot desar dues vegades (evita duplicats en importar o sincronitzar).
create unique index results_unic on esport.results
  (swimmer_id, date, pool, stroke, distance, round, coalesce(competition_id, ''))
  where deleted_at is null;

create table esport.standards (
  id uuid primary key default gen_random_uuid(),
  org text not null check (org in ('FCN','RFEN','FAN','club')),
  season text not null check (season ~ '^\d{4}-\d{2}$'),
  label text not null check (char_length(label) <= 120),             -- p. ex. «Campionat de Catalunya Infantil d'hivern»
  category text not null check (char_length(category) <= 40),
  sex text not null check (sex in ('F','M')),
  pool text not null check (pool in ('25 m','50 m')),
  stroke text not null check (stroke in ('Lliure','Esquena','Braça','Papallona','Estils')),
  distance int not null check (distance in (50,100,200,400,800,1500)),
  time_s numeric(8,2) not null check (time_s > 5),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);

create table esport.coach_goals (
  id uuid primary key default gen_random_uuid(),
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  pool text not null check (pool in ('25 m','50 m')),
  stroke text not null check (stroke in ('Lliure','Esquena','Braça','Papallona','Estils')),
  distance int not null check (distance in (25,50,100,200,400,800,1500)),
  time_s numeric(8,2) not null check (time_s > 5),
  target_date date,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);

create table esport.workouts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 8000),   -- format de l'app: «5x400 AEL r30" | nota», blocs amb #
  volume_m int check (volume_m between 0 and 15000),
  main_zone text check (main_zone in ('REC','TEC','AEL','AEM','AEI','VO2','RP','VEL','MIX')),
  style text check (style in ('Lliure','Esquena','Braça','Papallona','Estils','Mix')),
  categories text[] not null default '{}',
  origin text not null default 'club' check (origin in ('base','club','nereu')),
  status text not null default 'esborrany' check (status in ('esborrany','publicat','arxivat')),
  source_ref text check (char_length(source_ref) <= 80),             -- id a library-data / db.library
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);

create table esport.workout_assignments (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references esport.workouts on delete restrict,
  group_id uuid not null references esport.groups on delete restrict,
  date date not null,
  slot text not null default 'unica' check (slot in ('mati','tarda','unica')),
  status text not null default 'esborrany' check (status in ('esborrany','publicat')),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
create unique index assignacio_unica on esport.workout_assignments (group_id, date, slot) where deleted_at is null;

create table esport.cycles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references esport.cycles on delete restrict,
  -- La periodització la defineix l'entrenador: nivells niats lliures i sense durades fixes (res de 3+1 obligatori).
  level text not null check (level in ('temporada','macro','meso','micro','bloc')),
  week_pattern jsonb,                                                -- opcional: càrrega relativa per setmana, p. ex. [1, 1.1, 1.2, 0.7]
  name text not null check (char_length(name) between 1 and 120),
  group_id uuid references esport.groups on delete restrict,
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  goal text check (char_length(goal) <= 1000),
  target_volume_m int check (target_volume_m between 0 and 200000),
  zone_mix jsonb,                                                    -- p. ex. {"AEL":60,"AEM":20,"AEI":10,"VO2":5,"VEL":5} (%)
  is_peak boolean not null default false,                            -- pic de forma / taper
  competition_id text references esport.competitions on delete set null,
  status text not null default 'esborrany' check (status in ('esborrany','publicat','arxivat')),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);

create table esport.callups (
  id uuid primary key default gen_random_uuid(),
  competition_id text not null references esport.competitions on delete restrict,
  title text not null check (char_length(title) <= 200),
  notes text check (char_length(notes) <= 2000),
  status text not null default 'esborrany' check (status in ('esborrany','enviada')),
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
create table esport.callup_entries (
  id uuid primary key default gen_random_uuid(),
  callup_id uuid not null references esport.callups on delete restrict,
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  events text[] not null default '{}',
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz,
  unique (callup_id, swimmer_id)
);

-- Sessions fetes, assistència i registre de sèries (per calcular el volum executat i la càrrega).
create table esport.training_sessions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references esport.groups on delete restrict,
  assignment_id uuid references esport.workout_assignments on delete set null,
  workout_id uuid references esport.workouts on delete set null,
  date date not null,
  slot text not null default 'unica' check (slot in ('mati','tarda','unica')),
  pool text not null default '25 m' check (pool in ('25 m','50 m')),
  duration_min int check (duration_min between 0 and 300),
  planned_volume_m int check (planned_volume_m between 0 and 15000),
  executed_volume_m int check (executed_volume_m between 0 and 15000),
  zone_volume jsonb,                                                 -- metres executats per zona, p. ex. {"AEL":2400,"AEI":800}
  coach_notes text check (char_length(coach_notes) <= 2000),          -- només tècnica i organització; res de salut
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
create unique index sessio_unica on esport.training_sessions (group_id, date, slot) where deleted_at is null;

create table esport.session_attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references esport.training_sessions on delete restrict,
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  status text not null check (status in ('present','absent','justificat','parcial')),  -- sense motiu: el motiu pot ser de salut
  executed_volume_m int check (executed_volume_m between 0 and 15000),
  session_rpe smallint check (session_rpe between 1 and 10),         -- càrrega percebuda (RPE de sessió), entrada de l'entrenador
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz,
  unique (session_id, swimmer_id)
);

create table esport.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references esport.training_sessions on delete restrict,
  swimmer_id uuid not null references esport.swimmers on delete restrict,
  block text check (char_length(block) <= 60),
  set_label text check (char_length(set_label) <= 120),              -- p. ex. «8x100 AEI r20"»
  rep_index smallint not null check (rep_index between 1 and 200),
  distance int not null check (distance between 10 and 3000),
  stroke text check (stroke in ('Lliure','Esquena','Braça','Papallona','Estils','Mix')),
  zone text check (zone in ('REC','TEC','AEL','AEM','AEI','VO2','RP','VEL')),
  target_s numeric(8,2) check (target_s > 0),
  time_s numeric(8,2) check (time_s > 0 and time_s < 7200),
  splits jsonb,                                                      -- parcials, p. ex. [{"d":50,"t":31.2}]
  stroke_count smallint check (stroke_count between 0 and 400),
  entry text check (entry in ('crono','teclat','veu')),               -- com s'ha registrat el temps
  send_off_s numeric(6,1) check (send_off_s > 0),                     -- sortida de la sèrie (p. ex. 105 = 1'45")
  start_offset_s numeric(5,1) check (start_offset_s >= 0),            -- decalatge de sortida del nedador
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz,
  unique (session_id, swimmer_id, set_label, rep_index)
);

-- Sincronització: cada canvi d'un dispositiu porta un id d'operació. Repetir-lo no té cap efecte (idempotent).
create table esport.sync_ops (
  op_id uuid primary key,
  user_id uuid not null default auth.uid(),
  device_id text check (char_length(device_id) <= 80),
  table_name text not null,
  row_id uuid not null,
  result text not null check (result in ('creat','actualitzat','conflicte','sense_canvis')),
  applied_at timestamptz not null default now()
);
create table esport.sync_conflicts (
  id uuid primary key default gen_random_uuid(),
  op_id uuid not null references esport.sync_ops on delete cascade,
  table_name text not null,
  row_id uuid not null,
  base_version int,
  server_version int,
  client_row jsonb not null,
  server_row jsonb not null,
  resolved_at timestamptz,
  resolved_by uuid,
  created_at timestamptz not null default now()
);

-- Millors marques: es calculen soles a partir dels resultats oficials (el mateix criteri a totes les apps).
create view esport.v_best_marks with (security_invoker = true) as
select distinct on (r.swimmer_id, r.pool, r.stroke, r.distance)
       r.swimmer_id, r.pool, r.stroke, r.distance, r.time_s, r.date, r.competition_id, r.comp_title, r.id as result_id
  from esport.results r
 where r.status = 'oficial' and r.deleted_at is null
 order by r.swimmer_id, r.pool, r.stroke, r.distance, r.time_s asc, r.date asc;

-- Càrrega de sessió (mètode sRPE de Foster): RPE × minuts, en unitats arbitràries.
create view esport.v_session_load with (security_invoker = true) as
select a.swimmer_id, s.date, s.id as session_id, a.status, coalesce(a.executed_volume_m, s.executed_volume_m) as volume_m,
       a.session_rpe, s.duration_min, a.session_rpe * s.duration_min as load_au
  from esport.session_attendance a join esport.training_sessions s on s.id = a.session_id
 where a.deleted_at is null and s.deleted_at is null;

-- ── Triggers: versió, autor i registre ─────────────────────────────────
create or replace function esport.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.version is distinct from old.version then
    raise exception 'CONFLICTE_VERSIO: algú altre ha canviat aquesta fila (versió % ≠ %)', new.version, old.version;
  end if;
  new.version := old.version + 1;
  new.updated_at := now();
  new.updated_by := auth.uid();
  new.created_at := old.created_at;
  new.created_by := old.created_by;
  return new;
end $$;

create or replace function esport.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into esport.audit_log (user_id, role, client_id, table_name, row_id, action, old, new)
  values (auth.uid(),
          (select p.role from public.profiles p where p.id = auth.uid()),
          nullif(auth.jwt() ->> 'client_id', ''),
          tg_table_name,
          coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'user_id', to_jsonb(old) ->> 'user_id'),
          lower(tg_op),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;
revoke execute on function esport.touch(), esport.audit() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['swimmers','groups','group_members','competitions','results','standards','coach_goals',
                           'workouts','workout_assignments','cycles','callups','callup_entries',
                           'training_sessions','session_attendance','set_logs'] loop
    execute format('create trigger touch before update on esport.%I for each row execute function esport.touch()', t);
  end loop;
  foreach t in array array['swimmers','groups','group_members','competitions','results','standards','coach_goals',
                           'workouts','workout_assignments','cycles','callups','callup_entries',
                           'training_sessions','session_attendance','set_logs','nereu_grants','pending_actions'] loop
    execute format('create trigger audit after insert or update or delete on esport.%I for each row execute function esport.audit()', t);
    execute format('alter table esport.%I enable row level security', t);
  end loop;
end $$;
alter table esport.audit_log enable row level security;

-- ── Permisos de taula: sense DELETE (només esborrat lògic amb deleted_at) ──
grant select, insert, update on all tables in schema esport to authenticated;
revoke insert, update on esport.audit_log from authenticated;
revoke update on esport.pending_actions from authenticated;
grant select on esport.v_best_marks, esport.v_session_load to authenticated;
revoke update on esport.sync_ops, esport.sync_conflicts from authenticated;

-- ── Polítiques ──────────────────────────────────────────────────────────
-- Lectura de dades esportives: entrenadors (app) i Nereu amb permís de lectura.
do $$
declare t text;
begin
  foreach t in array array['swimmers','groups','group_members','competitions','results','standards','coach_goals',
                           'workouts','workout_assignments','cycles','callups','callup_entries',
                           'training_sessions','session_attendance','set_logs'] loop
    execute format('create policy "llegir" on esport.%I for select to authenticated using (esport.can_read())', t);
  end loop;
  -- Dades mestres: només els entrenadors les escriuen.
  foreach t in array array['swimmers','groups','group_members','competitions','standards','coach_goals',
                           'training_sessions','session_attendance','set_logs'] loop
    execute format('create policy "entrenadors creen" on esport.%I for insert to authenticated with check (esport.is_coach_app())', t);
    execute format('create policy "entrenadors editen" on esport.%I for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app())', t);
  end loop;
end $$;

-- Nereu només pot escriure ESBORRANYS directament. Publicar, oficialitzar o arxivar passa sempre per
-- esport.nereu_confirm(), que ho valida al servidor (vegeu més avall).
-- Entrenaments: Nereu crea i edita esborranys propis.
create policy "entrenadors creen" on esport.workouts for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.workouts for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu crea esborranys" on esport.workouts for insert to authenticated
  with check (esport.nereu_can('write') and origin = 'nereu' and status = 'esborrany');
create policy "nereu edita els seus" on esport.workouts for update to authenticated
  using (esport.nereu_can('write') and origin = 'nereu' and status = 'esborrany')
  with check (esport.nereu_can('write') and origin = 'nereu' and status = 'esborrany');

create policy "entrenadors creen" on esport.workout_assignments for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.workout_assignments for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu proposa" on esport.workout_assignments for insert to authenticated
  with check (esport.nereu_can('write') and status = 'esborrany');
create policy "nereu edita propostes" on esport.workout_assignments for update to authenticated
  using (esport.nereu_can('write') and status = 'esborrany')
  with check (esport.nereu_can('write') and status = 'esborrany');

create policy "entrenadors creen" on esport.cycles for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.cycles for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu proposa" on esport.cycles for insert to authenticated
  with check (esport.nereu_can('write') and status = 'esborrany');
create policy "nereu edita propostes" on esport.cycles for update to authenticated
  using (esport.nereu_can('write') and status = 'esborrany')
  with check (esport.nereu_can('write') and status = 'esborrany');

-- Resultats: Nereu els registra com a 'pendent'; passen a 'oficial' només amb confirmació validada.
create policy "entrenadors creen" on esport.results for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.results for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu registra" on esport.results for insert to authenticated
  with check (esport.nereu_can('write') and source = 'nereu' and status = 'pendent');
create policy "nereu corregeix" on esport.results for update to authenticated
  using (esport.nereu_can('write') and source = 'nereu' and status = 'pendent')
  with check (esport.nereu_can('write') and source = 'nereu' and status = 'pendent');

-- Convocatòries: Nereu només fa esborranys; enviar-les és sempre de l'entrenador.
create policy "entrenadors creen" on esport.callups for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.callups for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu prepara" on esport.callups for insert to authenticated with check (esport.nereu_can('write') and status = 'esborrany');
create policy "nereu edita esborranys" on esport.callups for update to authenticated
  using (esport.nereu_can('write') and status = 'esborrany') with check (esport.nereu_can('write') and status = 'esborrany');
create policy "entrenadors creen" on esport.callup_entries for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors editen" on esport.callup_entries for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "nereu prepara" on esport.callup_entries for insert to authenticated
  with check (esport.nereu_can('write') and exists (select 1 from esport.callups c where c.id = callup_id and c.status = 'esborrany'));
create policy "nereu edita esborranys" on esport.callup_entries for update to authenticated
  using (esport.nereu_can('write') and exists (select 1 from esport.callups c where c.id = callup_id and c.status = 'esborrany'))
  with check (esport.nereu_can('write') and exists (select 1 from esport.callups c where c.id = callup_id and c.status = 'esborrany'));

-- Permisos de Nereu: l'assistent veu els seus; només l'entrenador (des de l'app) els canvia.
create policy "veure" on esport.nereu_grants for select to authenticated using (user_id = auth.uid() or esport.is_coach_app());
create policy "entrenadors donen" on esport.nereu_grants for insert to authenticated with check (esport.is_coach_app());
create policy "entrenadors canvien" on esport.nereu_grants for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());

-- Accions pendents: cada assistent, les seves.
create policy "les meves" on esport.pending_actions for select to authenticated using (user_id = auth.uid());
create policy "crear" on esport.pending_actions for insert to authenticated
  with check (user_id = auth.uid() and esport.nereu_can('write') and confirmed_at is null and status = 'pendent');
create policy "entrenadors veuen" on esport.pending_actions for select to authenticated using (esport.is_coach_app());
-- Cap UPDATE directe: només esport.nereu_confirm() i esport.coach_decide() canvien l'estat.

create policy "entrenadors llegeixen" on esport.audit_log for select to authenticated using (esport.is_coach_app());

alter table esport.sync_ops enable row level security;
alter table esport.sync_conflicts enable row level security;
create policy "les meves o entrenador" on esport.sync_ops for select to authenticated using (user_id = auth.uid() or esport.is_coach_app());
create policy "entrenadors" on esport.sync_conflicts for select to authenticated using (esport.is_coach_app());
create policy "registrar les meves" on esport.sync_ops for insert to authenticated with check (user_id = auth.uid());
create policy "registrar conflictes meus" on esport.sync_conflicts for insert to authenticated
  with check (exists (select 1 from esport.sync_ops o where o.op_id = sync_conflicts.op_id and o.user_id = auth.uid()));

-- ── Confirmació d'accions sensibles, validada al servidor ──────────────
-- Nereu prepara l'acció (pending_actions) i després crida nereu_confirm(id). El servidor comprova:
-- que l'acció és seva, que no ha caducat ni s'ha fet, que el compte d'assistent està actiu i que
-- l'entrenador li ha donat el permís can_publish. Sense aquest permís, l'acció queda «espera_entrenador»
-- i només un entrenador la pot aprovar des de l'app (coach_decide).
create or replace function esport.run_action(a esport.pending_actions) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := (a.payload ->> 'id')::uuid; n int;
begin
  case a.tool
    when 'publica_entrenament' then
      update esport.workouts set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'publica_assignacio' then
      update esport.workout_assignments set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'publica_cicle' then
      update esport.cycles set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'oficialitza_resultat' then
      update esport.results set status = 'oficial', version = version where id = v_id and deleted_at is null and status = 'pendent';
    when 'arxiva_entrenament' then
      update esport.workouts set deleted_at = now(), version = version where id = v_id and deleted_at is null;
    else raise exception 'ACCIO_DESCONEGUDA';
  end case;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'RES_A_FER: l''element no existeix o ja no és esborrany'; end if;
  return a.tool;
end $$;

create or replace function esport.nereu_confirm(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare a esport.pending_actions;
begin
  select * into a from esport.pending_actions where id = p_id for update;
  if not found or a.user_id <> auth.uid() then raise exception 'ACCIO_NO_TROBADA'; end if;
  if a.status <> 'pendent' then raise exception 'ACCIO_JA_DECIDIDA (%)', a.status; end if;
  if a.expires_at < now() then raise exception 'ACCIO_CADUCADA'; end if;
  if not esport.nereu_can('write') then raise exception 'SENSE_PERMIS'; end if;
  if not esport.nereu_can('publish') then
    update esport.pending_actions set status = 'espera_entrenador' where id = p_id;
    return 'espera_entrenador';
  end if;
  perform esport.run_action(a);
  update esport.pending_actions set status = 'feta', confirmed_at = now(), decided_by = auth.uid() where id = p_id;
  return 'feta';
end $$;

create or replace function esport.coach_decide(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare a esport.pending_actions;
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  select * into a from esport.pending_actions where id = p_id for update;
  if not found then raise exception 'ACCIO_NO_TROBADA'; end if;
  if a.status not in ('pendent','espera_entrenador') then raise exception 'ACCIO_JA_DECIDIDA (%)', a.status; end if;
  if p_approve then perform esport.run_action(a); end if;
  update esport.pending_actions set status = case when p_approve then 'feta' else 'rebutjada' end,
         confirmed_at = now(), decided_by = auth.uid() where id = p_id;
  return case when p_approve then 'feta' else 'rebutjada' end;
end $$;

-- ── Sincronització idempotent amb control de versions ──────────────────
-- p_op: id únic de l'operació, generat al dispositiu. Si ja s'ha aplicat, retorna el mateix resultat.
-- p_base_version: la versió que el dispositiu tenia quan va fer el canvi (null si és nou).
-- Si al servidor la fila ha canviat mentrestant, NO se sobreescriu: es desa el conflicte per resoldre'l.
create or replace function esport.sync_upsert(p_op uuid, p_device text, p_table text, p_row jsonb, p_base_version int)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := (p_row ->> 'id')::uuid; done esport.sync_ops; cur jsonb; cols text; res text;
  allowed text[] := array['workouts','workout_assignments','cycles','training_sessions','session_attendance','set_logs',
                          'swimmers','groups','group_members','coach_goals','results'];
begin
  if not (p_table = any(allowed)) then raise exception 'TAULA_NO_SINCRONITZABLE'; end if;
  if v_id is null then raise exception 'FALTA_ID'; end if;
  select * into done from esport.sync_ops where op_id = p_op;
  if found then return jsonb_build_object('op', p_op, 'result', done.result, 'repetida', true); end if;

  execute format('select to_jsonb(t) from esport.%I t where id = $1', p_table) into cur using v_id;
  select string_agg(quote_ident(column_name), ', ') into cols
    from information_schema.columns
   where table_schema = 'esport' and table_name = p_table and is_generated = 'NEVER'
     and column_name not in ('id','created_at','created_by','updated_at','updated_by','version')
     and p_row ? column_name;

  if cur is null then
    execute format('insert into esport.%I (id%s) select $1%s from jsonb_populate_record(null::esport.%I, $2)',
                   p_table, coalesce(', ' || cols, ''), coalesce(', ' || cols, ''), p_table) using v_id, p_row;
    res := 'creat';
  elsif p_base_version is not null and (cur ->> 'version')::int <> p_base_version then
    res := 'conflicte';
  elsif cols is null then
    res := 'sense_canvis';
  else
    execute format('update esport.%I t set (%s) = (select %s from jsonb_populate_record(null::esport.%I, $2)) where id = $1',
                   p_table, cols, cols, p_table) using v_id, p_row;
    res := 'actualitzat';
  end if;

  insert into esport.sync_ops (op_id, user_id, device_id, table_name, row_id, result)
  values (p_op, auth.uid(), p_device, p_table, v_id, res);
  if res = 'conflicte' then
    insert into esport.sync_conflicts (op_id, table_name, row_id, base_version, server_version, client_row, server_row)
    values (p_op, p_table, v_id, p_base_version, (cur ->> 'version')::int, p_row, cur);
  end if;
  return jsonb_build_object('op', p_op, 'result', res, 'server', case when res = 'conflicte' then cur end);
end $$;

-- ── Execució de funcions: res per a anon; run_action, touch i audit, per a ningú directament ──
revoke execute on all functions in schema esport from public, anon, authenticated;
grant execute on function esport.nereu_can(text), esport.is_coach_app(), esport.can_read(),
  esport.nereu_confirm(uuid), esport.coach_decide(uuid, boolean),
  esport.sync_upsert(uuid, text, text, jsonb, int) to authenticated;

commit;
