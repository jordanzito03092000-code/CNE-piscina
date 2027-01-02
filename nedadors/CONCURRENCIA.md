# Protocol de desplegament: objectius, preferències i accés

**Quarta revisió, amb el dictamen de Nereu sobre la primera part de la LAB v2.5. No aplicada.** Cal l'autorització expressa de l'entrenador responsable per a cada pas marcat amb ✋. Cap prova d'aquí no autoritza a fer-ho.

Fitxers: `concurrencia.sql`, `concurrencia.down.sql`, i després `supressio.sql`, `supressio.down.sql`. Proves: `scripts/test-concurrencia.sql`, `scripts/prova-alhora.cjs` (dues connexions de veritat), `scripts/test-copia.sh`, `scripts/e2e/concurrencia.cjs`, `scripts/prova-api.cjs`.

## Com funciona

Cap app no escriu directament a les taules d'objectius i preferències. Tot passa per funcions del servidor. Cada camp té un número de revisió: qui escriu diu quina veia. Si ja no és aquella, no canvia res i rep com ha quedat.

| Cas | Què passa |
|---|---|
| Resposta i confirmació alhora | Es guarden totes dues: són camps diferents |
| El valor torna al d'abans, i algú hi escriu amb la pantalla vella | Conflicte. Es compara la revisió, no el valor |
| La mateixa petició dues vegades | La segona no fa res |
| Crear amb la mateixa referència i el mateix contingut | En fa un. La resposta diu `repetida` |
| Crear amb la mateixa referència i un altre contingut, o per a un altre nedador | `REF_USADA`. No crea ni canvia res, i no diu què hi havia |
| Un «no confirmat» antic, escrit com a `false` | En migrar queda buit, que vol dir el mateix. No impedeix canviar cap altre camp. Cap `true` ni cap resposta no es toca |
| Accés retirat mentre una operació és en curs | Si la retirada va davant, l'operació no entra. Si l'operació ja havia començat, acaba i la retirada espera. El permís es comprova després d'haver esperat el torn |
| Una petició antiga arriba tard o desordenada | Conflicte. No desfà res de posterior |
| Tocs seguits al mòbil | S'envien d'un en un. Si un falla, els que esperaven al mateix lloc no s'envien |
| Sense connexió | No es desa i es diu. No hi ha cap cua que ho enviï més tard |
| App antiga | Llegeix. En escriure rep un error. No pot trepitjar res |
| Objectiu arxivat | No el mou ningú, tampoc l'administració |
| Autorització sense resposta clara | Un resultat nul és un no |

**Calendari, pla, convocatòria i preferència són quatre coses.** El calendari oficial (`comp_calendari`) només l'actualitza la coordinació, amb la data de la lectura de la federació: una app antiga no hi pot tornar a posar un programa obsolet. Ajornada i cancel·lada les marca la coordinació amb `calendari_estat`; encara no té pantalla.

### Preferències: la família decideix sobre el programa que veu

La pantalla ensenya el programa vigent i n'envia la versió amb cada decisió.

| Acció | Què demana | Si el programa ha canviat |
|---|---|---|
| Marcar o canviar (`pref_posa`) | Revisió, versió, competició oberta, termini, prova al programa | `programa`: no s'escriu res i rep el programa nou |
| Treure | Revisió, competició oberta, termini | Es pot treure: retirar l'interès no és acceptar cap programa |
| Mantenir (`pref_mante`, «Ho mantinc») | Les mateixes cinc coses que marcar, i el valor que hi havia | `programa` |
| Tornar a enviar el valor que ja hi ha | Res | Diu com està. **No** compta com a acceptar el programa nou |

Mantenir és una decisió: puja la revisió i queda a l'històric. Mentre no es faci, la preferència es conserva i l'entrenador veu quantes proves falten per repassar.

**El termini no fa pujar la versió, a propòsit.** La versió diu què es nedaria: proves i estat. Allargar o escurçar el termini no canvia el que es va triar, i demanar que es confirmi tot cada vegada acostuma a dir que sí sense mirar. El termini vigent es comprova sempre al servidor, la pantalla ensenya el del servidor, i cada canvi queda a `comp_calendari_log`. Si Nereu ho veu diferent, és una paraula a `cal_guarda`.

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
| `comp_calendari` i el seu registre, `event_pref_log`, `suprimits` | Res | Res: el calendari, només amb les funcions | Tot |

`authenticator`, el rol amb què entra l'API, és membre dels tres i no té cap permís propi. `service_role` i `postgres` se salten l'RLS: la seva clau no surt mai del servidor. La guarda de la taula també els atura en un objectiu arxivat o un pas mogut. Llista completa: `scripts/sql/permisos.sql`.

## Abans

1. Proves correctes: `scripts/proves.sh totes`, i `scripts/prova-api.cjs` contra PostgREST.
2. `controls.json`, GitHub Pages amb «GitHub Actions» i l'entorn `autoritzacio` actius. Sense la porta, el codi es publicaria sol.
3. ✋ Dia i hora sense entrenament ni inscripcions obertes que tanquin aquell dia. Avisar els entrenadors.
4. Còpia de seguretat a Supabase, i comprovar-ne la data.
5. `scripts/sql/copia-concurrencia.sql`: desar el resultat **fora del repositori**, xifrat. `empremta.sql`, `empremta-completa.sql` i `permisos.sql`: desar el resultat.
6. **Assaig complet** en un projecte de proves de Supabase, amb dades inventades: aplicar, els tres procediments de recuperació, desfer i tornar a aplicar. A les proves locals ja es fa (`scripts/test-copia.sh`). Amb Supabase encara no s'ha fet: [ASSAIG.md](ASSAIG.md).
7. Dispositius reals: un iPhone i un Android, amb l'app antiga oberta i amb la nova, contra el projecte de proves.

## Durant

1. ✋ `concurrencia.sql`, sencer, i després `supressio.sql`. Comprova l'estructura abans de tocar res. Bloqueja les dues taules mentre dura, uns segons. Si alguna cosa no quadra, no canvia res i diu per què.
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
4. ✋ **Recuperar dades.** La migració no cal desfer-la: cap dels tres procediments no reobre permisos. A sota.

### Tres procediments, cadascun per a una cosa

Primer, sempre, executar el fitxer desat al pas 5: **no toca res en ús**, ho deixa tot a l'esquema `copia`, on no arriba cap app. Cada script, sense l'ordre de fer-ho, només ensenya què faria. En acabar, `drop schema copia cascade`.

| | Quan | Què fa | Què no fa mai |
|---|---|---|---|
| 1. `recupera-perdudes.sql` | Falten files | Torna les que no hi són, amb respostes, confirmacions i identificadors | Tocar les que hi són. Tornar un nedador suprimit. Tornar sol un objectiu que consta com a eliminat: cal dir quin |
| 2. `recupera-valors.sql` | Hi són, però amb un valor equivocat | Ensenya cada diferència, amb qui la va fer i quan, i corregeix només les triades | Decidir què és un error. Desfer el que s'ha fet després. Moure un arxivat |
| 3. `restaura-completa.sql` | Excepcional: 1 i 2 no serveixen | Torna objectius i preferències al moment de la còpia, i diu quants canvis es perden | Canviar permisos o funcions. Tornar suprimits. Esborrar l'històric |

A tots tres les revisions pugen: cap mòbil amb la pantalla vella no hi pot escriure a sobre.

**Si es restaura TOTA la base** amb una còpia de Supabase, també tornen comptes esborrats, accessos retirats i permisos antics. Just abans cal desar una altra `copia-concurrencia.sql`. Després, amb l'API aturada: les migracions que falten, aquella còpia, i `tanca-despres.sql`. Només treu accessos, mai en dona.

`torna-definicions.sql` és per a després d'una marxa enrere, i s'hi nega si la migració està aplicada.

**Dues empremtes.** `empremta.sql` diu si el contingut esportiu és el mateix encara que pugin les revisions. `empremta-completa.sql` compara cada columna de cada fila: identificadors, revisions, referències, dates, autors, calendari i històrics.

**Què recorda l'històric.** Objectius: creació, respostes, confirmacions, estat, eliminació i, si ho canvia l'administració, títol, prova, temps i dates. Preferències: cada valor, el d'abans, la revisió i la versió del programa. Calendari: programa, estat i termini. El que es va canviar **abans** d'aplicar la migració no hi és.

Tornar a aplicar la migració després d'una marxa enrere conserva els identificadors i l'històric.

`desenvolupament.down.sql` s'atura si hi ha històric: esborraria els objectius.

## Què no pot garantir

- **Retirar l'accés no recupera el que ja s'ha llegit.** Talla les peticions noves a l'instant. Una operació que ja s'estava executant acaba. Les dades que ja són en un mòbil hi són fins que es connecta o caduquen: [SUPRESSIO.md](../SUPRESSIO.md).
- No se sap si ha respost el nedador o la família: comparteixen compte.
- Si s'esborra un nedador i, al mateix moment, un entrenador li crea un objectiu, l'objectiu pot quedar. L'inventari de després ho diu.

## Amb què s'ha provat

| | Proves locals | Producció |
|---|---|---|
| Postgres | 17.12 (i 16 a GitHub) | 17.12 |
| API | PostgREST 12.2.3, amb testimonis signats | La de Supabase: no s'hi ha provat res |
| Navegador | Chromium, amb mides de mòbil | Cap iPhone ni Android de veritat |
| Connexió dolenta | Crides perdudes i respostes perdudes, simulades | — |

Local correcte no vol dir Supabase correcte. Falta l'assaig del pas 6 i els mòbils del pas 7.
