-- Accés per entrenador i enduriment de permisos (2026-12-28). No esborra cap dada. Per desfer-ho: acces.down.sql.
-- Abans: qualsevol entrenador ho veia tot. Ara: el coordinador ho veu tot; la resta, només els grups que se li assignen.
-- Els entrenadors que ja existeixen queden com a coordinadors: per a ells no canvia res. Els nous no veuen res fins que se'ls assigna un grup.
begin;

create table public.coach_access (
  user_id uuid primary key references public.profiles on delete cascade,
  tot boolean not null default false,
  grups text[] not null default '{}' check (cardinality(grups) <= 50),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.coach_access enable row level security;
revoke all on public.coach_access from anon, authenticated;
insert into public.coach_access (user_id, tot) select id, true from public.profiles where role = 'entrenador';

-- ── Qui pot veure què ──
create function public.is_head() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join public.coach_access a on a.user_id = p.id where p.id = auth.uid() and p.role = 'entrenador' and a.tot) $$;
create function public.can_group(p_group text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join public.coach_access a on a.user_id = p.id
    where p.id = auth.uid() and p.role = 'entrenador' and (a.tot or p_group = any (a.grups))) $$;
create function public.can_swimmer(p_key text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join public.coach_access a on a.user_id = p.id
    where p.id = auth.uid() and p.role = 'entrenador' and (a.tot or exists (
      select 1 from public.assist_groups g where g.id = any (a.grups) and not g.deleted and g.members @> jsonb_build_array(jsonb_build_object('k', p_key))))) $$;
create function public.can_user(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_head() or exists (select 1 from public.profiles p where p.id = p_user and p.role = 'nedador' and p.swimmer_id is not null and public.can_swimmer(p.swimmer_id)) $$;

-- ── Polítiques ──
alter policy "perfil propi o entrenador" on public.profiles using (id = auth.uid() or public.can_user(id));
alter policy "entrenador edita perfils" on public.profiles using (public.is_head()) with check (public.is_head());
alter policy "codis: entrenadors" on public.invites using (public.is_head()) with check (public.is_head());
alter policy "feedback: llegir" on public.feedback using (user_id = auth.uid() or public.can_user(user_id));
alter policy "objectius: llegir" on public.goals using (user_id = auth.uid() or public.can_user(user_id));
-- Les notes anònimes no porten nom ni grup: només les llegeix el coordinador.
alter policy "notes: entrenadors" on public.anon_notes using (public.is_head());
alter policy "notes: marcar llegides" on public.anon_notes using (public.is_head()) with check (public.is_head());
do $$ begin
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'anon_notes' and policyname = 'notes: esborrar') then
    alter policy "notes: esborrar" on public.anon_notes using (public.is_head());
  else create policy "notes: esborrar" on public.anon_notes for delete to authenticated using (public.is_head()); end if;
end $$;
alter policy "fitxa: el nedador veu la seva" on public.coach_sync using (public.can_swimmer(swimmer_key) or swimmer_key = public.my_swimmer_id());
alter policy "fitxa: entrenadors creen" on public.coach_sync with check (public.can_swimmer(swimmer_key));
alter policy "fitxa: entrenadors actualitzen" on public.coach_sync using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
alter policy "entrenadors" on public.assist_groups using (public.can_group(id)) with check (public.can_group(id));
alter policy "entrenadors" on public.assist_sessions using (public.can_group(group_id)) with check (public.can_group(group_id));
alter policy "entrenadors" on public.assist_marks
  using (exists (select 1 from public.assist_sessions s where s.id = session_id and public.can_group(s.group_id)))
  with check (exists (select 1 from public.assist_sessions s where s.id = session_id and public.can_group(s.group_id)));
-- La fila de llicències porta tots els nedadors del club: només el coordinador.
alter policy "entrenadors" on public.train_plans using (public.can_group(id)) with check (public.can_group(id));
alter policy "entrenadors" on public.tech_reviews using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
alter policy "entrenadors" on public.swimmer_awards using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
alter policy "entrenadors" on public.comp_focus using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
alter policy "llegir les propies o entrenador" on public.event_prefs using (public.can_swimmer(swimmer_key) or swimmer_key = public.my_swimmer_id());
alter policy "entrenadors llegeixen" on public.club_data using (public.is_head());

-- Un entrenador de grup pot canviar l'horari del seu grup, però no afegir-hi nedadors: seria donar-se accés a ell mateix.
create function public.guard_members() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_head() then return new; end if;
  if tg_op = 'INSERT' or exists (select 1 from jsonb_array_elements(new.members) x where not old.members @> jsonb_build_array(jsonb_build_object('k', x ->> 'k')))
    or new.deleted is distinct from old.deleted then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  return new;
end $$;
create trigger guard_members before insert or update on public.assist_groups for each row execute function public.guard_members();

-- Resultats i sèries: el coordinador ho rep tot; els altres, només els seus nedadors. p_have = {id: updated_at que ja té el mòbil}.
create function public.club_pull(p_have jsonb default '{}') returns table (id text, data jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare ks text[]; h boolean := public.is_head();
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if not h then
    select coalesce(array_agg(distinct m ->> 'k'), '{}') into ks from public.coach_access a join public.assist_groups g on g.id = any (a.grups) and not g.deleted
      cross join lateral jsonb_array_elements(g.members) m where a.user_id = auth.uid();
  end if;
  return query select c.id, case when h then c.data when c.id = 'resultats' then c.data || jsonb_build_object(
      'swimmers', coalesce((select jsonb_agg(x) from jsonb_array_elements(c.data -> 'swimmers') x where x ->> 'id' = any (ks)), '[]'),
      'marks', coalesce((select jsonb_agg(x) from jsonb_array_elements(c.data -> 'marks') x where x ->> 's' = any (ks)), '[]'),
      'ranks', jsonb_build_object('season', c.data #> '{ranks,season}', 'list', coalesce((select jsonb_agg(x) from jsonb_array_elements(c.data #> '{ranks,list}') x where x ->> 's' = any (ks)), '[]')),
      'gone', '[]'::jsonb)
    else jsonb_build_object('docs', coalesce((select jsonb_agg(d || jsonb_build_object('club', coalesce((select jsonb_agg(x) from jsonb_array_elements(d -> 'club') x where x ->> 'sid' = any (ks)), '[]'))) from jsonb_array_elements(c.data -> 'docs') d), '[]')) end, c.updated_at
  from public.club_data c where c.id in ('resultats', 'series') and (p_have ->> c.id is null or (p_have ->> c.id)::timestamptz is distinct from c.updated_at);
end $$;

-- ── Gestió d'accessos (coordinador) ──
create function public.access_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_head() then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'tot', coalesce(a.tot, false), 'grups', coalesce(a.grups, '{}'), 'jo', p.id = auth.uid()) order by p.name)
    from public.profiles p left join public.coach_access a on a.user_id = p.id where p.role = 'entrenador'), '[]');
end $$;
create function public.access_set(p_user uuid, p_tot boolean, p_grups text[]) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_head() then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if not exists (select 1 from public.profiles where id = p_user and role = 'entrenador') then raise exception 'NO_ES_ENTRENADOR'; end if;
  if not p_tot and p_user = auth.uid() then raise exception 'SEMPRE_HI_HA_UN_COORDINADOR'; end if;
  insert into public.coach_access (user_id, tot, grups, updated_by) values (p_user, p_tot, coalesce(p_grups, '{}'), auth.uid())
    on conflict (user_id) do update set tot = excluded.tot, grups = excluded.grups, updated_at = now(), updated_by = auth.uid();
end $$;
-- Contrasenyes i baixes de comptes: el supabase.sql les definia, però no eren a producció.
create or replace function public.coach_reset_password(p_user uuid, p_password text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_head() then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if char_length(p_password) < 8 then raise exception 'CONTRASENYA_CURTA'; end if;
  if exists (select 1 from public.profiles where id = p_user and role = 'entrenador') and p_user <> auth.uid() then raise exception 'NOMES_NEDADORS'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')) where id = p_user;
  delete from auth.sessions where user_id = p_user and p_user <> auth.uid();  -- tanca les sessions obertes
end $$;
create or replace function public.coach_delete_user(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_head() then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
  if p_user = auth.uid() then raise exception 'NO_ET_POTS_ESBORRAR'; end if;
  delete from auth.users where id = p_user;
end $$;

-- ── Codis d'invitació: caduquen als 14 dies ──
create or replace function public.check_invite(p_code text) returns table (name text, role text) language sql stable security definer set search_path = '' as $$
  select i.name, i.role from public.invites i where i.code = upper(trim(p_code)) and i.used_by is null and i.used_at is null and i.created_at > now() - interval '14 days' $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare inv public.invites;
begin
  select * into inv from public.invites where code = upper(trim(new.raw_user_meta_data ->> 'code')) and used_by is null and used_at is null
    and created_at > now() - interval '14 days' for update;
  if not found then raise exception 'CODI_NO_VALID'; end if;
  insert into public.profiles (id, role, name, swimmer_id, consent_by, consent_at)
  values (new.id, inv.role, inv.name, inv.swimmer_id, nullif(trim(new.raw_user_meta_data ->> 'consent_by'), ''),
    case when nullif(trim(new.raw_user_meta_data ->> 'consent_by'), '') is not null then now() end);
  update public.invites set used_by = new.id, used_at = now() where code = inv.code;
  return new;
end $$;

-- ── Defensa en profunditat ──
revoke all on public.profiles, public.invites, public.feedback, public.goals, public.anon_notes, public.coach_sync, public.exercises from anon;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter function public.ping() set search_path = '';
revoke all on function public.handle_new_user(), public.guard_members() from public, anon, authenticated;
revoke all on function public.is_coach(), public.my_swimmer_id(), public.is_head(), public.can_group(text), public.can_swimmer(text), public.can_user(uuid),
  public.club_pull(jsonb), public.access_list(), public.access_set(uuid, boolean, text[]), public.coach_reset_password(uuid, text), public.coach_delete_user(uuid) from public, anon;
grant execute on function public.is_coach(), public.my_swimmer_id(), public.is_head(), public.can_group(text), public.can_swimmer(text), public.can_user(uuid),
  public.club_pull(jsonb), public.access_list(), public.access_set(uuid, boolean, text[]), public.coach_reset_password(uuid, text), public.coach_delete_user(uuid) to authenticated;
commit;
