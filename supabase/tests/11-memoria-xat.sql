-- Proves de la memòria tècnica, converses i límits de consum (20261221120200_nereu_memoria.sql).
-- S'executen després de 10-permisos-nereu.sql (mateixos usuaris i funcions t.*). Dades fictícies.
truncate t.res;
-- Memòria tècnica
select t.p('Memòria: l''entrenador crea un criteri', 'fet:1', t.com('coach','insert into esport.knowledge_entries (id, area, title, body, always_on) values (''30000000-0000-0000-0000-000000000001'',''zones'',''Zona AEI'',''AEI = 85 % de la velocitat de la millor marca, recuperació curta'',true)'));
select t.p('Memòria: sense aprovar, Nereu no la veu', 'files:0', t.com('nereu','select * from public.nereu_memoria(''AEI'')'));
select t.p('Memòria: Nereu (ChatGPT) no la pot aprovar', 'error', t.com('nereu_oauth','select esport.aprova_memoria(''30000000-0000-0000-0000-000000000001'',1)'));
select t.p('Memòria: l''entrenador des de ChatGPT tampoc', 'error', t.com('coach_oauth','select esport.aprova_memoria(''30000000-0000-0000-0000-000000000001'',1)'));
select t.p('Memòria: l''entrenador l''aprova des de l''app', 'files:1', t.com('coach','select esport.aprova_memoria(''30000000-0000-0000-0000-000000000001'',1)'));
select t.p('Memòria: aprovar amb una versió vella dona conflicte', 'error', t.com('coach','select esport.aprova_memoria(''30000000-0000-0000-0000-000000000001'',1)'));
select t.p('Memòria: aprovada, Nereu la troba', 'files:1', t.com('nereu','select * from public.nereu_memoria(''AEI'')'));
select t.p('Memòria: el nedador no la veu', 'files:0', t.com('ned','select * from public.nereu_memoria()'));
select t.p('Memòria: anònim no hi arriba', 'error', t.com('anon','select * from public.nereu_memoria()'));
select t.p('Memòria: Nereu proposa un esborrany', 'files:1', t.com('nereu_oauth','select public.nereu_proposa_memoria(''nomenclatura'',''Format de sèrie'',''8x100 AEI r20" | consigna'')'));
select t.p('Memòria: la proposta queda com a esborrany de ChatGPT', 'files:1', t.com('coach','select * from esport.knowledge_entries where title = ''Format de sèrie'' and status = ''esborrany'' and proposed_via = ''nereu-chatgpt'''));
select t.p('Memòria: Nereu no la pot inserir ja aprovada', 'error', t.com('nereu','insert into esport.knowledge_entries (area, title, body, status, proposed_via) values (''decisions'',''Prova x'',''Prova x'',''aprovat'',''nereu-chatgpt'')'));
select t.p('Memòria: Nereu no pot editar entrades', 'fet:0', t.com('nereu','update esport.knowledge_entries set body = ''canviat'''));
select t.p('Memòria: Nereu revocat no pot proposar', 'error', t.com('nereu2','select public.nereu_proposa_memoria(''decisions'',''Prova y'',''Prova y'')'));
select t.p('Memòria: rebutja noms complets de nedadors', 'error', t.com('coach','insert into esport.knowledge_entries (area, title, body) values (''analisi'',''Cas concret'',''La Nedadora Fictícia perd al final'')'));
select t.p('Memòria: editar-ne una d''aprovada', 'fet:1', t.com('coach','update esport.knowledge_entries set body = ''AEI = 85 % (revisat)'', version = 2 where id = ''30000000-0000-0000-0000-000000000001'''));
select t.p('Memòria: torna a esborrany fins que es revisi', 'files:1', t.com('coach','select * from esport.knowledge_entries where id = ''30000000-0000-0000-0000-000000000001'' and status = ''esborrany'''));
select t.p('Memòria: Nereu ja no la veu', 'files:0', t.com('nereu','select * from public.nereu_memoria(''AEI'')'));
select t.p('Memòria: l''historial guarda les versions anteriors', 'files+', t.com('coach','select * from esport.knowledge_versions where entry_id = ''30000000-0000-0000-0000-000000000001'''));
select t.p('Memòria: Nereu no veu l''historial', 'files:0', t.com('nereu','select * from esport.knowledge_versions'));
select t.p('Memòria: ningú no pot esborrar-ne', 'error', t.com('coach','delete from esport.knowledge_entries'));
select t.p('Memòria: queda al registre d''activitat', 'files+', t.com('coach','select * from esport.audit_log where table_name = ''knowledge_entries'''));
-- Converses de l'assistent integrat
select t.p('Xat: l''entrenador obre una conversa', 'fet:1', t.com('coach','insert into esport.nereu_conversations (id, title) values (''40000000-0000-0000-0000-000000000001'',''Ritmes AEI'')'));
select t.p('Xat: desa un missatge amb el consum', 'files:1', t.com('coach','select esport.xat_desa(''40000000-0000-0000-0000-000000000001'',''user'',''Ritmes AEI per a N07'',null,null,''prova'',900,0,120,0.0015)'));
select t.p('Xat: l''entrenador veu els seus missatges', 'files:1', t.com('coach','select * from esport.nereu_messages'));
select t.p('Xat: no es poden escriure missatges directament', 'error', t.com('coach','insert into esport.nereu_messages (conversation_id, role, content) values (''40000000-0000-0000-0000-000000000001'',''user'',''x'')'));
select t.p('Xat: Nereu (ChatGPT) no veu les converses', 'files:0', t.com('nereu','select * from esport.nereu_conversations'));
select t.p('Xat: Nereu no veu els missatges', 'files:0', t.com('nereu','select * from esport.nereu_messages'));
select t.p('Xat: el nedador no veu res', 'files:0', t.com('ned','select * from esport.nereu_messages'));
select t.p('Xat: amb token de ChatGPT, tampoc l''entrenador', 'files:0', t.com('coach_oauth','select * from esport.nereu_conversations'));
select t.p('Xat: Nereu no pot desar missatges', 'error', t.com('nereu','select esport.xat_desa(''40000000-0000-0000-0000-000000000001'',''user'',''x'',null,null,null,0,0,0,0)'));
select t.p('Xat: la memòria no conté converses', 'files:0', t.com('coach','select * from esport.knowledge_entries where body like ''%N07%'''));
-- Límits de consum
update esport.ai_limits set daily_requests_per_user = 2;
select t.p('Consum: 1a pregunta del dia', 'val:true', t.val('coach','esport.xat_pot_preguntar()'));
select t.p('Consum: 2a pregunta del dia', 'val:true', t.val('coach','esport.xat_pot_preguntar()'));
select t.p('Consum: la 3a supera el límit diari', 'val:false', t.val('coach','esport.xat_pot_preguntar()'));
update esport.ai_limits set daily_requests_per_user = 150, monthly_usd = 0.001;
select t.p('Consum: el sostre mensual atura l''assistent', 'val:false', t.val('coach','esport.xat_pot_preguntar()'));
select t.p('Consum: Nereu (ChatGPT) no fa servir l''API del club', 'error', t.val('nereu','esport.xat_pot_preguntar()'));
select t.p('Consum: Nereu no pot canviar els límits', 'fet:0', t.com('nereu','update esport.ai_limits set monthly_usd = 999'));
select t.p('Consum: el nedador no veu el consum', 'files:0', t.com('ned','select * from esport.ai_usage'));
update esport.ai_limits set monthly_usd = 20;

select n, case when ok then 'OK   ' else 'FALLA' end as estat, prova, esperat, obtingut from t.res order by n;
select count(*) filter (where ok) as ok, count(*) filter (where not ok) as falles, count(*) as total from t.res;
