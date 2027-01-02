// Metodologia CNE, versió per a l'entrenador: metodologia 13 (vídeo i tecnologia) i metodologia 15 (acadèmia d'entrenadors). Només la carrega CNE Piscina, després d'unitats-entrenador-7.js.
// Textos de Claude, pendents de Nereu i de l'entrenador responsable. L'acadèmia no repeteix coneixement: el resumeix per decidir i porta a la fitxa on s'explica.
// No avalua cap entrenador, no desa què llegeix ningú i no assigna cap tasca.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,C=nod?require('./unitats-entrenador-7.js'):root.UNITATS_COACH;
 // ——— 13 · Vídeo i tecnologia ———
 const BLOCS8=[['veure','Veure i comparar'],['marcar','Marcar i cronometrar'],['creure','Què te\'n pots creure']];
 const TECNO=[
 {id:'lenta',b:'veure',t:'Càmera lenta, imatge a imatge',que:'Aturar el moviment per veure un moment que a ull passa massa de pressa.',
  per:'A velocitat real, tots acabem mirant el resultat. A poc a poc es veu l\'ordre: què va primer i què ve després.',
  com:['Una pregunta escrita abans de prémer el botó.','El mateix moment del cicle en dues repeticions, com a mínim.'],sap:[],
  cr:['Primer, sencer i a velocitat normal. Després, a poc a poc, només el tros que t\'interessa.','Ensenya primer una repetició bona del mateix nedador.'],no:['A poc a poc tot sembla més greu del que és.','Una imatge aturada no diu res de la coordinació: cal veure què passa abans i després.'],
  cinc:['Amb una pregunta, un tros curt i tornant a l\'aigua de seguida.','El nedador diu què ha vist abans que tu parlis, i prova una cosa.']},
 {id:'dos',b:'veure',t:'Dues execucions, una al costat de l\'altra',que:'Posar dos vídeos al mateix pas des d\'un moment comú: el senyal, l\'entrada de la mà o el contacte amb la paret.',
  per:'Comparar de memòria enganya. Amb el mateix punt zero es veu on comencen a ser diferents.',
  com:['Mateix angle, mateixa distància i mateix punt zero.','El primer moment en què se separen, no només el final.'],sap:[],
  cr:['Compara el nedador amb ell mateix. Un company pot ser un exemple si tots dos hi estan d\'acord.','Si els dos vídeos no graven les mateixes imatges per segon, mana el més lent dels dos.'],no:['Si la càmera ha canviat de lloc, la diferència pot ser de la càmera.','Que siguin diferents no diu quina és millor.'],
  cinc:['Dos intents seguits, una sola diferència buscada i gravats des del mateix lloc.','Trobeu tots dos el mateix moment on canvia.']},
 {id:'model',b:'veure',t:'El vídeo i el model en 3D',que:'El model ajuda a entendre un principi des d\'angles que a la piscina no tens. El vídeo ensenya la persona.',
  per:'Al laboratori pots marcar l\'inici i el final d\'un cicle, i el model va al mateix pas. Així es compara l\'ordre, no el ritme.',
  com:['En quin moment del cicle passa cada cosa.','Quina part de la diferència és del cos d\'aquell nedador.'],sap:[],
  cr:['Pregunta: «què fa el model en aquest moment i què fas tu?». No: «posa\'t igual».'],no:['El model està fet a mà i no està validat. No és cap mesura ni la tècnica de cap campió.','Encaixar el model amb el vídeo no demostra que el moviment sigui bo.'],
  cinc:['Triant un sol principi, com on és la mà quan gira el cos.','Explica el principi sense mirar el model.']},
 {id:'fases',b:'marcar',t:'Marcar les fases a mà',que:'Dir on comença i on acaba cada tros, amb una regla escrita i sempre la mateixa.',
  per:'Dues persones marquen moments diferents si no han acordat què miren. La regla va abans del vídeo.',
  com:['El primer fotograma on es compleix la regla.','Si un altre entrenador marca el mateix moment.'],
  sap:[['Amb 47 nedadors de selecció i una sola càmera, 21 de 25 mesures van sortir semblants entre dues persones. En canvi, només 7 de 16 coincidien prou amb l\'equip de referència.','camp24']],
  cr:['Marca dues vegades, en dies diferents, abans de refiar-te\'n.','Si no es veu, no es marca. «No es veu» també és una resposta.'],no:['Que tots dos marqueu igual no vol dir que el número sigui exacte.','Cap marca automàtica: la poses tu.'],
  cinc:['Dos entrenadors, el mateix vídeo i la regla escrita. Després, comparar.','Les diferències entre vosaltres són més petites que el canvi que busqueu.']},
 {id:'punts',b:'marcar',t:'Punts, angles i recorreguts',que:'Dibuixar damunt la imatge on és una articulació, quin angle fa a la pantalla i per on passa.',
  per:'Serveix per ensenyar i per parlar del mateix. Com a mesura, depèn d\'on és la càmera i de si el cos gira.',
  com:['Si la càmera és de costat i quieta.','Si la part del cos es mou en el pla de la imatge o se n\'acosta.'],
  sap:[['Amb una figura plana i al laboratori, mesurar de costat era el més fiable, i a 45 graus hi havia més error.','angle19'],['Amb sis càmeres calibrades, un punt sota l\'aigua s\'equivocava de 7 a 16 mil·límetres.','aigua15']],
  cr:['L\'angle del laboratori és a la pantalla i s\'arrodoneix. Fes-lo servir per comparar el mateix vídeo, no com a fita.'],no:['No dona metres, velocitats ni forces.','Cap angle és bo o dolent per si sol.'],
  cinc:['Dos punts i una línia per ensenyar una sola idea.','El nedador assenyala el que canviaria.']},
 {id:'temps',b:'marcar',t:'Temps de sortida, viratge, cicle i arribada',que:'Restar dos moments marcats al vídeo.',
  per:'El vídeo deixa repetir el moment tantes vegades com calgui. El dit, no. Però el resultat depèn de les imatges per segon i de qui marca.',
  com:['Els mateixos dos punts cada vegada.','Si la diferència és més gran que el que la càmera pot veure.'],
  sap:[['El temps de reacció, el vol i el gir a la paret no es van poder mesurar prou bé amb aquell equip. Els autors recomanen el temps al poiet.','camp24']],
  cr:['Cada temps porta al costat el seu marge nominal. Si dos intents hi caben, digues «no els distingim».','Per a la sortida, el senyal ha de sortir al vídeo: un llum és millor que el so, que arriba tard.'],no:['60 imatges per segon són 16,7 mil·lèsimes entre dues imatges. No és l\'error total.','No és cap temps oficial ni substitueix el protocol del test.'],
  cinc:['Amb els protocols de viratge i de sortida, i els intents decidits abans.','Un altre dia, la mateixa persona mesurant igual obté un resultat semblant.']},
 {id:'limits',b:'creure',t:'Què pot fallar en una imatge',que:'Set maneres d\'enganyar-se amb un vídeo ben gravat.',
  per:'Un número amb dos decimals sembla segur. La imatge que hi ha darrere pot no ser-ho.',
  com:['Abans de comparar: càmera quieta, mateix lloc, mateixa alçada i mateixes imatges per segon.'],sap:[],
  cmp:{t:'D\'on ve l\'error',c:['Què passa','Què hi pots fer'],l:[['Imatges per segon','El moment cau entre dues imatges','Gravar a 120 o 240 i dir el marge'],['Perspectiva','El que és a prop es veu més gran','De costat, lluny i a la mateixa alçada'],['Calibratge','Sense una mida coneguda al mateix lloc no hi ha metres','No donar distàncies'],['Refracció','L\'aigua desplaça el que hi ha a sota','No comparar sobre i sota l\'aigua'],['Sincronització','Dos vídeos o el so no comencen alhora','Un senyal que es vegi als dos'],['Oclusions','Bombolles, suro o un altre nedador tapen','No marcar el que no es veu'],['Fora de pla','El cos gira i l\'angle canvia sol','Comparar el mateix moment del gir']],n:'Aquests errors se sumen al de qui marca. El marge que ensenya el laboratori només compta el primer.'},
  cr:['Si dubtes de la imatge, grava un altre intent. No arreglis el número.'],no:['Cap correcció automàtica d\'aquests errors: l\'app no en sap la mida.'],
  cinc:['Gravant el mateix intent des de dos llocs i comparant què canvia.','Saps dir quina part del resultat no et creus.']},
 {id:'aparells',b:'creure',t:'Rellotges, sensors i intel·ligència artificial',que:'Cada aparell mesura algunes coses i n\'endevina d\'altres. S\'ha de comprovar dada per dada.',
  per:'Que encerti el temps no vol dir que encerti els cicles, el pols o l\'estil.',
  com:['Comptar tu mateix uns quants llargs i comparar-ho.','Què fa quan canvia d\'estil, s\'atura o fa tècnica.'],
  sap:[['En 18 estudis, la majoria de prototips, alguns sensors mesuraven bé algunes coses. Cada variable demanava la seva comprovació.','rellot22']],
  cr:['Pregunta abans de creure: qui ho ha comprovat, amb qui, en quin estil i contra què?','Un aparell sense comprovar pot obrir una pregunta. No tanca cap decisió.'],no:['Una puntuació de «recuperació» o de «càrrega» no és cap diagnòstic.','No enviem vídeos ni dades de menors a cap servei d\'intel·ligència artificial.'],
  cinc:['Una comprovació curta amb un entrenador adult: comptar i comparar.','Saps quines dades d\'aquell aparell no fas servir.']},
 {id:'gravar',b:'creure',t:'Gravar amb respecte',que:'Qui grava, per què, qui ho veu i quan s\'esborra es decideix abans.',
  per:'Són menors, en banyador. El vídeo més útil no val res si algú s\'hi sent exposat.',
  com:['Si el nedador està còmode i sap què es mirarà.','Si al fons hi surt algú que no hauria de sortir-hi.'],sap:[],
  cr:['Ara, el laboratori només es fa servir amb el vídeo de mostra, models en 3D o adults voluntaris.','Amb menors caldrà el permís de la família, el sí del nedador i el que digui el referent de protecció del club.','Es mira al moment i no es conserva per defecte.'],no:['Mai al vestidor ni a les dutxes.','El laboratori no puja, no envia i no desa cap vídeo. El que queda al carret del mòbil, l\'has d\'esborrar tu.'],
  cinc:['Assajant-ho entre entrenadors.','Tots sabeu dir què es pot gravar i què no.']}];
 C.PRACTICA.tecno=[
  {t:'Què creus que veurem?',q:'Amb el vídeo de mostra o el model en 3D',fer:['Abans: cadascú pensa què hi veurà. Qui vulgui ho diu.','Es mira una vegada sencer i una a poc a poc.','Es tria una sola cosa per provar.'],mira:'Si parlen del que es veu o del que suposen.',diu:'Primer mirar, després explicar.'},
  {t:'Dos entrenadors, un sol vídeo',q:'Per a vosaltres',fer:['Marqueu per separat els mateixos moments al laboratori.','Compareu. On no coincidiu, canvieu la regla, no el número.'],mira:'Quant us separeu i en quins moments.',diu:'Si no mirem igual, no mesurem igual.'},
  {t:'La càmera que enganya',q:'Per a vosaltres, amb un adult voluntari',fer:['El mateix gest, fora de l\'aigua, gravat de costat i de biaix.','Mireu l\'angle a la pantalla en tots dos.'],mira:'Quant canvia sense que hagi canviat el gest.',diu:'Part del que es veu és de la càmera.'}];
 C.AVALUA.tecno=[['Aprenc','Diu una cosa que ha vist.','Troba el moment que li demanes.','Un altre dia recorda què mirava.'],['Perfecciono','Diu què esperava i què ha vist.','Compara dos moments iguals.','Ho torna a fer amb un altre gest.'],['Analitzo','Explica per què una diferència petita pot no ser real.','Tria un angle que respon la seva pregunta.','Comprova una dada abans de creure-se-la.'],['Entrenador','Diu el marge d\'un temps abans de donar-lo.','No compara vídeos gravats de maneres diferents.','Repeteix les marques un altre dia i mira si coincideixen.']];
 C.UNITATS.push({id:'tecno',t:'Vídeo i tecnologia',s:'Laboratori tecnològic i anàlisi de vídeo',idea:'L\'eina respon millor quan la pregunta ja hi és. El que no es veu, no es mesura.',fitxes:TECNO});
 // ——— 15 · Acadèmia d'entrenadors ——— Sis preguntes a cada unitat, sempre les mateixes i en aquest ordre.
 const SIS=['Què necessito saber','Com ho aplico a la piscina','Què observo','Quins errors puc cometre com a entrenador','Com adapto la tasca','Quina decisió puc prendre després'];
 const BLOCS9=[['ull','Mirar i corregir'],['grup','Portar el grup'],['gent','Les persones']];
 const FORMACIO=[
 {id:'mirar',b:'ull',t:'Mirar el mateix',que:'Que dos entrenadors del club, davant del mateix nedador, parlin de la mateixa cosa.',
  sis:[['El que es veu, el que penses que ho causa i el que en faries són tres coses diferents.','Una sola repetició dolenta pot ser casualitat.'],['Tria un nedador i una part del gest. Mira\'l tres vegades abans de dir res.','Canvia de lloc: de cara, de costat i, si pots, des de sobre.'],['On comença el problema, no només on es veu.','Si passa sempre, només ràpid o només cansat.'],['Veure el que ja esperaves veure.','Comparar-lo amb el model i no amb ell mateix.'],['Demana el mateix gest més lent, amb una altra respiració o sense material.'],['Corregir ara, continuar mirant o deixar-ho córrer perquè no limita res.']]},
 {id:'correccio',b:'ull',t:'Donar una correcció',que:'Una idea, en el moment que la pot fer servir, i temps per provar-la.',
  sis:[['Corregir sempre i de seguida pot fer que depengui de tu.','Una consigna és per a aquell nedador, no per al llibre.'],['Pregunta primer què ha notat. Després, una cosa curta i que es pugui fer.','Deixa-li unes quantes repeticions sense dir res.'],['Què canvia a la repetició següent i si canvia el que volies.','Si ho sap dir amb les seves paraules.'],['Tres correccions en una sola parada.','Repetir la mateixa frase més fort.','Dir què no ha de fer sense dir què ha de fer.'],['Petits: una imatge. Grans: què busquem i per què.','Si no ho nota, canvia la tasca, no la frase.'],['Mantenir la consigna, canviar-la o esperar a un altre dia per veure si l\'ha après.']]},
 {id:'tasca',b:'ull',t:'Adaptar una tasca',que:'La mateixa intenció per a tothom i una manera de fer-la per a cadascú.',
  sis:[['Una tasca té una intenció. Si l\'adaptes i la perds, n\'has fet una altra.','Pots canviar la distància, el descans, la velocitat, el material o la consigna.'],['Prepara abans una versió més fàcil i una de més difícil.','Canvia una cosa cada vegada.'],['Si la majoria la pot fer bé i encara ha de pensar.','Qui s\'avorreix i qui es desfà.'],['Allargar la sèrie perquè va bé.','Donar als petits la sèrie dels grans, retallada.'],['Mal gest: més curt o més lent. Massa fàcil: més decisió, no més metres per norma.','Dolor: s\'atura i no s\'adapta.'],['Repetir-la, fer-la avançar, tornar enrere o canviar d\'objectiu.']]},
 {id:'segur',b:'grup',t:'Tenir el grup segur',que:'Veure tothom, sempre, i saber què fas si passa alguna cosa.',
  sis:[['Primer, les persones. La sessió, després.','Cap repte d\'aguantar l\'aire, ni de broma.','Què pots fer en un rescat depèn de la teva formació i del protocol de la piscina.'],['Abans de començar: quants són, qui falta, on és el socorrista, el telèfon i el desfibril·lador.','Col·loca\'t on vegis tots els carrils.'],['Qui no surt, qui canvia de color, qui s\'atura o calla.','Compta\'ls en entrar, al mig i en sortir.'],['Mirar el mòbil o el crono i perdre el grup de vista.','Deixar que algú continuï «perquè vol».'],['Aigua fonda, grup nombrós o material: menys activitat i més a prop.','Si no veus bé el fons, no s\'hi fa feina a sota.'],['Aturar la tasca, el nedador o la sessió. Si dubtes, 112.']],rev:'el socorrista i el responsable de primers auxilis',sal:1},
 {id:'sessio',b:'grup',t:'Del pla a la sessió',que:'Llegir per a què serveix avui i muntar una sessió que hi respongui.',
  sis:[['Què es busca aquesta setmana i què es va fer ahir.','Una zona és una velocitat de treball del CNE. No és cap mesura del cos.'],['Obre el dia al pla i llegeix l\'objectiu. Tria una part principal i fes que la resta hi ajudi.','Escriu què miraràs per saber si ha anat bé.'],['Si la part principal arriba quan encara estan frescos.','Si el que han nedat s\'assembla al que hi havia escrit.'],['Omplir el temps amb metres.','Canviar l\'objectiu a mitja sessió sense dir-ho a ningú.'],['Menys gent, menys temps o cansats: escurça la resta i protegeix la part que compta.'],['Mantenir demà com està o avisar qui porta el pla. El pla confirmat no es canvia sol.']],ob:[['Obre la planificació','planificacio'],['Crea un entrenament','entrenaments']]},
 {id:'relleu',b:'grup',t:'Passar el grup a un altre entrenador',que:'Que qui entra sàpiga, en un minut, què es busca, què s\'ha fet i a qui cal mirar.',
  sis:[['Qui rep el grup necessita quatre coses: objectiu, què ha quedat per fer, qui ha d\'anar amb compte i què has provat de nou.','Les dades de salut no es passen pel grup ni per un xat.'],['Digues-ho de paraula, a la vora i sense nedadors al davant.','Deixa fet el que és de l\'app: assistència i sessió nedada.'],['Si qui entra sap repetir la consigna que fèieu servir.'],['«Ja ho tens tot escrit», i no hi és.','Explicar un problema personal d\'un nedador que no fa falta.','Posar etiquetes: «aquest és gandul».'],['Entrenador nou: més detall i una sessió junts abans. Company de sempre: només el que ha canviat.'],['Continuar la consigna, ajornar la part difícil o parlar amb el responsable si hi ha un senyal d\'alerta.']],ob:[['Obre la planificació','planificacio'],['Passa llista','assistencia']],rev:'el referent de protecció del club, quan hi sigui'},
 {id:'cursa',b:'grup',t:'Acompanyar en una competició',que:'Fer que cada nedador arribi a la cambra sabent què vol provar.',
  sis:[['A prop de la cursa, poques idees i conegudes.','El primer que necessita en sortir de l\'aigua no és el temps.'],['Abans: quina és la teva idea? Després: què has notat?','Reparteix-te amb els altres entrenadors qui mira què.'],['Escalfament, espera, abric i menjar.','Què canvia entre l\'entrenament i la cursa.'],['Estrenar una tècnica aquell dia.','Parlar molt als que guanyen i poc als altres.','Repassar la cursa quan encara plora.'],['Debutant: acompanya\'l fins a la cambra. Experimentat: pregunta-li què vol de tu.'],['Una cosa per repetir i una per provar. Cap canvi de pla per una sola cursa.']]},
 {id:'conixer',b:'gent',t:'Conèixer cada nedador',que:'Saber què el fa venir, com aprèn i què li costa, sense fer-ne cap fitxa secreta.',
  sis:[['Créixer, els exàmens i els amics també entrenen.','Dos nedadors de la mateixa edat poden ser en moments molt diferents.'],['Parla un moment amb cada un al llarg de la setmana, sobretot amb els que no fan soroll.','Dona a triar alguna cosa: l\'ordre, la consigna o l\'estil.'],['Com entra a la piscina i com en surt.','Si demana ajuda i a qui.'],['Dir-li «talent» o «no val» i deixar de mirar-lo.','Voler fer de psicòleg o de metge.'],['Tímid: pregunta-li a part. Molt exigent: ajuda\'l a veure què ja fa bé.'],['Donar temps, canviar el repte o buscar la persona adequada si et preocupa.']],rev:'la persona de protecció de menors i un psicòleg de l\'esport'},
 {id:'casa',b:'gent',t:'Parlar amb les famílies',que:'Explicar què fem i per què, sense prometre resultats.',
  sis:[['Volen el millor per al seu fill i no tenen per què saber de natació.','El nedador té dret a saber què se\'n parla.'],['Reunió a principi de temporada: què busquem, com poden ajudar i amb qui han de parlar.','Un problema, en persona i amb calma. Mai a la grada ni després d\'una cursa.'],['Si pregunten pel nedador o només pel temps.','Com el nedador mira cap a la grada.'],['Comparar-lo amb un company.','Respondre en calent o per missatge.','Prometre una mínima o una selecció.'],['Família nova: comença pel que és normal al principi. Família que pressiona: escolta, i torna a què necessita ell.'],['Acordar una cosa petita, tornar a parlar-ne o portar-ho al responsable.']]}];
 // La resta de camps que esperen les fitxes surten de les sis preguntes: res escrit dues vegades.
 for(const x of FORMACIO)Object.assign(x,{com:x.sis[2],no:x.sis[3],per:x.sis[0][0],sap:[]});
 FORMACIO[1].sap=[['Formar entrenadors de joves va anar bé, de mitjana, per a ells i per als esportistes. L\'efecte canviava molt d\'un programa a l\'altre.','formar25']];
 // Criteri tècnic compartit i adaptat, no ensenyament idèntic. Proposta per acordar entre els entrenadors del club.
 const COMU={t:'Què compartim i què és de cadascú',c:['Igual per a tots','Ho tries tu'],l:[['Tècnica','Els principis i el nom de cada fase','La consigna, l\'exemple i l\'ordre'],['Seguretat','Supervisió, aire lliure, aturar-se i avisar','On et col·loques segons la piscina'],['Mesura','Punts, intents i quan un intent es compara','Quina pregunta fas avui'],['Sessió','L\'objectiu del pla','Com hi arribes amb aquell grup'],['Tracte','Respecte, escoltar i cap etiqueta','El teu caràcter'],['Després','Què ha passat, dit amb fets','Què proves demà']],n:'Proposta, per parlar-la entre tots els entrenadors. Compartir criteri no és ensenyar tots igual.'};
 const RUTA=[['Mira','Una sessió d\'un company. Tu només observes: què buscava i com ho ha sabut?'],['Ajuda','Portes un tros curt que heu preparat junts.'],['Porta','Portes la sessió i el company et mira una sola cosa, la que tu triïs.'],['Comparteix','Ara et miren a tu. Acabeu dient què us emporteu cadascú.']];
 C.PRACTICA.formacio=[
  {t:'Deu minuts de mirar junts',q:'Dos entrenadors, al final d\'una sessió',fer:['El mateix nedador, la mateixa part del gest i en silenci.','Cadascú escriu en un paper què ha vist, sense causes.','Compareu: què heu vist tots dos?'],mira:'Si barregeu el que es veu i el que penseu.',diu:'Primer els fets.'},
  {t:'Una consigna, tres nedadors',q:'Qualsevol sessió',fer:['Tria un principi, com el cos llarg en deixar la paret.','Digues-lo de tres maneres a tres nedadors diferents.'],mira:'Quina manera ha canviat el gest i quina només ha fet dir que sí.',diu:'El principi és el mateix. Les paraules, no.'},
  {t:'El relleu d\'un minut',q:'Quan un entrenador plega i un altre entra',fer:['Objectiu, què queda, qui vigilar i què heu provat.','Qui entra ho repeteix amb les seves paraules.'],mira:'Què s\'ha perdut pel camí.',diu:'El grup nota si parleu entre vosaltres.'}];
 C.AVALUA.formacio=[['Començo','Diu què buscava la sessió que ha vist.','Porta un tros curt sense perdre el grup de vista.','Recorda la intenció quan la repeteix.'],['Tinc ofici','Separa el que veu del que suposa.','Adapta la tasca sense canviar-ne la intenció.','Comprova un altre dia si el que va corregir s\'ha quedat.'],['Acompanyo','Diu què va costar-li a ell quan començava.','Observa un company nou i en parla amb fets.','Torna a mirar-lo un altre dia, per la mateixa cosa.'],['Coordino','Explica un criteri comú amb exemples.','Observa un company i li fa una sola pregunta útil.','Torna a mirar els acords del grup cada temporada.']];
 C.UNITATS.push({id:'formacio',t:'Acadèmia d\'entrenadors',s:'Formació d\'entrenadors i famílies',idea:'Un criteri compartit i moltes maneres d\'ensenyar-lo.',fitxes:FORMACIO});
 C.PARELLES.push(...`tecno/lenta aprendre/video|tecno/lenta aprendre/focus|tecno/dos rend/error|tecno/model aprendre/video|tecno/fases rend/tests|tecno/fases tecno/temps|tecno/punts aigua/individual|tecno/punts tecno/limits|tecno/temps rend/sortides|tecno/temps rend/viratges|tecno/limits rend/valid|tecno/aparells rend/cicle|tecno/aparells rend/valid|tecno/gravar salut/intimitat|tecno/gravar tecno/lenta|formacio/mirar aprendre/detectar|formacio/mirar tecno/fases|formacio/correccio aprendre/feedback|formacio/correccio aprendre/consignes|formacio/tasca aprendre/etapes|formacio/tasca aprendre/corregir|formacio/segur salut/urgent|formacio/segur salut/aire|formacio/sessio pla/objectiu|formacio/sessio pla/combinar|formacio/relleu pla/setmana|formacio/relleu pla/revisar|formacio/cursa comp/despres|formacio/cursa comp/preparar|formacio/conixer ment/motivacio|formacio/conixer ment/derivar|formacio/casa ment/expectatives|formacio/casa salut/cremat`.split('|').map(x=>x.split(' ')));
 // ——— Enllaços amb el seu perquè ——— Cada parella diu en una frase què hi trobaràs. Les que ja tenien matís no es toquen. [parella, frase, tipus si canvia]
 const PERQUE=`energia/sistemes rend/parcials|Els parcials no permeten determinar quant hi ha posat cada sistema d'energia.
aprendre/etapes forca/coor|Coordinar en sec i a l'aigua demana el mateix: pràctica variada i temps.
forca/fg pla/combinar|On posar la força perquè no espatlli la feina d'aigua que importa.
energia/adaptacions forca/hip|El múscul també canvia amb setmanes i menjar, no amb una sessió.
forca/pot rend/transferencia|Saltar millor s'ha de comprovar a la sortida, amb el mateix tram.
forca/cea rend/transferencia|Rebotar millor a terra no assegura res a la paret. Es mira nedant.
energia/sistemes pla/prova|Quant dura la prova orienta la feina. No la decideix.
energia/aerobic pla/carrega|La base es fa amb hàbit i es controla mirant com respon.
energia/neuromuscular forca/pot|Totes dues demanen estar fresc i poca quantitat.|fi
energia/llindars energia/vo2|Dues maneres de descriure la intensitat, que no s'han de canviar l'una per l'altra.
aigua/ritmes energia/ritmes|Canviar el ritme canvia alhora l'esforç i la braçada.
aigua/eficiencia energia/economia|Gastar menys a la mateixa velocitat no es veu comptant braçades.
energia/fatiga pla/fatiga|Del cansament d'una sèrie al que s'acumula en setmanes.
energia/fatiga rend/cansat|Què canvia quan es cansa es pot mirar. La causa, no.
energia/recuperacio pla/setmana|L'ordre dels dies també decideix com es recupera.
energia/adaptacions rend/resposta|Cadascú respon diferent i a un ritme diferent.
energia/creixement pla/maduracio|Créixer canvia el cos i l'esforç. Demana mirar més, no aturar-ho tot.
aprendre/focus ment/concentracio|On posa l'atenció afecta com aprèn i com competeix.
aprendre/consignes ment/consigna|La consigna que li dius tu i la que es diu ell.
ment/objectius pla/objectiu|L'objectiu del nedador i el del pla s'han d'entendre l'un amb l'altre.
aigua/sortida ment/visualitzar|Imaginar la sortida ajuda a repassar-ne l'ordre. No substitueix practicar-la.
ment/nervis ment/rutina|Una rutina coneguda pot ajudar a portar els nervis.
ment/rutina pla/capdins|La rutina s'assaja als entrenaments, no s'estrena competint.
ment/errors rend/explicar|Com li expliques el resultat canvia el que fa amb l'error.
ment/confianca rend/longitudinal|Veure el camí sencer dona més confiança que un sol temps.
ment/motivacio rend/explicar|Parlar del que depèn d'ell ajuda més que parlar del lloc.
ment/equip ment/motivacio|Sentir-se del grup és un dels motius per tornar.
ment/expectatives ment/pressio|Les expectatives dels altres poden acabar sent pressió.
ment/gaudi ment/motivacio|Qui s'ho passa bé té més motius per continuar.
ment/consigna ment/dialeg|De la paraula de l'entrenador a la que es diu a si mateix.
ment/pressio pla/afinar|Amb menys metres queda més temps per pensar. Parla-hi.
ment/identitat pla/llarg|Ser més coses que nedador ajuda a fer un camí llarg.
aprendre/rendir aprendre/retenir|Fer-ho bé avui i recordar-ho un altre dia són dues coses.
aprendre/consignes aprendre/explicit|Quantes paraules calen depèn del que ja domina.
aprendre/feedback rend/explicar|El resultat també és informació: tria quan i com la dones.
aprendre/repetir pla/estils|Repartir els estils també és repartir la pràctica.
aigua/coordinacio aprendre/parts|Quan val la pena separar el gest i quan s'ha d'ajuntar.
aprendre/retenir rend/resposta|Abans de dir que ha respost, comprova que encara ho fa.
aprendre/corregir pla/revisar|Una correcció que dura setmanes també es revisa amb el pla.
aprendre/video rend/sortides|La sortida passa massa de pressa per veure-la bé a ull.
aigua/posicio aigua/resistencia|La posició canvia el forat que el cos obre a l'aigua.
aigua/velocitat2 energia/ritmes|Anar una mica més ràpid costa força més, pel fre de l'aigua.|fi
aigua/flotacio aigua/individual|Com sura cada cos canvia la línia i la batuda que li cal.
aigua/mans aigua/propulsio|La mà empeny segons cap on s'orienta i com es mou.
aigua/brasa aigua/continuitat|A braça la velocitat puja i baixa més que als altres estils.
aigua/frequencia rend/cicle|La freqüència i la distància per cicle es llegeixen juntes i amb la velocitat.
aigua/crol aigua/mans|El recorregut de la mà a crol és de cadascú. No n'hi ha un de sol.
aigua/esquena aigua/posicio|A esquena, el cap i el maluc decideixen bona part de la línia.
aigua/ondulacio aigua/papallona|L'ona és comuna, però a papallona hi entren braços i respiració.
aigua/sortida rend/sortides|Primer entendre'n els trossos, després mesurar-los.
aigua/viratge rend/viratges|Primer entendre'n les fases, després mesurar-les.
aigua/arribada rend/viratges|L'arribada es mesura amb un punt fix, com el viratge.
aigua/amplitud aigua/ondulacio|Més amplada no és sempre més avanç: depèn del ritme i del turmell.
aigua/impuls aigua/transicio|El que guanyes a la paret es perd o es conserva en sortir a dalt.
aigua/individual pla/maduracio|Un cos que creix canvia de mides i ha de tornar a trobar el gest.
aigua/ritmes rend/cansat|Compara el gest a ritmes iguals abans de dir que és cansament.
pla/models pla/objectiu|Primer l'objectiu, després la manera d'organitzar-ho.
energia/adaptacions pla/parada|Què es perd i què es conserva quan s'atura.
pla/mesura rend/error|Un canvi més petit que l'error no serveix per decidir el pla.
pla/revisar rend/pregunta|Revisar el pla comença per una pregunta, no per un test.
pla/carrega rend/resposta|El que has posat i com hi ha respost són dues dades diferents.
pla/maduracio rend/longitudinal|Quan creix, un temps aturat uns mesos no vol dir estancament.
rend/error rend/valid|Una mesura ha de mesurar el que toca i fer-ho amb poc error.
rend/tests rend/valid|Triar el test que respon la pregunta i no un altre.
energia/recuperacio salut/son|Dormir és la part de la recuperació que no s'entrena.
salut/equilibri salut/son|Omplir massa els dies acostuma a treure hores de son.
salut/beure salut/menjar|Beure i menjar es planifiquen junts el dia que es neda.
salut/energia salut/menjar|Menjar poc per al que es gasta pot fer mal. Davant del dubte, metge.
pla/parada salut/malalt|Tornar després d'estar malalt és a poc a poc i amb el metge si cal.
salut/aire salut/urgent|Un problema a l'aigua per aguantar l'aire és una emergència.
pla/maduracio salut/estirada|La mateixa estirada, vista des del pla i des del cos.
energia/creixement salut/estirada|Per què un cos que creix es cansa i es mou diferent.
salut/intimitat salut/regla|Parlar de la regla demana respecte i un lloc tranquil.
salut/cos salut/energia|Els comentaris sobre el cos poden fer que algú mengi menys.
ment/identitat salut/cos|Valdre per com neda o per com es veu: dues trampes semblants.
pla/parada salut/dolor|Si hi ha dolor, primer es valora. El pla s'espera.
ment/derivar salut/animic|Quan el que notes ja no és feina d'entrenador.
salut/animic salut/intimitat|El que t'expliqui es tracta amb discreció, però no es guarda si hi ha perill.
pla/setmana salut/equilibri|La setmana també és escola, amics i descans.
ment/motivacio salut/cremat|Perdre les ganes de mica en mica és un senyal per parlar-ne.
ment/identitat salut/cremat|Si tot és nedar, una mala temporada pesa molt més.
comp/especific pla/prova|Què hi ha d'haver a la feina perquè s'assembli a la prova.
comp/curt energia/neuromuscular|A les curtes cal fer força de pressa, i això demana descans.
comp/fisio energia/sistemes|La barreja d'energia depèn dels segons, no del nom de la prova.
comp/curt rend/sortides|Com més curta és la prova, més hi pesa la sortida.
comp/mig energia/llindars|Aguantar el ritme no es resumeix en un sol llindar.
comp/mig comp/repartir|Al 200 i al 400, repartir-se malament es paga.
comp/llarg energia/aerobic|La prova llarga viu de la base, però també de la tècnica.
comp/llarg comp/repartir|Un ritme que es pugui repetir fins al final.
comp/ritme energia/ritmes|El ritme de prova i la zona d'entrenament no són el mateix.
aigua/crol comp/crolc|Del gest a com canvia entre un 50 i un 1500.
aigua/esquena comp/esquenac|Del gest a comptar les banderes a ritme de cursa.
aigua/brasa comp/brasac|Del gest a quant lliscar segons la prova.
aigua/papallona comp/papac|Del gest a mantenir-lo quan costa.
comp/estilsc pla/estils|Els estils es planifiquen amb els canvis inclosos.
comp/brasac comp/estilsc|La braça dins dels estils arriba amb les cames cansades.
comp/preparar ment/rutina|La rutina d'abans, amb el que ja coneix.
comp/entre comp/preparar|Preparar la segona prova comença en acabar la primera.
comp/capc ment/concentracio|Una idea curta, per tornar-hi quan el cap se'n va.
comp/capc ment/dialeg|Què es diu a si mateix quan la cursa costa.
comp/entre salut/menjar|Entre proves, menjar i beure conegut.
comp/individual pla/llarg|Trobar la prova no té pressa.
comp/curt comp/individual|Anar bé al 50 ara no el fa velocista per sempre.
comp/despres rend/explicar|Com parlar d'un resultat sense fer-ne un judici.
comp/despres ment/errors|De la mala cursa a una cosa per provar.
tecno/lenta aprendre/video|Com mirar-ho i com fer que n'aprengui.
tecno/lenta aprendre/focus|Una sola cosa per mirar, una sola cosa per fer.
tecno/dos rend/error|Abans de veure una diferència, mira si és més gran que l'error.
tecno/model aprendre/video|El model ensenya la idea. El vídeo, la persona.
tecno/fases rend/tests|Les fases que marques són les del protocol.
tecno/fases tecno/temps|Sense una regla per marcar, el temps no vol dir res.
tecno/punts aigua/individual|L'angle que es veu depèn també del cos de cadascú.
tecno/punts tecno/limits|Per què l'angle de la pantalla no és el del cos.
tecno/temps rend/sortides|Quins trossos de la sortida es poden mirar en vídeo.
tecno/temps rend/viratges|Els mateixos dos punts, abans i després de la paret.
tecno/limits rend/valid|Una imatge bonica també pot ser una mala mesura.
tecno/aparells rend/cicle|Compta tu els cicles abans de creure't els del rellotge.
tecno/aparells rend/valid|La mateixa exigència per a un aparell que per a un test.
tecno/gravar salut/intimitat|El dret a no ser gravat passa davant de qualsevol anàlisi.|se
tecno/gravar tecno/lenta|Abans de gravar, decideix qui ho veurà i quan s'esborra.
formacio/mirar aprendre/detectar|Trobar la causa demana haver mirat bé abans.
formacio/mirar tecno/fases|La mateixa regla per mirar a ull i en vídeo.
formacio/correccio aprendre/feedback|Quant dir i quan callar.
formacio/correccio aprendre/consignes|Paraules per a cada moment d'aprenentatge.
formacio/tasca aprendre/etapes|Què canviar segons on és en aquella habilitat.
formacio/tasca aprendre/corregir|Canviar la tasca també és corregir.
formacio/segur salut/urgent|Què fer i a qui avisar, abans que passi.|se
formacio/segur salut/aire|Per què cap repte d'aire és un joc.|se
formacio/sessio pla/objectiu|La sessió comença per l'objectiu.
formacio/sessio pla/combinar|Què posar junt i què separar el mateix dia.
formacio/relleu pla/setmana|Qui entra ha de saber on és la setmana.
formacio/relleu pla/revisar|El que has vist ajuda a revisar el pla.
formacio/cursa comp/despres|La conversa de després, pas a pas.
formacio/cursa comp/preparar|Què es prepara abans de sortir de casa.
formacio/conixer ment/motivacio|Què el fa venir canvia amb els anys.
formacio/conixer ment/derivar|Saber quan la persona adequada no ets tu.|se
formacio/casa ment/expectatives|Parlar del que s'espera abans que pesi.
formacio/casa salut/cremat|La família sovint nota abans que tu que ha perdut les ganes.`.split('\n').map(l=>l.split('|'));
 C.posaE(PERQUE.map(([p,m,t])=>[p,t||C.ENLLACOS[p.split(' ').sort().join(' ')]?.[0]||'am',m]));
 Object.assign(C,{TECNO,BLOCS8,FORMACIO,BLOCS9,SIS,COMU,RUTA});
 if(nod)module.exports=C;
})(typeof self!=='undefined'?self:this);
