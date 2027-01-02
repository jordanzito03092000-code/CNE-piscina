-- Permisos amb comptes ficticis i escriptures que no es trepitgen (concurrencia.sql). Postgres local; mai al projecte real.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
-- Ha de fallar, i pel motiu que toca: així una prova no passa perquè s'ha trencat una altra cosa.
create function pg_temp.diu(q text,m text) returns void language plpgsql as $$ begin begin execute q; exception when others then if sqlerrm !~ m then raise exception 'ESPERAVA % I DIU «%»: %',m,sqlerrm,q; end if; return; end; raise exception 'HAVIA DE FALLAR (%): %',m,q; end $$;
create function pg_temp.pas(g bigint,i int) returns text language sql security definer as $$ select steps->i->>'id' from public.swimmer_goals where id=g $$;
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
create temp table ids as select id,swimmer_key k,steps#>>'{0,id}' p0,steps#>>'{1,id}' p1 from public.swimmer_goals;grant select on ids to authenticated,anon;
do $$ begin assert (select count(distinct x->>'id')=count(*) and bool_and(x->>'id' ~ '^[0-9a-f]{12}$') from public.swimmer_goals,jsonb_array_elements(steps) x),'cada pas té un identificador propi'; end $$;
insert into public.comp_calendari(ev,fins,proves) values('e',current_date+10,'{100|Lliure,50|Esquena,15|15 m Sortida}'),('tancada',current_date-2,'{100|Lliure}');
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
select pg_temp.com('a1');select pg_temp.falla('select public.access_mine()');select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true)',id,p0) from ids where k='ana'),'NOMES_ENTRENADORS');select pg_temp.diu((select format('select public.goal_estat(%s,''actiu'',''assolit'')',id) from ids where k='ana'),'NOMES_ENTRENADORS');
select pg_temp.falla($$update public.coach_access set tot=true$$);
-- La coordinadora posa un substitut a g2; després el treu. Un entrenador de grup no pot donar accés a ningú.
select pg_temp.com('11');select pg_temp.falla($$select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g1}')$$);
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g2}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot('b'),'substitut: '||pg_temp.veu(); end $$;
select public.goal_confirma(id,p0,true) from ids where k='biel';select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true)',id,p0) from ids where k='ana'),'NO_TROBAT');
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot(''),'substitut revocat: '||pg_temp.veu(); end $$;select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true)',id,p1) from ids where k='biel'),'NO_TROBAT');
-- Canvi de grup d'un nedador: qui el perd deixa de veure'l, i qui el rep el veu.
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[]'::jsonb else '[{"k":"carla","n":"Carla"},{"k":"ana","n":"Ana"}]'::jsonb end where id in('g1','g3');
select pg_temp.com('11');do $$ begin assert (select count(*) from public.swimmer_goals)+(select count(*) from public.coach_notes)=0,'ja no és del seu grup'; end $$;
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[{"k":"ana","n":"Ana"}]'::jsonb else '[{"k":"carla","n":"Carla"}]'::jsonb end where id in('g1','g3');

-- La incidència: l'entrenador té oberta una còpia vella i confirma; mentrestant la nedadora ja ha respost.
select pg_temp.com('a1');select public.goal_percep((select id from ids where k='ana'),0,'si');
select pg_temp.com('11');
do $$ declare g bigint:=(select id from ids where k='ana'); r jsonb; begin
  r:=public.goal_confirma(g,pg_temp.pas(g,0),true);assert r#>>'{steps,0,n}'='si' and r#>>'{steps,0,e}'='true' and r#>>'{steps,0,ed}'=(now() at time zone 'Europe/Andorra')::date::text,'es conserven les dues coses: '||r::text;
  r:=public.goal_confirma(g,pg_temp.pas(g,0),true);assert (select count(*) from public.swimmer_goal_log where goal_id=g and que='confirmacio')=1,'repetir-ho no fa res';
  r:=public.goal_confirma(g,pg_temp.pas(g,0),false);assert r#>>'{steps,0,n}'='si' and r#>>'{steps,0,e}' is null;
  r:=public.goal_estat(g,'actiu','assolit');assert r->>'result'='ok';r:=public.goal_estat(g,'actiu','arxivat');assert r->>'result'='conflicte' and r#>>'{goal,status}'='assolit','no trepitja el que ha fet un altre';
  assert (select string_agg(que,',' order by id) from public.swimmer_goal_log where goal_id=g)='creat,percepcio,confirmacio,confirmacio,estat','històric sencer';
  assert (select count(distinct by) from public.swimmer_goal_log where goal_id=g and by is not null)=2,'consta qui ho va dir';
end $$;
-- Nuls, valors, passos i transicions.
select pg_temp.diu(q,m) from (select id g,p0 from ids where k='ana') x cross join lateral (values
 (format('select public.goal_confirma(null,%L,true)',p0),'VALOR'),(format('select public.goal_confirma(%s,null,true)',g),'VALOR'),(format('select public.goal_confirma(%s,%L,null)',g,p0),'VALOR'),
 (format('select public.goal_confirma(%s,''Un'',true)',g),'PAS'),(format('select public.goal_confirma(999999,%L,true)',p0),'NO_TROBAT'),
 (format('select public.goal_estat(%s,null,''actiu'')',g),'VALOR'),(format('select public.goal_estat(%s,''assolit'',null)',g),'VALOR'),(format('select public.goal_estat(%s,''assolit'',''esborrat'')',g),'VALOR'),(format('select public.goal_estat(%s,''inventat'',''actiu'')',g),'VALOR'),
 (format('insert into public.swimmer_goals(swimmer_key,kind,title,status) values(''ana'',''proces'',''x'',''assolit'')'),'TRANSICIO'),('insert into public.swimmer_goals(swimmer_key,kind,title,steps) values(''ana'',''proces'',''x'',''[{"t":"  "}]'')','PAS'),
 ('insert into public.swimmer_goals(swimmer_key,kind,title) values(''biel'',''proces'',''x'')','policy')) v(q,m);
-- Un objectiu nou neix net, encara que l'app hi envii respostes, confirmacions o identificadors.
insert into public.swimmer_goals(swimmer_key,kind,title,steps) values('ana','proces','Nou','[{"t":"A","n":"si","e":true,"id":"x"},{"t":"B"},{"t":"C"}]');
do $$ begin assert (select steps->0 ? 'n' or steps->0 ? 'e' or steps#>>'{0,id}'='x' from public.swimmer_goals where title='Nou') is false,'neix net'; end $$;
-- Taules: cap drecera. Ni el títol, ni de qui és, ni esborrar, ni l'històric.
select pg_temp.diu(q,'permission denied') from unnest(array[$$update public.swimmer_goals set title='x'$$,$$update public.swimmer_goals set swimmer_key='biel'$$,'delete from public.swimmer_goals','delete from public.swimmer_goal_log',$$update public.swimmer_goal_log set ara='x'$$,$$insert into public.swimmer_goal_log(goal_id,swimmer_key,que) values(1,'ana','creat')$$,'select * from public.comp_calendari']) q;

-- App antiga de l'entrenador: envia tots els passos, amb una còpia que no té ni identificadors ni la resposta de la nedadora.
create temp table nou as select id,steps#>>'{0,id}' p0,steps#>>'{2,id}' p2 from public.swimmer_goals where title='Nou';grant select on nou to authenticated;
select pg_temp.com('a1');select public.goal_percep((select id from nou),0,'mig');
select pg_temp.com('11');update public.swimmer_goals set steps='[{"t":"A"},{"t":"B","e":true,"ed":"2020-01-01"},{"t":"C"}]',updated_at=now() where id=(select id from nou);
do $$ declare s jsonb:=(select steps from public.swimmer_goals where title='Nou'); begin assert s#>>'{0,n}'='mig' and s#>>'{1,e}'='true' and s#>>'{1,ed}'<>'2020-01-01' and s#>>'{0,id}'=(select p0 from nou),'l''app antiga ja no esborra la resposta: '||s::text; end $$;
-- Una còpia massa vella (desfaria la confirmació del pas B i en posa una altra), passos reescrits, moguts o de menys.
select pg_temp.diu(format('update public.swimmer_goals set steps=%L where title=''Nou''',v),m) from (values('[{"t":"A","e":true},{"t":"B"},{"t":"C"}]','CONFLICTE'),('[{"t":"Z"},{"t":"B","e":true},{"t":"C"}]','PAS'),('[{"t":"B","e":true},{"t":"A"},{"t":"C"}]','PAS'),('[{"t":"A"}]','PAS')) q(v,m);
update public.swimmer_goals set status='arxivat' where title='Nou';
select pg_temp.diu($$update public.swimmer_goals set status='actiu' where title='Nou'$$,'TRANSICIO');select pg_temp.diu(format('select public.goal_estat(%s,''arxivat'',''actiu'')',id),'TRANSICIO'),pg_temp.diu(format('select public.goal_confirma(%s,%L,true)',id,p0),'ESTAT') from nou;
-- La nedadora: només la seva resposta, només en objectius seus i actius. Per identificador i, amb l'app antiga, per posició.
select pg_temp.com('15');select public.goal_estat(id,'assolit','actiu') from ids where k='ana';
select pg_temp.com('a1');
select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'')',id,p0),'NO_TROBAT') from nou union all select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'')',id,p0),'NO_TROBAT') from ids where k='biel';
select pg_temp.diu(format('select public.goal_percep(%s,0,''si'')',id),'PAS') from ids where k='biel';
select pg_temp.diu(format(q,id),m) from ids,(values('select public.goal_percep(%s,0,''potser'')','VALOR'),('select public.goal_percep(%s,null::text,''si'')','VALOR'),('select public.goal_percep(%s,null::int,''si'')','PAS'),('select public.goal_percep(%s,-1,''si'')','PAS'),('select public.goal_percep(%s,9,''si'')','PAS'),('select public.goal_percep(%s,''cap''::text,''si'')','PAS')) v(q,m) where k='ana';
do $$ declare r jsonb; begin select public.goal_percep(id,p1,'no') into r from ids where k='ana';assert r#>>'{1,n}'='no';select public.goal_percep(id,1,'mig') into r from ids where k='ana';assert r#>>'{1,n}'='mig';
  update public.swimmer_goals set status='assolit';assert (public.my_profile()#>>'{objectius,0,status}')='actiu','el nedador no canvia estats'; end $$;
select pg_temp.com('11');select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'')',id,p0),'SENSE_FITXA') from ids where k='ana';
-- Un compte que ja no és d'entrenador, encara que li hagi quedat una fila d'accés, no fa ni veu res.
reset role;update public.profiles set role='nedador' where id='00000000-0000-0000-0000-000000000012';set local role authenticated;select pg_temp.com('12');
do $$ begin assert (select count(*) from public.swimmer_goals)+(select count(*) from public.swimmer_goal_log)=0; end $$;select pg_temp.diu(format('select public.goal_confirma(%s,%L,true)',id,p0),'NOMES_ENTRENADORS') from ids where k='ana';

-- Preferències. Dos mòbils de la mateixa família trien proves diferents.
select pg_temp.com('a1');select public.pref_posa('e','100|Lliure','v');select pg_temp.com('a2');
do $$ begin assert public.pref_posa('e','50|Esquena','n')='{"100|Lliure":"v","50|Esquena":"n"}';assert public.pref_posa('e','100|Lliure',null)='{"50|Esquena":"n"}'; end $$;
select pg_temp.diu(q,m) from (values($$select public.pref_posa('e','100|Lliure','zzz')$$,'VALOR'),($$select public.pref_posa(null,'100|Lliure','v')$$,'VALOR'),($$select public.pref_posa('e',null,'v')$$,'VALOR'),($$select public.pref_posa('inventada','100|Lliure','v')$$,'COMPETICIO'),($$select public.pref_posa('e','200|Papallona','v')$$,'PROVA'),($$select public.pref_posa('tancada','100|Lliure','v')$$,'TANCADA'),
 ($$insert into public.event_prefs(swimmer_key,ev,prefs) values('biel','e','{"100|Lliure":"v"}')$$,'policy'),('delete from public.event_prefs','permission denied'),($$select public.calendari_posa('[]')$$,'NOMES_ENTRENADORS')) v(q,m);
-- App antiga de la família: envia la llista sencera. Un canvi entra; una còpia vella, no.
insert into public.event_prefs(swimmer_key,ev,prefs) values('ana','e','{"50|Esquena":"n","100|Lliure":"i"}') on conflict(swimmer_key,ev) do update set prefs=excluded.prefs;
select pg_temp.diu($$insert into public.event_prefs(swimmer_key,ev,prefs) values('ana','e','{"15|15 m Sortida":"v"}') on conflict(swimmer_key,ev) do update set prefs=excluded.prefs$$,'CONFLICTE');
-- El calendari l'envien els entrenadors amb grup; qui no en té, no.
select pg_temp.com('14');select pg_temp.diu($$select public.calendari_posa('[]')$$,'NOMES_ENTRENADORS');
select pg_temp.com('11');do $$ declare j jsonb:=jsonb_build_array(jsonb_build_object('ev','nova','fins',current_date+5,'proves','["100|Estils"]'::jsonb)); begin assert public.calendari_posa(j)=1;assert public.calendari_posa(j)=0,'repetir-ho no fa res'; end $$;
select pg_temp.diu(q,'VALOR') from unnest(array[$$select public.calendari_posa('{}')$$,$$select public.calendari_posa('[{"ev":"x"}]')$$,$$select public.calendari_posa('[{"ev":"x","fins":"2027-01-01","proves":["<b>"]}]')$$]) q;
select pg_temp.diu($$select public.pref_posa('e','100|Lliure','v')$$,'SENSE_FITXA');
select pg_temp.com('a1');select public.pref_posa('nova','100|Estils','v');

-- Objectiu eliminat des de l'administració: l'històric es queda, hi consta i només el veu qui porta la nedadora.
reset role;delete from public.swimmer_goals where title='Nou';set local role authenticated;
select pg_temp.com('11');do $$ begin assert (select string_agg(que,',' order by id) from public.swimmer_goal_log where goal_id=(select id from nou))='creat,percepcio,confirmacio,estat,eliminat'; end $$;
select pg_temp.com('a1');do $$ begin assert (select count(*) from public.swimmer_goal_log)=0; end $$;
reset role;set local role anon;select pg_temp.falla('select public.access_mine()');select pg_temp.falla('select * from public.swimmer_goal_log');select pg_temp.diu(q,'permission denied') from unnest(array[$$select public.pref_posa('e','x','v')$$,$$select public.calendari_posa('[]')$$,$$select public.goal_confirma(1,'x',true)$$,$$select public.goal_estat(1,'actiu','assolit')$$,$$select public.goal_percep(1,'x'::text,'si')$$,'select * from public.comp_calendari']) q;
-- Dret de supressió: en esborrar l'últim compte de l'Ana, el seu històric també desapareix. El d'en Biel, no.
reset role;delete from auth.users where id::text like '%a1';do $$ begin assert (select count(*) from public.swimmer_goal_log where swimmer_key='ana')>0,'queda el compte de la família'; end $$;
delete from auth.users where id::text like '%a2';do $$ begin assert (select count(*) from public.swimmer_goal_log where swimmer_key='ana')+(select count(*) from public.swimmer_goals where swimmer_key='ana')=0 and (select count(*) from public.swimmer_goal_log where swimmer_key='biel')>0; end $$;
rollback;
select 'concurrència i permisos amb comptes ficticis OK';
