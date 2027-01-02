// Tanda E: força reactiva i frenada. Encàrrec de Nereu i de l'entrenador responsable del 2/1/2027: autoritzada com a concepte per al repertori dels entrenadors.
// Falta validar cada fitxa, la visualització i el protocol. Cap dosi no està signada i cap nedador no les veu. Format: llegeix.js.
// Cap prerequisit obliga a passar per una altra fitxa reactiva: hi ha un ordre habitual, no una escala. Qui hi accedeix ho decideix l'entrenador.
// Cicle ràpid: el múscul s'estira i s'escurça de seguida, sense pausa. Si hi ha pausa, ja no és això, i la fitxa ho diu.
const REQ='ses! descansat i sense dolor de genoll, de taló, de turmell ni d\'esquena; mat! terra sec, pla i una mica tou, i calçat',FI=`ang: De costat / De cara
acc: prescriu; entrenador
petits: no
dec: PROPOSTA. Nereu, 2/1/2027: fitxa corregida segons el seu dictamen. Falta que vegi l'animació en moviment i que l'entrenador responsable validi fitxa i dosi.`;
const T=require('./llegeix.js')(`# impuls-frenada | for | inf | 2 | salts
nom: Impuls curt i frenada
tip: Nova
mira: aterratge
perque: Ensenya a controlar l'aterratge i a desaccelerar. No és un exercici reactiu.
pat: sal+esq
mov: maluc i genoll = flexió i extensió; turmell = flexió plantar en impulsar i flexió dorsal en rebre; espatlla = impuls de braços
pla: sagital
for: gravetat, vertical cap avall, i la inèrcia del cos que avança
stb: genolls i turmells en rebre, al pla frontal
res: pes del cos
par: distància del salt; nombre de contactes
imp: en impulsar, els peus empenyen el terra avall i enrere. En rebre, avall i endavant, per frenar
rea: en impulsar, el terra empeny els peus amunt i endavant. En rebre, amunt i enrere, i frena el cos
dsp: el cos fa un salt curt endavant, es para i torna caminant al lloc d'on ha sortit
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
var: davant* = Salt endavant, frena i torna caminant >tec; enrere = Endavant i enrere, parant a cada salt >tec
vac: davant = prescriu 2; enrere = prescriu 3
vcom: enrere = Salt curt endavant i queda't quiet. / Salta enrere fins on eres, mirant endavant. / Para una altra vegada.
dosi: prescrita contacte/total des60-120
nota: Amb la parada no hi ha cap rebot: es treballa l'aterratge. El salt enrere és una variant posterior, quan la frenada endavant ja és estable. Per familiaritzar-s'hi, la taula de «Metodologia CNE».
com: Salt curt endavant amb els dos peus. / Cau tou i queda't quiet. / Recol·loca't caminant i torna a començar.
no: Fer un segon saltet per no caure, o deixar que els genolls s'ajuntin.
si: Et quedes clavat sense moure els peus.
atura: Quan calen passes per equilibrar-te, el soroll puja o alguna cosa fa mal.
${FI}
# rebots-turmell | for | inf | 3 | salts
nom: Rebots de turmell
tip: Nova
mira: bessons
perque: Ensenya a tocar i tornar a empènyer amb elasticitat, sobretot amb els turmells.
pat: sal
mov: turmell = flexió dorsal en tocar i flexió plantar en empènyer; genoll i maluc = acompanyen una mica, sense bloquejar
pla: sagital
for: gravetat, vertical cap avall
stb: turmells, al pla frontal; tronc, al sagital
res: pes del cos
par: alçada del rebot; durada del contacte, a ull i per l'oïda; nombre de contactes
imp: els peus empenyen el terra avall, sobretot amb la part de davant
rea: el terra empeny els peus amunt
dsp: el cos puja uns centímetres i torna al mateix lloc
mot: bessons i soli
sin: peroneals; tibial posterior; quàdriceps
est: gluti mitjà; abdominals
fas: tocar = excèntrica molt curta; marxar del terra = concèntrica ràpida, sense pausa entremig
pos: dret, peus a l'amplada del maluc, genolls una mica flexionats
sup: dos peus, amb fase de vol
obj: pot>tec
req: tec! aterratge estable @aterratge; tec puntes de peu amb control @puntes-peu; ${REQ}
rel: reg puntes-peu; com salts-seguits
cap: pot; ate
tr: pot>viratge.impuls:3
dosi: prescrita contacte/total des60-120
nota: Exercici d'estirament i escurçament. L'entrenador compta tots els contactes, també els de la resta de la sessió. No es fa dins d'un circuit ni cansat. Al viratge, els peus estan més estona a la paret: que hi ajudi és una hipòtesi.
com: Dret i amb els genolls solts. / Rebota baix, toca suaument i torna a empènyer. / Si el taló toca una mica, no passa res.
no: Posar els genolls rígids, picar fort amb els talons o buscar alçada.
si: Sona fluix i cada rebot és igual que l'anterior.
atura: Quan els rebots ja no s'assemblen o sonen més fort. Dolor de taló, de bessó o de tíbia.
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
req: tec! aterratge estable @aterratge; tec salt vertical amb bona recepció @salt-vertical; ${REQ}
rel: reg impuls-frenada; com salt-vertical; com rebots-turmell; com salts-laterals
cap: pot; ate
tr: pot>viratge.impuls:3; pot>sortida.impuls:3
dosi: prescrita contacte/total des60-120
nota: Si entre salt i salt hi ha una parada, és un altre exercici: el salt vertical repetit. L'últim aterratge sempre es frena, estable. No es busca alçada màxima, ni fatiga, ni un contacte extremadament curt.
com: Salta baix i al mateix lloc. / Quan toques, torna a empènyer. / A l'últim, frena i queda't quiet.
no: Buscar cada vegada més alçada o enfonsar-te entre salt i salt.
si: Tots els salts s'assemblen i caus sempre al mateix lloc.
atura: Quan et desplaces, els genolls s'ajunten o t'enfonses.
${FI}
# salts-laterals | for | inf | 3 | salts
nom: Salts laterals controlats
tip: Nova
mira: salt-vertical
perque: Preparació física general: frenar i empènyer de costat.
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
req: tec! aterratge estable @aterratge; ${REQ}
rel: reg impuls-frenada; com salts-seguits
var: parada* = Amb parada: desacceleració i control >tec; seguits = Consecutius: reactiu i més difícil >pot
vac: parada = prescriu 2; seguits = prescriu 3
vcom: seguits = Salts baixos i curts, amb els dos peus alhora. / Quan toques, torna de seguida cap a l'altre costat. / A l'últim, frena i queda't quiet.
cap: ate; pot
dosi: prescrita contacte/total des60-120
nota: La línia és a terra: no se salta cap tanca ni cap objecte. El treball de costat no té una transferència específica demostrada a la natació: contribueix a la preparació física general.
com: Salt curt de costat, amb els dos peus. / Cau amb el genoll mirant on miren els peus. / Para, respira i torna cap a l'altre costat.
no: Deixar que el genoll de fora vagi cap endins o que el tronc es tombi.
si: El cos para damunt dels peus.
atura: Quan el turmell balla, el genoll va endins o saltes més ample per guanyar.
${FI}`);
module.exports={...T,FORA:[]};
