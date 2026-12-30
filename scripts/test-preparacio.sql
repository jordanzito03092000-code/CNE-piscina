-- Proves de permisos de preparacio.sql (Postgres local amb la simulació de Supabase; mai al projecte real). Dades inventades.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
insert into public.invites(code,role,name,swimmer_id) values('DC','entrenador','Coordinadora',null),('DL','entrenador','Entrenador d''un grup',null),('DA','nedador','Ana','ana'),('DB','nedador','Biel','biel'),('DX','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"DC"}'),('00000000-0000-0000-0000-0000000000c2','{"code":"DL"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"DA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"DB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"DX"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000c1',true,'{}'),('00000000-0000-0000-0000-0000000000c2',false,'{g2}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"}]');
create temp table t(k text primary key, v bigint);grant all on t to authenticated;
create function pg_temp.ex(e text,q int default 8) returns jsonb language sql as $$ select jsonb_build_object('ex',e,'h',jsonb_build_object('dosi','abc1'),'nom','Nom '||e,'com',jsonb_build_array('Un','Dos'),'no','Error','mode','entrenador','permis',false,'variant','fitxa','obj','fg','dosi',jsonb_build_object('ser',2,'q',q,'u','rep','per','total','des',60,'resist','goma suau','fi','tecnica')) $$;

-- Coordinadora: rutina amb versió, prescripció i traça.
set local role authenticated;select pg_temp.com('c1');
insert into public.prep_routines(name) values('Rutina de prova');insert into t select 'r',id from public.prep_routines;
insert into public.prep_routine_versions(routine_id,v,blocks) select v,1,'[{"items":[]}]' from t where k='r';
with n as(insert into public.prep_prescriptions(swimmer_key,routine_id,routine_v,items,review_on,accepted) select 'ana',v,1,jsonb_build_array(pg_temp.ex('esquat'),pg_temp.ex('rem-goma')),current_date+30,'[{"regla":"A04","v":1,"motiu":"motiu intern"}]' from t where k='r' returning id) insert into t select 'p1',id from n;
insert into public.prep_prescriptions(swimmer_key,items,review_on) values('biel',jsonb_build_array(pg_temp.ex('planxa-frontal')),current_date+30);
insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant,valid_until) values('ana','esquat','permis','abc1',true,'fitxa',current_date+60);insert into public.prep_checks(swimmer_key,ex,kind,h,ok) values('ana','esquat','permis','abc1',false);
select pg_temp.falla($$insert into public.prep_checks(swimmer_key,ex,kind,h,ok) values('ana','esquat','permis','abc1',true)$$); -- un permís sense data de final
do $$ begin assert (select bool_and(created_by='00000000-0000-0000-0000-0000000000c1') from public.prep_prescriptions),'consta qui ho ha fet'; end $$;
-- El que està escrit no es reescriu, ni l'entrenador.
select pg_temp.falla($$update public.prep_prescriptions set items='[]'$$);select pg_temp.falla($$delete from public.prep_prescriptions$$);select pg_temp.falla($$update public.prep_routine_versions set blocks='[1]'$$);select pg_temp.falla($$delete from public.prep_ends$$);select pg_temp.falla($$update public.prep_restrictions set active=false$$);select pg_temp.falla($$delete from public.prep_checks$$);
-- Dades incompletes o que no toquen.
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana','[]',current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')),null)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')),current_date+400)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')-'dosi'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')-'mode'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')-'h'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')#-'{dosi,ser}'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')#-'{dosi,fi}'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat'),'{dosi,fi}','"fallada"')),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat'),'{dosi,per}','""')),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')-'obj'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on,created_by) values('ana',jsonb_build_array(pg_temp.ex('esquat')),current_date+30,'00000000-0000-0000-0000-0000000000c2')$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on,replaces) values('biel',jsonb_build_array(pg_temp.ex('esquat')),current_date+30,(select v from t where k='p1'))$$);
-- Força màxima, hipertròfia i potència: sense la resistència, sense valorar-la o sense la velocitat, no s'assigna. Les repeticions en reserva no es demanen.
savepoint intens;
do $$ declare d jsonb:='{"resist":"motxilla","rel":"elevada"}';o text;c text; begin
  foreach o in array array['fm','hip'] loop
    insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat')||jsonb_build_object('obj',o),'{dosi}',(pg_temp.ex('esquat')->'dosi')||d)),current_date+30);
    foreach c in array array['resist','rel'] loop perform pg_temp.falla(format('insert into public.prep_prescriptions(swimmer_key,items,review_on) values(''ana'',%L,current_date+30)',jsonb_build_array(jsonb_set(pg_temp.ex('esquat')||jsonb_build_object('obj',o),'{dosi}',((pg_temp.ex('esquat')->'dosi')||d)-c)))); end loop;
  end loop;
  insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat')||'{"obj":"pot"}','{dosi,vel}','"rapida"')),current_date+30);
end $$;
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')||'{"obj":"pot"}'),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat')||'{"obj":"fm"}','{dosi}',(pg_temp.ex('esquat')->'dosi')||'{"rel":"moderada"}')),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat'),'{dosi,rir}','0')),current_date+30)$$); -- zero en reserva és la fallada
insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(jsonb_set(pg_temp.ex('esquat'),'{dosi,rir}','8')),current_date+30);
rollback to intens;
-- El permís és d'un exercici i una variant. Ni un altre exercici, ni una altra variant, ni un de caducat o retirat no serveixen.
do $$ declare s jsonb:=pg_temp.ex('flexions-paret')||'{"mode":"sol","permis":true,"variant":"alta"}';q text:='insert into public.prep_prescriptions(swimmer_key,items,review_on) values(''ana'',jsonb_build_array(%L::jsonb),current_date+30)';k public.prep_checks; begin
  perform pg_temp.falla(format(q,s-'permis'));perform pg_temp.falla(format(q,s));
  insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant,valid_until) values('ana','flexions-paret','permis','a',true,'baixa',current_date+60);perform pg_temp.falla(format(q,s));
  insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant,valid_until) values('ana','flexions-paret','permis','a',true,'alta',current_date);perform pg_temp.falla(format(q,s));
  insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant,valid_until) values('ana','flexions-paret','permis','a',true,'alta',current_date+60);execute format(q,s);
  assert public.my_prep()='[]','la coordinadora no és nedadora';perform pg_temp.com('a1');assert public.my_prep()@>'[{"ex":"flexions-paret","mode":"sol"}]','amb permís, sol';
  perform pg_temp.com('c1');insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant) values('ana','flexions-paret','permis','a',false,'alta');perform pg_temp.falla(format(q,s));
  perform pg_temp.com('a1');assert public.my_prep()@>'[{"ex":"flexions-paret","mode":"entrenador"}]','permís retirat: només amb l''entrenador';perform pg_temp.com('c1');
  -- Aturat l'exercici, cap variant ni cap rutina el torna a donar.
  insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','flexions-paret',true);
  perform pg_temp.falla(format(q,s||'{"variant":"baixa"}'));perform pg_temp.falla(format(q,s||'{"mode":"entrenador"}'));
  perform pg_temp.falla(format('insert into public.prep_prescriptions(swimmer_key,routine_id,routine_v,items,review_on) select ''ana'',v,1,jsonb_build_array(%L::jsonb),current_date+30 from t where k=''r''',s||'{"mode":"entrenador"}'));
end $$;
rollback to intens;
-- Una prescripció passada de data o tancada deixa de sortir al nedador.
do $$ declare n bigint; begin
  perform pg_temp.com('c1');insert into public.prep_prescriptions(swimmer_key,items,starts_on,review_on) values('ana',jsonb_build_array(pg_temp.ex('os')),current_date-10,current_date) returning id into n;
  perform pg_temp.com('a1');assert not public.my_prep()@>'[{"ex":"os"}]','caducada';
  perform pg_temp.com('c1');insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('os')),current_date+9) returning id into n;
  perform pg_temp.com('a1');assert public.my_prep()@>'[{"ex":"os"}]','vigent';
  perform pg_temp.com('c1');insert into public.prep_ends(prescription_id) values(n);perform pg_temp.com('a1');assert not public.my_prep()@>'[{"ex":"os"}]','retirada';perform pg_temp.com('c1');
end $$;
rollback to intens;

-- Entrenadora d'un sol grup: només el seu nedador, a cada taula.
select pg_temp.com('c2');
do $$ begin assert (select array_agg(swimmer_key) from public.prep_prescriptions)='{biel}' and (select count(*) from public.prep_checks)=0,'només el seu grup'; end $$;
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','esquat',true)$$);
select pg_temp.falla($$insert into public.prep_checks(swimmer_key,ex,kind,h,ok,valid_until) values('ana','esquat','permis','a',true,current_date+9)$$);
select pg_temp.falla($$insert into public.prep_ends(prescription_id) select v from t where k='p1'$$);

-- Nedadora: només el seu, pel seu resum, i sense res d'intern.
select pg_temp.com('a1');
do $$ declare p jsonb:=public.my_prep(); begin
 assert (select count(*) from public.prep_routines)+(select count(*) from public.prep_routine_versions)+(select count(*) from public.prep_prescriptions)+(select count(*) from public.prep_checks)+(select count(*) from public.prep_restrictions)+(select count(*) from public.prep_ends)=0,'taules tancades';
 assert jsonb_array_length(p)=2 and p#>>'{0,ex}'='esquat' and p#>>'{0,dosi,q}'='8';assert p::text !~* 'planxa|rutina|motiu|obj|fg|created','res d''un altre ni intern: '||p::text;
end $$;
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')),current_date+30)$$);
select pg_temp.falla($$insert into public.prep_checks(swimmer_key,ex,kind,h,ok,valid_until) values('ana','esquat','permis','a',true,current_date+9)$$);
select pg_temp.falla($$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','esquat',false)$$);
select pg_temp.falla($$select public.prep_restricted('biel','esquat')$$);
select pg_temp.com('e1');do $$ begin assert public.my_prep()='[]'; end $$;
reset role;set local role anon;select pg_temp.falla($$select public.my_prep()$$);select pg_temp.falla($$select 1 from public.prep_prescriptions$$);reset role;set local role authenticated;

-- Una restricció mana sobre la prescripció: la que hi havia deixa de sortir i no se'n pot fer cap de nova.
select pg_temp.com('c1');insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','esquat',true);
select pg_temp.falla($$insert into public.prep_prescriptions(swimmer_key,items,review_on) values('ana',jsonb_build_array(pg_temp.ex('esquat')),current_date+30)$$);
select pg_temp.com('a1');do $$ begin assert jsonb_array_length(public.my_prep())=1; end $$;
select pg_temp.com('c1');insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','*',true);
select pg_temp.com('a1');do $$ begin assert public.my_prep()='[]','tot aturat'; end $$;
select pg_temp.com('c1');insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','*',false),('ana','esquat',false);
-- Substituir tanca l'antiga i en conserva el contingut.
insert into public.prep_prescriptions(swimmer_key,items,review_on,replaces) select 'ana',jsonb_build_array(pg_temp.ex('esquat',6)),current_date+30,v from t where k='p1';
do $$ begin assert (select items#>>'{0,dosi,q}' from public.prep_prescriptions where id=(select v from t where k='p1'))='8','l''antiga queda igual';assert exists(select 1 from public.prep_ends where prescription_id=(select v from t where k='p1')); end $$;
select pg_temp.com('a1');do $$ begin assert public.my_prep()#>>'{0,dosi,q}'='6' and jsonb_array_length(public.my_prep())=1; end $$;
-- Arribada la data de revisió, deixa de sortir.
reset role;update public.prep_prescriptions set starts_on=current_date-30,review_on=current_date where swimmer_key='ana';set local role authenticated;select pg_temp.com('a1');do $$ begin assert public.my_prep()='[]','caducada'; end $$;
-- Dret de supressió: marxa tot el d'Ana i res de Biel.
reset role;delete from auth.users where id='00000000-0000-0000-0000-0000000000a1';
do $$ begin assert (select count(*) from public.prep_prescriptions where swimmer_key='ana')+(select count(*) from public.prep_checks where swimmer_key='ana')+(select count(*) from public.prep_restrictions where swimmer_key='ana')=0;assert (select count(*) from public.prep_prescriptions where swimmer_key='biel')=1; end $$;
rollback;
select 'preparació física OK';
