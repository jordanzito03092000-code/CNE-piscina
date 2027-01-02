// Metodologia CNE, sisena entrega, versió per a l'entrenador: salut, recuperació i desenvolupament integral. Només la carrega CNE Piscina, després d'unitats-entrenador-5.js.
// Mateixes etiquetes que les altres, i una de nova: rev (quin professional ha de revisar la fitxa abans de donar-la per bona).
// Textos de Claude, pendents de Nereu, de l'entrenador responsable i d'aquest professional. No diagnostica, no combina símptomes, no demana cap dada de salut i no desa res.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,C=nod?require('./unitats-entrenador-5.js'):root.UNITATS_COACH;
 const BLOCS6=[['recuperar','Recuperar cada dia'],['creixer','Créixer'],['cuidar','Cuidar la persona']];
 const MET='Pediatra o metge de l\'esport',NUT='Dietista-nutricionista',PSI='Psicòleg',FIS='Fisioterapeuta o metge',GIN='Pediatra o ginecòleg';
 const SALUT=[
 // ——— Recuperar ———
 {id:'son',b:'recuperar',rev:MET,t:'Dormir',que:'Que l\'horari, els deures i els vespres deixin prou hores de son.',
  per:'Dormint, el cos es refà i el cap fixa el que ha après. És el que més dona i el que primer es retalla.',
  com:['Cares, ganes i humor els dies que comenceu d\'hora.','Si s\'adorm al cotxe o a classe. T\'ho explicaran si preguntes sense jutjar.'],
  sap:[['De 9 a 12 hores de 6 a 12 anys, i de 8 a 10 de 13 a 18.','son16'],['Nedadors de 15 a 18 anys van dormir poc menys de sis hores la nit abans d\'entrenar d\'hora, i gairebé vuit els altres dies.','son24'],['En esportistes, dormir més hores va ajudar de manera constant. Els consells sols, no.','dormir23'],['Les pantalles al vespre van lligades a adormir-se més tard.','pantalla18']],
  cr:['Abans de posar una sessió d\'hora, compta a quina hora haurien d\'anar a dormir. Si no surten els números, busca una altra hora.','Després d\'una competició que acaba tard, l\'endemà es comença més tard o no es comença.','Una migdiada curta pot ajudar. No arregla una setmana de dormir poc.'],hi:['Que retardar una sessió d\'hora els farà dormir més i entrenar millor. Es pot provar unes setmanes i preguntar-ho.'],no:['No preguntem cada dia quant han dormit ni ho apuntem.','Un adolescent que no dorm no és gandul. Si dura, metge.'],
  cinc:['Explicant per què compta, avisant els horaris amb temps i no allargant els vespres.','Arriben més desperts i ells mateixos diuen quan han dormit poc.']},
 {id:'beure',b:'recuperar',rev:NUT,t:'Beure',que:'Que tinguin aigua a prop i el costum de beure, dins i fora de la piscina.',
  per:'A l\'aigua també es sua, però no es nota. I molts arriben a la tarda havent begut poc durant el dia.',
  com:['Si hi ha ampolles a la vora i si se\'n recorden.','Mal de cap o boca seca en acabar.'],
  sap:[['En dues hores, nedadors de 15 a 17 anys van beure de mitjana més o menys el que van perdre, amb molta diferència entre ells.','beure21'],['Nedadors i no nedadors passaven bona part del dia amb l\'orina concentrada.','beure09'],['Aigua com a primera opció. Les begudes energètiques no són per a menors.','begudes11']],
  cr:['Ampolla pròpia a la vora i pauses per beure. Cadascú, segons la set.','En una sessió normal, aigua. Una beguda esportiva es parla amb qui en sap, per a dies molt llargs.'],no:['No hi ha cap quantitat fixa per a tothom. Obligar a beure molt tampoc no és bo.','No pesem nedadors per saber quant han suat.'],
  cinc:['Posant la pausa d\'aigua dins de la sessió, no «quan hi penseu».','Beuen sense que els ho hagis de dir.']},
 {id:'menjar',b:'recuperar',rev:NUT,t:'Menjar prou',que:'Energia per créixer, estudiar i entrenar. En aquest ordre.',
  per:'Un nen que entrena i creix necessita menjar sovint i de tot. El problema habitual és arribar-hi amb poc, no amb massa.',
  com:['Si arriba sense haver menjat des del migdia.','Si es desinfla a mitja sessió un dia rere l\'altre.'],
  sap:[['En esportistes adolescents, el que menys coneixien eren els suplements.','menjar24'],['Set classes de nutrició a nedadors de 16 anys van fer que en sabessin més, però no que mengessin millor.','educar25']],
  cr:['Parla de menjar com d\'energia: «què has menjat que et duri fins al final?».','Implica-hi les famílies: són les que compren i cuinen.','En competició, el que ja coneixen. Cap invent aquell dia.'],no:['No donem dietes, quantitats ni objectius de pes.','No recomanem ni repartim cap suplement.','Al·lèrgies, malalties o dubtes: nutricionista o metge.'],
  cinc:['Recordant portar alguna cosa per menjar quan passen moltes hores entre l\'àpat i la piscina.','Arriben al final de la sessió amb ganes de parlar.']},
 {id:'malalt',b:'recuperar',rev:MET,t:'Malalt: parar i tornar',que:'Saber quan no s\'entrena i com es torna.',
  per:'Entrenar amb febre no fa guanyar res i pot ser perillós. I el grup també s\'ha de protegir.',
  com:['Febre, dolor muscular, tos forta, falta d\'aire, dolor al pit o «no em trobo bé».','En tornar, com ha passat la nit i l\'endemà.'],
  sap:[['Aquests símptomes demanen valoració abans de tornar. Es torna a poc a poc i mirant com respon l\'endemà.','malalt22'],['El consens avisa que hi ha poques dades i cap eina validada.','malalt22']],
  cr:['Amb febre o malestar general, a casa.','El primer dia, curt i còmode, i acaba amb ganes de més. Si l\'endemà està pitjor, es torna a parar.','Ningú no perd el lloc al grup per haver estat malalt.'],no:['No hi ha un nombre de dies per a tothom.','Si va ser fort, si té una malaltia de base o si no millora, decideix el metge.'],
  cinc:['Escrivint a les famílies què fem quan algú està malalt, abans que passi.','Avisen de seguida i ningú no ve amb febre.']},
 {id:'aire',b:'recuperar',rev:MET,t:'Tos i aire de la piscina',que:'Distingir el cansament normal de respirar malament.',
  per:'Els nedadors passen moltes hores respirant just sobre l\'aigua, on s\'acumulen productes del clor.',
  com:['Tos que torna, xiulets, pit tancat o parar abans que els altres.','Si hi ha olor forta i ulls irritats a tot el grup.'],
  sap:[['Nedadors de 14 a 17 anys tenien més símptomes respiratoris amb l\'esforç que tennistes de la mateixa edat.','aire17']],
  cr:['Si li costa respirar, para i s\'asseu recolzat. Si té medicació prescrita, la fa servir com li ha explicat el metge.','Una tos que torna, al metge. Dir «no estàs en forma» no és una resposta.','Si passa a tot el grup, avisa la instal·lació.'],no:['No demostra que la piscina en sigui la causa.','Tu no decideixes si és asma.'],
  cinc:['Sabent qui porta inhalador i on és, perquè la família t\'ho ha dit i ho vol.','Ningú no amaga que li costa respirar.']},
 // ——— Créixer ———
 {id:'estirada',b:'creixer',rev:MET,t:'L\'estirada, vista des de la persona',que:'Acompanyar uns mesos en què el cos canvia més de pressa que la tècnica i l\'autoestima.',
  per:'Braços i cames més llargs demanen tornar a trobar el gest. Si ningú no ho explica, el nen pensa que ha deixat de saber-ne.',
  com:['Roba curta, gest desordenat, torpesa fora de l\'aigua.','Comentaris com «ja no em surt res».','Molèsties al genoll, al taló o a l\'esquena.'],
  sap:[['Durant l\'estirada són més freqüents les molèsties lligades al creixement. Gairebé tot són nois i futbol.','creix24'],['Calcular quan arribarà falla més en els qui maduren aviat o tard.','pic18']],
  cr:['Explica-ho abans que passi: «pot ser que uns mesos et notis estrany».','Torna a consignes senzilles i celebra el que aprèn, no el temps.','Qui creix tard i qui creix aviat necessiten el mateix: un lloc.'],no:['No mesurem, no calculem edats biològiques i no ho comentem davant dels altres.','No tot el dolor d\'aquesta edat és de creixement. Si dura, metge.'],
  cinc:['Deixant temps per reajustar distàncies, girs i sortida.','Diu «he crescut» en lloc de «soc dolent».']},
 {id:'regla',b:'creixer',rev:GIN,t:'La regla, sense tabús',que:'Que cap nedadora hagi de triar entre explicar-ho i passar-ho malament.',
  per:'És normal, però a l\'esport sovint ningú no en parla. I una regla que no arriba o que desapareix és un senyal de salut que pot quedar amagat.',
  com:['Res que hagis d\'investigar. Escolta si ella t\'ho explica.','Si al vestidor hi ha paperera i productes a mà.'],
  sap:[['Entrenadors i nedadores en sabien poc. Ells creien estar-ne al cas, i la majoria d\'elles deien que no.','regla22'],['Cal mirar-s\'ho si als 15 anys no ha arribat, si passen més de tres mesos sense o si és molt abundant.','regla15'],['De mitjana, la fase del cicle canvia molt poc el rendiment. Són dones adultes i cadascuna ho viu diferent.','regla20']],
  cr:['Digues-ho a tot el grup, un cop i amb naturalitat: «si un dia no et trobes bé, m\'ho dius i adaptem. No cal dir per què».','Un «avui no em trobo bé» és prou. No preguntis més.','Tingues pensada una dona de confiança del club amb qui puguin parlar, si ho prefereixen.'],no:['No preguntem dates, no les apuntem i no planifiquem per fases.','Que desaparegui no és senyal d\'estar en forma. És motiu de metge.','Un dolor que no deixa fer vida normal no s\'ha d\'aguantar.'],
  cinc:['Parlant-ne també amb els nois, com de qualsevol altra cosa del cos.','Algú t\'ho diu amb normalitat, o ho diu a qui tocava, sense passar vergonya.']},
 {id:'cos',b:'creixer',rev:PSI,t:'Parlar del cos',que:'Que del cos es digui què fa, mai com és.',
  per:'Entrenen en banyador, creixen i es comparen. Un comentari teu, també si és un elogi, pesa molt més del que et penses.',
  com:['Què es diu al vestidor, a la vora i als grups de missatges.','Qui es tapa, evita les fotos o deixa de venir quan hi ha gent.'],
  sap:[['Noies adolescents notaven més pressió pel seu aspecte que les adultes, també de part dels entrenadors.','pressio23'],['Dones que de joves van deixar natació, dansa o gimnàstica parlaven de comparar-se i de sentir-se exposades.','roba25']],
  cr:['Digues «has empès més fort», no «t\'has aprimat».','Atura els comentaris sobre cossos, vinguin de qui vinguin.','Deixa triar el banyador dins del reglament i tenir la tovallola a prop.'],no:['No pesem ni mesurem cossos, i no en parlem com d\'un factor de rendiment.','Abans dels 18 anys, la composició corporal només es mira per motius mèdics.'],
  f2:['reds23'],
  cinc:['Revisant amb els altres entrenadors quines frases fem servir.','No sents comentaris de cossos, i quan en surt un el mateix grup el talla.']},
 {id:'dolor',b:'creixer',rev:FIS,t:'Dolor: dir-ho aviat',que:'Canviar la idea que nedar amb dolor és normal.',
  per:'Una molèstia explicada el primer dia sovint s\'arregla adaptant. Amagada dos mesos, sovint obliga a parar.',
  com:['Si canvia el gest, si es toca l\'espatlla, si evita un estil.','Si el dolor ve després, durant o també en repòs.'],
  sap:[['Dos de cada tres nedadors de 13 a 18 anys creien que un dolor lleu a l\'espatlla s\'ha d\'aguantar.','dolor19'],['Un de cada tres n\'havia tingut en quatre setmanes.','dolor22'],['En els més joves, menys resistència del tronc i canvis de rotació de l\'espatlla hi anaven lligats.','dolor24']],
  cr:['Separa esforç i dolor: «cames cansades, sí. Un punt que fa mal, no».','Canvia estil, material o volum el mateix dia. Si torna a la sessió següent, que ho miri un professional.','Dona les gràcies a qui ho diu.'],no:['Tu no fas el diagnòstic ni tries exercicis per curar.','Cap medicament per poder entrenar o competir sense el metge.'],
  cinc:['Preguntant al principi «algú té alguna cosa que li faci mal?», i esperant la resposta.','Ho diuen el primer dia i les parades són més curtes.']},
 // ——— Cuidar ———
 {id:'urgent',b:'cuidar',rev:MET,t:'Quan para tot',que:'Tenir clar, abans que passi, què fas davant d\'un senyal greu.',
  per:'En una urgència no es pensa: es fa el que ja s\'ha assajat.',
  com:['Desmai, dolor al pit, falta d\'aire que no passa, cop al cap, convulsió, confusió.'],
  sap:[['Un desmai, una convulsió sense explicació o dolor al pit són coses que ha de mirar un metge.','cor21'],['Després d\'un cop sospitós al cap, no s\'hi torna fins que ho valora un metge, encara que ja es trobi bé.','cop23']],
  cr:['Un adult surt amb el nedador i un altre es queda amb el grup. Si estàs sol, tot el grup fora de l\'aigua.','Sàpigues on és el desfibril·lador i qui truca al 112.','Formació en primers auxilis i rescat al dia, i un assaig cada temporada.'],no:['Aquesta fitxa no és un curs de primers auxilis.','«Ja em trobo bé» no és una autorització per tornar.'],
  cinc:['Assajant una vegada l\'any: qui treu, qui truca, qui porta el desfibril·lador i qui es queda amb els altres.','Tots els entrenadors responen el mateix quan els ho preguntes.']},
 {id:'energia',b:'cuidar',rev:'Metge de l\'esport i dietista-nutricionista',t:'Massa poca energia',que:'Saber que menjar massa poc durant temps per al que es gasta fa mal, i que no sempre es veu.',
  per:'El cos estalvia d\'allà on pot: os, hormones, ànim, defenses. Pot passar sense voler, només perquè entrena més i menja igual. També als nois.',
  com:['Lesions d\'os, malalties seguides, cansament que dura, fred, irritabilitat.','Menjar d\'amagat, a part, o parlar molt del pes.'],
  sap:[['Pot afectar os, regla, ànim i rendiment, en noies i nois. El diagnòstic és d\'un metge que en sàpiga.','reds23'],['Els entrenadors podem posar pressió pel pes sense adonar-nos-en.','reds23']],
  cr:['Si et preocupa, parla-hi en privat: «et veig més cansat i em preocupes». No parlis de pes.','Proposa el metge aviat. No esperis a estar-ne segur.','No el premiïs ni el castiguis amb entrenament.'],no:['Cap d\'aquests senyals sol no vol dir que li passi això.','Tu no ho confirmes ni ho descartes, i l\'app tampoc.'],
  cinc:['Parlant sempre de menjar prou, i revisant si hem pujat l\'entrenament sense avisar les famílies.','Quan has tingut un dubte, hi ha hagut una conversa i una visita.']},
 {id:'animic',b:'cuidar',rev:PSI,t:'Com està, no només com neda',que:'Conèixer com és cadascú quan està bé, per notar quan canvia.',
  per:'El veus gairebé cada dia. Sovint seràs dels primers a notar que alguna cosa no va. Notar-ho i acompanyar-lo ja és molt.',
  com:['Canvis que duren: callat, irritable, sol, plora, falta.','Com parla de si mateix.'],
  sap:[['Cal formar els entrenadors, treure la vergonya de demanar ajuda i protegir la confidencialitat.','coi26'],['La salut mental i la física van juntes.','coi19']],
  cr:['Saluda cadascú pel nom. És la manera més barata de veure com arriba.','Pregunta obert i calla: «com va tot?».','Si et preocupa, mira «Què faig si…» i la part de protecció de Preparació mental.'],no:['No passem tests ni posem notes d\'ànim.','No prometis guardar un secret que et faci patir per ell.'],
  cinc:['Fent lloc a parlar: arribar cinc minuts abans, caminar junts fins a la sortida.','Algú et ve a buscar quan no està bé.']},
 {id:'equilibri',b:'cuidar',rev:PSI,t:'Escola, piscina, casa i descans',que:'Que la setmana sencera càpiga en una persona, no només l\'entrenament.',
  per:'El cos no separa l\'estrès d\'un examen del d\'una sèrie. I qui no té mai una tarda lliure acaba triant.',
  com:['Èpoques d\'exàmens, canvis de curs, caps de setmana plens.','Si té amics i coses fora de la piscina.'],
  sap:[['Els pediatres aconsellen com a molt cinc o sis dies per setmana, i deixar cada esport dos o tres mesos l\'any, repartits.','descans24']],
  cr:['Demana el calendari d\'exàmens al principi de cada trimestre i tingues-lo a la vista.','Qui falta per estudiar no ho ha de recuperar després.','Cada setmana, com a mínim un dia sense entrenar, també el físic.'],hi:['Que avisar els horaris amb més temps fa baixar les faltes. Es pot mirar en un trimestre.'],no:['Aquesta recomanació és general i per consens. El club ha de decidir què en fa.','No és cosa nostra jutjar com s\'organitza cada família.'],
  cinc:['Preguntant al grup què té aquesta setmana abans de decidir la feina.','Avisen abans dels exàmens i en tornen sense culpa.']},
 {id:'cremat',b:'cuidar',rev:PSI,t:'Quan ja no en té ganes',que:'Adonar-se que s\'apaga i parlar-hi abans que plegui.',
  per:'Poques vegades és només cansament. Hi compten com es tracta amb tu i amb el grup, si sent que aprèn i si encara ho tria.',
  com:['Arriba just, falta, es queixa de tot o ja no es queixa de res.','Ha deixat de riure amb els altres.'],
  sap:[['Entre els motius per deixar la natació hi surten conflictes amb l\'entrenador, no millorar, pressió i deixar de gaudir.','deixar17'],['Identificar-se molt amb l\'esport ajuda fins que és l\'única cosa.','identitat21']],
  cr:['Pregunta què li agrada i què canviaria. Canvia una cosa, encara que sigui petita.','Mira també què hi fas tu.','Ofereix fer menys dies o una pausa sense perdre el lloc. Plegar també pot ser una bona decisió.'],no:['No és falta de caràcter.','No el convencis recordant-li les mínimes que té a prop.'],
  cinc:['Tenint una conversa curta amb cada nedador un parell de vegades l\'any, no només amb els qui fallen.','Qui marxa t\'ho diu a la cara i podria tornar.']},
 {id:'intimitat',b:'cuidar',rev:'Qui porti la protecció de dades del club',t:'Què se sap i què s\'escriu',que:'Saber el que cal per cuidar-lo i no deixar-ho escrit on no toca.',
  per:'La salut d\'un menor és de les dades més delicades que hi ha. Un missatge reenviat no es pot tornar enrere.',
  com:['Què hi ha als grups de missatges, a les notes i als fulls de la piscina.'],
  sap:[['La confidencialitat és una de les coses que fa que algú demani ajuda.','coi26']],
  cr:['A l\'equip, només què pot fer: «avui, sense salts». El motiu, no.','Cap informe ni foto de metge per missatge.','El que necessitem per a una urgència el dona la família, al lloc que decideixi el club.'],no:['Aquesta app no és cap historial mèdic.','Res d\'això no va a cap assistent d\'intel·ligència artificial.','Si hi ha risc, parlar-ne amb qui toca no és trencar la confiança.'],
  cinc:['Repassant una vegada l\'any què tenim escrit i traient el que no fa falta.','Pots dir on és cada dada de salut i qui la pot llegir.']}];
 // ——— Què faig si… ——— Un senyal, una resposta. No els combina, no puntua i no en treu cap conclusió. [id, el que veus, nivell, què fas ara, qui hi entra, què no fas, fitxa]
 const GRAUS=[['ara','Ara mateix'],['metge','Avui para, i metge'],['parla','Parla-hi aviat']];
 const SENYALS=[
  ['desmai','Es desmaia','ara',['Fora de l\'aigua i 112.','Si no respon i no respira normal: reanimació i desfibril·lador, seguint el que et diguin al 112.','Algú es queda amb el grup.'],'112 i la família. Encara que es refaci de seguida, metge abans de tornar.','No el facis tornar a l\'aigua ni el deixis sol.','salut|urgent'],
  ['cop','Cop al cap','ara',['Para i surt, encara que digui que està bé. Si li fa mal el coll, no el moguis sense ajuda formada: cara fora de l\'aigua i 112.','112 si perd el coneixement, vomita, té convulsions, mal de coll, mal de cap que creix, veu doble, està confús o nota formigueig.'],'Un metge, sempre, abans de tornar. I la família.','Aquell dia no torna a nedar ni marxa sol.','salut|urgent'],
  ['pit','Dolor al pit fent esforç','ara',['Para, surt i que s\'assegui.','112 si no passa de seguida descansant, si està pàl·lid, marejat o li costa respirar.'],'La família, aquell dia. Metge abans de tornar, encara que hagi passat.','No esperis a veure si es repeteix.','salut|urgent'],
  ['aire','No pot respirar bé','ara',['Para, surt i assegut recolzat.','La seva medicació, si en té de prescrita.','112 si no millora, si no pot parlar seguit o si té els llavis blaus.'],'La família. Metge si torna a passar.','No li diguis que aguanti ni li donis l\'inhalador d\'un altre.','salut|aire'],
  ['mal','Parla de fer-se mal','ara',['Queda\'t amb ell i escolta.','Perill immediat: 112.','177, la línia verda d\'Andorra, per demanar ajuda.'],'El que diu la part de protecció de Preparació mental. Si el risc ve de casa, no avisis primer la família.','No prometis guardar-ho en secret ni li treguis importància.','ment|derivar'],
  ['febre','Febre o malestar general','metge',['No entrena.','Avisa la família.'],'Metge si és forta, si li costa respirar o si no millora.','No el deixis «fer suau».','salut|malalt'],
  ['dolor','Un dolor que torna','metge',['Deixa el que li fa mal.','Busca què pot fer sense dolor.'],'Família i fisioterapeuta o metge.','No provis estiraments ni exercicis per curar-lo.','salut|dolor'],
  ['regla','T\'explica que no li ve la regla','metge',['Escolta i dona-li les gràcies per explicar-ho.','Anima-la a dir-ho a casa.'],'Metge si té 15 anys i no ha arribat, o si fa més de tres mesos.','No preguntis dates ni ho lliguis amb el pes.','salut|regla'],
  ['cansat','Cansament que no marxa','parla',['Abaixa la feina d\'aquests dies.','Pregunta pel son, els exàmens i com es troba.'],'La família. Metge si dura o n\'hi ha d\'altres.','No ho arreglis amb més entrenament.','pla|fatiga'],
  ['menjar','Canvis amb el menjar o el pes','parla',['Parla-hi en privat i parteix del que has vist, no del cos.'],'Metge, amb la família si és segur. No cal esperar a estar-ne segur.','No comentis què menja ni com es veu.','salut|energia'],
  ['trist','Callat, sol o irritable fa dies','parla',['Busca un moment tranquil: «aquests dies et veig…».','Torna-hi a preguntar al cap de pocs dies.'],'Psicòleg o metge, amb la família si és segur.','No l\'interroguis davant dels altres.','salut|animic'],
  ['plegar','Diu que ho vol deixar','parla',['Escolta tot el motiu abans de respondre.','Ofereix una pausa o menys dies.'],'La família, si ell vol que hi siguis.','No li parlis de tot el que ha invertit.','salut|cremat']];
 // ——— Casos ——— Inventats. Separa el que es veu del que no se sap.
 const PASSOS6=['Què veus','Què no saps','Què fas tu','Qui hi ha d\'entrar','Què hi tornes a mirar'];
 const CASOS_SALUT=[
  {id:'hora',t:'Els divendres d\'hora',q:'Júnior, grup sencer.',ca:['Els divendres al matí neden més lents i fan errors que altres dies no fan.','Quant dormen, a quina hora sopen i si tenen exàmens.','Els ho preguntes a tots, sense apuntar qui. Proves de començar més tard o de canviar la feina d\'aquell dia.','Les famílies, perquè canvia l\'horari.','Si al cap de tres o quatre divendres arriben diferent i què en diuen ells.']},
  {id:'estira',t:'Ha crescut i ho ha perdut tot',q:'Infantil, 13 anys.',ca:['Roba curta, viratges massa a prop de la paret i «ja no em surt res».','Quant ha crescut, quant durarà i si té alguna molèstia.','Li expliques què passa. Consignes senzilles i refer les distàncies. Li preguntes si li fa mal res.','Ningú més, si no hi ha dolor. Si en té i dura, metge.','Si torna a trobar el gest i com parla d\'ell mateix.']},
  {id:'sopar',t:'Sopa sola a la sortida de club',q:'Infantil, competició fora.',ca:['Diu que ja ha menjat i deixa el plat. No és la primera vegada.','Si es troba malament, si no li agrada, si passa vergonya o si hi ha alguna cosa més.','No comentes el plat. Després, a part: «t\'he vist apagada, com estàs?».','La família, si és segur, i el metge si es repeteix. No cal saber què és.','Com està la setmana següent i si algú ja hi parla.']},
  {id:'espatlla',t:'Només li fa mal al principi',q:'Aleví, 12 anys.',ca:['Es toca l\'espatlla a l\'escalfament. Diu que després passa.','Quant fa que dura i si també li fa mal a casa o a l\'escola.','Treus pales i papallona aquell dia i busques què pot fer sense dolor. Li agraeixes que ho digui.','La família aquell mateix dia. Fisioterapeuta o metge si torna.','La sessió següent li ho tornes a preguntar tu, sense esperar que ho digui.']},
  {id:'grip',t:'Torna de la grip el dia abans de competir',q:'Absolut.',ca:['Cinc dies al llit. Avui no té febre i vol nedar demà.','Com respon a l\'esforç, perquè encara no n\'ha fet.','Una estona curta i còmoda, i esperes a veure com passa la nit.','La família, i el metge si va ser forta o no es troba bé.','Com està l\'endemà al matí. Si no està bé, no neda. N\'hi haurà més.']}];
 C.PRACTICA.salut=[
  {t:'La pausa de l\'aigua',q:'Totes les categories',fer:['A mitja sessió, tothom a la paret i l\'ampolla a la mà.','Mentre beuen, una pregunta al grup: com aneu avui?'],mira:'Qui no porta ampolla i qui no diu res.',diu:'Beure i dir com estàs formen part de l\'entrenament.'},
  {t:'Esforç o dolor?',q:'De benjamí a infantil',fer:['Dius frases i ells responen «sigo» o «ho dic»: cames cansades, un punt que fa mal, mal de cap, pit tancat.','Acaba sempre igual: si dubtes, ho dius.'],mira:'Si algú dubta amb una que has de parlar a part.',diu:'Dir que et fa mal no et treu cap lloc.'},
  {t:'La setmana en un full',q:'D\'infantil en amunt',fer:['Cadascú dibuixa la seva setmana: escola, piscina, àpats, amics i dormir. Se\'l queda.','Busca un forat per descansar i tria una cosa per canviar.'],mira:'Si tenen una tarda lliure. Només si te\'l volen ensenyar.',diu:'Descansar també es planifica.'},
  {t:'L\'assaig de l\'emergència',q:'Per a vosaltres, els entrenadors',fer:['Una vegada per temporada, amb la piscina: qui treu, qui truca al 112, qui porta el desfibril·lador i qui es queda amb el grup.','Apunteu què ha fallat i arregleu-ho.'],mira:'Quant trigueu a tenir el desfibril·lador al costat.',diu:'Als nens: si l\'entrenador ho diu, sortiu i us asseieu a la paret.'}];
 C.AVALUA.salut=[['Aprenc','Diu tres coses que l\'ajuden: dormir, menjar i beure.','Porta l\'ampolla i diu quan li fa mal alguna cosa.','Setmanes després ho fa sense que li recordis.'],['Perfecciono','Distingeix esforç i dolor amb un exemple.','Avisa quan està malalt o ha dormit poc.','Ho continua fent quan hi ha una competició a prop.'],['Analitzo','Explica què és normal en ell i què seria un canvi.','Sap a qui aniria si no està bé.','Ho ha fet servir, o sap que pot.'],['Entrenador','Diu què fa davant de cada senyal greu sense mirar-ho.','Ha fet l\'assaig d\'emergència aquesta temporada.','Parla del que fan, i mai de com són els cossos.']];
 C.UNITATS.push({id:'salut',t:'Salut',s:'Salut, recuperació i desenvolupament integral',idea:'Primer la persona. Tu notes, adaptes i acompanyes. Diagnosticar i tractar és cosa d\'un altre.',fitxes:SALUT});
 C.PARELLES.push(...`salut/son energia/recuperacio|salut/son salut/equilibri|salut/beure salut/menjar|salut/menjar salut/energia|salut/malalt pla/parada|salut/aire salut/urgent|salut/estirada pla/maduracio|salut/estirada energia/creixement|salut/regla salut/energia|salut/regla salut/intimitat|salut/cos salut/energia|salut/cos ment/identitat|salut/dolor pla/parada|salut/dolor forca/mob|salut/animic ment/derivar|salut/animic salut/intimitat|salut/equilibri pla/setmana|salut/cremat ment/motivacio|salut/cremat ment/identitat`.split('|').map(x=>x.split(' ')));
 Object.assign(C,{SALUT,BLOCS6,GRAUS,SENYALS,PASSOS6,CASOS_SALUT});
 if(nod)module.exports=C;
})(typeof self!=='undefined'?self:this);
