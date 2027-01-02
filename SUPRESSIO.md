# Baixa i supressió de dades

**Proposta.** L'ha d'aprovar l'entrenador responsable amb el responsable de protecció de dades del club. Avui no hi ha cap botó que ho faci tot, i no se'n farà cap sense aquesta aprovació. Aquest document no és assessorament legal.

## Tres coses diferents

| | Què vol dir | Què passa avui |
|---|---|---|
| **Baixa del compte** | Una persona deixa de fer servir l'app | `coach_delete_user` esborra el compte, «Com estàs» i els objectius personals. Si queda un altre compte de la mateixa fitxa (un pare, una mare), la fitxa es queda |
| **Baixa esportiva** | El nedador deixa el club | Es treu del grup i de les llistes noves. L'assistència i els resultats es conserven mentre el club decideixi |
| **Supressió** | Es demana que s'esborrin les seves dades | Procediment manual, amb aquest inventari. Esborrar l'últim compte **no** és una supressió |

Una fitxa pot tenir diversos comptes. El mateix compte el fan servir el nedador i la família. Per això l'històric diu «compte del nedador» i mai qui dels dos ho ha fet.

## On hi ha dades d'un nedador

`scripts/sql/inventari-nedador.sql` compta les files de cada taula per a una clau i un nom. Mira totes les taules, també les que es creïn més endavant.

| Lloc | Què hi ha | Marxa amb l'últim compte | En una supressió |
|---|---|---|---|
| `profiles`, `feedback`, `goals` | Compte, consentiment, «Com estàs», objectius personals | Sí | Esborrar **tots** els comptes de la fitxa |
| `invites` | Nom i clau a cada codi | No | Esborrar els codis |
| `tech_reviews`, `swimmer_awards`, `comp_focus`, `event_prefs`, `swimmer_goals`, `swimmer_goal_log`, `event_pref_log`, `coach_notes`, `swimmer_settings` | Fitxa de CNE Nedadors | Sí | Comprovar-ho |
| `coach_sync` | Nom, any, marques a mà, proves previstes | No | Esborrar la fila |
| `comp_convocatories` | Convocatòries i equips de relleus | No | Esborrar-les, i el nom als equips dels altres |
| `comp_info` | Informació de la competició, text lliure | No | Buscar-hi el nom |
| `assist_groups`, `assist_marks` | Membres dels grups i assistència, amb nom | No | Treure'l del grup i esborrar o anonimitzar l'assistència |
| `sync_docs` | Fitxa dels entrenadors i sessions en directe | No | Esborrar la fitxa i treure'l de cada sessió |
| `train_plans` | Plans: prioritats, llicència, notes | No | Treure'n la clau |
| `club_data` | Resultats i sèries de la federació | No | Treure'l. El procés automàtic l'hi torna a posar si no es posa a la llista de baixes (`gone`) |
| `anon_notes` | Notes sense nom | No se sap de qui són | Buscar-hi el nom al text |
| Magatzem `series` | PDF de sèries, amb nedadors de tots els clubs | No | Esborrar el PDF |
| Mòbils dels entrenadors | Còpies de tot això | No | Marxen quan el mòbil es connecta. Un mòbil que no es connecta mai més les conserva: bloquejades si encara tenia canvis per enviar |
| Mòbils de la família | La seva fitxa, 30 dies com a màxim | En obrir l'app | — |
| Fitxers «Desa una còpia» | El que l'entrenador hagi desat | No | Demanar a cada entrenador que els esborri |
| Còpies de Supabase | Tota la base | No | Caduquen segons el pla contractat. Comprovar-ho abans de respondre la petició |
| Còpia feta abans d'una migració | Objectius i preferències | No | Esborrar-la quan la migració es doni per bona |
| Historial públic del repositori | Resultats i PDF antics | No | Obert: és el control `historial` |
| Converses i fitxers amb Nereu o altres assistents | El que s'hi hagi enganxat | No | Esborrar-ho a cada servei |
| Web de la federació | Resultats públics | No depèn del club | Cal demanar-ho a la federació |

## Com es relaciona tot

Buscar el nom i la clau **no** garanteix trobar-ho tot. Una abreviació, un sobrenom en una nota o una foto d'una llista no hi surten. Per això se segueixen les relacions, no només el text.

| Des de | Porta a | Com es comprova |
|---|---|---|
| Nedador → clau (`swimmer_key`) | Totes les taules amb aquesta columna | Automàtic, també les taules noves |
| Clau → comptes (`profiles.swimmer_id`) | Pot haver-n'hi més d'un: nedador, mare, pare | Automàtic. Cal preguntar si algun és d'un germà |
| Compte → `auth.users` | Correu, últim accés, «Com estàs», objectius personals | Marxa amb el compte |
| Clau → codis (`invites`) | Nom, encara que no s'hagi fet servir mai | Automàtic |
| Clau → grup, assistència, fitxa sincronitzada | Nom escrit a cada lloc | Automàtic |
| Clau → resultats i sèries | Nom oficial, any, marques | Automàtic |
| Clau antiga o segona clau | Un canvi de nom o una fitxa repetida fan dues claus | **A mà**: buscar per any i cognom |
| Text lliure: notes, comentaris, informació de competicions, equips de relleus | Nom de pila, sobrenom, inicials | **A mà**: l'inventari en troba el nom exacte i prou |
| Sessions en directe i plans | Claus dins del document | L'inventari les compta. Es treuen **a mà** |
| Magatzem de fitxers | PDF de sèries, amb molts clubs | **A mà** |
| Fora de la base | Còpies exportades, mòbils, historial del repositori, correu, Nereu i altres assistents, federació | **A mà**, amb la llista de dalt |

## Ordre d'una supressió

✋ vol dir que cal el sí de l'entrenador responsable. Les funcions són a `nedadors/supressio.sql`, **proposta no aplicada**.

1. Registrar la petició (a sota). Comprovar qui la fa i de quin nedador.
2. Inventari (`inventari-nedador.sql`), i seguir la taula de relacions. Desar-ne només els recomptes.
3. Decidir, amb el responsable de protecció de dades, què s'esborra, què es conserva i per què.
4. ✋ `select * from public.suprimeix_nedador('la-clau')`, o amb les taules que es conserven: `suprimeix_nedador('la-clau', '{assist_marks}')`. En una sola operació el posa a la llista de baixes, l'esborra de la base amb tots els comptes i n'apunta l'empremta. No fer-ho mentre corre l'actualització automàtica.
5. El que va a mà: text lliure, sessions, plans, PDF i tot el de fora de la base.
6. Repetir l'inventari. Només ha de sortir a la llista de baixes, que és el que impedeix que torni, i al que s'hagi decidit conservar.
7. Demanar als entrenadors que obrin l'app amb connexió i que esborrin les còpies desades.
8. L'endemà, després de l'actualització automàtica: `select * from public.suprimits_que_hi_son()`. Ha de sortir buit.
9. Respondre, dient també què es conserva, per què, i què no depèn del club. Tancar el registre.

## Que no torni

| Com podria tornar | Què ho impedeix |
|---|---|
| El procés automàtic de resultats | La llista de baixes. Porta la clau: sense ella no sabria qui saltar-se |
| Un mòbil d'entrenador amb dades velles | En connectar-se llegeix la mateixa llista i esborra la fitxa |
| Una còpia d'objectius i preferències | Els tres procediments de recuperació comproven el registre de suprimits |
| Una còpia de tota la base | `tanca-despres.sql`: torna a suprimir, torna a esborrar comptes i torna a retirar accessos |
| Algú el torna a donar d'alta a mà | Res ho impedeix. `suprimits_que_hi_son()` ho detecta |

El registre (`suprimits`) no porta noms ni claus, només un resum. Qui ja té la clau pot comprovar si hi és: és una dada seudonimitzada, no anònima. Quant es conserva el registre i la llista de baixes ho ha de dir el responsable.

Si dos comptes del mateix nedador s'esborren alhora, també s'esborra tot. Abans podia quedar-hi tot, perquè cada esborrat veia l'altre compte encara viu. **Aquest error és a la base d'avui** i es corregeix amb `concurrencia.sql`.

## Registre de peticions

Es porta **fora** de les apps i del repositori, en un lloc del club amb accés restringit.

| Camp | Exemple |
|---|---|
| Número i data d'entrada | 2027-01, 10 de gener |
| Qui ho demana, en nom de qui, i com s'ha comprovat | Mare, amb document |
| Què demana | Supressió, accés o rectificació |
| Data límit de resposta | La que toqui |
| Decisió, i què es conserva i per què | |
| Recomptes de l'inventari, abans i després | |
| Serveis de fora avisats | Federació, assistents |
| Data i text de la resposta | |
| Comprovació de l'endemà i després de cada restauració | |

**Terminis.** L'Agència Andorrana de Protecció de Dades diu que s'ha de respondre «sense dilació» i en un màxim d'un mes, que es pot allargar dos mesos més si és difícil i se n'ha informat dins del termini, i que la supressió té excepcions: [drets](https://www.apda.ad/drets). Una violació de seguretat es notifica, si és possible, en un màxim de 72 hores des que se'n té constància, i també cal informar els afectats: [notificacions](https://www.apda.ad/notificacions). Consultat el 2 de gener de 2027. Què aplica a cada cas ho determina el club amb el responsable de protecció de dades.

## Què es guarda als mòbils i quant

Els dies són a `boveda.js` (`DIES`). **Provisionals.**

| | Exemples | Sense comprovar el compte |
|---|---|---|
| Consulta | Resultats, sèries, PDF, preferències, convocatòries | **S'elimina** als 2 dies. Torna sol amb connexió |
| Peu de piscina | Fitxes, llistes, pla, sessions en directe | **Es bloqueja** als 3 dies. S'elimina si tot el que s'hi va escriure ja és al servidor |
| CNE Nedadors | Només la pròpia fitxa, sense «Com estàs» | S'elimina als 30 dies |

Amagar és no ensenyar-ho. Bloquejar és no obrir-ho fins que el servidor confirmi el compte: les dades hi són, i algú amb el mòbil i coneixements tècnics hi podria arribar. Eliminar és esborrar-ho del mòbil. L'app fa servir la paraula que toca a cada pantalla.

Aquests terminis els aplica l'app quan s'obre. Un mòbil apagat, o on no s'obre l'app, conserva el que tenia.
