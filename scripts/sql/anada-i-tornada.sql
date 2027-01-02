-- Sobre una còpia de producció amb concurrencia.sql aplicada: es treballa, es torna enrere, una app antiga hi escriu i es torna a aplicar. No s'ha de perdre res.
insert into public.invites(code,role,name,swimmer_id) values('T1','entrenador','Coordinadora',null),('T2','nedador','Previ','previ');
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000e1','{"code":"T1"}'),('00000000-0000-0000-0000-0000000000e2','{"code":"T2"}');
insert into public.coach_access(user_id,tot) values('00000000-0000-0000-0000-0000000000e1',true) on conflict(user_id) do update set tot=true;
create table public._t as select id,steps->0->>'id' p0,steps->1->>'id' p1 from public.swimmer_goals where title='Previ';grant select on public._t to authenticated;
-- 1. Amb la migració activa: es canvia la resposta i es confirma el primer pas.
set role authenticated;select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000e2"}',false);select public.goal_percep(id,p0,'mig',1) from public._t;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000e1"}',false);select public.goal_confirma(id,p0,true,1) from public._t;reset role;
create table public._h as select * from public.swimmer_goal_log;
-- 2. Tornar enrere demana dir-ho expressament.
\set ON_ERROR_STOP 0
\ir ../../nedadors/concurrencia.down.sql
rollback;
\set ON_ERROR_STOP 1
do $$ begin assert to_regprocedure('public.goal_confirma(bigint,text,boolean,integer)') is not null,'s''ha desfet sense voler'; end $$;
set cne.reobre_escriptures='si';
\ir ../../nedadors/concurrencia.down.sql
do $$ begin assert (select steps->0->>'n'='mig' and steps->0->>'e'='true' and steps->1->>'e'='true' from public.swimmer_goals where title='Previ'),'els canvis fets mentrestant es perden';
 assert (select count(*) from public._h)>=2 and not exists (select * from public._h except select * from public.swimmer_goal_log),'l''històric es perd';
 assert not has_table_privilege('authenticated','public.swimmer_goal_log','select'); end $$;
-- 3. Una app antiga hi torna a escriure com feia abans, i trepitja la resposta. Queda escrit què hi havia, i de quin pas.
set role authenticated;update public.swimmer_goals set steps='[{"t":"Un","e":true},{"t":"Dos","e":true}]' where title='Previ';reset role;
do $$ begin assert (select abans='mig' and ara is null and canal='entrenador' and pas_id=(select p0 from public._t) from public.swimmer_goal_log where que='percepcio' order by id desc limit 1),'no consta el que s''ha trepitjat'; end $$;
-- La resposta i l'identificador es recuperen de l'històric.
update public.swimmer_goals g set steps=jsonb_set(steps,'{0}',steps->0||(select jsonb_build_object('n',abans,'id',pas_id) from public.swimmer_goal_log where que='percepcio' order by id desc limit 1)) where title='Previ';
-- 4. Es torna a aplicar: l'identificador que hi ha no canvia, l'històric continua i les revisions pugen.
\ir ../../nedadors/concurrencia.sql
do $$ begin assert (select steps->0->>'id'=(select p0 from public._t) and steps->1->>'id' ~ '^[0-9a-f]{12}$' and steps->0->>'n'='mig' and (steps->0->>'er')::int>=1 from public.swimmer_goals where title='Previ'),'ha canviat un identificador que ja existia';
 assert not exists (select * from public._h except select * from public.swimmer_goal_log); end $$;
create table public._i as select id,jsonb_path_query_array(steps,'$[*].id') ids from public.swimmer_goals;
\ir ../../nedadors/concurrencia.down.sql
\ir ../../nedadors/concurrencia.sql
do $$ begin assert not exists (select * from public._i except select id,jsonb_path_query_array(steps,'$[*].id') from public.swimmer_goals),'regenera identificadors'; end $$;
-- Aplicar-la dues vegades seguides no fa res.
\set ON_ERROR_STOP 0
\ir ../../nedadors/concurrencia.sql
\set ON_ERROR_STOP 1
rollback;
select 'anada i tornada sense perdre res OK';
-- 5. Dades malformades: s'atura abans de tocar res.
set cne.reobre_escriptures='si';
\ir ../../nedadors/concurrencia.down.sql
update public.swimmer_goals set steps='[{"t":"Un","n":"estrany"}]' where title='Previ';
\set ON_ERROR_STOP 0
\ir ../../nedadors/concurrencia.sql
\set ON_ERROR_STOP 1
rollback;
do $$ begin assert to_regprocedure('public.goal_guarda()') is null and (select steps->0->>'n'='estrany' from public.swimmer_goals where title='Previ'),'s''havia d''aturar'; end $$;
