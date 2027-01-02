-- PROPOSTA (2027-01-02). NO aplicada. Cal l'autorització de l'entrenador responsable.
-- Objectius, preferències i accés: dos mòbils poden escriure alhora sense trepitjar-se. Va després de desenvolupament.sql.
-- Abans: l'entrenador enviava tots els passos d'un objectiu, també el que deia el nedador. Si el nedador acabava de respondre, la resposta es perdia.
-- Ara: cadascú canvia només el seu camp, al servidor i amb la fila bloquejada. No esborra ni modifica cap dada existent. Per desfer-ho: concurrencia.down.sql.
begin;

-- Històric dels objectius: qui va dir què i quan. Només s'hi afegeix; ningú no el pot canviar des de l'app.
create table public.swimmer_goal_log (
  id bigint generated always as identity primary key,
  goal_id bigint not null references public.swimmer_goals on delete cascade,
  swimmer_key text not null,
  at timestamptz not null default clock_timestamp(),
  by uuid default auth.uid(),
  que text not null check (que in ('creat','percepcio','confirmacio','estat')),
  pas text,                                                              -- text del pas, si en toca un
  abans text,
  ara text
);
create index on public.swimmer_goal_log (goal_id, at);
create index on public.swimmer_goal_log (swimmer_key);
alter table public.swimmer_goal_log enable row level security;
revoke all on public.swimmer_goal_log from anon, authenticated;
grant select on public.swimmer_goal_log to authenticated;
create policy "entrenadors llegeixen" on public.swimmer_goal_log for select to authenticated using (public.can_swimmer(swimmer_key));

create function public.goal_log() returns trigger language plpgsql security definer set search_path = '' as $$
declare i int; a jsonb; b jsonb;
begin
  if tg_op = 'INSERT' then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, que, ara) values (new.id, new.swimmer_key, 'creat', new.status); return null;
  end if;
  if new.status is distinct from old.status then
    insert into public.swimmer_goal_log (goal_id, swimmer_key, que, abans, ara) values (new.id, new.swimmer_key, 'estat', old.status, new.status);
  end if;
  for i in 0 .. jsonb_array_length(new.steps) - 1 loop
    a := old.steps -> i; b := new.steps -> i;
    if a ->> 'n' is distinct from b ->> 'n' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas, abans, ara) values (new.id, new.swimmer_key, 'percepcio', b ->> 't', a ->> 'n', b ->> 'n'); end if;
    if a ->> 'e' is distinct from b ->> 'e' then
      insert into public.swimmer_goal_log (goal_id, swimmer_key, que, pas, abans, ara) values (new.id, new.swimmer_key, 'confirmacio', b ->> 't', a ->> 'e', b ->> 'e'); end if;
  end loop;
  return null;
end $$;
revoke all on function public.goal_log() from public, anon, authenticated;
create trigger goal_log after insert or update on public.swimmer_goals for each row execute function public.goal_log();

-- L'entrenador confirma un pas, o en treu la confirmació. p_val és el que ha de quedar, no «el contrari d'ara»: enviar-ho dues vegades no fa res.
-- p_pas és el text que veia a la pantalla: si el pas ja no és aquell, no es toca res.
create function public.goal_confirma(p_id bigint, p_step int, p_pas text, p_val boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals;
begin
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or not public.can_swimmer(g.swimmer_key) then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if p_step < 0 or p_step >= jsonb_array_length(g.steps) or g.steps -> p_step ->> 't' is distinct from p_pas or p_val is null then raise exception 'PAS'; end if;
  if coalesce((g.steps -> p_step ->> 'e')::boolean, false) is distinct from p_val then
    update public.swimmer_goals set steps = jsonb_set(steps, array[p_step::text], (steps -> p_step) || jsonb_build_object('e', case when p_val then true end, 'ed', case when p_val then current_date end)),
      updated_at = now(), updated_by = auth.uid() where id = p_id returning * into g;
  end if;
  return to_jsonb(g) - 'updated_by';
end $$;

-- Canvi d'estat: només si l'objectiu encara és com el veia l'entrenador. Si no, torna el que hi ha ara i no toca res.
create function public.goal_estat(p_id bigint, p_de text, p_a text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.swimmer_goals;
begin
  select * into g from public.swimmer_goals where id = p_id for update;
  if not found or not public.can_swimmer(g.swimmer_key) then raise exception 'NO_TROBAT' using errcode = '42501'; end if;
  if g.status = p_a then return jsonb_build_object('result', 'ok', 'goal', to_jsonb(g) - 'updated_by'); end if;
  if g.status is distinct from p_de then return jsonb_build_object('result', 'conflicte', 'goal', to_jsonb(g) - 'updated_by'); end if;
  update public.swimmer_goals set status = p_a, updated_at = now(), updated_by = auth.uid() where id = p_id returning * into g;
  return jsonb_build_object('result', 'ok', 'goal', to_jsonb(g) - 'updated_by');
end $$;

-- Una versió antiga de l'app encara enviaria tots els passos. El servidor ho rebutja: aquella app diu que no s'ha desat, i no es perd res.
-- Tampoc s'esborren objectius des de l'app: s'arxiven, i l'històric queda.
revoke update, delete on public.swimmer_goals from authenticated;

-- Preferències de proves: el nedador i la família fan servir el mateix compte en dos mòbils. Cada toc canvia una prova, no tota la llista.
create function public.pref_posa(p_ev text, p_prova text, p_val text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.my_swimmer_id(); r jsonb;
begin
  if k is null then raise exception 'SENSE_FITXA'; end if;
  if p_val is not null and p_val not in ('v','i','n') or coalesce(char_length(p_prova), 0) not between 1 and 60 then raise exception 'VALOR'; end if;
  insert into public.event_prefs as e (swimmer_key, ev, prefs) values (k, p_ev, case when p_val is null then '{}'::jsonb else jsonb_build_object(p_prova, p_val) end)
    on conflict (swimmer_key, ev) do update set prefs = case when p_val is null then e.prefs - p_prova else e.prefs || jsonb_build_object(p_prova, p_val) end, updated_at = now()
    returning prefs into r;
  return r;
end $$;

-- Quins grups i nedadors pot veure ara aquest entrenador. El mòbil ho compara amb el que té i treu el que ja no li toca.
create function public.access_mine() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a public.coach_access;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  select * into a from public.coach_access where user_id = auth.uid();
  if coalesce(a.tot, false) then return jsonb_build_object('tot', true); end if;
  return jsonb_build_object('tot', false, 'grups', coalesce((select jsonb_agg(g.id order by g.id) from public.assist_groups g where g.id = any (a.grups) and not g.deleted), '[]'),
    'qui', coalesce((select jsonb_agg(distinct m ->> 'k') from public.assist_groups g cross join lateral jsonb_array_elements(g.members) m where g.id = any (a.grups) and not g.deleted), '[]'));
end $$;

revoke all on function public.goal_confirma(bigint, int, text, boolean), public.goal_estat(bigint, text, text), public.pref_posa(text, text, text), public.access_mine() from public, anon;
grant execute on function public.goal_confirma(bigint, int, text, boolean), public.goal_estat(bigint, text, text), public.pref_posa(text, text, text), public.access_mine() to authenticated;
commit;
