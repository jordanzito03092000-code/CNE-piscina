-- Còpia de seguretat d'objectius, preferències, accessos i els seus històrics. NOMÉS LLEGEIX. Serveix abans i després de concurrencia.sql.
-- El resultat és un altre script. Es desa FORA del repositori i xifrat: porta claus i objectius de menors. En executar-lo NO toca cap dada en ús: ho deixa tot a l'esquema «copia», on no arriba cap app.
-- Des d'allà, el que calgui, i cadascun per separat: recupera-perdudes.sql, recupera-valors.sql o restaura-completa.sql. En acabar: drop schema copia cascade;
with t(n, x) as (values (1, 'swimmer_goals'), (2, 'event_prefs'), (3, 'swimmer_goal_log'), (4, 'event_pref_log'), (5, 'comp_calendari'), (6, 'comp_calendari_log'), (7, 'suprimits'), (8, 'coach_access')),
d(o, s) as (
  select 0, E'begin;\ndrop schema if exists copia cascade; create schema copia; revoke all on schema copia from public;\ncreate table copia.files (taula text not null, j jsonb not null); create table copia.defs (o int, s text); create table copia.meta (at timestamptz, comptes jsonb);'
  union all select 1, format('insert into copia.meta values (%L, %L);', now(), (select jsonb_agg(jsonb_build_object('id', id, 'role', role) order by id) from public.profiles))
  -- En base64 perquè cap cometa ni salt de línia d'un text no espatlli la còpia.
  union all select 10 + n, format('insert into copia.files select %L, x from jsonb_array_elements(convert_from(decode(%L, ''base64''), ''UTF8'')::jsonb) x;', x,
      (xpath('/row/b/text()', query_to_xml(format('select encode(convert_to(coalesce(jsonb_agg(to_jsonb(t)), ''[]'')::text, ''UTF8''), ''base64'') b from public.%I t', x), false, true, '')))[1]::text) from t where to_regclass('public.' || x) is not null
  -- Definicions i permisos tal com eren. Es desen per consultar-les: recuperar dades no les executa mai. Vegeu torna-definicions.sql.
  union all select 50, format('insert into copia.defs values (1, %L);', pg_get_functiondef(p.oid) || ';') from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('goal_percep', 'profile_cleanup', 'is_coach', 'is_head', 'can_swimmer', 'can_group', 'my_swimmer_id')
  union all select 51, format('insert into copia.defs values (2, %L);', format('revoke all on function %s from public, anon, authenticated;', p.oid::regprocedure::text) || coalesce((select string_agg(format(' grant execute on function %s to %I;', p.oid::regprocedure::text, a.grantee::regrole::text), '') from aclexplode(p.proacl) a where a.grantee::regrole::text in ('authenticated', 'service_role')), ''))
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('goal_percep', 'profile_cleanup', 'is_coach', 'is_head', 'can_swimmer', 'can_group', 'my_swimmer_id')
  union all select 52, format('insert into copia.defs values (3, %L);', format('grant %s on public.%I to authenticated;', string_agg(lower(privilege_type), ', ' order by privilege_type), table_name)) from information_schema.role_table_grants where table_schema = 'public' and table_name in ('swimmer_goals', 'event_prefs') and grantee = 'authenticated' group by table_name
  union all select 53, format('insert into copia.defs values (4, %L);', format('drop policy if exists %I on public.%I; create policy %I on public.%I for %s to %s', policyname, tablename, policyname, tablename, cmd, array_to_string(roles, ', ')) || coalesce(' using (' || qual || ')', '') || coalesce(' with check (' || with_check || ')', '') || ';')
    from pg_policies where schemaname = 'public' and tablename in ('swimmer_goals', 'event_prefs')
  union all select 99, 'commit;'
) select string_agg(s, E'\n' order by o, s) from d;
