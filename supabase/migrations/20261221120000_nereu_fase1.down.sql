-- Reversió de 20261221120000_nereu_fase1.sql: deixa la base de dades com el 2026-12-21 abans de Nereu.
-- ATENCIÓ: esborra l'esquema esport i totes les seves dades. Fes-ne una còpia abans si ja s'ha fet servir.
begin;

drop schema if exists esport cascade;

drop policy if exists "nereu: sense acces" on public.feedback;
drop policy if exists "nereu: sense acces" on public.anon_notes;
drop policy if exists "nereu: sense acces" on public.goals;
drop policy if exists "nereu: sense acces" on public.invites;
drop policy if exists "nereu: sense acces" on public.coach_sync;
drop policy if exists "nereu: sense acces" on public.exercises;
drop policy if exists "nereu: nomes el propi perfil" on public.profiles;
drop policy if exists "nereu: sense videos" on storage.objects;
drop policy if exists "notes: esborrar" on public.anon_notes;
drop policy if exists "fitxa: entrenadors esborren" on public.coach_sync;

-- Si hi ha comptes d'assistent, es converteixen en res: s'esborren abans de tornar a la restricció antiga.
delete from auth.users where id in (select id from public.profiles where role = 'assistent');
delete from public.invites where role = 'assistent';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('nedador','entrenador'));
alter table public.invites drop constraint if exists invites_role_check;
alter table public.invites add constraint invites_role_check check (role in ('nedador','entrenador'));

drop function if exists public.coach_reset_password(uuid, text);
drop function if exists public.coach_delete_user(uuid);
drop function if exists public.is_assistant();
drop function if exists public.is_oauth_client();

alter function public.ping() reset search_path;
grant execute on function public.is_coach(), public.check_invite(text), public.handle_new_user(), public.ping(), public.my_swimmer_id()
  to public, anon, authenticated, service_role;

commit;
