// Tanda B: força i condicionament, per famílies i variants. PROPOSTA, pendent que Nereu la revisi.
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
imp: les mans, contra el suport
res: pes del cos, segons l'alçada del suport
par: alçada del suport; amplada de les mans; velocitat de baixada
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: inclinat endavant, mans en un suport ferm
sup: mans al suport; puntes dels peus
obj: fg>tec
req: tec flexions a la paret amb el cos en bloc @flexions-paret; mat! suport ferm que no es mou, i terra que no rellisca
rel: reg flexions-paret; pro flexions; alt flexio-genolls
var: alt* = Suport a l'alçada del maluc [1-2 x 6-8 rep/total des60-90]; baix = Suport a l'alçada del genoll [1-2 x 6-8 rep/total des60-90]
vac: alt = autoritza 2; baix = entrenador 2
cap: femp; tronc
dosi: 1-2 x 6-8 rep/total des60-90
com: Mans al suport, sota les espatlles, i cos recte. / Porta el pit cap al suport, tot alhora. / Empeny i torna sencer.
no: Deixar caure el maluc o avançar el cap.
si: Pit i maluc arriben alhora.
atura: Dolor d'espatlla, de colze o de canell.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Dues alçades amb validació separada. L'alçada la tria l'entrenador pel que veu, no per l'edat.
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
imp: les mans, contra el terra
res: pes del cos, reduït pel suport dels genolls
par: distància dels genolls a les mans; amplada de les mans; velocitat de baixada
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
com: Genolls a terra i línia recta fins a les espatlles. / Baixa el pit entre les mans. / Empeny sense doblegar el maluc.
no: Deixar el maluc enrere i moure només el pit.
si: Genolls, maluc i espatlles, en línia.
atura: Dolor d'espatlla, de colze o de canell.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: Alternativa a la inclinada, no pas anterior: triar-ne una depèn de si costa més el tronc o els braços.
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
imp: les mans, contra el terra, per frenar
res: pes del cos
par: durada de la baixada; amplada de les mans
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; pujar amb els genolls = concèntrica amb menys càrrega
pos: boca avall, cos en línia
sup: mans; puntes dels peus en baixar; genolls en pujar
obj: tec>fg
req: tec! planxa frontal amb bona línia @planxa-frontal; tec flexió escapular controlada @flexio-escapular
rel: pro flexions; com flexio-genolls
cap: femp; tronc
dosi: 1-2 x 4-5 rep/total des60 exc3
nota: Una repetició és una baixada. Es torna amunt amb els genolls a terra.
com: Cos en línia, mans sota les espatlles. / Baixa en tres segons, tot alhora. / Posa els genolls a terra i torna amunt.
no: Deixar-se caure al final.
si: La baixada va igual de lenta fins a baix.
atura: Dolor d'espatlla o de colze.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Justificada com a pas cap a la flexió sencera. El treball excèntric pot deixar adoloriment: poc volum i mai per primer cop just abans de competir.
# flexio-peus-elevats | for | sup | 3 | flexions
nom: Flexions amb els peus elevats
tip: Variant
mira: flexions
perque: Augmenta la part del pes que va als braços sense afegir llast.
pat: emp+ant
mov: espatlla = abducció horitzontal i una mica de flexió; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
for: gravetat, vertical cap avall. Com més alts són els peus, més pes va a les mans
stb: evitar que el maluc caigui, al pla sagital
imp: les mans, contra el terra
res: pes del cos, segons l'alçada dels peus
par: alçada dels peus; amplada de les mans; velocitat de baixada
mot: deltoide anterior; pectoral major; tríceps
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: boca avall, peus en un suport ferm
sup: mans; puntes dels peus al suport
obj: fg>fm hip
req: tec! flexions senceres ben fetes @flexions; ses! cap molèstia d'espatlla; mat! suport dels peus que no es mou
rel: reg flexions
cap: femp; tronc
dosi: prescrita rep/total des60-90
com: Peus al suport, mans a terra sota les espatlles. / Baixa amb el cos en bloc. / Empeny fins a dalt sense arquejar.
no: Arquejar la lumbar quan ja costa.
si: L'última surt igual que la primera.
atura: Dolor d'espatlla o quan canvia la línia del cos.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: Només prescrita i supervisada. Sense dosi general. Força màxima o hipertròfia, només si la resistència ho justifica.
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
no: Estirar el cap amb les mans.
si: La lumbar no se separa del terra.
atura: Dolor d'esquena o de coll.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: No substitueix el treball de control del tronc. Poc recorregut i sense buscar cremor ni moltes repeticions.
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
com: Panxa amunt, genolls sobre el maluc. / Enrotlla la pelvis i separa-la una mica del terra. / Baixa en tres segons sense arquejar.
no: Fer impuls amb les cames.
si: Puja la pelvis, no les cames.
atura: Dolor d'esquena, o si la lumbar s'arqueja en baixar.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: La baixada en tres segons forma part de la fitxa, i per tant és obligatòria a la prescripció.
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
imp: les mans, contra el terra
res: pes del cos
par: suport de genolls o de peus; alçada de les mans; separació dels peus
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
com: Mans sota les espatlles, dits oberts. / Empeny el terra i prem els glutis. / Aguanta la línia i respira.
no: Deixar caure el maluc o enfonsar-se entre les espatlles.
si: Orella, maluc i taló, en línia.
atura: Dolor de canell o d'espatlla, o quan el maluc cau.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Tres variants amb dosi i validació separades. No hereten la dosi de la planxa frontal.
# planxa-pes | for esc | core | 2 | planxa-alta
nom: Planxa amb transferències de pes
tip: Variant
mira: planxa-frontal
perque: Pas intermedi: el pes canvia de mà sense arribar a treure cap suport.
pat: aro+ant+esc
mov: espatlla = petits desplaçaments sobre la mà; columna i pelvis = posició estable
pla: frontal, amb poc recorregut
for: gravetat, vertical cap avall. El repartiment entre les mans canvia
stb: evitar que el tronc giri (transversal) i que el maluc caigui (sagital)
imp: la mà que rep el pes, contra el terra
res: pes del cos
par: separació dels peus; recorregut; pausa a cada costat
mot: musculatura de l'espatlla i de l'escàpula del costat que rep
est: oblics; recte de l'abdomen; serrat anterior; gluti major
fas: portar el pes = contraccions curtes que s'alternen; tronc = predomini isomètric
pos: planxa amb els braços estesos
sup: mans; puntes dels peus
obj: tec>
req: tec! planxa amb els braços estesos i bona línia @planxa-alta; ses! canells i espatlles sense molèstia
rel: reg planxa-alta; pro planxa-tocs
cap: rot; tronc
tr: rot>crol.rotacio:3
dosi: 1-2 x 4-6 rep/costat des60 mant2
com: Planxa amb els braços estesos, peus separats. / Porta el pes a una mà, sense aixecar l'altra. / Espera dos segons i canvia.
no: Girar el maluc cap al costat que rep.
si: Per fora quasi no es veu res.
atura: Dolor de canell o d'espatlla.
ang: De cara / De costat
acc: entrenador
petits: no
dec: Prepara els tocs d'espatlla. La pausa de dos segons és obligatòria a la prescripció.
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
imp: la mà de suport, contra el terra
res: pes del cos
par: separació dels peus; alçada de les mans; pausa al toc
mot: bíceps i braquial, que dobleguen el colze; deltoide anterior i pectoral major, que porten la mà
est: oblics; recte de l'abdomen; serrat anterior, tríceps i manegot del braç de suport; gluti major
fas: braç que toca = concèntrica en anar, frenada en tornar; braç de suport i tronc = predomini isomètric
pos: planxa amb els braços estesos
sup: una mà, alternant; puntes dels peus
obj: tec>fr
req: tec! transferències de pes sense girar el maluc @planxa-pes; ses! canells i espatlles sense molèstia
rel: reg planxa-pes; reg toc-espatlla-paret; com planxa-brac
var: banc = Mans en un suport ferm i alt [1-2 x 4-5 rep/costat des60]; terra* = Mans a terra [1-2 x 4-5 rep/costat des60]
vac: banc = entrenador 2; terra = entrenador 3
cap: rot; tronc
tr: rot>crol.rotacio:3; tronc>crol.tronc:2
dosi: 1-2 x 4-5 rep/costat des60
com: Planxa amb els braços estesos, peus separats. / Toca l'espatlla contrària, a poc a poc. / Recolza la mà i canvia.
no: Balancejar el maluc d'un costat a l'altre.
si: Et podrien posar un got a l'esquena.
atura: Dolor de canell o d'espatlla, o quan el maluc gira.
ang: De cara / De costat
acc: entrenador
petits: no
dec: No és la mateixa fitxa que la de la paret: suport, càrrega i permís són diferents.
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
imp: la mà de suport, contra el terra
res: pes del cos
par: separació dels peus; suport de genolls o de peus; pausa
mot: deltoide i trapezi, que eleven el braç
sin: serrat anterior
est: oblics; recte de l'abdomen; manegot i tríceps del braç de suport; gluti major
fas: allargar el braç = concèntrica; aguantar = isomètrica; tornar = excèntrica
pos: planxa amb els braços estesos
sup: una mà, alternant; genolls o puntes dels peus, segons la variant
obj: tec>
req: tec! tocs d'espatlla sense girar @planxa-tocs; ses! canells i espatlles sense molèstia
rel: com planxa-tocs; com bird-dog
var: genolls = Genolls a terra [1-2 x 4-5 rep/costat des60 mant2]; peus* = Puntes dels peus a terra [1-2 x 4-5 rep/costat des60 mant2]
vac: genolls = entrenador 2; peus = entrenador 3
cap: rot; tronc
tr: rot>crol.rotacio:3; tronc>subaquatic.posicio:3
dosi: 1-2 x 4-5 rep/costat des60 mant2
com: Planxa amb els braços estesos, peus separats. / Allarga un braç endavant, fins on no arqueges. / Espera dos segons, torna i canvia.
no: Arquejar la lumbar per pujar més el braç.
si: El braç s'allarga, no s'aixeca.
atura: Dolor d'espatlla, de canell o d'esquena.
ang: De costat / De cara
acc: entrenador
petits: no
dec: La variant de genolls també demana validació pròpia.
# planxa-rotacio | for | core | 3 | planxa-alta
nom: Planxa amb rotació
tip: Nova
mira: planxa-lateral
perque: Passa de la planxa frontal a la lateral de manera controlada. Les altres eviten el gir i aquesta el fa.
pat: din+lat+asi
mov: columna toràcica i pelvis = giren juntes; espatlla de suport = es col·loca sota el cos; espatlla lliure = abducció horitzontal
pla: transversal, i frontal en arribar
eix: tronc = longitudinal del cos, global; espatlla de suport = canvia durant el gir, local
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui, al pla frontal quan s'està de costat
imp: la mà de suport, contra el terra
res: pes del cos
par: separació dels peus; suport de genolls o de peus; velocitat del gir
mot: oblics; rotadors del tronc
sin: serrat anterior; deltoide posterior del braç lliure
est: manegot i deltoide del braç de suport; gluti mitjà; quadrat lumbar
fas: girar = concèntrica d'uns oblics i frenada dels altres; aguantar de costat = isomètrica; tornar = frenada controlada
pos: planxa amb els braços estesos
sup: una mà; peus
obj: tec>act
req: tec! planxa lateral amb bona línia @planxa-lateral; tec! planxa amb els braços estesos i bona línia @planxa-alta; ses! canells i espatlles sense molèstia
rel: com planxa-lateral
cap: tronc; mobt
tr: mobt>crol.rotacio:3
dosi: 1-2 x 4 rep/costat des60
com: Planxa amb els braços estesos, peus separats. / Gira tot el cos i obre un braç cap al sostre. / Torna frenant i canvia.
no: Girar només el braç i deixar caure el maluc.
si: Pit i maluc giren junts.
atura: Dolor d'espatlla o de canell.
ang: De cara / En diagonal
acc: entrenador
petits: no
dec: Exigeix l'espatlla de suport amb càrrega: per això queda al repertori de l'entrenador.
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
imp: les mans i el peu de suport, contra el terra
res: pes del cos
par: velocitat; alçada de les mans; recorregut del genoll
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
com: Planxa amb els braços estesos. / Porta un genoll cap al pit, a poc a poc. / Torna el peu enrere i canvia.
no: Rebotar amb el maluc amunt i avall.
si: El maluc no canvia d'alçada.
atura: Dolor de canell, o quan el maluc comença a saltar.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: La ràpida no és la lenta més de pressa: té objectiu, condicions i validació pròpies.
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
imp: contra el terra, per pujar
res: pes del cos
par: amplada dels peus; orientació dels peus; fondària
mot: quàdriceps; gluti major
sin: adductors, més com més oberts els peus; soli
est: gluti mitjà; extensors de la columna; abdominals
fas: baixar = excèntrica; pujar = concèntrica
pos: dret
sup: dos peus sencers
obj: fg>act tec
req: tec esquat controlat @esquat
rel: var esquat; com gambada-lateral
var: maluc = Peus a l'amplada del maluc [1-2 x 6-8 rep/total des60]; espatlles* = Peus a l'amplada de les espatlles [1-2 x 6-8 rep/total des60]; ample = Peus més oberts que les espatlles, puntes una mica enfora [1-2 x 6-8 rep/total des60]
vac: maluc = autoritza 1; espatlles = autoritza 1; ample = autoritza 2
cap: fcam
tr: fcam>brasa.puntada:3; fcam>sortida.impuls:2
dosi: 1-2 x 6-8 rep/total des60
com: Posa els peus on et sigui còmode. / Baixa amb els genolls seguint les puntes. / Puja empenyent amb tot el peu.
no: Que els genolls es tanquin cap endins.
si: Talons a terra i genolls cap on miren els peus.
atura: Dolor de genoll, de maluc o d'engonal.
ang: De cara / De costat
acc: autoritza
petits: no
dec: Cap orientació de peus obligatòria: la còmoda, sense forçar rotació externa. Cada amplada es valida a part.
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
imp: el peu, contra el terra i cap al mig, per tornar
res: pes del cos
par: llargada de la passa; fondària; ajuda d'una mà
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
tr: fcam>brasa.puntada:3
dosi: 1-2 x 6 rep/cama des60-90
com: Fes una passa de costat, peus mirant endavant. / Seu sobre aquella cama i deixa l'altra estesa. / Empeny el terra i torna al mig.
no: Que el genoll es tanqui cap endins.
si: Tot el peu a terra i el genoll cap on mira.
atura: Dolor a l'engonal o al genoll.
ang: De cara / De costat
acc: entrenador
petits: no
dec: La puntada de braça hi té una relació indirecta, en hipòtesi. No es busca arribar baix.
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
imp: el peu, contra el terra
res: pes del cos
par: cama lliure doblegada o estesa; pausa a dalt; distància del peu
mot: gluti major; isquiotibials
sin: adductor major
est: gluti mitjà i rotadors del maluc; oblics; extensors de la columna
fas: pujar = concèntrica; aguantar a dalt = isomètrica; baixar = excèntrica
pos: panxa amunt, un peu a terra
sup: esquena alta; un peu
obj: fg>tec
req: tec! pont de glutis amb dues cames, sense arquejar @pont-glutis
rel: reg pont-glutis; com frontissa-una-cama
var: marxa = Pont amb dues cames i s'aixeca un peu cada vegada [1-2 x 4-6 rep/cama des60] >tec; una-cama* = Puja i baixa amb una cama [1-2 x 6 rep/cama des60-90 mant2]
vac: marxa = autoritza 2; una-cama = entrenador 2
vcom: marxa = Panxa amunt, dos peus a terra, i puja la pelvis. / Aixeca un peu sense que la pelvis baixi. / Recolza'l a poc a poc i canvia de cama.
cap: fcam
tr: fcam>sortida.impuls:3
dosi: 1-2 x 6 rep/cama des60-90 mant2
com: Panxa amunt, un peu a terra i l'altre genoll recollit. / Puja la pelvis recta, sense girar. / Espera dos segons i baixa a poc a poc.
no: Deixar caure un costat de la pelvis.
si: Els dos costats de la pelvis, a la mateixa alçada.
atura: Rampa a la cuixa o dolor lumbar.
ang: De costat / Des dels peus
acc: entrenador
petits: no
dec: El pont amb marxa és el pas intermedi. Dosi i permís separats.
# frontissa-una-cama | for | inf | 2 | frontissa
nom: Progressió de frontissa cap a una cama
tip: Variant
mira: frontissa
perque: Un cop après el patró amb el pal, treu suport a poc a poc. Continua sent aprenentatge, no càrrega.
pat: fro+uni
mov: maluc de suport = flexió i extensió; genoll = lleugerament flexionat, sense augmentar excessivament la flexió durant el moviment; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el tronc i la cama lliure
stb: evitar que la pelvis s'obri (transversal) i mantenir l'equilibri (frontal)
imp: contra el terra, per redreçar-se
res: pes del segment
par: suport del peu de darrere; recorregut; mà a la paret
mot: isquiotibials; gluti major
sin: adductor major
est: gluti mitjà; musculatura del peu; extensors de la columna; abdominals
fas: portar el maluc enrere = excèntrica; tornar = concèntrica
pos: dret
sup: un peu, amb l'altre recolzat de punta o enlaire, segons la variant
obj: tec>fg
req: tec! frontissa amb pal sense arrodonir l'esquena @frontissa; mat suport a prop de la mà
rel: reg frontissa; com pont-una-cama
var: escalonada* = El peu de darrere recolza la punta [1-2 x 5-6 rep/cama des60]; una-cama = El peu de darrere va enlaire, amb una mà a la paret [1-2 x 4-5 rep/cama des60]
vac: escalonada = entrenador 2; una-cama = entrenador 3
cap: pfro; eq
tr: pfro>sortida.impuls:3
dosi: 1-2 x 5-6 rep/cama des60
com: Un peu davant i l'altre darrere, de punta. / Porta el maluc enrere amb l'esquena llarga. / Torna prement el gluti de davant.
no: Obrir el maluc cap al costat.
si: Els dos costats de la pelvis miren a terra.
atura: Dolor lumbar o darrere de la cuixa.
ang: De costat / Des de darrere
acc: entrenador
petits: no
dec: Patró i equilibri. Afegir-hi pes seria una altra fitxa, prescrita.
# burpee-adaptat | esc for | tot | 2 | burpees
nom: Burpee adaptat, amb suport
tip: Nova
mira: esquat
perque: Encadena esquat i planxa amb les mans altes. Les transicions s'aprenen abans d'anar a terra.
pat: cos+esq+ant
mov: maluc i genoll = flexió i extensió; espatlla = flexió i suport; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui en arribar a la planxa, al pla sagital
imp: mans contra el suport i peus contra el terra
res: pes del cos
par: alçada del suport; peus d'un en un o alhora; ritme
mot: quàdriceps; gluti major; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; serrat anterior; extensors de la columna
fas: ajupir-se = excèntrica de cames; caminar enrere = canvi de suports; planxa = isomètrica curta; tornar i pujar = concèntrica de cames
pos: dret, davant d'un suport ferm
sup: mans al suport; peus, d'un en un
obj: tec>act
req: tec! esquat controlat @esquat; tec! planxa inclinada amb bona línia @planxa-paret; mat! suport ferm que no es mou, i terra que no rellisca
rel: pro burpee-sense-salt; com esquat
cap: coor
dosi: 1-2 x 4-5 rep/total des60
com: Doblega't i posa les mans al suport. / Camina enrere fins a la planxa, un peu i l'altre. / Torna els peus i posa't dret.
no: Tirar els peus enrere de cop.
si: Cada posició es veu clara abans de la següent.
atura: Mareig, dolor de canell o quan es perd l'ordre.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Es dosifica com a tècnica, sense compte enrere ni competició. Sense transferència específica proposada.
# burpee-sense-salt | for | tot | 3 | burpees
nom: Burpee sense salt
tip: Nova
mira: esquat
perque: El mateix encadenament amb les mans a terra. Cap fase aèria ni cap flexió de braços.
pat: cos+esq+ant
mov: maluc i genoll = flexió i extensió; espatlla = flexió i suport; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que el maluc caigui en arribar a la planxa, al pla sagital
imp: mans i peus, contra el terra
res: pes del cos
par: peus d'un en un o alhora; ritme; nombre de repeticions
mot: quàdriceps; gluti major; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; serrat anterior; extensors de la columna
fas: ajupir-se = excèntrica de cames; portar els peus enrere = canvi de suports; planxa = isomètrica curta; recollir i pujar = concèntrica de cames i de flexors del maluc
pos: dret
sup: mans; peus, d'un en un
obj: tec>act fr
req: tec! burpee adaptat amb les transicions clares @burpee-adaptat; tec! planxa amb els braços estesos i bona línia @planxa-alta; ses! canells sense molèstia; mat! terra que no rellisca
rel: reg burpee-adaptat; pro burpee-salt
var: tecnic* = Posició per posició, sense pressa [1-2 x 4-5 rep/total des60] >tec act; continu = Encadenat, per a força-resistència. Només prescrit i amb el tècnic comprovat. Sense dosi pròpia >fr
vac: tecnic = entrenador 3; continu = prescriu 3
cap: coor; tronc
dosi: 1-2 x 4-5 rep/total des60
com: Ajup-te i posa les mans a terra. / Porta els peus enrere, un i l'altre, fins a la planxa. / Recull els peus i posa't dret.
no: Deixar caure el maluc en arribar a la planxa.
si: Sempre passes per una planxa de debò.
atura: Mareig, dolor de canell o d'esquena, o quan la planxa es perd.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: Independent de la versió amb salt. La fatiga abans de velocitat a l'aigua la vigilen els avisos.
# burpee-salt | for | tot | 3 | burpees
nom: Burpee amb salt
tip: Nova
mira: salt-vertical
perque: Afegeix un salt i una recepció quan ja hi ha fatiga. Per això té condicions pròpies.
pat: cos+sal+ant
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: genolls i turmells en rebre, al pla frontal; tronc a la planxa, al sagital
imp: impuls contra el terra, cap amunt
res: pes del cos
par: alçada del salt; ritme; nombre de repeticions
mot: quàdriceps; gluti major; bessons i soli; flexors del maluc
sin: deltoide anterior; tríceps
est: abdominals; gluti mitjà; serrat anterior
fas: fins a la planxa = com el burpee sense salt; impulsar = concèntrica; rebre = excèntrica de turmell, genoll i maluc
pos: dret
sup: mans; peus, amb fase de vol
obj: fr>act
req: tec! burpee sense salt amb la planxa ben feta @burpee-sense-salt; tec! frenada des de puntetes estable @aterratge; tec! salt vertical amb bona recepció @salt-vertical; ses! sense dolor de genoll, de taló ni de canell; mat! terra sec, llis i calçat
rel: reg burpee-sense-salt
cap: coor
dosi: prescrita rep/total des60-90
nota: Cada repetició té una recepció de salt. Es compten.
com: Fes el burpee sense salt fins a recollir els peus. / Fes un salt petit i recte. / Aterra tou i para't abans del següent.
no: Aterrar amb els genolls endins per anar més de pressa.
si: L'última recepció és igual que la primera.
atura: Mareig, dolor, o quan l'aterratge fa soroll.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: No és treball de potència: el salt es fa amb fatiga. Només prescrit, amb l'entrenador i mai fins a no poder més.
# salt-fletxa | for nat | tot | 3 | salts
nom: Salt vertical en fletxa
tip: Variant
mira: salt-vertical
perque: Uneix l'impuls de cames amb la línia de fletxa. Sense l'impuls de braços, el salt és més baix.
pat: sal+fta+pos
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = flexió mantinguda
pla: sagital
for: gravetat, vertical cap avall
stb: no arquejar la lumbar (sagital); genolls i turmells en rebre (frontal)
imp: impuls contra el terra, cap amunt
res: pes del cos
par: alçada del salt; mans juntes o separades; nombre de contactes
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials
est: abdominals; deltoide, serrat anterior i trapezi, que mantenen els braços; gluti mitjà
fas: baixar = excèntrica; impulsar = concèntrica; volar = manté la línia; rebre = excèntrica de turmell, genoll i maluc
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
com: Braços en fletxa, fins on no arqueges. / Impuls curt i salta recte. / Aterra tou, amb la línia feta.
no: Arquejar l'esquena en saltar.
si: A dalt de tot, una sola línia.
atura: Quan el salt o l'aterratge empitjora.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: No poso «suport científic»: els estudis són de programes amb salts, no d'aquesta variant. Suport plausible.
# salt-caixa | for | inf | 3 | salts
nom: Salt a caixa baixa
tip: Nova
mira: salt-vertical
perque: La caixa escurça la caiguda. Serveix per treballar l'impuls amb una recepció més suau, no per saltar més amunt.
pat: sal
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
for: gravetat, vertical cap avall
stb: genolls i turmells en rebre, al pla frontal
imp: impuls contra el terra, amunt i una mica endavant
res: pes del cos
par: alçada de la caixa; distància a la caixa; nombre de contactes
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
tr: pot>sortida.impuls:2; pot>viratge.impuls:2
dosi: prescrita contacte/total des120-180
nota: L'alçada l'escriu l'entrenador per a cada nedador. Mai per edat ni per categoria.
com: Peus a l'amplada del maluc, davant la caixa. / Salta i aterra al mig, tou i estable. / Posa't dret i baixa caminant.
no: Encongir els genolls per arribar a una caixa massa alta.
si: Aterres dalt igual que aterraries a terra.
atura: Si toques la vora, dubtes o el salt empitjora.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: Especialitzat, prescrit i supervisat. No es baixa saltant i no hi ha rànquing d'alçades.`);
