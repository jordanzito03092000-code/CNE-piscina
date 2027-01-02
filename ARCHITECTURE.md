# Arquitectura

Estat del 30 de desembre de 2026.

## Vista general

```
fan.ad (calendari, PDF) ──► GitHub Actions ──► fan-data.js, inscripcions.ics ──► GitHub Pages
                                   │
                                   └─ resultats i sèries (OIDC) ──► fan-import ──► Supabase
                                                                                     ▲  ▲
                            CNE Piscina (entrenadors) ── compte + RLS ───────────────┘  │
                            CNE Nedadors (nedadors i famílies) ── compte + RLS ─────────┘
```

El codi és públic i les dades personals no. La protecció és al servidor (RLS). El que fa el mòbil només evita que hi quedin còpies.

## Capes

| Capa | On és | Què fa | Què no pot fer |
|---|---|---|---|
| Criteris | `shared/criteris.js` | Els números que són una decisió d'entrenador, amb font i estat de validació | Calcular |
| Càlculs | `shared/*.js` | Funcions pures: reben dades i tornen resultats | Tocar la pantalla, la xarxa o el mòbil |
| Dades | `boveda.js`, `nuvol.js`, `privat.js`, `nedadors-sync.js` | Desar al mòbil i sincronitzar | Decidir |
| Pantalles | la resta de l'arrel i `nedadors/app.js` | Ensenyar, preguntar i confirmar | Portar criteris propis nous |

Els mòduls de `shared/` funcionen igual al navegador i a Node. Per això es proven sense obrir l'app.

### Mòduls de càlcul

| Mòdul | Per a què |
|---|---|
| `ritmes` | Ritme de prova amb parcials o estimat, sortida i recuperació, velocitat crítica |
| `serie` | Mitjana, variació, % de la marca i pèrdua d'una sèrie |
| `compliment` | Previst i fet, sèrie a sèrie i nedador a nedador, segons el carril |
| `control` | Protocols de test i evolució, només entre tests fets en les mateixes condicions |
| `calendari-tests` | Quin test i quin dia, segons els cicles i les competicions |
| `afinament` | Estratègies d'afinament i què ha decidit l'entrenador a cada competició (`p.af`). Cap xifra |
| `referencies` | Què hi cap per horari i què recomana l'entrenador al grup (`p.rf`) |
| `diferencia` | Millor marca, diferència, seqüència de les tres últimes i dispersió. Cap judici |
| `analisi` | Anàlisi individual d'una prova amb dades que ja hi ha, i què falta |
| `calendari-proves` | Competicions obertes i proves que accepta el servidor (`comp_calendari`) |
| `plan` | Cicles, setmanes, afinament, metres i zones reals del dia, previst i fet |
| `sessions`, `proves`, `propostes` | Munten i comproven sessions, per dia o per prova |
| `valida` | Errors de càlcul i avisos d'un entrenament |
| `classif`, `tria` | Mínimes i proposta de proves |
| `assist` | Horaris, llistes i percentatges |
| `nereu`, `pregunta` | Nereu escrit: entén la pregunta i separa fets, deduccions, hipòtesis i dades que falten |
| `calibra` | Ritmes calibrats: què falta per desar-los, quan es poden aplicar, historial i ordre de prioritat |
| `condicions` | Material, sortida, distribució del ritme i consigna: registrat, llegit del text o no registrat; previst i real; les tres recuperacions |
| `velocitat` | Metres al màxim, velocitat pura o sota fatiga, i descans parat i suau |
| `desat` | Com es parteix, s'ajunta i es compara la planificació per desar-la |
| `direccio`, `temporada` | El fil de la temporada, la prioritat de cada nedador i replanificar una setmana |
| `etapes`, `blocs`, `pla-fisic` | Sis etapes per habilitat, el bloc principal explicat (sis preguntes, `BLOCS.PREG`, també per a la fitxa de traspàs) i el físic de cada cicle |
| `motor` | Un objectiu tècnic o físic: fitxes, tasques i dies que hi van bé |
| `models` | Sis maneres d'organitzar una temporada, comparades amb el pla que hi ha |
| `descans` | Dies lliures, pauses de la temporada i sessions de primera hora |
| `cicles` | Canvi de data o resposta del grup: quins cicles es podrien moure i què es conserva |
| `fonaments` | Quins criteris fa servir una proposta, signats o per validar |
| `junta` | Unió de canvis de dos mòbils |

`app.js` encara porta dues taules de referència, que són dades i no criteris: conversió entre distàncies per categoria (rànquings de la FCN) i la corba de World Aquatics.

## Criteris i validació

Cada entrada de `shared/criteris.js` té nom, valor (`v`) o lloc on és (`a`), font i dos camps:

- `nereu`: versió i document de la base de coneixement que l'ha contrastat.
- `entrenador`: data en què l'entrenador responsable l'ha aprovat.

Només és **validat** si hi són tots dos. `US` diu quins criteris hi ha darrere de cada recomanació, i `senseValidar()` escriu l'avís a la pantalla mentre en falti algun. Avui n'hi ha 34 i set de validats. **Validat vol dir contrastat i aprovat, no demostrat:** `CRITERIS.md`, que surt del registre, separa els aprovats pel club, els que tenen fonament científic (`cient`) i els que falta comprovar amb dades del CNE (`dades`; avui, tots).

**Temps, adaptació i demanda** (`shared/temps.js`). `temps` calcula la durada per al grup amb els carrils de `SESSIONS.graella`; `temps(...)` és l'únic lloc on es compta, també per a les propostes. A la sessió del pla s'hi desen, si l'entrenador ho toca: `tps` (valors i nivell), `i.pri` (1 essencial, 2 complementari, 3 opcional), `i.ex` (segons d'explicació), `aj` (tasques ajornades) i `dm` (demanda: `pre` i `post`, amb `met`, `neu`, `tec` i `men` d'1 a 3). `adapta` només proposa. Cap càlcul de càrrega llegeix `dm`.

**Velocitat** (`shared/velocitat.js`). `esprint` diu els metres al màxim i `tipus` si és pura, sota fatiga o per revisar (més de 50 m sense objectiu clar). L'interval de descans només s'aplica a la pura i compta el temps parat a la paret. El tram suau de dins de la repetició es registra a part: metres a la planificació i segons en directe, si es marca el final de l'esprint amb el parcial. Sota fatiga, `avalua` descriu la caiguda respecte de la millor repetició i la compara amb l'última sèrie idèntica. No posa nota: no hi ha llindar aprovat.

**Ritmes.** Un sol camí, `resolRitme` a `sessions.js`, per a la planificació, el directe, la biblioteca i la llista de Ritmes. L'ordre és a `CALIBRA.resol`:

1. Escrit per l'entrenador a la sèrie («ritme 1:20»).
2. Calibrat vigent del nedador (`shared/calibra.js`, a `S.fit[clau].cal`, amb un historial que només creix).
3. Teòric (`shared/ritmes.js`), des de la millor marca. Si no és de la mateixa prova i piscina o té més d'un any, surt com a estimat (≈). Una referència de Ritmes només es fa servir si no hi ha cap marca.

L'**executat** no entra mai a l'ordre: amb 3 repeticions en 6 setmanes i totes les condicions confirmades es pot proposar, amb el nombre de sessions d'on surt. Les repeticions sense confirmar surten a part (`pend`) i no compten, i calibrar és sempre un gest de l'entrenador. Un calibratge només s'aplica a la mateixa zona, distància, estil i piscina, nedant complet, sense material, sortint de paret i a ritme constant (`CALIBRA.comparable`). Prebenjamí i benjamí només tenen el ritme que s'escrigui a la sèrie.

### Exercicis en sec (CNE Nedadors)

- `nedadors/exercicis-dades.js`: les 56 fitxes. `grup` diu on surt (`sol`, `casa`, `club`), `aut` quin permís cal i `petits` si és per a Prebenjamí i Benjamí. Les aprovacions són a `exercicis-validacions.js`.
- `nedadors/exercicis.js`: catàleg i fitxa. El filtre de qui veu què és `veu()`. És presentació, no seguretat: els textos són públics i no porten cap dada de ningú.
- `nedadors/ex3d/`: `id-0.mp4` i `id-1.mp4` (els dos angles, amb la mateixa línia de temps), `id-0.jpg` i `id-1.jpg`, `id-f1` a `id-f3` (passos) i `id-no` (error). Fets amb figura MakeHuman (CC0) i Blender. El `sw.js` els desa quan es miren; si es refan, cal pujar `MEDIA`.
- `nedadors/exercicis-bio.js`: classificació de cada fitxa, en text amb un camp per línia que llegeix `EX_LLEGEIX`: patrons, moviments, pla de moviment, eix de rotació (local o global), força externa, força que fa el nedador, reacció que rep dels suports i cap on es mou, per separat, què cal estabilitzar, resistència, motors, sinergistes, estabilitzadors, teixits que s'estiren, fases, posició i suports, prerequisits (tècnics, de material i de sessió), relacions entre fitxes, variants (cada una pot portar la seva dosi) i dosi. Les relacions diuen què és l'altra fitxa respecte d'aquesta; `test-relacions` comprova que totes dues direccions quadrin. Cada relació amb la natació respon quatre preguntes: quina capacitat, en quina fase concreta, com es comprovaria a l'aigua i quina evidència hi ha, amb límits i fonts. `EX_PERMIS` separa qui la veu, autorització, prescripció i supervisió.
- `nedadors/exercicis-media.js`: petjada dels vídeos i les imatges, generada per `scripts/gen-exercicis-media.cjs`. Si se'n refà un, s'ha de tornar a passar; `test-versions` ho comprova.
- `nedadors/exercicis-validacions.js`: registre d'aprovacions i dictàmens, que només creix. Cada una porta la petjada del que es va aprovar (`shared/versions.js`): si canvia una part, només cau l'aprovació d'aquella part. Una dosi es firma per exercici, variant, objectiu i perfil (`dosi-clau`). `node scripts/petjades.cjs` dona les petjades d'ara.
- `nedadors/candidats/`: fitxes proposades, en tandes (`tanda-a.js` a `tanda-e.js`; la E és la de força reactiva; la D és la del material del club i a `FORA` diu què no s'hi ha posat i per què), amb el lector comú `llegeix.js`. Cap pantalla les carrega. `test-candidats` en comprova els camps, les relacions i que no xoquin amb el catàleg.
- `shared/dosi.js`: qui mana (restricció, prescripció, dosi validada, rang general), els quatre nivells d'una dosi (general, de la variant, validada, individual), quins camps exigeix cada tipus de treball, si una prescripció està completa i comprovació de coherència. No converteix unitats, no proposa càrregues ni les augmenta.
- `shared/avisos-sec.js`: 23 regles i una de retirada (A11, unida a A10), amb identificador, versió i font. Les fa servir la part de físic de la planificació. Distingeix planificar d'executar: el que només se sap a l'hora de fer la sessió no bloqueja un esborrany. Si falten dades, un bloqueig es manté i una advertència diu que no es pot valorar. Els casos, d'una regla i de sessions senceres, són a `scripts/avisos-sec-casos.js`; `node scripts/test-avisos-sec.cjs --registre` escriu entrada, esperat i obtingut.
- `shared/material.js`: inventari del material de treball en sec, què demana cada exercici i variant, quants nedadors hi caben i si arriba per a unes estacions. El que no se sap queda en `null` i es diu; no se suposa. Els pesos són els que l'entrenador pot considerar, no una recomanació. `test-material` ho comprova.
- `shared/constructor-sec.js`: filtres, temps d'un bloc i proposta d'exercicis compatibles. No proposa mai sèries, repeticions, pes ni descans.
- `nedadors/preparacio.sql`: proposta no aplicada per a rutines i prescripcions. Les prescripcions no es reescriuen: guarden una còpia congelada i se substitueixen. No desa cap motiu de salut. Un permís val per a un nedador, un exercici i una variant, i té data de final; un exercici aturat ho està en totes les variants i rutines. `scripts/registre-preparacio.sql` ho intenta tot i `REGISTRE=fitxer scripts/test-sql.sh` en desa l'esperat i l'obtingut. La base no es refia del que envia l'app: cada prescripció es contrasta amb el registre d'exercicis (`prep_catalog`), que diu, per versió, si l'exercici i la variant existeixen, si estan validats, quins objectius admeten, quin permís i quina supervisió demanen, els requisits i els límits de la dosi. El nom i les consignes els posa el servidor. L'app no pot escriure al registre, i les parts es firmen a `prep_signs`. Si es retira un permís, la prescripció queda en pausa: no passa mai sola a «amb l'entrenador».
- `nedadors/preparacio-cataleg.sql`: el contingut d'aquest registre, generat per `node scripts/gen-preparacio-cataleg.cjs` a partir del catàleg i de les tandes. S'ha de tornar a generar quan canvia una fitxa; `test-preparacio-cataleg` ho comprova. Tampoc s'ha aplicat.
- `shared/fisic.js` i `fisic.js`: sessions d'aigua, de físic i combinades dins de la planificació. El físic d'una categoria és una sessió més del dia, amb la clau `categoria~fis`; qui compta metres la ignora. Les plantilles (`tfis`) i l'inventari (`inv`) són al pla del grup. `F.conjunta` diu quin físic acompanya cada tipus d'aigua: és una orientació que Nereu ha acceptat com a tal, i surt sempre sense dosis. Força màxima, hipertròfia i potència només hi surten si l'entrenador les tria
- `jornada.js`: diverses sessions en un dia, objectius, ordre dels blocs i resum. La primera sessió es desa com sempre; les altres, amb `~s2`, `~s3` o `~s4` després de la categoria (`Infantil~s2`, `Infantil~s2~fis`), i el seu nom, hora, tipus i objectius són a `days[dia].jor`. `PLA.diaS` dona el dia vist des d'una sessió. El resum compta metres, minuts d'aigua i minuts de físic per separat
- `shared/families-sec.js`: la fitxa pròpia de cada variant (què manté i què canvia, permís, dosi, dificultat, estabilitat, coordinació i material) i la comparació entre dues variants.
- `shared/cadenes.js`: exercici, capacitat, habilitat a l'aigua i indicador que es pot mirar, amb el grau de certesa. El fan servir les dues apps. Una hipòtesi es diu hipòtesi.
- `shared/referents.js`: fonts consultades, què n'hem llegit de debò, què diuen, a qui s'apliquen i amb quins límits.
- `nedadors/sis-preguntes.js`: el text de les sis preguntes de cada fitxa del nedador.
- La variant d'un nedador és a `item.ind[nedador]`, amb `ex` i `variant` si fa un altre exercici del mateix patró (`C.germans`). La dosi del grup no hi passa.
- `shared/sec-cataleg.js`: el que el constructor necessita de cada exercici. Generat per `scripts/gen-sec-cataleg.cjs`.
- `shared/sessions.js`, `conjunta()`: una mateixa sessió d'aigua per a les categories que entrenen juntes, d'aleví a absolut, amb els metres i els ritmes de cada una. Un grup de tecnificació no hi entra: té el seu pla i les seves prioritats.
- `nedadors/academia-dades.js` i `nedadors/3d/`: l'acadèmia, amb els quatre estils i set habilitats en 3D. Cada moviment és un fitxer `a-*.js` amb postures clau i els seus errors; `giratori.js` els dibuixa. És educatiu: sortides, viratges i treball sota l'aigua diuen sempre que no es provin sense l'entrenador
- `nedadors/aprendre.js` i `aprendre-dades.js`: «Per a tu», «A casa» i «Aprèn». No desa ni envia res. L'exercici assignat ve de `my_prep()` i només es demana si `CNE_PREP` és cert, perquè el SQL no està aplicat.
- `nedadors/3d/`: animacions que es poden girar (three.js r128, MIT). Només es baixen quan se n'obre una. `giratori.js` dibuixa; `a-*.js` porta les postures; `marques.js`, les etiquetes i l'error.
- Fitxa d'un exercici: el model en 3D surt sol, es gira a tots els nivells i el vídeo queda de reserva si no es pot baixar. A l'acadèmia hi ha detalls de prop sincronitzats (`dets`), camí de les mans per fases, l'ona i una pausa al moment de l'error.
- `ACADEMIA.tecs`: tècnica a l'aigua que només es fa amb l'entrenador (ondulacions verticals). Al nedador només li serveix per mirar.
- **Metodologia CNE.** Cada unitat nova va en un fitxer propi que s'afegeix als dos de base: `unitats-2.js` i `unitats-entrenador-2.js` són la d'aprenentatge motor. `unitats-3.js` i `unitats-entrenador-3.js` són la de biomecànica; les seves dades de dibuix són a `UNITATS.AIGUA`, i `UNITATS.cicles` i `compara` calculen freqüència i distància per cicle. `shared/biomecanica.js` amplia la de l'entrenador: seqüència de cada estil (`SEQ`), connexió entre físic, tècnica i aigua (`CONNEXIO`), les cinc preguntes de cada fitxa (`cinc`) i la tasca de cada error del visor (`TASCA3D`). `shared/unitats.js` té el que comparteixen les dues apps: fonts, dades de les visualitzacions, versió per a nedadors en tres nivells i versió per a famílies. `shared/unitats-entrenador.js` té les fitxes de l'entrenador, l'aplicació a l'entrenament i els criteris per saber si s'ha après; només el carrega CNE Piscina. `shared/unitats-visor.js` ho pinta i `metodologia.js` és el diàleg de CNE Piscina. Cada fitxa separa estudis (`sap`, amb font), criteri d'entrenador (`cr`) i què no se'n pot concloure (`no`). Cap dada de cap nedador, res no es desa. Ho comproven `test-unitats`, `e2e/unitats` i `e2e/laboratori`. Les fletxes de «Com es mou i s'orienta» surten del moviment del dibuix: sentit sí, magnitud no. `unitats-4.js` i `unitats-entrenador-4.js` són la de planificació: aquí hi ha `canvi` (dues marques contra la variació publicada), els casos, el mapa i la cadena comuna de sis passos. El nedador no hi pot veure cap sessió: `test-unitats` ho comprova. Al visor 3D, `laboratori` dibuixa quatre capes il·lustratives (moviment, superfície, alineació i propulsió conceptual). `unitats-4.js` i `unitats-entrenador-4.js`, planificació; `unitats-5.js` i `unitats-entrenador-5.js`, rendiment, amb `UNITATS.parcials` i `errorCrono`. `UNITATS_COACH.PARELLES` lliga les fitxes de totes les unitats i `lligat('unitat/fitxa')` en dona les veïnes. `unitats-6.js` i `unitats-entrenador-6.js`, salut: `UNITATS.nit` resta hores, `UNITATS_COACH.SENYALS` lliga cada senyal amb una resposta fixa i `rev` diu quin professional ha de revisar cada fitxa. `unitats-7.js` i `unitats-entrenador-7.js`, competició: `UNITATS.PLACURSA` són les idees del pla de cursa del nedador i `UNITATS_COACH.prova(distància, estil)` ajunta les dues meitats d'una prova o torna `null` si no existeix.
- **Vídeo i acadèmia.** `unitats-8.js` i `unitats-entrenador-8.js` són les metodologies 13 i 15 i el perquè de cada enllaç (`PERQUE`). `video-lab.js` és el laboratori: treballa per número d'imatge, no per segons, i només amb adreces locals que s'esborren en tancar. `video-mostra.js` es baixa quan es demana i el genera un dibuix amb els moments coneguts, que `e2e/video-lab.cjs` comprova. `dibuixos.js` fa els dos dibuixos tècnics; les direccions són il·lustratives.
- `shared/tecnics.js`: els mateixos exercicis, per afegir-los a un entrenament (`ses.tec`). No sumen metres i la quantitat l'escriu l'entrenador. `shared/transferencia.js`: de l'exercici a l'aigua i quan es poden comparar dues observacions. No desa res. Cap dels dos no es carrega a l'app dels nedadors.
- `shared/tecnica.js`: principis de cada estil i habilitat, diferències entre proves curtes i llargues, què observar i fonts. `shared/visor-aigua.js` l'ensenya a CNE Piscina amb el mateix 3D.
- `shared/vuit.js` i `shared/vuit-dades.js`: vuit validacions separades per animació, lligades a la petjada del fitxer 3D. Si es canvia un `a-*.js`, cal passar `node scripts/vuit-dades.cjs` i les firmes anteriors deixen de valer. Les comprovacions del dibuix no validen cap moviment.
- `nedadors/candidats/origens.js`: d'on surt cada fitxa. Cap no s'atribueix a un autor si no se n'ha comprovat la font.
- `shared/transfer-sec.js`: de cada capacitat, quina variable es podria mirar a l'aigua, amb quina prova i amb quins límits. Cap està connectada a dades reals ni en treu conclusions.
- No desa res, no crida Supabase i no toca el pla. La taula `exercises` ja no es fa servir.

### Estats, ordre i perspectives

- Una capacitat té un sol estat per nivell (`DIRECCIO.ESTATS`). `contradiu` compara un nivell amb el de dalt; `marc.*.jus` en guarda el motiu. `marc.*.eta` guarda l'etapa de cada habilitat.
- `TEMPORADA.jerarquia` ordena les propostes en set nivells. Cada un només desempata el de dalt. Cap número no es mostra: només el motiu.
- Es desa dins del pla: `p.cmp[competició]` (objectius i anàlisi), `p.m[].fp` (físic del cicle), `p.ind[nedador].pd` (el que espera ocasió) i `p.vrt` (dies que es mira enrere). Mai el motiu d'una absència.
- `perspectives.js` només llegeix el pla. El color diu la zona prescrita, no la resposta.
- Un pla del tot ple fa uns 290 kB i el servidor n'accepta 300. Abans de fer servir el registre de decisions durant anys convé posar-lo en una taula pròpia, amb permís.

### El fil de la temporada

`shared/direccio.js` (càlculs) i `direccio.js` (pantalla). Lliga els nivells del pla, la sessió i Metodologia CNE.

- Es desa dins del pla del grup: `marc.t` (temporada), `marc.m[índex]` (macrocicle), `m[].marc` (cicle; l'objectiu continua a `goal`), `marc.s[dilluns]` (setmana) i `dec` (decisions, que només creix). No cal cap taula nova. `test-direccio` comprova que una temporada plena cap a la fila.
- `vigent` calcula què val per a una setmana: mana el nivell més concret. No es copia mai res avall, i per això un canvi a dalt es veu de seguida a baix.
- `CAP`, `FIS` i `HAB` lliguen cada objectiu amb fitxes de Metodologia CNE, per identificador. Si se'n canvia un, `test-direccio` falla.
- `perque` respon sis preguntes, les de `BLOCS.PREG`, i marca a dins les set justificacions de `DIRECCIO.JUST`: estímul, habilitat, per què avui, competicions, físic i aigua, perfils i quan canviar-la. És l'única llista: la fitxa de traspàs ha de llegir les mateixes claus. Cada línia diu d'on surt (`ORIGEN`) i el que falta es diu, no s'omple.
- El motiu d'una sessió és a `days[dia].jor[n].pq`. Res d'això no va a CNE Nedadors ni a Nereu.
- No canvia cap càrrega, no crea cap sessió i no fa dependre res del model de periodització.

`shared/temporada.js` (càlculs) i `temporada.js` (pantalla). Del campionat a l'adaptació, per a cada nedador.

- `p.ind[nedador]` = `{c:{competició:{p,o,i}}, no:[{de,fins,d}], ad:{dia:text}}`: prioritat, objectiu i indicador; dies que no pot venir, sense el motiu; i el que fa diferent un dia. Va a la fila del pla, que només llegeixen els entrenadors. Trenta nedadors amb sis competicions plenes fan uns 56 kB; una temporada amb tots els camps plens a tots els nivells en fa 266, i la fila en permet 300. Abans de publicar-ho cal decidir si `ind` va en una fila pròpia.
- `days[dia].jor[n].rs` = `{i:'si'|'mig'|'no', t}`: què s'ha vist. És del grup i de la tasca.
- `replanifica` rep la setmana i el canvi i torna opcions. `aplica` en fa una, només en dies pendents, i l'apunta a `p.dec` amb `tx` i `f`, la clau de `FONAMENT`.
- `encaix` compta; no diu si l'estímul és prou. `pesEncaix` només ordena propostes.
- `compsNedadors` envia `imp` segons la prioritat individual. Ni la lletra, ni l'objectiu, ni la disponibilitat surten d'aquí.

`shared/motor.js`, `shared/models.js` i `shared/descans.js` (càlculs) i `motor.js` (pantalla). Del que es vol millorar a la tasca, i del pla a la manera d'organitzar-lo.

| Nivell | On es desa |
|---|---|
| Temporada, macrocicle, cicle, setmana | `marc.t`, `marc.m[]`, `m[].marc`, `marc.s[]` |
| Sessió, blocs i tasques | `days[dia].jor[n]` i `days[dia].ses` |
| Adaptació de cada nedador | `p.ind[nedador]` i els grups i variants de la sessió |
| Avaluació i revisió | `jor[n].rs`, els indicadors de cada nivell i `p.dec` |

- `mirades` mira un objectiu des de set llocs: biomecànica, fisiologia, físic, aprenentatge, mental, rendiment i planificació. Cada un porta a la seva fitxa. El físic d'una habilitat és sempre opcional: **un error tècnic no demostra cap mancança física.**
- `tasques` surt de la biblioteca de `sessions`. No hi ha cap biblioteca nova, i els metres i ritmes els calcula la sessió.
- L'objectiu del dia és a `days[dia].jor[n].ot` = `{h, c, m, i}`: habilitat o capacitat, consigna, preparació mental dins de la sessió i què es controla. Posar-lo no crea ni canvia cap entrenament: només fa pujar les propostes que el treballen.
- `compara` diu a favor, en contra i què falta saber de cada model. No els ordena. `esbos` només omple cicles buits, quan l'entrenador el tria, i ho apunta a `p.dec`. Mai toca metres, sessions ni afinament.
- `descans` avisa i prou. L'hora de llevar-se es compta amb `p.mrg`, els minuts que l'entrenador diu que passen entre llevar-se i l'aigua; sense aquesta dada no es dona cap hora. No es pregunta a cap nedador quant dorm. Les setmanes sense natació organitzada es llisten, sense comptar-les contra cap objectiu anual.
- `p.af[competició].j` és el motiu de l'afinament, escrit per l'entrenador.
- `cicles.data` i `cicles.resposta` tornen opcions amb l'abans i el després. Una setmana que guanya un cicle la perd un altre, i la temporada acaba el mateix dia. Els objectius van amb el cicle; sessions, metres i setmanes escrites es queden a la seva data. Si es mou una pausa, s'avisa. Queda a `p.dec` amb la clau `cicles1`.
- La data només es canvia a les competicions pròpies del grup (`p.own`). El calendari oficial no es toca des d'aquí: `mogudes` compara la data d'ara amb la que es va desar en posar-hi la prioritat i ho avisa.
- `fonaments.de` llegeix l'estat de cada criteri al registre. Cap llista escrita a mà diu que una cosa està signada.
- `fonaments.factors` repassa els nou punts que Nereu demana a cada proposta i diu si la dada hi és, si n'hi ha una part o si falta. No puntua res.
- Sis tipus de sessió: aigua, físic i combinada (`fisTria`), tècnica (`ty: 'TEC'`, només si el dia és buit), control (porta als tests) i adaptada (`p.ind[nedador].ad`, que no toca la del grup).
- `proves.opcions` fa servir la prioritat de cada nedador quan en té una de pròpia. Qui no hi va no compta per triar la prova del dia.
- Res d'això no va a CNE Nedadors. `e2e/motor` ho comprova.

### Condicions de cada sèrie

`shared/condicions.js`. Per a cada camp mana el que s'ha registrat a la piscina, després el que s'ha registrat a la planificació i, si no hi ha res, el que diu el text, sempre marcat com a «del text». Confirmar copia el previst i no omple el que faltava. A la biblioteca viatgen dins de la línia: `8x100 AEM crol {material: aletes + tub; sortida: podi; ritme: constant; consigna: màxim}`. Un valor que no s'entén queda sense registrar. Només es confirma quan la sèrie ja s'ha fet, cronometrada o no.

El que l'app ja sap no es pregunta: l'estructura surt de les repeticions (`CONDICIONS.estructura`; `par` només marca parades dins de la repetició) i la consigna prevista, de la zona (`de:'zona'`, que no és una confirmació). `ini`, on comença el crono, només surt en una sortida llançada. Una sessió tancada es pot confirmar des de la fitxa del nedador i queda a `cnd[i].post`: quan, qui i per a quin nedador.

Velocitat sota fatiga: `VELOCITAT.clau` diu si és el mateix exercici i `VELOCITAT.compara`, per quins motius no es pot comparar. Un valor desconegut és un motiu.

### Dades per validar els criteris

Cada sessió en directe (`sync_docs`, `kind='live'`) desa el que cal per comparar el que es va demanar amb el que es va fer:

| Dada | On és |
|---|---|
| Prescrit | `sets[i]` (repeticions, metres, zona, estil, text, sortida) i `obj[i][nedador]` (`t`, `font`, `teo`, `est`, i `cid` si surt d'un calibratge) |
| Executat | `logs[]` (`t` i parcials de cada repetició) |
| Recuperació | `fet[i].so` menys el temps nedat; el tram suau, amb el parcial del final de l'esprint |
| Condicions previstes | `pool` i `sets[i].cnd`: `mat` (llista; `[]` vol dir sense material), `sor`, `rit`, `con`, i si cal `ini` i `par`. Un camp que falta és «no registrat» |
| Condicions reals | `cnd[i].v` per a tothom i `cnd[i].per[nedador]` per a les excepcions. També `st`, `d` i `k` si l'estil, els metres o la manera de nedar no eren els previstos. No toca mai el previst. `post`: confirmacions fetes després |
| Protocol d'un test | `ned.tests[].prots[]`: `ok`, `des`, `nota`, `at`, `per`. Només creix i val l'última. `CONTROL.validesa` diu si el test és vàlid; `CONTROL.calibrable`, si les repeticions poden calibrar una zona |
| Com s'ha cronometrat | `logs[].entry`: `crono` (toc a l'app) o `teclat` (escrit a mà) |
| Esforç segons el nedador | `rpe[i][nedador]`, de 0 a 10, voluntari i sense cap avís. El de tota la sessió ja és a «Com estàs», que no surt d'allà |
| Calibratge posterior | `ned.cal[].hist[]`, amb `font.sids`: les sessions d'on surt |

`obj` es fixa en començar la sèrie i no es recalcula. Les sessions d'abans que existís no en tenen i no es valoren per ritme.

Límits d'ara: el mòbil només té les últimes 30 sessions (el servidor les conserva totes), cada entrenador només veu les seves, les sessions d'abans no tenen condicions registrades, i el descans es calcula a partir de la sortida, no es mesura.

Per incorporar coneixement de Nereu:

1. Nereu contrasta un criteri i en diu el document i la versió.
2. L'entrenador responsable l'aprova.
3. Un commit omple els dos camps i, si cal, canvia el valor. Si canvia el valor sense contrast nou, els camps es buiden.
4. Les proves passen i la pantalla deixa de dir que és una proposta quan tots els criteris d'aquell ús estan validats.

La base de coneixement és privada: aquí només s'hi cita el document, mai el text.

## Dades

Tot gira al voltant de la **clau del nedador**: l'identificador de la FAN o `man-…` si la fitxa s'ha fet a mà. L'uneix `nsKey()`.

| Àmbit | On es desa | Clau | Qui hi escriu |
|---|---|---|---|
| Fitxa, marques a mà, proves previstes | `sync_docs` tipus `ned` | nedador | Entrenadors |
| Tests, debriefings, objectius de l'entrenador | dins de la mateixa fitxa | nedador | Entrenadors |
| Marques oficials, sèries | `club_data` | nedador | `fan-import` |
| Assistència | `assist_groups`, `assist_sessions`, `assist_marks` | grup, dia, hora + nedador | Entrenadors |
| Planificació, tests confirmats | `train_plans` | grup | Entrenadors |
| Entrenaments de cada setmana | `train_plans` | grup + `~` + dilluns | Entrenadors |
| Sessions en directe, entrenaments propis | `sync_docs` tipus `live` i `own` | compte | El mateix entrenador |
| Tècnica, assoliments, objectiu de competició | `tech_reviews`, `swimmer_awards`, `comp_focus` | nedador | Entrenadors |
| Objectius acordats, comentaris de l'entrenador, com veu l'app | `swimmer_goals`, `coach_notes`, `swimmer_settings` (`nedadors/desenvolupament.sql`) | nedador | Entrenadors. El nedador només llegeix el seu via `my_profile` (sense esborranys ni arxivats) i marca la seva percepció amb `goal_percep` |
| Preferències de proves | `event_prefs` | nedador + competició | El nedador |
| Com estàs, objectius propis | `feedback`, `goals` | compte del nedador | El nedador |
| Notes anònimes | `anon_notes` | cap | El nedador, sense identificar |

Com es relaciona:

```
nedador ─┬─ marques ──► ritmes ──► sessió del dia ◄── pla del grup ◄── competicions
         ├─ tests ────► evolució ──► Nereu            │
         ├─ assistència ─► metres fets ◄──────────────┘
         ├─ sessions en directe ─► compliment ─► càrrega
         └─ debriefings ─► prioritats ─► propostes
```

La duresa de «Com estàs» només arriba a la planificació com a mitjana de grup i amb tres respostes o més.

## Sincronització

1. Tot es desa primer al mòbil. Sense xarxa, l'app funciona.
2. El pendent és la diferència entre el que hi ha i l'última versió que el servidor va confirmar. Reenviar no duplica res.
3. Cada document té versió. Si dos mòbils han canviat el mateix, `junta` uneix el que és compatible i pregunta la resta.
4. Sense compte no es carrega cap nom. En sortir, s'esborren del mòbil. Si el servidor retira l'accés, també.

5. Si el servidor rebutja una fila, les altres s'envien igual. L'error es queda escrit a la capçalera, a Ajustos i a la planificació fins que s'arregla, i es torna a provar cada cop més espaiat.

### Objectius: qui escriu què

`swimmer_goals.steps` porta dues veus: la percepció del nedador (`n`) i la confirmació de l'entrenador (`e`). Cadascuna té la seva funció al servidor (`goal_percep`, `goal_confirma`), que bloqueja la fila i canvia només el seu camp. Cada camp té una revisió (`nr`, `er`, `estat_rev`): qui escriu diu quina veia, i si ja n'hi ha una altra rep `conflicte` i com ha quedat. Cap app no escriu directament a la taula. Al mòbil, `enCua` envia els tocs d'un en un. `event_prefs` funciona igual (`revs`), i `comp_calendari` diu quines proves existeixen: només l'actualitza la coordinació. `swimmer_goal_log` guarda cada canvi, amb qui i quan; només el llegeixen els entrenadors del nedador.

### Quan es retira l'accés a un grup

`access_mine()` diu quins grups i nedadors porta ara l'entrenador. Si ha canviat, `privat.js` treu del mòbil les fitxes, les llistes, els plans i els resultats que ja no li toquen. Un mòbil sense connexió no ho sap fins que es connecta: mentrestant, `boveda.js` elimina o bloqueja segons el tipus de dada ([SUPRESSIO.md](SUPRESSIO.md)). Les sessions en directe que l'entrenador va dirigir es conserven: són les seves.

### Preparar una setmana

`calculaPrep` a `sessions.js` demana una proposta per a cada dia i categoria sense entrenament, sobre una còpia dels dies del pla: cada proposta ja compta amb les anteriors. La còpia es llença i només `fesPrep('prd')` desa, en un sol canvi que es pot desfer.

### La planificació d'una temporada

Abans tots els entrenaments anaven dins de la fila del pla. El servidor no accepta plans de 300 kB o més i, amb tres categories, s'hi arribava als dos mesos: el pla deixava d'enviar-se i ningú ho deia. Ampliar el límit només ho hauria endarrerit.

- **Al servidor:** el pla (cicles, dates, prioritats) en una fila i els entrenaments de cada setmana en una altra (`shared/desat.js`). Una setmana plena fa unes desenes de kB, i la mida ja no depèn de la durada de la temporada. No cal cap taula nova.
- **A la xarxa:** primer es demanen només les versions i es baixa el que ha canviat.
- **Al mòbil:** les 8 setmanes d'abans i les 8 de després, senceres. De la resta queda el resum (metres, zones i estils) i es baixen quan s'obren. Mai es treu una setmana que encara no és al servidor.
- **Dos entrenadors:** cada dia i categoria es compara sol. Si han canviat el mateix entrenament, es pregunta quin val.
- **Plans d'abans:** es parteixen sols. El pla sense entrenaments només s'envia quan totes les seves setmanes ja són al servidor.
- **Tornar a la versió anterior:** el que ja és al mòbil s'hi continua veient, però la versió anterior no sap llegir les files de setmana. Les dades no es perden.
- **Permisos:** ara funciona per al coordinador. Per a un entrenador amb només alguns grups cal `nedadors/setmanes.sql`, una proposta que **no està aplicada**.

### Del pla al directe i a la llista

`sessions.js` prepara la sessió del dia amb els presents i `live.js` la desa amb `pla` (`g` grup, `d` dia planificat, `cat` categoria, `abs` qui faltava) i, a cada sèrie, `carr`: repeticions, sortida i nedadors de cada carril. `fet[i].sos` són les sortides reals de cada carril. El previst de cada nedador és el del seu carril.

`met` són els metres de cada nedador, només quan l'entrenador els confirma. Surten de les repeticions amb temps i de les sèries que ha dit que s'han fet (`COMPLIMENT.nedador`). La llista d'assistència llegeix qui hi era i els metres confirmats, i l'entrenador la revisa i la desa. Sense dades, els metres queden sense apuntar.

El detall per nedador és a la sessió en directe, que només veu l'entrenador que l'ha fet. A la llista, que veuen tots, hi va la mitjana.

### Una sola xifra de metres

`PLAN.real` diu els metres d'un dia: els dels entrenaments posats i, per a les categories que encara no en tenen, els del cicle, marcats com a estimats. El dia és la mitjana per nedador. Setmana, mes, any, zones, estils i llista surten d'aquí. L'objectiu del cicle es conserva a part (`m0`) i és el que fan servir les propostes.

## Permisos

- Totes les taules tenen RLS i `anon` no en llegeix cap fila.
- Un nedador veu només les seves dades.
- El coordinador ho veu tot i la resta d'entrenadors, només els grups que se'ls assignen (`coach_access`).
- Els comptes es creen només amb un codi d'invitació.
- `fan-import` accepta només la identitat signada (OIDC) d'aquest repositori, `main` i el seu workflow.

El 28 de desembre es va comparar l'esquema de producció amb el que surt dels fitxers d'aquí: columnes, funcions, polítiques i disparadors de `public`. Coincideix, també després d'aplicar `acces` i `nuvol`. S'hi han afegit les polítiques d'exercicis, que només eren a producció.

Ordre dels fitxers SQL: `supabase` → `exercicis-prod` → `assistencia` → `planificacio` → `perfil` → `acces` → `nuvol`. Tots estan aplicats. `desenvolupament`, `convocatories` i `competicions` van després, i també hi són. `setmanes`, `concurrencia` i `preparacio` són propostes i no hi són.

## Publicació

`publica.yml` separa quatre passos:

1. **Desenvolupament i proves.** Cada branca passa totes les proves.
2. **Porta** (`scripts/porta.cjs`). Compara amb el commit publicat (`versio.json`). Si només canvien dades de la FAN o l'estat de les normatives, es publica sol. Si canvia codi, cal que `controls.json` no tingui cap control crític pendent.
3. **Autorització.** L'entrenador responsable aprova a l'entorn «autoritzacio» de GitHub. Si l'entorn no té revisor, no es publica.
4. **Publicació.** Exactament el commit provat, sense SQL, scripts ni aquests documents.

Només té efecte amb la font de GitHub Pages a «GitHub Actions». Amb «Deploy from a branch», com ara, GitHub publica pel seu compte sense esperar les proves. Mentre hi ha codi a `main` sense autoritzar, les dades de la FAN tampoc no s'actualitzen al web: no s'ha de fusionar res que no estigui a punt.

La validació esportiva va a part: l'estat és a `shared/criteris.js` i a `DOSI_SIGNADA`, i la pantalla el diu.

`update-fan.yml` actualitza calendari i resultats cada hora.

## Proves

| Tipus | On | Què protegeix |
|---|---|---|
| Càlculs | `scripts/test-*.cjs` | Cada motor, els criteris i que no hi hagi dades de nedadors |
| Permisos | `scripts/test-*.sql`, `test-copia.sh` | Qui pot llegir i escriure cada taula, aplicar, desfer i restaurar |
| API real | `scripts/prova-api.cjs`, a mà: cal PostgREST | Els mateixos permisos amb testimonis signats, caducats i falsos |
| Navegador | `scripts/e2e/` | Privacitat, sincronització, capacitat d'una temporada, del pla al directe i a la llista, seguiment i text maliciós, connexió dolenta (`xarxa.cjs`) i permisos de cada compte a totes les taules i funcions (`permisos.cjs`), amb les dues apps |

## Nereu amb model extern

Viu a la branca `nereu/fase-1` i en un projecte de proves separat. No està connectat a aquestes apps. El Nereu de CNE Piscina calcula al mòbil i no envia res. Quan s'uneixin, el model ha de fer servir els mòduls de `shared/` i no fórmules pròpies.

### Convocatòries individuals

- La taula `comp_convocatories` és independent de `coach_sync` i dels plans; RLS permet llegir la fila pròpia o els nedadors sota la responsabilitat de l’entrenador. Només `convocatories_publica` escriu, amb comprovació de permisos i versió i una única transacció. No es fan inscripcions federatives.
- L’editor s’obre a Competicions o al pla del grup; la prioritat A/B/C continua sent del pla, no és una convocatòria. No es publiquen dades d’una competició si no s’ha triat un estat. La baixa és «descartada».
- Els nedadors veuen dues llistes: «Les meves competicions» (convocatòries actives, amb les seves proves i sèries, i les descartades a part) i, a sota, el calendari general de sempre, sense les que ja són a dalt. Les preferències de proves es poden marcar sense convocatòria, menys a les descartades. La clau del calendari anual es reutilitza quan la correspondència amb el web és única; si hi ha ambigüitat, cal revisar-la a mà. Els canvis de data del calendari extern no es publiquen sols: l’entrenador els revisa i torna a publicar.
- Si la taula no existeix, CNE Nedadors funciona com abans.
- L'SQL és a `nedadors/convocatories.sql`, aplicat el 2027-01-01. Les previsions de grup no es converteixen en convocatòries. Avisos dins l’app, no notificacions push.

### Informació de la competició, relleus i entrenament afectat

- Cada dada és en un sol lloc: la informació comuna a `comp_info` (un registre per competició), qui hi va i les seves postes de relleu a `comp_convocatories`, i les proves individuals a `S.plan` (que arriba a la família per `coach_sync.plan`, com abans). Els càlculs són a `shared/convocatories.js`.
- Un equip de relleus és la suma de les postes de les files. No hi ha cap taula d'equips, i per això una família no pot llegir mai els noms dels companys.
- `competicio_publica` ho desa tot o res, amb versió. Una família només llegeix la informació de les competicions on el seu nedador està convocat. Un entrenador de grup no canvia la informació comuna si hi ha convocats d'altres grups.
- Les hores que l'entrenador no ha revisat surten de la fitxa de la FAN, sempre com a orientatives.
- L'entrenament no es cancel·la. `competeix()` diu qui no hi és esperat: per defecte, tots els entrenaments dels dies de competició (menys a les que duren més d'una setmana); l'entrenador pot desmarcar-ne. No es desa cap marca d'assistència per als convocats.
- Els documents són enllaços `https`. No s'hi pugen fitxers.
- CNE Nedadors mostra el dia i l'hora de l'entrenament habitual segons l'horari del grup, mai el contingut ni el tipus. Els dies de vacances no hi consten.
