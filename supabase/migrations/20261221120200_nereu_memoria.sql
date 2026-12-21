-- Nereu · memòria tècnica del club, converses de l'assistent integrat i control de consum.
-- ESBORRANY: només per al projecte de proves. No s'aplica a producció sense l'aprovació de Jordan.
-- Depèn de 20261221120000_nereu_fase1.sql (esquema esport, is_coach_app, nereu_can, touch, audit).

-- ── Memòria tècnica ─────────────────────────────────────────────────────────
-- Una entrada = un criteri del club (metodologia, nomenclatura, zones...). Només les APROVADES arriben al model.
create table esport.knowledge_entries (
  id uuid primary key default gen_random_uuid(),
  area text not null check (area in ('metodologia','nomenclatura','zones','preferencies','planificacio',
                                     'objectius','analisi','decisions')),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 3 and 8000),          -- Markdown curt
  categories text[] not null default '{}',                                 -- buit = tot el club
  tags text[] not null default '{}',
  scope text not null default 'club' check (scope in ('club','entrenador')),  -- preferències personals = 'entrenador'
  owner_id uuid default auth.uid(),                                          -- per a scope 'entrenador'
  status text not null default 'esborrany' check (status in ('esborrany','aprovat','arxivat')),
  always_on boolean not null default false,       -- s'envia sempre al model (nucli: zones, nomenclatura)
  proposed_via text not null default 'app' check (proposed_via in ('app','nereu-app','nereu-chatgpt')),
  approved_by uuid, approved_at timestamptz,
  search tsvector generated always as (to_tsvector('simple', title || ' ' || body)) stored,
  created_at timestamptz not null default now(), created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid(),
  version int not null default 1, deleted_at timestamptz
);
create index knowledge_search on esport.knowledge_entries using gin (search);

-- Historial complet: cada canvi deixa la versió anterior. Es pot restaurar qualsevol versió.
create table esport.knowledge_versions (
  entry_id uuid not null references esport.knowledge_entries on delete restrict,
  version int not null,
  area text not null, title text not null, body text not null, status text not null,
  categories text[] not null, tags text[] not null,
  changed_by uuid, changed_at timestamptz not null default now(),
  primary key (entry_id, version)
);

create or replace function esport.knowledge_history() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into esport.knowledge_versions (entry_id, version, area, title, body, status, categories, tags, changed_by)
  values (old.id, old.version, old.area, old.title, old.body, old.status, old.categories, old.tags, auth.uid());
  -- Una entrada aprovada que es torna a editar perd l'aprovació fins que un entrenador la revisa.
  if new.status = 'aprovat' and (new.body <> old.body or new.title <> old.title) and new.approved_at is not distinct from old.approved_at then
    new.status := 'esborrany'; new.approved_by := null; new.approved_at := null;
  end if;
  return new;
end $$;

-- Cap dada personal a la memòria: si el text conté el nom complet d'un nedador, es rebutja.
create or replace function esport.knowledge_no_pii() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from esport.swimmers s
             where s.deleted_at is null and position(' ' in s.name) > 0
               and (lower(new.body) like '%' || lower(s.name) || '%' or lower(new.title) like '%' || lower(s.name) || '%')) then
    raise exception 'DADES_PERSONALS: la memòria tècnica no pot contenir noms de nedadors';
  end if;
  return new;
end $$;

create trigger no_pii before insert or update on esport.knowledge_entries for each row execute function esport.knowledge_no_pii();
create trigger history before update on esport.knowledge_entries for each row execute function esport.knowledge_history();
create trigger touch before update on esport.knowledge_entries for each row execute function esport.touch();
create trigger audit after insert or update or delete on esport.knowledge_entries for each row execute function esport.audit();
alter table esport.knowledge_entries enable row level security;
alter table esport.knowledge_versions enable row level security;

create policy "entrenadors llegeixen" on esport.knowledge_entries for select to authenticated
  using (esport.is_coach_app() and (scope = 'club' or owner_id = auth.uid()));
create policy "nereu llegeix les aprovades del club" on esport.knowledge_entries for select to authenticated
  using (esport.nereu_can('read') and status = 'aprovat' and scope = 'club' and deleted_at is null);
create policy "entrenadors creen" on esport.knowledge_entries for insert to authenticated
  with check (esport.is_coach_app() and (scope = 'club' or owner_id = auth.uid()));
create policy "entrenadors editen" on esport.knowledge_entries for update to authenticated
  using (esport.is_coach_app() and (scope = 'club' or owner_id = auth.uid()))
  with check (esport.is_coach_app() and (scope = 'club' or owner_id = auth.uid()));
-- Nereu (ChatGPT) només pot PROPOSAR: un esborrany del club, mai aprovat.
create policy "nereu proposa" on esport.knowledge_entries for insert to authenticated
  with check (esport.nereu_can('write') and status = 'esborrany' and scope = 'club'
              and proposed_via = 'nereu-chatgpt' and approved_by is null);
create policy "historial: entrenadors" on esport.knowledge_versions for select to authenticated using (esport.is_coach_app());

-- ── Converses de l'assistent integrat ────────────────────────────────────────
-- Privades de cada entrenador. No entren mai a la memòria ni són visibles per a Nereu (ChatGPT).
create table esport.nereu_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text check (char_length(title) <= 120),
  context jsonb,                                   -- p. ex. {"tab":"competicions","id":"fan-10628"}
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  keep_until date not null default (current_date + 180),   -- s'esborren soles passat aquest dia
  archived boolean not null default false
);
create table esport.nereu_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references esport.nereu_conversations on delete cascade,
  role text not null check (role in ('user','assistant','tool')),
  content text not null check (char_length(content) <= 20000),   -- amb pseudònims (N07), mai noms
  tool_name text, tool_args jsonb,
  model text, tokens_in int, tokens_cached int, tokens_out int, cost_usd numeric(10,5),
  created_at timestamptz not null default now()
);
alter table esport.nereu_conversations enable row level security;
alter table esport.nereu_messages enable row level security;
create policy "propietari" on esport.nereu_conversations for all to authenticated
  using (owner_id = auth.uid() and esport.is_coach_app()) with check (owner_id = auth.uid() and esport.is_coach_app());
create policy "propietari" on esport.nereu_messages for select to authenticated
  using (exists (select 1 from esport.nereu_conversations c where c.id = conversation_id and c.owner_id = auth.uid())
         and esport.is_coach_app());
-- Els missatges només els escriu la funció nereu-xat (via esport.xat_desa), no el client.

-- ── Consum i límits ─────────────────────────────────────────────────────────
create table esport.ai_limits (
  id int primary key default 1 check (id = 1),
  daily_requests_per_user int not null default 150,
  monthly_usd numeric(8,2) not null default 20.00,
  enabled boolean not null default true
);
insert into esport.ai_limits default values;
create table esport.ai_usage (
  user_id uuid not null, day date not null default current_date,
  requests int not null default 0, tokens_in bigint not null default 0, tokens_cached bigint not null default 0,
  tokens_out bigint not null default 0, cost_usd numeric(10,5) not null default 0,
  primary key (user_id, day)
);
alter table esport.ai_limits enable row level security;
alter table esport.ai_usage enable row level security;
create policy "entrenadors llegeixen" on esport.ai_limits for select to authenticated using (esport.is_coach_app());
create policy "entrenadors canvien" on esport.ai_limits for update to authenticated using (esport.is_coach_app()) with check (esport.is_coach_app());
create policy "entrenadors llegeixen" on esport.ai_usage for select to authenticated using (esport.is_coach_app());

-- Abans de cada pregunta: comprova i reserva consum. Retorna false si s'ha superat un límit.
create or replace function esport.xat_pot_preguntar() returns boolean
language plpgsql security definer set search_path = '' as $$
declare l esport.ai_limits; u int; m numeric;
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  select * into l from esport.ai_limits where id = 1;
  if not l.enabled then return false; end if;
  select coalesce(sum(requests), 0) into u from esport.ai_usage where user_id = auth.uid() and day = current_date;
  select coalesce(sum(cost_usd), 0) into m from esport.ai_usage where day >= date_trunc('month', current_date)::date;
  if u >= l.daily_requests_per_user or m >= l.monthly_usd then return false; end if;
  insert into esport.ai_usage (user_id, requests) values (auth.uid(), 1)
    on conflict (user_id, day) do update set requests = esport.ai_usage.requests + 1;
  return true;
end $$;

-- Desa un missatge i el consum real. La crida la fa nereu-xat amb la sessió de l'entrenador.
create or replace function esport.xat_desa(p_conversa uuid, p_role text, p_content text, p_tool text, p_args jsonb,
  p_model text, p_in int, p_cached int, p_out int, p_cost numeric) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  if not exists (select 1 from esport.nereu_conversations where id = p_conversa and owner_id = auth.uid()) then
    raise exception 'NO_TROBAT_O_SENSE_PERMIS';
  end if;
  insert into esport.nereu_messages (conversation_id, role, content, tool_name, tool_args, model, tokens_in, tokens_cached, tokens_out, cost_usd)
  values (p_conversa, p_role, p_content, p_tool, p_args, p_model, p_in, p_cached, p_out, p_cost) returning id into v;
  update esport.nereu_conversations set updated_at = now() where id = p_conversa;
  if coalesce(p_cost, 0) > 0 or coalesce(p_in, 0) > 0 then
    update esport.ai_usage set tokens_in = tokens_in + coalesce(p_in, 0), tokens_cached = tokens_cached + coalesce(p_cached, 0),
      tokens_out = tokens_out + coalesce(p_out, 0), cost_usd = cost_usd + coalesce(p_cost, 0)
    where user_id = auth.uid() and day = current_date;
  end if;
  return v;
end $$;

-- Esborrat automàtic de converses caducades (es pot cridar des del workflow diari).
create or replace function esport.xat_neteja() returns int
language sql security definer set search_path = '' as $$
  with d as (delete from esport.nereu_conversations where keep_until < current_date returning 1) select count(*)::int from d;
$$;

-- ── Eines per a les dues vies (MCP i app) ────────────────────────────────────
create or replace function public.nereu_memoria(p_text text default null, p_area text default null, p_categoria text default null)
returns table (id uuid, area text, titol text, text text, categories text[], aprovada_el timestamptz)
language sql stable security invoker set search_path = '' as $$
  select k.id, k.area, k.title, k.body, k.categories, k.approved_at
  from esport.knowledge_entries k
  where k.status = 'aprovat' and k.deleted_at is null
    and (p_area is null or k.area = p_area)
    and (p_categoria is null or k.categories = '{}' or p_categoria = any (k.categories))
    and (p_text is null or k.search @@ plainto_tsquery('simple', p_text) or k.title ilike '%' || p_text || '%')
  order by k.always_on desc, k.area, k.title
  limit 20;
$$;

create or replace function public.nereu_proposa_memoria(p_area text, p_titol text, p_text text, p_categories text[] default '{}')
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v uuid := gen_random_uuid();   -- sense RETURNING: Nereu no pot llegir esborranys
begin
  insert into esport.knowledge_entries (id, area, title, body, categories, status, proposed_via)
  values (v, p_area, p_titol, p_text, coalesce(p_categories, '{}'), 'esborrany',
          case when public.is_oauth_client() then 'nereu-chatgpt' else 'nereu-app' end);
  return v;
end $$;

-- Aprovar només des de l'app d'entrenador (mai des de ChatGPT ni pel model).
create or replace function esport.aprova_memoria(p_id uuid, p_versio int) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not esport.is_coach_app() then raise exception 'NOMES_ENTRENADORS'; end if;
  update esport.knowledge_entries set status = 'aprovat', approved_by = auth.uid(), approved_at = now(), version = p_versio
  where id = p_id and deleted_at is null;
  if not found then raise exception 'NO_TROBAT'; end if;
end $$;

grant select, insert, update on esport.knowledge_entries, esport.nereu_conversations to authenticated;
grant select on esport.knowledge_versions, esport.nereu_messages, esport.ai_usage, esport.ai_limits to authenticated;
grant update on esport.ai_limits to authenticated;
revoke all on function esport.knowledge_history(), esport.knowledge_no_pii(), esport.xat_neteja() from public, anon, authenticated;
revoke all on function esport.xat_pot_preguntar(), esport.xat_desa(uuid,text,text,text,jsonb,text,int,int,int,numeric),
  esport.aprova_memoria(uuid,int) from public, anon;
grant execute on function esport.xat_pot_preguntar(), esport.xat_desa(uuid,text,text,text,jsonb,text,int,int,int,numeric),
  esport.aprova_memoria(uuid,int) to authenticated;
revoke all on function public.nereu_memoria(text,text,text), public.nereu_proposa_memoria(text,text,text,text[]) from public, anon;
grant execute on function public.nereu_memoria(text,text,text), public.nereu_proposa_memoria(text,text,text,text[]) to authenticated;
