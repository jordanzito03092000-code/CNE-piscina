# Protocol de desplegament: objectius, preferències i accés

**Tercera revisió, amb el segon dictamen de Nereu sobre la LAB v2.4. No aplicada.** Cal l'autorització expressa de l'entrenador responsable per a cada pas marcat amb ✋. Cap prova d'aquí no autoritza a fer-ho.

Fitxers: `concurrencia.sql`, `concurrencia.down.sql`. Proves: `scripts/test-concurrencia.sql`, `scripts/test-copia.sh`, `scripts/e2e/concurrencia.cjs`, `scripts/prova-api.cjs`.

## Com funciona

Cap app no escriu directament a les taules d'objectius i preferències. Tot passa per funcions del servidor. Cada camp té un número de revisió: qui escriu diu quina veia. Si ja no és aquella, no canvia res i rep com ha quedat.

| Cas | Què passa |
|---|---|
| Resposta i confirmació alhora | Es guarden totes dues: són camps diferents |
| El valor torna al d'abans, i algú hi escriu amb la pantalla vella | Conflicte. Es compara la revisió, no el valor |
| La mateixa petició dues vegades | La segona no fa res. Crear un objectiu dues vegades en fa un |
| Una petició antiga arriba tard o desordenada | Conflicte. No desfà res de posterior |
| Tocs seguits al mòbil | S'envien d'un en un. Si un falla, els que esperaven al mateix lloc no s'envien |
| Sense connexió | No es desa i es diu. No hi ha cap cua que ho enviï més tard |
| App antiga | Llegeix. En escriure rep un error. No pot trepitjar res |
| Objectiu arxivat | No el mou ningú, tampoc l'administració |
| Autorització sense resposta clara | Un resultat nul és un no |

**Calendari, pla, convocatòria i preferència són quatre coses.** El calendari oficial (`comp_calendari`) només l'actualitza la coordinació, amb la data de la lectura de la federació: una app antiga no hi pot tornar a posar un programa obsolet. Si el programa canvia, la preferència es conserva tal com es va marcar i la família veu que l'ha de repassar. Ajornada i cancel·lada les marca la coordinació amb `calendari_estat`; encara no té pantalla.

## Permisos

Definicions comparades amb producció el 2 de gener de 2027, només llegint: `is_coach`, `is_head`, `can_swimmer`, `can_group`, `my_swimmer_id`, `goal_percep` (la que hi ha avui) i `profile_cleanup` són idèntiques a les del repositori.

| Funció | Torna | Nul |
|---|---|---|
| `is_coach()`, `is_head()`, `can_swimmer(k)`, `can_group(g)` | `exists(…)` sobre el compte que pregunta i el seu accés | Mai |
| `my_swimmer_id()` | La fitxa del compte | Si no en té: es tracta com un no |

Totes són `security definer`, de `postgres`, amb `search_path` fix, i només les poden executar `authenticated` i `service_role`. `goal_percep` té dues signatures: per `id` i revisió, i la d'abans, per posició, que ja no escriu i demana actualitzar l'app.

| | `anon` | `authenticated` | `service_role` |
|---|---|---|---|
| `swimmer_goals`, `event_prefs` | Res | Llegir, amb RLS. Avui també hi escriu | Tot |
| `swimmer_goal_log` | Res | Llegir, qui porta el nedador | Tot |
| `comp_calendari` i el seu registre | Res | Res: només amb les funcions | Tot |

`authenticator`, el rol amb què entra l'API, és membre dels tres i no té cap permís propi. `service_role` i `postgres` se salten l'RLS: la seva clau no surt mai del servidor. La guarda de la taula també els atura en un objectiu arxivat o un pas mogut. Llista completa: `scripts/sql/permisos.sql`.

## Abans

1. Proves correctes: `scripts/proves.sh totes`, i `scripts/prova-api.cjs` contra PostgREST.
2. `controls.json`, GitHub Pages amb «GitHub Actions» i l'entorn `autoritzacio` actius. Sense la porta, el codi es publicaria sol.
3. ✋ Dia i hora sense entrenament ni inscripcions obertes que tanquin aquell dia. Avisar els entrenadors.
4. Còpia de seguretat a Supabase, i comprovar-ne la data.
5. `scripts/sql/copia-concurrencia.sql`: desar el resultat **fora del repositori**, xifrat. `scripts/sql/empremta.sql` i `scripts/sql/permisos.sql`: desar el resultat.
6. **Assaig de restauració** en un projecte de proves de Supabase, amb aquella còpia: aplicar, desfer, esborrar, restaurar, i la mateixa empremta. A les proves ja es fa amb dades inventades (`scripts/test-copia.sh`). Amb Supabase encara no s'ha fet.
7. Dispositius reals: un iPhone i un Android, amb l'app antiga oberta i amb la nova, contra el projecte de proves.

## Durant

1. ✋ `concurrencia.sql`, sencer. Comprova l'estructura abans de tocar res. Bloqueja les dues taules mentre dura, uns segons. Si alguna cosa no quadra, no canvia res i diu per què.
2. Des d'aquí les apps antigues llegeixen i no escriuen. **És volgut**: és el que impedeix les escriptures incompatibles durant el desplegament.
3. `node scripts/calendari-sql.cjs` i enganxar-ne el resultat. Comparar-lo amb el web de la federació **abans** de publicar l'app: fins aleshores ningú no pot marcar preferències.
4. `permisos.sql` i `empremta.sql`: objectius i preferències, iguals. Funcions i permisos, diferents, com diu la taula.
5. ✋ Publicar l'app.
6. Amb comptes de prova: crear, respondre, confirmar, conflicte entre dos mòbils, preferència, un grup retirat. Esborrar els comptes de prova.

## Després

Repassar l'històric i els errors al cap d'una hora, d'un dia i d'una setmana. `sql-concurrencia` es marca com a fet a `controls.json` només quan tot això s'ha comprovat en condicions reals, també amb els mòbils. Llavors s'esborra la còpia del pas 5.

## Si alguna cosa va malament

Per ordre. Gairebé sempre n'hi ha prou amb el primer.

1. **Correcció posterior.** L'app nova té un error: es publica l'arreglada. Les dades estan protegides al servidor.
2. **Contenció.** Es torna a publicar l'app d'abans. Llegeix i no escriu. No es perd res i dona temps.
3. ✋ **Marxa enrere del servidor.** Només si no es pot llegir, o si el club necessita escriure i no hi ha correcció possible. `concurrencia.down.sql` demana escriure `set cne.reobre_escriptures = 'si'`, perquè torna a obrir el problema que la migració tanca. No esborra res: objectius, respostes, preferències, calendari i històric es queden, i l'històric continua apuntant el que hi escriguin les apps antigues. Abans, tornar a publicar l'app d'abans.
4. ✋ **Restaurar la còpia.** Només si falten dades. Primer el pas 3; després, el fitxer desat. Omple el que falta i no trepitja el que hi ha. Comprovar l'empremta. El que s'ha fet després de la còpia és a `swimmer_goal_log`.

Tornar a aplicar la migració després d'una marxa enrere conserva els identificadors i l'històric.

`desenvolupament.down.sql` s'atura si hi ha històric: esborraria els objectius.

## Què no pot garantir

- Retirar l'accés talla el servidor a l'instant. Un mòbil sense connexió no ho sap. Terminis i diferència entre bloquejar i eliminar: [SUPRESSIO.md](../SUPRESSIO.md).
- No se sap si ha respost el nedador o la família: comparteixen compte.
- Les proves són amb Postgres 16 i PostgREST 12. Producció és Postgres 17, darrere de Supabase. Per això cal l'assaig del pas 6.
