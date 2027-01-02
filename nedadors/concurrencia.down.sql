-- Desfà concurrencia.sql. Objectius, respostes, confirmacions i preferències es conserven, també els canvis fets mentre era aplicada.
-- L'identificador dels passos s'hi queda: cap versió de l'app el fa servir per a res si no hi ha la migració, i tornar-la a aplicar en posa un de nou.
-- S'esborren l'històric d'objectius i la llista de competicions. Abans, desa'n una còpia fora del repositori:
--   \copy (select * from public.swimmer_goal_log order by id) to 'historic-objectius.csv' csv header
-- Ordre: primer es torna a publicar la versió anterior de l'app; després, aquest fitxer.
begin;
drop trigger goal_guarda on public.swimmer_goals;
drop trigger goal_log on public.swimmer_goals;
drop trigger pref_guarda on public.event_prefs;
drop function public.goal_guarda(), public.goal_log(), public.pref_guarda(), public.goal_confirma(bigint, text, boolean), public.goal_estat(bigint, text, text), public.goal_percep(bigint, text, text), public.pref_posa(text, text, text), public.calendari_posa(jsonb), public.access_mine();
drop table public.swimmer_goal_log, public.comp_calendari;
revoke update (steps, status, updated_at) on public.swimmer_goals from authenticated;
grant update, delete on public.swimmer_goals to authenticated;
grant delete on public.event_prefs to authenticated;
-- Com a desenvolupament.sql.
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
create or replace function public.profile_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.tech_reviews where swimmer_key = old.swimmer_id;
    delete from public.swimmer_awards where swimmer_key = old.swimmer_id;
    delete from public.comp_focus where swimmer_key = old.swimmer_id;
    delete from public.event_prefs where swimmer_key = old.swimmer_id;
    delete from public.swimmer_goals where swimmer_key = old.swimmer_id;
    delete from public.coach_notes where swimmer_key = old.swimmer_id;
    delete from public.swimmer_settings where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;
commit;
