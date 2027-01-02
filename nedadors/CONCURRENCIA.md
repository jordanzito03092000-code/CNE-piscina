# Migració d'objectius, preferències i accés

**Proposta. No aplicada.** Cal el sí de l'entrenador responsable. Fitxers: `concurrencia.sql`, `concurrencia.down.sql`. Proves: `scripts/test-concurrencia.sql`, `scripts/e2e/concurrencia.cjs`.

## Què protegeix

| Punt del dictamen | Com queda |
|---|---|
| Rol | `goal_confirma`, `goal_estat` i `access_mine` exigeixen `is_coach()`; les dues primeres, a més, que el nedador sigui del seu àmbit. Un compte que ja no és d'entrenador no passa encara que li quedi una fila d'accés |
| Històric | Només el llegeix qui ara mateix porta el nedador. Ni nedadors ni famílies |
| Nuls, estats i transicions | Actiu i assolit van d'un a l'altre o s'arxiven. Arxivat és final. La guarda de la taula ho aplica també a qui no passa per les funcions |
| Passos | Cada pas té un `id` que posa el servidor |
| `goal_percep` | Existeix a producció (comprovat el 2/1/2027, només lectura). Es conserva la signatura per posició i se n'afegeix una per `id` |
| Preferències | La competició ha de ser a `comp_calendari`, oberta, i la prova, al seu programa |
| Eliminació administrativa | L'històric es queda i hi consta «eliminat». Quan s'esborra l'últim compte del nedador, s'esborra tot (dret de supressió) |
| Apps antigues | Poden confirmar i respondre. No poden esborrar el que ha dit el nedador, moure passos ni desfer el que ha fet un altre |

## Ordre

1. Còpia de `swimmer_goals` i `event_prefs`, fora del repositori.
2. `concurrencia.sql`, en una sola transacció: si falla res, no canvia res.
3. `node scripts/calendari-sql.cjs`, i enganxar-ne el resultat. Sense això ningú no pot triar proves.
4. Comprovar: cada pas té `id`, el nombre d'objectius és el mateix i `anon` no té cap permís.
5. Publicar el codi, sense deixar passar dies. Entre el 2 i el 5, l'app d'ara continua funcionant.
6. Provar-ho amb un compte d'entrenador i un de nedador. Marcar `sql-concurrencia` com a fet a `controls.json` només després del pas 4.

## Tornar enrere

1. Desar l'històric (ordre al principi de `concurrencia.down.sql`).
2. Tornar a publicar la versió anterior de l'app.
3. `concurrencia.down.sql`. Es conserven objectius, respostes, confirmacions i preferències, també les fetes mentrestant. Es perden l'històric i la llista de competicions.

## Què no pot garantir

Retirar l'accés a un entrenador talla el servidor a l'instant. Un mòbil **sense connexió** no ho sap: esborra les dades quan es torna a connectar. Mentrestant, qui té el mòbil desbloquejat les pot veure. Per reduir-ho: les dades es tanquen al cap de 7 dies sense comprovar el compte, només s'hi baixen els nedadors dels seus grups, i «Desconnecta» ho esborra tot. Tancar no és esborrar: qui tingui el mòbil i coneixements tècnics encara hi podria arribar. Si es perd un mòbil, cal canviar la contrasenya i treure l'accés.
