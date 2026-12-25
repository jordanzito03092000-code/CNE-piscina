-- Desfà assistencia.sql. ATENCIÓ: esborra totes les llistes passades. Fes-ne una còpia abans.
begin;
drop function if exists public.assist_push(text, jsonb, int), public.assist_pull(date);
drop function if exists public.assist_session_json(public.assist_sessions), public.assist_group_json(public.assist_groups);
drop table if exists public.assist_marks, public.assist_sessions, public.assist_groups;
commit;
