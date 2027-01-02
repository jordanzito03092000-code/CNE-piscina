-- PROCEDIMENT 3. Excepcional: objectius i preferències tornen SENCERS al moment de la còpia. Es perd el que s'hi ha fet després. Només si 1 i 2 no serveixen, i amb autorització expressa.
-- Sense «restaura» només diu quantes files canviarien i quants canvis posteriors es perdrien.  set cne.restaura = 'si';
-- Què NO fa: no toca permisos, funcions ni polítiques; no torna cap nedador suprimit; no esborra l'històric. El que hi havia abans queda a copia.abans_goals i copia.abans_prefs fins que s'esborri l'esquema.
-- Per a una còpia de tota la base feta per Supabase, després cal tanca-despres.sql: aquella sí que torna comptes, accessos i permisos antics.
begin;
set local lock_timeout = '5s';
do $$ begin if to_regclass('copia.files') is null then raise exception 'FALTA_LA_COPIA'; end if; if to_regclass('public.suprimits') is null then raise exception 'FALTA_SUPRESSIO'; end if;
  if not exists (select 1 from pg_trigger where tgname = 'goal_guarda') then raise exception 'FALTA_CONCURRENCIA'; end if; end $$;
lock table public.swimmer_goals, public.event_prefs in access exclusive mode;
create temp table _b on commit drop as select f.taula, f.j from copia.files f, copia.meta m where f.taula in ('swimmer_goals', 'event_prefs') and not exists (select 1 from public.suprimits s where s.empremta = public.empremta_clau(f.j ->> 'swimmer_key') and s.at > m.at);
create temp table _q on commit drop as select 'objectius ara' que, (select count(*) from public.swimmer_goals) n union all select 'objectius a la còpia', (select count(*) from _b where taula = 'swimmer_goals') union all select 'preferències ara', (select count(*) from public.event_prefs) union all select 'preferències a la còpia', (select count(*) from _b where taula = 'event_prefs')
  union all select 'files de suprimits que no tornen', (select count(*) from copia.files where taula in ('swimmer_goals', 'event_prefs')) - (select count(*) from _b)
  union all select 'canvis posteriors a la còpia que es perden', (select count(*) from public.swimmer_goal_log l, copia.meta m where l.at > m.at) + (select count(*) from public.event_pref_log l, copia.meta m where l.at > m.at);
do $$ declare rg int; begin if current_setting('cne.restaura', true) is distinct from 'si' then return; end if;
  drop table if exists copia.abans_goals, copia.abans_prefs; create table copia.abans_goals as table public.swimmer_goals; create table copia.abans_prefs as table public.event_prefs;
  delete from public.swimmer_goals; delete from public.event_prefs;
  alter table public.swimmer_goals disable trigger goal_guarda;
  -- Cada revisió queda per sobre de la de la còpia i de la que hi havia ara: cap mòbil, tingui la pantalla que tingui, no hi pot escriure sense tornar a mirar.
  insert into public.swimmer_goals (id, swimmer_key, kind, title, ev, target, steps, status, agreed_on, review_on, updated_at, updated_by, estat_rev, ref) overriding system value
    select g.id, g.swimmer_key, g.kind, g.title, g.ev, g.target, coalesce((select jsonb_agg(x || jsonb_build_object('id', coalesce(x ->> 'id', left(replace(gen_random_uuid()::text, '-', ''), 12)),
          'nr', 1 + greatest(coalesce((x ->> 'nr')::int, 0), (select coalesce(max((y ->> 'nr')::int), 0) from copia.abans_goals a, jsonb_array_elements(a.steps) y where a.id = g.id)), 'er', 1 + greatest(coalesce((x ->> 'er')::int, 0), (select coalesce(max((y ->> 'er')::int), 0) from copia.abans_goals a, jsonb_array_elements(a.steps) y where a.id = g.id)))
          || case when x ->> 'e' = 'false' then '{"e": null, "ed": null}'::jsonb else '{}' end order by o) from jsonb_array_elements(g.steps) with ordinality q(x, o)), '[]'),
      g.status, g.agreed_on, g.review_on, g.updated_at, g.updated_by, 1 + greatest(coalesce(g.estat_rev, 0), (select coalesce(max(a.estat_rev), 0) from copia.abans_goals a where a.id = g.id)), g.ref
    from _b, jsonb_populate_record(null::public.swimmer_goals, _b.j) g where _b.taula = 'swimmer_goals';
  alter table public.swimmer_goals enable trigger goal_guarda;
  insert into public.event_prefs (swimmer_key, ev, prefs, updated_at, revs)
    select p.swimmer_key, p.ev, p.prefs, p.updated_at, coalesce((select jsonb_object_agg(k, coalesce(p.revs -> k, '{}') || jsonb_build_object('r', 1 + greatest(coalesce((p.revs -> k ->> 'r')::int, 0), coalesce((select (a.revs -> k ->> 'r')::int from copia.abans_prefs a where a.swimmer_key = p.swimmer_key and a.ev = p.ev), 0))))
        from (select jsonb_object_keys(p.prefs) union select jsonb_object_keys(coalesce(p.revs, '{}')) union select jsonb_object_keys(a.revs) from copia.abans_prefs a where a.swimmer_key = p.swimmer_key and a.ev = p.ev) x(k)), '{}')
    from _b, jsonb_populate_record(null::public.event_prefs, _b.j) p where _b.taula = 'event_prefs';
  perform setval(pg_get_serial_sequence('public.swimmer_goals', 'id'), greatest((select coalesce(max(id), 1) from public.swimmer_goals), (select last_value from public.swimmer_goals_id_seq)));
  if has_table_privilege('authenticated', 'public.swimmer_goals', 'insert, update, delete') or has_table_privilege('authenticated', 'public.event_prefs', 'insert, update, delete') then raise exception 'ESCRIPTURA_OBERTA'; end if;
end $$;
select * from _q;
commit;
