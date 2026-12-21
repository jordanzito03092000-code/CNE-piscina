-- Nereu · funcions públiques per a l'assistent de l'app (nereu-xat) i per a les sessions en directe.
-- ESBORRANY: projecte de proves. Depèn de 20261221120000, 20261221120100 i 20261221120200.
-- Totes són SECURITY INVOKER: els permisos els decideixen les polítiques i les funcions esport.* que criden.

create or replace function public.nereu_xat_pot_preguntar() returns boolean
language sql security invoker set search_path = '' as $$ select esport.xat_pot_preguntar() $$;

create or replace function public.nereu_xat_obre(p_titol text, p_context jsonb default null) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v uuid := gen_random_uuid();
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  insert into esport.nereu_conversations (id, title, context) values (v, left(p_titol, 120), p_context);
  return v;
end $$;

create or replace function public.nereu_xat_historial(p_conversa uuid, p_limit int default 20)
returns table (role text, content text, eines text, creat timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from (
    select m.role, m.content, m.tool_name, m.created_at from esport.nereu_messages m
     where m.conversation_id = p_conversa order by m.created_at desc limit least(greatest(p_limit, 1), 50)
  ) x order by 4 $$;

create or replace function public.nereu_xat_converses(p_limit int default 30)
returns table (id uuid, titol text, actualitzada timestamptz)
language sql stable security invoker set search_path = '' as $$
  select c.id, c.title, c.updated_at from esport.nereu_conversations c
   where not c.archived order by c.updated_at desc limit least(greatest(p_limit, 1), 100) $$;

create or replace function public.nereu_xat_desa(p_conversa uuid, p_role text, p_content text, p_tool text, p_args jsonb,
  p_model text, p_in int, p_cached int, p_out int, p_cost numeric) returns uuid
language sql security invoker set search_path = '' as $$
  select esport.xat_desa(p_conversa, p_role, p_content, p_tool, p_args, p_model, p_in, p_cached, p_out, p_cost) $$;

-- Sessions dels últims dies (entrenament en directe).
create or replace function public.nereu_sessions(p_dies int default 14)
returns table (id uuid, data date, franja text, grup text, entrenament text, volum_previst int, volum_fet int, reps_registrades bigint)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.date, s.slot, g.name, w.title, s.planned_volume_m, s.executed_volume_m,
         (select count(*) from esport.set_logs l where l.session_id = s.id and l.deleted_at is null)
    from esport.training_sessions s
    left join esport.groups g on g.id = s.group_id
    left join esport.workouts w on w.id = s.workout_id
   where s.deleted_at is null and s.date >= current_date - least(greatest(p_dies, 1), 60)
   order by s.date desc, s.created_at desc limit 30 $$;

-- Temps d'una sessió, agrupats per sèrie i nedador (temps en segons).
create or replace function public.nereu_temps_sessio(p_sessio uuid)
returns table (serie text, nedador_id uuid, nom text, distancia int, estil text, zona text, objectiu_s numeric, sortida_s numeric, temps_s numeric[])
language sql stable security invoker set search_path = '' as $$
  select l.set_label, l.swimmer_id, sw.name, l.distance, l.stroke, l.zone, max(l.target_s), max(l.send_off_s),
         array_agg(l.time_s order by l.rep_index)
    from esport.set_logs l join esport.swimmers sw on sw.id = l.swimmer_id
   where l.session_id = p_sessio and l.deleted_at is null and l.time_s is not null
   group by l.set_label, l.swimmer_id, sw.name, l.distance, l.stroke, l.zone
   order by l.set_label, sw.name $$;

revoke all on function public.nereu_xat_pot_preguntar(), public.nereu_xat_obre(text, jsonb), public.nereu_xat_historial(uuid, int),
  public.nereu_xat_converses(int), public.nereu_xat_desa(uuid,text,text,text,jsonb,text,int,int,int,numeric),
  public.nereu_sessions(int), public.nereu_temps_sessio(uuid) from public, anon;
grant execute on function public.nereu_xat_pot_preguntar(), public.nereu_xat_obre(text, jsonb), public.nereu_xat_historial(uuid, int),
  public.nereu_xat_converses(int), public.nereu_xat_desa(uuid,text,text,text,jsonb,text,int,int,int,numeric),
  public.nereu_sessions(int), public.nereu_temps_sessio(uuid) to authenticated;
