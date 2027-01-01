// Tanda B: força i condicionament, per famílies i variants. CANDIDATES, amb el plantejament metodològic acceptat per Nereu el 31/12/2026 i les correccions d'aquell dictamen. Falta validar-ne les animacions, i no és cap autorització per prescriure ni per publicar.
// Ja són al catàleg i no es repeteixen: flexions convencionals, salt horitzontal, rem, dominada. Fora: fons de tríceps amb cadira o banc i estiraments assistits.
// Cap pantalla les carrega: no són al catàleg, no tenen animació validada i cap dosi no està signada. Format: llegeix.js i exercicis-bio.js.
module.exports=require('./llegeix.js')(`# flexio-inclinada | for | sup | 2 | flexions
nom: Flexions inclinades
tip: Variant
mira: flexions
perque: Entre la paret i el terra hi ha un salt gran. L'alçada del suport deixa graduar-lo sense canviar el gest.
pat: emp+ant
mov: espatlla = abducció i adducció horitzontal; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
for: gravetat, vertical cap avall. Com més alt és el suport, menys pes va a les mans
stb: evitar que el maluc caigui, al pla sagital
res: pes del cos, segons l'alçada del suport
par: alçada del suport, individual per a cada nedador; amplada de les mans; velocitat de baixada
imp: les mans empenyen el suport avall i endavant
rea: el suport empeny les mans amunt i enrere; el terra, els peus
dsp: el cos s'acosta al suport i se n'allunya en bloc
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: inclinat endavant, mans en un suport ferm
sup: mans al suport; puntes dels peus
obj: fg>tec
req: tec flexions a la paret amb el cos en bloc @flexions-paret; mat! suport ferm que no es mou, i terra que no rellisca
rel: reg flexions-paret; pro flexions; alt flexio-genolls; pro flexio-baixada
var: alt* = Suport a l'alçada del maluc [1-2 x 6-8 rep/total des60-90]; baix = Suport a l'alçada del genoll [1-2 x 6-8 rep/total des60-90]
vac: alt = autoritza 2; baix = entrenador 2
cap: femp; tronc
dosi: 1-2 x 6-8 rep/total des60-90
nota: L'alçada del suport s'ajusta a cada nedador. No és un nivell fix de dificultat.
com: Mans al suport, sota les espatlles, i cos recte. / Porta el pit cap al suport, tot alhora. / Empeny i torna sencer.
no: Deixar caure el maluc o avançar el cap.
si: Pit i maluc arriben alhora.
atura: Dolor d'espatlla, de colze o de canell.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada amb les dues variants. L'alçada és individual, i la tria l'entrenador pel que veu, no per l'edat.
# flexio-genolls | for | sup | 2 | flexions
nom: Flexions amb els genolls a terra
tip: Variant
mira: flexions
perque: Escurça la palanca i manté el gest a terra. No és el mateix estímul de tronc que la flexió sencera.
pat: emp+ant
mov: espatlla = abducció i adducció horitzontal; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
for: gravetat, vertical cap avall
stb: línia d'espatlles a genolls, al pla sagital
res: pes del cos, reduït pel suport dels genolls
par: distància dels genolls a les mans; amplada de les mans; velocitat de baixada
imp: les mans empenyen el terra avall
rea: el terra empeny mans i genolls amunt
dsp: el cos baixa i puja en bloc, de genolls a cap
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: boca avall, genolls sobre una superfície tova
sup: mans; genolls
obj: fg>tec
req: tec flexió escapular controlada @flexio-escapular; mat superfície tova per als genolls
rel: alt flexio-inclinada; pro flexions; com flexio-baixada
cap: femp
dosi: 1-2 x 6-8 rep/total des60-90
com: Genolls a terra. Genolls, maluc i espatlles fan una sola línia. / Baixa el pit entre les mans, tot alhora. / Empeny sense doblegar el maluc.
no: Deixar el maluc enrere i moure només el pit.
si: Genolls, maluc i espatlles, en línia.
atura: Dolor d'espatlla, de colze o de canell.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada. L'alineació de genolls, maluc i espatlles surt a la primera consigna i es marca a l'animació.
# flexio-baixada | for | sup | 2 | flexions
nom: Baixada de flexió controlada
tip: Variant
mira: flexions
perque: Només la baixada, i es puja amb els genolls. Serveix per aprendre a frenar la flexió sencera.
pat: emp+ant
mov: espatlla = abducció horitzontal; colze = flexió; escàpula = retracció
pla: transversal i sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui, al pla sagital
res: pes del cos
par: durada de la baixada; amplada de les mans
imp: les mans empenyen el terra avall per frenar
rea: el terra empeny les mans amunt, i això frena la baixada
dsp: el cos baixa en bloc. Es torna amb els genolls a terra
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; pujar amb els genolls = concèntrica amb menys càrrega
pos: boca avall, cos en línia
sup: mans; puntes dels peus en baixar; genolls en pujar
obj: tec>fg
req: tec! planxa amb els braços estesos i bona línia @planxa-alta; tec! flexió inclinada o amb els genolls a terra ben feta @flexio-inclinada
rel: pro flexions; com flexio-genolls; reg flexio-inclinada
cap: femp; tronc
dosi: 1-2 x 4-5 rep/total des60 exc3
nota: Una repetició és una baixada. Es torna amunt amb els genolls a terra.
com: Cos en línia, mans sota les espatlles. / Baixa en tres segons, tot alhora, fins a terra. / Posa els genolls a terra i empeny per tornar. No cal fer la pujada sencera.
no: Deixar-se caure al final.
si: La baixada va igual de lenta fins a baix.
atura: Dolor d'espatlla o de colze.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada amb condicions: planxa amb els braços estesos i una flexió més fàcil, dominades. L'animació ensenya com es torna sense forçar. Poc volum: el treball excèntric pot deixar adoloriment.
# flexio-peus-elevats | for | sup | 3 | flexions
nom: Flexions amb els peus elevats
tip: Variant
mira: flexions
perque: Augmenta la part del pes que va als braços sense afegir llast.
pat: emp+ant
mov: espatlla = abducció horitzontal i una mica de flexió; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
for: gravetat, vertical cap avall. Com més alts són els peus, més pes va a les mans
stb: evitar que el maluc caigui (sagital) i que els omòplats se separin del tòrax
res: pes del cos, segons l'alçada dels peus
par: alçada dels peus, individual per a cada nedador; amplada de les mans; velocitat de baixada
imp: les mans empenyen el terra avall
rea: el terra empeny les mans amunt; el suport, els peus
dsp: el cos baixa i puja en bloc
mot: deltoide anterior; pectoral major; tríceps
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: boca avall, peus en un suport ferm
sup: mans; puntes dels peus al suport
obj: fg>fm hip
req: tec! flexions senceres ben fetes @flexions; tec! control dels omòplats en la flexió escapular @flexio-escapular; ses! cap molèstia d'espatlla; mat! suport dels peus que no es mou
rel: reg flexions
cap: femp; tronc
dosi: prescrita rep/total des60-90
nota: No és força màxima per si sola. Només ho seria si, per a aquell nedador, l'entrenador valora que la resistència és elevada.
com: Peus al suport, mans a terra sota les espatlles. / Baixa amb el cos en bloc. / Empeny fins a dalt sense arquejar.
no: Arquejar la lumbar quan ja costa.
si: L'última surt igual que la primera.
atura: Dolor d'espatlla o quan canvia la línia del cos.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Prescripció i supervisió. Alçada individual, suport estable i control dels omòplats.
# crunch | for | core | 1 | crunch
nom: Crunch controlat
tip: Nova
mira: dead-bug
perque: Tot el core del catàleg resisteix el moviment. Aquest flexiona el tronc de manera activa.
pat: fac
mov: columna toràcica = flexió; columna lumbar = poca flexió, es queda recolzada
pla: sagital
for: gravetat, vertical cap avall, sobre el cap i el tòrax
stb: pelvis quieta i coll sense estirar
res: pes del segment
par: posició dels braços; durada de la baixada
imp: l'esquena baixa i la pelvis premen el terra avall
rea: el terra les empeny amunt
dsp: el cap i els omòplats pugen i baixen
mot: recte de l'abdomen
sin: oblics
est: flexors profunds del coll
fas: pujar = concèntrica; baixar = excèntrica
pos: panxa amunt, genolls doblegats
sup: esquena baixa; pelvis; peus
obj: tec>act fg
req: ses! sense dolor d'esquena ni de coll
rel: var crunch-invers; com dead-bug
var: mans-pit* = Braços creuats al pit [1-2 x 6-8 rep/total des60]; mans-cap = Mans al costat del cap, sense estirar-lo [1-2 x 6-8 rep/total des60]
vac: mans-pit = autoritza 1; mans-cap = autoritza 1
cap: ftronc
tr: ftronc>viratge.gir:3; ftronc>subaquatic.ondulacio:3
dosi: 1-2 x 6-8 rep/total des60
com: Panxa amunt, genolls doblegats. / Treu l'aire i aixeca els omòplats. / Baixa a poc a poc fins a recolzar el cap.
no: Estirar el cap amb les mans o agafar impuls.
si: La lumbar no se separa del terra i respires sense parar.
atura: Dolor d'esquena o de coll.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptat. Flexionar el tronc de manera controlada no és perjudicial per si mateix. No substitueix el treball de control del tronc.
# crunch-invers | for | core | 2 | crunch
nom: Crunch invers
tip: Variant
mira: dead-bug
perque: El moviment comença per la pelvis i no pel cap. S'assembla més a recollir les cames.
pat: fac
mov: columna lumbar = flexió; pelvis = inclinació posterior; maluc = flexió mantinguda
pla: sagital
for: gravetat, vertical cap avall, sobre cames i pelvis
stb: espatlles i cap quiets
res: pes del segment
par: angle dels genolls; recorregut de la pelvis; durada de la baixada
imp: l'esquena alta i els braços premen el terra avall
rea: el terra els empeny amunt
dsp: la pelvis s'enrotlla cap al pit, puja uns centímetres i baixa
mot: recte de l'abdomen; oblics
sin: flexors del maluc, que mantenen les cames
est: musculatura de les espatlles contra el terra
fas: enrotllar = concèntrica; tornar = excèntrica
pos: panxa amunt, malucs i genolls doblegats
sup: esquena alta; cap; braços
obj: tec>act fg
req: tec! escarabat amb la lumbar quieta @dead-bug; ses! sense dolor d'esquena
rel: var crunch; com dead-bug
cap: ftronc
tr: ftronc>viratge.gir:3; ftronc>subaquatic.ondulacio:3
dosi: 1-2 x 5-6 rep/total des60 exc3
com: Panxa amunt, genolls sobre el maluc. / Enrotlla la pelvis i separa-la uns centímetres del terra. / Baixa en tres segons sense arquejar.
no: Balancejar les cames per agafar impuls.
si: Puja la pelvis, no les cames.
atura: Dolor d'esquena, o si la lumbar s'arqueja en baixar.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptat. L'elevació de la pelvis és curta. La baixada en tres segons és obligatòria a la prescripció.
# planxa-alta | for esc | core | 2 | planxa-alta
nom: Planxa amb els braços estesos
tip: Nova
mira: planxa-frontal
perque: La planxa actual és sobre avantbraços. Amb les mans hi treballen més canell, colze i escàpula, i és la base dels tocs i dels escaladors.
pat: ant+esc
mov: columna i maluc = posició estable; colze = estès; escàpula = protracció mantinguda
pla: sense recorregut
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui, al pla sagital
res: pes del cos
par: suport de genolls o de peus; alçada de les mans; separació dels peus
imp: mans i peus o genolls empenyen el terra o el suport avall
rea: el terra o el suport els empeny amunt
dsp: el cos no es mou
mot: cap recorregut. Recte de l'abdomen i oblics mantenen la línia
est: serrat anterior; tríceps; gluti major; quàdriceps
fas: aguantar = predomini isomètric
pos: boca avall, mans sota les espatlles
sup: mans; genolls o puntes dels peus, segons la variant
obj: iso>tec
req: tec planxa frontal amb bona línia @planxa-frontal; ses! canells sense molèstia
rel: com planxa-frontal; com flexions; pro planxa-pes; pro escaladors
var: banc = Mans en un suport ferm i alt [1-2 x 10-15 s/total des30-60]; genolls = Genolls a terra [1-2 x 10-15 s/total des30-60]; peus* = Puntes dels peus a terra [1-2 x 10-15 s/total des30-60]
vac: banc = autoritza 1; genolls = autoritza 1; peus = entrenador 2
cap: tronc; esc
tr: tronc>crol.tronc:2; tronc>subaquatic.posicio:3
dosi: 1-2 x 10-15 s/total des30-60
vcom: banc = Mans al suport, sota les espatlles, i cos recte. / Camina enrere fins que cap, maluc i talons fan una línia. / Aguanta la línia i respira.; genolls = Mans sota les espatlles i genolls a terra. / Genolls, maluc i espatlles fan una sola línia. / Aguanta la línia i respira.
com: Mans sota les espatlles i puntes dels peus a terra. / Empeny el terra i prem els glutis. / Aguanta la línia i respira.
no: Deixar caure el maluc o enfonsar-se entre les espatlles.
si: Orella, maluc i taló, en línia.
atura: Dolor de canell o d'espatlla, o quan el maluc cau.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada amb les tres variants, cada una amb la seva dosi i la seva validació. La línia bona arriba fins als genolls o fins als peus, segons la variant, i l'animació ho marca.
# planxa-pes | for esc | core | 3 | planxa-alta
nota: Una repetició és una passada d'un costat a l'altre. Una ampolla d'aigua petita ja serveix per començar. El pes el tria l'entrenador i no puja sol.
nom: Planxa passant un pes
tip: Nova
mira: planxa-frontal
perque: Afegeix una càrrega que es mou. El core i els oblics han d'evitar que el tronc giri mentre una mà passa el pes a l'altre costat.
pat: aro+ant+esc
mov: espatlla = adducció i abducció horitzontal del braç que mou el pes; colze = flexió i extensió; columna i pelvis = posició estable
pla: transversal i frontal, el braç
for: gravetat, vertical cap avall, sobre el cos i el pes. El pes també frega el terra
stb: evitar que el tronc giri (transversal) i que el maluc caigui (sagital), amb una mà menys a terra
res: pes del cos; ampolla d'aigua o pes petit, triat per l'entrenador
par: pes de l'objecte, triat per l'entrenador; separació dels peus; recorregut del pes; velocitat
imp: la mà de suport i els peus empenyen el terra avall; l'altra mà arrossega el pes de costat
rea: el terra empeny la mà i els peus amunt; el pes i el fregament estiren la mà que l'arrossega
dsp: el pes va d'un costat a l'altre per sota del pit. El cos no gira
mot: pectoral major, deltoide i dorsal ample del braç que mou el pes
est: oblics; recte de l'abdomen; serrat anterior; gluti major; manegot dels rotadors de l'espatlla de suport
fas: arrossegar el pes = concèntrica del braç; tronc = predomini isomètric contra el gir
pos: planxa amb els braços estesos
sup: una mà, alternant; puntes dels peus
obj: tec>fg
req: tec! planxa amb els braços estesos i bona línia @planxa-alta; tec! tocs d'espatlla sense girar el maluc @planxa-tocs; ses! canells i espatlles sense molèstia; mat! objecte tancat, que s'agafi bé i no rodi
rel: reg planxa-alta; reg planxa-tocs
var: ampolla* = Amb una ampolla d'aigua petita [1-2 x 4-6 rep/total des60]; manuella = Amb una manuella, si l'entrenador la prescriu
vac: ampolla = entrenador 3; manuella = prescriu 3
cap: rot; tronc
tr: rot>crol.rotacio:3
dosi: 1-2 x 4-6 rep/total des60
com: Planxa amb els peus separats i el pes al costat d'una mà. / Amb l'altra mà, agafa'l i passa'l per sota del pit fins al teu costat. / Recolza la mà i repeteix-ho amb l'altra.
no: Girar el maluc o deixar-lo caure per arribar al pes.
si: Es mou el pes. El maluc, no.
atura: Dolor de canell o d'espatlla.
ang: En diagonal / De costat
acc: entrenador
petits: no
dec: Canviat per l'entrenador responsable el 31/12/2026. Nereu encara no ha vist el canvi, i falta validar-ne l'animació. Substitueix la transferència del pes del cos, que era una lectura equivocada de la petició. Cal decidir el pes de partida: l'app no en proposa cap.
# planxa-tocs | for | core | 3 | planxa-alta
nom: Tocs d'espatlla en planxa
tip: Variant
mira: toc-espatlla-paret
perque: La mateixa idea que a la paret, amb molta més exigència: queden tres suports i tot el cos horitzontal.
pat: aro+ant+asi
mov: colze del braç que toca = flexió i extensió; espatlla del braç que toca = flexió i adducció horitzontal; columna i pelvis = posició estable
pla: sagital i transversal, el braç
for: gravetat, vertical cap avall. En treure una mà, vol girar el tronc cap al costat lliure
stb: evitar que el tronc giri (transversal) i que el maluc caigui (sagital)
res: pes del cos
par: separació dels peus; alçada de les mans; pausa al toc
imp: la mà de suport i els peus empenyen el terra o el suport avall
rea: la reacció a una sola mà queda fora del mig del cos, i això vol girar el tronc
dsp: una mà va a l'espatlla contrària i torna
mot: bíceps i braquial, que dobleguen el colze; deltoide anterior i pectoral major, que porten la mà
est: oblics; recte de l'abdomen; serrat anterior, tríceps i manegot del braç de suport; gluti major
fas: braç que toca = concèntrica en anar, frenada en tornar; braç de suport i tronc = predomini isomètric
pos: planxa amb els braços estesos
sup: una mà, alternant; puntes dels peus
obj: tec>fr
req: tec! planxa amb els braços estesos, amb el mateix suport que farà servir @planxa-alta; ses! canells i espatlles sense molèstia
rel: pro planxa-pes; reg toc-espatlla-paret; com planxa-brac
var: banc = Mans en un suport ferm i alt [1-2 x 4-5 rep/costat des60]; terra* = Mans a terra [1-2 x 4-5 rep/costat des60]
vac: banc = entrenador 2; terra = entrenador 3
cap: rot; tronc
tr: rot>crol.rotacio:3; tronc>crol.tronc:2
dosi: 1-2 x 4-5 rep/costat des60
nota: Prerequisit de cada variant. Mans altes: aguantar bé la planxa amb les mans al mateix suport. Mans a terra: aguantar-la amb els peus a terra i fer bé els tocs amb les mans altes.
vcom: banc = Mans al suport, cos recte i peus separats. / Toca l'espatlla contrària, a poc a poc. / Recolza la mà al suport i canvia.
com: Mans a terra, braços estesos i peus separats. / Toca l'espatlla contrària, a poc a poc. / Recolza la mà a terra i canvia.
no: Balancejar el maluc d'un costat a l'altre.
si: Et podrien posar un got a l'esquena.
atura: Dolor de canell o d'espatlla, o quan el maluc gira.
ang: De cara / De costat
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptades la inclinada i la de terra, amb prerequisits propis. No és la fitxa de la paret: suport, càrrega i permís són diferents. El prerequisit de les transferències del pes del cos ja no hi és: aquella fitxa ha canviat el 31/12/2026.
# planxa-brac | for esc | core | 3 | planxa-alta
nom: Planxa amb elevació de braç
tip: Variant
mira: bird-dog
perque: El braç s'allarga endavant i la palanca creix. Uneix el control del tronc amb la línia del braç.
pat: aro+ant+esc
mov: espatlla que puja = flexió; escàpula = rotació superior; columna i pelvis = posició estable
pla: sagital, el braç
for: gravetat, vertical cap avall, sobre el braç allargat
stb: evitar que el tronc giri (transversal) i que la lumbar s'arquegi (sagital)
res: pes del cos
par: separació dels peus; suport de genolls o de peus; pausa
imp: la mà de suport i els peus o genolls empenyen el terra avall
rea: la reacció a una sola mà queda fora del mig del cos, i això vol girar el tronc
dsp: un braç va endavant i torna
mot: deltoide i trapezi, que eleven el braç
sin: serrat anterior
est: oblics; recte de l'abdomen; manegot i tríceps del braç de suport; gluti major
fas: allargar el braç = concèntrica; aguantar = isomètrica; tornar = excèntrica
pos: planxa amb els braços estesos
sup: una mà, alternant; genolls o puntes dels peus, segons la variant
obj: tec>
req: tec! planxa amb els braços estesos i bona línia, amb el mateix suport que farà servir @planxa-alta; ses! canells i espatlles sense molèstia
rel: com planxa-tocs; com bird-dog
var: genolls = Genolls a terra [1-2 x 4-5 rep/costat des60 mant2]; peus* = Puntes dels peus a terra [1-2 x 4-5 rep/costat des60 mant2]
vac: genolls = entrenador 2; peus = entrenador 3
cap: rot; tronc
tr: rot>crol.rotacio:3; tronc>subaquatic.posicio:3
dosi: 1-2 x 4-5 rep/costat des60 mant2
nota: Es pot arribar a cada variant per camins diferents, segons el control de cadascú. Els tocs d'espatlla no són un pas obligatori.
vcom: genolls = Genolls a terra i separats, en línia amb maluc i espatlles. / Allarga un braç endavant, sense que el maluc es mogui. / Espera dos segons, torna i canvia.
com: Puntes dels peus a terra i separades, braços estesos. / Allarga un braç endavant, fins on no arqueges. / Espera dos segons, torna i canvia.
no: Arquejar la lumbar per pujar més el braç.
si: El braç s'allarga, no s'aixeca.
atura: Dolor d'espatlla, de canell o d'esquena.
ang: De costat / De cara
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada. Ja no demana dominar els tocs d'espatlla, que són un altre exercici i no un graó.
# planxa-rotacio | for | core | 3 | planxa-alta
nom: Planxa amb rotació
tip: Nova
mira: planxa-lateral
perque: De la planxa frontal, el cos gira cap a un costat i torna. Les altres planxes eviten el gir i aquesta el fa.
pat: din+lat+asi
mov: tronc i pelvis = giren junts, com un bloc; espatlla de suport = es col·loca sota el cos i estabilitza; espatlla lliure = abducció horitzontal
pla: transversal, i frontal en arribar
eix: tronc = longitudinal del cos, global; espatlla de suport = canvia durant el gir, local
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui, al pla frontal quan s'està de costat
res: pes del cos
par: amplitud del gir; suport de genolls o de peus; separació dels peus; velocitat del gir
imp: la mà de suport i els peus o genolls empenyen el terra avall
rea: el terra empeny aquests suports amunt
dsp: tot el cos gira cap a un costat, fins on hi ha control, i torna
mot: oblics; rotadors del tronc
sin: serrat anterior; deltoide posterior del braç lliure
est: manegot i deltoide del braç de suport; gluti mitjà; quadrat lumbar
fas: girar = concèntrica d'uns oblics i frenada dels altres; aguantar de costat = isomètrica; tornar = frenada controlada
pos: planxa amb els braços estesos
sup: una mà; genolls o peus, segons la variant
obj: tec>act
req: tec! planxa lateral amb bona línia @planxa-lateral; tec! planxa amb els braços estesos i bona línia @planxa-alta; ses! canells i espatlles sense molèstia
rel: com planxa-lateral
cap: tronc; rot
tr: rot>crol.rotacio:3
var: genolls = Genolls a terra [1-2 x 4 rep/costat des60]; peus* = Peus a terra [1-2 x 4 rep/costat des60]
vac: genolls = entrenador 2; peus = entrenador 3
dosi: 1-2 x 4 rep/costat des60
nota: Els peus pivoten, i a la variant de genolls roden cuixa i genoll amb la pelvis. Mai es torça el cos damunt d'un genoll fix.
vcom: genolls = Planxa amb els braços estesos i els genolls sobre una superfície tova. / Gira pit, maluc i cuixes junts. Els genolls roden amb tu, no es queden clavats. / Torna frenant i canvia.
com: Planxa amb els braços estesos, peus separats. / Empeny el terra amb la mà de suport i gira pit i maluc junts, fins on controles. Els peus pivoten amb tu. / Torna frenant i canvia.
no: Girar només el braç, enfonsar-se sobre l'espatlla de suport o deixar caure el maluc.
si: Pit i maluc giren junts.
atura: Dolor d'espatlla o de canell.
ang: De cara / En diagonal
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Corregida: sense gir complet obligatori, amb variants de genolls i de peus, i classificada com a rotació activa del cos amb suport unilateral. Fora la relació amb la mobilitat toràcica.
# escaladors | for | core | 2 | planxa-alta
nom: Escaladors
tip: Nova
mira: planxa-frontal
perque: Afegeix moviment de cames a la planxa. Lents són control. Ràpids són un altre exercici.
pat: ant+asi+loc
mov: maluc i genoll de la cama que avança = flexió i extensió; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc pugi o caigui (sagital) i que la pelvis giri (transversal)
res: pes del cos
par: freqüència dels canvis; impacte del peu en arribar; recorregut del genoll; alçada de les mans
imp: les mans i el peu de suport empenyen el terra avall
rea: el terra empeny aquests suports amunt
dsp: un genoll va cap al pit i torna
mot: flexors del maluc; quàdriceps
est: recte de l'abdomen; oblics; serrat anterior; tríceps
fas: portar el genoll = concèntrica dels flexors del maluc; tornar = frenada; tronc i braços = predomini isomètric
pos: planxa amb els braços estesos
sup: mans; un peu, alternant
obj: tec>act fr
req: tec! planxa amb els braços estesos i bona línia @planxa-alta; mat! terra que no rellisca; ses! canells sense molèstia
rel: reg planxa-alta
var: lent* = Un genoll cada vegada, amb pausa curta [1-2 x 5-6 rep/costat des60] >tec act; rapid = Ritme continu. Per a força-resistència, només prescrit i amb la variant lenta comprovada. Sense dosi pròpia >fr
vac: lent = entrenador 2; rapid = prescriu 3
cap: tronc; coor
tr: tronc>crol.tronc:2
dosi: 1-2 x 5-6 rep/costat des60
nota: No és treball específic de potència per a les sortides. La ràpida es prescriu amb tres dades a part: quants canvis per minut, si el peu recolza o rebota, i quin error fa parar.
vcom: rapid = Planxa amb els braços estesos i un genoll endavant. / Canvia les cames seguit, l'una torna mentre l'altra avança. / Mantén la pelvis controlada, sense rebots excessius, i el pit no s'enfonsa entre els braços. Si passa, para.
com: Planxa amb els braços estesos. / Porta un genoll cap al pit, a poc a poc. / Torna el peu enrere, recolza'l i llavors canvia.
no: Rebotar amb el maluc amunt i avall.
si: El maluc no canvia d'alçada.
atura: Dolor de canell, o quan el maluc comença a saltar.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada la lenta. La ràpida demana una prescripció pròpia, amb freqüència, impacte i qualitat d'execució per separat.
# esquat-amplades | for esc | inf | 1 | esquats
nom: Esquat amb diferents amplades
tip: Variant
mira: esquat
perque: No tots els malucs són iguals. Trobar l'amplada i l'orientació còmodes dels peus fa millor l'esquat.
pat: esq+fro
mov: genoll = flexió i extensió; maluc = flexió i extensió, amb més abducció i rotació externa com més oberts els peus; turmell = flexió dorsal i plantar
pla: sagital, i frontal a mesura que s'obren els peus
for: gravetat, vertical cap avall
stb: tronc al pla sagital; genolls i peus al frontal
res: pes del cos
par: amplada dels peus; orientació dels peus, a part de l'amplada; fondària
imp: els peus empenyen el terra avall. Obrir més els peus no vol dir, per si sol, fer més força de costat: no s'ha mesurat
rea: el terra empeny els peus amunt
dsp: el maluc va enrere i avall, i torna amunt
mot: quàdriceps; gluti major
sin: adductors, més com més oberts els peus; soli
est: gluti mitjà; extensors de la columna; abdominals
fas: baixar = excèntrica; pujar = concèntrica
pos: dret
sup: dos peus sencers
obj: fg>act tec
req: tec esquat controlat @esquat
rel: var esquat; com gambada-lateral
var: maluc = Peus a l'amplada del maluc [1-2 x 6-8 rep/total des60]; espatlles* = Peus a l'amplada de les espatlles [1-2 x 6-8 rep/total des60]; ample = Peus més oberts que les espatlles [1-2 x 6-8 rep/total des60]
vac: maluc = autoritza 1; espatlles = autoritza 1; ample = autoritza 2
cap: fcam
tr: fcam>brasa.puntada:3; fcam>sortida.impuls:2
dosi: 1-2 x 6-8 rep/total des60
nota: Amplada i orientació dels peus són dues decisions. Amb qualsevol amplada, les puntes miren cap on li surt natural a cada nedador. No es busca la posició de la braça.
com: Tria l'amplada dels peus. Les puntes, on et sigui còmode. / Baixa amb els genolls seguint les puntes. / Puja empenyent amb tot el peu.
no: Que els genolls es tanquin cap endins.
si: Talons a terra i genolls cap on miren els peus.
atura: Dolor de genoll, de maluc o d'engonal.
ang: De cara / De costat
acc: autoritza
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptat. Amplada i orientació, separades. Ni posició de braça ni rotacions extremes.
# gambada-lateral | for esc | inf | 2 | gambades
nom: Gambada lateral
tip: Nova
mira: gambada-enrere
perque: Les gambades del catàleg van endavant i enrere. Aquesta carrega de costat i allarga l'adductor de la cama estesa.
pat: asi+esq+add
mov: maluc i genoll de la cama que baixa = flexió i extensió; maluc de la cama estesa = abducció; turmell = flexió dorsal
pla: frontal i sagital
for: gravetat, vertical cap avall
stb: genoll i pelvis, al pla frontal
res: pes del cos
par: llargada de la passa; fondària; ajuda d'una mà
imp: per tornar, el peu empeny el terra avall i enfora
rea: el terra empeny el peu amunt i cap al mig
dsp: el cos va de costat i avall, i torna al mig
mot: quàdriceps; gluti major
sin: adductors
est: gluti mitjà; abdominals; peroneals
tei: adductors de la cama estesa
fas: baixar = excèntrica; empènyer per tornar = concèntrica
pos: dret
sup: dos peus, amb càrrega asimètrica
obj: fg>tec act
req: tec! esquat controlat @esquat; ses! sense dolor d'engonal ni de genoll; mat! terra que no rellisca
rel: com gambada-enrere; com esquat-amplades; com desplacament-lateral
var: suport = Una mà a la paret i passa curta [1-2 x 4-6 rep/cama des60] >tec act; lliure* = Sense suport [1-2 x 6 rep/cama des60-90]
vac: suport = autoritza 1; lliure = entrenador 2
cap: fcam; eq
dosi: 1-2 x 6 rep/cama des60-90
nota: No se li proposa cap transferència a la puntada de braça.
com: Fes una passa de costat, amb els peus on et sigui natural. / Seu sobre aquella cama i deixa l'altra estesa. / Empeny el terra i torna al mig.
no: Que el genoll es tanqui cap endins.
si: Tot el peu a terra i el genoll cap on mira.
atura: Dolor a l'engonal o al genoll.
ang: De cara / De costat
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptada. Orientació natural dels peus i control del genoll. Fora la relació amb la puntada de braça.
# pont-una-cama | for | inf | 2 | pont
nom: Pont de glutis amb una cama
tip: Variant
mira: pont-glutis
perque: Fa més exigent el pont sense afegir-hi pes i demana que la pelvis no giri.
pat: fro+aro+asi
mov: maluc de suport = extensió i flexió; maluc de l'altra cama = posició mantinguda; pelvis = sense girar
pla: sagital
for: gravetat, vertical cap avall, sobre la pelvis
stb: evitar que la pelvis giri (transversal) i que la lumbar s'arquegi (sagital)
res: pes del cos
par: cama lliure doblegada o estesa; pausa a dalt; distància del peu
imp: un peu empeny el terra avall
rea: el terra empeny el peu i l'esquena alta amunt
dsp: la pelvis puja i baixa. A la marxa, la pelvis es queda i s'aixeca un peu
mot: gluti major; isquiotibials
sin: adductor major
est: gluti mitjà i rotadors del maluc; oblics; extensors de la columna
fas: pujar = concèntrica; aguantar a dalt = isomètrica; baixar = excèntrica
pos: panxa amunt, un peu a terra
sup: esquena alta; un peu
obj: fg>tec
req: tec! pont de glutis amb dues cames, sense arquejar @pont-glutis
rel: reg pont-glutis; com frontissa-una-cama
var: marxa = Marxa: la pelvis es queda alta i s'aixeca un peu cada vegada [1-2 x 4-6 rep/cama des60] >tec; una-cama* = Elevació: la pelvis puja i baixa amb un sol peu a terra [1-2 x 6 rep/cama des60-90 mant2]
vac: marxa = autoritza 2; una-cama = entrenador 2
vcom: marxa = Panxa amunt, dos peus a terra, i puja la pelvis. / Aixeca un peu sense que la pelvis baixi. / Recolza'l a poc a poc i canvia de cama.
cap: fcam
tr: fcam>sortida.impuls:3
dosi: 1-2 x 6 rep/cama des60-90 mant2
nota: Són dos exercicis diferents amb la mateixa família. A la marxa, la pelvis no es mou. A l'elevació, la pelvis puja i baixa.
com: Panxa amunt, un peu a terra i l'altre genoll recollit. / Puja la pelvis recta: la cama lliure puja amb ella, sense balancejar-se. / Espera dos segons, baixa a poc a poc i torna a pujar. Després, l'altra cama.
no: Deixar caure un costat de la pelvis.
si: Els dos costats de la pelvis, a la mateixa alçada.
atura: Rampa a la cuixa o dolor lumbar.
ang: De costat / Des dels peus
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptades, com a dues execucions diferents. Animació, dosi i permís separats.
# frontissa-una-cama | for | inf | 2 | frontissa
nom: Progressió de frontissa cap a una cama
tip: Variant
mira: frontissa
perque: Un cop après el patró amb el pal, treu suport a poc a poc.
pat: fro+uni
mov: maluc de suport = flexió i extensió; genoll = lleugerament flexionat, sense augmentar excessivament la flexió durant el moviment; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el tronc i la cama lliure
stb: evitar que la pelvis s'obri (transversal) i mantenir l'equilibri (frontal)
res: pes del segment
par: suport del peu de darrere; recorregut; mà a la paret
imp: el peu de suport empeny el terra avall
rea: el terra empeny el peu amunt
dsp: el maluc va enrere i torna endavant
mot: isquiotibials; gluti major
sin: adductor major
est: gluti mitjà; musculatura del peu; extensors de la columna; abdominals
fas: portar el maluc enrere = excèntrica; tornar = concèntrica
pos: dret
sup: suport asimètric: dos peus, el de darrere de punta. Unilateral assistit: un peu i una mà a la paret
obj: tec>fg
req: tec! frontissa amb pal sense arrodonir l'esquena @frontissa; mat suport a prop de la mà
rel: reg frontissa; com pont-una-cama
var: escalonada* = Suport asimètric: els dos peus a terra i més pes al de davant [1-2 x 5-6 rep/cama des60]; una-cama = Suport unilateral assistit: un sol peu a terra i una mà a la paret [1-2 x 4-5 rep/cama des60]
vac: escalonada = entrenador 2; una-cama = entrenador 3
cap: pfro; eq
tr: pfro>sortida.impuls:3
dosi: 1-2 x 5-6 rep/cama des60
nota: Si a més desenvolupa força depèn de l'estímul real per a aquell nedador. Aquí es proposa per aprendre el patró i l'equilibri.
vcom: una-cama = Una mà a la paret i tot el pes en una cama. / Porta el maluc enrere i deixa anar l'altra cama endarrere. La mà no deixa la paret. / Torna prement el gluti de la cama de suport.
com: Un peu davant i l'altre darrere, de punta. / Porta el maluc enrere amb l'esquena llarga. / Torna prement el gluti de davant.
no: Obrir el maluc cap al costat.
si: Els dos costats de la pelvis miren a terra.
atura: Dolor lumbar o darrere de la cuixa.
ang: De costat / Des de darrere
acc: entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Acceptades, com a suport asimètric i suport unilateral assistit. Afegir-hi pes seria una altra fitxa.
# burpee-adaptat | esc for | tot | 2 | burpees
nom: Burpee adaptat, amb suport
tip: Nova
mira: esquat
perque: El mateix gest amb les mans altes. S'hi aprèn a moure els dos peus alhora i a frenar la planxa abans d'anar a terra.
pat: cos+esq+ant
mov: maluc i genoll = flexió i extensió; espatlla = flexió i suport; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui en arribar a la planxa, al pla sagital
res: pes del cos
par: alçada del suport; ritme
imp: mans contra el suport i peus contra el terra, avall
rea: el suport empeny les mans amunt i enrere; el terra, els peus amunt
dsp: el cos baixa, els dos peus van enrere alhora i tornen alhora
mot: quàdriceps; gluti major; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; serrat anterior; extensors de la columna
fas: ajupir-se = excèntrica de cames; portar els peus enrere = impuls curt i recepció a la planxa; planxa = isomètrica curta; tornar i pujar = concèntrica de cames
pos: dret, davant d'un suport ferm
sup: mans al suport; dos peus, amb fase aèria curta
obj: tec>act
req: tec! esquat controlat @esquat; tec! planxa inclinada amb bona línia @planxa-paret; mat! suport ferm que no es mou, i terra que no rellisca
rel: pro burpee-sense-salt; com esquat
var: passes = Passes alternes: primer un peu i després l'altre [1-2 x 4-5 rep/total des60]; dos* = Impuls simultani dels dos peus, d'anada i de tornada [1-2 x 4-5 rep/total des60]
vac: passes = entrenador 2; dos = entrenador 2
vcom: passes = Doblega't i posa les mans planes al suport. / Porta un peu enrere i després l'altre, fins a la planxa, amb el cos recte. / Torna amb un peu i després l'altre, i posa't dret.
cap: coor
dosi: 1-2 x 4-5 rep/total des60
nota: Sense flexió de braços ni salt final. Són dues maneres diferents: passes alternes o els dos peus alhora. Primer el control, després la velocitat.
com: Doblega't i posa les mans planes al suport. / Porta els dos peus enrere alhora i frena a la planxa, amb el cos recte. / Torna amb els dos peus alhora, recolza'ls bé i posa't dret.
no: Deixar caure el maluc quan els peus arriben enrere.
si: El suport no es mou i el cos arriba recte a la planxa.
atura: Mareig, dolor de canell o quan el maluc cau en arribar.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Canviat per l'entrenador responsable el 31/12/2026. Nereu encara no ha vist el canvi, i falta validar-ne l'animació. Abans els peus anaven d'un en un. Ara van alhora i amb energia.
# burpee-sense-salt | for | tot | 3 | burpees
nom: Burpee sense salt final
tip: Nova
mira: esquat
perque: El mateix encadenament amb les mans a terra. Els peus van i tornen amb passes alternes o amb un impuls dels dos alhora. S'acaba dret, sense flexió de braços ni salt final.
pat: cos+esq+ant
mov: maluc i genoll = flexió i extensió; espatlla = flexió i suport; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui en arribar a la planxa, al pla sagital
res: pes del cos
par: energia de l'impuls dels peus; pausa a cada posició; nombre de repeticions
imp: mans i peus empenyen el terra avall
rea: el terra empeny mans i peus amunt
dsp: el cos baixa, els dos peus van enrere alhora i tornen alhora
mot: quàdriceps; gluti major; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; serrat anterior; extensors de la columna
fas: ajupir-se = excèntrica de cames; portar els peus enrere = impuls curt i recepció a la planxa; planxa = isomètrica curta; recollir i pujar = concèntrica de cames i de flexors del maluc
pos: dret
sup: mans; dos peus, amb fase aèria curta
obj: tec>act fr
req: tec! burpee adaptat amb les transicions clares @burpee-adaptat; tec! planxa amb els braços estesos i bona línia @planxa-alta; ses! canells sense molèstia; mat! terra que no rellisca
rel: reg burpee-adaptat; pro burpee-salt
var: passes = A terra, amb passes alternes: primer un peu i després l'altre [1-2 x 4-5 rep/total des60] >tec act; tecnic* = A terra, amb impuls simultani dels dos peus i una pausa curta a la planxa [1-2 x 4-5 rep/total des60] >tec act; flexio = Amb una flexió de braços a la planxa. Més exigència de braços i tronc. Sense dosi pròpia >fr; continu = Encadenat, per a força-resistència. Només prescrit i amb el tècnic comprovat. Sense dosi pròpia >fr
vac: passes = entrenador 3; tecnic = entrenador 3; flexio = prescriu 3; continu = prescriu 3
vcom: passes = Ajup-te i posa les mans a terra. / Porta un peu enrere i després l'altre, fins a la planxa. / Torna amb un peu i després l'altre, i posa't dret, sense saltar.; flexio = Ajup-te, posa les mans a terra i porta els dos peus enrere. / Baixa el pit d'una peça i empeny fins a la planxa. / Recull els dos peus alhora i posa't dret, sense saltar.
cap: coor; tronc
dosi: 1-2 x 4-5 rep/total des60
nota: «Sense salt final» vol dir que s'acaba dret, amb els peus a terra. Quan els dos peus van alhora sí que hi ha un impuls petit, arran de terra: es compta a part. Amb passes alternes no hi és.
com: Ajup-te i posa les mans a terra. / Porta els dos peus enrere alhora, amb força, fins a la planxa. / Recull els dos peus alhora i posa't dret, sense saltar.
no: Deixar caure el maluc o perdre la planxa per anar de pressa.
si: El cos arriba recte a una planxa de debò.
atura: Mareig, dolor de canell o d'esquena, o quan la planxa es perd.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Canviat per l'entrenador responsable el 31/12/2026. Nereu encara no ha vist el canvi, i falta validar-ne l'animació. Nereu havia deixat fora moure els dos peus alhora. L'entrenador ho demana, amb la màxima energia. Cal confirmar si demana més prerequisits.
# burpee-salt | for | tot | 3 | burpees
nom: Burpee amb salt
tip: Nova
mira: salt-vertical
perque: Afegeix un salt enèrgic i una recepció a l'encadenament. És treball de condicionament, amb condicions pròpies.
pat: cos+sal+ant
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: genolls i turmells en rebre, al pla frontal; tronc a la planxa, al sagital
res: pes del cos
par: energia; nombre de repeticions; pausa entre repeticions
imp: mans i peus empenyen el terra avall. En rebre, els peus també, per frenar
rea: el terra empeny els peus amunt: primer enlaira el cos i després el frena
dsp: com el burpee sense salt final, i acaba amb un salt recte
mot: quàdriceps; gluti major; bessons i soli; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; gluti mitjà; serrat anterior
fas: fins a la planxa = com el burpee sense salt final; impulsar = concèntrica; rebre = excèntrica de turmell, genoll i maluc
pos: dret
sup: mans; peus, amb fase de vol
obj: fr>
req: tec! burpee sense salt final amb la planxa ben feta @burpee-sense-salt; tec! frenada des de puntetes estable @aterratge; tec! salt vertical amb bona recepció @salt-vertical; ses! sense dolor de genoll, de taló ni de canell; mat! terra sec, llis i calçat
rel: reg burpee-sense-salt
var: vertical* = Amb salt vertical al final. Sense dosi pròpia >fr; fletxa = Amb salt final en posició de fletxa. Variant tècnica de condicionament general. Sense dosi pròpia >fr
vac: vertical = prescriu 3; fletxa = prescriu 3
vcom: fletxa = Fes el burpee amb els dos peus alhora, fins a recollir-los. / Recolza bé els peus i queda't estable. Llavors empeny i salta en fletxa: mans juntes i braços fins on arribin còmodes. / Aterra progressiu i tou, i frena abans del següent.
cap: coor
dosi: prescrita rep/total des60-90
nota: No és treball específic de potència per a les sortides. La tècnica passa davant de fer-ho sense pausa. Es compten a part els salts finals i els recolzaments de la transició, perquè no demanen el mateix. No es busca mai aterrar cansat. No es competeix per repeticions ni s'arriba a la fallada. No surt a l'activació abans de l'aigua.
com: Fes el burpee amb els dos peus alhora, fins a recollir-los. / Recolza bé els peus i queda't estable. Llavors empeny amb les dues cames i salta amb els braços amunt. / Aterra progressiu i tou, i frena abans del següent.
no: Aterrar amb els genolls endins per anar més de pressa.
si: L'última recepció és igual que la primera.
atura: Mareig, dolor, o la primera recepció que fa soroll o perd la línia. S'acaba la sèrie encara que en quedin.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: Canviat per l'entrenador responsable el 31/12/2026. Nereu encara no ha vist el canvi, i falta validar-ne l'animació. Ara el salt surt directe dels peus recollits i és enèrgic. Es mantenen la prescripció, la supervisió, no buscar la fatiga i acabar la sèrie quan la recepció empitjora.
# salt-fletxa | for nat | tot | 3 | salts
nom: Salt vertical en fletxa
tip: Variant
mira: salt-vertical
perque: Uneix l'impuls de cames amb la línia de fletxa. Sense l'impuls de braços, el salt és més baix.
pat: sal+fta+pos
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = flexió mantinguda en el vol, i baixa per equilibrar en rebre
pla: sagital
for: gravetat, vertical cap avall
stb: no arquejar la lumbar (sagital); genolls i turmells en rebre (frontal)
res: pes del cos
par: alçada del salt; mans juntes o separades; nombre de contactes
imp: en impulsar, els peus empenyen el terra avall. En rebre, també, per frenar
rea: el terra empeny els peus amunt, i això enlaira el cos. En rebre, la reacció el frena
dsp: el cos puja recte i torna al mateix lloc
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials
est: abdominals; deltoide, serrat anterior i trapezi, que mantenen els braços; gluti mitjà
fas: baixar = excèntrica; impulsar = concèntrica; volar = manté la línia; rebre = excèntrica de turmell, genoll i maluc, amb els braços que ajuden a l'equilibri
pos: dret, braços amunt
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! salt vertical amb bona recepció @salt-vertical; tec! fletxa a la paret sense compensar amb la lumbar @fletxa-paret; ses! sense dolor de genoll, de taló ni d'espatlla; mat! terra sec i calçat
rel: reg salt-vertical; com fletxa-paret
var: aprenentatge = Salt baix per sentir la línia. Objectiu tècnic, no potència >tec; explosiu* = Intenció de velocitat màxima i descans complet >pot
vac: aprenentatge = prescriu 3; explosiu = prescriu 3
cap: pot; ate
tr: pot>sortida.impuls:2; pot>viratge.impuls:2
dosi: prescrita contacte/total des120-180
nota: La fletxa és de la fase de vol. Per aterrar, es desfà.
com: Braços en fletxa, fins on no arqueges. / Impuls curt i salta recte. / En rebre, primer el davant del peu, i doblega turmells, genolls i malucs. Els braços baixen.
no: Arquejar l'esquena, o voler aterrar recte per no perdre la fletxa.
si: La línia és a l'aire. A terra, frenes.
atura: Quan el salt o l'aterratge empitjora.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Corregit: línia de fletxa només en el vol, i recepció amb flexió de turmell, genoll i maluc. Suport plausible, no científic.
# salt-caixa | for | inf | 3 | salts
nom: Salt a caixa baixa
tip: Nova
mira: salt-vertical
perque: Treballa l'impuls i l'aterratge damunt d'una superfície una mica més alta.
pat: sal
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
for: gravetat, vertical cap avall
stb: genolls i turmells en rebre, al pla frontal
res: pes del cos
par: alçada de la caixa; distància a la caixa; nombre de contactes
imp: en impulsar, els peus empenyen el terra avall i una mica enrere. En rebre, la caixa avall
rea: el terra empeny els peus amunt i una mica endavant. En rebre, la caixa els empeny amunt i frena el cos
dsp: el cos va amunt i endavant, i es queda a la caixa
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials; flexors de l'espatlla
est: gluti mitjà; abdominals
fas: carregar = excèntrica; impulsar = concèntrica; rebre dalt = excèntrica curta; baixar caminant = d'un peu en un, sense salt
pos: dret, davant de la caixa
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! salt vertical amb bona recepció @salt-vertical; tec! frenada des de puntetes estable @aterratge; ses! sense dolor de genoll ni de taló, i descansat; mat! caixa estable que no llisca, de vores protegides, terra sec i calçat
rel: com salt-vertical
var: aprenentatge = Caixa molt baixa per aprendre a rebre i a baixar caminant. Objectiu tècnic >tec; explosiu* = Intenció de velocitat màxima i descans complet >pot
vac: aprenentatge = prescriu 3; explosiu = prescriu 3
cap: pot; ate
dosi: prescrita contacte/total des120-180
nota: Exercici especialitzat, sempre amb l'entrenador davant. No és treball específic de potència per a les sortides. L'alçada l'escriu l'entrenador per a cada nedador. Mai per edat ni per categoria. La caixa sola no garanteix un aterratge més segur ni menys càrrega.
com: Peus a l'amplada del maluc, davant la caixa. / Salta i aterra tou, amb els dos peus sencers sobre la caixa. / Posa't dret i baixa caminant, un peu i després l'altre.
no: Buscar més alçada encongint els genolls o aterrant sense control.
si: Els peus sencers hi caben i et quedes quiet.
atura: Si toques la vora, dubtes o el salt empitjora.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: Plantejament acceptat el 31/12/2026. Falta validar-ne l'animació. Condicions: caixa estable, alçada individual, peus sencers i baixar caminant. Fora la idea que la caixa fa l'aterratge més suau.`);
