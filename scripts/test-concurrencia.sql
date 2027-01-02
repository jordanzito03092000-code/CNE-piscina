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
insert into public.comp_calendari(ev,fins,proves,font_at) values('e',current_date+10,'{100|Lliure,50|Esquena,15|15 m Sortida}',now()-interval '1 day'),('tancada',current_date-2,'{100|Lliure}',now()-interval '1 day');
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
select pg_temp.com('a1');select pg_temp.falla('select public.access_mine()');select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true,0)',id,p0) from ids where k='ana'),'NOMES_ENTRENADORS');select pg_temp.diu((select format('select public.goal_estat(%s,''assolit'',0)',id) from ids where k='ana'),'NOMES_ENTRENADORS');
select pg_temp.falla($$update public.coach_access set tot=true$$);
-- La coordinadora posa un substitut a g2; després el treu. Un entrenador de grup no pot donar accés a ningú.
select pg_temp.com('11');select pg_temp.falla($$select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g1}')$$);
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{g2}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot('b'),'substitut: '||pg_temp.veu(); end $$;
select public.goal_confirma(id,p0,true,0) from ids where k='biel';select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true,0)',id,p0) from ids where k='ana'),'NO_TROBAT');
select pg_temp.com('15');select public.access_set('00000000-0000-0000-0000-000000000013',false,'{}');
select pg_temp.com('13');do $$ begin assert pg_temp.veu()=pg_temp.tot(''),'substitut revocat: '||pg_temp.veu(); end $$;select pg_temp.diu((select format('select public.goal_confirma(%s,%L,true,0)',id,p1) from ids where k='biel'),'NO_TROBAT');
-- Canvi de grup d'un nedador: qui el perd deixa de veure'l, i qui el rep el veu.
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[]'::jsonb else '[{"k":"carla","n":"Carla"},{"k":"ana","n":"Ana"}]'::jsonb end where id in('g1','g3');
select pg_temp.com('11');do $$ begin assert (select count(*) from public.swimmer_goals)+(select count(*) from public.coach_notes)=0,'ja no és del seu grup'; end $$;
select pg_temp.com('15');update public.assist_groups set members=case id when 'g1' then '[{"k":"ana","n":"Ana"}]'::jsonb else '[{"k":"carla","n":"Carla"}]'::jsonb end where id in('g1','g3');

-- La incidència: l'entrenador té oberta una còpia vella i confirma; mentrestant, des del compte de la nedadora ja s'ha respost.
create function pg_temp.r(j jsonb,v text) returns jsonb language plpgsql as $$ begin assert j->>'result'=v,'esperava '||v||': '||j::text; return coalesce(j->'goal',j); end $$;
select pg_temp.com('a1');select pg_temp.r(public.goal_percep(id,p0,'si',0),'ok') from ids where k='ana';
select pg_temp.com('11');
do $$ declare g bigint:=(select id from ids where k='ana'); p text:=(select p0 from ids where k='ana'); q text:=(select p1 from ids where k='ana'); r jsonb; n int; begin
  r:=pg_temp.r(public.goal_confirma(g,p,true,0),'ok');assert r#>>'{steps,0,n}'='si' and r#>>'{steps,0,e}'='true' and r#>>'{steps,0,ed}'=(now() at time zone 'Europe/Andorra')::date::text and r#>>'{steps,0,er}'='1' and r#>>'{steps,0,nr}'='1','es conserven les dues coses: '||r::text;
  -- Repetida: cap canvi ni cap línia nova a l'històric.
  select count(*) into n from public.swimmer_goal_log;perform pg_temp.r(public.goal_confirma(g,p,true,0),'ok');assert (select count(*) from public.swimmer_goal_log)=n,'repetir-ho no fa res';
  -- Dos entrenadors, la mateixa confirmació. El segon (revisió 1) la treu; el primer hi torna amb el que veia (revisió 0) i no la pot desfer.
  perform pg_temp.com('12');r:=pg_temp.r(public.goal_confirma(g,p,false,1),'ok');assert r#>>'{steps,0,e}' is null and r#>>'{steps,0,er}'='2' and r#>>'{steps,0,n}'='si';
  perform pg_temp.com('11');r:=pg_temp.r(public.goal_confirma(g,p,true,0),'conflicte');assert r#>>'{steps,0,e}' is null,'una petició vella ha desfet la decisió posterior';
  -- El valor ha tornat al d'abans (buit), però no és el mateix buit: qui veia una revisió anterior no hi pot escriure.
  perform pg_temp.r(public.goal_confirma(g,p,true,1),'conflicte');perform pg_temp.r(public.goal_confirma(g,p,true,2),'ok');
  -- Un canvi independent, en un altre pas i amb la mateixa còpia vella, sí que entra.
  r:=pg_temp.r(public.goal_confirma(g,q,true,0),'ok');assert r#>>'{steps,0,e}'='true' and r#>>'{steps,1,e}'='true' and r#>>'{steps,0,n}'='si';
  -- Estat: actiu, assolit i altre cop actiu. Qui el va veure actiu al principi no el pot arxivar sense tornar-ho a mirar.
  perform pg_temp.r(public.goal_estat(g,'assolit',0),'ok');perform pg_temp.r(public.goal_estat(g,'actiu',1),'ok');
  r:=pg_temp.r(public.goal_estat(g,'arxivat',0),'conflicte');assert r->>'status'='actiu' and r->>'estat_rev'='2';
  assert (select string_agg(que||coalesce(rev::text,''),',' order by id) from public.swimmer_goal_log where goal_id=g)='creat0,percepcio1,confirmacio1,confirmacio2,confirmacio3,confirmacio1,estat1,estat2','històric: '||(select string_agg(que||coalesce(rev::text,''),',' order by id) from public.swimmer_goal_log where goal_id=g);
  assert (select count(distinct canal) from public.swimmer_goal_log where goal_id=g)=3 and (select bool_and(pas_id in(p,q)) from public.swimmer_goal_log where goal_id=g and pas_id is not null);
end $$;
-- Peticions desordenades des de dos mòbils amb el mateix compte familiar: la que va sortir abans i arriba tard no mana.
select pg_temp.com('a1');do $$ declare g bigint:=(select id from ids where k='ana'); p text:=(select p0 from ids where k='ana'); begin perform pg_temp.r(public.goal_percep(g,p,'no',1),'ok');perform pg_temp.r(public.goal_percep(g,p,'mig',1),'conflicte');perform pg_temp.r(public.goal_percep(g,p,'no',0),'ok');perform pg_temp.r(public.goal_percep(g,p,null,2),'ok');perform pg_temp.r(public.goal_percep(g,p,'no',2),'conflicte'); end $$;
select pg_temp.com('11');
-- Nuls, valors, passos i transicions.
select pg_temp.diu(q,m) from (select id g,p0 from ids where k='ana') x cross join lateral (values
 (format('select public.goal_confirma(null,%L,true,0)',p0),'VALOR'),(format('select public.goal_confirma(%s,null,true,0)',g),'VALOR'),(format('select public.goal_confirma(%s,%L,null,0)',g,p0),'VALOR'),(format('select public.goal_confirma(%s,%L,true,null)',g,p0),'VALOR'),
 (format('select public.goal_confirma(%s,''Un'',true,0)',g),'PAS'),(format('select public.goal_confirma(999999,%L,true,0)',p0),'NO_TROBAT'),
 (format('select public.goal_estat(%s,''actiu'',null)',g),'VALOR'),(format('select public.goal_estat(%s,null,0)',g),'VALOR'),(format('select public.goal_estat(%s,''esborrat'',0)',g),'VALOR'),
 ($q$select public.goal_crea(null,'ana','proces','x',null,null,'[]',null)$q$,'VALOR'),($q$select public.goal_crea(gen_random_uuid(),'ana','proces','x',null,null,'{}',null)$q$,'VALOR'),($q$select public.goal_crea(gen_random_uuid(),'ana','proces','x',null,null,'["  "]',null)$q$,'PAS'),($q$select public.goal_crea(gen_random_uuid(),'ana','proces','x',null,null,'[{"t":"a","e":true}]',null)$q$,'PAS'),
 ($q$select public.goal_crea(gen_random_uuid(),'ana','resultat','x',null,null,'[]',null)$q$,'check'),($q$select public.goal_crea(gen_random_uuid(),'biel','proces','x',null,null,'[]',null)$q$,'NO_TROBAT'),($q$select public.goal_crea(gen_random_uuid(),null,'proces','x',null,null,'[]',null)$q$,'NO_TROBAT')) v(q,m);
-- Crear-lo dues vegades amb la mateixa referència (la primera resposta s'ha perdut) en fa un de sol. Neix net.
do $$ declare u uuid:=gen_random_uuid(); a jsonb; b jsonb; q text; begin a:=pg_temp.r(public.goal_crea(u,'ana','proces','Nou',null,null,'["A","B","C"]',null),'ok');b:=pg_temp.r(public.goal_crea(u,'ana','proces','Nou',null,null,'["A","B","C"]',null),'ok');
  assert a=b and (select count(*) from public.swimmer_goals where title='Nou')=1 and not (a#>'{steps,0}' ? 'n') and not (a#>'{steps,0}' ? 'e') and (select count(distinct x->>'id') from jsonb_array_elements(a->'steps') x)=3;
  assert (public.goal_crea(u,'ana','proces',' Nou ',null,null,'["A","B","C"]',null)->>'repetida')::boolean;
  -- La mateixa referència amb qualsevol altra cosa: conflicte, sense crear ni canviar res. Una petició nova porta una referència nova.
  for q in select unnest(array[$q$'ana','proces','Nou2',null,null,'["A","B","C"]',null$q$,$q$'ana','proces','Nou',null,null,'["A","B"]',null$q$,$q$'ana','proces','Nou',null,null,'["B","A","C"]',null$q$,$q$'ana','proces','Nou',null,null,'["A","B","C"]',current_date$q$,$q$'ana','resultat','Nou','100 lliures',60,'["A","B","C"]',null$q$]) loop perform pg_temp.diu(format('select public.goal_crea(%L,%s)',u,q),'^REF_USADA$'); end loop;
  perform pg_temp.com('12');perform pg_temp.diu(format('select public.goal_crea(%L,''biel'',''proces'',''Nou'',null,null,''["A","B","C"]'',null)',u),'^REF_USADA$');perform pg_temp.com('11');
  assert (select count(*) from public.swimmer_goals where title like 'Nou%')=1;b:=public.goal_crea(gen_random_uuid(),'ana','proces','Nova petició',null,null,'["A","B","C"]',null);assert b->>'repetida'='false' and b#>>'{goal,id}'<>a->>'id'; end $$;
-- Cap drecera per les taules, ni amb una app antiga: ni l'entrenador ni el nedador, encara que només hi hagi una diferència.
select pg_temp.diu(q,'permission denied') from unnest(array[$$update public.swimmer_goals set title='x'$$,$$update public.swimmer_goals set steps=steps$$,$$update public.swimmer_goals set status='assolit'$$,$$insert into public.swimmer_goals(swimmer_key,kind,title) values('ana','proces','x')$$,'delete from public.swimmer_goals','delete from public.swimmer_goal_log',$$update public.swimmer_goal_log set ara='x'$$,'select * from public.comp_calendari','select * from public.comp_calendari_log']) q;
create temp table nou as select id,steps#>>'{0,id}' p0 from public.swimmer_goals where title='Nou';grant select on nou to authenticated;
-- Arxivat: no es mou per cap canal, tampoc des de l'administració, i la petició que arriba tard rep com està.
do $$ declare g bigint:=(select id from nou); begin perform pg_temp.r(public.goal_estat(g,'arxivat',0),'ok');perform pg_temp.r(public.goal_estat(g,'actiu',1),'conflicte');perform pg_temp.r(public.goal_confirma(g,(select p0 from nou),true,0),'conflicte'); end $$;
reset role;select pg_temp.diu(q,'ARXIVAT') from unnest(array[$$update public.swimmer_goals set steps='[{"t":"Z"}]' where title='Nou'$$,$$update public.swimmer_goals set status='actiu' where title='Nou'$$,$$update public.swimmer_goals set title='Z' where title='Nou'$$]) q;
-- Ni l'administració pot moure passos, canviar-ne l'identificador, de qui són o posar-hi valors estranys.
select pg_temp.diu('update public.swimmer_goals set '||v||$$ where swimmer_key='carla'$$,m) from (values($$steps=jsonb_set(steps,'{0,id}','"aaaaaaaaaaaa"')$$,'PAS'),($$steps=jsonb_set(steps,'{0,t}','"z"')$$,'PAS'),($$steps=jsonb_build_array(steps->1,steps->0)$$,'PAS'),($$steps='[]'$$,'PAS'),($$steps=null$$,'PAS'),($$steps=jsonb_set(steps,'{0,n}','"potser"')$$,'VALOR'),($$swimmer_key='ana'$$,'CAMP')) q(v,m);
update public.swimmer_goals set steps=jsonb_set(jsonb_set(steps,'{0,er}','99'),'{0,hack}','1') where swimmer_key='carla';do $$ begin assert (select steps->0->>'er'='0' and not steps->0 ? 'hack' from public.swimmer_goals where swimmer_key='carla'),'la revisió només la posa el servidor'; end $$;
-- Un «no confirmat» escrit com a false (d'una còpia o d'una app vella) no impedeix canviar un altre camp, i no es converteix en cap altra cosa.
alter table public.swimmer_goals disable trigger user;update public.swimmer_goals set steps=jsonb_set(steps,'{0,e}','false') where swimmer_key='biel';alter table public.swimmer_goals enable trigger user;
do $$ declare n int:=(select count(*) from public.swimmer_goal_log where que='confirmacio'); er text:=(select steps->0->>'er' from public.swimmer_goals where swimmer_key='biel'); begin update public.swimmer_goals set steps=jsonb_set(steps,'{1,n}','"mig"') where swimmer_key='biel';update public.swimmer_goals set status='assolit' where swimmer_key='biel';update public.swimmer_goals set status='actiu' where swimmer_key='biel';
  assert (select coalesce(steps->0->>'e','false')='false' and steps->0->>'er'=er and steps->1->>'n'='mig' from public.swimmer_goals where swimmer_key='biel') and (select count(*) from public.swimmer_goal_log where que='confirmacio')=n; end $$;
set local role authenticated;
-- La nedadora: només els seus i actius. L'app antiga, per posició, rep un avís i no escriu res.
select pg_temp.com('a1');
select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'',0)',id,p0),'NO_TROBAT') from nou union all select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'',0)',id,p0),'NO_TROBAT') from ids where k='biel';
select pg_temp.diu(format(q,id),m) from ids,(values('select public.goal_percep(%s,0,''si'')','Actualitza l.app'),('select public.goal_percep(%s,null::text,''si'',0)','VALOR'),('select public.goal_percep(%s,''cap''::text,''si'',0)','PAS'),('select public.goal_percep(%s,''cap''::text,''potser'',0)','VALOR'),('select public.goal_percep(%s,''cap''::text,''si'',null)','VALOR')) v(q,m) where k='ana';
select pg_temp.com('11');select pg_temp.diu(format('select public.goal_percep(%s,%L::text,''si'',0)',id,p0),'SENSE_FITXA') from ids where k='ana';
-- Un compte que ja no és d'entrenador, encara que li hagi quedat una fila d'accés, no fa ni veu res. Un que no existeix, o cap, tampoc.
reset role;update public.profiles set role='nedador' where id='00000000-0000-0000-0000-000000000012';set local role authenticated;
do $$ declare u text; f text; begin foreach u in array array['12','99',''] loop if u='' then perform set_config('request.jwt.claims','',false); else perform pg_temp.com(u); end if;
  assert (select count(*) from public.swimmer_goals)+(select count(*) from public.swimmer_goal_log)+(select count(*) from public.event_prefs)=0 and public.prefs_meves()='{}';
  for f in select format(q,g.id,g.p0) from ids g,(values('select public.goal_confirma(%s,%L,true,0)'),('select public.goal_estat(%s,''assolit'',0),%L'),('select public.goal_percep(%s,%L,''si'',0)')) v(q) where g.k='ana' loop perform pg_temp.diu(f,'NOMES_ENTRENADORS|SENSE_FITXA'); end loop;
  perform pg_temp.diu('select public.access_mine()','NOMES_ENTRENADORS');perform pg_temp.diu($q$select public.pref_posa('e','100|Lliure','v',0,1)$q$,'SENSE_FITXA');perform pg_temp.diu($q$select public.calendari_posa(now(),'[]')$q$,'NOMES_COORDINADOR');perform pg_temp.diu($q$select public.goal_crea(gen_random_uuid(),'ana','proces','x',null,null,'[]',null)$q$,'NO_TROBAT'); end loop; end $$;

-- Preferències. Dos mòbils de la mateixa família trien proves diferents, i la mateixa amb una còpia vella.
select pg_temp.com('a1');select pg_temp.r(public.pref_posa('e','100|Lliure','v',0,1),'ok');select pg_temp.com('a2');
do $$ declare r jsonb; begin r:=pg_temp.r(public.pref_posa('e','50|Esquena','n',0,1),'ok');assert r->'prefs'='{"100|Lliure":"v","50|Esquena":"n"}';
  r:=pg_temp.r(public.pref_posa('e','100|Lliure','n',0,1),'conflicte');assert r#>>'{prefs,100|Lliure}'='v';
  perform pg_temp.r(public.pref_posa('e','100|Lliure','v',0,1),'ok');r:=pg_temp.r(public.pref_posa('e','100|Lliure',null,1,1),'ok');assert r->'prefs'='{"50|Esquena":"n"}' and r#>>'{revs,100|Lliure,r}'='2';
  perform pg_temp.r(public.pref_posa('e','100|Lliure','i',0,1),'conflicte');perform pg_temp.r(public.pref_posa('e','100|Lliure','i',2,1),'ok'); end $$;
select pg_temp.diu(q,m) from (values($$select public.pref_posa('e','100|Lliure','zzz',0,1)$$,'VALOR'),($$select public.pref_posa(null,'100|Lliure','v',0,1)$$,'VALOR'),($$select public.pref_posa('e',null,'v',0,1)$$,'VALOR'),($$select public.pref_posa('e','100|Lliure','v',null,1)$$,'VALOR'),($$select public.pref_posa('inventada','100|Lliure','v',0,1)$$,'COMPETICIO'),($$select public.pref_posa('e','200|Papallona','v',0,1)$$,'PROVA'),($$select public.pref_posa('tancada','100|Lliure','v',0,1)$$,'TANCADA'),
 ($$insert into public.event_prefs(swimmer_key,ev,prefs) values('ana','x','{}')$$,'permission denied'),($$update public.event_prefs set prefs='{}'$$,'permission denied'),('delete from public.event_prefs','permission denied'),($$select public.calendari_posa(now(),'[]')$$,'NOMES_COORDINADOR')) v(q,m);
-- El calendari oficial: un entrenador de grup no l'actualitza. Una lectura antiga no restaura res, i una del futur no bloqueja les següents.
select pg_temp.com('11');select pg_temp.diu($$select public.calendari_posa(now(),'[]')$$,'NOMES_COORDINADOR'),pg_temp.diu($$select public.calendari_estat('e','cancellada',1)$$,'NOMES_COORDINADOR'),pg_temp.diu($$select public.pref_posa('e','100|Lliure','v',0,1)$$,'SENSE_FITXA');
select pg_temp.com('15');do $$ declare nou jsonb:=jsonb_build_array(jsonb_build_object('ev','e','fins',current_date+9,'proves','["100|Lliure","200|Estils"]'::jsonb)); vell jsonb:=jsonb_build_array(jsonb_build_object('ev','e','fins',current_date+9,'proves','["25|Lliure"]'::jsonb)); begin
  assert public.calendari_posa(now()-interval '1 hour',nou)=1;assert public.calendari_posa(now()-interval '1 hour',nou)=0,'repetir-ho no fa res';assert public.calendari_posa(now()-interval '2 days',vell)=0,'una app antiga ha restaurat un programa obsolet'; end $$;
select pg_temp.diu(q,'VALOR') from unnest(array[$$select public.calendari_posa(now(),'{}')$$,$$select public.calendari_posa(null,'[]')$$,$$select public.calendari_posa(now()+interval '1 day','[]')$$,$$select public.calendari_posa(now(),'[{"ev":"x"}]')$$,$$select public.calendari_posa(now(),'[{"ev":"x","fins":"2027-01-01","proves":["<b>"]}]')$$]) q;
-- Ha canviat el programa: les preferències no es toquen. Es diu quina ja no hi és i quina s'ha de tornar a mirar.
select pg_temp.com('a1');do $$ declare r jsonb; begin r:=public.prefs_meves()->'e';assert r->'prefs'='{"100|Lliure":"i","50|Esquena":"n"}' and r->'canvis'='{"100|Lliure":"canviada","50|Esquena":"fora"}' and r->>'estat'='oberta',r::text;
  assert r#>>'{revs,100|Lliure,v}'='1' and public.calendari_veu()#>>'{e,versio}'='2' and public.calendari_veu()#>'{e,proves}'='["100|Lliure","200|Estils"]',public.calendari_veu()::text;
  -- Repetir el que ja hi havia, encara que sigui amb la versió nova, no és acceptar el programa nou: no s'escriu res i continua pendent.
  for x in 1..2 loop r:=pg_temp.r(public.pref_posa('e','100|Lliure','i',3,x),'ok');assert r#>>'{revs,100|Lliure,v}'='1' and r#>>'{cal,versio}'='2'; end loop;assert public.prefs_meves()#>>'{e,canvis,100|Lliure}'='canviada';
  -- Amb el programa vell a la pantalla no es marca, no es canvia ni es manté res, i la resposta porta el programa d'ara.
  r:=pg_temp.r(public.pref_posa('e','200|Estils','v',0,1),'programa');assert r#>'{cal,proves}'='["100|Lliure","200|Estils"]' and not r->'prefs' ? '200|Estils';
  perform pg_temp.r(public.pref_posa('e','100|Lliure','n',3,1),'programa');perform pg_temp.r(public.pref_mante('e','100|Lliure','i',3,1),'programa');
  -- Mantenir: amb el valor, la revisió i el programa que es veuen. Una sola vegada, i queda com a decisió.
  perform pg_temp.r(public.pref_mante('e','100|Lliure','v',3,2),'conflicte');perform pg_temp.r(public.pref_mante('e','100|Lliure','i',2,2),'conflicte');perform pg_temp.diu($q$select public.pref_mante('e','50|Esquena','n',1,2)$q$,'PROVA');
  for x in 1..2 loop r:=pg_temp.r(public.pref_mante('e','100|Lliure','i',3,2),'ok');assert r#>>'{revs,100|Lliure,r}'='4' and r#>>'{revs,100|Lliure,v}'='2'; end loop;assert public.prefs_meves()#>'{e,canvis}'='{"50|Esquena":"fora"}'; end $$;
select pg_temp.diu(q,m) from (values($$select public.pref_mante('e','100|Lliure',null,3,2)$$,'VALOR'),($$select public.pref_mante('e','100|Lliure','i',3,null)$$,'VALOR'),($$select public.pref_mante('inventada','100|Lliure','i',3,1)$$,'COMPETICIO'),($$select public.pref_posa('e','200|Estils','v',0,null)$$,'VALOR')) v(q,m);
-- El termini canvia i el programa no: la versió es queda i el que es va marcar continua valent. Però el termini vigent mana, també per mantenir.
reset role;update public.comp_calendari set proves=proves||'{200|Lliure}',fins=current_date-1 where ev='e';set local role authenticated;
do $$ begin perform pg_temp.diu($q$select public.pref_mante('e','100|Lliure','i',4,3)$q$,'TANCADA');perform pg_temp.diu($q$select public.pref_posa('e','100|Lliure','v',4,3)$q$,'TANCADA');perform pg_temp.diu($q$select public.pref_posa('e','100|Lliure',null,4,3)$q$,'TANCADA'); end $$;
reset role;update public.comp_calendari set fins=current_date+9 where ev='e';set local role authenticated;
do $$ begin assert public.calendari_veu()#>>'{e,versio}'='3','el termini no ha de fer repassar el que ja es va triar';perform pg_temp.r(public.pref_mante('e','100|Lliure','i',4,3),'ok');
  -- Treure l'interès no demana conèixer el programa nou.
  perform pg_temp.r(public.pref_posa('e','50|Esquena',null,1,1),'ok');perform pg_temp.r(public.pref_posa('e','50|Esquena',null,1,1),'ok'); end $$;
-- Cada decisió és a l'històric, amb el que hi havia, i no el llegeix cap app.
select pg_temp.diu('select * from public.event_pref_log','permission denied'),pg_temp.diu($$select public.pref_resposta('ok','biel','e')$$,'permission denied'),pg_temp.diu('select public.compte_ferm()','permission denied');
reset role;do $$ begin assert (select string_agg(coalesce(abans,'-')||coalesce(ara,'-')||rev||versio,' ' order by id) from public.event_pref_log where swimmer_key='ana' and prova='100|Lliure')='-v11 v-21 -i31 ii42 ii53',(select string_agg(coalesce(abans,'-')||coalesce(ara,'-')||rev||versio,' ' order by id) from public.event_pref_log where swimmer_key='ana' and prova='100|Lliure'); end $$;set local role authenticated;
-- Ajornada o cancel·lada: no se'n poden marcar de noves i les que hi havia es conserven. Queda a l'històric del calendari.
select pg_temp.com('15');do $$ declare r jsonb; begin r:=pg_temp.r(public.calendari_estat('e','ajornada',3),'ok');assert r->>'versio'='4';perform pg_temp.r(public.calendari_estat('e','cancellada',3),'conflicte'); end $$;
select pg_temp.com('a1');select pg_temp.diu($$select public.pref_posa('e','200|Estils','v',0,4)$$,'AJORNADA'),pg_temp.diu($$select public.pref_mante('e','100|Lliure','i',5,4)$$,'AJORNADA');do $$ begin assert public.prefs_meves()#>>'{e,estat}'='ajornada' and public.prefs_meves()#>'{e,prefs}'='{"100|Lliure":"i"}'; end $$;
select pg_temp.com('15');select pg_temp.r(public.calendari_estat('e','oberta',4),'ok');reset role;do $$ begin assert (select string_agg(versio||estat,',' order by id) from public.comp_calendari_log where ev='e')='1oberta,2oberta,3oberta,3oberta,4ajornada,5oberta'; end $$;
-- La convocatòria és una altra cosa: marcar o treure preferències no en canvia cap.
do $$ begin assert (select estat from public.comp_convocatories where swimmer_key='ana' and ev='e')='prevista'; end $$;set local role authenticated;

-- Objectiu eliminat des de l'administració: l'històric es queda, hi consta i només el veu qui porta la nedadora.
reset role;delete from public.swimmer_goals where title='Nou';set local role authenticated;
select pg_temp.com('11');do $$ begin assert (select string_agg(que,',' order by id) from public.swimmer_goal_log where goal_id=(select id from nou))='creat,estat,eliminat'; end $$;
select pg_temp.com('a1');do $$ begin assert (select count(*) from public.swimmer_goal_log)=0; end $$;
reset role;set local role anon;select pg_temp.falla('select public.access_mine()');select pg_temp.falla('select * from public.swimmer_goal_log');select pg_temp.diu(q,'permission denied') from unnest(array[$$select public.pref_posa('e','x','v',0,1)$$,$$select public.prefs_meves()$$,$$select public.calendari_veu()$$,$$select public.pref_mante('e','x','v',0,1)$$,$$select public.calendari_posa(now(),'[]')$$,$$select public.calendari_estat('e','oberta',0)$$,$$select public.goal_crea(gen_random_uuid(),'ana','proces','x',null,null,'[]',null)$$,$$select public.goal_confirma(1,'x',true,0)$$,$$select public.goal_estat(1,'assolit',0)$$,$$select public.goal_percep(1,'x'::text,'si',0)$$,$$select public.goal_percep(1,0,'si')$$,$$select public.is_coach()$$,$$select public.can_swimmer('ana')$$,$$select public.my_swimmer_id()$$,'select * from public.event_prefs','select * from public.comp_calendari']) q;
-- Dret de supressió: en esborrar l'últim compte de l'Ana, el seu històric també desapareix. El d'en Biel, no.
reset role;delete from auth.users where id::text like '%a1';do $$ begin assert (select count(*) from public.swimmer_goal_log where swimmer_key='ana')>0,'queda el compte de la família'; end $$;
delete from auth.users where id::text like '%a2';do $$ begin assert (select count(*) from public.swimmer_goal_log where swimmer_key='ana')+(select count(*) from public.swimmer_goals where swimmer_key='ana')+(select count(*) from public.event_pref_log where swimmer_key='ana')=0 and (select count(*) from public.swimmer_goal_log where swimmer_key='biel')>0; end $$;
rollback;
select 'concurrència i permisos amb comptes ficticis OK';
