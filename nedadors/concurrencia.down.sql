-- Torna enrere concurrencia.sql SENSE esborrar res: es conserven objectius, respostes, confirmacions, preferències, calendari i tot l'històric, també el que s'ha fet mentrestant.
-- ATENCIÓ: torna a obrir les escriptures directes, i amb elles el problema que la migració corregeix. Abans de fer-ho, CONCURRENCIA.md, «Si alguna cosa va malament»:
-- gairebé sempre n'hi ha prou de publicar una correcció, o l'app anterior, que llegeix però no escriu. Per això cal dir-ho expressament, a la mateixa pestanya:
--   set cne.reobre_escriptures = 'si';
-- L'històric es continua omplint: si una app antiga trepitja una resposta, hi queda el valor d'abans i es pot recuperar.
begin;
set local lock_timeout = '5s';
do $$ begin if current_setting('cne.reobre_escriptures', true) is distinct from 'si' then raise exception 'LLEGEIX_CONCURRENCIA_MD'; end if; end $$;
lock table public.swimmer_goals, public.event_prefs in share row exclusive mode;
drop trigger goal_guarda on public.swimmer_goals;
drop function public.goal_guarda(), public.goal_crea(uuid, text, text, text, text, numeric, jsonb, date), public.goal_confirma(bigint, text, boolean, int), public.goal_estat(bigint, text, int), public.goal_percep(bigint, text, text, int),
  public.pref_posa(text, text, text, int, int), public.pref_mante(text, text, text, int, int), public.pref_resposta(text, text, text), public.calendari_veu(), public.compte_ferm(), public.prefs_meves(), public.calendari_posa(timestamptz, jsonb), public.calendari_estat(text, text, int), public.access_mine();
grant insert, update, delete on public.swimmer_goals, public.event_prefs to authenticated;
revoke select on public.swimmer_goal_log from authenticated;              -- cap app antiga no el llegeix; només l'administració
-- Com a desenvolupament.sql. profile_cleanup() es queda com està: també esborra l'històric quan marxa l'últim compte.
create or replace function public.goal_percep(p_id bigint, p_step int, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); g public.swimmer_goals;
begin
  if k is null then raise exception 'SENSE_FITXA'; end if;
  if p_val is not null and p_val not in ('si','mig','no') then raise exception 'VALOR'; end if;
  select * into g from public.swimmer_goals where id = p_id and swimmer_key = k and status = 'actiu' for update;
  if not found then raise exception 'NO_TROBAT'; end if;
  if p_step < 0 or p_step >= jsonb_array_length(g.steps) then raise exception 'PAS'; end if;
  update public.swimmer_goals set steps = jsonb_set(steps, array[p_step::text], (steps -> p_step) || jsonb_build_object('n', p_val, 'nd', current_date)), updated_at = now()
    where id = p_id returning * into g;
  return g.steps;
end $$;
revoke all on function public.goal_percep(bigint, int, text) from public, anon;
grant execute on function public.goal_percep(bigint, int, text) to authenticated;
commit;
