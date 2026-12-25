-- Proves de permisos de perfil.sql (Postgres local amb la simulació de Supabase; mai al projecte real). Dades inventades.
\set ON_ERROR_STOP 1
begin;
insert into public.invites(code,role,name,swimmer_id) values('PC','entrenador','Entrenador',null),('PA','nedador','Ana','ana'),('PB','nedador','Biel','biel'),('PX','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"PC"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"PA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"PB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"PX"}');
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
set local role authenticated;select pg_temp.com('a1');
do $$ begin assert public.my_profile()->'resultats'->'marks'='[]','sense dades encara no falla'; end $$;
reset role;
insert into public.club_data values('resultats','{"checked":"2026-12-25","pool":"25 m","swimmers":[{"id":"ana","name":"Ana","year":2013,"sex":"F","docs":["R:x"]},{"id":"biel","name":"Biel","year":2017,"sex":"M"}],"comps":[{"id":"c1","title":"Una","date":"2026-10-01"},{"id":"c2","title":"Dues","date":"2026-11-01"}],"marks":[{"c":"c1","s":"ana","d":100,"st":"Lliure","t":65},{"c":"c2","s":"biel","d":50,"st":"Lliure","t":45}],"gone":["algu"]}'),
 ('series','{"docs":[{"ev":"e1","title":"T","date":"2027-01-01","events":[{"n":1,"name":"100 L"}],"club":[{"n":1,"sid":"ana","heat":1,"lane":2,"name":"ANA"},{"n":1,"sid":"biel","heat":1,"lane":3,"name":"BIEL"},{"n":2,"sid":null,"relay":true}]},{"ev":"e2","events":[],"club":[{"n":1,"sid":"biel"}]}]}');
set local role authenticated;select pg_temp.com('c1');
select public.assist_push('g','{"id":"g1","name":"Grup","sched":[],"m":null,"members":[{"k":"ana","n":"Ana","days":[0]},{"k":"biel","n":"Biel"}],"deleted":false}',0);
select public.assist_push('s',jsonb_build_object('id','s1','g','g1','d',current_date,'t','18:15','min',90,'done',true,'pm',null,'m',3000,'l','{"ana":{"n":"Ana","s":"p"},"biel":{"n":"Biel","s":"j"}}'::jsonb),0);
insert into public.tech_reviews(swimmer_key,items) values('ana','[{"a":"Crol","t":"Secret","l":1,"nx":""}]');
select pg_temp.falla($$insert into public.tech_reviews(swimmer_key,items) values('ana','[]')$$);
insert into public.swimmer_awards(swimmer_key,title) values('ana','Medalla'),('biel','Copa');
insert into public.comp_focus(swimmer_key,ev,txt) values('ana','e1','Sortida'),('biel','e1','Calma');
do $$ begin assert (select count(*) from public.club_data)=2; end $$;
select pg_temp.falla($$insert into public.club_data values('baixes','[]')$$);select pg_temp.falla($$update public.club_data set data='{}'$$);
select pg_temp.falla($$select public.tech_publish('biel')$$);
select pg_temp.com('a1');
do $$ declare p jsonb:=public.my_profile(); begin
 assert p::text !~* 'biel|copa|calma|algu','no surt res d''un altre: '||p::text;
 assert p->'tecnica'='null','l''esborrany no es veu';
 assert jsonb_array_length(p#>'{resultats,marks}')=1 and jsonb_array_length(p#>'{resultats,comps}')=1;
 assert p#>>'{series,0,rows,0,lane}'='2' and jsonb_array_length(p->'series')=1 and p#>>'{series,0,rows,0,name}'='100 L';
 assert p#>>'{sessions,0,s}'='p' and p#>>'{grups,0,name}'='Grup' and p#>>'{focus,e1}'='Sortida' and p#>>'{assoliments,0,t}'='Medalla';
 assert (select count(*) from public.club_data)+(select count(*) from public.tech_reviews)+(select count(*) from public.swimmer_awards)+(select count(*) from public.comp_focus)+(select count(*) from public.assist_marks)=0,'taules tancades';
end $$;
insert into public.event_prefs(ev,prefs) values('e1','{"100|Lliure":"v"}') on conflict(swimmer_key,ev) do update set prefs=excluded.prefs;
insert into public.event_prefs(ev,prefs) values('e1','{"100|Lliure":"n"}') on conflict(swimmer_key,ev) do update set prefs=excluded.prefs;
select pg_temp.falla($$insert into public.event_prefs(swimmer_key,ev,prefs) values('biel','e1','{}')$$);select pg_temp.falla($$update public.event_prefs set swimmer_key='biel'$$);
select pg_temp.falla($$insert into public.tech_reviews(swimmer_key,items) values('ana','[]')$$);select pg_temp.falla($$insert into public.swimmer_awards(swimmer_key,title) values('ana','x')$$);select pg_temp.falla($$select public.tech_publish('ana')$$);
select pg_temp.com('b1');
do $$ begin assert (select count(*) from public.event_prefs)=0; assert public.my_profile()::text !~* '"ana"|medalla|secret'; assert public.my_profile()#>>'{sessions,0,s}'='j'; end $$;
select pg_temp.com('e1');do $$ begin assert public.my_profile()='{}','sense fitxa no veu res'; end $$;select pg_temp.falla($$insert into public.event_prefs(ev,prefs) values('e1','{}')$$);
select pg_temp.com('c1');do $$ begin assert (select prefs->>'100|Lliure' from public.event_prefs)='n'; end $$;select public.tech_publish('ana');
insert into public.tech_reviews(swimmer_key,items) values('ana','[{"a":"Crol","t":"Nou esborrany","l":2,"nx":""}]');
select pg_temp.com('a1');do $$ begin assert public.my_profile()#>>'{tecnica,items,0,t}'='Secret','veu la validada, no el nou esborrany'; end $$;
reset role;set local role anon;select pg_temp.falla('select public.my_profile()');select pg_temp.falla('select * from public.club_data');select pg_temp.falla('select * from public.event_prefs');
reset role;delete from auth.users where id='00000000-0000-0000-0000-0000000000a1';
do $$ begin assert (select count(*) from public.tech_reviews)=0 and (select count(*) from public.event_prefs)=0 and (select count(*) from public.swimmer_awards)=1,'esborrat complet i només el seu'; end $$;
rollback;
\echo SQL OK
