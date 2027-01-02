-- Desfà preparacio.sql i preparacio-cataleg.sql. Esborra rutines, permisos i prescripcions: fes-ne una còpia abans.
begin;
drop trigger prep_cleanup on public.profiles;
drop function public.prep_cleanup(), public.my_prep(), public.my_prep_can(text, text), public.prep_paused(text);
drop table public.prep_ends, public.prep_prescriptions, public.prep_checks, public.prep_restrictions, public.prep_routine_versions, public.prep_routines, public.prep_signs;
drop function public.prep_guard(), public.prep_sign_guard(), public.prep_check_guard(), public.prep_stop_guard(), public.prep_load(jsonb, jsonb), public.prep_why(text, jsonb, boolean), public.prep_dose(jsonb, text, jsonb), public.prep_num(jsonb, numeric, boolean),
  public.prep_missing(text, text), public.prep_allowed(text, text, text), public.prep_unsigned(text), public.prep_same(text, int), public.prep_cat(text), public.prep_restricted(text, text);
drop table public.prep_catalog, public.prep_goals;
commit;
