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
create function pg_temp.ex(e text,q int default 8) returns jsonb language sql as $$ select jsonb_build_object('ex',e,'h',jsonb_build_object('dosi','abc1'),'nom','Nom '||e,'com',jsonb_build_array('Un','Dos'),'no','Error','mode','entrenador','permis',false,'variant','fitxa','obj','fg','dosi',jsonb_build_object('ser',2,'q',q,'u','rep','per','total','des',60,'resist','goma suau','fi','tecnica')) $$;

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
create function pg_temp.per(ex text,va text,ok boolean,d int) returns text language sql as $$ select format('insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant,valid_until) values(''ana'',%L,''permis'',''abc1'',%L,%L,current_date+%s)',ex,ok,va,d) $$;
create function pg_temp.te(e text) returns text language sql as $$ select format('select coalesce((select ''El veu, mode ''||(x->>''mode'') from jsonb_array_elements(public.my_prep()) x where x->>''ex''=%L limit 1),''No el veu'')',e) $$;
set local role authenticated;
do $$ declare s jsonb:=pg_temp.ex('flexio-inclinada')||'{"mode":"sol","permis":true,"variant":"alt"}'; G1 text:='Permís per exercici i variant';G2 text:='Caducades, retirades i incompletes';G3 text:='Aturar un exercici';G4 text:='Qui pot llegir i escriure'; begin
  perform pg_temp.cas(G1,'Fer-lo sol sense cap permís','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s));
  perform pg_temp.cas(G1,'Dona permís per al suport alt','c1','Acceptat',pg_temp.per('flexio-inclinada','alt',true,60));
  perform pg_temp.cas(G1,'Prescriu el suport alt, per fer-lo sola','c1','Acceptat',pg_temp.pre('ana',s));
  perform pg_temp.cas(G1,'Què hi veu l''Ana','a1','El veu, mode sol',pg_temp.te('flexio-inclinada'));
  perform pg_temp.cas(G1,'Amb aquell permís, prescriu el suport baix per fer-lo sola','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s||'{"variant":"baix"}'));
  perform pg_temp.cas(G1,'Amb aquell permís, prescriu un altre exercici per fer-lo sola','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s||'{"ex":"flexio-genolls"}'));
  perform pg_temp.cas(G1,'El mateix permís, per a un altre nedador','c1','Rebutjat: PERMIS',pg_temp.pre('biel',s));
  perform pg_temp.cas(G1,'No diu si cal permís','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s-'permis'));
  perform pg_temp.cas(G1,'Dona un permís sense data de final','c1','Rebutjat: falta una dada obligatòria',$q$insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant) values('ana','flexio-inclinada','permis','abc1',true,'alt')$q$);
  perform pg_temp.cas(G2,'Retira el permís del suport alt','c1','Acceptat',$q$insert into public.prep_checks(swimmer_key,ex,kind,h,ok,variant) values('ana','flexio-inclinada','permis','abc1',false,'alt')$q$);
  perform pg_temp.cas(G2,'La prescripció ja feta, un cop retirat el permís','a1','El veu, mode entrenador',pg_temp.te('flexio-inclinada'));
  perform pg_temp.cas(G2,'Dona un permís que caduca avui','c1','Acceptat',pg_temp.per('flexio-inclinada','alt',true,0));
  perform pg_temp.cas(G2,'Prescriu per fer-lo sola amb el permís caducat','c1','Rebutjat: PERMIS',pg_temp.pre('ana',s));
  perform pg_temp.cas(G2,'Prescriu el crunch, amb revisió demà','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('crunch'),1));
  perform pg_temp.cas(G2,'Prescripció vigent','a1','El veu, mode entrenador',pg_temp.te('crunch'));
  perform pg_temp.cas(G2,'Tanca la prescripció','c1','Acceptat',$q$insert into public.prep_ends(prescription_id) select max(id) from public.prep_prescriptions$q$);
  perform pg_temp.cas(G2,'Prescripció tancada','a1','No el veu',pg_temp.te('crunch'));
  perform pg_temp.cas(G2,'Una prescripció que havia de revisar-se avui','c1','Acceptat',$q$insert into public.prep_prescriptions(swimmer_key,items,starts_on,review_on) values('ana',jsonb_build_array(pg_temp.ex('planxa-pes')),current_date-10,current_date)$q$);
  perform pg_temp.cas(G2,'Prescripció caducada','a1','No el veu',pg_temp.te('planxa-pes'));
  perform pg_temp.cas(G2,'Prescripció sense dosi','c1','Rebutjat: DOSI',pg_temp.pre('ana',pg_temp.ex('crunch')-'dosi'));
  perform pg_temp.cas(G2,'Prescripció sense variant','c1','Rebutjat: OBJECTIU',pg_temp.pre('ana',pg_temp.ex('crunch')-'variant'));
  perform pg_temp.cas(G2,'Força màxima amb resistència lleugera','c1','Rebutjat: INTENSITAT',pg_temp.pre('ana',jsonb_set(pg_temp.ex('esquat')||'{"obj":"fm"}','{dosi,rel}','"lleugera"')));
  perform pg_temp.cas(G2,'Qualsevol objectiu amb zero repeticions en reserva','c1','Rebutjat: RESERVA',pg_temp.pre('ana',jsonb_set(pg_temp.ex('esquat'),'{dosi,rir}','0')));
  perform pg_temp.cas(G2,'Sense dir cap repetició en reserva','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('esquat')));
  perform pg_temp.cas(G3,'Prescriu el salt vertical amb l''entrenador al costat','c1','Acceptat',pg_temp.pre('ana',pg_temp.ex('salt-vertical')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G3,'L''Ana el té','a1','El veu, mode entrenador',pg_temp.te('salt-vertical'));
  perform pg_temp.cas(G3,'Atura el salt vertical','c1','Acceptat',$q$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','salt-vertical',true)$q$);
  perform pg_temp.cas(G3,'La prescripció ja feta, un cop aturat','a1','No el veu',pg_temp.te('salt-vertical'));
  perform pg_temp.cas(G3,'El torna a posar en la variant d''aprenentatge','c1','Rebutjat: RESTRICCIO',pg_temp.pre('ana',pg_temp.ex('salt-vertical')||'{"variant":"aprenentatge"}'));
  perform pg_temp.cas(G3,'El posa al mig d''una llista amb altres exercicis','c1','Rebutjat: RESTRICCIO',format('insert into public.prep_prescriptions(swimmer_key,items,review_on) values(''ana'',jsonb_build_array(%L::jsonb,%L::jsonb),current_date+30)',pg_temp.ex('esquat'),pg_temp.ex('salt-vertical')));
  perform pg_temp.cas(G3,'Un altre nedador sí que el pot tenir','c1','Acceptat',pg_temp.pre('biel',pg_temp.ex('salt-vertical')||'{"variant":"explosiu"}'));
  perform pg_temp.cas(G4,'L''Ana llegeix prescripcions directament de la taula','a1','0',$q$select count(*)::text from public.prep_prescriptions$q$);
  perform pg_temp.cas(G4,'L''Ana es dona un permís','a1','Rebutjat: sense permís',pg_temp.per('esquat','fitxa',true,30));
  perform pg_temp.cas(G4,'L''Ana s''escriu una prescripció','a1','Rebutjat: sense permís',pg_temp.pre('ana',pg_temp.ex('esquat')));
  perform pg_temp.cas(G4,'L''Ana treu l''aturada del salt','a1','Rebutjat: sense permís',$q$insert into public.prep_restrictions(swimmer_key,ex,active) values('ana','salt-vertical',false)$q$);
  perform pg_temp.cas(G4,'En Biel mira si té l''esquat que té l''Ana','b1','No el veu',pg_temp.te('esquat'));
  perform pg_temp.cas(G4,'Un compte sense fitxa demana la seva preparació','e1','[]',$q$select public.my_prep()::text$q$);
  perform pg_temp.cas(G4,'L''entrenador del grup 2 mira les prescripcions de l''Ana, del grup 1','c2','0',$q$select count(*)::text from public.prep_prescriptions where swimmer_key='ana'$q$);
  perform pg_temp.cas(G4,'L''entrenador del grup 2 prescriu a l''Ana','c2','Rebutjat: sense permís',pg_temp.pre('ana',pg_temp.ex('esquat')));
  perform pg_temp.cas(G4,'La coordinadora reescriu una prescripció ja feta','c1','Rebutjat: sense permís',$q$update public.prep_prescriptions set items='[]'$q$);
  perform pg_temp.cas(G4,'La coordinadora esborra una prescripció','c1','Rebutjat: sense permís',$q$delete from public.prep_prescriptions$q$);
end $$;
select json_build_object('g',g,'n',cas,'e',qui,'w',esperat,'r',obtingut,'ok',esperat=obtingut) from reg order by n;
do $$ begin assert not exists(select 1 from reg where esperat<>obtingut),(select string_agg(cas||': esperat '||esperat||', obtingut '||obtingut,E'\n') from reg where esperat<>obtingut); end $$;
rollback;
select 'registre de preparació física OK';
