# Assaig a Supabase, en un projecte separat

**Preparat, no fet.** Cal el sí de l'entrenador responsable abans de crear res. No es toca producció ni s'hi copia cap dada: tots els nedadors són inventats.

## Què comprova que les proves locals no poden

Que l'API, l'autenticació i l'editor de Supabase de veritat es comporten igual que el Postgres i el PostgREST locals.

## Passos

1. Crear el projecte `cne-assaig`, a la mateixa regió. Anotar versió de Postgres, d'API i d'autenticació. Comparar-la amb producció.
2. Els SQL que té producció avui, en ordre: `supabase`, `assistencia`, `planificacio`, `perfil`, `acces`, `nuvol`, `desenvolupament`, `convocatories`, `competicions`. Comparar `permisos.sql` amb el de producció: només llegir.
3. Comptes inventats: coordinació, entrenador d'un grup, substitut, nedadora amb dos comptes, nedador. Correus `example.com`.
4. `copia-concurrencia.sql`, les dues empremtes i `permisos.sql`. Desar-ho.
5. `concurrencia.sql` i `supressio.sql`, des de l'SQL Editor, com es faria a producció. Cronometrar el bloqueig.
6. `scripts/prova-api.cjs` contra l'API de l'assaig, i les proves amb dues connexions.
7. Els tres procediments de recuperació. Una restauració de tota la base i `tanca-despres.sql`, si el pla ho permet; si no, es diu que no s'ha provat.
8. Marxa enrere, comparar empremtes i tornar a aplicar.
9. Les dues apps d'aquesta branca apuntant a l'assaig, i les d'avui també: l'app antiga ha de llegir i no escriure, i després actualitzar-se sola.
10. ✋ Un iPhone i un Android de veritat: instal·lar, respondre, confirmar, mode avió, tornar, canvi de programa, sortir del compte.
11. Anotar el resultat a `CONCURRENCIA.md`, separat del local. Esborrar el projecte, amb autorització.

## Què no comprova

Dades reals, volum real ni la publicació. La porta de GitHub es prova a part: una publicació amb un control pendent s'ha d'aturar, i una de correcta ha de demanar autorització.
