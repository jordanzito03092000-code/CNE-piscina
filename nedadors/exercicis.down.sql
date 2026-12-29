-- Desfà exercicis.sql. Esborra el que els entrenadors han triat per a cada nedador: fes-ne una còpia abans.
begin;
drop trigger if exists exercise_plans_cleanup on public.profiles;
drop function if exists public.exercise_plans_cleanup();
drop table if exists public.exercise_plans;
commit;
