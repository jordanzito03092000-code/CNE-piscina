-- Proves de permisos i conflictes d'assistencia.sql (Postgres local amb la simulació de Supabase; mai al projecte real).
\set ON_ERROR_STOP 1
insert into public.invites(code,role,name) values('E1','entrenador','Entrenador 1'),('E2','entrenador','Entrenador 2'),('N1','nedador','Nedador');
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000e1','{"code":"E1"}'),('00000000-0000-0000-0000-0000000000e2','{"code":"E2"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"N1"}');
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
set role authenticated;select pg_temp.com('e1');
do $$ declare r jsonb; g jsonb:='{"id":"g1","name":"Aleví","sched":[],"m":2600,"members":[{"k":"x","n":"X"}],"deleted":false}'; s jsonb:='{"id":"2026-12-21|g1|18:00","g":"g1","d":"2026-12-21","t":"18:00","min":75,"done":true,"pm":2600,"m":2500,"l":{"x":{"n":"X","s":"p"},"y":{"n":"Y","s":"a"}}}';
begin
 r:=public.assist_push('g',g,0);assert r->>'result'='ok' and r->>'v'='1';
 r:=public.assist_push('s',s,0);assert r->>'v'='1';
 r:=public.assist_push('s',s,0);assert r->>'result'='ok' and r->>'v'='1','repetir no duplica';
 perform pg_temp.com('e2');
 r:=public.assist_push('s',jsonb_set(s,'{l,y,s}','"j"'),1);assert r->>'v'='2';
 perform pg_temp.com('e1');
 r:=public.assist_push('s',jsonb_set(s,'{l,x,s}','"a"'),1);assert r->>'result'='conflicte' and r#>>'{server,l,y,s}'='j','no trepitja';
 r:=public.assist_push('s','{"id":"2026-12-21|g1|18:00","g":"g1","d":"2026-12-21","t":"18:00","min":75,"done":false,"pm":2600,"m":null,"l":{}}',2);assert r->>'v'='3';
 r:=public.assist_push('s',jsonb_set(s,'{l,z}','{"n":"Z","s":"p","x":true}')||'{"id":"2026-12-22|g1|18:00","d":"2026-12-22"}',0);
 assert public.assist_push('s',jsonb_set(s,'{l,z}','{"n":"Z","s":"p","x":true}')||'{"id":"2026-12-22|g1|18:00","d":"2026-12-22"}',0)->>'v'='1','el dia extra es conserva';
 delete from public.assist_sessions where id='2026-12-22|g1|18:00';
 r:=public.assist_pull('2026-01-01');assert jsonb_array_length(r->'groups')=1 and r#>>'{sessions,0,done}'='false' and r#>'{sessions,0,l}'='{}'::jsonb;
 assert jsonb_array_length(public.assist_pull('2027-01-01')->'sessions')=0;
 r:=public.assist_push('s',s,3);
end $$;
select pg_temp.falla($$select public.assist_push('s','{"id":"z","g":"g1","d":"2026-12-21","t":"18:00","done":true,"l":{"x":{"n":"X","s":"mala"}}}',0)$$);
select pg_temp.com('a1');
do $$ begin assert (select count(*) from public.assist_marks)=0 and (select count(*) from public.assist_sessions)=0 and (select count(*) from public.assist_groups)=0,'un nedador no veu res'; end $$;
select pg_temp.falla('select public.assist_pull(current_date)');
select pg_temp.falla($$select public.assist_push('g','{"id":"h","name":"H","sched":[],"members":[]}',0)$$);
select pg_temp.falla($$insert into public.assist_groups(id,name) values('h','H')$$);
do $$ declare n int; begin update public.assist_marks set status='p';get diagnostics n=row_count;assert n=0; delete from public.assist_marks;get diagnostics n=row_count;assert n=0; end $$;
reset role;set role anon;
select pg_temp.falla('select public.assist_pull(current_date)');
select pg_temp.falla('select * from public.assist_marks');
reset role;
\echo permisos i conflictes: correctes
