-- On surt un nedador a la base de dades: totes les taules, files i comptes. NOMÉS LLEGEIX. El nom i la clau s'escriuen a l'SQL Editor, mai aquí.
-- Mira totes les columnes de totes les taules públiques: si se'n crea una de nova, també hi surt. No mira fora de la base (SUPRESSIO.md).
-- Abans: set cne.clau = 'la-clau'; set cne.nom = 'Nom i cognoms';
with x(k, n) as (select nullif(current_setting('cne.clau', true), ''), nullif(current_setting('cne.nom', true), ''))
select c.relname taula, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I t where position(%L in to_jsonb(t)::text) > 0 or position(lower(%L) in lower(to_jsonb(t)::text)) > 0', c.relname, coalesce(x.k, chr(1)), coalesce(x.n, chr(1))), false, true, '')))[1]::text::int files
  from pg_class c, x where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
union all select '(comptes lligats a la fitxa)', (select count(*)::int from public.profiles p, x where p.swimmer_id = x.k)
order by 2 desc, 1;
