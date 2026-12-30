-- Proves de permisos de reflexions.sql (Postgres local amb la simulació de Supabase; mai al projecte real). Dades inventades.
-- Cobreix les proves que demana el dictamen de Nereu: grups diferents, canvi de grup, comptes de famílies diferents, supressió, text no permès i conservació.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
create function pg_temp.n() returns bigint language sql as $$ select count(*) from public.comp_reflections $$;
insert into public.invites(code,role,name,swimmer_id) values('RC','entrenador','Coordinadora',null),('R1','entrenador','Entrenador del grup 1',null),('R2','entrenador','Entrenador del grup 2',null),
 ('RA','nedador','Ana','ana'),('RB','nedador','Biel','biel'),('RG','nedador','Germana de Biel','gala');
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"RC"}'),('00000000-0000-0000-0000-0000000000d1','{"code":"R1"}'),('00000000-0000-0000-0000-0000000000d2','{"code":"R2"}'),
 ('00000000-0000-0000-0000-0000000000a1','{"code":"RA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"RB"}'),('00000000-0000-0000-0000-0000000000b2','{"code":"RG"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000c1',true,'{}'),('00000000-0000-0000-0000-0000000000d1',false,'{g1}'),('00000000-0000-0000-0000-0000000000d2',false,'{g2}')
 on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"},{"k":"gala","n":"Gala"}]');

-- Pilot: per defecte ningú no la té. Sense activar, el servidor no n'accepta cap.
set local role authenticated;
select pg_temp.com('a1');
do $$ begin assert not public.my_reflexio_activa() and public.my_profile()->>'vista' is null; end $$;
select pg_temp.falla($$insert into public.comp_reflections(comp_key,fet) values('c0','si')$$);
select pg_temp.com('d2');select pg_temp.falla($$insert into public.swimmer_settings(swimmer_key,reflexio) values('ana',true)$$);  -- un entrenador que no la porta, no
select pg_temp.com('c1');insert into public.swimmer_settings(swimmer_key,reflexio) values('ana',true),('biel',true),('gala',true);

-- Nedadors: cadascú envia la seva. Només opcions, o opcions i text.
select pg_temp.com('a1');do $$ begin assert public.my_profile()#>>'{vista,reflexio}'='true'; end $$;
insert into public.comp_reflections(comp_key,comp_title,comp_date,fet,millora,accio,t1,t2,t3) values('c1','Trofeu Inventat','2026-12-19','part','{viratges}','{viratges}','La sortida, sí','Els viratges','Viratges a cada sèrie');
select pg_temp.falla($$insert into public.comp_reflections(comp_key,fet) values('c1','si')$$);                      -- una per competició
select pg_temp.falla($$insert into public.comp_reflections(comp_key,millora) values('c2','{inventat}')$$);           -- només les opcions previstes
select pg_temp.falla($$insert into public.comp_reflections(comp_key,t1) values('c3',repeat('x',281))$$);            -- breu
select pg_temp.falla($$insert into public.comp_reflections(user_id,comp_key) values('00000000-0000-0000-0000-0000000000b1','c4')$$);  -- en nom d'un altre
select pg_temp.com('b1');insert into public.comp_reflections(comp_key,fet,t1) values('c1','si','Molt bé');
select pg_temp.com('b2');insert into public.comp_reflections(comp_key,fet,millora) values('c1','no','{sortida}');

-- Comptes de famílies diferents (també germans): cap veu la de l'altre, ni la pot esborrar ni canviar.
select pg_temp.com('a1');
do $$ declare r bigint; begin assert pg_temp.n()=1,'Ana només veu la seva';
 delete from public.comp_reflections where comp_key='c1' and user_id<>auth.uid(); get diagnostics r = row_count; assert r=0; end $$;
select pg_temp.falla($$update public.comp_reflections set t1='canviat'$$);
select pg_temp.com('b1');do $$ begin assert pg_temp.n()=1 and (select t1 from public.comp_reflections)='Molt bé','Biel no veu la de la germana'; end $$;

-- Entrenadors: només els nedadors que porten. La coordinadora, totes (com «Com estàs»).
select pg_temp.com('d1');do $$ begin assert pg_temp.n()=1 and (select t3 from public.comp_reflections)='Viratges a cada sèrie','grup 1: només Ana'; end $$;
select pg_temp.falla($$insert into public.comp_reflections(comp_key) values('c9')$$);   -- un entrenador no n'escriu
select pg_temp.falla($$update public.comp_reflections set t1='x'$$);
do $$ declare r bigint; begin delete from public.comp_reflections; get diagnostics r = row_count; assert r=0,'l''entrenador no n''esborra'; end $$;
select pg_temp.com('d2');do $$ begin assert pg_temp.n()=2,'grup 2: Biel i Gala'; end $$;
select pg_temp.com('c1');do $$ begin assert pg_temp.n()=3; end $$;

-- Canvi de grup: Ana passa al grup 2. L'entrenador del grup 1 ja no la veu; el del 2, sí.
reset role;update public.assist_groups set members=case id when 'g1' then '[]'::jsonb else members||'[{"k":"ana","n":"Ana"}]' end;set local role authenticated;
select pg_temp.com('d1');do $$ begin assert pg_temp.n()=0,'perd l''accés en canviar de grup'; end $$;
select pg_temp.com('d2');do $$ begin assert pg_temp.n()=3; end $$;
-- Si surt de tots els grups, només la coordinadora.
reset role;update public.assist_groups set members='[]';set local role authenticated;
select pg_temp.com('d2');do $$ begin assert pg_temp.n()=0; end $$;

-- L'entrenador diu que no hi escrigui text: el servidor tampoc no l'accepta, però sí les opcions.
select pg_temp.com('c1');update public.swimmer_settings set reflexio_text=false where swimmer_key='ana';
select pg_temp.com('a1');
select pg_temp.falla($$insert into public.comp_reflections(comp_key,t2) values('c5','Text')$$);
insert into public.comp_reflections(comp_key,fet,accio) values('c5','si','{ritme}');
do $$ begin assert public.my_profile()#>>'{vista,text}'='false'; end $$;
-- Si l'entrenador l'apaga, ja no en pot enviar més (les que ha enviat es mantenen fins que les esborri).
select pg_temp.com('c1');update public.swimmer_settings set reflexio=false where swimmer_key='ana';
select pg_temp.com('a1');select pg_temp.falla($$insert into public.comp_reflections(comp_key) values('c7')$$);
select pg_temp.com('c1');update public.swimmer_settings set reflexio=true where swimmer_key='ana';select pg_temp.com('a1');
-- La nedadora esborra la seva.
delete from public.comp_reflections where comp_key='c5';do $$ begin assert pg_temp.n()=1; end $$;

-- Conservació: un enviament nou esborra les de més de 12 mesos.
reset role;insert into public.comp_reflections(user_id,comp_key,created_at) values('00000000-0000-0000-0000-0000000000b1','vella',now()-interval '13 months');
set local role authenticated;select pg_temp.com('a1');insert into public.comp_reflections(comp_key) values('c6');
reset role;do $$ begin assert not exists(select 1 from public.comp_reflections where comp_key='vella'),'la de fa 13 mesos s''ha esborrat'; assert (select count(*) from public.comp_reflections)=4; end $$;

-- Anònim: res.
set local role anon;select set_config('request.jwt.claims','',false);
select pg_temp.falla('select * from public.comp_reflections');select pg_temp.falla($$insert into public.comp_reflections(comp_key) values('x')$$);select pg_temp.falla('select public.my_reflexio_text()');
reset role;
do $$ begin
  assert not exists(select 1 from information_schema.role_table_grants where table_schema='public' and grantee='anon'),'anon té permisos';
  assert (select relrowsecurity from pg_class where relname='comp_reflections'),'sense RLS';
  assert not has_function_privilege('authenticated','public.comp_reflections_neteja()','execute');
end $$;
-- En esborrar el compte, s'esborren les seves reflexions i prou.
delete from auth.users where id='00000000-0000-0000-0000-0000000000a1';
do $$ begin assert (select count(*) from public.comp_reflections)=2 and not exists(select 1 from public.comp_reflections where user_id='00000000-0000-0000-0000-0000000000a1'),'esborrat complet i només el seu'; end $$;
rollback;
\echo SQL OK
