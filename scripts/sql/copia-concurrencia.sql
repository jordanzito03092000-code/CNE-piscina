-- Còpia de seguretat d'abans de concurrencia.sql: dades i definicions. NOMÉS LLEGEIX. El resultat és un altre script, que ho torna a posar.
-- S'enganxa a l'SQL Editor i es desa el resultat FORA del repositori: porta claus i objectius de menors. Es restaura després de concurrencia.down.sql.
-- Cada fila diu quines columnes porta: així també entra si la migració n'ha deixat de noves.
-- No trepitja res: les files que encara hi són es queden com estan. Comprovació: empremta.sql abans i després.
with d(o, s) as (
  select 1, '-- Còpia del ' || now() || E'\nbegin;'
  union all select 2, pg_get_functiondef(p.oid) || ';' from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('goal_percep', 'profile_cleanup', 'is_coach', 'is_head', 'can_swimmer', 'can_group', 'my_swimmer_id')
  union all select 3, format('revoke all on function %s from public, anon, authenticated;', p.oid::regprocedure::text) || coalesce((select string_agg(format(' grant execute on function %s to %I;', p.oid::regprocedure::text, a.grantee::regrole::text), '') from aclexplode(p.proacl) a where a.grantee::regrole::text in ('authenticated', 'service_role')), '')
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('goal_percep', 'profile_cleanup', 'is_coach', 'is_head', 'can_swimmer', 'can_group', 'my_swimmer_id')
  union all select 4, format('grant %s on public.%I to authenticated;', string_agg(lower(privilege_type), ', ' order by privilege_type), table_name) from information_schema.role_table_grants where table_schema = 'public' and table_name in ('swimmer_goals', 'event_prefs') and grantee = 'authenticated' group by table_name
  union all select 5, format('drop policy if exists %I on public.%I; create policy %I on public.%I for %s to %s', policyname, tablename, policyname, tablename, cmd, array_to_string(roles, ', ')) || coalesce(' using (' || qual || ')', '') || coalesce(' with check (' || with_check || ')', '') || ';'
    from pg_policies where schemaname = 'public' and tablename in ('swimmer_goals', 'event_prefs')
  union all select 6, format('insert into public.swimmer_goals (%1$s) overriding system value select %1$s from jsonb_populate_record(null::public.swimmer_goals, %2$L) on conflict do nothing;', (select string_agg(quote_ident(k), ', ' order by k) from jsonb_object_keys(to_jsonb(g)) k), to_jsonb(g)) from public.swimmer_goals g
  union all select 7, format('insert into public.event_prefs (%1$s) select %1$s from jsonb_populate_record(null::public.event_prefs, %2$L) on conflict do nothing;', (select string_agg(quote_ident(k), ', ' order by k) from jsonb_object_keys(to_jsonb(p)) k), to_jsonb(p)) from public.event_prefs p
  union all select 8, $$select setval(pg_get_serial_sequence('public.swimmer_goals', 'id'), greatest((select coalesce(max(id), 1) from public.swimmer_goals), 1));$$
  union all select 9, 'commit;'
) select string_agg(s, E'\n' order by o, s) from d;
