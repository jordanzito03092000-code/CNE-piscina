-- Nereu · base de coneixement esportiu (paquet «Nereu CNE v1»), context de veu del Jarvis i registre de temps per veu.
-- ESBORRANY: només per al projecte de proves. No s'aplica a producció sense l'aprovació de Jordan.
-- Depèn de 20261221120000, 20261221120100, 20261221120200 i 20261221120300.
-- Principis (00_README del paquet): documents editables i versionats (taula de memòria existent + historial),
-- una sola versió activa aprovada per secció, recuperació selectiva per tema, i escriptura només amb eines tancades.
begin;

-- ── 1. Coneixement: la memòria tècnica existent passa a acollir també els documents del paquet ────────────
-- Cada secció (##) d'un document és una entrada: es pot editar, aprovar i restaurar per separat.
alter table esport.knowledge_entries drop constraint if exists knowledge_entries_area_check;
alter table esport.knowledge_entries add constraint knowledge_entries_area_check check (area in
  ('metodologia','nomenclatura','zones','preferencies','planificacio','objectius','analisi','decisions',
   'identitat','fisiologia','entrenaments','veu'));
alter table esport.knowledge_entries
  add column if not exists doc text check (doc ~ '^[0-9]{2}_[A-Z_]+$'),          -- p. ex. 03_FISIOLOGIA_I_RITMES
  add column if not exists doc_version text check (doc_version ~ '^[0-9]+\.[0-9]+$'),   -- versió del paquet, p. ex. 1.0
  add column if not exists section_order smallint;
-- Una sola entrada viva per secció de document (les versions antigues van a knowledge_versions).
create unique index if not exists knowledge_doc_section on esport.knowledge_entries (doc, title)
  where deleted_at is null and doc is not null;

-- Nucli que va sempre al model (identitat i restriccions essencials): poques línies, aprovades.
create or replace function public.nereu_nucli()
returns table (doc text, versio text, titol text, text text)
language sql stable security invoker set search_path = '' as $$
  select k.doc, k.doc_version, k.title, k.body from esport.knowledge_entries k
   where k.status = 'aprovat' and k.deleted_at is null and k.always_on
   order by k.doc nulls last, k.section_order, k.title limit 8 $$;

-- Recuperació selectiva: les seccions aprovades més pertinents per a la consulta (cerca per paraules, en OR, ordenada).
-- No retorna esborranys: un document del paquet no arriba al model fins que un entrenador l'aprova.
create or replace function public.nereu_coneixement(p_consulta text, p_limit int default 4)
returns table (id uuid, doc text, versio text, area text, titol text, text text, rellevancia real)
language sql stable security invoker set search_path = '' as $$
  with paraules as (
    select distinct lower(m[1]) w
      from regexp_matches(coalesce(p_consulta, ''), '([[:alpha:][:digit:]]{3,})', 'g') m
     where lower(m[1]) not in ('que','amb','per','els','les','una','uns','dels','del','com','quin','quina','quins','cal',
                               'los','las','con','para','por','como','cual','este','esta','fer','fes','vull','pots')
  ), q as (select to_tsquery('simple', string_agg(quote_literal(w) || ':*', ' | ')) tq from paraules)
  select k.id, k.doc, k.doc_version, k.area, k.title, k.body, ts_rank(k.search, q.tq)
    from esport.knowledge_entries k, q
   where q.tq is not null and k.status = 'aprovat' and k.deleted_at is null and not k.always_on and k.search @@ q.tq
   order by 7 desc, k.doc, k.section_order
   limit least(greatest(coalesce(p_limit, 4), 1), 8) $$;

-- ── 2. Context estructurat de veu (07_PROTOCOL_VEU) ────────────────────────────────────────────────────
-- Per conversa i entrenador: bloc actiu, distància, estil, nedador, última operació... No es comparteix entre comptes.
create table esport.nereu_voice_context (
  conversation_id uuid primary key references esport.nereu_conversations on delete cascade,
  owner_id uuid not null default auth.uid(),
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) < 8000),
  updated_at timestamptz not null default now()
);
alter table esport.nereu_voice_context enable row level security;
create policy "propietari" on esport.nereu_voice_context for all to authenticated
  using (owner_id = auth.uid() and esport.is_coach_app()) with check (owner_id = auth.uid() and esport.is_coach_app());
grant select, insert, update on esport.nereu_voice_context to authenticated;

create or replace function public.nereu_context(p_conversa uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce((select c.state || jsonb_build_object('actualitzat', c.updated_at)
                     from esport.nereu_voice_context c where c.conversation_id = p_conversa), '{}'::jsonb) $$;

-- Desa canvis (fusiona; una clau amb valor null s'esborra). Només el propietari de la conversa.
create or replace function public.nereu_context_desa(p_conversa uuid, p_canvis jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v jsonb;
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  if not exists (select 1 from esport.nereu_conversations where id = p_conversa and owner_id = auth.uid()) then
    raise exception 'CONVERSA_NO_TROBADA'; end if;
  insert into esport.nereu_voice_context as c (conversation_id, state)
  values (p_conversa, jsonb_strip_nulls(coalesce(p_canvis, '{}')))
  on conflict (conversation_id) do update
    set state = jsonb_strip_nulls(c.state || coalesce(p_canvis, '{}')), updated_at = now()
  returning state into v;
  return v;
end $$;

-- ── 3. Operacions de veu idempotents ────────────────────────────────────────────────────────────────
-- Cada operació porta un id (generat per l'app o derivat de la petició). Repetir-la retorna el mateix resultat.
create table esport.nereu_ops (
  op_id uuid primary key,
  owner_id uuid not null default auth.uid(),
  kind text not null check (kind in ('registra_temps','corregeix_temps','peticio')),
  result jsonb not null,
  created_at timestamptz not null default now()
);
alter table esport.nereu_ops enable row level security;
create policy "propietari" on esport.nereu_ops for all to authenticated
  using (owner_id = auth.uid() and esport.is_coach_app()) with check (owner_id = auth.uid() and esport.is_coach_app());
grant select, insert on esport.nereu_ops to authenticated;

-- Resposta desada d'una petició al xat (si l'app torna a enviar la mateixa petició després d'un tall, no es repeteix res).
create or replace function public.nereu_peticio(p_id uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select o.result from esport.nereu_ops o where o.op_id = p_id and o.kind = 'peticio' $$;
create or replace function public.nereu_peticio_desa(p_id uuid, p_resposta jsonb) returns void
language sql security invoker set search_path = '' as $$
  insert into esport.nereu_ops (op_id, kind, result) values (p_id, 'peticio', p_resposta) on conflict do nothing $$;

-- Sessió de veu del dia de l'entrenador (sense grup): s'hi pengen els temps dictats.
create or replace function esport.sessio_veu(p_pool text) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v uuid;
begin
  select s.id into v from esport.training_sessions s
   where s.created_by = auth.uid() and s.date = current_date and s.group_id is null and s.deleted_at is null
     and s.pool = coalesce(p_pool, '25 m')
   order by s.created_at limit 1;
  if v is null then
    insert into esport.training_sessions (date, pool) values (current_date, coalesce(p_pool, '25 m')) returning id into v;
  end if;
  return v;
end $$;

-- Registra temps dictats (esborrany de sessió, origen «veu»). Valida que siguin plausibles per a la distància.
create or replace function public.nereu_registra_temps(p_op uuid, p_nedador uuid, p_serie text, p_distancia int,
  p_temps numeric[], p_estil text default null, p_zona text default null, p_sortida numeric default null,
  p_piscina text default '25 m') returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare r jsonb; v_s uuid; v_ini int; t numeric; i int := 0; reps jsonb := '[]';
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  select o.result into r from esport.nereu_ops o where o.op_id = p_op;
  if found then return r || '{"repetida":true}'; end if;
  if p_temps is null or cardinality(p_temps) not between 1 and 60 then raise exception 'TEMPS_BUITS'; end if;
  if p_distancia not between 10 and 3000 then raise exception 'DISTANCIA_NO_VALIDA'; end if;
  foreach t in array p_temps loop
    if t is null or t < p_distancia / 25.0 * 9 or t > p_distancia / 25.0 * 45 then
      raise exception 'TEMPS_NO_PLAUSIBLE: % s per a % m', t, p_distancia; end if;
  end loop;
  if not exists (select 1 from esport.swimmers where id = p_nedador and deleted_at is null) then raise exception 'NEDADOR_NO_TROBAT'; end if;
  v_s := esport.sessio_veu(p_piscina);
  select coalesce(max(l.rep_index), 0) into v_ini from esport.set_logs l
   where l.session_id = v_s and l.swimmer_id = p_nedador and l.set_label = left(p_serie, 120) and l.deleted_at is null;
  foreach t in array p_temps loop
    i := i + 1;
    insert into esport.set_logs (session_id, swimmer_id, set_label, rep_index, distance, stroke, zone, time_s, send_off_s, entry)
    values (v_s, p_nedador, left(p_serie, 120), v_ini + i, p_distancia, p_estil, p_zona, round(t, 2), p_sortida, 'veu');
    reps := reps || jsonb_build_object('rep', v_ini + i, 'temps_s', round(t, 2));
  end loop;
  r := jsonb_build_object('estat', 'desat', 'desats', i, 'sessio', v_s, 'serie', p_serie, 'reps', reps,
                          'mitjana_s', round((select avg(x) from unnest(p_temps) x), 2));
  insert into esport.nereu_ops (op_id, kind, result) values (p_op, 'registra_temps', r);
  return r;
end $$;

-- Corregeix un temps (per defecte, l'últim registrat d'aquest nedador avui per aquest entrenador). Desa abans/després.
-- Un temps ja sincronitzat des d'un altre dispositiu (version > 1) demana confirmació explícita.
create or replace function public.nereu_corregeix_temps(p_op uuid, p_nedador uuid, p_temps numeric,
  p_serie text default null, p_rep int default null, p_confirmat boolean default false) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare r jsonb; l esport.set_logs;
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  select o.result into r from esport.nereu_ops o where o.op_id = p_op;
  if found then return r || '{"repetida":true}'; end if;
  select x.* into l from esport.set_logs x join esport.training_sessions s on s.id = x.session_id
   where x.swimmer_id = p_nedador and x.deleted_at is null and s.date = current_date and x.created_by = auth.uid()
     and (p_serie is null or x.set_label = p_serie) and (p_rep is null or x.rep_index = p_rep)
   order by x.created_at desc, x.rep_index desc limit 1;
  if not found then raise exception 'CAP_TEMPS_PER_CORREGIR'; end if;
  if p_temps < l.distance / 25.0 * 9 or p_temps > l.distance / 25.0 * 45 then
    raise exception 'TEMPS_NO_PLAUSIBLE: % s per a % m', p_temps, l.distance; end if;
  if l.version > 1 and not p_confirmat then
    return jsonb_build_object('estat', 'cal_confirmar', 'motiu', 'Aquest temps ja s''havia modificat o sincronitzat',
                              'serie', l.set_label, 'rep', l.rep_index, 'abans_s', l.time_s, 'proposat_s', p_temps);
  end if;
  update esport.set_logs set time_s = round(p_temps, 2) where id = l.id;   -- el registre d'activitat guarda l'abans
  r := jsonb_build_object('estat', 'corregit', 'serie', l.set_label, 'rep', l.rep_index, 'abans_s', l.time_s, 'despres_s', round(p_temps, 2));
  insert into esport.nereu_ops (op_id, kind, result) values (p_op, 'corregeix_temps', r);
  return r;
end $$;

revoke all on function esport.sessio_veu(text) from public, anon;
grant execute on function esport.sessio_veu(text) to authenticated;
revoke all on function public.nereu_nucli(), public.nereu_coneixement(text, int), public.nereu_context(uuid),
  public.nereu_context_desa(uuid, jsonb), public.nereu_peticio(uuid), public.nereu_peticio_desa(uuid, jsonb),
  public.nereu_registra_temps(uuid, uuid, text, int, numeric[], text, text, numeric, text),
  public.nereu_corregeix_temps(uuid, uuid, numeric, text, int, boolean) from public, anon;
grant execute on function public.nereu_nucli(), public.nereu_coneixement(text, int), public.nereu_context(uuid),
  public.nereu_context_desa(uuid, jsonb), public.nereu_peticio(uuid), public.nereu_peticio_desa(uuid, jsonb),
  public.nereu_registra_temps(uuid, uuid, text, int, numeric[], text, text, numeric, text),
  public.nereu_corregeix_temps(uuid, uuid, numeric, text, int, boolean) to authenticated;
commit;
