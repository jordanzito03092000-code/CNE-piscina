-- PROPOSTA (fase 1 de la planificació, 2026-12-29). NO aplicada. Cal l'autorització de l'entrenador responsable.
-- Els entrenaments de cada setmana van en una fila pròpia de train_plans: «grup~dilluns». Per al coordinador ja funciona sense tocar res.
-- Un entrenador amb només alguns grups assignats no podria desar aquestes files, perquè el permís es mira amb l'identificador sencer.
-- Això canvia una sola política: es mira el grup, que és el que hi ha abans de «~». No toca cap dada, cap taula ni cap funció.
-- Abans: còpia de seguretat (vegeu el final). Per desfer-ho: setmanes.down.sql.
begin;
alter policy "entrenadors" on public.train_plans
  using (public.can_group(split_part(id, '~', 1))) with check (public.can_group(split_part(id, '~', 1)));
commit;
-- Còpia de seguretat, abans de res: executa això i desa el resultat com a fitxer (Export, JSON).
--   select id, plan, version, updated_at, updated_by from public.train_plans order by id;
-- Comprovació: ha de sortir can_group(split_part(id, '~'::text, 1)) a les dues columnes.
--   select qual, with_check from pg_policies where tablename = 'train_plans';
