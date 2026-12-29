-- Files de setmana de la planificació: cada entrenador només les dels seus grups. Postgres local, mai al projecte real.
\set ON_ERROR_STOP 1
begin;
insert into public.invites(code,role,name) values('PC','entrenador','Coordinadora'),('PL','entrenador','Limitat'),('PN','nedador','Nedador');
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000e1','{"code":"PC"}'),('00000000-0000-0000-0000-0000000000e2','{"code":"PL"}'),('00000000-0000-0000-0000-0000000000e3','{"code":"PN"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000e1',true,'{}'),('00000000-0000-0000-0000-0000000000e2',false,'{g1}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
set local role authenticated;select pg_temp.com('e1');
do $$ begin perform public.plan_push('g1','{"km":1}',0);perform public.plan_push('g2~2027-01-04','{"ses":{}}',0);perform public.plan_push('cne-llicencies','{"lic":{}}',0); end $$;
select pg_temp.com('e2');
do $$ declare r jsonb; begin r:=public.plan_push('g1~2027-01-04','{"ses":{}}',0);assert r->>'result'='ok';
 assert (select array_agg(id order by id) from public.train_plans)=array['g1','g1~2027-01-04'],'només el seu grup i les seves setmanes'; end $$;
select pg_temp.falla($$select public.plan_push('g2~2027-01-11','{"ses":{}}',0)$$);select pg_temp.falla($$select public.plan_push('g11','{}',0)$$);
select pg_temp.com('e3');do $$ begin assert (select count(*) from public.train_plans)=0,'un nedador no en veu cap'; end $$;select pg_temp.falla($$select public.plan_push('g1~2027-01-11','{}',0)$$);
reset role;set local role anon;select pg_temp.falla('select * from public.train_plans');
rollback;
