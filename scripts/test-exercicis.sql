-- Proves de permisos d'exercicis.sql (Postgres local; mai al projecte real). Dades inventades.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
insert into public.invites(code,role,name,swimmer_id) values('DC','entrenador','Coordinadora',null),('DL','entrenador','Entrenador d''un grup',null),('DA','nedador','Ana','ana'),('DB','nedador','Biel','biel'),('DX','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"DC"}'),('00000000-0000-0000-0000-0000000000c2','{"code":"DL"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"DA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"DB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"DX"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000c1',true,'{}'),('00000000-0000-0000-0000-0000000000c2',false,'{g2}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"}]');
set local role authenticated;select pg_temp.com('c1');
insert into public.exercise_plans(swimmer_key,kind,ref,dose) values('ana','rut','r-maluc',null),('ana','ex','pectoral','1 × 20 s'),('biel','rut','r-suau',null);
select pg_temp.falla($$insert into public.exercise_plans(swimmer_key,kind,ref) values('ana','altre','x')$$);
select pg_temp.falla($$insert into public.exercise_plans(swimmer_key,kind,ref) values('ana','ex','<b>')$$);
select pg_temp.com('c2');
do $$ begin assert (select count(*) from public.exercise_plans)=1,'només el seu grup'; end $$;
select pg_temp.falla($$insert into public.exercise_plans(swimmer_key,kind,ref) values('ana','ex','esquat')$$);
select pg_temp.com('a1');
do $$ declare r bigint; begin assert (select count(*) from public.exercise_plans)=2 and not exists(select 1 from public.exercise_plans where swimmer_key<>'ana'),'només el seu';
 update public.exercise_plans set dose='9 × 99'; get diagnostics r=row_count; assert r=0,'no es canvia la dosi'; delete from public.exercise_plans; get diagnostics r=row_count; assert r=0,'ni esborra'; end $$;
select pg_temp.falla($$insert into public.exercise_plans(swimmer_key,kind,ref) values('ana','ex','salt-vertical')$$);
select pg_temp.com('e1');
do $$ begin assert (select count(*) from public.exercise_plans)=0,'sense fitxa, res'; end $$;
reset role;set local role anon;select pg_temp.falla('select * from public.exercise_plans');
reset role;delete from auth.users where id='00000000-0000-0000-0000-0000000000a1';
do $$ begin assert not exists(select 1 from public.exercise_plans where swimmer_key='ana') and exists(select 1 from public.exercise_plans where swimmer_key='biel'),'supressió'; end $$;
select 'exercicis: OK';
rollback;
