-- Registre executable dels permisos de preparacio.sql: què s'intenta, què s'espera i què respon la base de dades. Postgres temporal, dades inventades.
-- Surt una línia JSON per cas i s'atura si algun no quadra. Per desar-lo: REGISTRE=/tmp/registre.jsonl scripts/test-sql.sh
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
insert into public.invites(code,role,name,swimmer_id) values('DC','entrenador','Coordinadora',null),('DL','entrenador','Entrenador d''un grup',null),('DA','nedador','Ana','ana'),('DB','nedador','Biel','biel'),('DX','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"DC"}'),('00000000-0000-0000-0000-0000000000c2','{"code":"DL"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"DA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"DB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"DX"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000c1',true,'{}'),('00000000-0000-0000-0000-0000000000c2',false,'{g2}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"}]');
create temp table t(k text primary key, v bigint);grant all on t to authenticated;
-- Fitxes de prova, inventades: signades per la coordinadora, tret de les que es fan servir per comprovar què passa si no ho estan.
create function pg_temp.va(aut boolean default true,sup text default '',obj text default '["fg","act","tec","fm","hip","pot"]',exi text default '[]') returns jsonb language sql as $$ select jsonb_build_object('obj',obj::jsonb,'aut',aut,'presc',false,'sup',sup,'exigeix',exi::jsonb) $$;
create function pg_temp.fit(e text,vars jsonb,req jsonb default '[]',estat text default 'cataleg',tx text default 'a') returns jsonb language sql as $$ select jsonb_build_object(e,jsonb_build_object('nom','Nom '||e,'estat',estat,'com',jsonb_build_array('Un','Dos','Tres'),'no','Error','h',jsonb_build_object('textos',tx,'permisos','a','animacio','a','biomecanica','a'),'req',req,'vars',vars)) $$;
create function pg_temp.carrega(c jsonb) returns int language sql security definer as $$ select public.prep_load('[]',c) $$;
create function pg_temp.vigent(e text) returns int language sql security definer as $$ select max(v) from public.prep_catalog where ex=e $$;
create function pg_temp.signa(e text,ok boolean default true) returns void language sql as $$ insert into public.prep_signs(ex,v,part,nereu_on,ok) select e,pg_temp.vigent(e),p,current_date,ok from unnest(array['textos','permisos','animacio','biomecanica']) p $$;
select pg_temp.carrega(pg_temp.fit('p-esquat',jsonb_build_object('fitxa',pg_temp.va()))||pg_temp.fit('p-rem',jsonb_build_object('fitxa',pg_temp.va(false,'entrenador')),'[{"k":"mat","o":true,"t":"goma comprovada"}]')||pg_temp.fit('p-planxa',jsonb_build_object('fitxa',pg_temp.va(false)))||pg_temp.fit('p-crunch',jsonb_build_object('fitxa',pg_temp.va()))
 ||pg_temp.fit('p-inclinada',jsonb_build_object('alt',pg_temp.va(),'baix',pg_temp.va(),'supervisada',pg_temp.va(false,'entrenador')))||pg_temp.fit('p-genolls',jsonb_build_object('alt',pg_temp.va()))
 ||pg_temp.fit('p-salt',jsonb_build_object('explosiu',pg_temp.va(false,'entrenador'),'aprenentatge',pg_temp.va(false,'entrenador','["tec"]')))||pg_temp.fit('p-control',jsonb_build_object('fitxa',pg_temp.va()),'[{"k":"tec","o":true,"t":"planxa ben feta"},{"k":"tec","o":false,"t":"recomanat"}]')
 ||pg_temp.fit('p-pausa',jsonb_build_object('fitxa',pg_temp.va(true,'','["fg"]','["mant"]')))||pg_temp.fit('p-sense-signar',jsonb_build_object('fitxa',pg_temp.va()))||pg_temp.fit('p-candidata',jsonb_build_object('fitxa',pg_temp.va()),'[]','candidata'));
grant select on public.prep_catalog to authenticated;
set local role authenticated;select pg_temp.com('c1');select pg_temp.signa(e) from unnest(array['p-esquat','p-rem','p-planxa','p-crunch','p-inclinada','p-genolls','p-salt','p-control','p-pausa']) e;reset role;
create function pg_temp.ex(e text,q int default 8) returns jsonb language sql as $$ select jsonb_build_object('ex',e,'v',pg_temp.vigent(e),'mode','entrenador','variant','fitxa','obj','fg','dosi',jsonb_build_object('ser',2,'q',q,'u','rep','per','total','des',60,'resist','goma suau','fi','tecnica')) $$;

create temp table reg(n serial, g text, cas text, qui text, esperat text, obtingut text);grant all on reg to authenticated,anon;grant usage on sequence reg_n_seq to authenticated,anon;
-- Executa com la persona que diu «u». Obtingut: «Acceptat», el valor que torna, o el motiu del rebuig.
create function pg_temp.cas(g text,cas text,u text,esperat text,q text) returns void language plpgsql as $$ declare r text;n int; begin
  perform pg_temp.com(u);
  begin
    if q ~* '^select' then execute q into r;r:=coalesce(r,'Res');
    else execute q;get diagnostics n=row_count;r:=case when n=0 then 'Cap fila tocada' else 'Acceptat' end; end if;
  exception when others then r:='Rebutjat: '||case when sqlstate='42501' then 'sense permís' when sqlstate='23514' then 'falta una dada obligatòria' else split_part(sqlerrm,E'\n',1) end; end;
  insert into reg(g,cas,qui,esperat,obtingut) values(g,cas,case left(u,1) when 'c' then case u when 'c1' then 'Coordinadora' else 'Entrenador del grup 2' end when 'a' then 'Ana (nedadora)' when 'b' then 'Biel (nedador)' else 'Compte sense fitxa' end,esperat,r);
end $$;
create function pg_temp.pre(k text,i jsonb,d int default 30) returns text language sql as $$ select format('insert into public.prep_prescriptions(swimmer_key,items,review_on) values(%L,jsonb_build_array(%L::jsonb),current_date+%s)',k,i,d) $$;
create function pg_temp.per(ex text,va text,ok boolean,d int) returns text language sql as $$ select format('insert into public.prep_checks(swimmer_key,ex,kind,v,ok,variant,valid_until) values(''ana'',%L,''permis'',1,%L,%L,current_date+%s)',ex,ok,va,d) $$;
create function pg_temp.te(e text) returns text language sql as $$ select format('select coalesce((select case x->>''estat'' when ''pausat'' then ''En pausa, sense consignes ni quantitat''||case when x::text ~ ''mode|dosi|com"'' then '' PERO ENSENYA MASSA'' else '''' end else ''El veu, mode ''||(x->>''mode'') end from jsonb_array_elements(public.my_prep()) x where x->>''ex''=%L limit 1),''No el veu'')',e) $$;
set local role authenticated;
do $$ declare s jsonb:=pg_temp.ex('p-inclinada')||'{"mode":"sol","variant":"alt"}'; G1 text:='Permís per exercici i variant';G2 text:='Caducades, retirades i incompletes';G3 text:='Aturar un exercici';G4 text:='Qui pot llegir i escriure';G5 text:='Dades manipulades des de l''app';G6 text:='Validació i canvis de versió';G7 text:='Prerequisits i dosi'; k jsonb; begin
  perform pg_temp.cas(G1,'Fer-lo sol sense cap permís','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s));
  perform pg_temp.cas(G1,'Dona permís per al suport alt','c1','Acceptat',pg_temp.per('p-inclinada','alt',true,60));
  perform pg_temp.cas(G1,'Prescriu el suport alt, per fer-lo sola','c1','Acceptat',pg_temp.pre('ana',s));
  perform pg_temp.cas(G1,'Què hi veu l''Ana','a1','El veu, mode sol',pg_temp.te('p-inclinada'));
  perform pg_temp.cas(G1,'Amb aquell permís, prescriu el suport baix per fer-lo sola','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s||'{"variant":"baix"}'));
  perform pg_temp.cas(G1,'Amb aquell permís, prescriu un altre exercici per fer-lo sola','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s||'{"ex":"p-genolls"}'));
  perform pg_temp.cas(G1,'El mateix permís, per a un altre nedador','c1','Rebutjat: PERMIS',pg_temp.pre('biel',s));
  perform pg_temp.cas(G1,'Dona un permís sense data de final','c1','Rebutjat: falta una dada obligatòria',$q$insert into public.prep_checks(swimmer_key,ex,kind,v,ok,variant) values('ana','p-inclinada','permis',1,true,'alt')$q$);
  perform pg_temp.cas(G2,'Retira el permís del suport alt','c1','Acceptat',$q$insert into public.prep_checks(swimmer_key,ex,kind,v,ok,variant) values('ana','p-inclinada','permis',1,false,'alt')$q$);
  perform pg_temp.cas(G2,'La prescripció ja feta, un cop retirat el permís','a1','En pausa, sense consignes ni quantitat',pg_temp.te('p-inclinada'));
  perform pg_temp.cas(G2,'Per què està en pausa, segons el servidor','c1','["PERMIS"]',$q$select public.prep_paused('ana')->0->>'motius'$q$);
  perform pg_temp.cas(G2,'L''entrenador confirma que es farà amb ell al costat','c1','Acceptat',format('insert into public.prep_prescriptions(swimmer_key,items,review_on,replaces) values(''ana'',jsonb_build_array(%L::jsonb),current_date+30,(select max(id) from public.prep_prescriptions))',s||'{"mode":"entrenador"}'));
  perform pg_temp.cas(G2,'Un cop confirmat','a1','El veu, mode entrenador',pg_temp.te('p-inclinada'));
  perform pg_temp.cas(G2,'Dona un permís que caduca avui','c1','Acceptat',pg_temp.per('p-inclinada','alt',true,0));
  perform pg_temp.cas(G2,'Prescriu per fer-lo sola amb el permís caducat','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s));
  perform pg_temp.cas(G2,'Prescriu el crunch, amb revisió demà','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('p-crunch'),1));
  perform pg_temp.cas(G2,'Prescripció vigent','a1','El veu, mode entrenador',pg_temp.te('p-crunch'));
  perform pg_temp.cas(G2,'Tanca la prescripció','c1','Acceptat',$q$insert into public.prep_ends(prescription_id) select max(id) from public.prep_prescriptions$q$);
  perform pg_temp.cas(G2,'Prescripció tancada','a1','No el veu',pg_temp.te('p-crunch'));
  perform pg_temp.cas(G2,'Una prescripció que havia de revisar-se avui','c1','Acceptat',$q$insert into public.prep_prescriptions(swimmer_key,items,starts_on,review_on) values('ana',jsonb_build_array(pg_temp.ex('p-planxa')),current_date-10,current_date)$q$);
  perform pg_temp.cas(G2,'Prescripció caducada','a1','No el veu',pg_temp.te('p-planxa'));
  perform pg_temp.cas(G2,'Prescripció sense dosi','c1','Rebutjat: DOSI',pg_temp.pre('ana',pg_temp.ex('p-crunch')-'dosi'));
  perform pg_temp.cas(G2,'Prescripció sense variant','c1','Rebutjat: VARIANT',pg_temp.pre('ana',pg_temp.ex('p-crunch')-'variant'));
  perform pg_temp.cas(G2,'Força màxima amb resistència lleugera','c1','Rebutjat: INTENSITAT',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-esquat')||'{"obj":"fm"}','{dosi,rel}','"lleugera"')));
  perform pg_temp.cas(G2,'Qualsevol objectiu amb zero repeticions en reserva','c1','Rebutjat: RESERVA',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-esquat'),'{dosi,rir}','0')));
  perform pg_temp.cas(G2,'Sense dir cap repetició en reserva','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('p-esquat')));
  perform pg_temp.cas(G3,'Prescriu el salt vertical amb l''entrenador al costat','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('p-salt')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G3,'L''Ana el té','a1','El veu, mode entrenador',pg_temp.te('p-salt'));
  perform pg_temp.cas(G3,'Atura el salt vertical','c1','Acceptat',$q$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','p-salt',true)$q$);
  perform pg_temp.cas(G3,'La prescripció ja feta, un cop aturat','a1','No el veu',pg_temp.te('p-salt'));
  perform pg_temp.cas(G3,'El torna a posar en la variant d''aprenentatge','c1','Rebutjat: RESTRICCIO',pg_temp.pre('ana',pg_temp.ex('p-salt')||'{"variant":"aprenentatge","obj":"tec"}'));
  perform pg_temp.cas(G3,'El posa al mig d''una llista amb altres exercicis','c1','Rebutjat: RESTRICCIO',format('insert into public.prep_prescriptions(swimmer_key,items,review_on) values(''ana'',jsonb_build_array(%L::jsonb,%L::jsonb),current_date+30)',pg_temp.ex('p-esquat'),pg_temp.ex('p-salt')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G3,'Un altre nedador sí que el pot tenir','c1','Acceptat',pg_temp.pre('biel',pg_temp.ex('p-salt')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G4,'L''Ana llegeix prescripcions directament de la taula','a1','0',$q$select count(*)::text from public.prep_prescriptions$q$);
  perform pg_temp.cas(G4,'L''Ana es dona un permís','a1','Rebutjat: sense permís',pg_temp.per('p-esquat','fitxa',true,30));
  perform pg_temp.cas(G4,'L''Ana s''escriu una prescripció','a1','Rebutjat: sense permís',pg_temp.pre('ana',pg_temp.ex('p-esquat')));
  perform pg_temp.cas(G4,'L''Ana treu l''aturada del salt','a1','Rebutjat: sense permís',$q$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','p-salt',false)$q$);
  perform pg_temp.cas(G4,'En Biel mira si té l''esquat que té l''Ana','b1','No el veu',pg_temp.te('p-esquat'));
  perform pg_temp.cas(G4,'Un compte sense fitxa demana la seva preparació','e1','[]',$q$select public.my_prep()::text$q$);
  perform pg_temp.cas(G4,'L''entrenador del grup 2 mira les prescripcions de l''Ana, del grup 1','c2','0',$q$select count(*)::text from public.prep_prescriptions where swimmer_key='ana'$q$);
  perform pg_temp.cas(G4,'L''entrenador del grup 2 prescriu a l''Ana','c2','Rebutjat: sense permís',pg_temp.pre('ana',pg_temp.ex('p-esquat')));
  perform pg_temp.cas(G4,'La coordinadora reescriu una prescripció ja feta','c1','Rebutjat: sense permís',$q$update public.prep_prescriptions set items='[]'$q$);
  perform pg_temp.cas(G4,'La coordinadora esborra una prescripció','c1','Rebutjat: sense permís',$q$delete from public.prep_prescriptions$q$);
  perform pg_temp.cas(G4,'La coordinadora canvia el catàleg des de l''app','c1','Rebutjat: sense permís',$q$update public.prep_catalog set data='{}'$q$);
  perform pg_temp.cas(G4,'La coordinadora hi afegeix una fitxa des de l''app','c1','Rebutjat: sense permís',$q$insert into public.prep_catalog(ex,v,data) values('nova',1,'{}')$q$);
  perform pg_temp.cas(G4,'La coordinadora carrega un catàleg des de l''app','c1','Rebutjat: sense permís',$q$select public.prep_load('[]','{}')::text$q$);
  perform pg_temp.cas(G4,'L''entrenador del grup 2 valida una fitxa','c2','Rebutjat: sense permís',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-sense-signar',1,'textos',current_date,true)$q$);
  perform pg_temp.cas(G4,'L''Ana valida una fitxa','a1','Rebutjat: sense permís',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-sense-signar',1,'textos',current_date,true)$q$);
  perform pg_temp.cas(G4,'L''Ana prova de saber si en Biel té el salt aturat','a1','Rebutjat: sense permís',pg_temp.pre('biel',pg_temp.ex('p-salt')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G4,'L''Ana demana les pauses d''en Biel','a1','[]',$q$select public.prep_paused('biel')::text$q$);

  perform pg_temp.cas(G5,'L''app diu que no cal permís, i sí que cal','c1','Rebutjat: PERMIS',pg_temp.pre('ana',pg_temp.ex('p-crunch')||'{"mode":"sol","permis":false}'));
  perform pg_temp.cas(G5,'Un exercici que no existeix','c1','Rebutjat: EXERCICI',pg_temp.pre('ana',pg_temp.ex('p-crunch')||'{"ex":"inventat"}'));
  perform pg_temp.cas(G5,'Una variant que no existeix','c1','Rebutjat: VARIANT',pg_temp.pre('ana',pg_temp.ex('p-crunch')||'{"variant":"inventada"}'));
  perform pg_temp.cas(G5,'Permís per a un exercici que no existeix','c1','Rebutjat: EXERCICI',$q$insert into public.prep_checks(swimmer_key,ex,kind,v,ok,variant,valid_until) values('ana','inventat','permis',1,true,'fitxa',current_date+9)$q$);
  perform pg_temp.cas(G5,'Permís per a una variant que no existeix','c1','Rebutjat: VARIANT',pg_temp.per('p-crunch','inventada',true,9));
  perform pg_temp.cas(G5,'Atura un exercici mal escrit','c1','Rebutjat: EXERCICI',$q$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','p-salto',true)$q$);
  perform pg_temp.cas(G5,'Fer sol un exercici que sempre és amb l''entrenador','c1','Rebutjat: SUPERVISIO',pg_temp.pre('ana',pg_temp.ex('p-rem')||'{"mode":"sol"}'));
  perform pg_temp.cas(G5,'Fer amb un adult un exercici que és amb l''entrenador','c1','Rebutjat: SUPERVISIO',pg_temp.pre('ana',pg_temp.ex('p-rem')||'{"mode":"adult"}'));
  perform pg_temp.cas(G5,'Donar permís per fer sol un exercici que és amb l''entrenador','c1','Rebutjat: SUPERVISIO',pg_temp.per('p-rem','fitxa',true,9));
  perform pg_temp.cas(G5,'Un objectiu que la variant no admet','c1','Rebutjat: OBJECTIU',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-genolls')||'{"variant":"alt","obj":"flex"}','{dosi,u}','"s"')));
  perform pg_temp.cas(G5,'Un objectiu inventat','c1','Rebutjat: OBJECTIU',pg_temp.pre('ana',pg_temp.ex('p-esquat')||'{"obj":"velocitat-total"}'));
  perform pg_temp.cas(G5,'Força màxima perquè la faci sol, amb el permís donat','c1','Rebutjat: SUPERVISIO',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-esquat')||'{"obj":"fm","mode":"sol"}','{dosi,rel}','"elevada"')));
  perform pg_temp.cas(G5,'Un mode inventat','c1','Rebutjat: MODE',pg_temp.pre('ana',pg_temp.ex('p-crunch')||'{"mode":"lliure"}'));
  perform pg_temp.cas(G5,'L''app envia un nom i unes consignes falses','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('p-planxa')||'{"nom":"Fals","com":["Fals"],"no":"Fals","mode":"sol"}'));
  perform pg_temp.cas(G5,'El nedador llegeix els textos del servidor, no els falsos','a1','Nom p-planxa: Un, Dos, Tres',$q$select (x->>'nom')||': '||(select string_agg(y,', ') from jsonb_array_elements_text(x->'com') y) from jsonb_array_elements(public.my_prep()) x where x->>'ex'='p-planxa'$q$);
  perform pg_temp.cas(G5,'Signa una prescripció amb el nom d''un altre entrenador','c1','Rebutjat: sense permís',format('insert into public.prep_prescriptions(swimmer_key,items,review_on,created_by) values(''ana'',jsonb_build_array(%L::jsonb),current_date+30,''00000000-0000-0000-0000-0000000000c2'')',pg_temp.ex('p-planxa')));
  perform pg_temp.cas(G5,'Posa una data falsa a un permís','c1','Rebutjat: sense permís',$q$insert into public.prep_checks(swimmer_key,ex,kind,v,ok,variant,valid_until,created_at) values('ana','p-crunch','permis',1,true,'fitxa',current_date+9,now()-interval '1 year')$q$);

  perform pg_temp.cas(G6,'Prescriu una fitxa sense signar','c1','Rebutjat: VALIDACIO',pg_temp.pre('ana',pg_temp.ex('p-sense-signar')));
  perform pg_temp.cas(G6,'Prescriu una fitxa candidata','c1','Rebutjat: NO_ES_AL_CATALEG, VALIDACIO',pg_temp.pre('ana',pg_temp.ex('p-candidata')));
  perform pg_temp.cas(G6,'Signa una fitxa candidata','c1','Rebutjat: NO_ES_AL_CATALEG',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-candidata',1,'textos',current_date,true)$q$);
  perform pg_temp.cas(G6,'Dona permís per al crunch','c1','Acceptat',pg_temp.per('p-crunch','fitxa',true,60));
  k:=pg_temp.ex('p-crunch')||'{"mode":"sol"}';
  perform pg_temp.cas(G6,'El prescriu per fer-lo sola','c1','Acceptat',pg_temp.pre('ana',k));
  perform pg_temp.cas(G6,'Abans del canvi','a1','El veu, mode sol',pg_temp.te('p-crunch'));
  perform pg_temp.cas(G6,'Torna a carregar la mateixa fitxa: cap versió nova','c1','0',$q$select pg_temp.carrega(pg_temp.fit('p-crunch',jsonb_build_object('fitxa',pg_temp.va())))::text$q$);
  perform pg_temp.cas(G6,'Canvien les consignes del crunch: versió 2','c1','1',$q$select pg_temp.carrega(pg_temp.fit('p-crunch',jsonb_build_object('fitxa',pg_temp.va()),'[]','cataleg','b'))::text$q$);
  perform pg_temp.cas(G6,'La prescripció feta amb la versió 1','a1','En pausa, sense consignes ni quantitat',pg_temp.te('p-crunch'));
  perform pg_temp.cas(G6,'Prescriu amb la versió 1, que l''app tenia guardada','c1','Rebutjat: VALIDACIO, VERSIO, PERMIS',pg_temp.pre('ana',k));
  perform pg_temp.cas(G6,'Signa la versió 1 quan la vigent és la 2','c1','Rebutjat: VERSIO',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-crunch',1,'textos',current_date,true)$q$);
  perform pg_temp.cas(G6,'Signa els textos de la versió 2','c1','Acceptat',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-crunch',2,'textos',current_date,true)$q$);
  perform pg_temp.cas(G6,'Prescriu la versió 2 amb el permís de la versió 1','c1','Rebutjat: PERMIS',pg_temp.pre('ana',k||'{"v":2}'));
  perform pg_temp.cas(G6,'Dona un permís nou i prescriu la versió 2','c1','Acceptat',replace(pg_temp.per('p-crunch','fitxa',true,60),'permis'',1','permis'',2'));
  perform pg_temp.cas(G6,'La nova prescripció','c1','Acceptat',pg_temp.pre('ana',k||'{"v":2}'));
  perform pg_temp.cas(G6,'Retira la validació del crunch','c1','Acceptat',$q$insert into public.prep_signs(ex,v,part,nereu_on,ok) values('p-crunch',2,'animacio',current_date,false)$q$);
  perform pg_temp.cas(G6,'Pot fer el crunch l''Ana?','a1','false ["VALIDACIO"]',$q$select (x->>'pot')||' '||(x->>'motius') from public.my_prep_can('p-crunch','fitxa') x$q$);

  k:=pg_temp.ex('p-control');
  perform pg_temp.cas(G7,'Falta un prerequisit obligatori','c1','Rebutjat: PREREQUISIT',pg_temp.pre('ana',k));
  perform pg_temp.cas(G7,'Marca com a fet un prerequisit que no és a la fitxa','c1','Rebutjat: PREREQUISIT',$q$insert into public.prep_checks(swimmer_key,ex,kind,ref,v,ok) values('ana','p-control','prerequisit','una altra cosa',1,true)$q$);
  perform pg_temp.cas(G7,'Marca el prerequisit de debò','c1','Acceptat',$q$insert into public.prep_checks(swimmer_key,ex,kind,ref,v,ok) values('ana','p-control','prerequisit','planxa ben feta',1,true)$q$);
  perform pg_temp.cas(G7,'Ara el pot prescriure, encara que falti el recomanat','c1','Acceptat',pg_temp.pre('ana',k));
  perform pg_temp.cas(G7,'Desmarca el prerequisit','c1','Acceptat',$q$insert into public.prep_checks(swimmer_key,ex,kind,ref,v,ok) values('ana','p-control','prerequisit','planxa ben feta',1,false)$q$);
  perform pg_temp.cas(G7,'La prescripció que ja tenia','a1','En pausa, sense consignes ni quantitat',pg_temp.te('p-control'));
  perform pg_temp.cas(G7,'La fitxa demana una pausa i la dosi no la porta','c1','Rebutjat: DOSI',pg_temp.pre('ana',pg_temp.ex('p-pausa')));
  perform pg_temp.cas(G7,'Una quantitat negativa','c1','Rebutjat: DOSI',pg_temp.pre('ana',pg_temp.ex('p-planxa',-8)));
  perform pg_temp.cas(G7,'Una quantitat escrita amb lletres','c1','Rebutjat: DOSI',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-planxa'),'{dosi,q}','"moltes"')));
  perform pg_temp.cas(G7,'Un interval del revés','c1','Rebutjat: DOSI',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-planxa'),'{dosi,q}','[12,8]')));
  perform pg_temp.cas(G7,'Dues sèries sense descans','c1','Rebutjat: DESCANS',pg_temp.pre('ana',pg_temp.ex('p-planxa')#-'{dosi,des}'));
  perform pg_temp.cas(G7,'Acabar en la fallada','c1','Rebutjat: FI',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-planxa'),'{dosi,fi}','"fallada"')));
  perform pg_temp.cas(G7,'Força màxima, resistència elevada i sis en reserva: el servidor no ho bloqueja','c1','Acceptat',pg_temp.pre('ana',jsonb_set(pg_temp.ex('p-esquat',4)||'{"obj":"fm"}','{dosi}',(pg_temp.ex('p-esquat',4)->'dosi')||'{"rel":"elevada","rir":6}')));
  perform pg_temp.cas(G7,'L''Ana mira una fitxa que ningú li ha prescrit','a1','false ["PERMIS", "PRESCRIPCIO"]',$q$select (x->>'pot')||' '||(x->>'motius') from public.my_prep_can('p-genolls','alt') x$q$);
end $$;
select json_build_object('g',g,'n',cas,'e',qui,'w',esperat,'r',obtingut,'ok',esperat=obtingut) from reg order by n;
do $$ begin assert not exists(select 1 from reg where esperat<>obtingut),(select string_agg(cas||': esperat '||esperat||', obtingut '||obtingut,E'\n') from reg where esperat<>obtingut); end $$;
rollback;
select 'registre de preparació física OK';
