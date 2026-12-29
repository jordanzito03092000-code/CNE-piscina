-- Proves de permisos de desenvolupament.sql (Postgres local amb la simulació de Supabase; mai al projecte real). Dades inventades.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.com(u text) returns void language sql as $$ select set_config('request.jwt.claims',json_build_object('sub','00000000-0000-0000-0000-0000000000'||u)::text,false) $$;
create function pg_temp.falla(q text) returns void language plpgsql as $$ begin begin execute q; exception when others then return; end; raise exception 'HAVIA DE FALLAR: %',q; end $$;
insert into public.invites(code,role,name,swimmer_id) values('DC','entrenador','Coordinadora',null),('DL','entrenador','Entrenador d''un grup',null),('DA','nedador','Ana','ana'),('DB','nedador','Biel','biel'),('DX','nedador','Sense fitxa',null);
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-0000000000c1','{"code":"DC"}'),('00000000-0000-0000-0000-0000000000c2','{"code":"DL"}'),('00000000-0000-0000-0000-0000000000a1','{"code":"DA"}'),('00000000-0000-0000-0000-0000000000b1','{"code":"DB"}'),('00000000-0000-0000-0000-0000000000e1','{"code":"DX"}');
insert into public.coach_access(user_id,tot,grups) values('00000000-0000-0000-0000-0000000000c1',true,'{}'),('00000000-0000-0000-0000-0000000000c2',false,'{g2}') on conflict(user_id) do update set tot=excluded.tot,grups=excluded.grups;
insert into public.assist_groups(id,name,members) values('g1','Un','[{"k":"ana","n":"Ana"}]'),('g2','Dos','[{"k":"biel","n":"Biel"}]');

-- Coordinadora: ho pot tot.
set local role authenticated;select pg_temp.com('c1');
insert into public.swimmer_goals(swimmer_key,kind,title,steps) values('ana','proces','Respiració bilateral','[{"t":"Escalfament"},{"t":"Sèries llargues"}]');
insert into public.swimmer_goals(swimmer_key,kind,title,ev,target) values('ana','resultat','Baixar el 100','100 lliures',66.5);
insert into public.swimmer_goals(swimmer_key,kind,title,status) values('ana','proces','Arxivat','arxivat'),('biel','proces','El de Biel','actiu');
select pg_temp.falla($$insert into public.swimmer_goals(swimmer_key,kind,title) values('ana','resultat','Sense prova')$$);
select pg_temp.falla($$insert into public.swimmer_goals(swimmer_key,kind,title,steps) values('ana','proces','x','[1,2,3,4,5,6,7]')$$);
insert into public.coach_notes(swimmer_key,txt,published_at) values('ana','Molt bé els viratges',now()),('ana','Esborrany secret',null),('biel','Nota de Biel',now());
insert into public.swimmer_settings(swimmer_key,nivell,minimes) values('ana',4,false);
select pg_temp.falla($$insert into public.swimmer_settings(swimmer_key,nivell) values('biel',6)$$);

-- Entrenador d'un sol grup: només els seus nedadors.
select pg_temp.com('c2');
do $$ begin assert (select count(*) from public.swimmer_goals)=1 and (select count(*) from public.coach_notes)=1 and (select count(*) from public.swimmer_settings)=0,'només el seu grup'; end $$;
select pg_temp.falla($$insert into public.coach_notes(swimmer_key,txt) values('ana','x')$$);
insert into public.coach_notes(swimmer_key,txt) values('biel','Bona feina');

-- Nedadora: només el seu, sense esborranys ni arxivats, i no pot escriure a les taules.
select pg_temp.com('a1');
do $$ declare p jsonb:=public.my_profile(); begin
 assert (select count(*) from public.swimmer_goals)+(select count(*) from public.coach_notes)+(select count(*) from public.swimmer_settings)=0,'taules tancades per al nedador';
 assert p::text !~* 'biel|secret|arxivat','no surt res d''un altre ni cap esborrany: '||p::text;
 assert jsonb_array_length(p->'objectius')=2 and jsonb_array_length(p->'notes')=1 and p#>>'{notes,0,t}'='Molt bé els viratges';
 assert p#>>'{vista,nivell}'='4' and p#>>'{vista,minimes}'='false';
 assert p->'resultats' is not null and p ? 'tecnica' and p ? 'prefs','la resta del perfil hi continua';
end $$;
select pg_temp.falla($$insert into public.swimmer_goals(swimmer_key,kind,title) values('ana','proces','Me''l poso jo')$$);
do $$ declare r bigint; begin update public.swimmer_goals set title='x'; get diagnostics r = row_count; assert r=0,'el nedador no canvia objectius'; delete from public.coach_notes; get diagnostics r = row_count; assert r=0,'ni esborra comentaris'; end $$;
select pg_temp.falla($$insert into public.coach_notes(swimmer_key,txt) values('ana','x')$$);
select pg_temp.falla($$insert into public.swimmer_settings(swimmer_key,nivell) values('ana',5)$$);
-- El nedador diu com veu cada pas; no toca el que confirma l'entrenador.
do $$ declare i bigint:=(public.my_profile()#>>'{objectius,0,id}')::bigint; s jsonb; begin
 if public.my_profile()#>>'{objectius,0,kind}'<>'proces' then i:=(public.my_profile()#>>'{objectius,1,id}')::bigint; end if;
 s:=public.goal_percep(i,0,'mig'); assert s#>>'{0,n}'='mig' and s#>>'{0,nd}'=current_date::text and s#>>'{0,t}'='Escalfament' and s->0->'e' is null;
 s:=public.goal_percep(i,0,null); assert s->0->'n'='null'::jsonb;
 perform public.goal_percep(i,1,'si');
end $$;
select pg_temp.falla($$select public.goal_percep((select (public.my_profile()#>>'{objectius,0,id}')::bigint),0,'potser')$$);
select pg_temp.falla($$select public.goal_percep((select (public.my_profile()#>>'{objectius,0,id}')::bigint),9,'si')$$);
reset role;create temp table ids as select id,swimmer_key,status from public.swimmer_goals;grant select on ids to authenticated;set local role authenticated;select pg_temp.com('a1');
select pg_temp.falla($$select public.goal_percep((select id from ids where swimmer_key='biel'),0,'si')$$);
select pg_temp.falla($$select public.goal_percep((select id from ids where status='arxivat'),0,'si')$$);
select pg_temp.com('e1');do $$ begin assert public.my_profile()='{}'; end $$;select pg_temp.falla($$select public.goal_percep(1,0,'si')$$);

-- L'entrenador veu el que ha dit el nedador i ho confirma a part.
select pg_temp.com('c1');
do $$ declare s jsonb:=(select steps from public.swimmer_goals where kind='proces' and swimmer_key='ana' and status='actiu'); begin assert s#>>'{1,n}'='si'; end $$;
update public.swimmer_goals set steps=jsonb_set(steps,'{1,e}','true') where kind='proces' and swimmer_key='ana' and status='actiu';
select pg_temp.com('a1');do $$ begin assert public.my_profile()::text ~ '"e": true'; end $$;

-- Anònim: res.
reset role;set local role anon;select set_config('request.jwt.claims','',false);
select pg_temp.falla('select * from public.swimmer_goals');select pg_temp.falla('select * from public.coach_notes');select pg_temp.falla('select * from public.swimmer_settings');select pg_temp.falla($$select public.goal_percep(1,0,'si')$$);
reset role;
do $$ begin
  assert not exists(select 1 from information_schema.role_table_grants where table_schema='public' and grantee='anon'),'anon té permisos';
  assert (select bool_and(c.relrowsecurity) from pg_class c where c.relname in ('swimmer_goals','coach_notes','swimmer_settings')),'sense RLS';
end $$;
-- En esborrar el compte, s'esborra el seu i prou.
delete from auth.users where id='00000000-0000-0000-0000-0000000000a1';
do $$ begin assert (select count(*) from public.swimmer_goals where swimmer_key='ana')+(select count(*) from public.coach_notes where swimmer_key='ana')+(select count(*) from public.swimmer_settings)=0 and (select count(*) from public.coach_notes where swimmer_key='biel')=2,'esborrat complet i només el seu'; end $$;
rollback;
\echo SQL OK
