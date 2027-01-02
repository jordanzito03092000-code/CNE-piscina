-- PROPOSTA (2027-01-02). NO aplicada. Va després de concurrencia.sql. Cal l'autorització expressa de l'entrenador responsable i el vistiplau del responsable de protecció de dades.
-- Què fa: 1) recorda quins nedadors s'han suprimit, perquè una còpia restaurada o una importació no els torni; 2) ajunta en una sola operació el que SUPRESSIO.md demana esborrar a la base.
-- No esborra res en aplicar-la. Cap app hi arriba: ni el registre ni la funció. S'executa des de l'administració, mai des d'un botó. Procediment: SUPRESSIO.md.
begin;
-- empremta: resum de la clau, no la clau. Ningú no hi llegeix cap nom, però qui ja té la clau pot comprovar si hi és: continua sent una dada personal, seudonimitzada. Quant es conserva ho diu el responsable.
create table if not exists public.suprimits (
  empremta text not null, motiu text not null check (motiu in ('compte', 'supressio')),   -- compte: s'ha esborrat l'últim compte. supressio: s'ha demanat esborrar-ho tot.
  at timestamptz not null default clock_timestamp(), primary key (empremta, motiu));
alter table public.suprimits enable row level security;
revoke all on public.suprimits from public, anon, authenticated;
create or replace function public.empremta_clau(p_key text) returns text language sql immutable set search_path = '' as $$ select encode(sha256(convert_to('cne|' || p_key, 'UTF8')), 'hex') $$;

create or replace function public.apunta_suprimit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is null then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended('suprimeix' || chr(31) || old.swimmer_id, 0));   -- el mateix pany que profile_cleanup
  if not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    insert into public.suprimits (empremta, motiu) values (public.empremta_clau(old.swimmer_id), 'compte') on conflict (empremta, motiu) do update set at = excluded.at; end if;
  return null;
end $$;
drop trigger if exists suprimit_apunta on public.profiles;
create trigger suprimit_apunta after delete on public.profiles for each row execute function public.apunta_suprimit();

-- Esborra un nedador de la base, en una sola transacció. Torna quantes files ha tret de cada lloc. p_conserva: taules que el responsable ha decidit conservar, amb el motiu apuntat fora.
-- No toca: text lliure (notes anònimes, informació de competicions), sessions en directe, plans, el magatzem de PDF ni res de fora de la base. L'inventari d'abans i de després diu on queda.
create or replace function public.suprimeix_nedador(p_key text, p_conserva text[] default '{}') returns table (lloc text, files int) language plpgsql security definer set search_path = '' as $$
declare t text; n int; e text := public.empremta_clau(p_key);
begin
  if auth.uid() is not null then raise exception 'NOMES_ADMINISTRACIO' using errcode = '42501'; end if;
  if coalesce(btrim(p_key), '') = '' then raise exception 'VALOR'; end if;
  if exists (select 1 from unnest(p_conserva) c where to_regclass('public.' || quote_ident(c)) is null) then raise exception 'TAULA_DESCONEGUDA'; end if;
  perform pg_advisory_xact_lock(hashtextextended('suprimeix' || chr(31) || p_key, 0));
  insert into public.suprimits (empremta, motiu) values (e, 'supressio') on conflict (empremta, motiu) do update set at = excluded.at;
  -- Primer, que no torni: la llista de baixes que llegeixen el procés automàtic de resultats i els mòbils dels entrenadors.
  update public.club_data set data = data || to_jsonb(array[p_key]), updated_at = now() where id = 'baixes' and jsonb_typeof(data) = 'array' and not data ? p_key;
  insert into public.club_data (id, data) values ('baixes', to_jsonb(array[p_key])) on conflict (id) do nothing;
  if not exists (select 1 from public.club_data where id = 'baixes' and data ? p_key) then raise exception 'BAIXES'; end if;
  if not 'club_data' = any (p_conserva) then
    update public.club_data c set updated_at = now(), data = c.data
      || jsonb_build_object('gone', (coalesce(c.data -> 'gone', '[]') - p_key) || to_jsonb(array[p_key]))
      || case when jsonb_typeof(c.data -> 'swimmers') = 'array' then jsonb_build_object('swimmers', coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(c.data -> 'swimmers') with ordinality q(x, o) where x ->> 'id' is distinct from p_key), '[]')) else '{}' end
      || case when jsonb_typeof(c.data -> 'marks') = 'array' then jsonb_build_object('marks', coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(c.data -> 'marks') with ordinality q(x, o) where x ->> 's' is distinct from p_key), '[]')) else '{}' end
      || case when jsonb_typeof(c.data #> '{ranks,list}') = 'array' then jsonb_build_object('ranks', (c.data -> 'ranks') || jsonb_build_object('list', coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(c.data #> '{ranks,list}') with ordinality q(x, o) where x ->> 's' is distinct from p_key), '[]'))) else '{}' end
      where c.id = 'resultats'; get diagnostics n = row_count; lloc := 'club_data: resultats'; files := n; return next;
    update public.club_data c set updated_at = now(), data = c.data || jsonb_build_object('docs', (select coalesce(jsonb_agg(d || jsonb_build_object('club', coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(d -> 'club') with ordinality q(x, o) where x ->> 'sid' is distinct from p_key), '[]')) order by k), '[]') from jsonb_array_elements(c.data -> 'docs') with ordinality w(d, k)))
      where c.id = 'series' and jsonb_typeof(c.data -> 'docs') = 'array'; get diagnostics n = row_count; lloc := 'club_data: sèries'; files := n; return next;
  end if;
  update public.assist_groups set members = (select coalesce(jsonb_agg(x order by o), '[]') from jsonb_array_elements(members) with ordinality q(x, o) where x ->> 'k' is distinct from p_key), version = version + 1, updated_at = now()
    where members @> jsonb_build_array(jsonb_build_object('k', p_key)); get diagnostics n = row_count; lloc := 'assist_groups'; files := n; return next;
  delete from public.invites where swimmer_id = p_key; get diagnostics n = row_count; lloc := 'invites'; files := n; return next;
  delete from public.sync_docs where kind = 'ned' and id = p_key; get diagnostics n = row_count; lloc := 'sync_docs'; files := n; return next;
  delete from auth.users u using public.profiles p where p.id = u.id and p.swimmer_id = p_key; get diagnostics n = row_count; lloc := 'comptes'; files := n; return next;
  -- Totes les taules amb clau de nedador, també les que es creïn més endavant. Dues passades: l'històric apunta el que s'esborra a la primera.
  for i in 1 .. 2 loop
    for t in select c.table_name from information_schema.columns c join pg_class k on k.relname = c.table_name and k.relnamespace = 'public'::regnamespace and k.relkind = 'r'
        where c.table_schema = 'public' and c.column_name = 'swimmer_key' and not c.table_name = any (p_conserva) order by c.table_name like '%\_log', c.table_name loop
      execute format('delete from public.%I where swimmer_key = $1', t) using p_key; get diagnostics n = row_count; if i = 1 or n > 0 then lloc := t; files := n; return next; end if;
    end loop;
  end loop;
end $$;
-- Ha tornat algú que s'havia suprimit? Ha de dir zero files. Es passa després de qualsevol restauració o importació, i de tant en tant.
create or replace function public.suprimits_que_hi_son() returns table (lloc text, motiu text, files bigint) language plpgsql stable security definer set search_path = '' as $$
declare t text;
begin
  return query select 'comptes', s.motiu, count(*) from public.profiles p join public.suprimits s on s.empremta = public.empremta_clau(p.swimmer_id) where p.created_at < s.at group by 2;
  return query select 'grups', s.motiu, count(*) from public.assist_groups g, jsonb_array_elements(g.members) m, public.suprimits s where s.motiu = 'supressio' and s.empremta = public.empremta_clau(m ->> 'k') group by 2;
  return query select 'resultats', s.motiu, count(*) from public.club_data c, jsonb_array_elements(c.data -> 'swimmers') m, public.suprimits s where c.id = 'resultats' and s.motiu = 'supressio' and s.empremta = public.empremta_clau(m ->> 'id') group by 2;
  return query select 'codis', s.motiu, count(*) from public.invites i join public.suprimits s on s.motiu = 'supressio' and s.empremta = public.empremta_clau(i.swimmer_id) group by 2;
  return query select 'fitxes sincronitzades', s.motiu, count(*) from public.sync_docs d join public.suprimits s on s.motiu = 'supressio' and d.kind = 'ned' and d.data is not null and s.empremta = public.empremta_clau(d.id) group by 2;
  for t in select c.table_name from information_schema.columns c join pg_class k on k.relname = c.table_name and k.relnamespace = 'public'::regnamespace and k.relkind = 'r' where c.table_schema = 'public' and c.column_name = 'swimmer_key' loop
    return query execute format('select %L::text, s.motiu, count(*) from public.%I x join public.suprimits s on s.motiu = ''supressio'' and s.empremta = public.empremta_clau(x.swimmer_key) group by 2', t, t);
  end loop;
end $$;
revoke all on function public.empremta_clau(text), public.apunta_suprimit(), public.suprimeix_nedador(text, text[]), public.suprimits_que_hi_son() from public, anon, authenticated;
do $$ begin if has_function_privilege('authenticated', 'public.suprimeix_nedador(text, text[])', 'execute') or has_function_privilege('anon', 'public.suprimeix_nedador(text, text[])', 'execute') or has_table_privilege('authenticated', 'public.suprimits', 'select') then raise exception 'OBERTA'; end if; end $$;
commit;
