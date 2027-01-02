-- Permisos amb comptes ficticis i escriptures que no es trepitgen (concurrencia.sql). Postgres local; mai al projecte real.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
-- Què veu cadascú, taula per taula: «a» si hi ha l'Ana, «b» si hi ha en Biel, «c» si hi ha la Carla.
create function pg_temp.veu() returns text language plpgsql as $$ declare t text; k text; o text:=''; r text; begin
  foreach t in array array['coach_notes:swimmer_key','swimmer_settings:swimmer_key','swimmer_goals:swimmer_key','swimmer_goal_log:swimmer_key','sync_docs:id','tech_reviews:swimmer_key','comp_focus:swimmer_key','comp_convocatories:swimmer_key','assist_marks:swimmer_key','coach_sync:swimmer_key'] loop
    execute format('select coalesce(string_agg(distinct left(%1$I,1),%3$L order by left(%1$I,1)),%3$L) from public.%2$I where %1$I in (%4$L,%5$L,%6$L)',split_part(t,':',2),split_part(t,':',1),'','ana','biel','carla') into r;
    o:=o||r||'|'; end loop; return o; end $$;
create function pg_temp.tot(x text) returns text language sql as $$ select repeat(x||'|',10) $$;
insert into public.invites(code,role,name,swimmer_id) values('K1','entrenador','Un grup',null),('K2','entrenador','Dos grups',null),('K3','entrenador','Substitut',null),('K4','entrenador','Sense grup',null),('K5','entrenador','Coordinadora',null),('KA','nedador','Ana','ana'),('KF','nedador','Família de l''Ana','ana'),('KB','nedador','Biel','biel');
insert into auth.users(id,raw_user_meta_data) select ('00000000-0000-0000-0000-0000000000'||u)::uuid,json_build_object('code',c)::jsonb from (values('11','K1'),('12','K2'),('13','K3'),('14','K4'),('15','K5'),('a1','KA'),('a2','KF'),('b1','KB')) v(u,c);
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"}]'),('g3','Tres','[{"k":"carla","n":"Carla"}]');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-000000000011',false,'{g1}'),('00000000-0000-0000-0000-000000000012',false,'{g1,g2}'),('00000000-0000-0000-0000-000000000013',false,'{}'),('00000000-0000-0000-0000-000000000014',false,'{}'),('00000000-0000-0000-0000-000000000015',true,'{}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.swimmer_goals(swimmer_key,kind,title,steps) select k,'proces','Objectiu '||k,'[{"t":"Un"},{"t":"Dos"}]' from unnest(array['ana','biel','carla']) k;
insert into public.coach_notes(swimmer_key,txt) select k,'x' from unnest(array['ana','biel','carla']) k;
insert into public.swimmer_settings(swimmer_key,nivell) select k,3 from unnest(array['ana','biel','carla']) k;
insert into public.sync_docs(kind,id,data,owner) select 'ned',k,'{}','00000000-0000-0000-0000-000000000000' from unnest(array['ana','biel','carla']) k;
insert into public.tech_reviews(swimmer_key,items) select k,'[]' from unnest(array['ana','biel','carla']) k;
insert into public.comp_focus(swimmer_key,ev,txt) select k,'e','x' from unnest(array['ana','biel','carla']) k;
insert into public.comp_convocatories(swimmer_key,ev,title,date,end_date,estat) select k,'e','C',current_date,current_date,'prevista' from unnest(array['ana','biel','carla']) k;
insert into public.coach_sync(swimmer_key,name) select k,k from unnest(array['ana','biel','carla']) k;
insert into public.assist_sessions(id,group_id,day,time,minutes,done) select 's'||g,g,current_date,'18:00',90,true from unnest(array['g1','g2','g3']) g;
insert into public.assist_marks(session_id,swimmer_key,name,status,extra) values('sg1','ana','Ana','p',false),('sg2','biel','Biel','p',false),('sg3','carla','Carla','p',false);
create temp table ids as select id,swimmer_key k from public.swimmer_goals;grant select on ids to authenticated;
set local role authenticated;
do $$ begin
  perform pg_temp.com('11');assert pg_temp.veu()=pg_temp.tot('a'),'un grup: '||pg_temp.veu();assert public.access_mine()='{"tot":false,"qui":["ana"],"grups":["g1"]}';
  perform pg_temp.com('12');assert pg_temp.veu()=pg_temp.tot('ab'),'dos grups: '||pg_temp.veu();
  perform pg_temp.com('13');assert pg_temp.veu()=pg_temp.tot(''),'substitut abans: '||pg_temp.veu();
  perform pg_temp.com('14');assert pg_temp.veu()=pg_temp.tot(''),'sense grup: '||pg_temp.veu();assert public.access_mine()='{"tot":false,"qui":[],"grups":[]}';
  perform pg_temp.com('15');assert pg_temp.veu()=pg_temp.tot('abc'),'coordinadora: '||pg_temp.veu();assert public.access_mine()='{"tot":true}';
  -- Nedadors i família: de les taules dels entrenadors, res. Només la convocatòria i la fitxa pública pròpies.
  perform pg_temp.com('a1');assert pg_temp.veu()='|||||||a||a|','nedadora: '||pg_temp.veu();assert (public.my_profile()::text) !~ 'biel|carla';
  perform pg_temp.com('a2');assert pg_temp.veu()='|||||||a||a|','família: '||pg_temp.veu();assert (public.my_profile()::text) !~ 'biel|carla';
end $$;
-- El nedador no es fa passar per entrenador.
select pg_temp.com('a1');select pg_temp.falla('select public.access_mine()');select pg_temp.falla(format('select public.goal_confirma(%s,0,''Un'',true)',(select id from ids where k='ana')));select pg_temp.falla(format('select public.goal_estat(%s,''actiu'',''assolit'')',(select id from ids where k='ana')));
select pg_temp.falla($$update public.coach_access set tot=true$$);
-- La coordinadora posa un substitut a g2; després el treu. Un entrenador de grup no pot donar accés a ningú.
select pg_temp.com('11');select pg_temp.falla($$select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g1}')$$);
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g2}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot('b'),'substitut: '||pg_temp.veu(); end $$;
select public.goal_confirma((select id from ids where k='biel'),0,'Un',true);select pg_temp.falla(format('select public.goal_confirma(%s,0,''Un'',true)',(select id from ids where k='ana')));
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot(''),'substitut revocat: '||pg_temp.veu(); end $$;select pg_temp.falla(format('select public.goal_confirma(%s,1,''Dos'',true)',(select id from ids where k='biel')));
-- Canvi de grup d'un nedador: qui el perd deixa de veure'l, i qui el rep el veu.
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[]'::jsonb else '[{"k":"carla","n":"Carla"},{"k":"ana","n":"Ana"}]'::jsonb end where id in('g1','g3');
select pg_temp.com('11');do $$ begin assert (select count(*) from public.swimmer_goals)+(select count(*) from public.coach_notes)=0,'ja no és del seu grup'; end $$;
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[{"k":"ana","n":"Ana"}]'::jsonb else '[{"k":"carla","n":"Carla"}]'::jsonb end where id in('g1','g3');

-- La incidència: l'entrenador té oberta una còpia vella i confirma; mentrestant la nedadora ja ha respost.
select pg_temp.com('a1');select public.goal_percep((select id from ids where k='ana'),0,'si');
select pg_temp.com('11');
do $$ declare g bigint:=(select id from ids where k='ana'); r jsonb; begin
  r:=public.goal_confirma(g,0,'Un',true);assert r#>>'{steps,0,n}'='si' and r#>>'{steps,0,e}'='true' and r#>>'{steps,0,ed}'=current_date::text,'es conserven les dues coses: '||r::text;
  r:=public.goal_confirma(g,0,'Un',true);assert (select count(*) from public.swimmer_goal_log where goal_id=g and que='confirmacio')=1,'repetir-ho no fa res';
  r:=public.goal_confirma(g,0,'Un',false);assert r#>>'{steps,0,n}'='si' and r#>>'{steps,0,e}' is null;
  r:=public.goal_estat(g,'actiu','assolit');assert r->>'result'='ok';r:=public.goal_estat(g,'actiu','arxivat');assert r->>'result'='conflicte' and r#>>'{goal,status}'='assolit','no trepitja el que ha fet un altre';
  assert (select string_agg(que,',' order by id) from public.swimmer_goal_log where goal_id=g)='creat,percepcio,confirmacio,confirmacio,estat','històric sencer';
  assert (select count(distinct by) from public.swimmer_goal_log where goal_id=g and by is not null)=2,'consta qui ho va dir';
end $$;
select pg_temp.falla(format('select public.goal_confirma(%s,0,''Un altre text'',true)',(select id from ids where k='ana')));select pg_temp.falla(format('select public.goal_confirma(%s,7,''Un'',true)',(select id from ids where k='ana')));
select pg_temp.falla($$update public.swimmer_goals set steps='[]'$$);select pg_temp.falla('delete from public.swimmer_goals');select pg_temp.falla('delete from public.swimmer_goal_log');select pg_temp.falla($$update public.swimmer_goal_log set ara='x'$$);
-- Dos mòbils de la mateixa família trien proves diferents.
select pg_temp.com('a1');select public.pref_posa('e','100 lliures','v');select pg_temp.com('a2');
do $$ begin assert public.pref_posa('e','50 esquena','n')='{"100 lliures":"v","50 esquena":"n"}';assert public.pref_posa('e','100 lliures',null)='{"50 esquena":"n"}'; end $$;
select pg_temp.falla($$select public.pref_posa('e','x','zzz')$$);select pg_temp.com('11');select pg_temp.falla($$select public.pref_posa('e','x','v')$$);
reset role;set local role anon;select pg_temp.falla('select public.access_mine()');select pg_temp.falla('select * from public.swimmer_goal_log');select pg_temp.falla($$select public.pref_posa('e','x','v')$$);
reset role;rollback;
select 'concurrència i permisos amb comptes ficticis OK';
