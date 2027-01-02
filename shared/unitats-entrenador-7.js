// Metodologia CNE, setena entrega, versió per a l'entrenador: especificitat competitiva. Només la carrega CNE Piscina, després d'unitats-entrenador-6.js.
// Mateixes etiquetes que les altres. Textos de Claude, pendents de Nereu i de l'entrenador responsable.
// No tria proves per ningú, no diu cap ritme, no assigna sistemes d'energia a una distància i no canvia cap sessió.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,C=nod?require('./unitats-entrenador-6.js'):root.UNITATS_COACH;
 const BLOCS7=[['distancia','La distància'],['estil','L\'estil'],['persona','La persona i el dia']];
 const COMPETIR=[
 // ——— Distància ———
 {id:'especific',b:'distancia',t:'Què vol dir específic',que:'Que la tasca s\'assembli a la cursa en allò que vols millorar: velocitat, gest, durada, descans o decisió.',
  per:'Una sèrie pot ser al ritme de la prova i no assemblar-s\'hi gens: altra braçada, altra respiració, cap viratge. Específic no és només el temps.',
  com:['Què s\'assembla a la cursa i què no.','Si neda amb les braçades i les respiracions que farà servir.'],
  sap:[['Velocistes, nedadors de mig fons i fondistes d\'elit no reparteixen igual la intensitat.','rave21'],['Amb nedadors d\'uns 15 anys, els intervals intensos van ajudar sobretot a les proves curtes.','intens26']],
  cr:['Abans d\'escriure la tasca, acaba la frase: «s\'assembla a la cursa en…».','Lluny de la competició, específic pot ser un viratge ben fet a velocitat. A prop, trossos sencers de la cursa.','Amb els petits, el més específic és aprendre a fer bé totes les parts.'],no:['Com més específic no vol dir millor sempre. Si només es fa això, falta base i sobra monotonia.'],
  cinc:['Triant una sola cosa de la cursa i muntant la tasca al voltant.','La cosa treballada apareix a la cursa sense que l\'hi recordis.']},
 {id:'fisio',b:'distancia',t:'L\'esforç de cada prova',que:'Saber quina barreja d\'energia demana la prova segons quanta estona dura per a aquell nedador.',
  per:'El cos no sap quants metres té la prova. Sap quants segons fa que empeny. Un 100 d\'un benjamí pot durar com un 150 d\'un absolut.',
  com:['El temps real que triga, no el nom de la prova.','On canvia la manera de nedar quan es cansa.'],
  sap:[['Part aeròbica estimada de 15 a 17 anys: 34 % al 50, 54 % al 100 i 71 % al 200.','almeida20'],['Els sistemes treballen alhora. En un esforç màxim, les dues parts s\'igualen entre 1 i 2 minuts.','gastin01'],['A l\'últim 50 d\'un 200, nedadors internacionals gastaven més energia per metre i la braçada rendia menys.','figueiredo11']],
  cr:['Mira els segons abans de copiar una tasca pensada per a un absolut.','A les curtes també cal base. A les llargues també cal velocitat.'],no:['Són estimacions de grup. No diuen res de la barreja d\'un nedador concret.','Saber quin sistema hi pesa no diu, per si sol, quina sèrie s\'ha de fer.'],
  cinc:['Triant distàncies i descansos pel temps que hi dedica el nedador, no pels metres.','Aguanta millor el tros on abans es desfeia.']},
 {id:'curt',b:'distancia',t:'Curtes: 50 i 100',que:'Arribar a molta velocitat i perdre\'n poca. Sortida, sortida a l\'aigua i viratge hi pesen molt.',
  per:'Hi ha poc temps per corregir. El 50 es decideix en detalls. El 100 ja demana aguantar: més de la meitat de l\'energia és aeròbica en nedadors de 15 a 17 anys.',
  com:['Quant triga a nedar ràpid de debò després de sortir.','Si al final s\'escurça la braçada o es perden les cames.'],
  sap:[['En el 50 crol, la diferència més gran entre júniors i absoluts d\'elit era la sortida.','rapid23'],['Al 100, el segon 50 era el més lligat al temps final en gairebé tots els estils.','trams09'],['En 25 metres, adults sense respirar anaven una mica més ràpid.','respira15']],
  cr:['Velocitat de debò vol dir fresc, poca distància i prou descans. Si cau, s\'acaba.','La respiració es tria i s\'assaja. Mai com a repte d\'aguantar.','Abans de buscar més força, mira com surt i com gira.'],no:['Els més ràpids no fan tots la mateixa freqüència: no n\'hi ha una per copiar.','Els metres sota l\'aigua dels finalistes mundials no són un objectiu per als teus.'],f2:['sota21'],
  cinc:['Trossos curts amb sortida o viratge, al màxim i ben descansats, mirant una sola cosa.','Arriba abans a la seva velocitat i l\'últim tros s\'assembla més al primer.']},
 {id:'mig',b:'distancia',t:'Mitjanes: 200 i 400',que:'Nedar ràpid sense anar al màxim i aguantar el mig, que és on la cursa s\'escapa.',
  per:'La part aeròbica ja mana, però la velocitat continua comptant. Qui surt massa fort ho paga al tercer quart, i qui surt massa suau ja no ho recupera.',
  com:['La diferència entre el segon i el tercer quart.','Si manté freqüència i distància per cicle al mig.'],
  sap:[['Al 200 i al 400, els trams del mig eren els més lligats al temps final, en nedadors d\'elit.','trams09'],['Amb l\'edat i l\'experiència, el 200 es reparteix més igual.','joves22'],['En un 400 simulat, sortir més de pressa del que triaven els va anar pitjor.','quatre14']],
  cr:['El 200 s\'aprèn nedant-lo de maneres diferents, no només repetint-lo cansat.','Fes-li descobrir el ritme amb la sensació primer i el temps després.','Per al mig, tasques on el tercer tros demani atenció, no només resistència.'],hi:['Que el que li falta és base. També pot ser que surti massa fort o que perdi la posició.'],no:['Un final ràpid no sempre és bo: potser ha anat massa reservat.'],
  cinc:['Nedant la distància a trossos amb un ritme que hagi d\'endevinar, i un tros del mig amb una consigna pròpia.','Sap dir abans com el nedarà, i el mig s\'hi assembla.']},
 {id:'llarg',b:'distancia',t:'Llargues: 800 i 1500',que:'Trobar un ritme que es pugui repetir moltes vegades, amb una tècnica que no gasti de més i viratges que no es deixin anar.',
  per:'Una petita pèrdua a cada llarg es multiplica. I el cap hi passa moltes estones sol.',
  com:['Si els llargs del mig s\'assemblen.','Com fa els viratges quan ja no hi pensa.','Si pot accelerar al final.'],
  sap:[['A les finals mundials de 1500 tots repartien semblant: una mica més ràpid al principi, el mig molt igual i un final que accelera.','fons21'],['A les proves llargues compten poca variació i poder accelerar al final.','ritme18']],
  cr:['El fons es construeix amb anys i amb tècnica, no amb quilòmetres de cop.','Dona-li una feina al cap per a cada part: comptar, un punt tècnic, un viratge.','Un nedador jove pot provar-les sense especialitzar-s\'hi.'],no:['El ritme igual dels finalistes és d\'adults amb molts anys de feina.','Que aguanti bé no vol dir que només hagi de fer fons.'],
  cinc:['Trams llargs amb un punt d\'atenció diferent a cada part i viratges sempre ben fets.','Els llargs del mig surten semblants i diu en què pensava.']},
 {id:'repartir',b:'distancia',t:'Distribuir l\'esforç',que:'Decidir abans com es gasta i reconèixer durant la cursa si va com tocava.',
  per:'És una habilitat, com girar. Els joves solen sortir massa de pressa perquè encara no saben com se sentiran al final.',
  com:['Si pot dir com s\'ha repartit abans de veure els parcials.','Si canvia el pla quan el del costat surt fort.'],
  sap:[['De 12 a 24 anys, haver nedat més curses anava amb un primer 50 més controlat al 100.','joves22'],['Els rivals i l\'entrenador influeixen en com es planifica, es neda i es repassa.','entorn22']],
  cr:['Tres passos: dir com el vols nedar, nedar-lo, comparar. Sense corregir fins que hagi parlat ell.','Practica\'l també amb algú al costat que surti més ràpid a posta.','Dona marge per equivocar-se en competicions petites.'],no:['No hi ha cap repartiment bo per a tothom.','Un repartiment desigual un dia no és cap defecte.'],
  cinc:['La mateixa distància amb dues sortides diferents, en dies diferents, i que expliqui quina prefereix i per què.','S\'acosta cada vegada més al que havia dit.']},
 {id:'ritme',b:'distancia',t:'Entrenar al ritme de la prova',que:'Practicar la velocitat de la cursa amb el gest de la cursa, en trossos que pugui fer bé.',
  per:'Ajuda a reconèixer el ritme i a fer el gest a aquella velocitat. Però el cos també necessita altres coses que el ritme de prova no dona.',
  com:['Si el temps surt amb la braçada de la cursa o d\'una altra manera.','Quan deixa de sortir bé.'],
  sap:[['Una revisió del 2019 no va trobar cap estudi que provés un programa fet només de repeticions curtes a ritme de prova.','ritme19'],['En nedadors joves, els intervals intensos van millorar el rendiment, amb programes molt diferents.','intens26']],
  cr:['És una eina dins del pla, no el pla.','S\'acaba quan es perd el ritme o el gest, encara que en faltin.','El ritme surt dels calibratges de l\'app i del que veus, no d\'aquí.'],no:['Fer bé trossos curts no demostra que pugui enllaçar la cursa sencera.'],
  cinc:['Trossos curts al ritme que vol nedar, amb viratge inclòs, i descans per repetir-ho bé.','Encerta el ritme sense mirar el rellotge.']},
 // ——— Estil ———
 {id:'crolc',b:'estil',t:'Crol en competició',que:'És l\'estil amb més distàncies. Canvia molt del 50 al 1500: cames, freqüència i respiració.',
  per:'És el que gasta menys a la mateixa velocitat, i per això deixa més marge per triar com nedar-lo.',
  com:['Cames: quantes n\'aguanta i quan les perd.','Si respira amb calma o hi va darrere.'],
  sap:[['A la mateixa velocitat, crol era el que gastava menys dels quatre estils.','cost06'],['Els més ràpids del 50 no feien tots la mateixa combinació de freqüència i distància.','rapid23']],
  cr:['Curtes: velocitat de braços i cames que no paren. Llargues: cames que equilibren i braçada que es repeteix.','Ensenya a respirar a tots dos costats per poder triar, no per obligació.'],no:['El nombre de batudes no es tria només per la distància.'],
  cinc:['El mateix tram nedat «com un 50», «com un 200» i «com un 800», i que digui què ha canviat.','Canvia de manera de nedar quan canvia la prova.']},
 {id:'esquenac',b:'estil',t:'Esquena en competició',que:'Ritme constant, maluc amunt i referències: es neda sense veure on vas.',
  per:'Respirar és lliure i això enganya: sembla fàcil sortir fort. I un viratge o una arribada mal comptats ho espatllen tot.',
  com:['Compta les braçades des de les banderes, també cansat?','El maluc baixa a l\'últim tram?'],
  sap:[['Dels 11 als 13 anys, entre l\'empenta d\'un braç i la de l\'altre hi havia una petita espera.','esquena13'],['Els finalistes europeus més recents d\'esquena feien menys freqüència i més metres per cicle que els d\'abans.','cicle22']],
  cr:['Comptar des de les banderes s\'entrena a ritme de prova, no només a poc a poc.','Al 200, reserva cames per a la segona meitat.'],no:['Aquells finalistes eren persones diferents. No vol dir que el teu hagi de fer menys braçades.'],
  cinc:['Trams amb viratge o arribada a ritme, comptant sempre des de les banderes.','Arriba sense mirar i sense allargar l\'última braçada.']},
 {id:'brasac',b:'estil',t:'Braça en competició',que:'L\'equilibri entre empènyer i lliscar canvia amb la distància.',
  per:'És l\'estil que més gasta. Al 200, córrer massa al principi surt car. Al 100, lliscar de més també.',
  com:['Quant dura el cos llarg al principi i al final.','Si cansat junta braços i cames.'],
  sap:[['Al 100, els bracistes d\'elit fan més freqüència i llisquen menys que al 200. La combinació sembla individual.','brasa22'],['A la mateixa velocitat, era l\'estil que gastava més.','cost06']],
  cr:['Busca el seu lliscament a cada prova: s\'acaba abans que el cos es freni.','La sortida sota l\'aigua es practica sencera i fresca, sense allargar-la.'],hi:['Que cansat li falta força a les cames. Sovint primer es perd l\'ordre.'],no:['No hi ha un nombre de braçades per llarg que serveixi a tothom.'],
  cinc:['El mateix tram com al 50, com al 100 i com al 200, canviant només el lliscament.','Sap canviar el lliscament sense perdre l\'ordre.']},
 {id:'papac',b:'estil',t:'Papallona en competició',que:'Sortir ràpid sense gastar l\'ona. Sobretot al 200, guanya qui encara la té al final.',
  per:'Costa molt i cau de cop: quan es perd l\'ona, cada braçada aixeca el cos en lloc de portar-lo endavant.',
  com:['En quin moment els braços comencen a tocar l\'aigua en tornar.','Si canvia la manera de respirar quan es cansa.'],
  sap:[['Al 200 papallona, el tercer i el quart tram eren els més lligats al temps final, en nedadors d\'elit.','trams09'],['En nedadores adultes, respirar no va canviar la velocitat mitjana en 25 metres a tope.','papa25']],
  cr:['Es construeix amb trossos curts ben fets. Nedar papallona desfeta ensenya a nedar papallona desfeta.','Al 200, primers 50 llargs i fàcils. Respirar quan cal, des del principi.','Abans del 200, que domini el 100.'],no:['Aguantar l\'aire per anar més ràpid no és cap tasca que entrenem.'],
  cinc:['Trossos curts al ritme de la prova i, quan es perd l\'ona, prou.','L\'última braçada de la prova encara va endavant.']},
 {id:'estilsc',b:'estil',t:'Proves d\'estils',que:'Quatre estils i tres canvis. Compta el conjunt, no el millor estil.',
  per:'Buidar-se a la papallona ho paguen els altres tres. I la braça sol ser on hi ha més diferències.',
  com:['Com surt de cada canvi i quant triga a trobar l\'estil nou.','Si l\'estil fluix ho és fresc o només quan hi arriba cansat.'],
  sap:[['Els nedadors d\'estils d\'elit s\'assemblaven als especialistes menys a braça, on avançaven menys per cicle.','estils22'],['Reservar a la papallona ajudava els trams següents.','ritme18'],['Al 400 estils, el tram més lligat al temps final era braça en homes i crol en dones, a l\'elit.','trams09']],
  cr:['Entrena els canvis: papallona-esquena, esquena-braça i braça-crol, a ritme.','És una bona prova per a joves: obliga a mantenir els quatre estils.'],no:['L\'estil que decideix a l\'elit no ha de ser el que decideix en el teu nedador.'],
  cinc:['Parelles d\'estils seguits amb el canvi inclòs, més que cada estil per separat.','El temps de cada tros cansat s\'acosta al del mateix tros fresc.']},
 // ——— Persona i dia ———
 {id:'preparar',b:'persona',t:'De l\'escalfament al poiet',que:'Arribar a la sortida calent, tranquil i sabent què farà.',
  per:'El que es guanya escalfant es perd si després s\'asseu mitja hora moll i amb fred.',
  com:['Quanta estona passa de l\'aigua a la cursa.','Si s\'abriga i es mou, o s\'asseu i mira el mòbil.'],
  sap:[['Escalfar sembla que ajuda, amb una part breu a prop del ritme i una mica de marge abans de sortir.','escalfa14'],['Esperar menys, anar abrigat i moure\'s una mica van ajudar. Fer força amb els braços just abans, sovint no.','espera22']],
  cr:['Un escalfament conegut, assajat abans. Aquell dia no s\'estrena res.','Si l\'espera és llarga: sec, abrigat, i uns minuts de moviment suau abans de la cambra.','Els petits s\'escalfen amb menys i es cansen abans.'],no:['No hi ha cap escalfament únic. Molts estudis es contradiuen i cap no és amb petits.'],
  cinc:['Assajant-lo sencer un dia d\'entrenament, amb espera inclosa.','El fa sol i arriba al poiet sense preguntar què toca.']},
 {id:'capc',b:'persona',t:'El cap, segons la prova',que:'Cada prova té un moment difícil diferent. Convé tenir-lo previst.',
  per:'Al 50 no hi ha temps de pensar. Al 200 arriba un moment que crema. Al 1500 el cap se\'n va.',
  com:['On diu que se li ha fet difícil i què ha fet en aquell moment.','Si el pla cap en tres idees.'],
  sap:[['Pensar en el propi cos va alentir nedadors experts en un tram ràpid. Pensar en l\'efecte a l\'aigua, no.','stoate11'],['Parlar-se amb consignes practicades va ajudar nedadors joves.','hatzi14'],['Les rutines assajades van ajudar, amb pressió i sense.','rupprecht21']],
  cr:['Curtes: una paraula i prou. Mitjanes: què faré quan comenci a costar. Llargues: una feina per a cada part.','El pla parla del que farà, no del lloc ni del temps.','Tingues un pla B per a una mala sortida.'],hi:['Que cada distància demana una estratègia mental pròpia. Ho diu l\'experiència: no hem trobat cap estudi que ho compari en joves.'],no:['Si hi ha patiment, no és tàctica. Mira Preparació mental, «Quan no et toca a tu».'],
  cinc:['Assajant la frase del moment difícil en una sèrie que costi.','Després de la cursa recorda què s\'ha dit i quan.']},
 {id:'entre',b:'persona',t:'Entre proves i entre rondes',que:'Recuperar prou per tornar a nedar bé i tornar-hi amb ganes.',
  per:'Una jornada amb tres proves és també una prova de saber esperar, menjar, abrigar-se i canviar de xip.',
  com:['Si neda suau després de la prova o s\'asseu de seguida.','Com arriba a la segona i a la tercera.'],
  sap:[['Després de nedar suau, nedadors de 15 a 19 anys van fer el 100 següent una mica més ràpid que després d\'estar aturats.','suau14'],['Dues maneres de nedar suau van deixar lactats diferents, però la mateixa sensació.','suau23'],['Al 100, els finalistes d\'elit milloraven d\'una ronda a l\'altra. Al 200, gairebé no.','rondes23']],
  cr:['Si hi ha piscina, una estona suau fins que respiri tranquil. Si no, caminar abrigat.','Aigua i menjar que ja conegui. El repàs de la cursa, curt: una cosa bona i la següent prova.','Posa-li menys proves si la qualitat baixa.'],no:['El lactat no diu si la cursa següent anirà bé.','No hi ha un nombre de metres de recuperació per a tothom.'],
  cinc:['Practicant-ho: dues curses curtes en una mateixa sessió amb el descans d\'una competició.','Sap què fer entre proves sense que l\'hi diguis.']},
 {id:'individual',b:'persona',t:'Trobar la seva prova',que:'Anar descobrint què li va bé i què li agrada, sense tancar cap porta.',
  per:'El cos, el caràcter i els anys d\'entrenament canvien la prova bona. El que sembla un velocista de 13 anys pot ser només qui ha crescut abans.',
  com:['En què progressa, què tria quan pot i com respon a cada feina.','Com neda les proves que no són la seva.'],
  sap:[['Nedadores de crol que van arribar més amunt solien haver nedat més distàncies de joves. La relació és petita.','distan24'],['Ser dels millors de júnior no assegurava ser-ho de sènior.','post23']],
  cr:['Fins a infantil, que nedi de tot al llarg de la temporada.','Quan es decanti, dues o tres proves, i alguna que no sigui la seva.','Decideix-ho amb ell: què li agrada també compta.'],hi:['«És de fons» o «és de velocitat». Posa-hi data i torna-ho a mirar cada temporada.'],no:['L\'app no et diu quina és la seva prova ni on pot arribar.'],
  cinc:['Oferint proves diferents en competicions petites i preguntant què n\'ha après.','Tria una prova amb arguments que no són només el temps.']},
 {id:'despres',b:'persona',t:'Després de la cursa',que:'Treure una cosa útil de cada cursa, també de les dolentes.',
  per:'Just després manen l\'emoció i el cansament. Una correcció llarga en aquell moment no entra.',
  com:['Què explica ell abans que tu parlis.','Si l\'endemà recorda el que heu parlat.'],
  sap:[['Planificar, nedar i repassar formen un cicle, i l\'entrenador hi ajuda a cada pas.','entorn22'],['Donar autonomia va amb més motivació.','mossman22']],
  cr:['Ordre: què has notat, què he vist jo, què diuen els parcials, què provem.','En calent, una frase. L\'anàlisi, l\'endemà o al pròxim entrenament.','Acaba amb una cosa per repetir i una per provar. El mateix per a la cursa bona i la dolenta.'],no:['Una cursa sola no demostra que una cosa hagi funcionat.','No en desem cap valoració al perfil.'],
  cinc:['Fent que sempre parli primer el nedador i tancant amb una tasca per a la setmana.','A la cursa següent recorda què volia provar.']}];
 // ——— Una prova, per dins ——— Distància i estil se sumen. Cap ritme, cap sistema assignat i cap tasca automàtica. [id, nom, què la decideix, on s'escapa, el cap, què pot entrenar-se, pregunta per després, energia (estimació de grup, almeida20)]
 const PROVES=[
  ['50','50','Sortida, primers metres nedats i arribada. Gairebé no hi ha temps de corregir.','En sortir de l\'aigua parat o en allargar l\'última braçada.','Una paraula.','Sortida fins a nedar ràpid. Arribades a velocitat. Molt fresc i molt descans.','Quan has notat que ja anaves al màxim?','Sobretot reserves ràpides. Als 15-17 anys, prop d\'un terç ja era aeròbic.'],
  ['100','100','Velocitat que cau poc i un viratge que no frena.','Al segon 50, per haver sortit massa fort o per perdre el gest.','Una idea per a cada meitat.','Tram final a ritme amb el gest sencer. Viratge dins del ritme.','Què has canviat en sortir del viratge?','Meitat i meitat, més o menys, als 15-17 anys.'],
  ['200','200','Sortir ràpid i fàcil, i aguantar el mig.','Al tercer 50.','Què faràs quan comenci a costar.','El tercer tros amb una consigna pròpia. Dues maneres de sortir.','On s\'ha fet difícil i què has fet?','Sobretot aeròbica, prop del 70 % als 15-17 anys, amb una part ràpida que es nota molt.'],
  ['400','400','Trobar el ritme de seguida i mantenir-lo al mig.','Al segon i al tercer 100, quan ningú no mira.','Una feina per a cada 100.','Trams llargs endevinant el ritme. Viratges que no es deixen anar.','Com de semblants creus que han estat els dos 100 del mig?','Sobretot aeròbica. No n\'hem trobat cap mesura en joves.'],
  ['fons','800 i 1500','Ritme que es pot repetir, tècnica que es manté i viratges.','A poc a poc: una mica a cada llarg.','Canviar el punt d\'atenció a cada part.','Ritme constant amb tècnica i un final més ràpid.','En què pensaves a la meitat?','Gairebé tota aeròbica. No n\'hem trobat cap mesura en joves.']];
 const ESTILSP=[
  ['crol','Crol',['50','100','200','400','fons'],'Com més llarga la prova, més compta que la braçada es repeteixi i les cames només equilibrin.','Cames que desapareixen i respiració que fa tard.'],
  ['esquena','Esquena',['50','100','200'],'Maluc amunt i ritme constant. Comptar des de les banderes a cada paret.','Maluc que baixa i viratge mal comptat.'],
  ['brasa','Braça',['50','100','200'],'El lliscament s\'escurça a les curtes i s\'allarga a les llargues, sense arribar a frenar.','Braços i cames que s\'ajunten quan es cansa.'],
  ['papa','Papallona',['50','100','200'],'Ona endavant i respirar quan cal des del principi.','Braços que toquen l\'aigua en tornar. Quan es perd l\'ona, cau de cop.'],
  ['estils','Estils',['200','400'],'No buidar-se a la papallona i canviar bé d\'un estil a l\'altre.','La sortida de cada canvi i l\'estil menys treballat.']];
 const prova=(d,e)=>{const D=PROVES.find(x=>x[0]===d),E=ESTILSP.find(x=>x[0]===e);return D&&E&&E[2].includes(d)?{t:d==='fons'?'800 i 1500 crol':`${D[1]} ${E[1].toLowerCase()}`,d:D,e:E}:null};
 const PASSOS7=['Què es veu','Què hi ha al voltant','Causes possibles','Com ho comprovo','Què provem i quan ho tornem a mirar'];
 const CASOS_COMP=[
  {id:'fort',t:'Sempre surt massa fort',q:'Aleví, 200 crol.',ca:['El primer 50 molt ràpid i la resta cada cop més lent, en tres competicions.','Al tercer 50 perd les cames. Diu que volia anar amb els altres.','Segueix els rivals, no reconeix el ritme, nervis o poca experiència en la prova.','Si a l\'entrenament, sol, reparteix diferent. Com ho explica ell abans de veure els parcials.','Assajar dues sortides en dies diferents i una amb un company que surti fort a posta. Mirar-ho a la cursa següent.']},
  {id:'especialista',t:'Només vol nedar 50',q:'Infantil, 13 anys.',ca:['Guanya els 50 i evita les altres proves.','Ha crescut abans que els altres i la tècnica de viratge és fluixa.','Li agrada guanyar, té por del 200 o encara no sap repartir-se.','Què li agrada del 50 i què el frena del 200.','Mantenir el 50 i acordar una altra prova per trimestre. No dir-li «velocista». Tornar-ho a mirar al final de temporada.']},
  {id:'papa200',t:'El 200 papallona es desfà',q:'Júnior.',ca:['Els primers 100 bons i, després, cau de cop.','Els braços toquen l\'aigua i respira a cada braçada només des de la meitat.','Surt massa fort, comença a respirar massa tard o encara no aguanta l\'ona.','Un 200 sortint més llarg i respirant igual des del principi.','Provar primer el repartiment i la respiració. Trossos curts amb bona ona, no metres desfets.']},
  {id:'estils4',t:'L\'estil fluix dels estils',q:'Infantil, 200 estils.',ca:['Perd molt temps al tram de braça.','Fresca, la braça és correcta. Després d\'esquena surt molt lenta del canvi.','El canvi, el cansament de les cames o una braça que encara no domina.','Braça fresca contra braça després d\'esquena, mirant el mateix tram.','Si fresca va bé, entrenar el canvi. Si no, la braça. Repetir la comparació al cap d\'un mes.']},
  {id:'tres',t:'Tres proves en una tarda',q:'Absolut.',ca:['La primera surt molt bé i la tercera, molt malament.','Entre proves s\'ha quedat assegut, moll i sense menjar.','Cansament, fred, poc menjar, massa proves o nervis acumulats.','Com ho va fer l\'última vegada que en tenia tres i què va fer diferent.','Assajar l\'espera: sec, abrigat, nedar suau i menjar conegut. Si torna a passar, menys proves.']}];
 C.PRACTICA.comp=[
  {t:'Tres proves en un tram',q:'Totes les categories',fer:['El mateix tram curt «com un 50», «com un 200» i «com un 800».','Els altres endevinen quina prova era.'],mira:'Què canvia: cames, freqüència, respiració.',diu:'Cada prova es neda d\'una manera.'},
  {t:'El rival que surt fort',q:'D\'aleví en amunt',fer:['Per parelles. Un té la feina de sortir massa ràpid. L\'altre ha de mantenir el que havia dit.','Canvieu de paper.'],mira:'Si manté el pla els primers metres.',diu:'El pla és teu.',atura:'Si algú s\'ho pren com una cursa i es perd la tècnica.'},
  {t:'Els tres canvis',q:'D\'aleví en amunt',fer:['Papallona i esquena, esquena i braça, braça i crol, amb el viratge entremig.','Una sola consigna: trobar l\'estil nou a les primeres braçades.'],mira:'Quant triga a semblar l\'estil nou.',diu:'Als estils, els canvis també es neden.'},
  {t:'Assaig de competició',q:'Infantil, júnior i absolut',fer:['Escalfament conegut, espera abrigats, cambra i una cursa curta.','En acabar: què he notat, què repetiria i què provaria.'],mira:'Què fan sols i què t\'han de preguntar.',diu:'El dia de la cursa no s\'estrena res.'}];
 C.AVALUA.comp=[['Aprenc','Diu la diferència entre una cursa curta i una de llarga.','Surt més tranquil en una de llarga.','Un altre dia ho torna a fer sense recordar-l\'hi.'],['Perfecciono','Diu el seu pla en tres idees.','El manté encara que el del costat surti fort.','A la competició següent recorda què volia provar.'],['Analitzo','Explica què demanen la distància i l\'estil de la seva prova.','Compara el que volia fer amb el que ha fet.','Canvia una cosa i comprova si es repeteix.'],['Entrenador','Diu en què s\'assembla a la cursa la tasca que proposa.','Deixa parlar primer el nedador després de competir.','Cada temporada torna a mirar les etiquetes que ha posat.']];
 C.UNITATS.push({id:'comp',t:'Competició',s:'Especificitat competitiva',idea:'Distància, estil i persona. El nom de la prova és el mateix per a tots, i la manera de nedar-la no.',fitxes:COMPETIR});
 C.PARELLES.push(...`comp/especific pla/prova|comp/especific comp/ritme|comp/curt energia/neuromuscular|comp/fisio energia/sistemes|comp/fisio energia/glucolitic|comp/curt rend/sortides|comp/mig energia/llindars|comp/mig comp/repartir|comp/llarg energia/aerobic|comp/llarg comp/repartir|comp/repartir rend/parcials|comp/ritme energia/ritmes|comp/crolc aigua/crol|comp/esquenac aigua/esquena|comp/brasac aigua/brasa|comp/papac aigua/papallona|comp/estilsc pla/estils|comp/estilsc comp/brasac|comp/preparar ment/rutina|comp/preparar comp/entre|comp/capc ment/concentracio|comp/capc ment/dialeg|comp/entre salut/menjar|comp/individual pla/llarg|comp/individual comp/curt|comp/despres rend/explicar|comp/despres ment/errors`.split('|').map(x=>x.split(' ')));
 Object.assign(C,{COMPETIR,BLOCS7,PROVES,ESTILSP,PASSOS7,prova,CASOS_COMP});
 if(nod)module.exports=C;
})(typeof self!=='undefined'?self:this);
