-- Desfà perfil.sql. Esborra resultats privats, tècnica, assoliments i preferències: fes-ne una còpia abans.
-- El cubell «series» s'ha de buidar i esborrar des de Supabase → Storage.
begin;
drop policy "series: entrenadors llegeixen" on storage.objects;
drop trigger perfil_esborrat on public.profiles;
drop function public.profile_cleanup(), public.my_profile(), public.tech_publish(text);
drop table public.club_data, public.tech_reviews, public.swimmer_awards, public.comp_focus, public.event_prefs;
commit;
