-- CNE Nedadors: rutines i exercicis que l'entrenador tria per a cada nedador.
-- Va després d'acces.sql. Per desfer-ho: exercicis.down.sql. No toca cap taula que ja existeixi.
-- El catàleg és al codi (exercicis-cataleg.js). Aquí només hi ha qui té què, la quantitat si l'entrenador en posa una i la tria de cada rutina.
begin;
create table public.exercise_plans (
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  kind text not null check (kind in ('rut','ex')),
  ref text not null check (ref ~ '^[a-z0-9-]{1,40}$'),
  dose text check (char_length(dose) between 1 and 80),
  items text[], -- només en rutines amb tria: quins exercicis ha triat l'entrenador
  check (items is null or (kind = 'rut' and cardinality(items) between 0 and 8 and array_position(items, null) is null and array_to_string(items, ' ') ~ '^[a-z0-9: -]{0,250}$')),
  updated_at timestamptz not null default now(),
  primary key (swimmer_key, kind, ref)
);
alter table public.exercise_plans enable row level security;
revoke all on public.exercise_plans from anon, authenticated;
grant select, insert, update, delete on public.exercise_plans to authenticated;
-- Els entrenadors que porten el nedador ho gestionen. El nedador només llegeix el seu.
create policy "entrenadors" on public.exercise_plans for all to authenticated using (public.can_swimmer(swimmer_key)) with check (public.can_swimmer(swimmer_key));
create policy "nedador: llegir el seu" on public.exercise_plans for select to authenticated using (swimmer_key = public.my_swimmer_id());

-- Dret de supressió: si s'esborra l'últim compte d'un nedador, s'esborra el que tenia posat.
create function public.exercise_plans_cleanup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.swimmer_id is not null and not exists (select 1 from public.profiles where swimmer_id = old.swimmer_id) then
    delete from public.exercise_plans where swimmer_key = old.swimmer_id;
  end if;
  return null;
end $$;
revoke all on function public.exercise_plans_cleanup() from public, anon, authenticated;
create trigger exercise_plans_cleanup after delete on public.profiles for each row execute function public.exercise_plans_cleanup();
commit;
