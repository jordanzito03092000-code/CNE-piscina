-- Desfà concurrencia.sql. Els objectius, les respostes i les preferències es conserven. L'històric d'objectius s'esborra: abans, desa'n una còpia.
--   select * from public.swimmer_goal_log order by id;
begin;
drop trigger goal_log on public.swimmer_goals;
drop function public.goal_log(), public.goal_confirma(bigint, int, text, boolean), public.goal_estat(bigint, text, text), public.pref_posa(text, text, text), public.access_mine();
drop table public.swimmer_goal_log;
grant update, delete on public.swimmer_goals to authenticated;
commit;
