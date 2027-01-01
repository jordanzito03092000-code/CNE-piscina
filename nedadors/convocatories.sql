-- Convocatòries individuals: no modifica fitxes, plans ni inscripcions existents.
begin;
create table public.comp_convocatories (
  swimmer_key text not null check (char_length(swimmer_key) between 1 and 80),
  ev text not null check (char_length(ev) between 1 and 160),
  title text not null check (char_length(title) between 1 and 160),
  date date not null,
  end_date date not null check (end_date >= date),
  city text not null default '' check (char_length(city) <= 200),
  estat text not null check (estat in ('prevista','confirmada','descartada')),
  hora text not null default '' check (char_length(hora) <= 120),
  notes text not null default '' check (char_length(notes) <= 500),
  versio integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (swimmer_key, ev)
);
alter table public.comp_convocatories enable row level security;
revoke all on public.comp_convocatories from public, anon, authenticated;
grant select on public.comp_convocatories to authenticated;
create policy "convocatoria propia o entrenador" on public.comp_convocatories for select to authenticated
  using (swimmer_key = public.my_swimmer_id() or public.can_swimmer(swimmer_key));

-- Publicació atòmica: tots els canvis o cap. No trepitja una versió d'un altre entrenador.
-- No admet esborrats; una baixa es registra com a descartada.
create function public.convocatories_publica(p_rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 400
    then raise exception 'CONVOCATORIES_INVALIDES'; end if;
  for r in select * from jsonb_to_recordset(p_rows) as x(swimmer_key text, ev text, title text, date date,
    end_date date, city text, estat text, hora text, notes text, versio integer) order by swimmer_key, ev
  loop
    if not public.can_swimmer(r.swimmer_key) then raise exception 'SENSE_PERMIS' using errcode = '42501'; end if;
    if r.versio = 0 then
      insert into public.comp_convocatories(swimmer_key,ev,title,date,end_date,city,estat,hora,notes)
        values(r.swimmer_key,r.ev,r.title,r.date,r.end_date,r.city,r.estat,r.hora,r.notes)
        on conflict do nothing;
    else
      update public.comp_convocatories c set title=r.title,date=r.date,end_date=r.end_date,city=r.city,
        estat=r.estat,hora=r.hora,notes=r.notes,versio=c.versio+1,updated_at=now()
        where c.swimmer_key=r.swimmer_key and c.ev=r.ev and c.versio=r.versio;
    end if;
    if not found then raise exception 'CONFLICTE_CONVOCATORIA'; end if;
  end loop;
end $$;
revoke all on function public.convocatories_publica(jsonb) from public, anon;
grant execute on function public.convocatories_publica(jsonb) to authenticated;
commit;
