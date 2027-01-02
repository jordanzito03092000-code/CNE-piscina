-- PROCEDIMENT 1. Recupera objectius i preferències que hi eren a la còpia i ara no hi són. Les files que hi són no es toquen, encara que siguin diferents: per a això hi ha recupera-valors.sql.
-- Abans: executar el resultat de copia-concurrencia.sql. Sense «fes» només ensenya què faria.  set cne.fes = 'si';
-- No canvia cap permís ni cap funció. No torna res d'un nedador suprimit després de la còpia.
-- Un objectiu que consta com a eliminat a l'històric tampoc no torna sol: potser es va esborrar a propòsit. Si va ser un error:  set cne.inclou = '12,15';
begin;
set local lock_timeout = '5s';
do $$ begin if to_regclass('copia.files') is null then raise exception 'FALTA_LA_COPIA'; end if; if to_regclass('public.swimmer_goal_log') is null then raise exception 'FALTA_CONCURRENCIA'; end if;
  if to_regclass('public.suprimits') is null then raise exception 'FALTA_SUPRESSIO'; end if; end $$;
lock table public.swimmer_goals, public.event_prefs in share row exclusive mode;
create temp table _r on commit drop as
  select f.taula, case f.taula when 'swimmer_goals' then j ->> 'id' else j ->> 'ev' end clau, j,
    case when exists (select 1 from public.suprimits s where s.empremta = public.empremta_clau(j ->> 'swimmer_key') and s.at > m.at) then 'NO: nedador suprimit'
      when f.taula = 'swimmer_goals' and exists (select 1 from public.swimmer_goal_log l where l.goal_id = (j ->> 'id')::bigint and l.que = 'eliminat' and l.at > m.at) and not j ->> 'id' = any (string_to_array(replace(coalesce(current_setting('cne.inclou', true), ''), ' ', ''), ','))
        then 'NO: consta com a eliminat. Si va ser un error, posa''l a cne.inclou' else 'es recupera' end que
  from copia.files f, copia.meta m where (f.taula = 'swimmer_goals' and not exists (select 1 from public.swimmer_goals g where g.id = (j ->> 'id')::bigint)) or (f.taula = 'event_prefs' and not exists (select 1 from public.event_prefs p where p.swimmer_key = j ->> 'swimmer_key' and p.ev = j ->> 'ev'));
do $$ begin if current_setting('cne.fes', true) is distinct from 'si' then return; end if;
  -- La guarda fa néixer els objectius nets, sense respostes. Aquí ha d'entrar el que hi havia: es desactiva només dins d'aquesta transacció i amb la taula tancada. Les apps continuen sense permís d'escriptura.
  alter table public.swimmer_goals disable trigger goal_guarda;
  insert into public.swimmer_goals (id, swimmer_key, kind, title, ev, target, steps, status, agreed_on, review_on, updated_at, updated_by, estat_rev, ref) overriding system value
    select g.id, g.swimmer_key, g.kind, g.title, g.ev, g.target,
      -- Les revisions pugen: cap mòbil no continua amb el que veia abans de la pèrdua. Identificadors, els que tenia; si la còpia és d'abans de la migració, de nous.
      coalesce((select jsonb_agg(x || jsonb_build_object('id', coalesce(x ->> 'id', left(replace(gen_random_uuid()::text, '-', ''), 12)), 'nr', coalesce((x ->> 'nr')::int, 0) + 1, 'er', coalesce((x ->> 'er')::int, 0) + 1) || case when x ->> 'e' = 'false' then '{"e": null, "ed": null}'::jsonb else '{}' end order by o) from jsonb_array_elements(g.steps) with ordinality q(x, o)), '[]'),
      g.status, g.agreed_on, g.review_on, g.updated_at, g.updated_by, coalesce(g.estat_rev, 0) + 1, g.ref
    from _r, jsonb_populate_record(null::public.swimmer_goals, _r.j) g where _r.taula = 'swimmer_goals' and que = 'es recupera';
  alter table public.swimmer_goals enable trigger goal_guarda;
  insert into public.event_prefs (swimmer_key, ev, prefs, updated_at, revs)
    select p.swimmer_key, p.ev, p.prefs, p.updated_at, coalesce((select jsonb_object_agg(k, coalesce(p.revs -> k, '{}') || jsonb_build_object('r', coalesce((p.revs -> k ->> 'r')::int, 0) + 1)) from (select jsonb_object_keys(p.prefs) union select jsonb_object_keys(coalesce(p.revs, '{}'))) x(k)), '{}')
    from _r, jsonb_populate_record(null::public.event_prefs, _r.j) p where _r.taula = 'event_prefs' and que = 'es recupera';
  perform setval(pg_get_serial_sequence('public.swimmer_goals', 'id'), greatest((select coalesce(max(id), 1) from public.swimmer_goals), (select last_value from public.swimmer_goals_id_seq)));
end $$;
select taula, case when taula = 'swimmer_goals' then clau else 'competició ' || clau end clau, que from _r order by 3, 1, 2;
commit;
