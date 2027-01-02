// Tanda E: força reactiva i frenada. Encàrrec de Nereu i de l'entrenador responsable del 2/1/2027: autoritzada com a concepte per al repertori dels entrenadors.
// Falta validar cada fitxa, la visualització i el protocol. Cap dosi no està signada i cap nedador no les veu. Format: llegeix.js.
// Cicle ràpid: el múscul s'estira i s'escurça de seguida, sense pausa. Si hi ha pausa, ja no és això, i la fitxa ho diu.
const REQ='ses! descansat i sense dolor de genoll, de taló, de turmell ni d\'esquena; mat! terra sec, pla i una mica tou, i calçat',FI=`ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Nereu, 2/1/2027: autoritzada com a concepte. Falta validar la fitxa, l'animació i el protocol.`;
const T=require('./llegeix.js')(`# impuls-frenada | for | inf | 2 | salts
nom: Impuls curt i frenada
tip: Nova
mira: aterratge
perque: Ensenya a frenar bé abans de rebotar. Cada salt s'acaba amb una parada.
pat: sal+esq
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
for: gravetat, vertical cap avall, i la inèrcia del cos que avança
stb: genolls i turmells en rebre, al pla frontal
res: pes del cos
par: distància del salt; estona de parada; nombre de contactes
imp: en impulsar, els peus empenyen el terra avall i enrere. En rebre, avall i endavant, per frenar
rea: en impulsar, el terra empeny els peus amunt i endavant. En rebre, amunt i enrere, i frena el cos
dsp: el cos fa un salt curt endavant, es para, torna enrere i es para
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials
est: gluti mitjà; abdominals
fas: impulsar = concèntrica; rebre = excèntrica de turmell, genoll i maluc; parada = isomètrica curta
pos: dret, peus a l'amplada del maluc
sup: dos peus, amb fase de vol
obj: tec>pot
req: tec! frenada des de puntetes estable @aterratge; tec! esquat ben fet @esquat; ${REQ}
rel: reg aterratge; pro salts-seguits; pro salts-laterals; com salt-horitzontal
cap: ate; pot
tr: ate>viratge.impuls:3
dosi: prescrita contacte/total des90-120
nota: La parada es veu: dos segons quiet, respirant. Amb aquesta pausa no és cap rebot ni treball reactiu, i és el que ha de venir abans.
com: Salt curt endavant amb els dos peus. / Cau tou i queda't quiet. / Salta enrere fins on eres i torna a parar.
no: Fer un segon saltet per no caure, o deixar que els genolls s'ajuntin.
si: Et quedes clavat sense moure els peus.
atura: Quan calen passes per equilibrar-te, el soroll puja o alguna cosa fa mal.
${FI}
# rebots-turmell | for | inf | 3 | salts
nom: Rebots de turmell
tip: Nova
mira: bessons
perque: Ensenya un contacte curt i elàstic. Els turmells fan gairebé tota la feina.
pat: sal
mov: turmell = flexió plantar ràpida i flexió dorsal petita en tocar; genoll i maluc = gairebé quiets, sense bloquejar
pla: sagital
for: gravetat, vertical cap avall
stb: turmells, al pla frontal; tronc, al sagital
res: pes del cos
par: alçada del rebot; durada del contacte, a ull i per l'oïda; nombre de contactes
imp: el davant dels peus empeny el terra avall, de pressa
rea: el terra empeny els peus amunt
dsp: el cos puja uns centímetres i torna al mateix lloc
mot: bessons i soli
sin: peroneals; tibial posterior; quàdriceps
est: gluti mitjà; abdominals
fas: tocar = excèntrica molt curta; marxar del terra = concèntrica ràpida, sense pausa entremig
pos: dret, peus a l'amplada del maluc, genolls una mica flexionats
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! frenada amb parada, tres vegades seguides @impuls-frenada; tec! puntes de peu amb control @puntes-peu; ${REQ}
rel: reg puntes-peu; com salts-seguits
cap: pot; ate
tr: pot>viratge.impuls:3
dosi: prescrita contacte/total des120-180
nota: Exercici de cicle ràpid. L'entrenador compta tots els contactes. No es fa dins d'un circuit ni cansat. Al viratge, els peus estan més estona a la paret: que hi ajudi és una hipòtesi.
com: Dret, alt i amb els genolls una mica flexionats. / Rebota baix, tocant amb el davant dels peus. / Toca i marxa de seguida, sense soroll.
no: Doblegar molt els genolls, picar amb els talons o buscar alçada.
si: Sona fluix i cada rebot és igual que l'anterior.
atura: Quan el contacte s'allarga, sona més fort o el taló cau. Dolor de taló, de bessó o de tibia.
${FI}
# salts-seguits | for | inf | 3 | salts
nom: Salts verticals seguits i baixos
tip: Nova
mira: salt-vertical
perque: Uneix l'aterratge i l'impuls següent, amb poca alçada.
pat: sal
mov: turmell, genoll i maluc = flexió curta en rebre i extensió ràpida en impulsar
pla: sagital
for: gravetat, vertical cap avall
stb: genolls i turmells en rebre, al pla frontal
res: pes del cos
par: alçada; quant es dobleguen els genolls; nombre de contactes
imp: els peus empenyen el terra avall, per frenar i de seguida per pujar
rea: el terra empeny els peus amunt
dsp: el cos puja i torna al mateix lloc, unes quantes vegades seguides
mot: quàdriceps; gluti major; bessons i soli
sin: isquiotibials
est: gluti mitjà; abdominals
fas: rebre = excèntrica curta; impulsar = concèntrica ràpida, sense pausa; últim contacte = frena i para
pos: dret, peus a l'amplada del maluc
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! salt vertical amb bona recepció @salt-vertical; tec! frenada amb parada, tres vegades seguides @impuls-frenada; tec rebots de turmell curts i silenciosos @rebots-turmell; ${REQ}
rel: reg impuls-frenada; com salt-vertical; com rebots-turmell; com salts-laterals
cap: pot; ate
tr: pot>viratge.impuls:3; pot>sortida.impuls:3
dosi: prescrita contacte/total des120-180
nota: Exercici de cicle ràpid si el contacte és curt. Si entre salt i salt hi ha una parada, és un altre exercici: el salt vertical repetit. L'últim aterratge sempre es frena.
com: Salta baix, amunt i al mateix lloc. / Quan toques, torna a empènyer de seguida. / A l'últim, frena i queda't quiet.
no: Buscar cada vegada més alçada o enfonsar-te entre salt i salt.
si: Tots els salts s'assemblen i caus sempre al mateix lloc.
atura: Quan et desplaces, els genolls s'ajunten o el contacte s'allarga.
${FI}
# salts-laterals | for | inf | 3 | salts
nom: Salts laterals controlats
tip: Nova
mira: salt-vertical
perque: Fa treballar la frenada i l'impuls de costat, que els altres salts no toquen.
pat: sal
mov: maluc i genoll = flexió i extensió; maluc = abducció i adducció per empènyer de costat; turmell = flexió plantar en impulsar i flexió dorsal en rebre
pla: frontal i sagital
for: gravetat, vertical cap avall, i la inèrcia del cos que va de costat
stb: genolls i turmells en rebre, al pla frontal
res: pes del cos
par: amplada del salt; amb parada o seguits; nombre de contactes
imp: els peus empenyen el terra avall i cap al costat contrari on es va
rea: el terra empeny els peus amunt i cap al costat on es va
dsp: el cos va d'un costat a l'altre de la línia, baix
mot: gluti major; gluti mitjà; quàdriceps
sin: bessons i soli; adductors
est: abdominals i oblics; peroneals
fas: impulsar = concèntrica; rebre = excèntrica; parada, si n'hi ha = isomètrica curta
pos: dret, al costat d'una línia pintada a terra
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! frenada amb parada, tres vegades seguides @impuls-frenada; tec! salt vertical amb bona recepció @salt-vertical; ${REQ}
rel: reg impuls-frenada; com salts-seguits
var: parada* = Salt i parada a cada costat. Aprens a frenar >tec; seguits = D'un costat a l'altre sense parar, baix i curt >pot
vac: parada = prescriu 2; seguits = prescriu 3
vcom: seguits = Salts baixos i curts, amb els dos peus alhora. / Quan toques, torna de seguida cap a l'altre costat. / A l'últim, frena i queda't quiet.
cap: ate; pot
dosi: prescrita contacte/total des90-180
nota: La línia és a terra: no se salta cap tanca ni cap objecte. Nedant no hi ha un gest semblant, i per això no s'hi escriu cap transferència.
com: Salt curt de costat, amb els dos peus. / Cau amb el genoll mirant on miren els peus. / Para, respira i torna cap a l'altre costat.
no: Deixar que el genoll de fora vagi cap endins o que el tronc es tombi.
si: El cos para damunt dels peus.
atura: Quan el turmell balla, el genoll va endins o saltes més ample per guanyar.
${FI}`);
module.exports={...T,FORA:[]};
