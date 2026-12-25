-- Planificació de temporada (un pla per grup). Només afegeix una taula i dues funcions; no canvia res del que ja hi ha.
-- Per desfer-ho: planificacio.down.sql. No conté dades de nedadors.
begin;

create table public.train_plans (
  id text primary key check (char_length(id) between 1 and 60),  -- mateix id que el grup d'assistència
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and pg_column_size(plan) < 300000),
  version int not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.train_plans enable row level security;
create policy "entrenadors" on public.train_plans for all to authenticated using (public.is_coach()) with check (public.is_coach());
revoke all on public.train_plans from anon;

create function public.plan_pull() returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'plan', t.plan, 'v', t.version)) from public.train_plans t), '[]'::jsonb);
end $$;

-- p_base: versió que tenia el mòbil (0 = nou). Si un altre entrenador l'ha canviat entremig, no es trepitja res i es retorna el conflicte.
create function public.plan_push(p_id text, p_plan jsonb, p_base int) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare t public.train_plans;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS'; end if;
  perform pg_advisory_xact_lock(hashtextextended('plan|' || p_id, 0));
  select * into t from public.train_plans where id = p_id;
  if not found then
    insert into public.train_plans (id, plan) values (p_id, p_plan);
    return jsonb_build_object('result', 'ok', 'v', 1);
  end if;
  if t.plan = p_plan then return jsonb_build_object('result', 'ok', 'v', t.version); end if;
  if t.version <> p_base then return jsonb_build_object('result', 'conflicte', 'plan', t.plan, 'v', t.version); end if;
  update public.train_plans set plan = p_plan, version = t.version + 1, updated_at = now(), updated_by = auth.uid() where id = p_id;
  return jsonb_build_object('result', 'ok', 'v', t.version + 1);
end $$;
revoke all on function public.plan_pull(), public.plan_push(text, jsonb, int) from public, anon;
grant execute on function public.plan_pull(), public.plan_push(text, jsonb, int) to authenticated;
commit;
