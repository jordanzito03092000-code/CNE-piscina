\set ON_ERROR_STOP 1
begin;
insert into public.invites(code,role,name,swimmer_id) values
 ('CV1','entrenador','Entrenador Prova',null),('CV2','nedador','Nedador Prova','prova-a'),('CV3','nedador','Nedador Prova B','prova-b'),('CV4','entrenador','Entrenador de grup',null);
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000e1','{"code":"CV1"}'),
 ('00000000-0000-0000-0000-0000000000e2','{"code":"CV2"}'),
 ('00000000-0000-0000-0000-0000000000e3','{"code":"CV3"}'),('00000000-0000-0000-0000-0000000000e4','{"code":"CV4"}');
insert into public.coach_access(user_id,tot) values('00000000-0000-0000-0000-0000000000e1',true);
insert into public.assist_groups(id,name,members) values('cv-grup','Grup prova','[{"k":"prova-a","n":"Nedador Prova"}]');
insert into public.coach_access(user_id,grups) values('00000000-0000-0000-0000-0000000000e4',array['cv-grup']);
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
set local role authenticated;select pg_temp.com('e1');
select public.convocatories_publica('[{"swimmer_key":"prova-a","ev":"prova","title":"Prova inventada","date":"2027-02-01","end_date":"2027-02-01","city":"","estat":"prevista","hora":"","notes":"","versio":0}]');
select pg_temp.falla($$select public.convocatories_publica('[{"swimmer_key":"prova-a","ev":"prova","title":"Prova inventada","date":"2027-02-01","end_date":"2027-02-01","city":"","estat":"confirmada","hora":"","notes":"","versio":0}]')$$);
select pg_temp.com('e2');
do $$ begin assert (select count(*) from public.comp_convocatories)=1; assert (select estat from public.comp_convocatories)='prevista'; end $$;
select pg_temp.falla('update public.comp_convocatories set estat=''confirmada''');
select pg_temp.falla('select public.convocatories_publica(''[]'')');
select pg_temp.com('e3');
do $$ begin assert (select count(*) from public.comp_convocatories)=0; end $$;
select pg_temp.com('e4');
do $$ begin assert (select count(*) from public.comp_convocatories)=1; end $$;
select pg_temp.falla($$select public.convocatories_publica('[{"swimmer_key":"prova-b","ev":"prova","title":"Prova inventada","date":"2027-02-01","end_date":"2027-02-01","city":"","estat":"confirmada","hora":"","notes":"","versio":0}]')$$);
select public.convocatories_publica('[{"swimmer_key":"prova-a","ev":"prova","title":"Prova inventada","date":"2027-02-01","end_date":"2027-02-01","city":"","estat":"descartada","hora":"","notes":"","versio":1}]');
select pg_temp.com('e2');
do $$ begin assert (select estat from public.comp_convocatories)='descartada'; end $$;
reset role;set local role anon;select pg_temp.falla('select * from public.comp_convocatories');
rollback;
select 'Convocatòries SQL OK';
