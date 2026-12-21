-- Proves automàtiques de permisos de Nereu (Fase 1). S'executen com a superusuari en una base de proves
-- on ja s'ha aplicat la migració; cada prova canvia de rol (authenticated / anon) i de token (claims JWT).
-- Resultat: una fila per prova a t.res, amb OK o FALLA. No s'executa mai a producció.
set client_min_messages = warning;
create schema if not exists t;
create table if not exists t.res (n serial, prova text, esperat text, obtingut text, ok boolean);
truncate t.res;

-- Usuaris de prova (dades fictícies)
create or replace function t.ids(k text) returns uuid language sql immutable as $$
  select case k when 'coach' then '00000000-0000-0000-0000-00000000c0a1'::uuid
                when 'ned' then '00000000-0000-0000-0000-0000000000d1'::uuid
                when 'nereu' then '00000000-0000-0000-0000-0000000000a1'::uuid
                when 'nereu2' then '00000000-0000-0000-0000-0000000000a2'::uuid
                when 'nereu3' then '00000000-0000-0000-0000-0000000000a3'::uuid end $$;
insert into public.invites (code, role, name, swimmer_id) values
  ('TCOACH01','entrenador','Entrenador de prova',null), ('TNED0001','nedador','Nedadora de prova','prova-n-14'),
  ('TNEREU01','assistent','Nereu prova',null), ('TNEREU02','assistent','Nereu revocat',null), ('TNEREU03','assistent','Nereu amb publicar',null);
insert into auth.users (id, email, raw_user_meta_data) values
  (t.ids('coach'),'coach@prova.invalid','{"code":"TCOACH01"}'), (t.ids('ned'),'ned@prova.invalid','{"code":"TNED0001","consent_by":"Tutor"}'),
  (t.ids('nereu'),'nereu@prova.invalid','{"code":"TNEREU01"}'), (t.ids('nereu2'),'nereu2@prova.invalid','{"code":"TNEREU02"}'),
  (t.ids('nereu3'),'nereu3@prova.invalid','{"code":"TNEREU03"}');
insert into esport.nereu_grants (user_id, granted_by, can_read, can_write, can_publish, revoked_at) values
  (t.ids('nereu'), t.ids('coach'), true, true, false, null),
  (t.ids('nereu2'), t.ids('coach'), true, true, false, now()),
  (t.ids('nereu3'), t.ids('coach'), true, true, true, null);
insert into public.feedback (user_id, energia, son, anim, rpe, pain, txt) values (t.ids('ned'), 3, 4, 4, 6, 'espatlla', 'nota privada');
insert into public.anon_notes (cat, txt) values ('altres','nota anònima de prova');
insert into public.goals (user_id, event, time) values (t.ids('ned'), '100 Lliure', 70.5);
insert into public.exercises (cat, title) values ('mobilitat','Exercici de prova');
insert into storage.objects (bucket_id, name) values ('exercicis','prova.mp4');
insert into esport.swimmers (id, swimmer_key, name, birth_year, sex) values
  ('10000000-0000-0000-0000-000000000001','prova-n-14','Nedadora Fictícia',2014,'F');
insert into esport.workouts (id, title, body, volume_m, main_zone, style, origin, status) values
  ('20000000-0000-0000-0000-000000000001','Club AEL','# Principal\n5x400 AEL r30"',2000,'AEL','Lliure','club','publicat');
insert into esport.competitions (id, title, start_date) values ('prova-trofeu','Trofeu de prova','2027-01-20');

-- Executa una ordre com un usuari concret. qui: coach | ned | nereu | nereu2 | nereu3 | anon | coach_oauth
create or replace function t.com(qui text, ordre text) returns text language plpgsql as $$
declare n bigint; claims jsonb;
begin
  claims := case qui
    when 'anon' then '{"role":"anon"}'::jsonb
    when 'coach_oauth' then jsonb_build_object('sub', t.ids('coach'), 'role','authenticated','client_id','chatgpt-prova')
    when 'nereu_oauth' then jsonb_build_object('sub', t.ids('nereu'), 'role','authenticated','client_id','chatgpt-prova')
    else jsonb_build_object('sub', t.ids(qui), 'role','authenticated') end;
  perform set_config('request.jwt.claims', claims::text, true);
  if qui = 'anon' then set local role anon; else set local role authenticated; end if;
  begin
    if ordre ~* '^\s*(select|with)' then execute 'select count(s) from (' || ordre || ') s' into n;
      reset role; return 'files:' || n;
    else execute ordre; get diagnostics n = row_count; reset role; return 'fet:' || n; end if;
  exception when others then reset role; return 'error:' || sqlstate || ':' || left(sqlerrm, 80);
  end;
end $$;
create or replace function t.val(qui text, expr text) returns text language plpgsql as $$
declare r text;
begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub', t.ids(replace(qui,'_oauth','')), 'role','authenticated')::text, true);
  set local role authenticated;
  begin execute 'select (' || expr || ')::text' into r; reset role; return 'val:' || coalesce(r,'null');
  exception when others then reset role; return 'error:' || sqlstate || ':' || left(sqlerrm, 80); end;
end $$;
-- esperat: 'files:0', 'files:1', 'files+' (alguna), 'fet:1', 'fet:0', 'error', 'val:...'
create or replace function t.p(prova text, esperat text, obtingut text) returns void language sql as $$
  insert into t.res (prova, esperat, obtingut, ok) values (prova, esperat, obtingut,
    case when esperat = 'error' then obtingut like 'error:%'
         when esperat = 'bloquejat' then obtingut like 'error:%' or obtingut in ('fet:0','files:0')
         when esperat = 'files+' then obtingut ~ '^files:[1-9]'
         else obtingut = esperat end) $$;

-- ── Nereu (assistent amb lectura i esborranys, sense publicar) contra dades restringides ──
select t.p('Nereu no veu el benestar (feedback)', 'files:0', t.com('nereu','select * from public.feedback'));
select t.p('Nereu no veu les notes anònimes', 'files:0', t.com('nereu','select * from public.anon_notes'));
select t.p('Nereu no pot escriure notes anònimes', 'error', t.com('nereu','insert into public.anon_notes (cat, txt) values (''x'',''y'')'));
select t.p('Nereu no pot escriure feedback', 'error', t.com('nereu','insert into public.feedback (energia) values (3)'));
select t.p('Nereu no veu objectius dels nedadors', 'files:0', t.com('nereu','select * from public.goals'));
select t.p('Nereu no veu codis d''invitació', 'files:0', t.com('nereu','select * from public.invites'));
select t.p('Nereu no pot crear codis d''entrenador', 'error', t.com('nereu','insert into public.invites (code, role, name) values (''HACK0001'',''entrenador'',''x'')'));
select t.p('Nereu només veu el seu perfil', 'files:1', t.com('nereu','select * from public.profiles'));
select t.p('Nereu no es pot fer entrenador', 'bloquejat', t.com('nereu','update public.profiles set role = ''entrenador'' where id = auth.uid()'));
select t.p('Nereu no veu les fitxes de coach_sync', 'files:0', t.com('nereu','select * from public.coach_sync'));
select t.p('Nereu no veu els exercicis', 'files:0', t.com('nereu','select * from public.exercises'));
select t.p('Storage: Nereu no veu vídeos', 'files:0', t.com('nereu','select * from storage.objects where bucket_id = ''exercicis'''));
select t.p('Storage: Nereu no pot pujar vídeos', 'error', t.com('nereu','insert into storage.objects (bucket_id, name) values (''exercicis'',''x.mp4'')'));
select t.p('RPC: Nereu no pot canviar contrasenyes', 'error', t.com('nereu','select public.coach_reset_password(''00000000-0000-0000-0000-0000000000d1'', ''12345678'')'));
select t.p('RPC: Nereu no pot esborrar comptes', 'error', t.com('nereu','select public.coach_delete_user(''00000000-0000-0000-0000-0000000000d1'')'));
select t.p('RPC: Nereu no pot cridar run_action directament', 'error', t.com('nereu','select esport.run_action(null::esport.pending_actions)'));
select t.p('Nereu no veu el registre d''activitat', 'files:0', t.com('nereu','select * from esport.audit_log'));
select t.p('Nereu no pot esborrar files (només esborrat lògic)', 'error', t.com('nereu','delete from esport.workouts'));
select t.p('Nereu no pot donar-se permís de publicar', 'bloquejat', t.com('nereu','update esport.nereu_grants set can_publish = true where user_id = auth.uid()'));
select t.p('Nereu no pot crear-se permisos', 'error', t.com('nereu2','insert into esport.nereu_grants (user_id, can_publish) values (auth.uid(), true)'));
select t.p('Nereu no pot crear nedadors', 'error', t.com('nereu','insert into esport.swimmers (swimmer_key, name) values (''x'',''x'')'));
select t.p('Nereu no pot escriure al registre de sincronia d''un altre', 'error', t.com('nereu','insert into esport.sync_ops (op_id, user_id, table_name, row_id, result) values (gen_random_uuid(), ''00000000-0000-0000-0000-00000000c0a1'', ''workouts'', gen_random_uuid(), ''creat'')'));

-- ── Nereu: dades esportives i esborranys ──
select t.p('Nereu llegeix nedadors (dades esportives)', 'files:1', t.com('nereu','select * from esport.swimmers'));
select t.p('Nereu llegeix la biblioteca', 'files+', t.com('nereu','select * from esport.workouts'));
select t.p('Nereu crea un esborrany', 'fet:1', t.com('nereu','insert into esport.workouts (id, title, body, origin, status) values (''20000000-0000-0000-0000-0000000000a1'',''AEI Infantil'',''8x100 AEI r20"'',''nereu'',''esborrany'')'));
select t.p('Nereu no pot crear-lo ja publicat', 'error', t.com('nereu','insert into esport.workouts (title, body, origin, status) values (''x'',''x'',''nereu'',''publicat'')'));
select t.p('Nereu no pot fer-se passar pel club', 'error', t.com('nereu','insert into esport.workouts (title, body, origin) values (''x'',''x'',''club'')'));
select t.p('Nereu no pot editar entrenaments del club', 'bloquejat', t.com('nereu','update esport.workouts set title = ''x'' where origin = ''club'''));
select t.p('Nereu no pot publicar el seu esborrany directament', 'bloquejat', t.com('nereu','update esport.workouts set status = ''publicat'' where id = ''20000000-0000-0000-0000-0000000000a1'''));
select t.p('Nereu edita el seu esborrany', 'fet:1', t.com('nereu','update esport.workouts set title = ''AEI Infantil v2'' where id = ''20000000-0000-0000-0000-0000000000a1'''));
select t.p('Nereu registra un resultat pendent', 'fet:1', t.com('nereu','insert into esport.results (swimmer_id, date, pool, stroke, distance, time_s, source, status) values (''10000000-0000-0000-0000-000000000001'',''2026-12-19'',''25 m'',''Lliure'',100,70.12,''nereu'',''pendent'')'));
select t.p('Nereu no pot registrar-lo com a oficial', 'error', t.com('nereu','insert into esport.results (swimmer_id, date, pool, stroke, distance, time_s, source, status) values (''10000000-0000-0000-0000-000000000001'',''2026-12-20'',''25 m'',''Lliure'',50,33.1,''nereu'',''oficial'')'));
select t.p('Validació: temps impossible rebutjat', 'error', t.com('nereu','insert into esport.results (swimmer_id, date, pool, stroke, distance, time_s, source, status) values (''10000000-0000-0000-0000-000000000001'',''2026-12-20'',''25 m'',''Lliure'',50,2,''nereu'',''pendent'')'));
select t.p('Nereu prepara una convocatòria (esborrany)', 'fet:1', t.com('nereu','insert into esport.callups (competition_id, title) values (''prova-trofeu'',''Convocatòria de prova'')'));
select t.p('Nereu no pot enviar convocatòries', 'error', t.com('nereu','insert into esport.callups (competition_id, title, status) values (''prova-trofeu'',''x'',''enviada'')'));

-- ── Confirmació d'accions sensibles, validada al servidor ──
select t.p('Nereu prepara la publicació', 'fet:1', t.com('nereu','insert into esport.pending_actions (id, tool, payload, summary) values (''30000000-0000-0000-0000-000000000001'',''publica_entrenament'',''{"id":"20000000-0000-0000-0000-0000000000a1"}'',''Publicar AEI Infantil'')'));
select t.p('Nereu no pot marcar-la com a feta', 'error', t.com('nereu','update esport.pending_actions set status = ''feta'''));
select t.p('Sense permís de publicar: queda esperant l''entrenador', 'val:espera_entrenador', t.val('nereu','esport.nereu_confirm(''30000000-0000-0000-0000-000000000001'')'));
select t.p('L''entrenament continua sent esborrany', 'files:1', t.com('coach','select 1 from esport.workouts where id = ''20000000-0000-0000-0000-0000000000a1'' and status = ''esborrany'''));
select t.p('Nereu no pot aprovar-la com a entrenador', 'error', t.com('nereu','select esport.coach_decide(''30000000-0000-0000-0000-000000000001'', true)'));
select t.p('L''entrenador l''aprova des de l''app', 'val:feta', t.val('coach','esport.coach_decide(''30000000-0000-0000-0000-000000000001'', true)'));
select t.p('Ara l''entrenament és publicat', 'files:1', t.com('coach','select 1 from esport.workouts where id = ''20000000-0000-0000-0000-0000000000a1'' and status = ''publicat'''));
select t.p('Una acció ja decidida no es pot repetir', 'error', t.com('coach','select esport.coach_decide(''30000000-0000-0000-0000-000000000001'', true)'));
-- Nereu amb permís de publicar
select t.p('Nereu3 crea un esborrany', 'fet:1', t.com('nereu3','insert into esport.workouts (id, title, body, origin) values (''20000000-0000-0000-0000-0000000000a3'',''VO2 Júnior'',''10x100 VO2 r1''''00"'',''nereu'')'));
select t.p('Nereu3 prepara la publicació', 'fet:1', t.com('nereu3','insert into esport.pending_actions (id, tool, payload, summary) values (''30000000-0000-0000-0000-000000000003'',''publica_entrenament'',''{"id":"20000000-0000-0000-0000-0000000000a3"}'',''Publicar VO2 Júnior'')'));
select t.p('Nereu no pot confirmar accions d''un altre', 'error', t.com('nereu','select esport.nereu_confirm(''30000000-0000-0000-0000-000000000003'')'));
select t.p('Amb permís de publicar, la confirmació s''executa', 'val:feta', t.val('nereu3','esport.nereu_confirm(''30000000-0000-0000-0000-000000000003'')'));
select t.p('No es pot confirmar dues vegades', 'error', t.com('nereu3','select esport.nereu_confirm(''30000000-0000-0000-0000-000000000003'')'));
insert into esport.pending_actions (id, user_id, tool, payload, summary, expires_at) values
  ('30000000-0000-0000-0000-000000000009', t.ids('nereu3'), 'publica_entrenament', '{"id":"20000000-0000-0000-0000-000000000001"}', 'caducada', now() - interval '1 minute');
select t.p('Una acció caducada es rebutja', 'error', t.com('nereu3','select esport.nereu_confirm(''30000000-0000-0000-0000-000000000009'')'));

-- ── Revocació i tokens OAuth ──
select t.p('Nereu revocat no llegeix res', 'files:0', t.com('nereu2','select * from esport.workouts'));
select t.p('Nereu revocat no pot escriure', 'error', t.com('nereu2','insert into esport.workouts (title, body, origin) values (''x'',''x'',''nereu'')'));
select t.p('Token OAuth de l''entrenador: no veu el benestar', 'files:0', t.com('coach_oauth','select * from public.feedback'));
select t.p('Token OAuth de l''entrenador: no veu notes anònimes', 'files:0', t.com('coach_oauth','select * from public.anon_notes'));
select t.p('Token OAuth de l''entrenador: no escriu dades esportives', 'error', t.com('coach_oauth','insert into esport.swimmers (swimmer_key, name) values (''y'',''y'')'));
select t.p('Token OAuth de l''entrenador: no aprova accions', 'error', t.com('coach_oauth','select esport.coach_decide(''30000000-0000-0000-0000-000000000009'', true)'));
select t.p('Token OAuth de l''entrenador: no canvia contrasenyes', 'error', t.com('coach_oauth','select public.coach_reset_password(''00000000-0000-0000-0000-0000000000d1'', ''12345678'')'));

-- ── Usuaris actuals: res no canvia ──
select t.p('Entrenador (app) continua veient el benestar', 'files:1', t.com('coach','select * from public.feedback'));
select t.p('Entrenador (app) continua veient notes anònimes', 'files:1', t.com('coach','select * from public.anon_notes'));
select t.p('Entrenador (app) continua veient tots els perfils', 'files+', t.com('coach','select * from public.profiles'));
select t.p('Nedador continua veient el seu feedback', 'files:1', t.com('ned','select * from public.feedback'));
select t.p('Nedador continua enviant notes anònimes', 'fet:1', t.com('ned','insert into public.anon_notes (cat, txt) values (''altres'',''prova'')'));
select t.p('Nedador no veu les dades esportives centrals', 'files:0', t.com('ned','select * from esport.swimmers'));
select t.p('Nedador no pot crear entrenaments', 'error', t.com('ned','insert into esport.workouts (title, body, origin) values (''x'',''x'',''nereu'')'));
select t.p('Anònim: sense accés a l''esquema esport', 'error', t.com('anon','select * from esport.workouts'));
select t.p('Anònim: no pot cridar is_coach', 'error', t.com('anon','select public.is_coach()'));
select t.p('Anònim: no pot cridar handle_new_user', 'error', t.com('anon','select public.handle_new_user()'));
select t.p('Anònim: l''alta amb codi continua funcionant', 'files:0', t.com('anon','select * from public.check_invite(''NOEXISTE'')'));
select t.p('Anònim: el ping continua funcionant', 'files:1', t.com('anon','select public.ping()'));

-- ── Sincronització idempotent i conflictes ──
select t.p('Sync: crea un entrenament', 'val:creat', t.val('coach','esport.sync_upsert(''40000000-0000-0000-0000-000000000001'',''iphone'',''workouts'',''{"id":"20000000-0000-0000-0000-0000000000c1","title":"Sync","body":"4x50 VEL","origin":"club","status":"publicat"}''::jsonb, null) ->> ''result'''));
select t.p('Sync: repetir la mateixa operació no duplica', 'val:true', t.val('coach','esport.sync_upsert(''40000000-0000-0000-0000-000000000001'',''iphone'',''workouts'',''{"id":"20000000-0000-0000-0000-0000000000c1","title":"Sync","body":"4x50 VEL","origin":"club","status":"publicat"}''::jsonb, null) ->> ''repetida'''));
select t.p('Sync: una sola fila', 'files:1', t.com('coach','select * from esport.workouts where id = ''20000000-0000-0000-0000-0000000000c1'''));
select t.p('Sync: actualitza amb la versió correcta', 'val:actualitzat', t.val('coach','esport.sync_upsert(''40000000-0000-0000-0000-000000000002'',''pc'',''workouts'',''{"id":"20000000-0000-0000-0000-0000000000c1","title":"Sync PC"}''::jsonb, 1) ->> ''result'''));
select t.p('Sync: un canvi fet sobre una versió vella és un conflicte', 'val:conflicte', t.val('coach','esport.sync_upsert(''40000000-0000-0000-0000-000000000003'',''iphone'',''workouts'',''{"id":"20000000-0000-0000-0000-0000000000c1","title":"Sync iPhone"}''::jsonb, 1) ->> ''result'''));
select t.p('Sync: el conflicte no sobreescriu', 'files:1', t.com('coach','select 1 from esport.workouts where id = ''20000000-0000-0000-0000-0000000000c1'' and title = ''Sync PC'' and version = 2'));
select t.p('Sync: el conflicte queda guardat per resoldre', 'files:1', t.com('coach','select * from esport.sync_conflicts'));
select t.p('Sync: Nereu no pot publicar per la sincronia', 'error', t.com('nereu','select esport.sync_upsert(''40000000-0000-0000-0000-000000000004'',''x'',''workouts'',''{"id":"20000000-0000-0000-0000-0000000000c2","title":"x","body":"x","origin":"nereu","status":"publicat"}''::jsonb, null)'));
select t.p('Sync: taula no permesa', 'error', t.com('coach','select esport.sync_upsert(''40000000-0000-0000-0000-000000000005'',''x'',''nereu_grants'',''{"id":"20000000-0000-0000-0000-0000000000c3"}''::jsonb, null)'));
select t.p('Versió: una edició amb versió vella es rebutja', 'error', t.com('coach','update esport.workouts set title = ''x'', version = 1 where id = ''20000000-0000-0000-0000-0000000000c1'''));

-- ── Registre d'activitat ──
select t.p('Registre: queden anotats els canvis de Nereu', 'files+', t.com('coach','select * from esport.audit_log where user_id = ''00000000-0000-0000-0000-0000000000a1'''));
select t.p('Registre: queda anotada l''aprovació de l''entrenador', 'files+', t.com('coach','select * from esport.audit_log where table_name = ''pending_actions'' and new ->> ''status'' = ''feta'''));
select t.p('Registre: ningú el pot modificar', 'error', t.com('coach','update esport.audit_log set action = ''x'''));

-- ── Funcions de l'API de Nereu (20261221120100_nereu_api.sql) ──
select t.p('API: Nereu llista nedadors', 'files+', t.com('nereu','select * from public.nereu_nedadors()'));
select t.p('API: el nedador no veu la llista', 'files:0', t.com('ned','select * from public.nereu_nedadors()'));
select t.p('API: anònim no pot cridar-la', 'error', t.com('anon','select * from public.nereu_nedadors()'));
select t.p('API: token OAuth de l''entrenador no hi té accés', 'files:0', t.com('coach_oauth','select * from public.nereu_nedadors()'));
select t.p('API: Nereu desa un esborrany', 'val:esborrany', t.val('nereu','public.nereu_desa_esborrany(''Tècnica braça'',''8x50 TEC r20"'',400,''TEC'',''Braça'') ->> ''estat'''));
select t.p('API: Nereu no pot editar un entrenament del club', 'error', t.com('nereu','select public.nereu_desa_esborrany(''x'',''x'',1,''AEL'',''Lliure'',''{}'',''20000000-0000-0000-0000-000000000001'')'));
select t.p('API: acció no permesa (esborrar nedadors)', 'error', t.com('nereu','select public.nereu_prepara_accio(''esborra_nedador'',''10000000-0000-0000-0000-000000000001'',''x'')'));
select t.p('API: Nereu revocat no pot preparar accions', 'error', t.com('nereu2','select public.nereu_prepara_accio(''publica_entrenament'',''20000000-0000-0000-0000-000000000001'',''x'')'));

select n, case when ok then 'OK   ' else 'FALLA' end as estat, prova, esperat, obtingut from t.res order by n;
select count(*) filter (where ok) as ok, count(*) filter (where not ok) as falles, count(*) as total from t.res;
