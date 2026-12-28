-- Desfà acces.sql: tots els entrenadors tornen a veure-ho tot. No esborra dades de nedadors, només l'assignació de grups.
-- Si s'ha aplicat nuvol.sql, primer nuvol.down.sql. Els canvis de permisos d'anon i la caducitat dels codis no es desfan: no trenquen res.
begin;
alter policy "perfil propi o entrenador" on public.profiles using (id = auth.uid() or public.is_coach());
alter policy "entrenador edita perfils" on public.profiles using (public.is_coach()) with check (public.is_coach());
alter policy "codis: entrenadors" on public.invites using (public.is_coach()) with check (public.is_coach());
alter policy "feedback: llegir" on public.feedback using (user_id = auth.uid() or public.is_coach());
alter policy "objectius: llegir" on public.goals using (user_id = auth.uid() or public.is_coach());
alter policy "notes: entrenadors" on public.anon_notes using (public.is_coach());
alter policy "notes: marcar llegides" on public.anon_notes using (public.is_coach()) with check (public.is_coach());
alter policy "notes: esborrar" on public.anon_notes using (public.is_coach());
alter policy "fitxa: el nedador veu la seva" on public.coach_sync using (public.is_coach() or swimmer_key = public.my_swimmer_id());
alter policy "fitxa: entrenadors creen" on public.coach_sync with check (public.is_coach());
alter policy "fitxa: entrenadors actualitzen" on public.coach_sync using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.assist_groups using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.assist_sessions using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.assist_marks using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.train_plans using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.tech_reviews using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.swimmer_awards using (public.is_coach()) with check (public.is_coach());
alter policy "entrenadors" on public.comp_focus using (public.is_coach()) with check (public.is_coach());
alter policy "llegir les propies o entrenador" on public.event_prefs using (public.is_coach() or swimmer_key = public.my_swimmer_id());
alter policy "entrenadors llegeixen" on public.club_data using (public.is_coach());
drop trigger guard_members on public.assist_groups;
drop function public.guard_members(), public.club_pull(jsonb), public.access_list(), public.access_set(uuid, boolean, text[]);
create or replace function public.coach_reset_password(p_user uuid, p_password text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  if char_length(p_password) < 8 then raise exception 'CONTRASENYA_CURTA'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')) where id = p_user;
end $$;
create or replace function public.coach_delete_user(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  if p_user = auth.uid() then raise exception 'NO_ET_POTS_ESBORRAR'; end if;
  delete from auth.users where id = p_user;
end $$;
drop function public.can_user(uuid), public.can_swimmer(text), public.can_group(text), public.is_head();
drop table public.coach_access;
commit;
