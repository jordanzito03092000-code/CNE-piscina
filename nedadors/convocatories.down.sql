-- Només per revertir una instal·lació de prova. En producció, conserva les convocatòries abans de desfer.
begin;
drop function public.convocatories_publica(jsonb);
drop table public.comp_convocatories;
commit;
