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
| `tech_reviews`, `swimmer_awards`, `comp_focus`, `event_prefs`, `swimmer_goals`, `swimmer_goal_log`, `coach_notes`, `swimmer_settings` | Fitxa de CNE Nedadors | Sí | Comprovar-ho |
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

## Ordre d'una supressió

1. Comprovar qui ho demana i de quin nedador. Apuntar la data.
2. Passar l'inventari i desar-ne només els recomptes.
3. Decidir, amb el responsable de protecció de dades, què s'esborra i què cal conservar, i per què.
4. Posar-lo a la llista de baixes del procés automàtic. Si no, els resultats tornen.
5. Esborrar, en una sola transacció, el que diu la taula. Els comptes, al final.
6. Repetir l'inventari: ha de donar zero, tret del que s'hagi decidit conservar.
7. Demanar als entrenadors que obrin l'app amb connexió i que esborrin les còpies desades.
8. Respondre, dient també què no depèn del club.

## Què es guarda als mòbils i quant

Els dies són a `boveda.js` (`DIES`). **Provisionals.**

| | Exemples | Sense comprovar el compte |
|---|---|---|
| Consulta | Resultats, sèries, PDF, preferències, convocatòries | **S'elimina** als 2 dies. Torna sol amb connexió |
| Peu de piscina | Fitxes, llistes, pla, sessions en directe | **Es bloqueja** als 3 dies. S'elimina si tot el que s'hi va escriure ja és al servidor |
| CNE Nedadors | Només la pròpia fitxa, sense «Com estàs» | S'elimina als 30 dies |

Amagar és no ensenyar-ho. Bloquejar és no obrir-ho fins que el servidor confirmi el compte: les dades hi són, i algú amb el mòbil i coneixements tècnics hi podria arribar. Eliminar és esborrar-ho del mòbil. L'app fa servir la paraula que toca a cada pantalla.

Aquests terminis els aplica l'app quan s'obre. Un mòbil apagat, o on no s'obre l'app, conserva el que tenia.
