-- Desfà setmanes.sql: torna la política d'acces.sql. No esborra cap dada.
begin;
alter policy "entrenadors" on public.train_plans using (public.can_group(id)) with check (public.can_group(id));
commit;
