-- Proves de les funcions públiques de l'assistent de l'app i de les sessions (20261221120300_nereu_xat_api.sql).
-- S'executen després de 10 i 11. Dades fictícies.
truncate t.res;
insert into esport.training_sessions (id, date) values ('50000000-0000-0000-0000-000000000001', current_date);
insert into esport.set_logs (session_id, swimmer_id, set_label, rep_index, distance, stroke, zone, time_s, send_off_s)
select '50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','8x100 AEI', i, 100, 'Lliure', 'AEI', 80 + i * 0.4, 105
  from generate_series(1, 8) i;
select t.p('Xat API: l''entrenador obre una conversa', 'files:1', t.com('coach','select public.nereu_xat_obre(''Prova'')'));
select t.p('Xat API: Nereu (ChatGPT) no pot obrir-ne', 'error', t.com('nereu','select public.nereu_xat_obre(''x'')'));
select t.p('Xat API: el nedador no pot obrir-ne', 'error', t.com('ned','select public.nereu_xat_obre(''x'')'));
select t.p('Xat API: amb token de ChatGPT, l''entrenador tampoc', 'error', t.com('coach_oauth','select public.nereu_xat_obre(''x'')'));
select t.p('Xat API: l''entrenador veu les seves converses', 'files+', t.com('coach','select * from public.nereu_xat_converses()'));
select t.p('Xat API: Nereu no veu cap conversa', 'files:0', t.com('nereu','select * from public.nereu_xat_converses()'));
select t.p('Xat API: historial només del propietari', 'files:0', t.com('nereu','select * from public.nereu_xat_historial(''40000000-0000-0000-0000-000000000001'')'));
select t.p('Xat API: l''entrenador pot preguntar', 'val:true', t.val('coach','public.nereu_xat_pot_preguntar()'));
select t.p('Xat API: el nedador no', 'error', t.val('ned','public.nereu_xat_pot_preguntar()'));
select t.p('Xat API: anònim no hi arriba', 'error', t.com('anon','select public.nereu_xat_pot_preguntar()'));
select t.p('Sessions: l''entrenador les veu', 'files:1', t.com('coach','select * from public.nereu_sessions()'));
select t.p('Sessions: Nereu (lectura) les veu', 'files:1', t.com('nereu','select * from public.nereu_sessions()'));
select t.p('Sessions: el nedador no', 'files:0', t.com('ned','select * from public.nereu_sessions()'));
select t.p('Sessions: temps agrupats per sèrie i nedador', 'files:1', t.com('coach','select * from public.nereu_temps_sessio(''50000000-0000-0000-0000-000000000001'')'));
select t.p('Sessions: 8 temps en ordre', 'val:8', t.val('coach','(select cardinality(temps_s) from public.nereu_temps_sessio(''50000000-0000-0000-0000-000000000001''))'));
select t.p('Sessions: Nereu revocat no veu temps', 'files:0', t.com('nereu2','select * from public.nereu_temps_sessio(''50000000-0000-0000-0000-000000000001'')'));

select n, case when ok then 'OK   ' else 'FALLA' end as estat, prova, esperat, obtingut from t.res order by n;
select count(*) filter (where ok) as ok, count(*) filter (where not ok) as falles, count(*) as total from t.res;
