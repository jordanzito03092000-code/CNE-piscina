-- Dades que ja hi havia abans de concurrencia.sql. Han de quedar iguals en aplicar-la i en desfer-la: només hi ha identificadors i revisions de més.
do $$ begin
 assert (select jsonb_agg(x-'id'-'nr'-'er' order by o) from public.swimmer_goals g,jsonb_array_elements(g.steps) with ordinality q(x,o) where title='Previ')='[{"t":"Un","n":"si","nd":"2026-12-01"},{"t":"Dos","e":true,"ed":"2026-12-02"}]','objectius intactes';
 -- false volia dir «no confirmat»: ara és buit. La resposta del nedador i la confirmació de l'altre pas, intactes.
 assert (select jsonb_agg(x-'id'-'nr'-'er' order by o) from public.swimmer_goals g,jsonb_array_elements(g.steps) with ordinality q(x,o) where title='Amb false')='[{"t":"Un","n":"mig","nd":"2026-12-01","e":null,"ed":null},{"t":"Dos","e":true,"ed":"2026-12-02"}]','false antic';
 assert (select count(*) from public.swimmer_goals where swimmer_key='previ')=3 and (select prefs from public.event_prefs where swimmer_key='previ')='{"100|Lliure":"v"}','res perdut';
end $$;
