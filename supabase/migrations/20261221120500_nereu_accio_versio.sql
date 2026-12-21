-- Nereu · una confirmació només val per a la versió que es va preparar (prova T25 del paquet de coneixement 1.0).
-- ESBORRANY: només per al projecte de proves. No s'aplica a producció sense l'aprovació de Jordan.
-- Abans: pending_actions guardava només l'id. Si l'esborrany canviava entre «prepara» i «confirma», es publicava la versió nova
-- sense que ningú l'hagués vist. Ara la versió es grava sola en preparar (també si s'insereix directament) i es comprova en executar.
begin;
create or replace function esport.versio_actual(p_tool text, p_id uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case
    when p_tool in ('publica_entrenament','arxiva_entrenament') then (select version from esport.workouts where id = p_id)
    when p_tool = 'publica_assignacio' then (select version from esport.workout_assignments where id = p_id)
    when p_tool = 'publica_cicle' then (select version from esport.cycles where id = p_id)
    when p_tool = 'oficialitza_resultat' then (select version from esport.results where id = p_id) end $$;
revoke all on function esport.versio_actual(text, uuid) from public, anon, authenticated;

create or replace function esport.pending_actions_versio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Sempre la del servidor: el client no pot posar-hi una versió inventada.
  new.payload := coalesce(new.payload, '{}'::jsonb) || jsonb_build_object('versio', esport.versio_actual(new.tool, (new.payload ->> 'id')::uuid));
  return new;
end $$;
drop trigger if exists pending_actions_versio on esport.pending_actions;
create trigger pending_actions_versio before insert on esport.pending_actions for each row execute function esport.pending_actions_versio();

create or replace function esport.run_action(a esport.pending_actions) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := (a.payload ->> 'id')::uuid; n int;
begin
  if a.payload ? 'versio' and esport.versio_actual(a.tool, v_id) is distinct from (a.payload ->> 'versio')::int then
    raise exception 'VERSIO_CANVIADA: l''element ha canviat des que es va preparar l''acció; cal tornar-la a preparar i confirmar';
  end if;
  case a.tool
    when 'publica_entrenament' then
      update esport.workouts set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'publica_assignacio' then
      update esport.workout_assignments set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'publica_cicle' then
      update esport.cycles set status = 'publicat', version = version where id = v_id and deleted_at is null and status = 'esborrany';
    when 'oficialitza_resultat' then
      update esport.results set status = 'oficial', version = version where id = v_id and deleted_at is null and status = 'pendent';
    when 'arxiva_entrenament' then
      update esport.workouts set deleted_at = now(), version = version where id = v_id and deleted_at is null;
    else raise exception 'ACCIO_DESCONEGUDA';
  end case;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'RES_A_FER: l''element no existeix o ja no és esborrany'; end if;
  return a.tool;
end $$;
revoke all on function esport.run_action(esport.pending_actions) from public, anon, authenticated;
commit;
