-- Després de restaurar TOTA la base des d'una còpia de Supabase, i ABANS de tornar a obrir l'API. La còpia torna també el que s'havia tret: accessos d'entrenadors, comptes esborrats i nedadors suprimits. Això ho torna a tancar.
-- Just abans de restaurar cal haver desat copia-concurrencia.sql: diu com estaven els accessos, els comptes i els suprimits. Ordre: restaurar · concurrencia.sql i supressio.sql si la còpia és d'abans · executar aquella còpia · això.
-- Mai no dona cap accés: només en treu. Sense «fes», només ensenya què faria.  set cne.fes = 'si';  set cne.copia_base = '2027-01-02 03:00+01';  -- hora de la còpia de Supabase
begin;
do $$ begin if to_regclass('copia.meta') is null then raise exception 'FALTA_LA_COPIA'; end if; if to_regclass('public.suprimits') is null then raise exception 'FALTA_SUPRESSIO'; end if;
  if nullif(current_setting('cne.copia_base', true), '') is null then raise exception 'FALTA_LA_DATA'; end if; end $$;
insert into public.suprimits (empremta, motiu, at) select j ->> 'empremta', j ->> 'motiu', (j ->> 'at')::timestamptz from copia.files where taula = 'suprimits' on conflict (empremta, motiu) do update set at = greatest(public.suprimits.at, excluded.at);
create temp table _t on commit drop as
  select 'accés que es retira' que, a.user_id::text qui from public.coach_access a left join copia.files f on f.taula = 'coach_access' and f.j ->> 'user_id' = a.user_id::text where f.j is null or (a.tot and not (f.j ->> 'tot')::boolean) or not a.grups <@ array(select jsonb_array_elements_text(f.j -> 'grups'))
  union all select 'deixa de ser entrenador', p.id::text from public.profiles p, copia.meta m where p.role = 'entrenador' and m.comptes @> jsonb_build_array(jsonb_build_object('id', p.id)) and not m.comptes @> jsonb_build_array(jsonb_build_object('id', p.id, 'role', 'entrenador'))
  union all select 'compte que ja s''havia esborrat', p.id::text from public.profiles p, copia.meta m where not m.comptes @> jsonb_build_array(jsonb_build_object('id', p.id))
  union all select 'nedador suprimit', s.empremta from public.suprimits s where s.motiu = 'supressio' and s.at > current_setting('cne.copia_base')::timestamptz;
do $$ declare k text; begin if current_setting('cne.fes', true) is distinct from 'si' then return; end if;
  delete from auth.users where id::text in (select qui from _t where que = 'compte que ja s''havia esborrat');
  update public.profiles set role = 'nedador' where id::text in (select qui from _t where que = 'deixa de ser entrenador');
  update public.coach_access a set tot = a.tot and coalesce((f.j ->> 'tot')::boolean, false), grups = array(select x from unnest(a.grups) x where f.j -> 'grups' ? x) from public.coach_access b left join copia.files f on f.taula = 'coach_access' and f.j ->> 'user_id' = b.user_id::text
    where a.user_id = b.user_id and a.user_id::text in (select qui from _t where que = 'accés que es retira');
  -- Totes les claus que surten a la base i que consten com a suprimides després de la còpia.
  for k in select distinct x from (select swimmer_id x from public.profiles union select swimmer_id from public.invites union select swimmer_key from public.coach_sync union select swimmer_key from public.assist_marks union select swimmer_key from public.swimmer_goals union select swimmer_key from public.event_prefs union select swimmer_key from public.comp_convocatories
      union select id from public.sync_docs where kind = 'ned' union select m ->> 'k' from public.assist_groups g, jsonb_array_elements(g.members) m union select m ->> 'id' from public.club_data c, jsonb_array_elements(c.data -> 'swimmers') m where c.id = 'resultats') q where x is not null
      and public.empremta_clau(x) in (select qui from _t where que = 'nedador suprimit') loop perform public.suprimeix_nedador(k); end loop;
  if exists (select 1 from public.suprimits_que_hi_son() h where h.motiu = 'supressio') then raise notice 'Encara hi surten nedadors suprimits: mireu suprimits_que_hi_son()'; end if;
  if has_table_privilege('authenticated', 'public.swimmer_goals', 'insert, update, delete') or has_table_privilege('authenticated', 'public.event_prefs', 'insert, update, delete') then raise exception 'ESCRIPTURA_OBERTA: falta concurrencia.sql'; end if;
end $$;
select que, count(*) from _t group by 1 order by 1;
commit;
