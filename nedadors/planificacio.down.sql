-- Desfà planificacio.sql. ATENCIÓ: esborra els plans del servidor (els mòbils conserven la seva còpia).
begin;
drop function if exists public.plan_push(text, jsonb, int), public.plan_pull();
drop table if exists public.train_plans;
commit;
