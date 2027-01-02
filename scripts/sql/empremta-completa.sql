-- Empremta de CADA columna de CADA fila: identificadors, revisions, referències, dates, autors, calendari i històrics. NOMÉS LLEGEIX i no ensenya cap dada.
-- Serveix quan res no ha de canviar gens (abans i després de desfer i tornar a aplicar sense ús, o en copiar-ho a un altre projecte). empremta.sql és l'altra: diu si el contingut esportiu és el mateix encara que pugin les revisions.
-- Una línia per columna: si no quadra, diu on. Inclou taules que encara no hi són, com a «no hi és», i els comptadors d'identificadors.
with t(x) as (values ('swimmer_goals'), ('event_prefs'), ('swimmer_goal_log'), ('event_pref_log'), ('comp_calendari'), ('comp_calendari_log'), ('suprimits'), ('coach_access')),
c as (select x, column_name n from t join information_schema.columns on table_schema = 'public' and table_name = x),
v(k, h) as (select x || '.' || n, (xpath('/row/h/text()', query_to_xml(format('select count(*) || '' '' || coalesce(md5(string_agg(coalesce(md5(%1$I::text), ''nul''), '','' order by md5((to_jsonb(t))::text))), ''-'') h from public.%2$I t', n, x), false, true, '')))[1]::text from c
  union all select x || ' (fila sencera)', (xpath('/row/h/text()', query_to_xml(format('select count(*) || '' '' || coalesce(md5(string_agg(md5((to_jsonb(t))::text), '','' order by md5((to_jsonb(t))::text))), ''-'') h from public.%I t', x), false, true, '')))[1]::text from t where to_regclass('public.' || x) is not null
  union all select x, 'no hi és' from t where to_regclass('public.' || x) is null
  union all select 'pròxim id de ' || x, (select coalesce(last_value::text, '-') from pg_sequences where schemaname = 'public' and sequencename = x || '_id_seq') from t where exists (select 1 from pg_sequences where schemaname = 'public' and sequencename = x || '_id_seq'))
select k || ' ' || h from v order by 1;
