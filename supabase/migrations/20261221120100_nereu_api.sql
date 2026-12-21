-- Nereu · funcions que crida el servidor MCP (nereu-mcp). Totes són SECURITY INVOKER: s'executen amb el
-- compte que ha iniciat sessió i, per tant, passen per les polítiques RLS de l'esquema esport.
-- Només retornen dades esportives: mai benestar, notes, contactes ni dades administratives.
begin;

-- Categoria oficial de la temporada (normativa FCN / Lliga Andorrana 2026-27): edat = any final de temporada − any de naixement.
create or replace function esport.category(p_birth_year int, p_season_end int default 2027) returns text
language sql immutable set search_path = '' as $$
  select case when p_birth_year is null then null
    when p_season_end - p_birth_year <= 9 then 'Prebenjamí' when p_season_end - p_birth_year <= 11 then 'Benjamí'
    when p_season_end - p_birth_year <= 13 then 'Aleví' when p_season_end - p_birth_year <= 15 then 'Infantil'
    when p_season_end - p_birth_year <= 18 then 'Júnior' else 'Absolut' end $$;

create or replace function public.nereu_whoami() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('nom', p.name, 'rol', p.role,
    'pot_llegir', esport.nereu_can('read'), 'pot_escriure', esport.nereu_can('write'), 'pot_publicar', esport.nereu_can('publish'))
  from public.profiles p where p.id = auth.uid() $$;

create or replace function public.nereu_nedadors(p_categoria text default null, p_grup text default null)
returns table (id uuid, nom text, any_naixement int, sexe text, categoria text, grups text[])
language sql stable security invoker set search_path = '' as $$
  select s.id, s.name, s.birth_year, s.sex, esport.category(s.birth_year),
         coalesce(array_agg(g.name order by g.name) filter (where g.id is not null), '{}')
    from esport.swimmers s
    left join esport.group_members m on m.swimmer_id = s.id and m.deleted_at is null and (m.to_date is null or m.to_date >= current_date)
    left join esport.groups g on g.id = m.group_id and g.deleted_at is null
   where s.deleted_at is null and s.active
     and (p_categoria is null or esport.category(s.birth_year) = p_categoria)
   group by s.id
  having p_grup is null or bool_or(g.name ilike '%' || p_grup || '%')
   order by s.name $$;

create or replace function public.nereu_millors_marques(p_nedador uuid)
returns table (piscina text, estil text, distancia int, temps numeric, data date, competicio text)
language sql stable security invoker set search_path = '' as $$
  select b.pool, b.stroke, b.distance, b.time_s, b.date, b.comp_title from esport.v_best_marks b
   where b.swimmer_id = p_nedador order by b.pool, b.stroke, b.distance $$;

create or replace function public.nereu_historial(p_nedador uuid, p_estil text default null, p_distancia int default null)
returns table (data date, competicio text, piscina text, estil text, distancia int, temps numeric, estat text, millor_marca boolean)
language sql stable security invoker set search_path = '' as $$
  select r.date, r.comp_title, r.pool, r.stroke, r.distance, r.time_s, r.status,
         r.status = 'oficial' and r.time_s < coalesce((select min(r2.time_s) from esport.results r2
            where r2.swimmer_id = r.swimmer_id and r2.pool = r.pool and r2.stroke = r.stroke and r2.distance = r.distance
              and r2.status = 'oficial' and r2.deleted_at is null and r2.date < r.date), 'infinity')
    from esport.results r
   where r.swimmer_id = p_nedador and r.deleted_at is null
     and (p_estil is null or r.stroke = p_estil) and (p_distancia is null or r.distance = p_distancia)
   order by r.date desc, r.stroke, r.distance $$;

create or replace function public.nereu_calendari(p_des_de date default current_date, p_fins date default null)
returns table (id text, titol text, inici date, final date, ciutat text, piscina text, enllac text)
language sql stable security invoker set search_path = '' as $$
  select c.id, c.title, c.start_date, c.end_date, c.city, c.pool, c.url from esport.competitions c
   where c.deleted_at is null and coalesce(c.end_date, c.start_date) >= p_des_de and (p_fins is null or c.start_date <= p_fins)
   order by c.start_date $$;

create or replace function public.nereu_entrenaments(p_text text default null, p_zona text default null, p_estil text default null,
  p_categoria text default null, p_volum_min int default null, p_volum_max int default null, p_limit int default 20)
returns table (id uuid, titol text, zona text, estil text, volum_m int, categories text[], origen text, estat text, text_sessio text)
language sql stable security invoker set search_path = '' as $$
  select w.id, w.title, w.main_zone, w.style, w.volume_m, w.categories, w.origin, w.status, w.body from esport.workouts w
   where w.deleted_at is null
     and (p_text is null or w.title ilike '%' || p_text || '%' or w.body ilike '%' || p_text || '%')
     and (p_zona is null or w.main_zone = p_zona) and (p_estil is null or w.style = p_estil)
     and (p_categoria is null or cardinality(w.categories) = 0 or p_categoria = any(w.categories))
     and (p_volum_min is null or w.volume_m >= p_volum_min) and (p_volum_max is null or w.volume_m <= p_volum_max)
   order by w.status = 'publicat' desc, w.updated_at desc limit least(greatest(p_limit, 1), 50) $$;

-- Crea o edita un ESBORRANY d'entrenament de Nereu. Les polítiques RLS impedeixen qualsevol altra cosa.
create or replace function public.nereu_desa_esborrany(p_titol text, p_text text, p_volum_m int, p_zona text, p_estil text,
  p_categories text[] default '{}', p_id uuid default null, p_versio int default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare r esport.workouts;
begin
  if p_id is null then
    insert into esport.workouts (title, body, volume_m, main_zone, style, categories, origin, status)
    values (p_titol, p_text, p_volum_m, p_zona, p_estil, coalesce(p_categories, '{}'), 'nereu', 'esborrany') returning * into r;
  else
    update esport.workouts set title = p_titol, body = p_text, volume_m = p_volum_m, main_zone = p_zona, style = p_estil,
           categories = coalesce(p_categories, '{}'), version = coalesce(p_versio, version)
     where id = p_id returning * into r;
    if not found then raise exception 'NO_TROBAT_O_SENSE_PERMIS: només es poden editar esborranys propis'; end if;
  end if;
  return jsonb_build_object('id', r.id, 'versio', r.version, 'estat', r.status, 'titol', r.title, 'volum_m', r.volume_m);
end $$;

-- Prepara una acció sensible. Retorna l'id que s'ha de confirmar amb nereu_confirma.
create or replace function public.nereu_prepara_accio(p_accio text, p_id uuid, p_resum text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare a esport.pending_actions;
begin
  if p_accio not in ('publica_entrenament','publica_assignacio','publica_cicle','oficialitza_resultat','arxiva_entrenament') then
    raise exception 'ACCIO_NO_PERMESA';
  end if;
  insert into esport.pending_actions (tool, payload, summary) values (p_accio, jsonb_build_object('id', p_id), p_resum) returning * into a;
  return jsonb_build_object('accio_id', a.id, 'caduca', a.expires_at, 'resum', a.summary);
end $$;

create or replace function public.nereu_confirma(p_accio_id uuid) returns text
language sql volatile security invoker set search_path = '' as $$ select esport.nereu_confirm(p_accio_id) $$;

revoke execute on function public.nereu_whoami(), public.nereu_nedadors(text, text), public.nereu_millors_marques(uuid),
  public.nereu_historial(uuid, text, int), public.nereu_calendari(date, date),
  public.nereu_entrenaments(text, text, text, text, int, int, int),
  public.nereu_desa_esborrany(text, text, int, text, text, text[], uuid, int),
  public.nereu_prepara_accio(text, uuid, text), public.nereu_confirma(uuid) from public, anon;
grant execute on function public.nereu_whoami(), public.nereu_nedadors(text, text), public.nereu_millors_marques(uuid),
  public.nereu_historial(uuid, text, int), public.nereu_calendari(date, date),
  public.nereu_entrenaments(text, text, text, text, int, int, int),
  public.nereu_desa_esborrany(text, text, int, text, text, text[], uuid, int),
  public.nereu_prepara_accio(text, uuid, text), public.nereu_confirma(uuid) to authenticated;
grant execute on function esport.category(int, int) to authenticated;

commit;
