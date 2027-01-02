-- PROCEDIMENT 2. Files que hi són però amb un valor diferent del de la còpia. Primer ensenya cada diferència; després corregeix NOMÉS les que es trien, d'una en una.
-- Diferent no vol dir equivocat: des de la còpia la gent ha continuat fent servir l'app. La columna «darrer» diu qui ho va canviar i quan; si és buida, no ha quedat rastre de qui.
--   set cne.tria = 'goal:12:status;pref:<clau>:<competició>:<prova>';   -- els codis de la primera columna, separats per punt i coma
-- La correcció passa per la guarda: puja la revisió, queda a l'històric com a «administració» i cap mòbil amb la pantalla vella no la pot desfer. Un objectiu arxivat no es mou: se'n fa un de nou.
-- Un pas amb un text o un nombre de passos diferent surt com a «passos» i no es corregeix sol: cal mirar-ho.
begin;
set local lock_timeout = '5s';
do $$ begin if to_regclass('copia.files') is null then raise exception 'FALTA_LA_COPIA'; end if; end $$;
lock table public.swimmer_goals, public.event_prefs in share row exclusive mode;
create temp table _v on commit drop as
with g as (select a.id, a.swimmer_key, to_jsonb(a) ara, f.j co from copia.files f join public.swimmer_goals a on f.taula = 'swimmer_goals' and a.id = (f.j ->> 'id')::bigint),
p as (select g.*, i, g.co -> 'steps' -> i cs, g.ara -> 'steps' -> i st from g, generate_series(0, jsonb_array_length(g.ara -> 'steps') - 1) i where jsonb_array_length(g.ara -> 'steps') = jsonb_array_length(g.co -> 'steps')),
e as (select a.swimmer_key, a.ev, k, f.j -> 'prefs' ->> k co, a.prefs ->> k ara from copia.files f join public.event_prefs a on f.taula = 'event_prefs' and a.swimmer_key = f.j ->> 'swimmer_key' and a.ev = f.j ->> 'ev', lateral (select jsonb_object_keys(a.prefs) union select jsonb_object_keys(f.j -> 'prefs')) x(k))
select format('goal:%s:%s', id, c) codi, 'goal' tipus, id, null::int i, c camp, swimmer_key, null::text ev, co ->> c copia, ara ->> c ara,
    (select to_char(l.at, 'YYYY-MM-DD HH24:MI') || ' · ' || l.canal from public.swimmer_goal_log l where l.goal_id = g.id and ((c = 'status' and l.que = 'estat') or (l.que = 'dada' and l.pas = c)) order by l.id desc limit 1) darrer
  from g, unnest(array['status', 'title', 'kind', 'ev', 'target', 'agreed_on', 'review_on', 'swimmer_key']) c where co ->> c is distinct from ara ->> c
union all select format('goal:%s:passos', id), 'goal', id, null, 'passos', swimmer_key, null, co ->> 'steps', ara ->> 'steps', null from g
  where (select jsonb_agg(x -> 't' order by o) from jsonb_array_elements(co -> 'steps') with ordinality q(x, o)) is distinct from (select jsonb_agg(x -> 't' order by o) from jsonb_array_elements(ara -> 'steps') with ordinality q(x, o))
union all select format('goal:%s:%s:%s', id, st ->> 'id', c), 'pas', id, i, c, swimmer_key, null, nullif(cs ->> c, 'false'), st ->> c,
    (select to_char(l.at, 'YYYY-MM-DD HH24:MI') || ' · ' || l.canal from public.swimmer_goal_log l where l.goal_id = p.id and l.pas_id = st ->> 'id' and l.que = case c when 'n' then 'percepcio' else 'confirmacio' end order by l.id desc limit 1)
  from p, unnest(array['n', 'e']) c where cs ->> 't' = st ->> 't' and nullif(cs ->> c, 'false') is distinct from nullif(st ->> c, 'false')
union all select format('pref:%s:%s:%s', swimmer_key, ev, k), 'pref', null, null, k, swimmer_key, ev, co, ara,
    (select to_char(l.at, 'YYYY-MM-DD HH24:MI') || case when l.by is null then ' · administració' else ' · compte del nedador' end from public.event_pref_log l where l.swimmer_key = e.swimmer_key and l.ev = e.ev and l.prova = e.k order by l.id desc limit 1) from e where co is distinct from ara;
do $$ declare t text[] := array(select btrim(x) from unnest(string_to_array(coalesce(current_setting('cne.tria', true), ''), ';')) x where btrim(x) <> ''); v record; x text; begin
  foreach x in array t loop if not exists (select 1 from _v where codi = x) then raise exception 'CODI_DESCONEGUT: %', x; end if; end loop;
  for v in select * from _v where codi = any (t) loop
    if v.camp in ('passos', 'swimmer_key') and v.tipus = 'goal' then raise exception 'CAL_MIRAR_HO_A_MA: %', v.codi;
    elsif v.tipus = 'goal' then execute format('update public.swimmer_goals set %1$I = (jsonb_populate_record(null::public.swimmer_goals, jsonb_build_object(%1$L, $1))).%1$I where id = $2', v.camp) using v.copia, v.id;
    elsif v.tipus = 'pas' then update public.swimmer_goals set steps = jsonb_set(steps, array[v.i::text, v.camp], case when v.copia is null then 'null'::jsonb when v.camp = 'e' then 'true'::jsonb else to_jsonb(v.copia) end) where id = v.id;
    -- La preferència torna com era, lligada al programa amb què es va marcar: si ha canviat, la família l'haurà de repassar.
    else update public.event_prefs set prefs = case when v.copia is null then prefs - v.camp else prefs || jsonb_build_object(v.camp, v.copia) end,
        revs = revs || jsonb_build_object(v.camp, jsonb_build_object('r', coalesce((revs -> v.camp ->> 'r')::int, 0) + 1, 'v', coalesce((select (f.j #> array['revs', v.camp, 'v'])::int from copia.files f where f.taula = 'event_prefs' and f.j ->> 'swimmer_key' = v.swimmer_key and f.j ->> 'ev' = v.ev), 1))) where swimmer_key = v.swimmer_key and ev = v.ev; end if;
  end loop;
end $$;
select codi, copia, ara, darrer, case when codi = any (array(select btrim(x) from unnest(string_to_array(coalesce(current_setting('cne.tria', true), ''), ';')) x)) then 'corregit' else '' end fet from _v order by codi;
commit;
