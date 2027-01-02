\set ON_ERROR_STOP 1
begin;
insert into public.invites(code,role,name,swimmer_id) values
 ('CI1','entrenador','Entrenador Prova',null),('CI2','nedador','Nedador Prova','prova-a'),('CI3','nedador','Nedador Prova B','prova-b'),('CI4','entrenador','Entrenador de grup',null);
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000e1','{"code":"CI1"}'),('00000000-0000-0000-0000-0000000000e2','{"code":"CI2"}'),
 ('00000000-0000-0000-0000-0000000000e3','{"code":"CI3"}'),('00000000-0000-0000-0000-0000000000e4','{"code":"CI4"}');
insert into public.coach_access(user_id,tot) values('00000000-0000-0000-0000-0000000000e1',true);
insert into public.assist_groups(id,name,members) values('ci-grup','Grup prova','[{"k":"prova-a","n":"Nedador Prova"}]');
insert into public.coach_access(user_id,grups) values('00000000-0000-0000-0000-0000000000e4',array['ci-grup']);
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text, codi text default '') returns void language plpgsql as $$ begin begin execute q; exception when others then if sqlerrm like '%'||codi||'%' then return; end if; raise exception 'ERROR INESPERAT: %',sqlerrm; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
create function pg_temp.fila(k text, estat text, v int, mes jsonb default '{}') returns jsonb language sql as $$
 select jsonb_build_object('swimmer_key',k,'ev','prova','title','Prova inventada','date','2027-02-01','end_date','2027-02-01','city','','estat',estat,'hora','','notes','','versio',v)||mes $$;
set local role authenticated;select pg_temp.com('e1');
-- Informació i convocatòria, juntes
select public.competicio_publica('prova','{"lloc":"Piscina inventada"}',0,jsonb_build_array(pg_temp.fila('prova-a','confirmada',0,'{"relleus":[{"n":3,"name":"4x50","e":"A","p":1,"ok":true}]}'),pg_temp.fila('prova-b','prevista',0)));
select pg_temp.com('e2');
do $$ begin
 assert (select info->>'lloc' from public.comp_info)='Piscina inventada','la família convocada no veu la informació';
 assert (select count(*) from public.comp_convocatories)=1,'veu files d''altres';
 assert (select relleus->0->>'e' from public.comp_convocatories)='A'; end $$;
select pg_temp.falla('update public.comp_info set info=''{}''','permission');
select pg_temp.falla($$select public.competicio_publica('prova','{}',1,'[]')$$,'NOMES_ENTRENADORS');
-- Una versió antiga de l'app, que no envia els relleus, no els esborra
select pg_temp.com('e1');
select public.convocatories_publica(jsonb_build_array(pg_temp.fila('prova-a','confirmada',1,'{"hora":"8:15"}')));
do $$ begin assert (select relleus->0->>'e' from public.comp_convocatories where swimmer_key='prova-a')='A','ha perdut el relleu'; assert (select hora from public.comp_convocatories where swimmer_key='prova-a')='8:15'; end $$;
-- Tot o res: si la informació és vella, les files tampoc no canvien
select pg_temp.falla($$select public.competicio_publica('prova','{"lloc":"X"}',0,jsonb_build_array(pg_temp.fila('prova-a','prevista',2)))$$,'CONFLICTE');
do $$ begin assert (select estat from public.comp_convocatories where swimmer_key='prova-a')='confirmada'; end $$;
select pg_temp.falla($$select public.competicio_publica('altra',null,0,jsonb_build_array(pg_temp.fila('prova-a','prevista',2)))$$,'INVALIDES');
-- L'entrenador d'un grup: no toca la informació comuna si hi ha convocats d'altres grups, però sí els seus nedadors
select pg_temp.com('e4');
do $$ begin assert (select count(*) from public.comp_convocatories)=1; end $$;
select pg_temp.falla($$select public.competicio_publica('prova','{"lloc":"X"}',1,'[]')$$,'NOMES_COORDINADOR');
select public.competicio_publica('prova',null,1,jsonb_build_array(pg_temp.fila('prova-a','confirmada',2,'{"relleu":"no","relleus":[]}')));
-- Descartar treu dels relleus i tanca la informació a la família
select pg_temp.com('e1');
select public.competicio_publica('prova','{"lloc":"Nova"}',1,jsonb_build_array(pg_temp.fila('prova-b','descartada',1,'{"relleus":[{"n":3}]}')));
do $$ begin assert (select relleus from public.comp_convocatories where swimmer_key='prova-b')='[]'; assert (select versio from public.comp_info)=2; end $$;
select pg_temp.com('e3');
do $$ begin assert (select count(*) from public.comp_info)=0,'un descartat encara veu la informació'; end $$;
reset role;set local role anon;
select pg_temp.falla('select * from public.comp_info','permission');select pg_temp.falla($$select public.competicio_publica('x','{}',0,'[]')$$,'permission');
rollback;
select 'Competicions SQL OK';
