// Tanda A: fitxes candidates, amb les correccions de Nereu del 30/12/2026. Cap pantalla les carrega: no són al catàleg, no tenen animació i cap dosi no està signada.
// El dictamen accepta 17 de les 18 propostes i n'ajorna una. Dues es parteixen (jumping jacks i canells): per això hi ha 19 candidates i 1 ajornada.
// Mateix format que exercicis-bio.js, amb els textos: nom · tip tipus · mira la fitxa que s'hi assembla · perque · com (tres passos) · no · si · atura · ang angles · acc accés (sol, autoritza, prescriu, entrenador) · petits · nota què compta com a repetició · dec què ha canviat.
const B=require('../exercicis-bio.js'),CRU={},BIO=B.llegeix(`# cercles-alterns | esc nat | sup | 1 | cercles-bracos
nom: Rotacions alternes de braços
tip: Variant
mira: cercles-bracos
perque: La fitxa actual mou els dos braços alhora. Alternar demana coordinar i controlar el gir del tronc.
pat: mob+aro
mov: espatlla = circumducció, un braç i després l'altre; escàpula = rotació superior i inferior; columna = posició estable
pla: multiplanar
rpla: el pes del braç, que canvia durant el cercle
res: pes del segment
mot: deltoide; pectoral major i dorsal ample; serrat anterior i trapezi
est: abdominals; manegot dels rotadors
fas: tot el cercle = alterna motors i tipus de contracció, a baixa intensitat
pos: dret
sup: dos peus
obj: act>mob
req: tec cercles de braços amb els dos alhora, sense compensar @cercles-bracos
rel: var cercles-bracos; com elevacio-bracos
cap: mobe; coor
tr: mobe>crol.recobrament:3; mobe>esquena.recobrament:3
dosi: 1 x 8 rep/sentit
nota: Una repetició és un cicle complet: un cercle de cada braç. Són 8 cicles endavant i 8 enrere.
com: Dret, costelles quietes. / Un braç puja mentre l'altre baixa. / Cercles suaus, sense accelerar.
no: Arquejar l'esquena quan el braç passa per dalt.
si: El tronc quasi no es mou.
atura: Dolor o pessic a l'espatlla.
ang: De cara / De costat
acc: sol
petits: sí
dec: Definides les repeticions: cicles complets, no per braç.
# creuaments | esc | sup | 1 | cercles-bracos
nom: Creuaments de braços
tip: Nova
mira: brac-creuat
perque: El braç creuat és un estirament estàtic i només prescrit. Això és dinàmic i d'activació.
pat: mob+esc
mov: espatlla = adducció i abducció horitzontal; escàpula = protracció i retracció
pla: transversal
rpla: vertical, pel pes dels braços
res: pes del segment
mot: pectoral major i deltoide anterior en creuar; deltoide posterior, romboides i trapezi mitjà en obrir
est: deltoide, que aguanta el pes dels braços; abdominals
fas: creuar = concèntrica del pectoral, baixa intensitat; obrir = concèntrica del deltoide posterior i els retractors; canvi de sentit = frenada curta. No es precisa més
pos: dret
sup: dos peus
obj: act>mob
rel: com cercles-bracos
cap: mobe
tr: mobe>papallona.recobrament:3
dosi: 1 x 8-10 rep/total
nota: Una repetició és creuar i tornar a obrir.
com: Braços a l'alçada del pit, espatlles còmodes. / Creua'ls davant, alternant quin va a dalt. / Obre sense llançar-los enrere.
no: Obrir amb un cop i buscar el màxim.
si: Moviment fluid i espatlles relaxades.
atura: Dolor davant de l'espatlla.
ang: De cara / Des de dalt en diagonal
acc: sol
petits: sí
dec: Tret «espatlles avall»: ara diu espatlles còmodes i relaxades.
# cactus-actiu | mob esc | sup | 2 | rotadors-externs
nom: Rotació activa en cactus
tip: Variant
mira: rotacio-activa
perque: La fitxa actual es fa amb el colze al costat. Aquí el braç és separat i exigeix més control escapular.
pat: rot+esc
mov: espatlla = rotació externa i interna amb el braç separat; escàpula = inclinació posterior
pla: sagital, al voltant de l'eix del braç
rpla: vertical, pel pes de l'avantbraç
res: pes del segment, sense resistència externa
mot: infraespinós; rodó menor
est: deltoide, que aguanta el braç; trapezi mitjà i inferior
fas: pujar els avantbraços = concèntrica dels rotadors externs, baixa exigència; baixar = excèntrica controlada dels mateixos
pos: dret
sup: dos peus
obj: mob>tec act
req: tec! rotació activa amb el colze al costat, controlada @rotacio-activa; ses! cap molèstia d'espatlla
rel: pro rotacio-activa; com w-dret
cap: mobe; cmot
tr: cmot>crol.recobrament:3; cmot>papallona.recobrament:3
dosi: 1 x 6-8 rep/total
nota: Els dos braços alhora.
com: Colzes una mica per sota de les espatlles, o on et sigui còmode. / Puja els avantbraços fins on arribin sols. / Baixa lent, sense moure el colze.
no: Empènyer enrere o arquejar l'esquena per arribar més lluny.
si: El recorregut és el teu, igual cada vegada.
atura: Dolor, inestabilitat o formigueig.
ang: De cara / De costat
acc: autoritza
petits: no
dec: Autorització individual, posició del colze còmoda i cap rotació externa forçada.
# rotacio-dempeus | esc mob | tot | 1 | rotacio-toracica
nom: Rotació de tronc dempeus
tip: Nova
mira: gambada-rotacio
perque: La gambada amb rotació demana equilibri i cames. Aquesta es fa a peu dret.
pat: mob+din
mov: columna toràcica = rotació; maluc = rotació, amb el peu del darrere que acompanya; pelvis = gira una mica, controlada
pla: transversal
rpla: poca exigència: la inèrcia dels braços i del tronc
res: pes del segment
mot: oblics; rotadors del tronc
est: extensors de la columna; gluti major i mitjà
fas: girar = concèntrica; frenar = excèntrica curta; tornar = concèntrica cap a l'altre costat
pos: dret
sup: dos peus; el del darrere pivota sobre la punta
obj: act>mob
rel: var gambada-rotacio; com llibre-obert
cap: mobt
tr: mobt>crol.rotacio:3; mobt>esquena.rotacio:3
dosi: 1 x 6-8 rep/costat
com: Peus amples com el maluc, braços creuats al pit. / Gira el pit i deixa que el peu del darrere pivoti. / Torna al mig i canvia de costat.
no: Llançar els braços i girar amb els peus clavats.
si: Gira el pit, i la pelvis només acompanya.
atura: Dolor d'esquena o de genoll.
ang: De cara / Des de dalt en diagonal
acc: sol
petits: sí
dec: El peu pivota de manera natural i la pelvis va controlada.
# jumping-jacks | esc for | tot | 2 | jacks
nom: Jumping jacks
tip: Nova
mira: marxa-genolls
perque: Afegeix coordinació de braços i cames i contactes suaus. La marxa no té impacte.
pat: loc+sal
mov: maluc = abducció i adducció; espatlla = abducció i adducció; turmell = flexió plantar i dorsal; genoll = flexió curta en rebre
pla: frontal
rpla: vertical, pel pes del cos en rebre
res: pes del cos
mot: bessons i soli; abductors i adductors del maluc; deltoide
sin: quàdriceps
est: abdominals; gluti mitjà
fas: impuls = concèntrica dels bessons i el soli; recepció = excèntrica curta de turmell i genoll. Es repeteix dos cops per cicle
pos: dret
sup: dos peus, amb fase aèria curta
obj: act>
req: tec! aterratge estable, silenciós i amb els genolls alineats @aterratge; mat! terra sec, llis, que no rellisca i amb espai; mat! calçat esportiu; ses! sense dolor de genoll, turmell ni taló
rel: pro jacks-sense-salt; com aterratge
cap: coor
tr: coor>sortida.impuls:3
dosi: 1-2 x 5-6 rep/total des30-60
nota: Una repetició és un cicle: obrir i tancar. Cada cicle té 2 recepcions, o sigui 10-12 recepcions per sèrie.
com: Salt baix, obre cames i braços. / Aterra tou, genolls seguint els peus. / Torna al mig al mateix ritme.
no: Aterrar sorollós o amb els genolls endins.
si: Quasi no se sent el contacte.
atura: Dolor al genoll, al turmell o al taló.
ang: De cara / De costat
acc: entrenador
petits: no
dec: L'aterratge ha de ser comprovat, amb supervisió i en un lloc adequat. Es compta en cicles i es diuen a part les recepcions. La quantitat equival a la d'abans, 10-12 contactes. Proposo treure'l dels petits fins que l'aterratge estigui comprovat.
# jacks-sense-salt | esc | tot | 1 | jacks
nom: Jacks sense salt
tip: Variant
mira: marxa-genolls
perque: La mateixa coordinació de braços i cames sense impacte. Sempre hi ha un peu a terra.
pat: loc
mov: maluc = abducció i adducció; espatlla = abducció i adducció; turmell = es manté pla
pla: frontal
rpla: vertical, pel pes dels braços
res: pes del segment
mot: gluti mitjà i menor en obrir; adductors en tancar; deltoide
est: abdominals; gluti mitjà de la cama de suport
fas: obrir = concèntrica; tancar = concèntrica dels adductors. La contracció dels braços en baixar depèn de la velocitat
pos: dret
sup: un peu o dos, sempre en contacte
obj: act>
req: mat! terra sec i que no rellisca
rel: reg jumping-jacks; com marxa-genolls
cap: coor
dosi: 1-2 x 4-5 rep/costat des30-60
nota: Una repetició és obrir amb una passa i tancar. No hi ha cap recepció de salt.
com: Dret, braços avall. / Obre una cama de costat i puja els braços. / Torna al mig i canvia de cama.
no: Deixar caure el tronc cap al costat de la passa.
si: El cap no puja ni baixa.
atura: Dolor de genoll, de maluc o d'espatlla.
ang: De cara / De costat
acc: sol
petits: sí
dec: Fitxa nova que demana el dictamen. Potencialment autònoma, sense salt.
# desplacament-lateral | esc for | inf | 1 | desplacaments
nom: Desplaçament lateral
tip: Nova
mira: os
perque: Al catàleg no hi ha cap desplaçament en pla frontal.
pat: loc+uni
mov: maluc = abducció i adducció; genoll = flexió mantinguda; turmell = flexió plantar i dorsal curta
pla: frontal
rpla: vertical, pel pes del cos
res: pes del cos
mot: gluti mitjà i menor; quàdriceps; adductors en ajuntar la cama
sin: gluti major
est: abdominals; peroneals i tibials
fas: empènyer = concèntrica dels abductors de la cama que empeny; rebre = frenada curta de la cama que rep
pos: dret, genolls una mica doblegats
sup: un peu o dos, alternant
obj: act>tec
req: mat! terra sec, que no rellisca, lluny de la piscina i amb espai lliure per a la distància
rel: com os
cap: eq; coor
dosi: 1-2 x 5-8 m/costat des30-60
com: Genolls una mica flexionats. / Empeny de costat, peus sense creuar-se. / Mantén el maluc a la mateixa alçada.
no: Ajuntar els genolls o rebotar.
si: El cap va recte, sense pujar ni baixar.
atura: Dolor al genoll o a l'engonal.
ang: De cara / De costat
acc: sol
petits: sí
dec: L'espai sec i suficient és un requisit obligatori. Sense cap transferència específica a la natació.
# rotacio-alcades | for | sup | 3 | rotadors-externs
nom: Rotació externa a diferents alçades
tip: Ajornada
mira: rotacio-externa
perque: Mateix gest amb goma, amb el colze a alçades diferents.
pat: rot+esc
mov: espatlla = rotació externa amb el braç a diferents graus d'abducció
pla: transversal amb el colze baix; sagital amb el colze enlaire
rpla: la direcció de la goma, segons l'ancoratge
res: goma
mot: infraespinós; rodó menor
est: trapezi mitjà i inferior; serrat anterior; deltoide
fas: obrir = concèntrica; tornar = excèntrica
pos: dret
sup: dos peus
obj: tec>fg
req: tec! rotació externa amb goma i colze al costat @rotacio-externa; tec! cactus actiu controlat, sense goma @cactus-actiu; ses! cap molèstia d'espatlla; mat! goma i ancoratge comprovats
rel: pro rotacio-externa
cap: frot
dosi: prescrita rep/braç
com: Goma suau i ben ancorada. / Colze quiet a l'alçada que t'han dit. / Obre fins on controlis i torna lent.
no: Pujar el colze o l'espatlla per acabar el gest.
si: Només gira el braç.
atura: Dolor, inestabilitat o formigueig.
ang: De cara / De costat
acc: prescriu; entrenador
petits: no
dec: AJORNADA per Nereu a la tanda avançada de resistència. No s'anima ni es proposa cap dosi. La relació amb la tracció s'ha tret.
# elevacio-bracos | esc mob nat | sup | 1 | elevacio-bracos
nom: Elevació de braços
tip: Variant
mira: lliscament-paret
perque: La paret guia el moviment. Sense paret, el nedador ha de controlar les costelles i l'omòplat.
pat: mob+esc
mov: espatlla = elevació en el pla escapular; escàpula = rotació superior i inclinació posterior; columna = posició estable
pla: escapular, entre el sagital i el frontal
rpla: vertical, pel pes dels braços
res: pes del segment
mot: deltoide; supraespinós; serrat anterior i trapezi
est: manegot dels rotadors; abdominals
fas: pujar = concèntrica; baixar en tres segons = excèntrica
pos: dret
sup: dos peus
obj: mob>act
req: tec lliscament de braços a la paret @lliscament-paret
rel: var lliscament-paret; com fletxa-paret
cap: mobe; esc
tr: mobe>crol.recobrament:3; mobe>sortida.fletxa:2
dosi: 1-2 x 6-8 rep/total exc3
nota: Els dos braços alhora.
com: Dret, polzes cap amunt. / Puja els braços en V fins on arribin sols. / Baixa en tres segons.
no: Obrir les costelles per pujar més.
si: Costelles quietes fins a dalt.
atura: Dolor o pessic en pujar.
ang: De costat / De cara
acc: sol
petits: sí
dec: El recorregut és l'actiu de cadascú. No hi ha una alçada per arribar-hi.
# protraccio-retraccio | esc | sup | 1 | flexio-escapular
nom: Protracció i retracció dempeus
tip: Variant pedagògica
mira: flexio-escapular
perque: El mateix moviment de l'omòplat, sense suport ni càrrega. Serveix per entendre'l abans de fer-lo a terra.
pat: esc
mov: escàpula = protracció i retracció; colze = extensió mantinguda
pla: transversal
rpla: vertical, pel pes dels braços: no resisteix el moviment de l'omòplat
res: pes del segment
mot: serrat anterior endavant; romboides i trapezi mitjà enrere
est: deltoide, que aguanta els braços; abdominals
fas: endavant = concèntrica del serrat, baixa exigència; enrere = concèntrica dels retractors, baixa exigència
pos: dret
sup: dos peus
obj: tec>act
rel: reg flexio-escapular; com creuaments
cap: esc
tr: esc>crol.recobrament:3
dosi: 1-2 x 8-10 rep/total des30-60
com: Braços estesos davant del pit. / Porta les espatlles endavant sense doblegar els colzes. / Torna enrere sense encongir les espatlles.
no: Moure el cap o la zona lumbar.
si: Els braços no es dobleguen.
atura: Dolor a l'espatlla.
ang: Des de darrere / De costat
acc: sol
petits: sí
dec: Té identificador propi, com demana el dictamen. És d'aprenentatge, no de força.
# fletxa-activa | nat esc for | tot | 2 | fletxa
nom: Fletxa activa dempeus
tip: Variant
mira: fletxa-paret
perque: La paret dona una referència al darrere. Aquí l'alineació la controla el nedador.
pat: pos+fta+esc
mov: espatlla = flexió còmoda i, després, posició mantinguda; escàpula = rotació superior; columna = posició estable
pla: sagital
rpla: vertical, poca exigència
res: pes del segment
mot: deltoide, serrat anterior i trapezi, que pugen els braços
est: abdominals; gluti major; quàdriceps
fas: pujar els braços = concèntrica; aguantar = predomini isomètric
pos: dret, sense paret
sup: dos peus, amb els talons a terra
obj: iso>tec
req: tec! fletxa a la paret sense compensar amb la lumbar @fletxa-paret; ses! cap molèstia d'espatlla
rel: pro fletxa-paret; com fletxa-terra
cap: post; mobe
tr: mobe>sortida.fletxa:2; mobe>viratge.fletxa:2; post>subaquatic.posicio:3
dosi: 1-2 x 8-10 s/total des30-60
com: Peus a terra, talons avall. / Puja els braços fins on arribis sense arquejar. / Creix cap amunt i respira.
no: Arquejar la zona lumbar per ajuntar els braços.
si: Esquena llarga i respiració normal.
atura: Pessic a l'espatlla o dolor d'esquena.
ang: De costat / De cara
acc: autoritza
petits: no
dec: Autorització individual, talons a terra per defecte i sense obligació d'ajuntar les mans. Als petits, la de la paret.
# rotacio-toracica-grapes | mob esc | core | 2 | rotacio-toracica
nom: Rotació toràcica a quatre grapes
tip: Variant
mira: llibre-obert
perque: Mateix objectiu que el llibre obert, amb més feina de l'espatlla de suport.
pat: mob+asi+esc
mov: columna toràcica = rotació i lleugera extensió; escàpula de suport = posició estable; maluc = posició estable
pla: transversal
rpla: vertical, pel pes del tronc i del braç
res: pes del segment
mot: rotadors del tronc; oblics
sin: extensors de la columna
est: serrat anterior i manegot del braç de suport; gluti mitjà
fas: obrir = concèntrica; tancar = excèntrica, controlant la baixada
pos: quatre grapes, una mà darrere del cap
sup: una mà; genolls
obj: mob>act
req: tec llibre obert @llibre-obert; ses! canell i espatlla de suport que aguanten sense molèstia
rel: var llibre-obert; com canells-grapes
cap: mobt
tr: mobt>crol.rotacio:3; mobt>esquena.rotacio:3
dosi: 1-2 x 5-6 rep/costat
com: Quatre grapes, una mà darrere del cap. / Porta el colze cap al sostre. / Torna lent, maluc quiet.
no: Balancejar el maluc cap a un costat.
si: Gira el pit i els genolls no es mouen.
atura: Dolor d'esquena, d'espatlla o de canell.
ang: Des de davant en diagonal / De costat
acc: sol
petits: sí
dec: Abans de començar es comprova que canell i espatlla de suport ho toleren.
# rotacio-asseguda | mob | core | 1 | rotacio-toracica
nom: Rotació de tronc assegut
tip: Alternativa accessible
mira: llibre-obert
perque: Per treballar la rotació toràcica quan no es pot estar a terra. Assegut, la pelvis es mou menys.
pat: mob
mov: columna toràcica = rotació; pelvis = posició estable
pla: transversal
rpla: cap resistència important al gir
res: pes del segment
mot: oblics; rotadors del tronc
est: extensors de la columna
fas: girar = concèntrica; tornar = concèntrica de l'altre costat o relaxació controlada, segons la velocitat
pos: assegut en una cadira ferma
sup: pelvis; dos peus
obj: mob>
req: mat! cadira ferma que no llisca
rel: alt llibre-obert; alt rotacio-dempeus
cap: mobt
tr: mobt>crol.rotacio:3; mobt>esquena.rotacio:3
dosi: 1 x 5-6 rep/costat
com: Assegut alt, peus a terra. / Mans creuades al pit, gira a poc a poc. / Respira al final i torna.
no: Estirar amb les mans del respatller per arribar més lluny.
si: El maluc no es mou de la cadira.
atura: Dolor d'esquena.
ang: De cara / Des de dalt en diagonal
acc: sol
petits: sí
dec: Alternativa accessible de mobilitat toràcica. No és cap variant de l'extensió a la cadira.
# noranta-noranta | mob | inf | 2 | rotacio-maluc
nom: Rotació de maluc 90/90
tip: Nova
mira: eixugaparabrises
perque: L'eixugaparabrises passa d'un costat a l'altre. Aquesta s'atura a cada costat i inclina el tronc.
pat: mob
mov: maluc de davant = flexió, abducció i rotació externa; maluc de darrere = rotació interna; tronc = inclinació curta des del maluc
pla: multiplanar
rpla: vertical, pel pes de les cames i del tronc
res: pes del segment
mot: rotadors interns i externs del maluc, cadascun al seu costat
est: abdominals; extensors de la columna
tei: rotadors externs i gluti de la cama de davant, en inclinar el tronc
fas: canvi de costat = alterna concèntrica i excèntrica de baixa intensitat; pausa = isomètrica suau
pos: assegut a terra
sup: pelvis; cames; mans si cal
obj: mob>
req: tec! eixugaparabrises sense molèstia @eixugaparabrises; ses! comprovació individual, sense dolor de genoll ni d'engonal
rel: pro eixugaparabrises; com rotacio-maluc-activa
cap: mobm
tr: mobm>brasa.puntada:3
dosi: 1-2 x 5-6 rep/costat
com: Assegut, genolls doblegats i còmodes a cada costat. / Creix i inclina una mica el pit cap a la cama de davant. / Torna i canvia de costat.
no: Forçar el genoll avall amb la mà.
si: Es nota al maluc, mai al genoll.
atura: Dolor al genoll o pessic a l'engonal.
ang: Des de davant en diagonal / De costat
acc: autoritza
petits: no
dec: Comprovació individual. El nom és el costum: no s'exigeixen 90 graus exactes ni s'empeny cap genoll.
# rotacio-maluc-activa | mob esc nat | inf | 1 | rotacio-maluc
nom: Rotació activa de maluc, assegut
tip: Nova
mira: cercles-maluc
perque: Els cercles barregen direccions. Aquí es treballa només la rotació, amb la cuixa quieta.
pat: mob
mov: maluc = rotació interna quan el peu va enfora, i rotació externa quan el peu va endins; genoll = flexió mantinguda
pla: multiplanar
rpla: vertical, pel pes de la cama
res: pes del segment
mot: gluti menor, fibres anteriors del mitjà i tensor de la fàscia lata en la rotació interna; rotadors externs profunds en la rotació externa
est: abdominals; quàdriceps i isquiotibials, que mantenen el genoll doblegat
fas: peu enfora = concèntrica dels rotadors interns; peu endins = concèntrica dels rotadors externs; tornar al mig = frenada suau dels que han pujat la cama
pos: assegut en una cadira ferma, genoll doblegat
sup: pelvis; cuixa recolzada; un peu
obj: mob>act
req: mat! cadira ferma que no llisca
rel: com cercles-maluc; com noranta-noranta
cap: mobm
tr: mobm>brasa.puntada:2
dosi: 1-2 x 6-8 rep/cama
nota: Una repetició és anar enfora i endins.
com: Assegut alt, cuixa recolzada. / Porta el peu enfora sense moure la cuixa. / Torna i porta'l endins, lent.
no: Aixecar el maluc de la cadira.
si: El genoll no es desplaça.
atura: Dolor al genoll o a l'engonal.
ang: De cara / En diagonal
acc: sol
petits: sí
dec: Peu enfora és rotació interna del fèmur, i peu endins, externa. Ara es diu a cada fase.
# adductors-grapes | mob esc nat | inf | 1 | adductors
nom: Adductors a quatre grapes
tip: Nova
mira: papallona-assegut
perque: La papallona és un estirament estàtic. Això és mobilitat dinàmica amb el tronc estable.
pat: mob+add
mov: maluc = flexió i extensió amb la cama en abducció; genoll de la cama estirada = extensió còmoda; columna = posició estable
pla: sagital, amb la cama al pla frontal
rpla: vertical, pel pes del cos
res: pes del cos repartit
mot: gluti major; extensors del maluc
sin: adductors, en tornar
est: abdominals; serrat anterior
tei: adductors de la cama estirada, en seure enrere
fas: seure enrere = frenada dels extensors del maluc mentre els adductors s'allarguen; tornar = concèntrica dels extensors del maluc
pos: quatre grapes, una cama al costat
sup: mans; un genoll; un peu
obj: mob>act
rel: com papallona-assegut; com adductors-pilota
cap: mobm
tr: mobm>brasa.puntada:2
dosi: 1-2 x 6-8 rep/cama
com: Quatre grapes, una cama al costat. / Seu enrere fins a notar una tensió moderada. / Torna sense arrodonir l'esquena.
no: Rebotar al final o forçar el genoll estès.
si: Esquena llarga tota l'estona.
atura: Dolor a l'engonal o a la cara interna del genoll.
ang: Des de davant en diagonal / De costat
acc: sol
petits: sí
dec: Tensió moderada. El genoll no es força: pot quedar una mica doblegat.
# flexor-dinamic | esc mob nat | inf | 1 | flexor-maluc
nom: Flexor de maluc dinàmic
tip: Variant
mira: flexor-maluc
perque: La fitxa actual aguanta 20-30 s. Aquesta entra i surt, i no manté l'estirament abans de nedar.
pat: mob
mov: maluc del darrere = extensió curta; pelvis = retroversió suau; genoll de davant = flexió
pla: sagital
rpla: vertical, pel pes del cos
res: pes del cos repartit
mot: extensors de la cama de davant, que controlen l'avanç; abdominals i gluti, si es busca la retroversió
est: gluti mitjà; quàdriceps de la cama de davant
tei: psoes ilíac i recte femoral de la cama del darrere
fas: avançar = depèn de la tècnica: la gravetat hi ajuda i la cama de davant frena; tornar = concèntrica de la cama de davant
pos: mig agenollat, sobre una superfície tova
sup: un genoll; un peu
obj: mob>act
req: mat superfície tova per al genoll
rel: var flexor-maluc; com gambada-curta
cap: mobm
tr: mobm>subaquatic.batuda:3; mobm>crol.batuda:3
dosi: 1-2 x 6-8 rep/costat
com: Un genoll a terra, sobre una cosa tova. / Pelvis neutra, porta el maluc endavant. / Torna i repeteix sense arquejar.
no: Arquejar la zona lumbar en comptes de moure el maluc.
si: Es nota al davant del maluc.
atura: Dolor al genoll de terra o a l'esquena.
ang: De costat / En diagonal
acc: sol
petits: sí
dec: L'avanç ja no s'atribueix a una contracció concèntrica del gluti. La relació amb l'ondulació queda com a batuda, en hipòtesi.
# cercles-turmell | mob esc nat | inf | 1 | turmell
nom: Cercles de turmell
tip: Nova
mira: punta-flex
perque: La punta i flexió treballa un sol pla. Els cercles hi afegeixen inversió i eversió.
pat: mob+tal
mov: turmell = flexió plantar i dorsal; peu = inversió i eversió
pla: multiplanar
rpla: el pes del peu, poca exigència
res: pes del segment
mot: tibial anterior i posterior; peroneals; bessons i soli
est: quàdriceps, que manté la cama quieta
fas: tot el cercle = alterna motors, a baixa intensitat
pos: assegut, cama recolzada
sup: pelvis; cama
obj: mob>act
rel: com punta-flex; com genoll-paret
cap: mobtu
tr: mobtu>crol.batuda:2; mobtu>brasa.puntada:3
dosi: 1 x 6-8 rep/cama i sentit
com: Assegut, cama recolzada. / Dibuixa un cercle còmode i controlat amb el dit gros. / Canvia de sentit.
no: Fer girar tota la cama.
si: El genoll no es mou.
atura: Dolor o bloqueig al turmell.
ang: De cara al peu / De costat
acc: sol
petits: sí
dec: «Cercle gran» passa a «cercle còmode i controlat». No es busca més flexió plantar.
# canells-sense-carrega | esc mob | sup | 1 | canells
nom: Mobilitat de canells
tip: Nova
perque: Cap fitxa prepara els canells. Aquesta es fa sense recolzar-hi pes.
pat: mob
mov: canell = flexió, extensió i desviacions; avantbraç = pronació i supinació
pla: multiplanar
rpla: el pes de la mà, poca exigència
res: pes del segment
mot: flexors i extensors del canell; pronadors i supinadors
est: bíceps i braquial, que mantenen el colze doblegat
fas: tot el recorregut = alterna motors, a baixa intensitat
pos: dret o assegut, colzes doblegats
sup: dos peus
obj: mob>act
rel: reg canells-grapes
cap: cap
dosi: 1 x 6-8 rep/sentit
nota: Els dos canells alhora.
com: Colzes doblegats, mans relaxades. / Fes cercles còmodes amb les mans. / Canvia de sentit.
no: Forçar el canell amb l'altra mà.
si: Els avantbraços quasi no es mouen.
atura: Dolor o formigueig a la mà.
ang: De cara / De costat
acc: sol
petits: sí
dec: Separada de la versió amb suport, com demana el dictamen. Sense transferència a la natació.
# canells-grapes | esc mob | sup | 2 | canells
nom: Canells a quatre grapes
tip: Variant
mira: flexio-escapular
perque: Acostuma el canell a rebre pes abans de planxes i flexions.
pat: mob+asi
mov: canell = extensió i tornada, amb la mà fixa a terra; espatlla = es desplaça una mica endavant
pla: sagital
rpla: vertical, pel pes del cos repartit a les mans
res: pes del cos repartit
mot: flexors del canell i dels dits, que controlen l'avanç
est: serrat anterior; tríceps; abdominals
fas: portar el pes endavant = excèntrica dels flexors del canell; tornar = concèntrica dels mateixos, amb ajuda de l'espatlla
pos: quatre grapes
sup: mans; genolls
obj: act>mob
req: tec! mobilitat de canells sense pes i ensenyat per l'entrenador @canells-sense-carrega; ses! sense dolor de canell
rel: pro canells-sense-carrega; com flexio-escapular
cap: cap
dosi: 1 x 6-8 rep/total
com: Quatre grapes, dits oberts. / Porta una mica de pes endavant. / Torna i repeteix sense aixecar la palma.
no: Posar-hi tot el pes de cop.
si: La palma no s'aixeca i el colze no es bloqueja.
atura: Dolor o formigueig a la mà.
ang: De costat / Des de dalt en diagonal
acc: autoritza
petits: no
dec: Demana aprenentatge previ. He posat autorització individual: a confirmar.`,CRU);
const FITXES=Object.entries(BIO).map(([id,b])=>{const c=b.cru,p=x=>(x||'').split(' / ').filter(Boolean),acc=c.acc.split('; ');delete b.cru;return{id,nom:c.nom,tipus:c.tip,mira:c.mira||'',perque:c.perque,com:p(c.com),no:c.no,si:c.si,atura:c.atura,angles:p(c.ang),nota:c.nota||'',dec:c.dec,ajornada:c.tip==='Ajornada',grup:acc.includes('entrenador')?'club':'sol',aut:acc.find(x=>x==='autoritza'||x==='prescriu')||'',petits:c.petits==='sí'}});
module.exports={FITXES,BIO};
