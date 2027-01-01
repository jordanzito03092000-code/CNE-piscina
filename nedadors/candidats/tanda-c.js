// Tanda C: PROPOSTA per a la revisió de Nereu. Autoritzat preparar-la el 31/12/2026. Cap fitxa no està acceptada, cap no té animació i cap dosi no està signada.
// Sis prioritats del dictamen: esquat unilateral assistit, tracció horitzontal i vertical, frontissa amb resistència externa, antiinclinació, rotació externa a diferents alçades, i coordinació pròpia de natació.
// Què no hi ha, perquè seria repetir: rem i dominada amb goma, antirotació dreta, planxa lateral i gambades ja són al catàleg.
// Cap pantalla les carrega. Format: llegeix.js i exercicis-bio.js.
module.exports=require('./llegeix.js')(`# esquat-una-cama | for | inf | 3 | esquats
nom: Esquat a una cama, assistit
tip: Nova
mira: esquat
perque: Les gambades reparteixen el pes entre dues cames. Aquí en treballa una, i el seient i la mà posen el límit.
pat: esq+uni
mov: maluc = flexió i extensió; genoll = flexió i extensió; turmell = flexió dorsal i plantar
pla: sagital
for: gravetat, vertical cap avall
stb: evitar que la pelvis caigui o que el genoll se'n vagi endins, al pla frontal
res: pes del cos, menys l'ajuda de la mà
par: alçada del seient, individual per a cada nedador; ajuda de la mà; durada de la baixada
imp: el peu de suport empeny el terra avall; la mà prem el suport només si cal
rea: el terra empeny el peu amunt; el suport ajuda la mà
dsp: el maluc va enrere fins al seient i torna
mot: quàdriceps; gluti major
sin: adductor major; isquiotibials
est: gluti mitjà; soli i altres músculs del turmell; abdominals
fas: baixar = excèntrica; tocar el seient = pausa sense deixar-s'hi caure; pujar = concèntrica
pos: dret, davant d'un suport ferm
sup: un peu; una mà
obj: tec>fg
req: tec! esquat ben fet @esquat; tec! gambada enrere estable amb les dues cames @gambada-enrere; ses! cap molèstia de genoll; mat! seient i suport de la mà que no es mouen
rel: reg esquat; com gambada-enrere
var: seient* = Baixa fins a un seient alt i torna, amb la mà a punt [1-2 x 5-6 rep/cama des60]; ma = Mà sempre al suport i recorregut curt, sense seient
vac: seient = entrenador 3; ma = entrenador 2
vcom: ma = Dempeus sobre una cama, amb la mà en un suport ferm. / Baixa poc, amb el maluc enrere. / Empeny amb el peu i torna. La mà acompanya.
cap: fcam; eq
tr: fcam>sortida.impuls:3; fcam>viratge.impuls:3
dosi: 1-2 x 5-6 rep/cama des60
nota: L'esquat a una cama fins a baix i sense ajuda no hi és. Si dues cames no surten igual, l'entrenador ho mira. No és un diagnòstic.
com: Dempeus sobre una cama, d'esquena al seient i amb la mà a punt. / Porta el maluc enrere fins a tocar-lo, sense deixar-te caure. / Empeny amb tot el peu i torna dret.
no: Deixar-se caure al seient o que el genoll se'n vagi endins.
si: Toques el seient sense soroll i tornes sense impuls.
atura: Dolor de genoll o de maluc, o si perds l'equilibri.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Cal decidir si el toc al seient ha de ser obligatori i si «mà al suport» ha de ser la primera opció.
# rem-una-ma | for | sup | 2 | rems
nom: Rem amb una mà
tip: Nova
mira: rem-goma
perque: Els rems del catàleg es fan amb les dues mans. Amb una, el tronc ha d'evitar el gir mentre el braç estira.
pat: tra+aro
mov: espatlla = extensió; colze = flexió i extensió; escàpula = retracció i protracció; columna = posició estable
pla: sagital i transversal
for: la goma, en la seva direcció, cap a l'ancoratge. Amb un pes, la gravetat, vertical cap avall
stb: evitar que el tronc giri cap a la mà que treballa, al pla transversal
res: goma, o un pes lliure
par: tensió de la goma o pes, triats per l'entrenador; suport de l'altra mà; pausa al final
imp: la mà estira la goma o el pes cap al cos
rea: la goma o el pes estiren la mà en sentit contrari; el terra i el suport aguanten el cos
dsp: la mà va cap a les costelles i torna; el tronc no gira
mot: dorsal ample; romboides i trapezi mitjà; bíceps i braquial, que dobleguen el colze
sin: deltoide posterior; rodó major
est: oblics; extensors de la columna; manegot dels rotadors
fas: estirar = concèntrica; tornar = excèntrica; tronc = predomini isomètric
pos: dret, de cara a l'ancoratge
sup: dos peus; mà al suport, en la variant amb pes
obj: fg>tec
req: tec! rem amb goma i les dues mans, controlat @rem-goma; ses! cap molèstia d'espatlla; mat! goma i ancoratge, o pes i banc, comprovats
rel: reg rem-goma; com antirotacio; com rem-invertit; com rem-inclinat
var: goma* = Dret, amb goma [2 x 6-8 rep/braç des60]; pes = Amb un pes i l'altra mà en un suport. El pes el tria l'entrenador
vac: goma = entrenador 2; pes = prescriu 2
vcom: pes = Una mà al suport, esquena llarga i pes a l'altra mà. / Porta el colze enrere, a prop de les costelles: l'omòplat acompanya el braç. / Torna a poc a poc fins a estirar el braç.
cap: ftra; rot
tr: ftra>crol.traccio:3; rot>crol.rotacio:3
dosi: 2 x 6-8 rep/braç des60
nota: Semblar-se a un braç de crol no fa que hi passi. És força general.
com: De cara a l'ancoratge, goma en una mà i peus ferms. / Porta el colze enrere, a prop de les costelles: l'omòplat acompanya el braç. / Torna a poc a poc, sense que el pit giri.
no: Girar el tronc per acabar l'estirada.
si: El pit mira endavant tota l'estona.
atura: Dolor d'espatlla, de colze o d'esquena.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Progressió de tracció horitzontal. La variant amb pes va només prescrita, i el pes no surt d'enlloc més que de l'entrenador.
# traccio-vertical | for | sup | 2 | dominades
nom: Tracció vertical amb goma
tip: Nova
mira: dominada-ajuda
perque: Entre el rem i la barra no hi ha cap pas. Aquest ensenya a estirar des de dalt sense haver d'aguantar el cos.
pat: tra+esc
mov: espatlla = extensió i adducció; colze = flexió i extensió; escàpula = rotació inferior i depressió en estirar, rotació superior i elevació en tornar
pla: frontal i sagital
for: la goma, en la seva direcció, cap a l'ancoratge de dalt, a més de la gravetat
stb: evitar que la lumbar s'arquegi, al pla sagital
res: goma
par: tensió de la goma, triada per l'entrenador; agafada; durada de la tornada
imp: les mans estiren la goma avall
rea: la goma estira les mans amunt, cap a l'ancoratge; el terra aguanta els genolls
dsp: les mans baixen fins a l'alçada de les espatlles i tornen amunt
mot: dorsal ample; rodó major; bíceps, braquial i braquioradial
sin: romboides; trapezi mitjà i inferior; pectoral major
est: abdominals; manegot dels rotadors
fas: estirar = concèntrica; tornar = excèntrica
pos: agenollat, de cara a l'ancoratge alt
sup: genolls
obj: fg>tec
req: tec! rem amb goma controlat @rem-goma; tec braços amunt sense arquejar l'esquena @elevacio-bracos; ses! cap molèstia d'espatlla; mat! ancoratge alt i goma comprovats abans de cada sessió
rel: pro dominada-ajuda; com rem-goma; com penjada-activa
cap: ftra; esc
tr: ftra>crol.traccio:3; ftra>papallona.traccio:3
dosi: 2 x 6-8 rep/total des60
com: Agenollat, goma ben ancorada a dalt i braços llargs. / Porta els colzes avall, cap als costats. / Torna amunt a poc a poc, sense arquejar l'esquena.
no: Tirar el cos enrere per baixar més la goma.
si: Les costelles i la pelvis no es mouen.
atura: Dolor d'espatlla o de colze, o formigueig.
ang: De costat / De cara
acc: entrenador
petits: no
dec: PROPOSTA. Pas previ a la dominada amb ajuda. L'ancoratge alt és el punt crític, i es comprova cada sessió.
# penjada-activa | for esc | sup | 2 | dominades
nom: Penjada a la barra, passiva i activa
tip: Nova
mira: dominada-ajuda
perque: Ensenya a moure els omòplats penjat, amb els colzes estirats, abans de fer cap dominada.
pat: esc+tra
mov: escàpula = depressió i rotació inferior en activar, elevació i rotació superior en tornar; colze = extensió mantinguda
pla: frontal
for: gravetat, vertical cap avall
stb: evitar el balanceig, al pla sagital
res: pes del cos, menys el que aguanten els peus
par: quant de pes aguanten els peus; durada; agafada
imp: les mans estiren la barra avall
rea: la barra aguanta les mans amunt; el suport empeny els peus amunt
dsp: el cos puja uns centímetres amb els colzes estirats i torna
mot: trapezi inferior; pectoral menor; dorsal ample
sin: serrat anterior; rodó major
est: flexors dels dits; manegot dels rotadors; abdominals
fas: activar = concèntrica; tornar = excèntrica
pos: penjat d'una barra
sup: mans a la barra; peus al suport
obj: tec>
req: ses! cap molèstia ni antecedent de luxació d'espatlla sense revisar; tec! rem invertit controlat @rem-invertit; mat! barra i suport dels peus comprovats, i terra lliure a sota
rel: com dominada-ajuda; com traccio-vertical; pro dominada-baixada
cap: esc; ftra
dosi: 1-2 x 4-6 rep/total des60
nota: Els peus aguanten una part del pes. Penjar-se amb tot el pes o molta estona no hi és.
com: Mans a la barra, peus al suport i colzes estirats. / Allunya les espatlles de les orelles, uns centímetres. / Torna a poc a poc, sense deixar-te anar.
no: Doblegar els colzes o balancejar-se.
si: Només es mouen els omòplats.
atura: Dolor o sensació d'inestabilitat a l'espatlla, formigueig o si l'agafada falla.
ang: De darrere / De costat
acc: entrenador
petits: no
dec: PROPOSTA. Sense transferència directa: és un pas previ a la barra. L'antecedent d'inestabilitat el tanca fins que algú qualificat el miri.
# dominada-baixada | for | sup | 3 | dominades
nom: Baixada de dominada controlada
tip: Nova
mira: dominada-ajuda
perque: Només la baixada. S'hi puja amb els peus, i s'aprèn a frenar el cos sencer.
pat: tra+esc
mov: espatlla = abducció o flexió, segons l'agafada; colze = extensió; escàpula = rotació superior i elevació
pla: frontal o sagital, segons l'agafada
for: gravetat, vertical cap avall
stb: evitar el balanceig, al pla sagital
res: pes del cos, amb els peus a punt per ajudar
par: durada de la baixada; ajuda dels peus; agafada
imp: les mans estiren la barra avall per frenar
rea: la barra aguanta les mans amunt i frena la baixada
dsp: el cos baixa recte fins a estirar els braços
mot: dorsal ample; rodó major; bíceps, braquial i braquioradial
sin: romboides; trapezi mitjà i inferior; pectoral major
est: manegot dels rotadors; abdominals
fas: baixar = excèntrica; pujar amb els peus = es torna a dalt sense estirar
pos: penjat d'una barra
sup: mans a la barra; peus al suport per pujar
obj: fg>tec
req: tec! penjada activa controlada @penjada-activa; tec! dominada amb ajuda sense balanceig @dominada-ajuda; ses! cap molèstia d'espatlla ni de colze; mat! barra i graó comprovats, i terra lliure a sota
rel: reg penjada-activa; com dominada-ajuda
cap: ftra
tr: ftra>crol.traccio:3; ftra>papallona.traccio:3
dosi: prescrita rep/total des90
nota: Una repetició és una baixada. Poc volum i lluny d'una competició: el treball excèntric pot deixar adoloriment.
com: Puja amb els peus fins a tenir la barbeta sobre la barra. / Baixa a poc a poc, igual de lent fins al final. / Recolza els peus i torna a pujar amb les cames.
no: Deixar-se caure a l'última part.
si: La baixada no s'accelera.
atura: Quan ja no pots frenar, o amb dolor d'espatlla o de colze.
ang: De darrere / De costat
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Només prescrita i supervisada. Es para quan ja no es frena. No es busca la fallada.
# frontissa-carrega | for | inf | 3 | frontissa
nom: Frontissa de maluc amb resistència
tip: Nova
mira: frontissa
perque: El catàleg ensenya el gest amb un pal, sense càrrega. Aquí s'hi afegeix resistència quan el gest ja és bo.
pat: fro
mov: maluc = flexió i extensió; genoll = lleugerament flexionat; columna = posició estable
pla: sagital
for: gravetat, vertical cap avall, sobre el tronc i el pes. Amb goma, també la goma, en la seva direcció
stb: columna llarga, al pla sagital
res: pes lliure, o goma
par: resistència, triada per l'entrenador; recorregut; durada de la baixada
imp: els peus empenyen el terra avall; les mans aguanten el pes o la goma
rea: el terra empeny els peus amunt; el pes o la goma estiren les mans avall
dsp: el maluc va enrere i torna endavant, amb el pes a prop de les cames
mot: isquiotibials; gluti major
sin: adductor major
est: extensors de la columna; abdominals; dorsal ample; flexors dels dits
fas: portar el maluc enrere = excèntrica; tornar = concèntrica
pos: dret, amb el pes davant de les cuixes
sup: dos peus
obj: fg>tec
req: tec! frontissa amb el pal i l'esquena llarga @frontissa; ses! cap molèstia d'esquena; mat! pes o goma comprovats i terra sec
rel: reg frontissa; com pont-glutis
var: goma* = Goma sota els peus i agafada amb les mans; pes = Un pes agafat amb les dues mans, a prop de les cames
vac: goma = prescriu 3; pes = prescriu 3
vcom: pes = Peus a l'amplada del maluc i el pes a prop de les cuixes. / Porta el maluc enrere, amb el pes a tocar de les cames. / Empeny el terra i torna dret, sense tirar-te enrere.
cap: pfro; fcam
tr: pfro>sortida.impuls:3
dosi: prescrita rep/total des90
nota: L'entrenador escriu la resistència i si per a aquell nedador és lleugera, moderada o elevada. L'app no en proposa cap.
com: Trepitja la goma amb els dos peus i agafa-la amb els braços llargs. / Porta el maluc enrere, amb l'esquena llarga. / Empeny el terra i torna dret, sense tirar-te enrere.
no: Arrodonir l'esquena o convertir-ho en un esquat.
si: El maluc va enrere i l'esquena no canvia.
atura: Dolor d'esquena, o quan l'esquena deixa d'estar llarga.
ang: De costat / En diagonal
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Prescripció i supervisió a les dues variants. Cap dosi ni cap pes per defecte.
# transport-un-costat | for | core | 2 | antiinclinacio
nom: Transport amb un pes a un costat
tip: Nova
mira: planxa-lateral
perque: La planxa lateral es fa a terra i quiet. Aquí el tronc evita inclinar-se dret i caminant.
pat: lat+loc
mov: columna i pelvis = posició estable; maluc, genoll i turmell = els de caminar
pla: sagital, les cames
for: gravetat, vertical cap avall, sobre el cos i el pes
stb: evitar que el tronc s'inclini cap al pes, al pla frontal
res: pes lliure a una mà
par: pes, triat per l'entrenador; distància; velocitat de la marxa
imp: els peus empenyen el terra avall; la mà aguanta el pes
rea: el terra empeny els peus amunt; el pes estira la mà avall
dsp: el cos avança sense inclinar-se
mot: cap recorregut del tronc. Oblics i quadrat lumbar del costat contrari al pes mantenen la línia
est: gluti mitjà; extensors de la columna; flexors dels dits; trapezi
fas: aguantar el pes = predomini isomètric del tronc; caminar = concèntrica i excèntrica de les cames
pos: dret, un pes a una mà
sup: un peu o dos, alternant
obj: iso>tec
req: tec! planxa lateral amb bona línia @planxa-lateral; ses! cap molèstia d'esquena; mat! pes amb bona agafada, terra sec i calçat
rel: com planxa-lateral; com antirotacio; pro marxa-pes
var: parat* = Dret i parat, el pes a una mà; caminant = Caminant a poc a poc. Pes i distància, de l'entrenador
vac: parat = prescriu 1; caminant = prescriu 2
vcom: caminant = Dret, amb el pes a una mà i l'espatlla quieta. / Camina a poc a poc, amb passes normals. / Para, deixa el pes doblegant les cames i canvia de mà.
cap: tronc
tr: tronc>crol.tronc:3
dosi: prescrita s/costat des60
nota: El pes el tria l'entrenador. L'app no en proposa cap.
com: Dret, amb el pes a una mà i l'espatlla quieta. / Fes-te llarg i no t'inclinis cap a cap costat. / Deixa el pes doblegant les cames i canvia de mà.
no: Inclinar-se cap al costat contrari per compensar.
si: De cara, les dues espatlles es veuen a la mateixa alçada.
atura: Dolor d'esquena, o si l'agafada o la postura fallen.
ang: De cara / De costat
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Amb pes, només prescrit i amb l'entrenador (Nereu, 31/12/2026). La versió quieta és el pas previ de la marxa amb un pes a un costat. Lluny de l'aigua i amb calçat.
# rotacio-alcades | for | sup | 3 | rotadors-externs
nom: Rotació externa a diferents alçades
tip: Variant
mira: rotacio-externa
perque: Mateix gest amb goma, amb el colze a alçades diferents.
pat: rot+esc
mov: espatlla = rotació externa amb el braç a diferents graus d'abducció
pla: transversal amb el colze baix; sagital amb el colze a l'alçada de l'espatlla
eix: espatlla = longitudinal de l'húmer, local
for: la goma, en la seva direcció, cap a l'ancoratge, a més de la gravetat
stb: tronc i escàpula quiets
res: goma
par: alçada del colze, individual; tensió de la goma; recorregut
imp: la mà estira la goma en el sentit del gir
rea: la goma estira la mà cap a l'ancoratge; el terra empeny els peus amunt
dsp: l'avantbraç gira i torna
mot: infraespinós; rodó menor
est: trapezi mitjà i inferior; serrat anterior; deltoide
fas: obrir = concèntrica; tornar = excèntrica
pos: dret
sup: dos peus
obj: tec>fg
req: tec! rotació externa amb goma i colze al costat @rotacio-externa; tec! cactus actiu controlat, sense goma @cactus-actiu; ses! cap molèstia d'espatlla; mat! goma i ancoratge comprovats
rel: reg rotacio-externa; reg cactus-actiu
var: mig* = Colze a mitja alçada, per sota de l'espatlla; alt = Colze a l'alçada de l'espatlla
vac: mig = prescriu 3; alt = prescriu 3
cap: frot
dosi: prescrita rep/braç
nota: Primer una alçada. Passar a l'altra ho decideix l'entrenador, no l'app.
com: Goma suau i ben ancorada. / Colze quiet a l'alçada que t'han dit. / Obre fins on controlis i torna lent.
no: Pujar el colze o l'espatlla per acabar el gest.
si: Només gira el braç.
atura: Dolor, inestabilitat o formigueig.
ang: De cara / De costat
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Nereu la va ajornar a la tanda A i la prioritza per a la tanda C el 31/12/2026. Ara té dues alçades, cadascuna amb la seva validació. Sense dosi ni relació amb la tracció.
# gir-fletxa | nat for | core | 2 | fletxa
nom: Gir en bloc en fletxa
tip: Nova
mira: fletxa-terra
perque: Les fletxes del catàleg són quietes. Aquí el cos gira sencer sense perdre la línia.
pat: fta+aro
mov: cos sencer = rotació en bloc; espatlla = flexió mantinguda; columna i maluc = posició estable
pla: transversal
eix: cos sencer = longitudinal del cos, local
for: gravetat, vertical cap avall
stb: evitar que el tronc es torci o que la lumbar s'arquegi
res: pes del cos
par: velocitat del gir; posició dels braços; quant de gir es fa
imp: el cos prem el terra avall i una mica de costat per girar
rea: el terra empeny el cos amunt i en sentit contrari
dsp: el cos roda de panxa amunt a costat, i torna
mot: oblics; flexors del maluc i gluti major, segons el moment del gir
est: transvers i recte de l'abdomen; extensors de la columna; serrat anterior; adductors
fas: girar = concèntrica i excèntrica petites, repartides; línia del cos = predomini isomètric
pos: panxa amunt, braços en fletxa
sup: esquena; costat del cos
obj: tec>
req: tec! fletxa a terra amb la lumbar quieta @fletxa-terra; ses cap molèstia d'espatlla amb els braços amunt; mat superfície tova i espai lliure al voltant
rel: com fletxa-terra
var: bracos-pit = Braços creuats al pit, per aprendre a girar en bloc; fletxa* = Braços en fletxa, fins a quedar de costat [1-2 x 4-6 rep/total des30-60]
vac: bracos-pit = autoritza 1; fletxa = autoritza 2
vcom: bracos-pit = Panxa amunt, braços creuats al pit i cames juntes. / Gira fins a quedar de costat, tot alhora. / Atura't un moment i torna sense torçar-te.
cap: coor; tronc
tr: tronc>viratge.fletxa:3
dosi: 1-2 x 4-6 rep/total des30-60
nota: Es respira normal tota l'estona. Una repetició és anar a un costat i tornar; se'n fan les mateixes a cada banda.
com: Panxa amunt, braços en fletxa i cames juntes. / Gira fins a quedar de costat, tot alhora. / Atura't un moment i torna sense torçar-te.
no: Començar el gir amb les espatlles i deixar les cames enrere.
si: Mans, maluc i peus giren alhora.
atura: Dolor d'espatlla o d'esquena, o mareig.
ang: Des dels peus / De costat
acc: autoritza
petits: no
dec: PROPOSTA. Control del cos en gir, amb relació possible amb la sortida de la paret després del viratge. Cal veure-ho a l'aigua: fer-ho bé a terra no ho garanteix.`);
