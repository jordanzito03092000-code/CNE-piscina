-- Competicions i famílies: amplia les convocatòries amb la informació comuna de cada competició i els relleus.
-- Només afegeix: una taula, dues columnes i una funció. No esborra ni canvia cap dada. Per desfer-ho: competicions.down.sql.
--
-- Cada cosa és en un sol lloc:
--   comp_info            horaris, lloc, material, documents, avisos i entrenaments afectats (un registre per competició)
--   comp_convocatories   qui hi va, l'excepció d'horari de cadascú i les SEVES postes de relleu
--   coach_sync.plan      proves individuals previstes (com fins ara)
-- Un equip de relleus és la suma de les postes de les files: canviar-lo no toca cap prova individual, i cap família hi veu noms d'altres.
begin;
create table public.comp_info (
  ev text primary key check (char_length(ev) between 1 and 160),
  info jsonb not null default '{}' check (jsonb_typeof(info) = 'object' and octet_length(info::text) <= 20000),
  versio integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.comp_info enable row level security;
revoke all on public.comp_info from public, anon, authenticated;
grant select on public.comp_info to authenticated;
-- La família només veu les competicions on el seu nedador està convocat (la subconsulta també passa per RLS).
create policy "convocats i entrenadors" on public.comp_info for select to authenticated
  using (public.is_coach() or exists (select 1 from public.comp_convocatories c
    where c.ev = comp_info.ev and c.swimmer_key = public.my_swimmer_id() and c.estat <> 'descartada'));

alter table public.comp_convocatories
  -- [{n: prova del programa, name, e: 'A', p: posta 0-3, ok: confirmat}]
  add column relleus jsonb not null default '[]' check (jsonb_typeof(relleus) = 'array' and octet_length(relleus::text) <= 4000),
  -- Només compta si no té cap posta: encara per confirmar, o no en neda cap.
  add column relleu text not null default 'pendent' check (relleu in ('pendent', 'no'));

-- Igual que abans. Qui no envia els relleus (una versió antiga de l'app) no els toca.
create or replace function public.convocatories_publica(p_rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 400
    then raise exception 'CONVOCATORIES_INVALIDES'; end if;
  for r in select * from jsonb_to_recordset(p_rows) as x(swimmer_key text, ev text, title text, date date,
    end_date date, city text, estat text, hora text, notes text, versio integer, relleus jsonb, relleu text) order by swimmer_key, ev
  loop
    if not public.can_swimmer(r.swimmer_key) then raise exception 'SENSE_PERMIS' using errcode = '42501'; end if;
    if r.estat = 'descartada' then r.relleus := '[]'; r.relleu := 'pendent'; end if;
    if r.versio = 0 then
      insert into public.comp_convocatories(swimmer_key,ev,title,date,end_date,city,estat,hora,notes,relleus,relleu)
        values(r.swimmer_key,r.ev,r.title,r.date,r.end_date,r.city,r.estat,r.hora,r.notes,coalesce(r.relleus,'[]'),coalesce(r.relleu,'pendent'))
        on conflict do nothing;
    else
      update public.comp_convocatories c set title=r.title,date=r.date,end_date=r.end_date,city=r.city,
        estat=r.estat,hora=r.hora,notes=r.notes,relleus=coalesce(r.relleus,c.relleus),relleu=coalesce(r.relleu,c.relleu),
        versio=c.versio+1,updated_at=now()
        where c.swimmer_key=r.swimmer_key and c.ev=r.ev and c.versio=r.versio;
    end if;
    if not found then raise exception 'CONFLICTE_CONVOCATORIA'; end if;
  end loop;
end $$;

-- Publica la competició sencera: la informació comuna (si ha canviat) i les files. Tot o res.
create function public.competicio_publica(p_ev text, p_info jsonb, p_versio integer, p_rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_coach() then raise exception 'NOMES_ENTRENADORS' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or exists (select 1 from jsonb_array_elements(p_rows) x where x ->> 'ev' is distinct from p_ev)
    then raise exception 'CONVOCATORIES_INVALIDES'; end if;
  if jsonb_array_length(p_rows) > 0 then perform public.convocatories_publica(p_rows); end if;
  if p_info is not null and p_info <> 'null'::jsonb then
    -- La informació és de tots els convocats: qui només porta un grup no la canvia si n'hi ha d'altres grups.
    if not public.is_head() and exists (select 1 from public.comp_convocatories c where c.ev = p_ev and c.estat <> 'descartada' and not public.can_swimmer(c.swimmer_key))
      then raise exception 'NOMES_COORDINADOR' using errcode = '42501'; end if;
    if p_versio = 0 then insert into public.comp_info(ev, info) values (p_ev, p_info) on conflict do nothing;
    else update public.comp_info i set info = p_info, versio = i.versio + 1, updated_at = now() where i.ev = p_ev and i.versio = p_versio; end if;
    if not found then raise exception 'CONFLICTE_CONVOCATORIA'; end if;
  end if;
end $$;
revoke all on function public.competicio_publica(text, jsonb, integer, jsonb) from public, anon;
grant execute on function public.competicio_publica(text, jsonb, integer, jsonb) to authenticated;
commit;
