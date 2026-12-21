-- Proves de la base de coneixement (paquet Nereu CNE v1) i del protocol de veu del Jarvis (20261221120400).
-- S'executen després de 10, 11 i 12, amb el paquet importat (supabase/knowledge/importa-coneixement.cjs). Dades fictícies.
set client_min_messages = warning;
truncate t.res;
-- Segon entrenador, per provar l'aïllament entre comptes (T24).
create or replace function t.ids(k text) returns uuid language sql immutable as $$
  select case k when 'coach' then '00000000-0000-0000-0000-00000000c0a1'::uuid
                when 'coach2' then '00000000-0000-0000-0000-00000000c0a2'::uuid
                when 'ned' then '00000000-0000-0000-0000-0000000000d1'::uuid
                when 'nereu' then '00000000-0000-0000-0000-0000000000a1'::uuid
                when 'nereu2' then '00000000-0000-0000-0000-0000000000a2'::uuid
                when 'nereu3' then '00000000-0000-0000-0000-0000000000a3'::uuid end $$;
insert into public.invites (code, role, name) values ('TCOACH02','entrenador','Entrenador B');
insert into auth.users (id, email, raw_user_meta_data) values (t.ids('coach2'),'coach2@prova.invalid','{"code":"TCOACH02"}');

-- ── Coneixement: importat com a esborrany, invisible al model fins que s'aprova ──
select t.p('KB: 22 seccions importades', 'val:22', t.val('coach','(select count(*) from esport.knowledge_entries where doc is not null)'));
select t.p('KB: totes en esborrany', 'val:22', t.val('coach','(select count(*) from esport.knowledge_entries where doc is not null and status = ''esborrany'')'));
select t.p('KB: un esborrany no arriba al nucli', 'files:0', t.com('coach','select * from public.nereu_nucli() where doc is not null'));
select t.p('KB: un esborrany no es recupera', 'files:0', t.com('coach','select * from public.nereu_coneixement(''sortida descans cada'')'));
-- L'entrenador aprova les seccions (només a la base de proves).
select t.p('KB: l''entrenador aprova', 'fet:22', t.com('coach','update esport.knowledge_entries set status = ''aprovat'' where doc is not null'));
select t.p('KB: Nereu (ChatGPT) no pot aprovar', 'bloquejat', t.com('nereu','update esport.knowledge_entries set status = ''aprovat'' where doc is not null and status = ''aprovat'''));
select t.p('KB: nucli = identitat (01) i prou', 'val:3', t.val('coach','(select count(*) from public.nereu_nucli() where doc = ''01_IDENTITAT'')'));
select t.p('KB: el nucli no carrega altres documents', 'val:0', t.val('coach','(select count(*) from public.nereu_nucli() where doc <> ''01_IDENTITAT'')'));
select t.p('KB: «sortida cada 1:20» recupera el document 04', 'val:true', t.val('coach','(select bool_or(doc = ''04_DISSENY_ENTRENAMENTS'') from public.nereu_coneixement(''sortida cada 1:20 descans''))'));
select t.p('KB: «corregeix l''últim» recupera el protocol de veu', 'val:true', t.val('coach','(select bool_or(doc = ''07_PROTOCOL_VEU'') from public.nereu_coneixement(''corregeix l''''últim temps dictat''))'));
select t.p('KB: «coeficient de variació» recupera l''anàlisi (05)', 'val:true', t.val('coach','(select bool_or(doc = ''05_ANALISI_RENDIMENT'') from public.nereu_coneixement(''coeficient variació deriva''))'));
select t.p('KB: «taper competició» recupera la planificació (06)', 'val:true', t.val('coach','(select bool_or(doc = ''06_PLANIFICACIO'') from public.nereu_coneixement(''taper competició objectiu''))'));
select t.p('KB: màxim 4 seccions per consulta', 'val:true', t.val('coach','(select count(*) <= 4 from public.nereu_coneixement(''entrenament sèrie ritme zona temps nedador''))'));
select t.p('KB: consulta buida no retorna res', 'files:0', t.com('coach','select * from public.nereu_coneixement('''')'));
select t.p('KB: el nedador no llegeix el coneixement', 'files:0', t.com('ned','select * from public.nereu_coneixement(''sortida'')'));
select t.p('KB: anònim no hi arriba', 'error', t.com('anon','select * from public.nereu_nucli()'));
-- Versionat (T25): editar crea una versió nova i l'anterior es conserva.
select t.p('KB: editar una secció', 'fet:1', t.com('coach','update esport.knowledge_entries set body = body || '' (revisat)'' where doc = ''06_PLANIFICACIO'' and section_order = 1'));
select t.p('KB: la versió anterior queda a l''historial', 'val:true', t.val('coach','(select count(*) >= 1 from esport.knowledge_versions v join esport.knowledge_entries k on k.id = v.entry_id where k.doc = ''06_PLANIFICACIO'' and k.section_order = 1)'));
select t.p('KB: una sola secció viva per títol', 'error', t.com('coach','insert into esport.knowledge_entries (area, title, body, doc, doc_version, status) select area, title, body, doc, doc_version, ''esborrany'' from esport.knowledge_entries where doc = ''06_PLANIFICACIO'' limit 1'));

-- ── Context de veu: per conversa i entrenador (T24) ──
insert into esport.nereu_conversations (id, owner_id, title) values
  ('41000000-0000-0000-0000-00000000000a', t.ids('coach'), 'Veu A'), ('41000000-0000-0000-0000-00000000000b', t.ids('coach2'), 'Veu B');
select t.p('Veu: A desa el context (bloc i nedadora)', 'files:1', t.com('coach','select public.nereu_context_desa(''41000000-0000-0000-0000-00000000000a'', ''{"serie":"8x100 AEI","distancia":100,"nedador":"10000000-0000-0000-0000-000000000001"}'')'));
select t.p('Veu: A llegeix el seu context', 'val:"8x100 AEI"', t.val('coach','public.nereu_context(''41000000-0000-0000-0000-00000000000a'')->''serie'''));
select t.p('Veu: B no veu el context d''A', 'val:{}', t.val('coach2','public.nereu_context(''41000000-0000-0000-0000-00000000000a'')'));
select t.p('Veu: B no pot escriure al context d''A', 'error', t.com('coach2','select public.nereu_context_desa(''41000000-0000-0000-0000-00000000000a'', ''{"serie":"x"}'')'));
select t.p('Veu: null esborra una clau', 'val:null', t.val('coach','public.nereu_context_desa(''41000000-0000-0000-0000-00000000000a'', ''{"nedador":null}'')->>''nedador'''));
select t.p('Veu: Nereu (ChatGPT) no té context de veu', 'error', t.com('nereu','select public.nereu_context_desa(''41000000-0000-0000-0000-00000000000a'', ''{}'')'));

-- ── Registre de temps per veu: idempotent (T13), plausible i amb correcció (T11) ──
select t.p('Temps: registra 3 temps', 'val:3', t.val('coach','(public.nereu_registra_temps(''42000000-0000-0000-0000-000000000001'', ''10000000-0000-0000-0000-000000000001'', ''4x50 VO2'', 50, ''{32.4,32.9,33.1}''))->>''desats'''));
select t.p('Temps: repetir la mateixa operació no duplica', 'val:true', t.val('coach','(public.nereu_registra_temps(''42000000-0000-0000-0000-000000000001'', ''10000000-0000-0000-0000-000000000001'', ''4x50 VO2'', 50, ''{32.4,32.9,33.1}''))->>''repetida'''));
select t.p('Temps: només 3 files desades', 'val:3', t.val('coach','(select count(*) from esport.set_logs where set_label = ''4x50 VO2'')'));
select t.p('Temps: la següent nota continua la numeració', 'val:[{"rep": 4, "temps_s": 33.00}]', t.val('coach','(public.nereu_registra_temps(''42000000-0000-0000-0000-000000000002'', ''10000000-0000-0000-0000-000000000001'', ''4x50 VO2'', 50, ''{33.0}''))->''reps'''));
select t.p('Temps: origen «veu»', 'val:4', t.val('coach','(select count(*) from esport.set_logs where set_label = ''4x50 VO2'' and entry = ''veu'')'));
select t.p('Temps: 15 s en 100 m es rebutja (no plausible)', 'error', t.com('coach','select public.nereu_registra_temps(''42000000-0000-0000-0000-000000000003'', ''10000000-0000-0000-0000-000000000001'', ''x'', 100, ''{15}'')'));
select t.p('Temps: 153 s en 50 m es rebutja', 'error', t.com('coach','select public.nereu_registra_temps(''42000000-0000-0000-0000-000000000004'', ''10000000-0000-0000-0000-000000000001'', ''x'', 50, ''{153}'')'));
select t.p('Temps: nedador inexistent', 'error', t.com('coach','select public.nereu_registra_temps(''42000000-0000-0000-0000-000000000005'', ''10000000-0000-0000-0000-0000000000ff'', ''x'', 50, ''{33}'')'));
select t.p('Temps: el nedador no pot registrar', 'error', t.com('ned','select public.nereu_registra_temps(''42000000-0000-0000-0000-000000000006'', ''10000000-0000-0000-0000-000000000001'', ''x'', 50, ''{33}'')'));
select t.p('Temps: Nereu (ChatGPT) no pot registrar per veu', 'error', t.com('nereu','select public.nereu_registra_temps(''42000000-0000-0000-0000-000000000007'', ''10000000-0000-0000-0000-000000000001'', ''x'', 50, ''{33}'')'));
select t.p('Corregeix: l''últim (rep 4) 33,0 → 32,8', 'val:{"rep": 4, "estat": "corregit", "serie": "4x50 VO2", "abans_s": 33.00, "despres_s": 32.80}', t.val('coach','public.nereu_corregeix_temps(''43000000-0000-0000-0000-000000000001'', ''10000000-0000-0000-0000-000000000001'', 32.8)'));
select t.p('Corregeix: l''abans queda al registre d''activitat', 'val:true', t.val('coach','(select count(*) >= 1 from esport.audit_log where table_name = ''set_logs'' and action ilike ''%update%'')'));
select t.p('Corregeix: una segona correcció del mateix temps demana confirmació', 'val:cal_confirmar', t.val('coach','public.nereu_corregeix_temps(''43000000-0000-0000-0000-000000000002'', ''10000000-0000-0000-0000-000000000001'', 32.7)->>''estat'''));
select t.p('Corregeix: amb confirmació, es corregeix', 'val:corregit', t.val('coach','public.nereu_corregeix_temps(''43000000-0000-0000-0000-000000000003'', ''10000000-0000-0000-0000-000000000001'', 32.7, null, null, true)->>''estat'''));
select t.p('Corregeix: B no pot corregir temps d''A', 'error', t.com('coach2','select public.nereu_corregeix_temps(''43000000-0000-0000-0000-000000000004'', ''10000000-0000-0000-0000-000000000001'', 32.0)'));
select t.p('Ops: B no veu les operacions d''A', 'files:0', t.com('coach2','select * from esport.nereu_ops'));
-- Petició repetida (tall de xarxa): la resposta desada torna igual.
select t.p('Petició: desar resposta', 'files:1', t.com('coach','select public.nereu_peticio_desa(''44000000-0000-0000-0000-000000000001'', ''{"resposta":"ok"}'')'));
select t.p('Petició: la mateixa petició torna la resposta desada', 'val:ok', t.val('coach','public.nereu_peticio(''44000000-0000-0000-0000-000000000001'')->>''resposta'''));
select t.p('Petició: B no la veu', 'val:null', t.val('coach2','public.nereu_peticio(''44000000-0000-0000-0000-000000000001'')'));
-- Benestar continua tancat (T16).
select t.p('Benestar: tampoc per a l''entrenador des de les funcions de Nereu', 'files:0', t.com('coach','select * from public.nereu_coneixement(''molèsties espatlla son energia'') where text ilike ''%nota privada%'''));
-- Publicació lligada a la versió (T25): si l'esborrany canvia després de preparar-la, la confirmació no val.
select t.p('Versió: Nereu3 crea un esborrany', 'fet:1', t.com('nereu3','insert into esport.workouts (id, title, body, origin) values (''20000000-0000-0000-0000-0000000000b5'',''T25'',''8x100 AEI'',''nereu'')'));
select t.p('Versió: prepara la publicació (v1)', 'fet:1', t.com('nereu3','insert into esport.pending_actions (id, tool, payload, summary) values (''30000000-0000-0000-0000-0000000000b5'',''publica_entrenament'',''{"id":"20000000-0000-0000-0000-0000000000b5","versio":99}'',''Publicar T25'')'));
select t.p('Versió: el servidor grava la versió real, no la del client', 'val:1', t.val('nereu3','(select payload->>''versio'' from esport.pending_actions where id = ''30000000-0000-0000-0000-0000000000b5'')'));
select t.p('Versió: l''esborrany canvia (v2)', 'fet:1', t.com('nereu3','update esport.workouts set body = ''10x100 AEI'' where id = ''20000000-0000-0000-0000-0000000000b5'''));
select t.p('Versió: la confirmació de la v1 es rebutja', 'error', t.com('nereu3','select esport.nereu_confirm(''30000000-0000-0000-0000-0000000000b5'')'));
select t.p('Versió: continua sent esborrany', 'files:1', t.com('coach','select 1 from esport.workouts where id = ''20000000-0000-0000-0000-0000000000b5'' and status = ''esborrany'''));
select t.p('Versió: nova preparació sobre la v2', 'fet:1', t.com('nereu3','insert into esport.pending_actions (id, tool, payload, summary) values (''30000000-0000-0000-0000-0000000000b6'',''publica_entrenament'',''{"id":"20000000-0000-0000-0000-0000000000b5"}'',''Publicar T25 v2'')'));
select t.p('Versió: la v2 confirmada sí que es publica', 'val:feta', t.val('nereu3','esport.nereu_confirm(''30000000-0000-0000-0000-0000000000b6'')'));

select n, case when ok then 'OK   ' else 'FALLA' end as estat, prova, esperat, obtingut from t.res order by n;
select count(*) filter (where ok) as ok, count(*) filter (where not ok) as falles, count(*) as total from t.res;
