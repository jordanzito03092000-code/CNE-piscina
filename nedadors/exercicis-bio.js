// Classificació biomecànica i metodològica de les fitxes d'exercicis-dades.js, versió 3, amb les correccions de Nereu del 30/12/2026.
// ESTAT: candidata, pendent que Nereu i l'entrenador responsable la confirmin (exercicis-validacions.js). Surt d'anatomia funcional general i de les seves indicacions, no de cap mesura.
// Cap percentatge d'activació ni força articular. Un múscul que s'estira no és un motor (tei). Si una contracció no es pot precisar, es diu. Anar no vol dir sempre concèntric ni tornar, excèntric.
const EX_AREES=[['esc','Escalfament i activació','Abans de l\'aigua. Prepara sense cansar.'],['mob','Mobilitat articular','Rang útil i controlat, no el màxim.'],['for','Força i condicionament','Es para quan la tècnica canvia.'],['est','Estiraments i flexibilitat','Suau i sense dolor. No just abans de nedar ràpid.'],['nat','Preparació específica de natació','Relació amb la sortida, la fletxa i els estils.']];
const EX_REGIONS=[['sup','Tren superior'],['inf','Tren inferior'],['core','Core'],['tot','Cos complet']];
const EX_PATRONS={emp:'Empenta',tra:'Tracció',esc:'Control escapular',rot:'Rotació d\'espatlla',ant:'Core · antiextensió',aro:'Core · antirotació',lat:'Core · estabilitat lateral',din:'Core · rotació activa',fac:'Core · flexió activa del tronc',pos:'Control postural',fta:'Fletxa',esq:'Dominant de genoll',fro:'Dominant de maluc',uni:'Suport en una cama',asi:'Suport asimètric',add:'Adductors',tal:'Turmell i taló',sal:'Salt i recepció',loc:'Desplaçament',mob:'Mobilitat activa',flx:'Estirament estàtic'};
// L'eix es dedueix del pla. En moviments de més d'un pla, en surt més d'un o es diu que canvia.
const EX_EIXOS={sagital:'mediolateral',frontal:'anteroposterior',transversal:'longitudinal'};
// Cinc maneres d'estar relacionats, i un prerequisit. Cap no fa avançar ningú sol: ho decideix l'entrenador.
const EX_LLIGAMS={reg:'Més fàcil',pro:'Progressió de dificultat',var:'Variant',alt:'Alternativa',pre:'Prerequisit de',com:'Complementari'};
const EX_ESTILS={crol:'Crol',esquena:'Esquena',brasa:'Braça',papallona:'Papallona',sortida:'Sortida',viratge:'Viratge',subaquatic:'Treball subaquàtic'};
const EX_HABILITATS={rotacio:'control de la rotació',tronc:'estabilitat del tronc',traccio:'tracció',recobrament:'recobrament del braç',alineacio:'alineació corporal',puntada:'puntada',ondulacio:'ondulació',impuls:'impuls',fletxa:'posició de fletxa',posicio:'posició hidrodinàmica',batuda:'batuda'};
const EX_CAPACITATS={mobt:'mobilitat toràcica',mobe:'mobilitat activa d\'espatlla',mobm:'mobilitat de maluc',mobtu:'mobilitat de turmell',esc:'control escapular',cmot:'control motor de l\'espatlla',post:'control postural',tronc:'control del tronc',rot:'resistència a la rotació',femp:'força general d\'empenta',ftra:'força de tracció',frot:'força dels rotadors externs',fcam:'força de cames',pot:'potència de cames',add:'força d\'adductors',ate:'control de la frenada',coor:'coordinació',eq:'equilibri'};
const EX_GRAUS={1:'Suport científic',2:'Transferència plausible',3:'Hipòtesi'},EX_GRAUS_DEF={1:'Hi ha estudis d\'intervenció sobre aquesta metodologia i habilitat. No vol dir que s\'hagi provat aquest exercici.',2:'Hi ha una justificació biomecànica o fisiològica, sense prou evidència directa.',3:'La relació és possible i necessita un contrast específic.'};
// De què parla l'evidència. Un estudi d'una metodologia no prova cap exercici concret.
const EX_ABAST={exercici:'Exercici concret',capacitat:'Capacitat física',metodologia:'Metodologia d\'entrenament',associacio:'Associació observacional',inferencia:'Inferència biomecànica'};
// Fonts. vist: què n'ha llegit qui ho ha escrit.
const EX_FONTS={
 muniz:{t:'Muniz-Pardos i col., 2022. Força o potència inespecífica i natació (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/32149877/',pob:'33 estudis de nedadors',edat:'No consta al resum',int:'Força i potència en sec, sobretot pliometria',vari:'Sortida des del poyet i rendiment en natació',res:'La potència de cames en sec, sobretot amb salts, millora la sortida. El salt és el que millor la prediu.',lim:'L\'efecte de la força en sec sobre la velocitat de nedar no queda clar. No valida cap dosi per a menors.',vist:'resum',rev:'2026-12-30'},
 viratges:{t:'Entrenament en sec i viratges, 2021 (revisió sistemàtica)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8431432/',pob:'6 estudis de nedadors',edat:'Varia segons l\'estudi',int:'Força, exercicis balístics i pliometria',vari:'Temps de viratge i impuls a la paret',res:'Força, balístics i salts sembla que milloren el viratge. El core no queda clar.',lim:'Només sis estudis. Suggereix intensitats del 85-100 % que no es traslladen a menors. Text i taules no sempre coincideixen.',vist:'text',rev:'2026-12-30'},
 forca27:{t:'Fone i van den Tillaar, 2022. Tipus de força i rendiment en natació (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/35099631/',pob:'27 estudis, uns 16 nedadors per estudi',edat:'13-24 anys, competició',int:'Tres modalitats: força específica a l\'aigua, força en sec que imita la natació i força inespecífica en sec',vari:'Temps de nedar',res:'Nedar i fer força va millor que només nedar. Cap de les tres modalitats és clarament superior.',lim:'Cap dada de menors de 13 anys. Mostres petites i de 3 a 16 setmanes. Una mitjana publicada no prediu què farà un nedador.',vist:'gran part del text',rev:'2026-12-30'},
 weston:{t:'Weston i col., 2015. Core i velocitat en júniors',u:'https://pubmed.ncbi.nlm.nih.gov/25025936/',pob:'20 júniors de nivell nacional',edat:'16 ± 1 anys',int:'12 setmanes de core, 3 cops per setmana',vari:'50 m crol',res:'Millora mitjana del 2,0 % (interval de confiança del 90 %: 0,2 a 3,8 %).',lim:'Mostra petita i grups que ja existien, sense sorteig. Estudia un programa complet de core: no diu què fa cada planxa per separat.',vist:'resum',rev:'2026-12-30'},
 legg:{t:'Determinants físics en joves nedadors, 2024 (revisió sistemàtica)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10797935',pob:'43 estudis, 1.837 nedadors',edat:'Mitjanes de 10,3 a 17,5 anys',int:'Gairebé tots observacionals; dos assaigs amb sorteig',vari:'Rendiment, sortides i viratges',res:'Força i potència s\'associen a nedar millor, sobretot en sortides i viratges.',lim:'És una associació, no una causa. Resultats poc consistents.',vist:'gran part del text',rev:'2026-12-30'}};
// Una relació per capacitat i habilitat: mecanisme proposat, abast de l'evidència, què es miraria a l'aigua, límits i fonts. Totes tenen límits escrits.
const EX_RELACIONS={
 'mobt>ondulacio':['Una columna que es mou bé podria facilitar repartir l\'ondulació entre el tronc i el maluc.','inferencia','Vídeo lateral de l\'ondulació a la mateixa velocitat','Cap estudi llegit ho comprova.'],
 'mobt>rotacio':['Més rotació toràcica disponible podria deixar girar el tronc sense compensar amb la lumbar.','inferencia','Vídeo frontal del gir del tronc a ritme fix','El gir en nedar també depèn de la tècnica i de la flotació.'],
 'mobt>fletxa':['Si el pit s\'estén, els braços poden arribar a la fletxa amb menys arc lumbar.','inferencia','Vídeo lateral de la fletxa després de l\'impuls','Cap estudi llegit ho comprova.'],
 'mobt>alineacio':['Un pit que s\'estén podria ajudar a mantenir el cos llarg d\'esquena.','inferencia','Vídeo lateral de la posició del cos','Cap estudi llegit ho comprova.'],
 'esc>recobrament':['L\'omòplat acompanya el braç quan surt i avança per sobre de l\'aigua.','inferencia','Vídeo del recobrament a ritme fix','Fet en sec i sense aigua. No diu quina dosi caldria.'],
 'cmot>recobrament':['Aprendre a girar el braç sense moure el tronc podria ajudar a controlar-lo fora de l\'aigua.','inferencia','Vídeo del recobrament a ritme fix','Sense resistència no hi ha estímul clar de força. És mobilitat i control.'],
 'frot>recobrament':['Els rotadors externs participen en controlar el braç quan surt de l\'aigua.','inferencia','Vídeo del recobrament a ritme fix','Cap estudi llegit ho comprova. No és una promesa de prevenció.'],
 'mobe>fletxa':['Pujar els braços sense compensar deixa el cos més alineat.','inferencia','Vídeo lateral de la fletxa després de l\'impuls','L\'alineació també depèn de l\'empenta i de la profunditat.'],
 'mobe>recobrament':['Un braç que es mou lliure podria recobrar amb menys compensació.','inferencia','Vídeo del recobrament a ritme fix','No es busca més amplitud de la que cal.'],
 'mobm>puntada':['La rotació del maluc disponible condiciona com es recullen i s\'obren els peus.','inferencia','Observació de la mecànica de la puntada de braça','La tècnica i el genoll també hi compten. No s\'ha de forçar cap amplitud.'],
 'mobm>batuda':['Un maluc que s\'estén bé podria deixar fer la batuda sense arc lumbar.','inferencia','Vídeo lateral de la batuda subaquàtica','Cap estudi llegit ho comprova.'],
 'mobtu>batuda':['La flexió plantar orienta l\'empenya per empènyer aigua enrere.','inferencia','Observació de la batuda i de l\'orientació del peu','La mobilitat sola no fa una bona batuda.'],
 'mobtu>puntada':['La flexió dorsal ajuda a agafar l\'aigua amb la planta del peu en braça.','inferencia','Observació de l\'orientació del peu a la puntada','La posició del peu depèn també del maluc i del genoll.'],
 'mobtu>impuls':['La flexió dorsal condiciona la posició de sortida al poyet.','inferencia','Temps fins als 5 m','Relació indirecta. Hi pesen més la força i la tècnica.'],
 'tronc>tronc':['Un tronc que no cedeix podria perdre menys força entre braços i cames.','metodologia','Anàlisi tècnica en condicions comparables','L\'estudi és d\'un programa complet de core en 20 júniors, no d\'aquest exercici.',['weston']],
 'tronc>alineacio':['Controlar costelles i pelvis podria ajudar a mantenir el cos horitzontal.','inferencia','Vídeo lateral de la posició del cos','Cap estudi llegit ho comprova.'],
 'tronc>fletxa':['Mantenir el tronc ferm evita que la fletxa es trenqui per la cintura.','inferencia','Vídeo i qualitat de l\'alineació després de l\'impuls','Cap estudi llegit ho comprova.'],
 'tronc>posicio':['Una posició estable podria reduir la resistència de l\'aigua.','inferencia','Distància i temps del lliscament passiu, amb el mateix impuls','La resistència no s\'ha mesurat.'],
 'post>posicio':['Reconèixer la línia dret i sense aigua ajuda a buscar-la després de l\'impuls.','inferencia','Observació de vídeo i qualitat de l\'alineació','És aprenentatge de la posició, no força.'],
 'post>fletxa':['Reconèixer la línia dret i sense aigua ajuda a buscar-la després de l\'impuls.','inferencia','Observació de vídeo i qualitat de l\'alineació','És aprenentatge de la posició, no força.'],
 'rot>rotacio':['Resistir un gir en sec podria ajudar a controlar el gir en nedar.','inferencia','Vídeo frontal del gir del tronc a ritme fix','En sec es resisteix el gir i nedant es fa servir. No és el mateix gest.'],
 'coor>tronc':['Coordinar braç i cama contraris sense perdre el tronc s\'assembla al que demana el crol.','inferencia','Anàlisi tècnica en condicions comparables','La coordinació és molt específica de cada gest.'],
 'coor>impuls':['Coordinar braços i cames podria ajudar a ordenar l\'impuls.','inferencia','Temps fins als 5 m','La coordinació és molt específica de cada gest.'],
 'ftra>traccio':['Més força de tracció podria permetre aplicar més força a l\'aigua si la tècnica hi acompanya.','metodologia','Temps i nombre de braçades en 25 m al mateix esforç','La revisió compara modalitats de força, no aquest exercici. Sense dades de menors de 13 anys.',['forca27']],
 'fcam>impuls':['Estendre genoll i maluc amb força és part de l\'empenta contra el poyet o la paret.','metodologia','Temps fins als 5 o 15 m, o temps d\'un tram de viratge estandarditzat','L\'evidència és de programes de força o potència, amb més càrrega que aquesta fitxa.',['muniz','viratges','legg']],
 'fcam>puntada':['Estendre genoll i maluc és part de la puntada de braça.','inferencia','Observació de la mecànica de la puntada','La puntada demana tancar les cames i orientar els peus, i l\'esquat no.'],
 'pot>impuls':['Estendre cames de pressa és el que demana la sortida i l\'impuls del viratge.','metodologia','Temps fins als 5 o 15 m, o temps d\'un tram de viratge estandarditzat','Els estudis donen suport a programes amb salts, no a aquest salt en concret ni a cap dosi per a menors.',['muniz','viratges','legg']],
 'ate>impuls':['Aprendre a frenar prepara per fer salts amb seguretat, i els salts són els que s\'han estudiat.','inferencia','Qualitat de la recepció en vídeo, abans de mirar cap temps','Relació indirecta: és un pas previ.'],
 'add>puntada':['Els adductors tanquen les cames al final de la puntada de braça.','inferencia','Observació del tancament de la puntada','Isometria suau amb els genolls doblegats. El gest no és el mateix.']};
const EX_FITXA_BIO={};
// Una fitxa: «# id | àrees | regió | dificultat | família» i una línia per camp. Els elements se separen amb «; ».
// pat patrons (el primer, principal) · mov moviments per articulació · pla del moviment · rpla pla de la resistència · res resistència · mot motors · sin sinergistes · est estabilitzen · tei teixits que s'estiren
// fas fases · pos posició · sup suports · obj objectiu>compatibles · req prerequisits (tec tècnic, mat material o entorn, ses de la sessió; ! obligatori; @fitxa) · rel lligams · var variants (* la que ensenya la fitxa)
// cap capacitats · tr capacitat>estil.habilitat:grau (L suport limitat) · dosi: sèries x quantitat unitat/per, des descans, mant segons aguantant cada repetició, exc segons de baixada
const EX_TEXT_BIO=`# gat-vaca | mob esc | core | 1 | columna
pat: mob
mov: columna = flexió i extensió coordinades; escàpula = protracció i retracció; pelvis = inclinació anterior i posterior
pla: sagital
res: pes del cos
mot: abdominals; extensors de la columna
sin: serrat anterior; romboides i trapezi mitjà
est: musculatura de l'espatlla i del maluc que manté el suport
fas: arrodonir = els abdominals hi participen, però no sols; estirar = hi ajuda la gravetat. La contracció de cada grup no es pot precisar
pos: quatre grapes
sup: mans; genolls
obj: mob>act
rel: var extensio-cadira
cap: mobt
tr: mobt>papallona.ondulacio:3
dosi: 1-2 x 6-8 rep/total
# llibre-obert | mob | core | 1 | rotacio-toracica
pat: mob
mov: columna toràcica = rotació; espatlla = abducció horitzontal; escàpula = retracció
pla: transversal
rpla: el pes del braç, que canvia durant el recorregut
res: pes del segment
mot: rotadors del tronc; deltoide posterior al principi
sin: romboides i trapezi mitjà
est: adductors del maluc, per mantenir els genolls junts
tei: pectoral major, al final del recorregut
fas: obrir = concèntrica fins que el braç passa la vertical, després la gravetat ajuda; tornar = concèntrica al començament. La resta no es pot precisar
pos: estirat de costat
sup: costat del cos; cap sobre un coixí
obj: mob>
rel: var gambada-rotacio
cap: mobt
tr: mobt>crol.rotacio:3; mobt>esquena.rotacio:3
dosi: 1-2 x 5-6 rep/costat
# extensio-paret | mob | core | 1 | extensio-toracica
pat: mob
mov: columna toràcica = extensió; espatlla = flexió; maluc = flexió. No és una extensió toràcica aïllada
pla: sagital
res: pes del cos
mot: extensors de la columna
sin: musculatura flexora de l'espatlla, segons quant s'empeny
est: abdominals; musculatura de la cintura escapular
tei: dorsal ample; pectoral major; isquiotibials
fas: baixar el pit = la gravetat hi ajuda. No es pot precisar quin múscul frena; aguantar = manteniment actiu suau; tornar = extensors de maluc i empenta de les mans
pos: dret, inclinat endavant
sup: mans a la paret; peus
obj: mob>
req: mat! terra que no rellisqui
rel: alt extensio-cadira
cap: mobt; mobe
tr: mobt>sortida.fletxa:3; mobt>esquena.alineacio:3
dosi: 1 x 5 resp/total
# extensio-cadira | mob | core | 2 | extensio-toracica
pat: mob
mov: columna toràcica = extensió; espatlla = flexió; maluc = flexió. No és una extensió toràcica aïllada
pla: sagital
res: pes del cos
mot: extensors de la columna
sin: musculatura flexora de l'espatlla, segons quant s'empeny
est: abdominals; musculatura de la cintura escapular
tei: dorsal ample; tríceps, cap llarg
fas: baixar el pit = la gravetat hi ajuda. No es pot precisar quin múscul frena; aguantar = manteniment actiu suau; tornar = extensors de maluc i del tronc
pos: agenollat, colzes sobre una cadira
sup: colzes; genolls
obj: mob>
req: tec gat i vaca ben fet @gat-vaca; mat! cadira estable que no es mogui
rel: reg extensio-paret; var gat-vaca
cap: mobt; mobe
tr: mobt>sortida.fletxa:3; mobt>esquena.alineacio:3
dosi: 1 x 5 resp/total
# lliscament-paret | mob esc | sup | 1 | escapula
pat: esc+mob
mov: espatlla = flexió i elevació; escàpula = rotació superior, inclinació posterior i protracció. La rotació escapular és natural i no es frena
pla: escapular, entre frontal i sagital
res: pes del segment; fricció amb la paret
mot: deltoide; serrat anterior; trapezi superior i inferior
sin: supraespinós
est: abdominals; manegot dels rotadors
fas: pujar = concèntrica dels elevadors del braç; baixar = excèntrica si es frena
pos: dret, de cara a la paret
sup: avantbraços a la paret; peus
obj: mob>act tec
rel: com fletxa-paret
cap: esc; mobe
tr: esc>crol.recobrament:2; mobe>sortida.fletxa:2; mobe>papallona.recobrament:3
dosi: 1-2 x 8 rep/total
# cercles-maluc | mob esc | inf | 1 | maluc
pat: mob+uni
mov: maluc = circumducció: flexió, abducció, extensió, adducció i rotació; maluc de suport = control de la pelvis
pla: multiplanar
res: pes del segment
mot: flexors, abductors, extensors i adductors del maluc. La musculatura que mou canvia durant el cercle
sin: rotadors del maluc
est: gluti mitjà de la cama de suport; abdominals
fas: cama que es mou = varia durant el cercle, no es pot assignar una sola contracció; cama de suport = predomini isomètric, amb petits ajustos
pos: dret sobre una cama
sup: un peu; una mà a la paret
obj: mob>act
req: tec aguantar-se en un peu amb suport; mat! suport ferm
rel: com eixugaparabrises
cap: mobm; eq
tr: mobm>brasa.puntada:3
dosi: 1-2 x 5 rep/cama i sentit
# eixugaparabrises | mob | inf | 1 | maluc
pat: mob
mov: maluc cap on cauen els genolls = rotació externa; l'altre maluc = rotació interna
pla: transversal, amb el maluc flexionat
res: pes del segment
mot: rotadors interns i externs del maluc, cadascun al seu costat
est: abdominals; extensors de la columna
tei: rotadors externs del maluc que fa rotació interna; adductors del que fa rotació externa
fas: deixar caure els genolls = hi ajuda la gravetat, frenar és excèntric; tornar = concèntrica
pos: assegut, mans darrere
sup: pelvis; mans; peus
obj: mob>
rel: com cercles-maluc
cap: mobm
tr: mobm>brasa.puntada:2
dosi: 1-2 x 6 rep/costat
# genoll-paret | mob | inf | 1 | turmell
pat: mob
mov: turmell = flexió dorsal, perquè la tíbia avança sobre el peu; genoll = flexió
pla: sagital
res: pes del cos
mot: el pes del cos fa avançar la tíbia. No hi ha un motor dominant clar
est: musculatura del peu; gluti mitjà
tei: soli; càpsula i teixits posteriors del turmell
fas: avançar = la gravetat i el pes fan el moviment, el soli pot frenar; tornar = quàdriceps i soli hi poden participar, sense poder precisar quant
pos: mig agenollat
sup: peu de davant; genoll de darrere
obj: mob>
rel: com punta-flex; com bessons
cap: mobtu
tr: mobtu>brasa.puntada:3; mobtu>sortida.impuls:3
dosi: 1-2 x 8 rep/peu
# punta-flex | mob | inf | 1 | turmell
pat: tal+mob
mov: turmell = flexió plantar i flexió dorsal
pla: sagital
res: pes del segment
mot: bessons i soli en la flexió plantar; tibial anterior en la dorsal
sin: flexors plantars profunds; extensors dels dits
est: quàdriceps, per mantenir la cama estirada
fas: punta = concèntrica dels flexors plantars; flex = concèntrica dels flexors dorsals
pos: assegut, cames estirades
sup: pelvis; cames
obj: mob>
rel: com genoll-paret; com puntes-peu
cap: mobtu
tr: mobtu>subaquatic.batuda:3; mobtu>brasa.puntada:3
dosi: 1-2 x 10 rep/total
# marxa-genolls | esc | tot | 1 | locomocio
pat: loc+uni
mov: maluc = flexió i extensió; genoll = flexió i extensió; turmell de suport = flexió dorsal i plantar; espatlla = flexió i extensió
pla: sagital
res: pes del cos
mot: flexors del maluc de la cama que puja; flexors i extensors de l'espatlla
sin: quàdriceps, sobretot el recte femoral
est: gluti mitjà, soli i musculatura del peu de la cama de suport, que treballa de manera dinàmica; abdominals
fas: pujar el genoll = concèntrica dels flexors del maluc; baixar-lo = excèntrica si es frena; cama de suport = canvia contínuament, no és una isometria
pos: dret
sup: un peu, alternant
obj: act>
req: mat! terra sec
rel: com balanceig-cames
cap: coor; eq
dosi: 1 x 1-2 min/total
# cercles-bracos | esc mob | sup | 1 | cercles-bracos
pat: mob+esc
mov: espatlla = circumducció; escàpula = acompanya el braç en tot el cercle
pla: multiplanar
res: pes del segment
mot: deltoide, pectoral major i dorsal ample. La musculatura que mou varia durant el cercle
sin: serrat anterior; trapezi
est: manegot dels rotadors; abdominals
fas: tot el cercle = varia segons el tram i la velocitat, no es pot assignar una sola contracció
pos: dret
sup: dos peus
obj: act>mob
req: mat espai lliure al voltant
rel: com lliscament-paret
cap: mobe
tr: mobe>crol.recobrament:3; mobe>papallona.recobrament:3
dosi: 1 x 8 rep/sentit
# balanceig-cames | esc mob | inf | 2 | maluc
pat: mob+uni
mov: maluc = flexió i extensió; pelvis i columna = es controlen
pla: sagital
res: pes del segment; inèrcia
mot: flexors del maluc endavant; gluti major i isquiotibials enrere
est: gluti mitjà de la cama de suport; abdominals
tei: isquiotibials al final endavant; flexors del maluc al final enrere
fas: cada recorregut = arrencada concèntrica curta. La inèrcia i la gravetat fan part del moviment i el final es frena
pos: dret sobre una cama
sup: un peu; una mà a la paret
obj: act>mob
req: tec! equilibri i control en un peu amb suport; tec cercles de maluc controlats @cercles-maluc; mat! suport ferm i terra sec
rel: com cercles-maluc; com marxa-genolls
cap: mobm; eq
dosi: 1 x 8 rep/cama
# dead-bug | for | core | 2 | escarabat
pat: ant+aro
mov: maluc = flexió i extensió; genoll = extensió i flexió; espatlla = flexió i extensió; columna i pelvis = posició estable
pla: sagital
rpla: sagital, i transversal perquè el suport és contrari
res: pes del segment
mot: flexors del maluc i quàdriceps, que mouen la cama; flexors i extensors de l'espatlla, que mouen el braç
est: recte de l'abdomen; transvers; oblics
fas: allargar = la cama baixa frenada pels flexors del maluc, excèntrica; recollir = concèntrica dels flexors del maluc; tronc = predomini isomètric
pos: panxa amunt
sup: esquena; pelvis; cap
obj: tec>
req: tec trobar la posició de la lumbar a terra
rel: com planxa-frontal; com fletxa-terra
cap: tronc
tr: tronc>crol.tronc:2; tronc>papallona.tronc:2; tronc>esquena.alineacio:3
dosi: 2 x 5-6 rep/costat des30-60
# bird-dog | for esc | core | 2 | bird-dog
pat: aro+ant
mov: maluc = extensió; genoll = extensió; espatlla = flexió; columna i pelvis = posició estable
pla: sagital
rpla: sagital i transversal, pel suport en diagonal
res: pes del segment
mot: gluti major i isquiotibials, que eleven la cama; deltoide i trapezi, que eleven el braç
sin: serrat anterior
est: abdominals; extensors de la columna; musculatura de l'espatlla de suport
fas: allargar = concèntrica dels motors; aguantar = isomètrica; tornar = excèntrica dels motors
pos: quatre grapes
sup: una mà i el genoll contrari
obj: tec>act
req: tec gat i vaca @gat-vaca
rel: com antirotacio; com dead-bug
cap: tronc; rot
tr: tronc>crol.tronc:2; rot>crol.rotacio:3
dosi: 2 x 5-6 rep/costat des30-60 mant3
# planxa-paret | for | core | 1 | planxes
pat: ant
mov: columna i maluc = posició estable; escàpula = protracció mantinguda
pla: sense recorregut
rpla: sagital
res: pes del cos, reduït per la inclinació
mot: cap recorregut. Recte de l'abdomen i oblics mantenen la línia
est: serrat anterior; gluti major; quàdriceps
fas: tota la sèrie = predomini isomètric
pos: dret, inclinat sobre la paret
sup: avantbraços a la paret; peus
obj: iso>tec
req: mat! terra que no rellisqui
rel: pro planxa-frontal
cap: tronc
tr: tronc>crol.tronc:3
dosi: 1-2 x 10-20 s/total des60
# planxa-frontal | for | core | 2 | planxes
pat: ant
mov: columna i maluc = posició estable; escàpula = protracció mantinguda
pla: sense recorregut
rpla: sagital
res: pes del cos
mot: cap recorregut. Recte de l'abdomen i oblics mantenen la línia
est: serrat anterior; gluti major; quàdriceps
fas: pujar a la posició = curta i concèntrica; aguantar = predomini isomètric
pos: boca avall, sobre els avantbraços
sup: avantbraços; genolls o puntes dels peus, segons la variant
obj: iso>
req: tec bird dog controlat @bird-dog
rel: reg planxa-paret; com dead-bug; com fletxa-terra
var: genolls* = La que ensenya la fitxa i la que té dosi de referència; puntes = Més palanca i més exigència. Sense dosi: se'n posa una de pròpia
cap: tronc
tr: tronc>crol.tronc:2; tronc>papallona.tronc:2; tronc>subaquatic.posicio:3
dosi: 1-2 x 10-20 s/total des30-60
# lateral-paret | for | core | 1 | planxa-lateral
pat: lat
mov: columna i maluc = posició estable; espatlla = suport en abducció
pla: sense recorregut
rpla: frontal, contra la flexió lateral
res: pes del cos, reduït per la inclinació
mot: cap recorregut. Oblics i quadrat lumbar del costat de baix mantenen la línia
est: gluti mitjà; deltoide, serrat anterior i manegot de l'espatlla de suport
fas: tota la sèrie = predomini isomètric
pos: dret de costat, inclinat sobre la paret
sup: un avantbraç a la paret; peus
obj: iso>tec
req: mat! terra que no rellisqui
rel: pro planxa-lateral
cap: tronc
tr: tronc>crol.tronc:3
dosi: 1-2 x 8-15 s/costat des60
# planxa-lateral | for | core | 2 | planxa-lateral
pat: lat
mov: columna i maluc = posició estable; espatlla = suport en abducció
pla: sense recorregut
rpla: frontal, contra la flexió lateral
res: pes del cos
mot: cap recorregut. Oblics i quadrat lumbar del costat de baix mantenen la línia
est: gluti mitjà; deltoide, serrat anterior i manegot de l'espatlla de suport
fas: pujar a la posició = concèntrica; aguantar = predomini isomètric; baixar = excèntrica
pos: de costat, sobre un avantbraç
sup: un avantbraç; genolls o peus, segons la variant
obj: iso>
req: tec planxa frontal amb bona línia @planxa-frontal
rel: reg lateral-paret
var: genolls = Menys palanca, l'opció per començar. Sense dosi pròpia; peus-separats* = La que ensenya la fitxa i la que té dosi de referència; peus-superposats = Menys base i més exigència. Sense dosi pròpia
cap: tronc
tr: tronc>crol.tronc:2; tronc>esquena.alineacio:3
dosi: 2 x 8-15 s/costat des30-60
# fletxa-paret | for nat | tot | 1 | fletxa
pat: pos+fta+esc
mov: espatlla = flexió i, després, posició mantinguda; escàpula = rotació superior; columna = posició estable
pla: sagital
rpla: sagital, poca exigència
res: pes del segment
mot: deltoide, serrat anterior i trapezi, que pugen els braços
est: abdominals; gluti major; quàdriceps
fas: pujar els braços = concèntrica; aguantar = predomini isomètric
pos: dret, esquena a prop de la paret
sup: dos peus; la paret com a referència
obj: iso>tec
rel: com fletxa-terra; com lliscament-paret
cap: post; mobe
tr: mobe>sortida.fletxa:2; post>subaquatic.posicio:3
dosi: 1-2 x 8-10 s/total des60
# fletxa-terra | for nat | core | 3 | fletxa
pat: ant+fta
mov: espatlla = flexió mantinguda; maluc = flexió mantinguda quan les cames són enlaire; genoll = extensió; columna = posició estable
pla: sagital
rpla: sagital
res: pes del segment
mot: flexors del maluc i quàdriceps, que aguanten les cames; flexors de l'espatlla, que porten els braços
est: recte de l'abdomen; oblics; transvers; serrat anterior
fas: allargar braços i cames = els flexors del maluc frenen la baixada; aguantar = predomini isomètric
pos: panxa amunt
sup: esquena; pelvis
obj: iso>
req: tec escarabat amb la lumbar quieta @dead-bug
rel: com dead-bug; com planxa-frontal; com fletxa-paret
var: bracos = Només allarga els braços, genolls doblegats. Opció per començar, sense dosi pròpia; cames = Només allarga les cames. Sense dosi pròpia; combinada* = Braços i cames alhora. La que té dosi de referència
cap: tronc; post
tr: tronc>sortida.fletxa:2; tronc>subaquatic.posicio:2
dosi: 1-2 x 8-15 s/total des30-60
# toc-espatlla-paret | for | core | 1 | planxes
pat: aro+ant+asi
mov: colze del braç que toca = flexió i extensió; espatlla del braç que toca = flexió i adducció horitzontal; columna i pelvis = posició estable
pla: sagital i transversal, el braç
rpla: transversal i sagital, el tronc
res: pes del cos, reduït per la inclinació
mot: bíceps i braquial, que dobleguen el colze; deltoide anterior i pectoral major, que porten la mà
est: serrat anterior, tríceps i manegot del braç de suport; oblics; recte de l'abdomen; gluti major
fas: braç que toca = concèntrica en anar, frenada en tornar; braç de suport i tronc = predomini isomètric
pos: dret, inclinat sobre la paret
sup: una mà a la paret, alternant; peus
obj: tec>
req: tec planxa inclinada a la paret @planxa-paret; mat! terra que no rellisqui
rel: com planxa-paret
cap: rot; tronc
tr: rot>crol.rotacio:3; tronc>crol.tronc:3
dosi: 1-2 x 5-6 rep/costat des60
# antirotacio | for | core | 2 | antirotacio
pat: aro
mov: colze = extensió i flexió; espatlla = flexió i adducció horitzontal; columna i pelvis = posició estable
pla: transversal i sagital, els braços
rpla: transversal: la goma vol girar el tronc
res: goma
mot: pectoral major, deltoide anterior i tríceps, que mouen els braços
est: oblics i altres músculs del tronc, que resisteixen el parell de rotació; glutis
fas: estirar els braços = concèntrica de pectoral i tríceps; aguantar = isomètrica; tornar = excèntrica; tronc = predomini isomètric
pos: dret, de costat a l'ancoratge
sup: dos peus
obj: fg>tec fr
req: tec bird dog controlat @bird-dog; mat! goma i ancoratge comprovats per l'entrenador
rel: com bird-dog
cap: rot
tr: rot>crol.rotacio:3; rot>esquena.rotacio:3
dosi: 2 x 6-8 rep/costat des30-60 mant2
# os | for esc | tot | 2 | locomocio
pat: loc+ant+aro+asi
mov: espatlla = flexió i extensió amb suport; maluc i genoll = flexió i extensió; columna = posició estable, amb petits ajustos
pla: sagital
rpla: sagital i transversal, pel suport en diagonal
res: pes del cos
mot: deltoide i tríceps; quàdriceps; flexors i extensors del maluc
sin: serrat anterior; dorsal ample
est: abdominals; oblics
fas: avançar = concèntriques i excèntriques que s'alternen; tronc = estabilització dinàmica, no una isometria pura
pos: quatre suports, genolls enlaire
sup: una mà i el peu contrari, alternant
obj: tec>act fr
req: tec bird dog @bird-dog; mat! espai i terra sec
rel: com bird-dog; com marxa-genolls
cap: coor; tronc
tr: coor>crol.tronc:3
dosi: 2 x 5-8 m/total des60
# flexio-escapular | for esc | sup | 2 | escapula
pat: esc
mov: escàpula = protracció i retracció; colze = es manté estirat
pla: transversal
res: pes del cos
mot: serrat anterior
sin: pectoral menor
est: tríceps; abdominals; manegot dels rotadors
fas: empènyer el terra = concèntrica del serrat; deixar baixar el pit = excèntrica del serrat, amb ajuda de la gravetat
pos: quatre grapes
sup: mans; genolls
obj: tec>act
rel: com flexions
var: quatre-grapes* = La que ensenya la fitxa i la que té dosi de referència; paret = Regressió directa: dret, amb les mans a la paret. Sense dosi pròpia
cap: esc
tr: esc>crol.recobrament:2; esc>papallona.recobrament:3
dosi: 2 x 8-10 rep/total des30-60
# t-i-w | for esc | sup | 2 | escapula
pat: esc+rot
mov: T: espatlla = abducció horitzontal; T: escàpula = retracció; W: espatlla = rotació externa amb extensió i colze doblegat; W: escàpula = retracció i inclinació posterior
pla: T transversal; W combinat
res: pes del segment
mot: T: deltoide posterior, trapezi mitjà i romboides; W: infraespinós, rodó menor i trapezi mitjà i inferior
est: extensors de la columna; manegot dels rotadors
fas: aixecar = concèntrica; aguantar = isomètrica; baixar = excèntrica
pos: boca avall
sup: tronc; front; cames
obj: tec>act
req: tec flexió escapular controlada @flexio-escapular
rel: com w-dret; com obrir-goma
var: T = Braços en creu; W = Colzes doblegats. La quantitat és de cada posició
cap: esc
tr: esc>crol.recobrament:2; esc>esquena.recobrament:2
dosi: 1-2 x 5-6 rep/posició des60
# w-dret | esc mob | sup | 1 | rotadors-externs
pat: esc+mob
mov: espatlla = rotació externa i abducció horitzontal; escàpula = retracció; colze = es manté doblegat
pla: transversal i frontal
res: pes del segment, sense resistència externa
mot: infraespinós i rodó menor; trapezi mitjà i romboides
est: trapezi inferior; abdominals
fas: obrir = concèntrica de baixa exigència; tornar = es deixa anar controlat
pos: dret
sup: dos peus
obj: tec>act mob
rel: com t-i-w; com rotacio-activa
cap: cmot; mobe
tr: cmot>crol.recobrament:3
dosi: 1 x 6-8 rep/total
# rotacio-activa | mob esc | sup | 1 | rotadors-externs
pat: rot+mob
mov: espatlla = rotació externa i tornada, amb el braç al costat
pla: transversal
res: pes del segment, sense resistència externa
mot: infraespinós; rodó menor
est: trapezi mitjà i inferior; abdominals
fas: obrir = concèntrica de baixa exigència; tornar = es deixa anar controlat
pos: dret, colze doblegat al costat
sup: dos peus
obj: mob>tec act
rel: pro rotacio-externa; com w-dret
cap: mobe; cmot
tr: cmot>crol.recobrament:3
dosi: 1 x 8-10 rep/braç
# rotacio-externa | for esc | sup | 1 | rotadors-externs
pat: rot
mov: espatlla = rotació externa i tornada, amb el braç al costat
pla: transversal
rpla: transversal, segons l'alçada i la direcció de la goma
res: goma, amb la resistència anotada; ancoratge a l'alçada del colze, al costat contrari
mot: infraespinós; rodó menor
sin: deltoide posterior
est: trapezi mitjà i inferior; abdominals
fas: obrir = concèntrica; tornar = excèntrica
pos: dret, colze doblegat al costat
sup: dos peus
obj: fr>tec act
req: tec rotació sense goma controlada @rotacio-activa; ses! sense dolor d'espatlla en repòs; mat! goma i ancoratge comprovats per l'entrenador
rel: reg rotacio-activa
cap: frot
tr: frot>crol.recobrament:3
dosi: 2 x 10-12 rep/braç des60 exc3
# obrir-goma | esc for | sup | 1 | escapula
pat: esc+tra
mov: espatlla = abducció horitzontal; escàpula = retracció controlada
pla: transversal
rpla: transversal. La resistència de la goma determina l'estímul
res: goma
mot: deltoide posterior; romboides; trapezi mitjà
sin: infraespinós; rodó menor
est: abdominals; tríceps, per mantenir el colze llarg
fas: obrir = concèntrica; tornar = excèntrica
pos: dret, braços davant del pit
sup: dos peus
obj: act>tec fr
req: mat! goma sense talls ni esquerdes
rel: com t-i-w; com w-dret
cap: esc
tr: esc>crol.recobrament:2; esc>esquena.recobrament:2
dosi: 1 x 6-10 rep/total
# flexions-paret | for esc | sup | 1 | flexions
pat: emp+ant
mov: espatlla = abducció i adducció horitzontal; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
rpla: sagital, contra la gravetat
res: pes del cos, reduït per la inclinació
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; manegot dels rotadors
fas: acostar-se = excèntrica; empènyer = concèntrica
pos: dret, inclinat sobre la paret
sup: mans a la paret; peus
obj: tec>act fg
req: mat! terra que no rellisqui
rel: pro flexions; com flexio-escapular
cap: femp
dosi: 1-2 x 6-8 rep/total des60
# flexions | for | sup | 3 | flexions
pat: emp+ant
mov: espatlla = abducció i adducció horitzontal; colze = flexió i extensió; escàpula = retracció i protracció
pla: transversal i sagital
rpla: sagital, contra la gravetat
res: pes del cos; llast, només prescrit
mot: pectoral major; tríceps; deltoide anterior
sin: serrat anterior
est: abdominals; gluti major; manegot dels rotadors
fas: baixar = excèntrica; empènyer = concèntrica
pos: boca avall, cos en línia
sup: mans; puntes dels peus
obj: fg>tec fm hip fr
req: tec planxa frontal amb bona línia @planxa-frontal; tec flexió escapular controlada @flexio-escapular
rel: reg flexions-paret; com flexio-escapular
var: inclinades = Mans en un banc: com més alt, menys càrrega. Sense dosi pròpia; genolls = Suport de genolls, menys palanca. Sense dosi pròpia; terra* = La que ensenya la fitxa i la que té dosi de referència; peus-elevats = Més càrrega als braços. Sense dosi: només prescrita
cap: femp; tronc
dosi: 1-2 x 5-8 rep/total des60-90
# rem-goma | for esc | sup | 1 | rems
pat: tra+esc
mov: espatlla = extensió; colze = flexió i extensió; escàpula = retracció i protracció
pla: sagital i transversal
rpla: la direcció de la goma
res: goma
mot: dorsal ample; romboides i trapezi mitjà; bíceps i braquial, que dobleguen el colze
sin: deltoide posterior; rodó major
est: extensors de la columna; abdominals; manegot dels rotadors
fas: estirar = concèntrica; tornar = excèntrica
pos: dret, de cara a l'ancoratge
sup: dos peus
obj: fg>act tec hip fr
req: mat! goma i ancoratge comprovats per l'entrenador
rel: pro rem-invertit
cap: ftra; esc
tr: ftra>crol.traccio:2; ftra>papallona.traccio:3
dosi: 2 x 8-12 rep/total des60
# rem-invertit | for | sup | 2 | rems
pat: tra+esc+ant
mov: espatlla = extensió i abducció horitzontal; colze = flexió i extensió; escàpula = retracció i protracció
pla: sagital i transversal
rpla: sagital, contra la gravetat
res: pes del cos. La inclinació del cos és la variable de càrrega i s'anota
mot: dorsal ample; romboides i trapezi mitjà; deltoide posterior; bíceps i braquial, que dobleguen el colze
est: gluti major; abdominals; extensors de la columna; manegot dels rotadors
fas: pujar = concèntrica; baixar = excèntrica
pos: panxa amunt, penjat d'una barra baixa
sup: mans a la barra; talons
obj: fg>tec fm hip fr
req: tec rem amb goma controlat @rem-goma; tec planxa controlada @planxa-frontal; mat! barra i suports comprovats per l'entrenador
rel: reg rem-goma; com dominada-ajuda
cap: ftra
tr: ftra>crol.traccio:2
dosi: 1-2 x 5-8 rep/total des60-90
# dominada-ajuda | for | sup | 3 | dominades
pat: tra+esc
mov: espatlla = adducció amb l'agafada ampla, extensió amb l'estreta; colze = flexió i extensió; escàpula = rotació inferior i depressió en pujar, rotació superior i elevació en baixar
pla: frontal o sagital, segons l'agafada
rpla: vertical, contra la gravetat
res: pes del cos menys l'ajuda de la goma
mot: dorsal ample; rodó major; bíceps, braquial i braquioradial
sin: romboides; trapezi mitjà i inferior; pectoral major
est: manegot dels rotadors; abdominals
fas: pujar = concèntrica; baixar = excèntrica. Les escàpules no es forcen avall tota l'estona
pos: penjat d'una barra
sup: mans; peus a la goma
obj: fg>tec fm hip
req: tec! rem invertit controlat @rem-invertit; ses! cap molèstia d'espatlla; mat! barra i goma comprovades abans de cada sessió
rel: com rem-invertit
var: ampla = Agafada ampla, palmells endavant; estreta = Agafada estreta o neutra
cap: ftra
tr: ftra>crol.traccio:2; ftra>papallona.traccio:2
dosi: prescrita rep/total des60-90
# esquat | for esc | inf | 1 | esquats
pat: esq+fro
mov: genoll = flexió i extensió; maluc = flexió i extensió; turmell = flexió dorsal i plantar, amb participació dinàmica
pla: sagital
res: pes del cos
mot: quàdriceps; gluti major
sin: adductors; soli
est: extensors de la columna; abdominals; gluti mitjà
fas: baixar = excèntrica; pujar = concèntrica
pos: dret
sup: dos peus
obj: fg>act tec fr
rel: com salt-vertical; com frontissa
cap: fcam
tr: fcam>sortida.impuls:2; fcam>viratge.impuls:2; fcam>brasa.puntada:3
dosi: 2 x 6-8 rep/total des60
# gambada-curta | esc for | inf | 1 | gambades
pat: asi+esq
mov: genoll i maluc = flexió i extensió; turmell = flexió dorsal i plantar
pla: sagital
rpla: sagital, amb control en el frontal
res: pes del cos
mot: quàdriceps; gluti major
sin: adductors; soli
est: gluti mitjà; abdominals
fas: baixar = excèntrica; pujar = concèntrica
pos: dret, un peu davant de l'altre
sup: dos peus, amb càrrega asimètrica; una mà a la paret
obj: tec>act
req: mat! suport ferm
rel: pro gambada-enrere; com esquat
cap: fcam; eq
tr: fcam>sortida.impuls:3
dosi: 1 x 4-5 rep/cama
# gambada-enrere | for esc | inf | 2 | gambades
pat: asi+esq
mov: genoll i maluc = flexió i extensió; turmell = flexió dorsal i plantar
pla: sagital
rpla: sagital, amb control en el frontal
res: pes del cos
mot: quàdriceps; gluti major
sin: adductors; soli
est: gluti mitjà; abdominals
fas: baixar = excèntrica; pujar = concèntrica
pos: dret, passa enrere
sup: dos peus, amb càrrega asimètrica
obj: fg>tec act fr
req: tec esquat controlat @esquat
rel: reg gambada-curta; com gambada-rotacio
cap: fcam; eq
tr: fcam>sortida.impuls:2; fcam>viratge.impuls:3
dosi: 2 x 5-6 rep/cama des60-90
# gambada-rotacio | esc mob | tot | 2 | gambades
pat: asi+mob+din
mov: genoll i maluc = flexió i extensió; columna toràcica = rotació activa; pelvis = l'acompanya una mica, no ha d'estar immòbil
pla: sagital i transversal
res: pes del cos
mot: quàdriceps i gluti major; rotadors del tronc
sin: adductors; deltoide posterior
est: gluti mitjà; abdominals
fas: baixar = excèntrica de cames; girar = concèntrica dels rotadors; pujar = concèntrica de cames
pos: dret, passa curta
sup: dos peus, amb càrrega asimètrica
obj: act>tec
req: tec! aguantar la passa sense perdre l'equilibri @gambada-curta; mat espai al voltant
rel: com gambada-enrere; com llibre-obert
cap: mobt; eq
tr: mobt>crol.rotacio:3
dosi: 1 x 4-5 rep/costat
# pont-glutis | for esc | inf | 1 | pont
pat: fro
mov: maluc = extensió i flexió; columna = posició estable
pla: sagital
res: pes del cos
mot: gluti major; isquiotibials
sin: adductor major
est: abdominals; extensors de la columna
fas: pujar = concèntrica; aguantar a dalt = isomètrica; baixar = excèntrica
pos: panxa amunt, genolls doblegats
sup: esquena alta; peus
obj: fg>act tec fr
rel: com frontissa
cap: fcam
tr: fcam>sortida.impuls:3
dosi: 2 x 8-10 rep/total des60 mant2
# frontissa-paret | for esc | inf | 1 | frontissa
pat: fro
mov: maluc = flexió i extensió; genoll = gairebé fix
pla: sagital
res: pes del segment
mot: isquiotibials; gluti major
sin: adductor major
est: extensors de la columna; abdominals
fas: portar el maluc enrere = excèntrica; tornar = concèntrica
pos: dret, d'esquena a la paret
sup: dos peus
obj: tec>act
rel: pro frontissa
cap: fcam
tr: fcam>sortida.impuls:3
dosi: 1-2 x 6-8 rep/total des60
# frontissa | for | inf | 2 | frontissa
pat: fro
mov: maluc = flexió i extensió; genoll = gairebé fix; columna = posició estable
pla: sagital
res: pes del segment. El pal és una referència, no una càrrega
mot: isquiotibials; gluti major
sin: adductor major
est: extensors de la columna; abdominals; dorsal ample
fas: portar el maluc enrere = excèntrica; tornar = concèntrica
pos: dret, pal a l'esquena
sup: dos peus
obj: tec>act
rel: reg frontissa-paret; com pont-glutis; com esquat
cap: fcam
tr: fcam>sortida.impuls:3
dosi: 2 x 6-8 rep/total des60
# adductors-pilota | for | inf | 1 | adductors
pat: add
mov: maluc = intent d'adducció, sense recorregut visible
pla: frontal
rpla: frontal
res: contracció contra una pilota tova
mot: adductors del maluc
est: abdominals; glutis
fas: prémer = predomini isomètric d'adducció; deixar anar = relaxació controlada
pos: panxa amunt, genolls doblegats
sup: esquena; pelvis; peus
obj: tec>iso
req: ses! sense dolor d'engonal
cap: add
tr: add>brasa.puntada:2
dosi: 1-2 x 5 rep/total des60 mant5
# puntes-peu | for esc | inf | 1 | turmell
pat: tal
mov: turmell = flexió plantar i retorn controlat fins a la posició neutra. No cal passar-la
pla: sagital
res: pes del cos
mot: bessons; soli
sin: flexors plantars profunds; peroneals
est: musculatura del peu; gluti mitjà; abdominals
fas: pujar = concèntrica; baixar = excèntrica
pos: dret
sup: avantpeus; una mà a la paret
obj: fg>act tec fr
rel: com punta-flex; com salt-vertical
cap: fcam
tr: fcam>viratge.impuls:3; fcam>sortida.impuls:3
dosi: 2 x 10-12 rep/total des60 exc3
# aterratge | for nat | inf | 2 | frenada
pat: esq+fro
mov: maluc, genoll i turmell = flexió controlada per frenar. No hi ha fase de vol
pla: sagital
rpla: sagital, amb control en el frontal
res: pes del cos i velocitat de baixada
mot: quàdriceps; gluti major; soli
sin: adductors; isquiotibials
est: gluti mitjà; abdominals
fas: frenar = excèntrica; aguantar = isomètrica; pujar = concèntrica
pos: dret, de puntetes, sense salt
sup: dos peus
obj: tec>
req: tec! esquat ben fet @esquat; tec! frontissa ben feta @frontissa; mat! terra sec i calçat
rel: pre salt-vertical; com esquat
cap: ate
tr: ate>sortida.impuls:3
dosi: 2 x 4-5 rep/total des60-90 mant2
# salt-vertical | for nat | inf | 3 | salts
pat: sal
mov: genoll i maluc = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
rpla: vertical
res: pes del cos
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials; flexors de l'espatlla
est: gluti mitjà; abdominals
fas: baixar = excèntrica; impulsar = concèntrica; rebre = excèntrica de turmell, genoll i maluc
pos: dret
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! aterratge estable @aterratge; ses! sense dolor de genoll ni de taló; mat! terra sec i calçat
rel: com esquat; alt salt-horitzontal
var: aprenentatge = Salt baix per aprendre a impulsar i rebre. Objectiu tècnic, no potència >tec; explosiu* = Intenció de velocitat màxima i descans complet. Només prescrit >pot
cap: pot; ate
tr: pot>sortida.impuls:1; pot>viratge.impuls:1L
dosi: prescrita contacte/total des120-180
# salt-horitzontal | for nat | inf | 3 | salts
pat: sal
mov: genoll i maluc = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
rpla: endavant i amunt
res: pes del cos
mot: gluti major; isquiotibials; quàdriceps; bessons i soli
sin: flexors de l'espatlla
est: gluti mitjà; abdominals
fas: carregar = excèntrica; impulsar = concèntrica; rebre = excèntrica de turmell, genoll i maluc
pos: dret
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! aterratge estable @aterratge; tec! salt vertical amb bona recepció @salt-vertical; ses! sense dolor de genoll ni de taló; mat! terra sec i calçat
rel: alt salt-vertical
var: aprenentatge = Salt curt per aprendre a rebre. Objectiu tècnic, no potència >tec; explosiu* = Intenció de velocitat màxima i descans complet. Només prescrit >pot
cap: pot; ate
tr: pot>sortida.impuls:1; pot>viratge.impuls:1L
dosi: prescrita contacte/total des120-180
# dorsal-genolls | est | sup | 1 | estirament-esquena
pat: flx
mov: espatlla = flexió; maluc = flexió; columna toràcica = extensió lleu
pla: sagital
res: pes del cos
mot: cap
est: serrat anterior i musculatura de la cintura escapular, amb control actiu del suport
tei: dorsal ample; rodó major
fas: mantenir = estirament passiu, amb suport actiu suau
pos: quatre grapes, maluc enrere
sup: mans; genolls
obj: flex>
rel: com extensio-paret
cap: mobe
tr: mobe>sortida.fletxa:3
dosi: 1-2 x 20-30 s/total
# quadriceps | est | inf | 1 | estirament-cames
pat: flx
mov: genoll = flexió; maluc = neutre o lleugera extensió
pla: sagital
res: la mà que aguanta el turmell
mot: cap
est: gluti major del costat que s'estira; gluti mitjà de la cama de suport
tei: quàdriceps. El recte femoral creua maluc i genoll, i per això la pelvis compta
fas: mantenir = estirament passiu
pos: dret sobre una cama
sup: un peu; una mà a la paret
obj: flex>
req: mat! suport ferm
rel: com flexor-maluc
cap: mobm
dosi: 1-2 x 20-30 s/cama
# flexor-maluc | est | inf | 2 | estirament-cames
pat: flx
mov: maluc de darrere = extensió; pelvis = inclinació posterior
pla: sagital
res: pes del cos
mot: gluti major de darrere i abdominals, que col·loquen la pelvis
est: gluti mitjà; quàdriceps de davant
tei: iliopsoes; recte femoral i tensor de la fàscia lata, segons la posició
fas: mantenir = estirament amb contracció suau del gluti i els abdominals
pos: mig agenollat
sup: genoll de darrere; peu de davant
obj: flex>
rel: com quadriceps
cap: mobm
tr: mobm>subaquatic.batuda:3
dosi: 1-2 x 20-30 s/costat
# bessons | est | inf | 1 | estirament-cames
pat: flx
mov: turmell = flexió dorsal; genoll = estès o flexionat, segons la variant
pla: sagital
res: pes del cos
mot: cap
est: musculatura del peu; abdominals
tei: bessons, amb el genoll estès; soli, amb el genoll flexionat
fas: mantenir = estirament passiu
pos: dret, una cama enrere
sup: mans a la paret; dos peus
obj: flex>
rel: com genoll-paret
var: genoll-estes* = Bessons. La que ensenya la fitxa i la que té dosi de referència; genoll-flexionat = Soli. Sense dosi pròpia
cap: mobtu
dosi: 1-2 x 20-30 s/cama
# papallona-assegut | est | inf | 1 | estirament-cames
pat: flx
mov: maluc = abducció i rotació externa, en flexió
pla: frontal i transversal
res: pes del segment
mot: cap
est: extensors de la columna
tei: adductors del maluc
fas: mantenir = estirament passiu. Els genolls no s'empenyen
pos: assegut, plantes juntes
sup: pelvis; peus
obj: flex>
rel: com eixugaparabrises
cap: mobm
tr: mobm>brasa.puntada:3
dosi: 1-2 x 20-30 s/total
# isquios-mans | est | inf | 1 | estirament-cames
pat: flx
mov: maluc = flexió mantinguda; genoll = extensió
pla: sagital
res: les mans que aguanten la cuixa
mot: quàdriceps, només en la variant activa
est: abdominals
tei: isquiotibials
fas: mantenir = passiva si aguanten les mans, activa si el genoll l'estira el quàdriceps
pos: panxa amunt
sup: esquena; pelvis; una cama
obj: flex>
rel: alt isquios-cinta
var: assistit* = Les mans aguanten la cuixa. La que té dosi de referència; actiu = El genoll s'estira amb el quàdriceps, sense estirar amb les mans. Sense dosi pròpia
cap: mobm
dosi: 1-2 x 20-30 s/cama
# isquios-cinta | est | inf | 1 | estirament-cames
pat: flx
mov: maluc = flexió mantinguda; genoll = extensió
pla: sagital
res: cinta
mot: cap
est: abdominals
tei: isquiotibials; bessons, si la cinta porta el peu cap a la cara
fas: mantenir = estirament passiu
pos: panxa amunt
sup: esquena; pelvis; una cama
obj: flex>
req: mat cinta en bon estat
rel: alt isquios-mans
cap: mobm
dosi: 1-2 x 20-30 s/cama
# pectoral-terra | est | sup | 1 | estirament-espatlla
pat: flx
mov: espatlla = abducció horitzontal, sense forçar la rotació externa
pla: transversal
res: pes del segment
mot: cap
est: abdominals
tei: pectoral major; deltoide anterior
fas: mantenir = estirament passiu
pos: panxa amunt
sup: esquena; pelvis; peus; braços
obj: flex>
req: ses! sense dolor ni inestabilitat. Amb dubtes, valoració sanitària abans
rel: alt pectoral
cap: mobe
dosi: prescrita s/total
# pectoral | est | sup | 1 | estirament-espatlla
pat: flx
mov: espatlla = abducció horitzontal, sense forçar la rotació externa
pla: transversal
res: pes del cos contra el marc
mot: cap
est: musculatura de la cintura escapular; abdominals
tei: pectoral major; deltoide anterior
fas: mantenir = estirament passiu, sense buscar l'amplitud màxima
pos: dret, avantbraç al marc
sup: dos peus; un avantbraç
obj: flex>
req: ses! necessitat clara comprovada per l'entrenador, sense dolor ni signes d'inestabilitat; mat! marc estable
rel: alt pectoral-terra
cap: mobe
dosi: prescrita s/costat
# brac-creuat | est | sup | 1 | estirament-espatlla
pat: flx
mov: espatlla = adducció horitzontal
pla: transversal
res: l'altre braç
mot: cap
est: musculatura de la cintura escapular
tei: deltoide posterior; teixits posteriors de l'espatlla
fas: mantenir = estirament passiu
pos: dret
sup: dos peus
obj: flex>
req: ses! comprovació individual de l'entrenador, sense dolor ni signes d'inestabilitat
rel: com pectoral
cap: mobe
dosi: prescrita s/braç`;
// «per» sempre diu a què correspon la quantitat. Les repeticions totals de la sèrie es calculen, no es barregen.
const EX_FACTOR={total:1,costat:2,cama:2,peu:2,'braç':2,sentit:2,'posició':2,'cama i sentit':4};
function EX_LLEGEIX(text,desti){for(const b of text.trim().split(/\n(?=# )/)){const L=b.split('\n'),[id,ar,reg,dif,fam]=L[0].slice(2).split(' | '),c={};for(const l of L.slice(1)){const i=l.indexOf(': ');if(i<0||c[l.slice(0,i)])throw Error('Línia incorrecta a '+id+': '+l);c[l.slice(0,i)]=l.slice(i+2)}
 const ll=k=>c[k]&&c[k]!=='cap'?c[k].split('; '):[],par=k=>ll(k).map(x=>{const i=x.indexOf(' = ');return i<0?['',x]:[x.slice(0,i),x.slice(i+3)]}),ra=x=>x.split('-').map(Number),pats=c.pat.split('+'),[op,oc]=c.obj.split('>'),
  d=c.dosi.match(/^(?:prescrita|([\d-]+) x ([\d-]+)) (\w+)\/([^\d]+?)((?: (?:des|mant|exc)[\d-]+)*)$/);if(!d)throw Error('Dosi incorrecta a '+id);const extra=k=>{const m=d[5].match(new RegExp(' '+k+'([\\d-]+)'));return m?ra(m[1]):null},q=d[2]?ra(d[2]):null,F=EX_FACTOR[d[4]];if(!F)throw Error('Per desconegut a '+id+': '+d[4]);
  const pla=c.pla||'',eix=/multiplanar/.test(pla)?['canvia durant el moviment']:Object.keys(EX_EIXOS).filter(k=>pla.toLowerCase().includes(k)).map(k=>EX_EIXOS[k]);
 desti[id]={arees:ar.split(' '),reg,dif:+dif,fam,pat:pats[0],sec:pats.slice(1),mov:par('mov'),pla,eix,rpla:c.rpla||pla,res:ll('res'),motors:ll('mot'),motNota:c.mot==='cap'?'Cap motor: és un estirament':'',sin:ll('sin'),estab:ll('est'),tei:ll('tei'),fases:par('fas'),pos:c.pos,sup:ll('sup'),obj:op,apt:[op,...(oc||'').split(' ').filter(Boolean)],
  req:ll('req').map(x=>{const m=x.match(/^(tec|mat|ses)(!?) (.*?)(?: @([\w-]+))?$/);return{k:m[1],o:!!m[2],t:m[3],ex:m[4]||''}}),rel:ll('rel').map(x=>x.split(' ')),
  vars:par('var').map(([k,x])=>{const m=x.match(/ >([\w ]+)$/);return{id:k.replace('*',''),def:k.endsWith('*'),t:x.replace(/ >[\w ]+$/,''),apt:m?m[1].split(' '):null}}),caps:ll('cap').flatMap(x=>x.split('; ')),
  transf:ll('tr').map(x=>{const[r,g]=x.split(':'),[k,eh]=r.split('>'),[e,h]=eh.split('.'),R=EX_RELACIONS[k+'>'+h];if(!R)throw Error('Relació sense mecanisme: '+r);return{r,c:k,e,h,g:+g[0],sl:g[1]==='L',mec:R[0],abast:R[1],vari:R[2],lim:R[3],f:(R[4]||[]).filter(f=>f!==(h==='impuls'&&e==='sortida'?'viratges':h==='impuls'&&e==='viratge'?'muniz':''))}}),
  dosi:{presc:c.dosi.startsWith('prescrita'),ser:d[1]?ra(d[1]):null,q,u:d[3],per:d[4],tot:q?q.map(n=>n*F):null,des:extra('des'),mant:extra('mant'),exc:extra('exc')}};if(Object.keys(c).some(k=>!'pat mov pla rpla res mot sin est tei fas pos sup obj req rel var cap tr dosi nom tip mira perque com no si atura ang acc dec petits nota'.split(' ').includes(k)))throw Error('Camp desconegut a '+id);desti[id].cru=c}return desti}
EX_LLEGEIX(EX_TEXT_BIO,EX_FITXA_BIO);for(const b of Object.values(EX_FITXA_BIO))delete b.cru;
// Qui la veu, quin permís cal i amb qui es fa, per separat. Cap no en substitueix un altre.
const EX_PERMIS=(f,b)=>({veu:f.grup==='club'?'entrenador':f.petits&&f.aut!=='prescriu'?'tots':'nedador',autoritzacio:f.aut==='autoritza',prescripcio:f.aut==='prescriu',supervisio:f.grup==='club'?'entrenador':'',adultPetits:f.grup!=='club'&&!!f.petits,material:b.req.filter(r=>r.k==='mat'),competencies:b.req.filter(r=>r.k==='tec')});
const EX_PASSOS={'gat-vaca':[0.04,2.29,6.96],'llibre-obert':[0.04,1.71,2.79],'lliscament-paret':[0.04,1.38,2.38],'cercles-maluc':[0.04,1.71,2.46],'eixugaparabrises':[0.04,1.96,5.79],'genoll-paret':[0.04,1.96,4.27],'punta-flex':[0.04,1.62,5.29],'marxa-genolls':[0.04,1.21,3.12],'cercles-bracos':[1.21,1.96,2.71],'balanceig-cames':[0.04,1.54,4.21],'dead-bug':[0.04,1.96,6.12],'bird-dog':[0.04,1.96,6.46],'flexio-escapular':[0.96,0.04,1.62],'esquat':[0.04,2.04,4.19],'pont-glutis':[0.04,1.21,1.88],'puntes-peu':[0.04,1.54,2.79],'dorsal-genolls':[0.04,1.38,2.29],'quadriceps':[0.04,1.38,2.12],'flexor-maluc':[0.04,1.12,2.04],'bessons':[0.04,1.88,3.29],'papallona-assegut':[0.04,1.38,2.29],'extensio-paret':[0.04,1.46,2.29],'gambada-curta':[0.04,1.29,2.04],'w-dret':[0.04,1.12,1.88],'planxa-paret':[0.04,1.54,2.62],'lateral-paret':[0.04,1.54,2.62],'fletxa-paret':[0.04,1.38,2.62],'toc-espatlla-paret':[0.04,1.54,4.54],'rotacio-activa':[0.04,1.21,1.96],'flexions-paret':[0.04,1.96,3.86],'frontissa-paret':[0.04,2.04,4.36],'pectoral-terra':[0.04,1.38,2.38],'isquios-mans':[0.04,1.38,2.29],'extensio-cadira':[0.04,1.38,2.29],'gambada-rotacio':[0.04,2.21,4.04],'obrir-goma':[0.04,1.12,1.88],'planxa-frontal':[0.04,1.12,1.88],'planxa-lateral':[0.04,1.12,1.88],'fletxa-terra':[0.04,1.71,3.04],'antirotacio':[0.04,1.04,1.62],'os':[0.04,1.04,1.96],'t-i-w':[0.04,2.12,6.54],'rotacio-externa':[0.04,1.88,3.21],'flexions':[0.04,1.96,3.77],'rem-goma':[0.04,1.79,3.12],'rem-invertit':[0.04,1.96,3.46],'dominada-ajuda':[0.04,1.38,2.29],'frontissa':[0.04,1.96,4.19],'gambada-enrere':[0.04,2.46,5.04],'adductors-pilota':[0.04,1.54,4.36],'aterratge':[0.04,1.21,1.96],'salt-vertical':[1.38,2.38,4.46],'salt-horitzontal':[1.38,2.46,4.46],'pectoral':[0.04,1.21,1.96],'isquios-cinta':[0.04,1.38,2.29],'brac-creuat':[0.04,1.21,1.96]};
if(typeof module!=='undefined')module.exports={AREES:EX_AREES,REGIONS:EX_REGIONS,PATRONS:EX_PATRONS,EIXOS:EX_EIXOS,LLIGAMS:EX_LLIGAMS,ESTILS:EX_ESTILS,HABILITATS:EX_HABILITATS,CAPACITATS:EX_CAPACITATS,GRAUS:EX_GRAUS,GRAUS_DEF:EX_GRAUS_DEF,ABAST:EX_ABAST,FONTS:EX_FONTS,RELACIONS:EX_RELACIONS,BIO:EX_FITXA_BIO,PASSOS:EX_PASSOS,FACTOR:EX_FACTOR,PERMIS:EX_PERMIS,llegeix:EX_LLEGEIX};
