-- Proves de permisos i conflictes de planificacio.sql (Postgres local amb la simulació de Supabase; mai al projecte real).
\set ON_ERROR_STOP 1
begin;
insert into public.invites(code,role,name) values('PE1','entrenador','Entrenador 1'),('PN1','nedador','Nedador');
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000d1','{"code":"PE1"}'),('00000000-0000-0000-0000-0000000000d2','{"code":"PN1"}');
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
set local role authenticated;select pg_temp.com('d1');
do $$ declare r jsonb; begin
 r:=public.plan_push('g1','{"km":20}',0);assert r->>'v'='1';
 r:=public.plan_push('g1','{"km":20}',0);assert r->>'result'='ok' and r->>'v'='1','repetir no duplica';
 r:=public.plan_push('g1','{"km":21}',1);assert r->>'v'='2';
 r:=public.plan_push('g1','{"km":30}',1);assert r->>'result'='conflicte' and r#>>'{plan,km}'='21' and r->>'v'='2','no trepitja';
 r:=public.plan_push('g1','{"km":30}',2);assert r->>'v'='3';
 assert jsonb_array_length(public.plan_pull())=1; end $$;
select pg_temp.falla($$select public.plan_push('g2','[]',0)$$);
select pg_temp.com('d2');
do $$ begin assert (select count(*) from public.train_plans)=0,'un nedador no veu res'; end $$;
select pg_temp.falla('select public.plan_pull()');select pg_temp.falla($$select public.plan_push('g1','{}',3)$$);select pg_temp.falla($$insert into public.train_plans(id,plan) values('h','{}')$$);
reset role;set local role anon;select pg_temp.falla('select public.plan_pull()');select pg_temp.falla('select * from public.train_plans');
rollback;
