-- App dels nedadors del C.N. Escaldes: base de dades a Supabase.
-- Com s'usa: Supabase → SQL Editor → New query → enganxa tot aquest fitxer → Run.
-- Es pot tornar a executar: no esborra dades.
-- Al final et mostra un codi d'entrenador: amb aquest codi et crees el teu compte a l'app.

create extension if not exists pgcrypto with schema extensions;

-- ── Taules ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'nedador' check (role in ('nedador','entrenador')),
  name text not null,
  swimmer_id text,                 -- id del nedador a resultats-data (marques FAN)
  consent_by text,                 -- qui ha donat el consentiment (pare, mare, tutor o el mateix nedador si és major d'edat)
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.invites (
  code text primary key,
  role text not null default 'nedador' check (role in ('nedador','entrenador')),
  name text not null,
  swimmer_id text,
  created_at timestamptz not null default now(),
  used_by uuid references auth.users on delete set null,
  used_at timestamptz
);

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  day date not null default current_date,
  kind text not null default 'dia' check (kind in ('dia','setmana')),
  energia smallint check (energia between 1 and 5),
  son smallint check (son between 1 and 5),
  anim smallint check (anim between 1 and 5),
  rpe smallint check (rpe between 1 and 10),
  setmana smallint check (setmana between 1 and 5),
  pain text check (char_length(pain) <= 60),
  txt text check (char_length(txt) <= 2000),
  good text check (char_length(good) <= 2000),
  better text check (char_length(better) <= 2000),
  help text check (char_length(help) <= 2000),
  created_at timestamptz not null default now(),
  unique (user_id, day, kind)
);

create table if not exists public.goals (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  event text not null check (char_length(event) <= 40),
  time numeric(7,2) not null check (time > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, event)
);

-- Notes anònimes: no hi ha cap columna amb l'usuari ni l'hora exacta, només el dia.
create table if not exists public.anon_notes (
  id bigint generated always as identity primary key,
  day date not null default current_date,
  cat text not null check (char_length(cat) <= 40),
  txt text not null check (char_length(txt) between 1 and 2000),
  seen boolean not null default false
);

-- ── Funcions ───────────────────────────────────────────────────────────
create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'entrenador');
$$;

-- Abans de crear el compte, l'app comprova el codi (només diu si és vàlid i de qui és).
create or replace function public.check_invite(p_code text) returns table (name text, role text)
language sql stable security definer set search_path = public as $$
  select i.name, i.role from public.invites i where i.code = upper(trim(p_code)) and i.used_by is null;
$$;

-- Quan algú es crea un compte: sense codi vàlid no es pot crear.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv public.invites;
begin
  select * into inv from public.invites
   where code = upper(trim(new.raw_user_meta_data->>'code')) and used_by is null
   for update;
  if not found then
    raise exception 'CODI_NO_VALID';
  end if;
  insert into public.profiles (id, role, name, swimmer_id, consent_by, consent_at)
  values (new.id, inv.role, inv.name, inv.swimmer_id,
          nullif(trim(new.raw_user_meta_data->>'consent_by'), ''),
          case when new.raw_user_meta_data->>'consent_by' is not null then now() end);
  update public.invites set used_by = new.id, used_at = now() where code = inv.code;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- L'entrenador canvia la contrasenya d'un nedador que l'ha oblidat.
create or replace function public.coach_reset_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  if char_length(p_password) < 8 then raise exception 'CONTRASENYA_CURTA'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf'))
   where id = p_user;
end $$;

-- L'entrenador esborra un compte i totes les seves dades (dret de supressió).
create or replace function public.coach_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  if p_user = auth.uid() then raise exception 'NO_ET_POTS_ESBORRAR'; end if;
  delete from auth.users where id = p_user;
end $$;

-- Perquè el projecte gratuït no s'aturi (es crida dos cops al dia des de GitHub).
create or replace function public.ping() returns int language sql stable as $$ select 1 $$;

revoke all on function public.coach_reset_password(uuid, text) from public, anon;
revoke all on function public.coach_delete_user(uuid) from public, anon;
grant execute on function public.coach_reset_password(uuid, text) to authenticated;
grant execute on function public.coach_delete_user(uuid) to authenticated;
grant execute on function public.check_invite(text) to anon, authenticated;
grant execute on function public.ping() to anon, authenticated;

-- ── Permisos (Row Level Security) ──────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.feedback enable row level security;
alter table public.goals enable row level security;
alter table public.anon_notes enable row level security;

drop policy if exists "perfil propi o entrenador" on public.profiles;
create policy "perfil propi o entrenador" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_coach());
drop policy if exists "entrenador edita perfils" on public.profiles;
create policy "entrenador edita perfils" on public.profiles for update to authenticated
  using (public.is_coach()) with check (public.is_coach());

drop policy if exists "codis: entrenadors" on public.invites;
create policy "codis: entrenadors" on public.invites for all to authenticated
  using (public.is_coach()) with check (public.is_coach());

drop policy if exists "feedback: llegir" on public.feedback;
create policy "feedback: llegir" on public.feedback for select to authenticated
  using (user_id = auth.uid() or public.is_coach());
drop policy if exists "feedback: escriure el propi" on public.feedback;
create policy "feedback: escriure el propi" on public.feedback for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "feedback: canviar el propi" on public.feedback;
create policy "feedback: canviar el propi" on public.feedback for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "objectius: llegir" on public.goals;
create policy "objectius: llegir" on public.goals for select to authenticated
  using (user_id = auth.uid() or public.is_coach());
drop policy if exists "objectius: els propis" on public.goals;
create policy "objectius: els propis" on public.goals for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Qualsevol compte pot enviar una nota anònima; només els entrenadors les llegeixen.
drop policy if exists "notes: enviar" on public.anon_notes;
create policy "notes: enviar" on public.anon_notes for insert to authenticated
  with check (seen = false and day = current_date);
drop policy if exists "notes: entrenadors" on public.anon_notes;
create policy "notes: entrenadors" on public.anon_notes for select to authenticated using (public.is_coach());
drop policy if exists "notes: marcar llegides" on public.anon_notes;
create policy "notes: marcar llegides" on public.anon_notes for update to authenticated
  using (public.is_coach()) with check (public.is_coach());
drop policy if exists "notes: esborrar" on public.anon_notes;
create policy "notes: esborrar" on public.anon_notes for delete to authenticated using (public.is_coach());

-- ── Primer codi d'entrenador ───────────────────────────────────────────
-- Si encara no hi ha cap entrenador ni cap codi d'entrenador, en crea un i te'l mostra.
insert into public.invites (code, role, name)
select upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 8)), 'entrenador', 'Entrenador'
where not exists (select 1 from public.profiles where role = 'entrenador')
  and not exists (select 1 from public.invites where role = 'entrenador' and used_by is null);

select code as "El teu codi d'entrenador", name from public.invites where role = 'entrenador' and used_by is null;

-- ── Fitxes de l'app d'entrenadors (2026-12-20) ─────────────────────────
-- L'app d'entrenadors hi puja, per a cada nedador, el nom, l'any, les marques afegides a mà i les proves previstes.
-- Cada nedador només llegeix la seva fila; només els entrenadors escriuen.
create table if not exists public.coach_sync (
  swimmer_key text primary key check (char_length(swimmer_key) <= 80),
  name text not null check (char_length(name) <= 80),
  year int,
  manual jsonb not null default '[]'::jsonb,
  plan jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.coach_sync enable row level security;
create or replace function public.my_swimmer_id() returns text
language sql stable security definer set search_path = public as $$
  select swimmer_id from public.profiles where id = auth.uid();
$$;
drop policy if exists "fitxa: el nedador veu la seva" on public.coach_sync;
create policy "fitxa: el nedador veu la seva" on public.coach_sync for select to authenticated
  using (public.is_coach() or swimmer_key = public.my_swimmer_id());
drop policy if exists "fitxa: entrenadors creen" on public.coach_sync;
create policy "fitxa: entrenadors creen" on public.coach_sync for insert to authenticated with check (public.is_coach());
drop policy if exists "fitxa: entrenadors actualitzen" on public.coach_sync;
create policy "fitxa: entrenadors actualitzen" on public.coach_sync for update to authenticated
  using (public.is_coach()) with check (public.is_coach());

-- ── Mode per als més petits i respostes de la família (2026-12-20) ─────
alter table public.feedback
  add column if not exists fam_energia smallint check (fam_energia between 1 and 5),
  add column if not exists fam_son smallint check (fam_son between 1 and 5),
  add column if not exists fam_anim smallint check (fam_anim between 1 and 5),
  add column if not exists fam_txt text check (char_length(fam_txt) <= 2000),
  add column if not exists kids boolean not null default false;

-- ── Paraules per descriure com se senten (2026-12-21) ─────
alter table public.feedback
  add column if not exists words text[] check (cardinality(words) <= 20),
  add column if not exists why text[] check (cardinality(why) <= 10),
  add column if not exists pain_since text check (char_length(pain_since) <= 40),
  add column if not exists pain_how text check (char_length(pain_how) <= 1000),
  add column if not exists fam_nosap text[] check (cardinality(fam_nosap) <= 3);

-- ── Balanç físic i psicològic (2026-12-24) ─────
alter table public.feedback
  -- totes les escales: 5 = millor (músculs frescos, moltes ganes, molt tranquil)
  add column if not exists musc smallint check (musc between 1 and 5),
  add column if not exists ganes smallint check (ganes between 1 and 5),
  add column if not exists calma smallint check (calma between 1 and 5),
  add column if not exists son_h numeric(3,1) check (son_h between 3 and 14),
  add column if not exists minuts smallint check (minuts between 10 and 300);
