// Tanda D: PROPOSTA amb el material real del club (encàrrec de l'entrenador responsable, 31/12/2026): pilotes medicinals, manuelles, gomes, roda abdominal i corró.
// Cap fitxa no està acceptada, cap dosi no està signada i cap pantalla de l'app les carrega. Format: llegeix.js i exercicis-bio.js.
// El que ja hi era i no es repeteix: rem, obertures i rotació externa amb goma, Pallof, planxa passant un pes, rem a una mà, tracció vertical, frontissa amb resistència, transport a un costat i rotació externa a diferents alçades.
// Què s'ha deixat fora i per què: FORA, al final. Quin material demana cada variant: shared/material.js.
const T=require('./llegeix.js')(`# llancament-pit | for nat | tot | 3 | llancaments
nom: Llançament de pilota des del pit
tip: Nova
mira: flexions
perque: El catàleg té salts per a les cames i cap gest ràpid d'empenta. Aquí la força surt del terra i acaba a les mans.
pat: emp+cos
mov: espatlla = flexió i adducció horitzontal; colze = extensió; escàpula = protracció; maluc i genoll = flexió i extensió, sobretot des de l'esquat
pla: sagital i transversal
for: gravetat, vertical cap avall, sobre el cos i la pilota
stb: evitar que la lumbar s'arquegi en deixar anar la pilota, al pla sagital
res: pilota medicinal
par: massa de la pilota, triada per l'entrenador; quant d'esquat hi ha; distància; intenció de velocitat
imp: els peus empenyen el terra avall i enrere; les mans empenyen la pilota endavant
rea: el terra empeny els peus amunt i endavant; la pilota empeny les mans enrere
dsp: la pilota surt endavant; els peus es queden a terra
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior; quàdriceps; gluti major
est: abdominals; manegot dels rotadors
fas: carregar = excèntrica curta; llançar = concèntrica ràpida; deixar anar = la pilota se'n va i el braç es frena
pos: dret, peus a l'amplada del maluc, pilota al pit
sup: dos peus
obj: pot>tec
req: tec! flexions a la paret amb el cos llarg @flexions-paret; tec! esquat ben fet, per a la variant des de l'esquat @esquat; ses! cap molèstia d'espatlla, de canell ni d'esquena; mat! pilota revisada, zona de llançament buida i terra sec
rel: com flexions; com salt-horitzontal; com llancament-baix; com llancament-rotacio
var: dret* = Dret, quasi sense doblegar les cames; esquat = Des d'un esquat, les cames comencen
vac: dret = prescriu 2; esquat = prescriu 3
vcom: esquat = Pilota al pit i esquat curt, amb l'esquena llarga. / Empeny el terra i, quan les cames s'estiren, llança. / Deixa-la anar i queda't dret, amb els peus a terra.
cap: femp
dosi: prescrita rep/total des120
nota: Es llança a un espai buit i es va a buscar quan ha parat. No es llança a un company ni contra una paret si no consta que la pilota hi està feta.
com: Pilota al pit, colzes a prop i peus ferms. / Empeny-la endavant de pressa, amb els dos braços alhora. / Deixa-la anar i espera que pari per recollir-la.
no: Tirar el cos enrere o arquejar l'esquena per arribar més lluny.
si: Surt recta i tu et quedes ferm.
atura: Dolor d'espatlla o d'esquena, o quan la pilota ja no surt tan de pressa.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Cal decidir la massa per a cada nedador: la gran no és el pas següent de la petita. Si alenteix el gest, ja no és potència.
# llancament-rotacio | for | core | 3 | llancaments
nom: Llançament de pilota amb gir
tip: Nova
mira: antirotacio
perque: L'antirotació ensenya a no girar. Aquí el maluc comença el gir i el tronc el passa a les mans.
pat: din+cos
mov: maluc = rotació interna i externa; columna toràcica = rotació; espatlla = adducció horitzontal; colze = extensió
pla: transversal
eix: maluc = longitudinal del fèmur, local; columna = longitudinal del tronc, local
for: gravetat, vertical cap avall, sobre el cos i la pilota
stb: evitar que el gir es faci des de la lumbar, al pla transversal
res: pilota medicinal
par: massa de la pilota, triada per l'entrenador; amplitud del gir; intenció de velocitat
imp: el peu de darrere empeny el terra avall i cap enfora; les mans empenyen la pilota al costat
rea: el terra empeny el cos amunt i cap al costat del llançament
dsp: la pilota surt de costat; el peu de darrere pot girar sobre la punta
mot: oblics; gluti major; rotadors del maluc
sin: pectoral major; deltoide anterior; adductors
est: abdominals; extensors de la columna
fas: carregar = excèntrica curta; girar i llançar = concèntrica ràpida
pos: dret, de costat cap on es llança
sup: dos peus
obj: pot>tec
req: tec! antirotació amb goma sense que el pit giri @antirotacio; tec! gir controlat amb la pilota, a poc a poc @rotacio-pilota; ses! cap molèstia d'esquena ni de maluc; mat! pilota revisada, costat del llançament buit i terra sec
rel: com antirotacio; reg rotacio-pilota; com llancament-pit
cap: rot
dosi: prescrita rep/costat des120
nota: Es fan els dos costats. Es llança a un espai buit, no a un company. Contra la paret, només si la pilota i la paret hi estan fetes.
com: De costat, pilota a l'alçada del melic i genolls flexionats. / Gira el maluc i deixa que els braços el segueixin. / Llança-la al costat i espera que pari.
no: Girar només amb els braços o amb la lumbar, amb els peus clavats.
si: El maluc comença i les mans acaben.
atura: Dolor d'esquena o de maluc, o quan el gir s'alenteix.
ang: De cara / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Sense relació amb el gir del crol: girar ràpid dempeus no és girar surant. Començar sempre amb la pilota petita és criteri de Claude, per confirmar.
# llancament-baix | for nat | tot | 3 | llancaments
nom: Llançament de pilota des de baix
tip: Nova
mira: salt-horitzontal
perque: Maluc, genoll i turmell s'estenen alhora i endavant, com a l'impuls, sense haver de frenar cap salt.
pat: fro+cos
mov: maluc = flexió i extensió; genoll = flexió i extensió; turmell = flexió plantar; espatlla = flexió
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i la pilota
stb: columna llarga en carregar i sense arquejar-la en acabar, al pla sagital
res: pilota medicinal
par: massa de la pilota, triada per l'entrenador; profunditat; intenció de velocitat
imp: els peus empenyen el terra avall i enrere; els braços acompanyen la pilota
rea: el terra empeny els peus amunt i endavant
dsp: la pilota surt endavant i amunt; els peus poden avançar una passa per frenar
mot: gluti major; quàdriceps; isquiotibials
sin: bessons i soli; deltoide anterior
est: extensors de la columna; abdominals; dorsal ample
fas: baixar = excèntrica curta; llançar = concèntrica ràpida
pos: dret, pilota entre les cames, braços llargs
sup: dos peus
obj: pot>tec
req: tec! frontissa amb l'esquena llarga @frontissa; tec! esquat ben fet @esquat; ses! cap molèstia d'esquena ni de genoll; mat! pilota revisada, espai buit davant i terra sec
rel: com salt-horitzontal; com llancament-pit
cap: pot
tr: pot>sortida.impuls:3; pot>viratge.impuls:3
dosi: prescrita rep/total des120
nota: Es llança endavant, mai amunt sobre el cap ni enrere. No substitueix els salts, que són els que s'han estudiat per a la sortida.
com: Pilota baixa, maluc enrere i esquena llarga. / Empeny el terra i estira't del tot. / Llança-la endavant i espera que pari.
no: Aixecar-la només amb els braços o arrodonir l'esquena.
si: Les cames comencen i els braços només acompanyen.
atura: Dolor d'esquena, o quan la pilota ja no surt tan de pressa.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA de Claude, no era a la llista. És la variant balística que més s'assembla a l'empenta de la sortida. La relació és una hipòtesi: cap estudi llegit ha provat aquest llançament.
# rotacio-pilota | esc for | core | 2 | rotacio-activa
nom: Gir de tronc amb pilota
tip: Nova
mira: gambada-rotacio
perque: Posa una mica de massa a un gir lent. És el pas previ al llançament amb gir.
pat: din+loc
mov: columna toràcica = rotació; maluc = rotació petita que acompanya; espatlla = quasi quieta, amb la pilota davant del pit
pla: transversal
eix: columna = longitudinal del tronc, local; maluc = longitudinal del fèmur, local
for: gravetat, vertical cap avall, sobre el cos i la pilota
stb: evitar que la lumbar faci tot el gir, al pla transversal, i la inclinació de costat, al frontal
res: pilota medicinal
par: massa de la pilota, triada per l'entrenador; distància de la pilota al cos; amplitud del gir
imp: els peus empenyen el terra avall; les mans aguanten la pilota
rea: el terra empeny els peus amunt; la pilota estira les mans avall
dsp: el pit i la pilota giren junts i tornen al mig
mot: oblics; extensors de la columna d'un costat
sin: gluti major; adductors
est: transvers i recte de l'abdomen; deltoide anterior
fas: girar = concèntrica i excèntrica repartides, a velocitat lenta
pos: dret, pilota a prop del pit
sup: dos peus
obj: tec>act fg
req: tec! gir de tronc sense pes i sense compensar @gambada-rotacio; ses! cap molèstia d'esquena; mat! pilota que s'agafi bé i terra sec
rel: com gambada-rotacio; pro llancament-rotacio
var: dempeus* = Dret, pilota a prop del pit [1-2 x 4-6 rep/costat des30-60]; gambada = En gambada, el pit gira cap a la cama de davant; voltant = Passar la pilota al voltant del cos, el tronc quiet
vac: dempeus = entrenador 2; gambada = entrenador 3; voltant = autoritza 1
vcom: gambada = Gambada curta i estable, pilota a prop del pit. / Gira el pit cap a la cama de davant, a poc a poc. / Torna al mig abans de pujar.; voltant = Dret, peus ferms i pilota al melic. / Passa-la de mà en mà al voltant de la cintura. / Fes-ho igual en l'altre sentit.
cap: rot; coor
dosi: 1-2 x 4-6 rep/costat des30-60
nota: Girar lent. De pressa i amb pes, la lumbar rep el que el maluc no ha fet.
com: Dret, genolls flexionats i pilota a prop del pit. / Gira el pit i la pilota junts, sense córrer. / Torna al mig i canvia de costat.
no: Moure només els braços o girar amb impuls.
si: La pilota sempre queda davant del pit.
atura: Dolor d'esquena, o si no pots frenar el gir.
ang: De cara / Des de dalt
acc: entrenador
petits: no
dec: PROPOSTA. Reuneix les rotacions dempeus, la gambada amb gir i la pilota al voltant del cos: són tres variants, amb tres permisos.
# pilota-davant | for esc | core | 1 | antirotacio
nom: Pilota davant del pit
tip: Nova
mira: antirotacio
perque: Allunyar un pes del cos fa treballar el tronc sense haver de moure'l. No cal cap ancoratge.
pat: ant+emp
mov: colze = extensió i flexió, a la variant que s'allunya; espatlla = flexió mantinguda; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre la pilota i els braços; en prémer, una mà contra l'altra
stb: evitar que la lumbar s'arquegi quan la pilota s'allunya, al pla sagital
res: pilota medicinal
par: massa de la pilota, triada per l'entrenador; distància al cos; segons de pausa
imp: les mans aguanten la pilota i la premen pels costats
rea: la pilota empeny les mans cap enfora i avall; el terra empeny els peus amunt
dsp: els braços s'allunyen i tornen; el tronc no es mou
mot: deltoide anterior; pectoral major; tríceps
sin: serrat anterior
est: extensors de la columna; abdominals; gluti major
fas: allunyar i tornar = concèntrica i excèntrica dels braços; prémer = predomini isomètric; tronc = predomini isomètric
pos: dret, pilota davant del pit
sup: dos peus
obj: iso>tec
req: ses! cap molèstia d'espatlla ni d'esquena; mat! pilota que s'agafi bé
rel: com antirotacio
var: prem* = Prémer la pilota amb les dues mans, a prop del pit [1-2 x 8-10 s/total des30-60]; allunya = Allunyar-la del pit, parar i tornar >tec
vac: prem = autoritza 1; allunya = entrenador 2
vcom: allunya = Dret, pilota al pit i costelles baixes. / Estira els braços a poc a poc i para un moment. / Torna-la al pit sense arquejar l'esquena.
cap: tronc
dosi: 1-2 x 8-10 s/total des30-60
nota: Es respira normal tota l'estona. No es prem amb tota la força.
com: Dret, pilota davant del pit i colzes oberts. / Prem-la pels costats, amb força suau i constant. / Respira i afluixa a poc a poc.
no: Aguantar l'aire o pujar les espatlles.
si: Pots parlar mentre prems.
atura: Dolor d'espatlla o de canell, o mareig.
ang: De cara / De costat
acc: entrenador
petits: no
dec: PROPOSTA. Reuneix la pressió isomètrica i les extensions de braços amb control abdominal.
# escarabat-pes | for | core | 3 | escarabat
nom: Escarabat amb pilota o amb pes
tip: Variant
mira: dead-bug
perque: Quan l'escarabat ja és net, prémer una pilota o aguantar un pes fa més difícil que la lumbar no es mogui.
pat: ant+aro
mov: espatlla = flexió i extensió; maluc = flexió i extensió; genoll = flexió i extensió; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre braços, cames i pes
stb: evitar que la lumbar s'arquegi, al pla sagital, i que el tronc giri, al transversal
res: pilota medicinal; manuella
par: objecte i massa, triats per l'entrenador; quant s'allunyen el braç i la cama; ritme
imp: una mà i el genoll contrari premen la pilota, un contra l'altre; o les mans aguanten el pes amunt
rea: la pilota empeny la mà i el genoll; el terra aguanta l'esquena
dsp: braç i cama lliures s'allunyen i tornen; el tronc no es mou
mot: flexors del maluc; flexors i extensors de l'espatlla
sin: recte de l'abdomen
est: transvers de l'abdomen i oblics; serrat anterior
fas: allunyar = excèntrica; tornar = concèntrica; tronc = predomini isomètric
pos: panxa amunt, malucs i genolls a noranta graus
sup: esquena; pelvis; cap
obj: tec>fg
req: tec! escarabat net amb la lumbar quieta @dead-bug; ses! cap molèstia d'esquena; mat! pilota o pes que s'agafi bé, i ningú a prop del cap
rel: reg dead-bug
var: pilota* = Prémer una pilota entre una mà i el genoll contrari [1-2 x 4-6 rep/costat des60]; pes = Un pes lleuger en una mà, amb el braç vertical
vac: pilota = entrenador 2; pes = prescriu 3
vcom: pes = Panxa amunt, cames a noranta graus i un pes amb el braç vertical. / Allunya la cama contrària sense que l'esquena es mogui. / Torna-la, acaba la sèrie i canvia de mà.
cap: tronc
tr: tronc>crol.tronc:3
dosi: 1-2 x 4-6 rep/costat des60
nota: El pes no passa mai per sobre de la cara. Si cal deixar-lo, es baixa al costat amb les dues mans.
com: Panxa amunt, pilota entre una mà i el genoll contrari. / Prem-la i allunya l'altre braç i l'altra cama. / Torna sense afluixar la pilota ni arquejar l'esquena.
no: Deixar anar la pressió per arribar més lluny.
si: La lumbar no canvia mentre la cama s'allunya.
atura: Dolor d'esquena o de coll, o si la lumbar es mou.
ang: De costat / Des de dalt
acc: entrenador
petits: no
dec: PROPOSTA. La pilota petita ja és molta massa per aguantar-la amb un braç estirat: aquí es prem entre mà i genoll, no es deixa a l'aire.
# press-terra | for | sup | 2 | flexions
nom: Press de pit a terra amb manuelles
tip: Nova
mira: flexions
perque: Entre la flexió a la paret i la de terra hi ha un salt gran. Aquí la càrrega es tria i el terra limita el recorregut de l'espatlla.
pat: emp+aro
mov: espatlla = adducció horitzontal i flexió; colze = extensió i flexió
pla: transversal i sagital
for: gravetat, vertical cap avall, sobre els pesos
stb: amb un sol pes, evitar que el tronc giri cap al costat carregat, al pla transversal
res: manuella
par: pes, triat per l'entrenador; un braç o dos; durada de la baixada; pausa a terra
imp: les mans empenyen els pesos amunt; l'esquena i els peus premen el terra avall
rea: els pesos empenyen les mans avall; el terra aguanta el cos
dsp: els pesos pugen en vertical i baixen fins que el braç toca a terra
mot: pectoral major; tríceps; deltoide anterior
sin: coracobraquial
est: manegot dels rotadors; serrat anterior; oblics, sobretot amb un sol pes
fas: pujar = concèntrica; tocar a terra = pausa; baixar = excèntrica
pos: panxa amunt, genolls doblegats i peus a terra
sup: esquena; cap; pelvis; peus
obj: fg>tec hip
req: tec! flexions a la paret controlades @flexions-paret; tec! saber agafar i deixar els pesos amb l'entrenador; ses! cap molèstia d'espatlla, de colze ni de canell; mat! pesos revisats, terra sec i algú al costat
rel: reg flexions-paret; com flexions
var: dues* = Amb dos pesos, colzes a uns quaranta-cinc graus; una = Amb un pes, i el tronc que no gira
vac: dues = prescriu 2; una = prescriu 3
vcom: una = Panxa amunt, peus ferms i un pes en una mà. / Empeny amunt sense que el tronc giri. / Baixa a poc a poc fins que el braç toqui a terra.
cap: femp
dosi: prescrita rep/total des90
nota: L'agafada neutra, amb els palmells encarats, sol ser la més còmoda per començar. És una opció de l'entrenador, no una variant a part.
com: Panxa amunt, un pes a cada mà i braços a terra. / Empeny amunt fins a estirar els colzes, sense picar els pesos. / Baixa a poc a poc fins que els braços toquin a terra.
no: Deixar caure els colzes a terra o obrir-los en creu.
si: Els canells queden sobre els colzes tota l'estona.
atura: Dolor d'espatlla o de colze, o si un braç s'endarrereix.
ang: De costat / Des dels peus
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Preferit al press en banc: no cal banc i el terra evita que el colze baixi per sota del cos. El volum d'empenta compta amb el de l'aigua.
# rem-inclinat | for | sup | 3 | rems
nom: Rem inclinat amb dues manuelles
tip: Nova
mira: rem-invertit
perque: Rem amb una càrrega que es pot triar, amb el tronc que aguanta la posició. Demana una frontissa neta.
pat: tra+fro
mov: espatlla = extensió; colze = flexió i extensió; escàpula = retracció i protracció; maluc = flexió mantinguda
pla: sagital
for: gravetat, vertical cap avall, sobre el tronc i els pesos
stb: columna llarga, al pla sagital
res: manuella
par: pes, triat per l'entrenador; inclinació del tronc; durada de la baixada
imp: les mans estiren els pesos amunt; els peus empenyen el terra avall
rea: els pesos estiren les mans avall; el terra empeny els peus amunt
dsp: els pesos pugen cap a les costelles i baixen; el tronc no es mou
mot: dorsal ample; romboides i trapezi mitjà; bíceps i braquial
sin: deltoide posterior; rodó major
est: extensors de la columna; isquiotibials; abdominals; manegot dels rotadors
fas: pujar = concèntrica; baixar = excèntrica; tronc i maluc = predomini isomètric
pos: dret, maluc enrere i tronc inclinat
sup: dos peus
obj: fg>tec hip
req: tec! frontissa amb l'esquena llarga @frontissa; tec! rem amb goma controlat @rem-goma; ses! cap molèstia d'esquena ni d'espatlla; mat! pesos revisats i terra sec
rel: reg rem-goma; com rem-invertit
cap: ftra
tr: ftra>crol.traccio:3
dosi: prescrita rep/total des90
nota: Si l'esquena es cansa abans que els braços, val més el rem amb una mà i suport.
com: Maluc enrere, esquena llarga i un pes a cada mà. / Porta els colzes enrere, a prop de les costelles. / Baixa a poc a poc sense que l'esquena canviï.
no: Pujar el tronc per ajudar els braços.
si: Només es mouen els braços.
atura: Dolor d'esquena, o quan l'esquena deixa d'estar llarga.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Per a la majoria, el rem amb una mà i suport de la tanda C és millor opció: treballa igual l'esquena i no carrega la lumbar.
# flexio-colze | for | sup | 1 | colze
nom: Flexió de colze
tip: Nova
mira: rem-goma
perque: Treball senzill de braç, útil per aprendre a frenar un pes. És un complement: el rem ja treballa el bíceps.
pat: tra
mov: colze = flexió i extensió
pla: sagital
for: gravetat, vertical cap avall, sobre el pes. Amb goma, la goma, en la seva direcció, cap al peu
stb: evitar balancejar el tronc, al pla sagital
res: goma; manuella
par: goma o pes, triats per l'entrenador; durada de la baixada
imp: la mà estira la goma o el pes amunt
rea: la goma o el pes estiren la mà avall; el terra empeny els peus amunt
dsp: la mà puja cap a l'espatlla i baixa
mot: bíceps; braquial
sin: braquioradial
est: flexors dels dits; abdominals; trapezi
fas: pujar = concèntrica; baixar = excèntrica
pos: dret, colzes al costat del cos
sup: dos peus
obj: fg>tec
req: ses! cap molèstia de colze ni d'espatlla; mat! goma o pes revisats
rel: com rem-goma; com extensio-colze
var: goma* = Amb goma, trepitjada amb els peus [2 x 8-10 rep/total des60]; pes = Amb un pes a cada mà
vac: goma = entrenador 1; pes = prescriu 1
vcom: pes = Dret, un pes a cada mà i colzes al costat. / Puja els pesos sense moure els colzes. / Baixa a poc a poc fins a estirar els braços.
cap: ftra
dosi: 2 x 8-10 rep/total des60
nota: Va al final, si hi ha temps. No es fa per canviar l'aspecte del cos.
com: Trepitja la goma, un extrem a cada mà i colzes al costat. / Puja les mans sense moure els colzes. / Baixa a poc a poc fins a estirar els braços.
no: Tirar el tronc enrere per pujar.
si: Els colzes no es mouen del costat.
atura: Dolor de colze, de canell o d'espatlla.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Prioritat baixa: poca cosa que un rem no faci. Hi és perquè l'entrenador el demana.
# extensio-colze | for | sup | 1 | colze
nom: Extensió de colze amb goma
tip: Nova
mira: flexions
perque: El final de la braçada s'acaba amb el colze que s'estira. Aquí es treballa el tríceps sense carregar l'espatlla.
pat: emp
mov: colze = extensió i flexió
pla: sagital
for: la goma, en la seva direcció, cap a l'ancoratge de dalt
stb: evitar que l'espatlla vagi endavant, al pla sagital
res: goma
par: tensió de la goma, triada per l'entrenador; pausa a baix; durada de la tornada
imp: les mans estiren la goma avall
rea: la goma estira les mans amunt; el terra empeny els peus amunt
dsp: les mans baixen fins a les cuixes i tornen; els colzes no es mouen
mot: tríceps
sin: ancone
est: dorsal ample; abdominals; flexors dels dits
fas: baixar = concèntrica; tornar = excèntrica
pos: dret, de cara a l'ancoratge, colzes al costat
sup: dos peus
obj: fg>tec
req: ses! cap molèstia de colze ni d'espatlla; mat! goma i ancoratge alt comprovats
rel: com flexio-colze; com flexions
cap: femp
dosi: 2 x 8-10 rep/total des60
nota: És un gest de colze. No és la braçada ni la vol imitar.
com: Goma ancorada a dalt i colzes enganxats al costat. / Baixa les mans fins a estirar els braços. / Torna a poc a poc sense moure els colzes.
no: Avançar les espatlles per empènyer amb el cos.
si: Els colzes queden quiets.
atura: Dolor de colze o d'espatlla.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Només amb goma. Els fons amb cadira o banc continuen fora, i l'extensió amb un pes per sobre del cap tampoc no hi és.
# pla-escapular | for esc | sup | 2 | escapula
nom: Elevació de braços en diagonal
tip: Nova
mira: t-i-w
perque: Els braços pugen entre davant i costat, on l'omòplat els acompanya millor. Primer sense pes.
pat: esc+rot
mov: espatlla = elevació al pla de l'escàpula; escàpula = rotació superior i basculació posterior
pla: entre el sagital i el frontal, uns trenta graus endavant
eix: espatlla = perpendicular al pla de l'escàpula, local; escàpula = perpendicular a l'escàpula, local
for: gravetat, vertical cap avall, sobre els braços i els pesos
stb: evitar que la lumbar s'arquegi, al pla sagital
res: pes del cos; manuella
par: pes, triat per l'entrenador; alçada fins on es puja; durada de la baixada
imp: les mans aguanten els braços i els pesos
rea: els pesos estiren les mans avall; el terra empeny els peus amunt
dsp: els braços pugen fins a l'alçada de les espatlles i baixen
mot: supraespinós; deltoide; serrat anterior; trapezi inferior i superior
sin: infraespinós
est: abdominals; trapezi mitjà
fas: pujar = concèntrica; baixar = excèntrica
pos: dret, polzes amunt
sup: dos peus
obj: tec>fg
req: tec! pujar els braços a la paret sense compensar @lliscament-paret; ses! cap molèstia d'espatlla; mat pesos lleugers revisats, per a la variant amb pes
rel: com t-i-w; com lliscament-paret
var: sense* = Sense pes, polzes amunt [1-2 x 6-8 rep/total des30-60]; pes = Amb el pes més lleuger del club, si l'entrenador veu que s'aguanta net
vac: sense = autoritza 1; pes = prescriu 3
cap: esc
tr: esc>crol.recobrament:3
dosi: 1-2 x 6-8 rep/total des30-60
nota: El pes més lleuger del club, amb el braç estirat, ja és molt per a un nen. La majoria n'han de tenir prou sense pes.
com: Dret, braços avall i polzes endavant. / Puja'ls en diagonal, entre davant i costat, fins a l'alçada de les espatlles. / Baixa a poc a poc, sense arronsar-te.
no: Pujar les espatlles cap a les orelles o fer impuls.
si: Els dos braços pugen igual i el coll queda tranquil.
atura: Dolor o pessic a l'espatlla.
ang: De cara / En diagonal
acc: entrenador
petits: no
dec: PROPOSTA. Cal decidir si la variant amb pes té sentit abans que el club tingui pesos més petits.
# rotacio-costat | for esc | sup | 2 | rotadors-externs
nom: Rotació externa estirat de costat
tip: Variant
mira: rotacio-externa
perque: Mateix gest que amb goma, amb el braç recolzat. La gravetat fa la resistència i no cal ancoratge.
pat: rot+esc
mov: espatlla = rotació externa i interna amb el colze al costat
pla: transversal del cos
eix: espatlla = longitudinal de l'húmer, local
for: gravetat, vertical cap avall, sobre l'avantbraç i el pes
stb: escàpula i tronc quiets
res: pes del cos; manuella
par: pes, triat per l'entrenador; recorregut; durada de la baixada
imp: la mà puja l'avantbraç i el pes
rea: el pes estira la mà avall; el terra aguanta el cos
dsp: l'avantbraç puja fins a passar l'horitzontal i baixa
mot: infraespinós; rodó menor
est: trapezi mitjà i inferior; deltoide posterior
fas: pujar = concèntrica; baixar = excèntrica
pos: estirat de costat, colze doblegat i una tovallola sota el braç
sup: costat del cos; cap recolzat
obj: tec>fg
req: tec! rotació externa sense resistència controlada @rotacio-activa; ses! cap molèstia d'espatlla; mat pes lleuger revisat, per a la variant amb pes
rel: com rotacio-externa; reg rotacio-activa
var: sense* = Sense pes [1-2 x 6-8 rep/braç des30-60]; pes = Amb el pes més lleuger del club
vac: sense = autoritza 1; pes = prescriu 3
cap: frot
tr: frot>crol.recobrament:3
dosi: 1-2 x 6-8 rep/braç des30-60
nota: Per a la majoria, la goma suau és millor opció que el pes més lleuger del club, perquè s'hi pot afinar més. No és una promesa de prevenció.
com: Estirat de costat, cap recolzat i colze doblegat enganxat al cos. / Puja la mà sense separar el colze. / Baixa-la a poc a poc.
no: Girar el cos enrere per pujar més.
si: Només gira l'avantbraç.
atura: Dolor o pessic a l'espatlla.
ang: De cara / Des dels peus
acc: entrenador
petits: no
dec: PROPOSTA. El pes més lleuger del club és massa per a molts nedadors joves en aquest gest. Preferència: goma.
# rotacio-interna | for esc | sup | 1 | rotadors-interns
nom: Rotació interna amb goma
tip: Nova
mira: rotacio-externa
perque: Completa la rotació externa. Nedar ja treballa molt la interna, i per això aquí va en segon lloc.
pat: rot+esc
mov: espatlla = rotació interna i externa amb el colze al costat
pla: transversal
eix: espatlla = longitudinal de l'húmer, local
for: la goma, en la seva direcció, cap a l'ancoratge
stb: tronc quiet, sense girar cap a l'ancoratge
res: goma
par: tensió de la goma, triada per l'entrenador; recorregut; durada de la tornada
imp: la mà estira la goma cap a la panxa
rea: la goma estira la mà cap a l'ancoratge; el terra empeny els peus amunt
dsp: l'avantbraç va cap a la panxa i torna
mot: subescapular; pectoral major
sin: dorsal ample; rodó major
est: trapezi mitjà i inferior; abdominals
fas: tancar = concèntrica; tornar = excèntrica
pos: dret, de costat a l'ancoratge
sup: dos peus
obj: tec>fg
req: tec! rotació externa amb goma controlada @rotacio-externa; ses! cap molèstia d'espatlla; mat! goma suau i ancoratge comprovats
rel: com rotacio-externa
cap: cmot
dosi: 1-2 x 6-8 rep/braç des60
nota: No es fa per compensar res de manera automàtica. L'entrenador decideix si a aquell nedador li cal.
com: De costat a l'ancoratge, colze al costat i goma suau. / Porta la mà cap a la panxa sense moure el colze. / Torna a poc a poc.
no: Girar el pit per ajudar la mà.
si: El colze no se separa del cos.
atura: Dolor o pessic a l'espatlla.
ang: De cara / Des de dalt
acc: entrenador
petits: no
dec: PROPOSTA. Prioritat baixa. Si només hi ha temps per a una rotació, millor l'externa.
# press-goma | for | sup | 2 | flexions
nom: Press horitzontal amb goma
tip: Nova
mira: flexions-paret
perque: Empenta dempeus, amb la resistència que es pugui triar. Amb una mà, el tronc ha d'evitar el gir.
pat: emp+aro
mov: espatlla = flexió i adducció horitzontal; colze = extensió i flexió; escàpula = protracció i retracció
pla: transversal i sagital
for: la goma, en la seva direcció, cap a l'ancoratge de darrere
stb: evitar que la lumbar s'arquegi i, amb una mà, que el tronc giri
res: goma
par: tensió de la goma, triada per l'entrenador; una mà o dues; posició dels peus
imp: les mans empenyen la goma endavant
rea: la goma estira les mans enrere; el terra empeny els peus amunt i endavant
dsp: les mans s'allunyen del pit i tornen
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; oblics; manegot dels rotadors
fas: empènyer = concèntrica; tornar = excèntrica; tronc = predomini isomètric
pos: dret, d'esquena a l'ancoratge, un peu davant
sup: dos peus
obj: fg>tec
req: tec! flexions a la paret controlades @flexions-paret; ses! cap molèstia d'espatlla; mat! goma i ancoratge a l'alçada del pit comprovats
rel: com flexions; com antirotacio; reg flexions-paret
var: dues* = Amb les dues mans [2 x 6-8 rep/total des60]; una = Amb una mà, i el pit que mira endavant
vac: dues = entrenador 2; una = entrenador 2
vcom: una = D'esquena a l'ancoratge, goma en una mà i un peu davant. / Empeny endavant sense que el pit giri. / Torna a poc a poc.
cap: femp
dosi: 2 x 6-8 rep/total des60
com: D'esquena a l'ancoratge, mans al pit i un peu davant. / Empeny endavant fins a estirar els braços. / Torna a poc a poc, sense que la goma t'estiri de cop.
no: Arquejar l'esquena per empènyer.
si: El tronc no es mou.
atura: Dolor d'espatlla o de colze.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Alternativa al press amb pesos quan hi ha poques manuelles.
# diagonal-goma | for | core | 2 | rotacio-activa
nom: Diagonal amb goma
tip: Nova
mira: antirotacio
perque: Passa de resistir el gir a controlar-lo, en diagonal, del maluc a l'espatlla contrària.
pat: din+aro
mov: columna toràcica = rotació; maluc = rotació petita; espatlla = flexió i extensió amb els braços junts
pla: diagonal, multiplanar
for: la goma, en la seva direcció, cap a l'ancoratge
stb: evitar que la lumbar s'arquegi quan les mans pugen, al pla sagital
eix: columna = longitudinal del tronc, local; maluc = longitudinal del fèmur, local
res: goma
par: tensió de la goma, triada per l'entrenador; amplitud; direcció, amunt o avall
imp: les mans estiren la goma en diagonal
rea: la goma estira les mans cap a l'ancoratge; el terra empeny els peus amunt
dsp: les mans van d'un maluc a l'espatlla contrària i tornen
mot: oblics; deltoide
sin: gluti major; dorsal ample, quan la diagonal va avall
est: abdominals; extensors de la columna; manegot dels rotadors
fas: allunyar = concèntrica; tornar = excèntrica, a poc a poc
pos: dret, de costat a l'ancoratge
sup: dos peus
obj: tec>fg
req: tec! antirotació amb goma sense que el pit giri @antirotacio; ses! cap molèstia d'esquena ni d'espatlla; mat! goma i ancoratge comprovats
rel: com antirotacio
var: amunt* = De baix a dalt [1-2 x 6-8 rep/costat des60]; avall = De dalt a baix
vac: amunt = entrenador 2; avall = entrenador 2
vcom: avall = De costat a l'ancoratge alt, mans juntes i braços llargs. / Porta les mans avall, cap al maluc contrari. / Torna a poc a poc sense que la goma et giri.
cap: rot
dosi: 1-2 x 6-8 rep/costat des60
nota: És un treball de tronc. La diagonal no imita cap braçada.
com: De costat a l'ancoratge baix, mans juntes a prop del maluc. / Porta les mans en diagonal cap amunt i gira el pit. / Torna a poc a poc, frenant la goma.
no: Estirar només amb els braços o deixar que la goma et faci tornar de cop.
si: El pit i les mans giren junts.
atura: Dolor d'esquena o d'espatlla.
ang: De cara / En diagonal
acc: entrenador
petits: no
dec: PROPOSTA. Va després de l'antirotació.
# esquat-carrega | for | inf | 2 | esquats
nom: Esquat amb pes
tip: Nova
mira: esquat
perque: Quan l'esquat sense pes és net, afegir-ne permet guanyar força de cames per empènyer el poyet i la paret.
pat: esq
mov: maluc = flexió i extensió; genoll = flexió i extensió; turmell = flexió dorsal i plantar
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i el pes
stb: columna llarga, al pla sagital, i genolls en línia amb els peus, al frontal
res: pilota medicinal; manuella
par: objecte i pes, triats per l'entrenador; profunditat; durada de la baixada; pausa a baix
imp: els peus empenyen el terra avall; les mans aguanten el pes
rea: el terra empeny els peus amunt; el pes estira les mans avall
dsp: el cos i el pes baixen i pugen en vertical
mot: quàdriceps; gluti major
sin: adductor major; soli
est: extensors de la columna; abdominals; gluti mitjà
fas: baixar = excèntrica; pujar = concèntrica
pos: dret, peus a l'amplada de les espatlles
sup: dos peus
obj: fg>tec hip
req: tec! esquat sense pes net i repetible @esquat; ses! cap molèstia de genoll, de maluc ni d'esquena; mat! pes revisat, terra sec i calçat
rel: reg esquat; com salt-vertical
var: pilota = Pilota abraçada al pit; goblet* = Un pes vertical a prop del pit; costats = Un pes a cada mà, braços avall
vac: pilota = prescriu 2; goblet = prescriu 2; costats = prescriu 2
vcom: pilota = Dret, abraça la pilota contra el pit. / Baixa amb l'esquena llarga i els talons a terra. / Empeny el terra i puja sense separar la pilota.; costats = Dret, un pes a cada mà, braços avall. / Baixa amb els pesos a prop de les cames. / Empeny el terra i puja sense arronsar les espatlles.
cap: fcam
tr: fcam>sortida.impuls:3; fcam>viratge.impuls:3; fcam>brasa.puntada:3
dosi: prescrita rep/total des90
nota: Amb els pesos que té el club, un nedador gran farà curt aviat. Llavors és millor passar a una cama que buscar més pes.
com: Dret, un pes vertical a prop del pit i colzes avall. / Baixa amb l'esquena llarga i els talons a terra. / Empeny el terra i puja sense separar el pes.
no: Deixar que el pes estiri el pit avall o que els genolls es tanquin.
si: Baixes igual que sense pes.
atura: Dolor de genoll o d'esquena, o quan l'esquat deixa d'assemblar-se al de sense pes.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Reuneix l'esquat amb pilota, el goblet i el de manuelles als costats.
# gambada-carrega | for | inf | 3 | gambades
nom: Gambada amb pes
tip: Nova
mira: gambada-enrere
perque: Amb pocs pesos al club, treballar una cama davant de l'altra dona molta feina sense necessitar més càrrega.
pat: esq+asi
mov: maluc = flexió i extensió; genoll = flexió i extensió; turmell = flexió dorsal
pla: sagital; a la lateral, també frontal
for: gravetat, vertical cap avall, sobre el cos i els pesos
stb: evitar que la pelvis caigui o que el genoll se'n vagi endins, al pla frontal
res: pes del cos; manuella
par: pes, triat per l'entrenador; llargada de la passa; durada de la baixada
imp: els peus empenyen el terra avall; les mans aguanten els pesos
rea: el terra empeny els peus amunt; els pesos estiren les mans avall
dsp: el cos baixa i puja; a les variants amb passa, també es desplaça
mot: quàdriceps; gluti major
sin: adductor major; isquiotibials
est: gluti mitjà; abdominals; soli
fas: baixar = excèntrica; pujar = concèntrica
pos: dret, un peu davant de l'altre
sup: dos peus, amb més pes en un
obj: fg>tec hip
req: tec! gambada enrere estable sense pes @gambada-enrere; ses! cap molèstia de genoll ni de maluc; mat! pesos revisats, terra sec i calçat
rel: reg gambada-enrere
var: fixa* = Peus fixos, amb pes; enrere = Passa enrere, amb pes; lateral = Passa de costat, amb un pes al pit
vac: fixa = prescriu 2; enrere = prescriu 3; lateral = prescriu 3
vcom: enrere = Dret, un pes a cada mà. / Fes una passa enrere i baixa recte. / Empeny amb el peu de davant i torna.; lateral = Dret, un pes a prop del pit. / Fes una passa de costat i porta el maluc enrere. / Empeny amb aquell peu i torna al mig.
cap: fcam; eq
tr: fcam>sortida.impuls:3; fcam>viratge.impuls:3
dosi: prescrita rep/cama des90
nota: Sol deixar adolorides les cames els primers dies. Millor lluny d'una competició o d'un dia de sortides.
com: Un peu davant i un darrere, un pes a cada mà. / Baixa recte fins que el genoll de darrere quedi a prop de terra. / Empeny amb el peu de davant i puja.
no: Deixar caure el genoll de darrere o que el de davant se'n vagi endins.
si: El tronc puja i baixa recte.
atura: Dolor de genoll o de maluc, o si perds l'equilibri.
ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Reuneix split squat, gambada enrere i lateral amb càrrega. La lateral sense pes és a la tanda B.
# frontissa-una-pes | for | inf | 3 | frontissa
nom: Frontissa a una cama amb pes
tip: Nova
mira: frontissa
perque: Treballa la part de darrere de la cuixa amb poc pes. L'equilibri és el que la fa difícil.
pat: fro+uni
mov: maluc = flexió i extensió; genoll = lleugerament flexionat; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el tronc, la cama lliure i el pes
stb: evitar que la pelvis s'obri de costat, al pla transversal
res: manuella
par: pes, triat per l'entrenador; suport de l'altra mà; recorregut
imp: el peu empeny el terra avall; la mà aguanta el pes
rea: el terra empeny el peu amunt; el pes estira la mà avall
dsp: el tronc baixa i la cama lliure va enrere, alhora; tornen junts
mot: isquiotibials; gluti major
sin: adductor major
est: gluti mitjà; extensors de la columna; músculs del turmell; dorsal ample
fas: baixar = excèntrica; pujar = concèntrica
pos: dret sobre una cama
sup: un peu; una mà, si cal
obj: fg>tec
req: tec! frontissa a una cama sense pes i estable @frontissa-una-cama; tec! frontissa amb l'esquena llarga @frontissa; ses! cap molèstia d'esquena ni de maluc; mat! pes revisat, terra sec i un suport a prop
rel: com frontissa
cap: pfro; eq
tr: pfro>sortida.impuls:3
dosi: prescrita rep/cama des90
nota: Si l'equilibri falla abans que la cama, el pes sobra. Es fa amb la mà en un suport.
com: Dret sobre una cama, un pes a la mà contrària. / Porta el maluc enrere mentre l'altra cama s'allunya. / Torna dret, amb el maluc quadrat.
no: Obrir el maluc de costat o arrodonir l'esquena.
si: Tronc i cama es mouen com una sola peça.
atura: Dolor d'esquena o de maluc, o si perds l'equilibri.
ang: De costat / De darrere
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Va després de la versió sense pes de la tanda B.
# pont-carrega | for | inf | 2 | pont
nom: Pont de glutis amb pes
tip: Variant
mira: pont-glutis
perque: Afegeix resistència al pont quan sense pes ja no costa. L'esquena queda recolzada.
pat: fro
mov: maluc = extensió i flexió; genoll = flexió mantinguda
pla: sagital
for: gravetat, vertical cap avall, sobre la pelvis i el pes
stb: evitar que la lumbar s'arquegi a dalt, al pla sagital
res: manuella
par: pes, triat per l'entrenador; pausa a dalt; durada de la baixada
imp: els peus empenyen el terra avall; les mans subjecten el pes sobre la pelvis
rea: el terra empeny els peus amunt; el pes prem la pelvis avall
dsp: el maluc puja fins a la línia i baixa
mot: gluti major
sin: isquiotibials; adductor major
est: abdominals; gluti mitjà
fas: pujar = concèntrica; pausa = isomètrica; baixar = excèntrica
pos: panxa amunt, genolls doblegats
sup: peus; esquena alta; cap
obj: fg>tec
req: tec! pont sense pes amb la lumbar quieta @pont-glutis; ses! cap molèstia d'esquena; mat! pes revisat i una tovallola a sota
rel: reg pont-glutis
cap: fcam
dosi: prescrita rep/total des60 mant2
nota: El pes va sobre la part baixa de la panxa, mai sobre els ossos del maluc sense protecció. Les mans no el deixen anar.
com: Panxa amunt, pes sobre la pelvis amb una tovallola i les mans que l'aguanten. / Empeny el terra i puja el maluc. / Para dos segons i baixa a poc a poc.
no: Arquejar l'esquena per pujar més.
si: Ho notes al gluti, no a l'esquena.
atura: Dolor d'esquena, o si el pes fa mal on es recolza.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Alternativa sense material: el pont a una cama de la tanda B.
# talons-carrega | for | inf | 2 | turmell
nom: Puntes de peu amb pes
tip: Variant
mira: puntes-peu
perque: El turmell és l'últim que empeny a la paret i al poyet. Un pes a la mà afegeix feina quan sense pes ja és fàcil.
pat: tal
mov: turmell = flexió plantar i dorsal
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i el pes
stb: evitar que el taló se'n vagi enfora, al pla frontal
res: manuella
par: pes, triat per l'entrenador; una cama o dues; pausa a dalt; durada de la baixada
imp: les puntes dels peus empenyen el terra avall
rea: el terra empeny els peus amunt
dsp: el cos puja sobre les puntes i baixa
mot: bessons; soli
sin: flexors dels dits del peu
est: músculs dels costats del turmell; gluti mitjà
fas: pujar = concèntrica; pausa = isomètrica; baixar = excèntrica
pos: dret, una mà en un suport
sup: dos peus o un
obj: fg>tec
req: tec! puntes de peu sense pes, a dues i a una cama @puntes-peu; ses! cap molèstia de turmell ni de taló; mat! pes revisat, terra sec i suport ferm
rel: reg puntes-peu
cap: fcam
dosi: prescrita rep/total des60 exc2-3
nota: Dolor al taló en un nedador que està creixent: no s'hi afegeix pes i es parla amb la família.
com: Dret, un pes en una mà i l'altra en un suport. / Puja sobre les puntes sense tirar-te endavant. / Baixa a poc a poc fins a terra.
no: Doblegar els genolls o rebotar a baix.
si: Els talons pugen i baixen rectes.
atura: Dolor al taló, al tendó o al bessó.
ang: De costat / De darrere
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Prioritat mitjana. Abans d'afegir pes, passar a una cama.
# pujada-grao | for | inf | 2 | esquats
nom: Pujada a un graó
tip: Nova
mira: gambada-enrere
perque: Una cama puja tot el cos. És fàcil d'ajustar amb l'alçada i no cal gaire pes.
pat: esq+uni
mov: maluc = flexió i extensió; genoll = flexió i extensió
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i el pes
stb: evitar que el genoll se'n vagi endins, al pla frontal
res: pes del cos; manuella
par: alçada del graó, individual; pes, triat per l'entrenador; durada de la baixada
imp: el peu de dalt empeny el graó avall
rea: el graó empeny el peu amunt
dsp: el cos puja al graó i baixa
mot: quàdriceps; gluti major
sin: isquiotibials; adductor major
est: gluti mitjà; soli; abdominals
fas: pujar = concèntrica; baixar = excèntrica
pos: dret, un peu sencer a sobre del graó
sup: un peu, alternant
obj: fg>tec
req: tec! gambada enrere estable @gambada-enrere; ses! cap molèstia de genoll; mat! graó baix que no es mou ni rellisca, i terra sec
rel: com gambada-enrere
var: sense* = Sense pes [2 x 6-8 rep/cama des60]; pes = Amb un pes a cada mà
vac: sense = entrenador 2; pes = prescriu 3
vcom: pes = Un peu sencer sobre el graó i un pes a cada mà. / Empeny amb el peu de dalt i puja dret. / Baixa a poc a poc amb la mateixa cama.
cap: fcam; eq
tr: fcam>sortida.impuls:3
dosi: 2 x 6-8 rep/cama des60
nota: L'alçada la posa l'entrenador, nedador per nedador. No és un salt.
com: Un peu sencer sobre el graó. / Empeny amb el peu de dalt i puja dret. / Baixa a poc a poc amb la mateixa cama.
no: Agafar impuls amb el peu de baix.
si: El peu de baix gairebé no fa soroll en tornar.
atura: Dolor de genoll, o si el graó es mou.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Demana un graó baix i estable, que no és a la llista de material: cal confirmar que n'hi ha.
# transport-dos | for | core | 2 | antiinclinacio
nom: Transport amb un pes a cada mà
tip: Nova
mira: marxa-genolls
perque: Caminar amb pes i ben dret. Ensenya a agafar, portar i deixar un pes, que és el primer que ha de saber qui en farà servir.
pat: loc+esc
mov: maluc, genoll i turmell = els de caminar; columna i escàpula = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i els pesos
stb: columna llarga, al pla sagital
res: manuella
par: pes, triat per l'entrenador; distància; velocitat de la marxa
imp: els peus empenyen el terra avall; les mans aguanten els pesos
rea: el terra empeny els peus amunt; els pesos estiren les mans avall
dsp: el cos avança recte
mot: flexors dels dits; els músculs de caminar
sin: trapezi superior i mitjà
est: extensors de la columna; abdominals; gluti mitjà
fas: aguantar els pesos = predomini isomètric; caminar = concèntrica i excèntrica de les cames
pos: dret, un pes a cada mà
sup: un peu o dos, alternant
obj: tec>iso
req: tec! saber agafar i deixar els pesos doblegant les cames; ses! cap molèstia d'esquena; mat! pesos revisats, passadís lliure, terra sec i calçat
rel: com planxa-lateral
cap: post
dosi: prescrita m/total des60
nota: Es fa lluny de l'aigua i del terra mullat. La distància la posa l'entrenador.
com: Doblega les cames i agafa un pes amb cada mà. / Camina dret, amb passes normals. / Para, doblega les cames i deixa'ls a terra.
no: Arronsar les espatlles o picar els pesos contra les cuixes.
si: Camines igual que sense pes.
atura: Dolor d'esquena, o si l'agafada falla.
ang: De cara / De costat
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. El transport a un costat de la tanda C dona més feina al tronc. Aquest és el pas previ.
# marxa-pes | for | core | 2 | antiinclinacio
nom: Marxa al lloc amb un pes a un costat
tip: Nova
mira: marxa-genolls
perque: Un genoll amunt i un pes a una mà: el tronc ha d'evitar inclinar-se sobre una sola cama.
pat: lat+uni
mov: maluc = flexió i extensió; genoll = flexió i extensió; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el cos i el pes
stb: evitar que el tronc s'inclini i que la pelvis caigui, al pla frontal
res: manuella
par: pes, triat per l'entrenador; alçada del genoll; segons en una cama
imp: el peu de suport empeny el terra avall; la mà aguanta el pes
rea: el terra empeny el peu amunt; el pes estira la mà avall
dsp: els genolls pugen i baixen; el tronc no es mou
mot: flexors del maluc
sin: quàdriceps
est: oblics i quadrat lumbar del costat contrari al pes; gluti mitjà; flexors dels dits
fas: pujar el genoll = concèntrica; baixar-lo = excèntrica; tronc = predomini isomètric
pos: dret, un pes a una mà
sup: un peu, alternant
obj: tec>fg
req: tec! marxa amb genolls alts sense inclinar-se @marxa-genolls; tec! planxa lateral amb bona línia @planxa-lateral; ses! cap molèstia d'esquena; mat! pes revisat, terra sec i calçat
rel: com planxa-lateral; reg marxa-genolls
cap: tronc; eq
tr: tronc>crol.tronc:3
dosi: prescrita rep/cama des60
com: Dret, un pes a una mà i l'altra lliure. / Puja un genoll a poc a poc sense inclinar-te. / Baixa'l i canvia de cama.
no: Inclinar-se cap al costat contrari o agafar impuls.
si: Les espatlles es queden a la mateixa alçada.
atura: Dolor d'esquena, o si perds l'equilibri.
ang: De cara / De costat
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Útil quan no hi ha passadís per caminar.
# passos-goma | esc for | inf | 1 | maluc
nom: Passos de costat amb goma
tip: Nova
mira: adductors-pilota
perque: Activa els costats del maluc i ensenya a no deixar que els genolls es tanquin, com en una bona empenta.
pat: loc+pos
mov: maluc = abducció i adducció; genoll = lleugerament flexionat
pla: frontal
for: la goma, en la seva direcció, que ajunta les cames
stb: evitar que el genoll se'n vagi endins, al pla frontal
res: goma
par: tensió de la goma, triada per l'entrenador; llargada del pas; alçada on va la goma
imp: el peu empeny el terra avall i de costat
rea: el terra empeny el cos amunt i cap al costat contrari; la goma estira les cames l'una cap a l'altra
dsp: el cos avança de costat, sense pujar ni baixar
mot: gluti mitjà; tensor de la fàscia lata
sin: gluti major
est: quàdriceps; abdominals
fas: obrir = concèntrica; tancar = excèntrica, frenant la goma
pos: dret, genolls flexionats
sup: dos peus, alternant
obj: act>tec fg
req: tec! esquat ben fet @esquat; ses cap molèstia de genoll ni de maluc; mat! goma revisada i terra sec
rel: com esquat; com maluc-goma
cap: fcam
dosi: 1-2 x 6-8 rep/sentit
nota: La goma, per sobre dels genolls per començar. Als peus costa més i es controla pitjor.
com: Goma per sobre dels genolls i cames flexionades. / Fes un pas de costat sense que els genolls es tanquin. / Acosta l'altre peu a poc a poc i continua.
no: Ajuntar els peus de cop o balancejar el tronc.
si: La goma sempre queda tensa.
atura: Dolor de genoll o de maluc.
ang: De cara / De costat
acc: autoritza
petits: no
dec: PROPOSTA. Bona opció d'activació abans de sortides, amb poc volum. L'efecte sobre la sortida no s'ha comprovat.
# maluc-goma | for esc | inf | 1 | maluc
nom: Maluc amb goma, dempeus
tip: Nova
mira: balanceig-cames
perque: El maluc mou la cama en tres direccions amb una resistència suau, i la cama de terra aguanta.
pat: uni+add
mov: maluc = abducció, adducció o extensió, segons la variant
pla: frontal en obrir i tancar; sagital en anar enrere
for: la goma, en la seva direcció, cap a l'ancoratge
stb: pelvis quieta sobre la cama de terra, al pla frontal
res: goma
par: tensió de la goma, triada per l'entrenador; recorregut; suport de la mà
imp: la cama lliure estira la goma; el peu de terra empeny avall
rea: la goma estira la cama cap a l'ancoratge; el terra empeny el peu amunt
dsp: la cama lliure se separa i torna; el tronc no es mou
mot: gluti mitjà en obrir; adductors en tancar; gluti major en anar enrere
sin: tensor de la fàscia lata; isquiotibials
est: gluti mitjà de la cama de terra; abdominals; soli
fas: allunyar = concèntrica; tornar = excèntrica
pos: dret, una mà en un suport
sup: un peu; una mà
obj: tec>act fg
req: ses! cap molèstia de maluc ni d'engonal; mat! goma, ancoratge baix i suport comprovats
rel: com balanceig-cames; com passos-goma; com adductors-pilota
var: obrir* = Obrir la cama de costat [1-2 x 6-8 rep/cama des30-60]; tancar = Tancar la cama cap al mig; enrere = Portar la cama enrere
vac: obrir = entrenador 1; tancar = entrenador 2; enrere = entrenador 1
vcom: tancar = De costat a l'ancoratge, goma al turmell de prop. / Porta la cama cap al mig, sense girar el maluc. / Torna a poc a poc.; enrere = De cara a l'ancoratge, goma al turmell. / Porta la cama enrere sense arquejar l'esquena. / Torna a poc a poc.
cap: add; eq
tr: add>brasa.puntada:3
dosi: 1-2 x 6-8 rep/cama des30-60
nota: Tancar la cama va amb goma molt suau, sobretot en bracistes que ja hi noten càrrega.
com: De costat a l'ancoratge, goma al turmell de fora i mà al suport. / Obre la cama sense inclinar el tronc. / Torna a poc a poc.
no: Balancejar el cos per arribar més lluny.
si: La pelvis no es mou.
atura: Dolor de maluc, d'engonal o de genoll.
ang: De cara / De costat
acc: entrenador
petits: no
dec: PROPOSTA. Reuneix abducció, adducció i extensió. Cada variant té el seu permís.
# turmell-goma | mob for | inf | 1 | turmell
nom: Turmell amb goma
tip: Nova
mira: punta-flex
perque: El peu es mou en tot el seu recorregut amb una resistència suau. Interessa per a la batuda i per a la puntada de braça.
pat: tal+mob
mov: turmell = flexió plantar i dorsal
pla: sagital
for: la goma, en la seva direcció, cap a la mà o cap a l'ancoratge
stb: cama quieta, sense girar des del maluc
res: goma
par: tensió de la goma, triada per l'entrenador; direcció; durada de la tornada
imp: el peu empeny o estira la goma
rea: la goma estira el peu en sentit contrari
dsp: el peu va i torna; la cama no es mou
mot: bessons i soli en estirar la punta; tibial anterior en recollir-la
est: quàdriceps
fas: allunyar = concèntrica; tornar = excèntrica
pos: assegut a terra, cama llarga
sup: pelvis; cames
obj: mob>tec act
req: ses! cap molèstia de turmell; mat! goma revisada i ben posada al peu
rel: com punta-flex; com puntes-peu
var: punta* = Estirar la punta contra la goma [1-2 x 6-8 rep/peu]; recollir = Recollir la punta contra la goma, ancorada davant
vac: punta = autoritza 1; recollir = autoritza 1
vcom: recollir = Assegut, goma ancorada davant i passada per l'empenya. / Porta la punta cap a tu. / Torna a poc a poc.
cap: mobtu
tr: mobtu>crol.batuda:3; mobtu>brasa.puntada:3
dosi: 1-2 x 6-8 rep/peu
nota: La goma no estira el peu més enllà d'on arriba sol. No és un estirament forçat.
com: Assegut, cama llarga i goma a la planta del peu. / Estira la punta a poc a poc. / Torna frenant la goma.
no: Deixar que la goma tiri del peu de cop.
si: Només es mou el turmell.
atura: Dolor de turmell o rampa.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: PROPOSTA. Una de les poques d'aquesta tanda que es podria fer sense l'entrenador, un cop ensenyada.
# planxa-balanceig | for | core | 3 | planxes
nom: Planxa amb balanceig
tip: Nova
mira: planxa-frontal
perque: Moure el cos endavant i enrere en planxa allunya el suport, que és el mateix repte que la roda, sense roda.
pat: ant
mov: espatlla = flexió i extensió petites; turmell = flexió dorsal i plantar; columna i pelvis = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que la lumbar s'arquegi quan el cos va enrere, al pla sagital
res: pes del cos
par: quant es mou el cos; ritme; durada
imp: avantbraços i peus empenyen el terra avall
rea: el terra empeny avantbraços i peus amunt
dsp: tot el cos avança i recula uns centímetres, en bloc
mot: flexors i extensors de l'espatlla; flexors plantars
sin: serrat anterior
est: recte i transvers de l'abdomen; oblics; gluti major
fas: tronc = predomini isomètric; espatlles = concèntrica i excèntrica petites
pos: planxa sobre els avantbraços
sup: avantbraços; puntes dels peus
obj: tec>fg
req: tec! planxa frontal estable, repetible i respirant @planxa-frontal; tec! escarabat amb la lumbar quieta @dead-bug; ses! cap molèstia d'esquena ni d'espatlla; mat! terra que no rellisqui
rel: reg planxa-frontal; pro roda-abdominal
cap: tronc
tr: tronc>viratge.fletxa:3
dosi: 1-2 x 4-6 rep/total des60
nota: Es mou poc. Si la lumbar canvia, el recorregut era massa llarg.
com: Planxa sobre els avantbraços, cos llarg. / Porta tot el cos enrere uns centímetres. / Torna sense que el maluc pugi ni baixi.
no: Moure només el maluc o deixar caure la panxa.
si: Espatlles, maluc i talons es mouen alhora.
atura: Dolor d'esquena o d'espatlla, o quan la lumbar s'arqueja.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: PROPOSTA. És el tercer pas dels cinc cap a la roda.
# roda-abdominal | for | core | 3 | planxes
nom: Roda abdominal de genolls
tip: Nova
mira: planxa-frontal
perque: El tronc evita arquejar-se mentre els braços s'allunyen, a prop de la fletxa. És un exercici avançat.
pat: ant
mov: espatlla = flexió i extensió; maluc = extensió i flexió; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que la lumbar s'arquegi, al pla sagital
res: roda abdominal; pes del cos
par: recorregut, individual; posició de la paret; durada de l'anada
imp: les mans premen la roda avall i l'empenyen endavant; els genolls premen el terra
rea: el terra empeny la roda i els genolls amunt
dsp: la roda s'allunya rodant i torna; el cos s'estira en bloc
mot: dorsal ample, en tornar; recte de l'abdomen
sin: tríceps; rodó major; pectoral major
est: transvers de l'abdomen i oblics; gluti major; serrat anterior
fas: allunyar = excèntrica; tornar = concèntrica; lumbar = sense recorregut
pos: de genolls, mans a la roda
sup: genolls; roda
obj: tec>fg
req: tec! planxa frontal estable, repetible i respirant @planxa-frontal; tec! escarabat amb la lumbar quieta @dead-bug; tec! planxa amb balanceig sense que la lumbar es mogui @planxa-balanceig; ses! cap molèstia d'esquena ni d'espatlla; mat! roda revisada, coixí per als genolls i terra sec i pla
rel: reg planxa-balanceig; com fletxa-terra
var: paret* = Amb una paret davant que limita el recorregut; lliure = Sense paret, amb el recorregut que marca l'entrenador
vac: paret = prescriu 3; lliure = prescriu 3
vcom: lliure = De genolls, roda sota les espatlles i pelvis recollida. / Allunya-la només fins a la marca de l'entrenador. / Torna amb els braços llargs, sense arquejar l'esquena.
cap: tronc
tr: tronc>viratge.fletxa:3
dosi: prescrita rep/total des90
nota: Dominar la planxa no vol dir estar a punt per a la roda. Hi passa qui l'entrenador decideix, després de veure'l fer els passos anteriors.
com: De genolls davant d'una paret, roda sota les espatlles. / Allunya-la a poc a poc fins que toqui la paret. / Torna amb els braços llargs, sense arquejar l'esquena.
no: Deixar caure la panxa o arribar tan lluny que no puguis tornar.
si: L'esquena és igual a l'anada i a la tornada.
atura: Dolor o pressió a la lumbar, dolor d'espatlla, o quan l'esquena s'arqueja.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Sempre prescrita i amb l'entrenador al costat. L'estudi llegit és en adults d'entre vint i quaranta anys: cap dada en menors.
# corro-cames | est | inf | 1 | corro
nom: Corró de cames
tip: Nova
mira: bessons
perque: Automassatge suau. Pot donar sensació d'alleujament i una mica més de moviment durant una estona.
pat: aut
mov: tot el cos = desplaçament lent sobre el corró; genoll i maluc = sense recorregut buscat
pla: sagital
for: gravetat, vertical cap avall; el corró prem la zona recolzada
stb: braços i cama lliure descarreguen el pes
res: corró
par: pressió, que decideix el nedador; velocitat; zona
imp: mans i peu lliure empenyen el terra avall per treure pes del corró
rea: el corró prem el múscul; el terra empeny mans i peus amunt
dsp: la cama passa lentament sobre el corró, que roda
mot: musculatura dels braços, que regula la pressió
est: abdominals; musculatura de les espatlles
fas: passar = sense contracció buscada al múscul recolzat
pos: assegut o de bocaterrosa, segons la zona
sup: mans; corró; peu lliure
obj: auto>
req: ses! cap lesió, blau, ferida ni dolor recent a la zona; mat! corró sencer i espai lliure
rel: com bessons; com quadriceps
var: bessons* = Bessons [1-2 x 20-30 s/cama]; quadriceps = Davant de la cuixa; isquios = Darrere de la cuixa; glutis = Glutis; adductors = Cara interna de la cuixa
vac: bessons = autoritza 1; quadriceps = autoritza 1; isquios = autoritza 1; glutis = autoritza 1; adductors = entrenador 2
vcom: quadriceps = De bocaterrosa, corró sota la cuixa i avantbraços a terra. / Avança i recula a poc a poc, sense arribar al genoll. / Si molesta, treu-hi pes amb l'altra cama.; isquios = Assegut, corró sota la cuixa i mans darrere. / Avança i recula a poc a poc, sense arribar al genoll. / Si molesta, recolza-hi menys pes.; glutis = Assegut sobre el corró, una mica de costat. / Mou-te a poc a poc sobre la part tova. / No premis l'os de seure ni la lumbar.; adductors = De bocaterrosa, cuixa oberta i corró a la part interna. / Mou-te a poc a poc, lluny de l'engonal i del genoll. / Prem molt poc.
cap: cap
dosi: 1-2 x 20-30 s/cama
nota: No garanteix recuperar millor, no evita lesions i no desfà contractures. No va sobre el genoll, el turmell, ossos que sobresurten, el coll ni la lumbar.
com: Assegut, corró sota el bessó i mans darrere. / Avança i recula a poc a poc, sense arribar al taló ni al genoll. / Si molesta, recolza-hi menys pes.
no: Prémer fins que faci mal o quedar-se quiet sobre un punt dolorós.
si: Pots respirar tranquil i la cara no fa ganyotes.
atura: Dolor, formigueig, o si queda un blau.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: PROPOSTA. Opcional. En adults, l'efecte agut és petit i no supera altres maneres d'escalfar. En adolescents, un estudi amb onze atletes no va trobar canvi significatiu del corró sol, i cap efecte no va durar deu minuts.
# corro-esquena | est | sup | 1 | corro
nom: Corró de dorsal i esquena alta
tip: Nova
mira: dorsal-genolls
perque: Automassatge suau de zones que el nedador fa servir molt.
pat: aut
mov: tot el cos = desplaçament lent sobre el corró; columna = sense recorregut buscat
pla: sagital
for: gravetat, vertical cap avall; el corró prem la zona recolzada
stb: cames i mans descarreguen el pes
res: corró
par: pressió, que decideix el nedador; velocitat; zona
imp: els peus empenyen el terra avall per treure pes del corró
rea: el corró prem la musculatura; el terra empeny els peus amunt
dsp: el cos passa lentament sobre el corró, que roda
mot: musculatura de les cames, que regula la pressió
est: abdominals; flexors del coll, si el cap no es recolza
fas: passar = sense contracció buscada a la zona recolzada
pos: panxa amunt o de costat
sup: corró; peus; mà
obj: auto>
req: ses! cap lesió ni dolor recent d'esquena, de costelles ni d'espatlla; mat! corró sencer i espai lliure
rel: com dorsal-genolls; com extensio-corro
var: dorsal* = Dorsal ample, de costat, per sota de l'aixella [1-2 x 20-30 s/costat]; alta = Esquena alta, entre els omòplats
vac: dorsal = entrenador 1; alta = autoritza 1
vcom: alta = Panxa amunt, corró entre els omòplats i mans al cap. / Passa a poc a poc per l'esquena alta. / Para abans d'arribar a la lumbar i al coll.
cap: cap
dosi: 1-2 x 20-30 s/costat
nota: No garanteix recuperar millor, no evita lesions i no desfà contractures. El corró no va mai al coll ni a la lumbar.
com: De costat, corró sota la part de darrere de l'aixella. / Mou-te a poc a poc, uns centímetres. / Si molesta, recolza-hi menys pes.
no: Prémer dins de l'aixella o sobre les costelles amb força.
si: Pots respirar tranquil.
atura: Dolor, formigueig al braç o falta d'aire.
ang: De costat / En diagonal
acc: entrenador
petits: no
dec: PROPOSTA. Opcional. El dorsal comença amb l'entrenador, perquè és fàcil prémer on no toca.
# extensio-corro | mob | core | 2 | extensio-toracica
nom: Extensió d'esquena alta sobre el corró
tip: Variant
mira: extensio-cadira
perque: Això sí que és mobilitat: el corró fa de punt fix i l'esquena alta s'estén a sobre, activament.
pat: mob
mov: columna toràcica = extensió i flexió
pla: sagital
for: gravetat, vertical cap avall, sobre el cap i el tronc
stb: evitar que l'extensió es faci a la lumbar, al pla sagital
res: pes del cos
par: posició del corró; recorregut; suport del cap
imp: les mans aguanten el cap; els peus premen el terra avall
rea: el corró aguanta l'esquena alta; el terra empeny els peus i la pelvis amunt
dsp: el pit s'obre cap enrere i torna; el corró no roda
mot: abdominals, que frenen i fan tornar
sin: extensors de la columna
est: flexors del coll; gluti major
fas: anar enrere = excèntrica dels abdominals; tornar = concèntrica
pos: panxa amunt, corró travesser sota els omòplats
sup: esquena alta; pelvis; peus
obj: mob>act
req: tec! extensió d'esquena alta a la cadira o a la paret @extensio-paret; ses! cap molèstia d'esquena ni de coll; mat! corró sencer i que no rellisqui
rel: alt extensio-cadira; com corro-esquena
cap: mobt
tr: mobt>sortida.fletxa:3
dosi: 1-2 x 5-6 rep/total
nota: El maluc es queda a terra. Si puja, s'arqueja la lumbar i es perd l'exercici.
com: Corró sota els omòplats, mans al cap i maluc a terra. / Obre el pit enrere a poc a poc, sense forçar. / Torna tancant les costelles.
no: Penjar el cap o arquejar la lumbar.
si: El moviment es nota a l'esquena alta.
atura: Dolor d'esquena, mareig o formigueig.
ang: De costat / En diagonal
acc: autoritza
petits: no
dec: PROPOSTA. Es presenta a part de l'automassatge: aquí el corró és un suport i qui es mou és el nedador.`);
// El que l'entrenador va posar a la llista i no té fitxa pròpia, amb el motiu. ja: on és.
const FORA=[
 {t:'Rem amb una mà',ja:'rem-una-ma',m:'Ja és a la tanda C, amb goma i amb pes.'},
 {t:'Rem horitzontal i obertures frontals amb goma',ja:'rem-goma, obrir-goma',m:'Ja són al catàleg.'},
 {t:'Rotació externa amb goma, i a diferents alçades',ja:'rotacio-externa, rotacio-alcades',m:'Al catàleg i a la tanda C.'},
 {t:'Pallof press',ja:'antirotacio',m:'És l\'antirotació amb goma del catàleg.'},
 {t:'Tracció vertical amb goma',ja:'traccio-vertical',m:'Ja és a la tanda C.'},
 {t:'Pes mort romanès i frontissa amb goma',ja:'frontissa-carrega',m:'Ja és a la tanda C, amb pes i amb goma.'},
 {t:'Suitcase carry',ja:'transport-un-costat',m:'Ja és a la tanda C.'},
 {t:'Planxa passant una manuella',ja:'planxa-pes',m:'Ja és a la tanda B.'},
 {t:'Press unilateral, com a exercici de core',ja:'press-terra',m:'És la variant «una» del press a terra: surt als dos filtres.'},
 {t:'Agafada neutra',ja:'press-terra',m:'És una manera d\'agafar el pes, no un exercici. Es tria com a paràmetre.'},
 {t:'Obertures inverses amb manuelles',ja:'obrir-goma, t-i-w',m:'Amb el braç estirat, el pes més lleuger del club és massa per a la majoria i no es pot afinar. La goma i la T fan la mateixa feina amb menys risc de compensar.'},
 {t:'Llançar la pilota contra el terra',ja:'llancament-baix',m:'No consta si les pilotes estan fetes per picar o rebotar. Es pot reconsiderar quan es miri el model.'},
 {t:'Llançar o rebre la pilota amb un company',ja:'llancament-pit',m:'Rebre una massa ràpida afegeix risc a mans i cara, i no cal per a l\'objectiu.'},
 {t:'Imitar la braçada amb goma',ja:'rem-goma, traccio-vertical',m:'Ho demana l\'entrenador: no s\'hi posa de manera automàtica. La força general va per una banda i la tècnica s\'entrena a l\'aigua.'}];
module.exports={...T,FORA};
