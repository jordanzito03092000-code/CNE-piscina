do $$ begin
 assert (select jsonb_agg(x-'id' order by o) from public.swimmer_goals g,jsonb_array_elements(g.steps) with ordinality q(x,o) where title='Previ')='[{"t":"Un","n":"si","nd":"2026-12-01"},{"t":"Dos","e":true,"ed":"2026-12-02"}]','objectius intactes';
 assert (select count(*) from public.swimmer_goals where swimmer_key='previ')=2 and (select prefs from public.event_prefs where swimmer_key='previ')='{"100|Lliure":"v"}','res perdut';
end $$;
