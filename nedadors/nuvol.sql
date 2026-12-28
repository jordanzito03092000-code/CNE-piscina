-- Sincronització amb versions (2026-12-28). Cal acces.sql abans. No toca cap taula existent. Per desfer-ho: nuvol.down.sql.
-- 'ned': fitxa del nedador (ritmes, marques a mà, proves previstes), compartida entre els entrenadors que el porten.
-- 'own' (entrenaments propis) i 'live' (sessions en directe): només del compte que els ha creat.
begin;
create table public.sync_docs (
  kind text not null check (kind in ('ned', 'own', 'live')),
  owner uuid not null,                      -- 'ned': sempre zeros; 'own' i 'live': el compte
  id text not null check (char_length(id) between 1 and 80),
  data jsonb check (data is null or (jsonb_typeof(data) = 'object' and pg_column_size(data) < 200000)),
  version int not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (kind, owner, id)
);
create index on public.sync_docs (updated_at);
alter table public.sync_docs enable row level security;
revoke all on public.sync_docs from anon, authenticated;
grant select, insert, update on public.sync_docs to authenticated;
create policy "fitxes dels meus nedadors i dades propies" on public.sync_docs for all to authenticated
  using (case when kind = 'ned' then public.can_swimmer(id) else owner = auth.uid() and public.is_coach() end)
  with check (case when kind = 'ned' then public.can_swimmer(id) and owner = '00000000-0000-0000-0000-000000000000' else owner = auth.uid() and public.is_coach() end);

-- Desa si la versió és la que tenia el mòbil. Enviar dues vegades el mateix no fa res. p_data null = esborrada.
create function public.sync_push(p_kind text, p_id text, p_data jsonb, p_base int) returns jsonb
language plpgsql set search_path = '' as $$
declare r public.sync_docs; o uuid := case when p_kind = 'ned' then '00000000-0000-0000-0000-000000000000'::uuid else auth.uid() end;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  p_data := nullif(p_data, 'null'::jsonb);
  if p_kind = 'ned' and not public.can_swimmer(p_id) then return jsonb_build_object('result', 'prohibit'); end if;
  perform pg_advisory_xact_lock(hashtextextended('sync|' || p_kind || '|' || o || '|' || p_id, 0));
  select * into r from public.sync_docs where kind = p_kind and owner = o and id = p_id;
  if not found then
    if p_data is null then return jsonb_build_object('result', 'ok', 'v', 0); end if;
    insert into public.sync_docs (kind, owner, id, data) values (p_kind, o, p_id, p_data);
    return jsonb_build_object('result', 'ok', 'v', 1);
  end if;
  if r.data is not distinct from p_data then return jsonb_build_object('result', 'ok', 'v', r.version); end if;
  if r.version <> p_base then return jsonb_build_object('result', 'conflicte', 'v', r.version, 'data', r.data); end if;
  update public.sync_docs set data = p_data, version = r.version + 1, updated_at = clock_timestamp(), updated_by = auth.uid() where kind = p_kind and owner = o and id = p_id;
  return jsonb_build_object('result', 'ok', 'v', r.version + 1);
end $$;
create function public.sync_pull(p_since timestamptz default null) returns jsonb language plpgsql stable set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  return jsonb_build_object('now', now(), 'rows', coalesce((select jsonb_agg(jsonb_build_object('kind', d.kind, 'id', d.id, 'data', d.data, 'deleted', d.data is null, 'v', d.version))
    from public.sync_docs d where p_since is null or d.updated_at >= p_since), '[]'));
end $$;
revoke all on function public.sync_push(text, text, jsonb, int), public.sync_pull(timestamptz) from public, anon;
grant execute on function public.sync_push(text, text, jsonb, int), public.sync_pull(timestamptz) to authenticated;

-- Dret de supressió: en esborrar el compte d'un entrenador, marxen les seves dades pròpies.
create function public.sync_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin delete from public.sync_docs where owner = old.id; return null; end $$;
create trigger sync_cleanup after delete on public.profiles for each row execute function public.sync_cleanup();
revoke all on function public.sync_cleanup() from public, anon, authenticated;
commit;
