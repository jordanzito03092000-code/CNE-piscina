-- Desfà competicions.sql. Esborra els horaris, la informació i els relleus publicats: fes-ne una còpia abans. Les convocatòries es queden.
begin;
drop function public.competicio_publica(text, jsonb, integer, jsonb);
drop table public.comp_info;
-- convocatories_publica() torna a com era a convocatories.sql.
create or replace function public.convocatories_publica(p_rows jsonb) returns void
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
alter table public.comp_convocatories drop column relleus, drop column relleu;
commit;
