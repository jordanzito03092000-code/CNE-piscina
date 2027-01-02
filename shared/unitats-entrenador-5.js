// Metodologia CNE, cinquena entrega, versió per a l'entrenador: anàlisi del rendiment i avaluació esportiva. Només la carrega CNE Piscina, després d'unitats-entrenador-4.js.
// Mateixes etiquetes: sap (evidència, amb font), per (justificació), cr (criteri del CNE), hi (hipòtesi), com (què observar), no (límits), cinc (com ho entrenem i com sabem si funciona).
// Textos de Claude, pendents de Nereu i de l'entrenador responsable. Ajuda a llegir dades: no dona veredictes, no té llindars de millora, no prediu marques i no desa res.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,C=nod?require('./unitats-entrenador-4.js'):root.UNITATS_COACH;
 const BLOCS5=[['mesurar','Mesurar bé'],['trossos','La cursa, tros a tros'],['temps','Al llarg dels mesos']];
 const RENDIMENT=[
 // ——— Mesurar bé ———
 {id:'pregunta',b:'mesurar',t:'Primer la pregunta, després el test',que:'Que cada mesura respongui una pregunta que et faria canviar alguna cosa.',
  per:'Un test costa temps, esforç i nervis. Si surti el que surti faràs el mateix, no cal fer-lo.',
  com:['Si pots dir abans: «si surt això, faré allò».','Quants tests tens que ningú no torna a mirar.'],
  sap:[['En nedadors d\'elit, els canvis als tests i a la competició anaven junts només en part.','tests08']],
  cr:['Una pregunta, una mesura principal i una observació. Res més.','Sempre que es pugui, el test és una part de l\'entrenament i no un dia a part.','Un test no decideix qui competeix ni qui és millor.'],no:['Un test no prediu quina marca farà ningú.'],
  cinc:['Escrivint la pregunta abans de triar la prova. «Surt millor de la paret?» demana una cosa diferent de «aguanta més?».','Després del test, alguna cosa de l\'entrenament canvia o es manté per un motiu que pots explicar.']},
 {id:'valid',b:'mesurar',t:'Vàlid, fiable i útil',que:'Tres preguntes per a qualsevol mesura: mesura el que dic? Surt semblant si la repeteixo? Em serveix per decidir?',
  per:'Un cronòmetre pot ser molt precís i no respondre la pregunta. Un 400 diu com ha nedat un 400: no diu si li falta base, tècnica o ganes.',
  com:['Si dues persones que mesuren obtenen el mateix.','Si el nedador coneix el test o encara l\'està aprenent.'],
  sap:[['Nedadors de 15 anys que no coneixien un test de graons sortien massa ràpid i acabaven massa lents, també el segon dia.','graons15'],['La fiabilitat es coneix repetint la prova quan res no ha canviat.','fiable00']],
  cr:['Les primeres vegades serveixen per aprendre el test. No les compares amb les següents.','Si una mesura no es pot repetir igual, es queda com a observació.'],no:['Que un test surti fiable amb nedadors d\'elit no vol dir que ho sigui amb els teus.'],
  cinc:['Fent el mateix test curt dos dies propers, sense haver canviat res, per veure quant balla amb el teu grup.','Ja no et sorprèn que un dia surti una mica diferent, i saps quan una cosa et crida l\'atenció de debò.']},
 {id:'error',b:'mesurar',t:'Quant balla un número',que:'Separar quatre coses que van barrejades en un temps: l\'error de mesurar, el dia, el que ha canviat de debò i la sort.',
  per:'El mateix error del dit pesa molt en un viratge i gairebé res en un 200. I la millor marca sol ser un dia en què tot va sortir bé: el següent, el més normal és tornar cap al de sempre.',
  com:['Qui cronometra, des d\'on i amb quin senyal: peus, mans o cap.','Si compares amb la millor marca o amb les habituals.'],
  sap:[['En un mateix nedador, la mateixa prova balla d\'una competició a l\'altra, també a l\'elit.','pyne04'],['Aquesta variació és una mitjana de grup i barreja l\'error amb canvis de debò.','consistent00'],['Amb vídeo, el total d\'un viratge es mesura bé. Els trams de 5 metres, els angles i la reacció, no.','camp24']],
  cr:['Diem «diferència observada». «Millora» ho diem quan es repeteix i hi ha alguna cosa més que hi encaixa.','En distàncies curtes, vídeo o diverses repeticions. Un sol temps a mà no es llegeix.'],no:['Cap percentatge fix no separa una millora de debò del soroll.','No hem trobat cap xifra fiable de l\'error de cronometrar a mà a la piscina.'],
  cinc:['Cronometrant sempre la mateixa persona, des del mateix lloc i amb el mateix senyal.','Dues persones que miren la mateixa repetició donen temps propers.']},
 {id:'tests',b:'mesurar',t:'Tests de control a la piscina',que:'Poques proves, curtes i sempre iguals, que es repeteixen durant la temporada.',
  per:'El valor d\'un test és a la repetició. Canviar-lo cada mes és no tenir-ne cap.',
  com:['Mateixa piscina, sortida, descans, escalfament i moment de la setmana.','Si l\'esforç ha estat el que demanaves.'],
  sap:[['Nedadors d\'elit milloraven durant la temporada i en perdien la major part a l\'estiu: el moment de l\'any canvia el resultat.','tests06'],['Cada nedador feia un camí diferent.','tests06']],
  cr:['Amb els petits, tests de saber fer: un viratge net, una sortida segura, els quatre estils. El temps, si de cas, de regal.','Amb els grans, un o dos per cicle, lligats al que esteu treballant.','Si arriba malalt, cansat o nerviós, no és dia de test.'],no:['Comparar un test de setmana dura amb un de setmana suau.','Comparar nedadors entre ells.'],
  cinc:['Fent servir els protocols que ja hi ha a «Tests de control», sempre amb les mateixes condicions.','Tens tres o quatre punts comparables del mateix nedador, i no vint de diferents.']},
 {id:'critica',b:'mesurar',t:'Velocitat crítica: una ajuda',que:'Una estimació feta amb dues distàncies nedades a tope, com 200 i 400. Ajuda a triar un ritme per començar.',
  per:'És un càlcul, no una mesura del cos. Canvia amb les distàncies que tries i amb com s\'han nedat.',
  com:['Si pot repetir aquell ritme amb el gest sencer.','Com el troba: còmode, exigent o impossible.'],
  sap:[['En nedadors de 14 anys, sortia una mica més alta que la velocitat que podien mantenir amb el lactat estable.','critica19'],['Seguit, no tothom aguantava mitja hora a aquell ritme.','nikitakis19']],
  cr:['És auxiliar. No en diem llindar i no la fem servir per posar etiquetes.','Mana el que veus: si no aguanta bé, s\'abaixa.'],no:['No és cap llindar fisiològic mesurat.','Amb nedadors que encara no saben repartir un 400, el resultat diu poc.'],
  cinc:['Partint del ritme calculat, provant unes repeticions i ajustant segons com surten.','El ritme ajustat es pot repetir un altre dia i el nedador el reconeix.']},
 // ——— La cursa ———
 {id:'parcials',b:'trossos',t:'Llegir els parcials',que:'Veure on es guanya i on es perd temps, i fer-ne una pregunta.',
  per:'El primer parcial porta la sortida i no es compara amb els altres. Un final que cau pot ser motor, tècnica, tàctica o haver sortit amb pressa: el parcial diu on, no per què.',
  com:['La diferència entre parcials iguals: el segon amb el tercer, no amb el primer.','Què fa la braçada on cau el temps.'],
  sap:[['Al 200, amb els anys els nedadors reparteixen més igual: és una cosa que s\'aprèn.','repartir23'],['En un 200 crol, l\'últim 50 torna a demanar més energia ràpida.','figueiredo11']],
  cr:['Compara la cursa amb altres curses seves de la mateixa prova.','Amb els petits, una sola pregunta: «has pogut acabar com has començat?».'],hi:['Que un repartiment més igual li anirà millor. Cal provar-ho en aquell nedador i en aquella prova.'],no:['No hi ha un repartiment correcte per a tothom.','Els parcials no mesuren cap sistema energètic.'],
  cinc:['Nedant la mateixa distància amb dues maneres de sortir, en dies diferents.','Sap dir com la vol repartir i els parcials s\'hi assemblen.']},
 {id:'cicle',b:'trossos',t:'Freqüència i distància per cicle',que:'Entendre com fa la velocitat: quants cicles per minut i quants metres a cada un.',
  per:'Velocitat és una per l\'altra. Dos nedadors poden anar igual de ràpid amb combinacions diferents, i el cos, la prova i la fatiga la canvien.',
  com:['Les dues alhora i amb la velocitat al costat.','Un tros net: sense sortida, viratge ni lliscament.'],
  sap:[['En velocistes de 15 i 16 anys, la velocitat depenia de totes dues.','morais22'],['En una temporada, amb 12 anys, el que més va canviar va ser la distància per cicle. També van créixer.','ferreira21'],['Els de nivell nacional feien braçades més iguals, sense més freqüència.','regular24']],
  cr:['Comptar braçades soles no diu si neda millor. Apunta sempre temps i braçades.','No hi ha cap objectiu de braçades per edat ni per talla.'],hi:['Que un petit canvi de freqüència li anirà bé. Es prova amb el temps, el que nota i un altre dia.'],no:['Menys braçades no vol dir més eficiència: pot ser que llisqui massa o que empenyi menys.','L\'eficiència no es pot mesurar amb un cronòmetre.'],
  cinc:['Jugant amb tres freqüències a la mateixa distància i mirant què passa amb el temps.','Pot canviar de freqüència quan vol sense perdre la posició.']},
 {id:'sortides',b:'trossos',t:'Mirar una sortida',que:'Separar-la en trossos: bloc, vol, entrada, sota l\'aigua i primeres braçades.',
  per:'El temps als 15 metres ho suma tot. Si només tens aquest número, no saps quin tros cal treballar.',
  com:['Per on entren mans, cap i peus.','Si surt a la superfície ja movent-se o s\'ha aturat.','El temps fins a una marca fixa, sempre la mateixa.'],
  sap:[['Com més curta és la prova, més hi pesa la sortida. Dades d\'elit.','acic21'],['El temps de bloc es pot mesurar bé amb vídeo. Angles i reacció, no.','camp24'],['Cap estudi de la revisió mirava menors en competició.','curses20']],
  cr:['Marca una distància que el nedador pugui fer bé. Els petits surten molt abans dels 15: compara al mateix punt.','Del poiet, només amb aprenentatge previ, instal·lació adequada i tu al davant.'],no:['Els 15 metres són un límit del reglament, no un objectiu.','Aguantar més sota l\'aigua no és mesurar millor.'],
  cinc:['Gravant poques sortides, fresques i des del mateix lloc, i mirant-ne un sol tros.','El tros treballat canvia i el temps a la marca no empitjora.']},
 {id:'viratges',b:'trossos',t:'Mirar viratges i arribades',que:'Mesurar d\'un punt fix abans de la paret a un punt fix després, i l\'arribada fins que toca.',
  per:'En piscina de 25 hi ha molts viratges, i cada un es pot mirar. Però si canvies els punts, canvies el número.',
  com:['Velocitat amb què arriba, distància a la paret, empenta i sortida en línia.','Si l\'últim viratge s\'assembla al primer.','Si neda fins a la paret o llisca els últims metres.'],
  sap:[['En curses llargues en piscina de 25, els viratges sumaven més de la meitat del temps, comptant fins a 10 metres després de la paret.','acic21'],['Es van alentint durant la cursa, sobretot abans de la paret.','girs22'],['L\'arribada és el tram menys estudiat.','curses20']],
  cr:['Tria els punts, escriu-los i no els canviïs en tota la temporada.','Mira també el final de la cursa: un viratge bo només en fresc és a mig aprendre.'],no:['Els percentatges d\'elit no diuen quant hi perd el teu nedador.','Un viratge més ràpid amb una sortida sense línia pot costar temps més enllà.'],
  cinc:['Comparant el primer i l\'últim viratge de la mateixa sèrie, amb els mateixos punts.','La diferència entre el primer i l\'últim es fa petita, i a la cursa també.']},
 {id:'cansat',b:'trossos',t:'Velocitat quan està cansat',que:'Saber què perd primer: velocitat, freqüència, distància per cicle, posició o atenció.',
  per:'Dos nedadors que perden el mateix temps ho poden fer per camins diferents. La tasca que els convé, també.',
  com:['El mateix tros al principi i al final: temps, cicles i una cosa de tècnica.','Què en diu: cames, aire, cap?'],
  sap:[['Amb 12 i 13 anys, en un 50 a tope, als segons 25 metres el maluc girava més i els costats s\'assemblaven menys.','cansat25']],
  cr:['Es mira en sèries que ja fa. No cal inventar una prova per cansar-lo.','Si el gest es perd del tot, s\'atura: ja tens la resposta.'],hi:['Que la primera cosa que es perd és la que cal entrenar. Pot ser només el senyal que es veu.'],no:['La caiguda no diu, sola, si el problema és aeròbic, de força o de tàctica.','No es fa servir per veure qui aguanta més.'],
  cinc:['Posant una sola consigna a les últimes repeticions i comparant-les amb les primeres.','Manté el gest una mica més enllà i ho nota.']},
 // ——— Al llarg dels mesos ———
 {id:'longitudinal',b:'temps',t:'Comparar-lo amb ell mateix',que:'Mirar un nedador al llarg del temps, amb les mateixes condicions i més d\'un indicador.',
  per:'La comparació amb el grup barreja creixement, anys d\'entrenament i dies. La seva història diu més, sobretot si hi apuntes què passava.',
  com:['La direcció de diverses mesures, no l\'última.','Què més ha canviat: talla, son, escola, feina, piscina.'],
  sap:[['A la mateixa edat, uns milloraven molt d\'un any a l\'altre i altres gens.','anual20'],['La millora anual es fa petita amb l\'edat.','progres25'],['Els qui van arribar més amunt no eren els qui milloraven més de pressa al principi.','progres25']],
  cr:['Mira la temporada sencera i la mateixa època d\'altres anys.','Un any sense baixar marques no és un any perdut si hi ha coses noves que sap fer.'],no:['Les corbes de grup no són el camí que ha de seguir ningú.','No en surt cap predicció ni cap puntuació de talent.'],
  cinc:['Apuntant al costat de cada marca la piscina, el moment i una observació.','Pots explicar la temporada d\'un nedador sense parlar només de la millor marca.']},
 {id:'transferencia',b:'temps',t:'Del treball en sec a l\'aigua',que:'Comprovar si el que millora en sec arriba a alguna cosa que es pugui veure nedant.',
  per:'Saltar més alt és una capacitat. Sortir millor de la paret és una habilitat. Entre una i l\'altra hi ha d\'haver pràctica a l\'aigua.',
  com:['L\'exercici: el fa millor?','L\'aigua: el tros que s\'hi assembla, als mateixos punts.','Un tros que no hauria de canviar, per comparar.'],
  sap:[['En nens de 10 anys, vuit setmanes de salts van millorar els 15 metres amb sortida més que nedar només.','salts19'],['Quatre de sis estudis milloren alguna part del viratge.','hermosilla21'],['En joves, els més forts solen nedar més ràpid, però gairebé tot són fotos d\'un dia.','fisic24']],
  cr:['Abans de començar, escriu quin tros de la cursa hauria de canviar.','Si el sec millora i l\'aigua no, primer pregunta\'t si ho heu practicat nedant. Després, si calia.'],hi:['Que la potència guanyada passa a l\'empenta de la paret d\'aquell nedador.'],no:['Que millorin alhora no demostra que l\'un hagi causat l\'altre.','Un error a l\'aigua no demana, tot sol, cap exercici en sec.'],
  cinc:['Ajuntant la mateixa setmana el treball en sec ja autoritzat i una tasca d\'aigua que el faci servir.','Canvia el tros que esperaves i els altres no tant.']},
 {id:'resposta',b:'temps',t:'Com ha respost a l\'entrenament',que:'Ajuntar tres coses abans de decidir: què ha fet de debò, què ha canviat i com està.',
  per:'El pla no és el que s\'ha entrenat. Si va faltar, va fer menys o estava malalt, el resultat parla d\'una altra cosa.',
  com:['Previst i fet, un al costat de l\'altre.','Un indicador de l\'aigua, un de tècnica i el que explica.','Si és abans, durant o després d\'una setmana dura.'],
  sap:[['Part de la diferència entre persones és error de mesura i sort del dia. Qui no respon a una feina sovint respon a una altra.','respon18'],['El que diu l\'esportista sobre com està respon als canvis de càrrega.','saw16']],
  cr:['Diem «no ha respost a això, ara». Mai «no respon».','Davant de dades que no quadren: repetir, preguntar i, després, canviar.'],no:['Un test pitjor en setmana dura no vol dir que la feina no funcioni.','El que explica a «Com estàs» és per cuidar-lo, no per avaluar-lo.'],
  cinc:['Revisant cada canvi amb les tres coses al davant i una data per tornar-hi.','Les teves explicacions aguanten quan arriba la dada següent.']},
 {id:'explicar',b:'temps',t:'Explicar les dades al nedador',que:'Que entengui què heu mirat i què farà amb això. Una idea i una cosa per provar.',
  per:'Un número sense explicació es torna una nota. I un nedador que es creu els seus números sense entendre\'ls deixa de mirar com neda.',
  com:['Si ho sap dir amb les seves paraules.','Què pregunta: «quant he fet?» o «què puc canviar?».'],
  sap:[['Donar autonomia va lligat a més motivació i benestar.','mossman22']],
  cr:['Primer, què ha notat. Després, el que has vist. Al final, el número, si ajuda.','En privat. Les dades d\'un no es comenten davant del grup.','Vídeo: amb permís, per mirar-lo junts i esborrar-lo. No es guarden vídeos de menors per costum.'],no:['Cap gràfic de classificació entre companys.','Els petits no necessiten parcials.'],
  cinc:['Dedicant un minut, no deu, i deixant que parli primer.','A la sessió següent recorda què havia de provar.']}];
 // ——— Quina prova respon la pregunta ——— [id, pregunta, què mires, com, sempre igual, què no et diu]
 const TESTS=[
  ['viratge','Gira i surt millor?','Temps d\'un punt fix abans de la paret a un punt fix després, i una cosa de tècnica.','Uns quants viratges, frescos, amb descans. Millor amb vídeo.','Els dos punts, l\'estil, l\'entrada amb ritme i la càmera.','Si girarà igual al final d\'una cursa. Per a això, mira també l\'últim viratge.'],
  ['sortida','Surt millor?','Temps fins a una marca i on perd la línia.','Poques sortides. Del poiet, només si ja en sap i amb tu; si no, de la paret.','La sortida, la marca i l\'ordre dins de la sessió.','Si el guany ve del bloc, de l\'entrada o de sota l\'aigua: cal mirar-ho.'],
  ['rapid','És més ràpid nedant?','Temps d\'un tros curt llançat, sense sortida ni paret.','Diverses repeticions curtes amb descans sencer.','El tros, el descans i l\'estil.','Com farà un 50: hi falten la sortida, el viratge i aguantar.'],
  ['ritme','Porta el ritme?','Si les repeticions surten iguals i si el gest aguanta.','Una sèrie regular de les que ja feu.','Distància, descans, sortida i material.','La velocitat màxima ni cap llindar.'],
  ['llarg','Com va en un esforç llarg?','Temps i parcials d\'un 400, o de menys distància per als qui encara no el saben repartir.','Tan regular com pugui, amb una prova abans per aprendre\'l.','Piscina, sortida i moment de la setmana.','Per què va així: pot ser motor, tècnica, tàctica o ganes.'],
  ['final','Què perd quan està cansat?','El mateix tros al principi i al final: temps, cicles i una cosa de tècnica.','Dins d\'una sèrie exigent que ja estigui prevista.','La sèrie, el tros i qui compta.','La causa. En tens diverses de possibles.'],
  ['saber','Ha après el gest?','Si li surt un altre dia, sense dir-l\'hi, i a un altre ritme.','Mirar-lo en una tasca diferent, dies després.','El que consideres que està ben fet, escrit abans.','Si ja li surt en competició. Això es mira allà.']];
 // ——— Error del cronòmetre ——— Temps d'exemple, en segons.
 const CRONO={t:[['Viratge, 15 m',9],['50 m',34],['200 m',155]],e:[.1,.2,.3],nota:'És aritmètica amb temps d\'exemple. L\'error de la teva mà no el sabem: prova de cronometrar la mateixa repetició amb una altra persona.'};
 // ——— De la dada a la decisió ——— Casos inventats, cinc passos. Cap veredicte ni quantitat.
 const PASSOS5=['La dada','Què es veu','Què podria ser','Què falta mirar','Decisió, i quan la revises'];
 const CASOS_REND=[
  {id:'cau',t:'Cau a l\'últim 50',q:'Júnior, 200 crol.',ca:['Els dos 50 del mig, semblants. L\'últim, molt més lent, en dues curses seguides.','Al final fa més cicles i cada un avança menys. El maluc baixa.','Sortir massa ràpid, no aguantar la posició, poca feina a ritme de prova o un dia dolent.','Els parcials d\'una cursa sortint més tranquil i com fa els últims viratges.','Provar primer la sortida controlada: és el més fàcil de comprovar. Mirar-ho a la cursa següent.']},
  {id:'freq',t:'Més freqüència, mateix temps',q:'Infantil, 100 esquena.',ca:['Fa més cicles per minut que fa dos mesos i el temps és igual.','A cada cicle avança menys.','Ha crescut i busca el gest, empeny amb pressa o està provant la consigna nova.','Si passa fresc o només cansat, i què nota.','Uns llargs amb tres freqüències i el temps al costat. Tornar-hi al cap de dues o tres setmanes.']},
  {id:'sec',t:'Salta més i surt igual',q:'Júnior, treball en sec supervisat.',ca:['El salt ha millorat. El temps fins a la marca de la sortida, no.','Surt amb més empenta i entra més pla.','Força que encara no sap fer servir, entrada diferent o poques sortides practicades.','Quantes sortides ha fet aquest mes i un vídeo de l\'entrada.','Mantenir el sec i dedicar estones a l\'entrada, amb tu. Tornar a mirar la mateixa marca al final del cicle.']},
  {id:'dura',t:'El test surt pitjor',q:'Absolut, tercera setmana exigent.',ca:['La sèrie de control és més lenta que l\'última vegada.','La tècnica és bona i diu que té les cames pesades.','Cansament de la feina, poc son, una malaltia que comença o un test en mal moment.','Com arriba els dies següents i si la setmana era la mateixa que l\'altra vegada.','No canviar el pla per un sol test. Repetir-lo fresc. Si continua i es troba malament, abaixar i parlar-hi.']},
  {id:'bo',t:'Una gran marca inesperada',q:'Aleví, 50 papallona.',ca:['Baixa molt de cop en una competició.','Ha sortit bé, no ha respirat tant i hi havia ambient.','Creixement, aprenentatge, una sortida molt bona o un dia en què surt tot.','Les curses següents i quins trossos han canviat.','Celebrar-ho i explicar-li què ha fet bé. Que la propera surti més lenta no voldrà dir que ha perdut res.']}];
 C.PRACTICA.rend=[
  {t:'El mateix tros, dues vegades',q:'Totes les categories',fer:['Un tros curt al principi de la sèrie i el mateix tros al final, sense avisar del temps.','Compara temps, cicles i una cosa de tècnica.'],mira:'Què canvia primer.',diu:'Mirem què aguantes, no qui aguanta més.',atura:'Si el gest es desfà.'},
  {t:'Endevina el teu temps',q:'D\'aleví en amunt',fer:['Abans de sentir el temps, diu quant creu que ha fet i quin tros ha estat millor.','Després compareu.'],mira:'Si cada vegada s\'hi acosta més.',diu:'Saber com nedes és una habilitat.'},
  {t:'Dos cronòmetres',q:'Per a vosaltres, els entrenadors',fer:['Dues persones cronometren els mateixos viratges sense dir-se el resultat.','Mireu quant us separeu i on posava l\'ull cadascú.'],mira:'Si la diferència entre vosaltres és tan gran com la que volíeu veure en el nedador.',diu:'Al grup no cal dir-li res.'},
  {t:'Una cursa en quatre trossos',q:'Infantil, júnior i absolut',fer:['Amb el nedador, mireu sortida, nedar, viratges i arribada. Ell tria quin tros explica.','Acordeu una sola cosa per provar.'],mira:'Si la cosa triada surt a la propera cursa.',diu:'El temps diu quant. Tu expliques com.'}];
 C.AVALUA.rend=[['Aprenc','Diu els quatre trossos d\'una cursa.','Explica quin li ha sortit millor.','Un altre dia ho fa sense ajuda.'],['Perfecciono','Diu per què dues curses iguals de temps poden ser diferents.','Compara dues curses seves amb les mateixes condicions.','Setmanes després, encara hi apunta la piscina i la prova.'],['Analitzo','Distingeix què ha vist de per què creu que passa.','Proposa dues causes i com comprovar-ne una.','Revisa la seva idea quan arriba una dada nova.'],['Entrenador','Diu quina pregunta respon cada test.','Repeteix un test amb les mateixes condicions.','Pot explicar una decisió que no va canviar per un sol número.']];
 C.UNITATS.push({id:'rend',t:'Rendiment',s:'Anàlisi del rendiment i avaluació esportiva',idea:'Mesurar és fer una pregunta. El número diu què ha passat; el perquè l\'has de buscar.',fitxes:RENDIMENT});
 // ——— Un tema porta a un altre ——— Parelles de fitxes que s'expliquen l'una a l'altra. Es llegeixen en tots dos sentits. Serveixen per estudiar: no diuen que una cosa causi l'altra.
 const PARELLES=`forca/pot aigua/impuls|forca/pot aigua/sortida|forca/fm forca/pot|forca/cea aigua/viratge|forca/fr energia/glucolitic|forca/mob aigua/posicio|forca/iso aigua/coordinacio|forca/coor aprendre/etapes|forca/fg pla/combinar|forca/hip energia/adaptacions|forca/flex aigua/posicio|forca/pot rend/transferencia|forca/cea rend/transferencia
energia/sistemes pla/prova|energia/aerobic pla/carrega|energia/glucolitic rend/cansat|energia/neuromuscular forca/pot|energia/vo2 energia/llindars|energia/llindars rend/critica|energia/ritmes aigua/ritmes|energia/economia aigua/eficiencia|energia/fatiga pla/fatiga|energia/fatiga rend/cansat|energia/recuperacio pla/setmana|energia/adaptacions rend/resposta|energia/creixement pla/maduracio
ment/concentracio aprendre/focus|ment/consigna aprendre/consignes|ment/objectius pla/objectiu|ment/visualitzar aigua/sortida|ment/nervis ment/rutina|ment/rutina pla/capdins|ment/errors rend/explicar|ment/confianca rend/longitudinal|ment/motivacio rend/explicar|ment/equip ment/motivacio|ment/dialeg ment/consigna|ment/pressio pla/afinar|ment/identitat pla/llarg|ment/derivar pla/fatiga
aprendre/rendir aprendre/retenir|aprendre/explicit aprendre/consignes|aprendre/feedback rend/explicar|aprendre/repetir pla/estils|aprendre/parts aigua/coordinacio|aprendre/retenir rend/resposta|aprendre/detectar rend/parcials|aprendre/corregir pla/revisar|aprendre/video rend/sortides
aigua/resistencia aigua/posicio|aigua/velocitat2 energia/ritmes|aigua/flotacio aigua/individual|aigua/propulsio aigua/mans|aigua/continuitat aigua/brasa|aigua/frequencia rend/cicle|aigua/eficiencia rend/cicle|aigua/crol aigua/mans|aigua/esquena aigua/posicio|aigua/papallona aigua/ondulacio|aigua/sortida rend/sortides|aigua/viratge rend/viratges|aigua/arribada rend/viratges|aigua/amplitud aigua/ondulacio|aigua/transicio aigua/impuls|aigua/vertical aigua/ondulacio|aigua/individual pla/maduracio|aigua/ritmes rend/cansat
pla/models pla/objectiu|pla/parada energia/adaptacions|pla/mesura rend/error|pla/revisar rend/pregunta|pla/carrega rend/resposta|pla/maduracio rend/longitudinal
rend/valid rend/error|rend/tests rend/valid|rend/parcials energia/sistemes`.split(/[|\n]/).map(x=>x.split(' '));
 const lligat=k=>[...new Set(PARELLES.filter(p=>p.includes(k)).map(p=>p[0]===k?p[1]:p[0]))].map(x=>{const[u,f]=x.split('/'),U=C.UNITATS.find(y=>y.id===u);return{u,f,t:U.fitxes.find(y=>y.id===f).t,n:U.t}});
 Object.assign(C,{RENDIMENT,BLOCS5,TESTS,CRONO,PASSOS5,CASOS_REND,PARELLES,lligat});
 if(nod)module.exports=C;
})(typeof self!=='undefined'?self:this);
