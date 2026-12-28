-- Sincronització amb versions: idempotència, conflictes i permisos. Dades inventades.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
insert into public.invites(code,role,name) values('E2','entrenador','Dos');insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c2','{"code":"E2"}');
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana"}]');
set local role authenticated;select pg_temp.com('f1');select public.access_set('00000000-0000-0000-0000-0000000000c2',false,'{g1}');
do $$ declare r jsonb; begin
 assert public.sync_push('ned','ana','{"name":"Ana","year":2013}',0)='{"result":"ok","v":1}';
 assert public.sync_push('ned','ana','{"year":2013,"name":"Ana"}',0)='{"result":"ok","v":1}','enviar-ho dues vegades no fa res';
 assert public.sync_push('ned','ana','{"name":"Ana","year":2012}',1)->>'v'='2';
 r:=public.sync_push('ned','ana','{"name":"Ana","year":2014}',1);assert r->>'result'='conflicte' and r#>>'{data,year}'='2012' and r->>'v'='2';
 perform public.sync_push('ned','biel','{"name":"Biel"}',0);perform public.sync_push('own','w1','{"id":"w1"}',0);perform public.sync_push('live','l1','{"id":"l1"}',0);
 assert jsonb_array_length(public.sync_pull()->'rows')=4;assert jsonb_array_length(public.sync_pull(now()+interval '1 minute')->'rows')=0;end $$;
select pg_temp.com('c2');
do $$ declare r jsonb; begin r:=public.sync_pull();assert jsonb_array_length(r->'rows')=1 and r#>>'{rows,0,id}'='ana','veu nedadors o entrenaments d''altres: '||r;
 assert public.sync_push('ned','biel','{"name":"z"}',1)->>'result'='prohibit';assert public.sync_push('own','w1','{"id":"w1","meu":1}',0)->>'v'='1','cada compte té els seus';
 assert public.sync_push('ned','ana',null,2)->>'v'='3';assert public.sync_push('ned','ana',null,2)->>'result'='ok';end $$;
select pg_temp.falla($q$insert into public.sync_docs(kind,owner,id,data) values('own','00000000-0000-0000-0000-0000000000f1','w9','{}')$q$),pg_temp.falla($q$insert into public.sync_docs(kind,owner,id,data) values('ned','00000000-0000-0000-0000-0000000000c2','ana','{}')$q$);
do $$ begin assert (select count(*) from public.sync_docs where owner='00000000-0000-0000-0000-0000000000f1')=0; end $$;
select pg_temp.com('f1');do $$ begin assert (select x->'deleted' from jsonb_array_elements(public.sync_pull()->'rows') x where x->>'id'='ana')='true';assert public.sync_push('ned','ana','{"name":"Ana"}',3)->>'v'='4'; end $$;
reset role;delete from auth.users where id='00000000-0000-0000-0000-0000000000c2';do $$ begin assert (select count(*) from public.sync_docs where owner='00000000-0000-0000-0000-0000000000c2')=0; end $$;
rollback;
\echo sincronització OK
