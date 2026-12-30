-- Desfà preparacio.sql. Esborra rutines i prescripcions: fes-ne una còpia abans.
begin;
drop trigger prep_cleanup on public.profiles;
drop function public.prep_cleanup(), public.my_prep();
drop table public.prep_ends, public.prep_prescriptions, public.prep_checks, public.prep_restrictions, public.prep_routine_versions, public.prep_routines;
drop function public.prep_guard(), public.prep_restricted(text, text), public.prep_allowed(text, text, text);
commit;
