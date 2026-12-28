-- Permisos per entrenador, nedador i anònim. Nedadors inventats. Tot es desfà al final.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
create function pg_temp.n(q text) returns bigint language plpgsql as $$ declare r bigint; begin execute 'select count(*) from ('||q||') z' into r; return r; end $$;
create function pg_temp.toca(q text) returns bigint language plpgsql as $$ declare r bigint; begin execute q; get diagnostics r = row_count; return r; end $$;
insert into public.invites(code,role,name,swimmer_id) values('E2','entrenador','Entrenador Dos',null),('E3','entrenador','Entrenador Tres',null),('NA','nedador','Ana U','ana'),('NB','nedador','Biel D','biel'),('NC','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c2','{"code":"E2"}'),('00000000-0000-0000-0000-0000000000c3','{"code":"E3"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"NA","consent_by":"Tutor"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"NB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"NC"}');
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana U"}]'),('g2','Dos','[{"k":"biel","n":"Biel D"}]');
insert into public.assist_sessions(id,group_id,day,time,minutes,done) values('s1','g1',current_date,'18:00',90,true),('s2','g2',current_date,'18:00',90,true);
insert into public.assist_marks(session_id,swimmer_key,name,status,extra) values('s1','ana','Ana U','p',false),('s2','biel','Biel D','a',false);
insert into public.train_plans(id,plan) values('g1','{}'),('g2','{}'),('cne-llicencies','{}');
insert into public.coach_sync(swimmer_key,name) values('ana','Ana U'),('biel','Biel D');
insert into public.feedback(user_id,energia) values('00000000-0000-0000-0000-0000000000a1',3),('00000000-0000-0000-0000-0000000000b1',2);
insert into public.goals(user_id,event,time) values('00000000-0000-0000-0000-0000000000a1','100 lliures',60),('00000000-0000-0000-0000-0000000000b1','100 lliures',61);
insert into public.anon_notes(cat,txt) values('Altres','nota');
insert into public.tech_reviews(swimmer_key,items) values('ana','[]'),('biel','[]');
insert into public.swimmer_awards(swimmer_key,title) values('ana','x'),('biel','y');
insert into public.comp_focus(swimmer_key,ev,txt) values('ana','e','x'),('biel','e','y');
insert into public.event_prefs(swimmer_key,ev,prefs) values('ana','e','{}'),('biel','e','{}');
insert into public.club_data(id,data) values('resultats','{"checked":"2026-12-28","swimmers":[{"id":"ana","name":"Ana U"},{"id":"biel","name":"Biel D"}],"marks":[{"s":"ana","t":1},{"s":"biel","t":2}],"comps":[],"ranks":{"season":"x","list":[{"s":"ana"},{"s":"biel"}]},"gone":["zoe"]}'),('series','{"docs":[{"ev":"e","club":[{"sid":"ana","name":"ANA"},{"sid":"biel","name":"BIEL"},{"sid":null,"relay":true}]}]}'),('baixes','["zoe"]');
\set taules '''profiles'',''invites'',''feedback'',''goals'',''anon_notes'',''coach_sync'',''assist_groups'',''assist_sessions'',''assist_marks'',''train_plans'',''club_data'',''tech_reviews'',''swimmer_awards'',''comp_focus'',''event_prefs'',''sync_docs'',''coach_access'',''exercises'''
-- Cap taula nova sense RLS, i anon no llegeix res.
do $$ declare t text; begin
  assert not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity),'taula sense RLS';
  assert not exists(select 1 from information_schema.role_table_grants where table_schema='public' and grantee='anon'),'anon té permisos';
  assert not exists(select 1 from information_schema.role_table_grants where table_schema='public' and grantee='authenticated' and privilege_type='TRUNCATE'),'authenticated pot buidar taules';
end $$;
set local role anon;select set_config('request.jwt.claims','',false);
do $$ declare t text; begin foreach t in array array['profiles','invites','feedback','goals','anon_notes','coach_sync','assist_groups','assist_sessions','assist_marks','train_plans','club_data','tech_reviews','swimmer_awards','comp_focus','event_prefs','sync_docs','coach_access','exercises'] loop perform pg_temp.falla('select * from public.'||t); end loop; end $$;
select pg_temp.falla(q) from unnest(array['select public.is_coach()','select public.my_swimmer_id()','select public.club_pull()','select public.access_list()','select public.my_profile()','select public.sync_pull()','select public.coach_delete_user(gen_random_uuid())','select public.plan_pull()','select public.assist_pull(current_date)']) q;
select public.check_invite('NOEXISTEIX'),public.ping();
-- Coordinadora que ja existia: tot igual que abans.
reset role;set local role authenticated;select pg_temp.com('f1');
do $$ begin assert public.is_head();assert pg_temp.n('select 1 from public.coach_sync')=2;assert pg_temp.n('select 1 from public.feedback')=2;assert pg_temp.n('select 1 from public.profiles')=6;assert pg_temp.n('select 1 from public.club_data')=3;assert pg_temp.n('select 1 from public.train_plans')=3;assert pg_temp.n('select 1 from public.anon_notes')=1;
 assert (select jsonb_array_length(data->'marks') from public.club_pull() where id='resultats')=2;assert pg_temp.n('select 1 from public.club_pull()')=2;
 assert (select count(*) from public.club_pull((select jsonb_object_agg(id,updated_at) from public.club_data)))=0,'no torna el que ja es té';
 assert jsonb_array_length(public.access_list())=3;end $$;
select pg_temp.falla($q$select public.access_set('00000000-0000-0000-0000-0000000000f1',false,'{}')$q$),pg_temp.falla($q$select public.access_set('00000000-0000-0000-0000-0000000000a1',true,'{}')$q$);
-- Entrenador nou sense grup: no veu ningú.
select pg_temp.com('c2');
do $$ declare t text; begin assert public.is_coach() and not public.is_head();foreach t in array array['invites','feedback','goals','anon_notes','coach_sync','assist_groups','assist_sessions','assist_marks','train_plans','club_data','tech_reviews','swimmer_awards','comp_focus','event_prefs'] loop assert pg_temp.n('select 1 from public.'||t)=0,'sense grup veu '||t; end loop;
 assert pg_temp.n('select 1 from public.profiles')=1;assert (select data->'marks' from public.club_pull() where id='resultats')='[]';end $$;
-- Se li assigna el grup 1: només l'Ana.
select pg_temp.com('f1');select public.access_set('00000000-0000-0000-0000-0000000000c2',false,'{g1}');select pg_temp.com('c2');
do $$ declare t text; begin foreach t in array array['feedback','goals','coach_sync','assist_groups','assist_sessions','assist_marks','train_plans','tech_reviews','swimmer_awards','comp_focus','event_prefs'] loop assert pg_temp.n('select 1 from public.'||t)=1,'grup 1: '||t||' '||pg_temp.n('select 1 from public.'||t); end loop;
 assert (select string_agg(swimmer_key,',') from public.coach_sync)='ana';assert pg_temp.n('select 1 from public.profiles')=2;assert pg_temp.n('select 1 from public.anon_notes')=0;assert pg_temp.n('select 1 from public.invites')=0;assert pg_temp.n('select 1 from public.club_data')=0;
 assert (select data::text not like '%biel%' and data::text not like '%zoe%' and data::text like '%ana%' from public.club_pull() where id='resultats'),'resultats d''altres';
 assert (select data::text not like '%BIEL%' and data::text like '%ANA%' from public.club_pull() where id='series'),'sèries d''altres';
 assert jsonb_array_length(public.assist_pull(current_date-1)->'groups')=1 and jsonb_array_length(public.assist_pull(current_date-1)->'sessions')=1;assert jsonb_array_length(public.plan_pull())=1;
 -- No escriu fora del seu grup.
 assert pg_temp.toca($q$update public.coach_sync set name='x' where swimmer_key='biel'$q$)=0;assert pg_temp.toca($q$update public.profiles set role='entrenador'$q$)=0,'canvia rols';
 assert pg_temp.toca($q$update public.coach_sync set year=2013 where swimmer_key='ana'$q$)=1;end $$;
select pg_temp.falla(q) from unnest(array[
 $q$insert into public.coach_sync(swimmer_key,name) values('carla','C')$q$,$q$select public.access_set('00000000-0000-0000-0000-0000000000c2',true,'{}')$q$,$q$select public.access_list()$q$,$q$select * from public.coach_access$q$,
 $q$insert into public.coach_access(user_id,tot) values('00000000-0000-0000-0000-0000000000c3',true)$q$,$q$insert into public.invites(code,role,name) values('ZZ','entrenador','Z')$q$,
 $q$update public.assist_groups set members=members||'[{"k":"biel","n":"Biel"}]' where id='g1'$q$,$q$insert into public.assist_groups(id,name,members) values('g9','Nou','[{"k":"biel"}]')$q$,$q$update public.assist_groups set deleted=true where id='g1'$q$,
 $q$select public.coach_delete_user('00000000-0000-0000-0000-0000000000a1')$q$,$q$select public.coach_reset_password('00000000-0000-0000-0000-0000000000a1','12345678')$q$,$q$insert into public.tech_reviews(swimmer_key,items) values('biel','[]')$q$,$q$select public.plan_push('g2','{"a":1}',1)$q$]) q;
update public.assist_groups set name='Un bis',members='[]' where id='g1';
do $$ begin assert pg_temp.n('select 1 from public.coach_sync')=0,'si el nedador surt del grup, deixa de veure''l'; end $$;
-- Nedadora: només ella.
select pg_temp.com('a1');
do $$ begin assert pg_temp.n('select 1 from public.profiles')=1;assert (select string_agg(swimmer_key,',') from public.coach_sync)='ana';assert pg_temp.n('select 1 from public.feedback')=1;assert pg_temp.n('select 1 from public.goals')=1;assert pg_temp.n('select 1 from public.event_prefs')=1;
 assert public.my_profile()::text not like '%biel%';assert pg_temp.n('select 1 from public.club_data')=0 and pg_temp.n('select 1 from public.anon_notes')=0 and pg_temp.n('select 1 from public.train_plans')=0 and pg_temp.n('select 1 from public.assist_groups')=0 and pg_temp.n('select 1 from public.tech_reviews')=0 and pg_temp.n('select 1 from public.sync_docs')=0;
 assert pg_temp.toca($q$update public.profiles set role='entrenador',swimmer_id='biel'$q$)=0,'es fa entrenadora';assert pg_temp.toca($q$update public.goals set time=1 where user_id<>auth.uid()$q$)=0;end $$;
select pg_temp.falla(q) from unnest(array['select public.club_pull()','select public.sync_pull()','select public.access_list()',$q$insert into public.feedback(user_id,energia) values('00000000-0000-0000-0000-0000000000b1',1)$q$,$q$insert into public.event_prefs(swimmer_key,ev,prefs) values('biel','e2','{}')$q$]) q;
-- Compte sense fitxa: no veu res d'ningú.
select pg_temp.com('e1');do $$ begin assert pg_temp.n('select 1 from public.coach_sync')=0 and public.my_profile()='{}'; end $$;
-- Accés retirat: deixa de ser entrenador i no veu res més.
reset role;update public.profiles set role='nedador' where id='00000000-0000-0000-0000-0000000000c2';set local role authenticated;select pg_temp.com('c2');
do $$ begin assert not public.is_coach();assert pg_temp.n('select 1 from public.train_plans')=0 and pg_temp.n('select 1 from public.assist_groups')=0; end $$;select pg_temp.falla('select public.plan_pull()');
-- Codis: caduquen, i un codi usat no torna a servir encara que s'esborri el compte.
reset role;insert into public.invites(code,role,name,created_at) values('CAD','nedador','X',now()-interval '15 days');
select pg_temp.falla($q$insert into auth.users(raw_user_meta_data) values('{"code":"CAD"}')$q$);
do $$ begin assert (select count(*) from public.check_invite('CAD'))=0; end $$;
delete from auth.users where id='00000000-0000-0000-0000-0000000000b1';
do $$ begin assert (select used_by is null and used_at is not null from public.invites where code='NB');assert (select count(*) from public.check_invite('NB'))=0; end $$;
select pg_temp.falla($q$insert into auth.users(raw_user_meta_data) values('{"code":"NB"}')$q$);
-- Coordinadora: contrasenya nova tanca les sessions; esborra comptes.
insert into auth.sessions(user_id) values('00000000-0000-0000-0000-0000000000a1');set local role authenticated;select pg_temp.com('f1');
select public.coach_reset_password('00000000-0000-0000-0000-0000000000a1','contrasenya-nova');select pg_temp.falla($q$select public.coach_reset_password('00000000-0000-0000-0000-0000000000c3','contrasenya-nova')$q$);
reset role;do $$ begin assert (select count(*) from auth.sessions)=0; end $$;
-- Exercicis: tothom amb compte els llegeix, només un entrenador els crea o els canvia, i sense compte no es veu res.
insert into public.exercises(cat,title) values('mobilitat','Prova');
set local role authenticated;select pg_temp.com('a1');
do $$ begin assert pg_temp.n('select 1 from public.exercises')=1;assert pg_temp.toca($q$update public.exercises set title='x'$q$)=0,'un nedador canvia un exercici'; end $$;
select pg_temp.falla($q$insert into public.exercises(cat,title) values('mobilitat','x')$q$);select pg_temp.falla($q$insert into storage.objects(bucket_id,name) values('exercicis','x')$q$);
select pg_temp.com('f1');do $$ begin assert pg_temp.toca($q$update public.exercises set title='y'$q$)=1; end $$;insert into storage.objects(bucket_id,name) values('exercicis','x');
set local role anon;select set_config('request.jwt.claims','',false);select pg_temp.falla('select 1 from public.exercises');
rollback;
\echo permisos OK
