// Criteris esportius del club, en un sol lloc i separats dels càlculs. Els mòduls de shared/ fan les operacions; aquí hi ha els números que són una decisió d'entrenador.
// Un criteri només està VALIDAT quan l'han contrastat Nereu (`nereu`: versió i document) i l'entrenador responsable (`entrenador`: data). Si en falta un, l'app ho diu.
// Per validar-ne un: s'omplen els dos camps en un commit. Per canviar-ne el valor: es canvia `v` i es tornen a buidar els dos camps. Provat a scripts/test-criteris.cjs.
// Tres coses diferents, que CRITERIS.md separa: aprovat pel club (`entrenador`), amb fonament científic (`cient`: el principi, no el número) i comprovat amb dades del CNE (`dades`; avui, cap).
(function(root){
 // Fonts citades. `vist`: què se n'ha pogut llegir en comprovar-les.
 const FONTS={
  'ravé-2021':{t:'González-Ravé i col·laboradors, 2021, Int J Sports Physiol Perform 16(7):913-926',u:'https://pubmed.ncbi.nlm.nih.gov/33952709/',diu:'Revisió de com reparteixen la intensitat, el volum i els cicles els nedadors d’alt nivell. El repartiment canvia segons si són velocistes, de mig fons o de fons, i els cicles acostumen a anar per onades.',limit:'9 estudis, 3 d’intervenció i 6 d’observació, amb nedadors molt entrenats. No diu com ha d’entrenar un infant, i demana més estudis sobre la planificació per blocs i la inversa.',vist:'resum, en dos repositoris'},
  'bergeron-2015':{t:'Bergeron i col·laboradors, 2015, consens del COI sobre el desenvolupament esportiu dels joves, Br J Sports Med 49(13):843',u:'https://bjsm.bmj.com/content/49/13/843',diu:'Recomana varietat, evitar l’especialització primerenca i mirar cada jove individualment, perquè creixen i maduren a ritmes molt diferents.',limit:'És un consens d’experts. Els mateixos autors diuen que falten dades de cada esport i de cada etapa.',vist:'article web, llegit en part'},
  toubekis2005:{t:'Toubekis i col·laboradors, 2005, Eur J Appl Physiol 93(5-6):694-700',u:'https://pubmed.ncbi.nlm.nih.gov/15778899/',diu:'8×25 al màxim amb 45 o 120 segons. Parat a la paret es manté millor la velocitat que nedant suau. Un 50 posterior surt un 2,4 % més ràpid amb 120 segons.',limit:'16 nedadors. No compara 60 segons ni altres distàncies.',vist:'resum'},
  toubekis2011:{t:'Toubekis i col·laboradors, 2011, J Strength Cond Res 25(1)',u:'https://doi.org/10.1519/JSC.0b013e3181b22a9a',diu:'8×25 amb 120 segons. Parat o nedant molt suau (40 %) es manté millor que nedant al 60 %.',limit:'10 nedadors homes de competició, d’uns 18 anys. Cap infant.',vist:'resum'},
  maglischo2012:{t:'Maglischo, 2012, Training Zones Revisited, Journal of Swimming Research 20(2)',u:'https://lida.sport-iat.de/ta/Record/4037660',diu:'Proposta de zones segons el tipus de fibra muscular.',limit:'És un article de criteri, no un estudi dels descansos.',vist:'fitxa bibliogràfica'}};
 const L={
  // ——— Ritmes i intensitat ———
  'zones.factors':{n:'Percentatge de velocitat de cada zona',v:{AEL:.75,AEM:.825,AEI:.85,VO2:.95,RP:1},font:'configuració de l’app des de la primera versió',nereu:'v1.1, documents 02 a 05, dictamen del 28/12/2026',entrenador:'2026-12-28'},
  'zones.curtes':{n:'Repeticions curtes d’aeròbic: es neden al ritme d’una marca més llarga',v:{zones:['AEL','AEM','AEI'],d:200},font:'decisió de l’entrenador: amb la marca de 50 o de 100 sortien més ràpides que la velocitat crítica',nereu:'v1.1, documents 02 a 05, dictamen del 28/12/2026',entrenador:'2026-12-28'},
  'zones.tolerancia':{n:'Marge per donar per bo un ritme',v:{RP:.02,VEL:.02,altres:.03},font:'proposta de l’app',nereu:'v1.1, documents 02 a 05, dictamen del 28/12/2026',entrenador:'2026-12-28'},
  'zones.critica':{n:'Marge respecte a la velocitat crítica',v:{alt:1.05,baix:.9},font:'proposta de l’app'},
  'serie.perdua':{n:'Pèrdua de ritme que fa saltar l’avís',v:{RP:.02,altres:.03},font:'decisió de l’entrenador, provisional fins a revisar-la amb dades reals',nereu:'v1.1, documents 04 i 05',entrenador:'2026-12-24'},
  'serie.regularitat':{n:'Variació a partir de la qual el ritme és poc regular',v:.02,font:'proposta de l’app',nereu:'v1.1, document 05',entrenador:'2026-12-28'},
  'ritme.candidat':{n:'Mínim per ensenyar un ritme executat com a proposta de calibratge. Mai l’aprova',v:{reps:3,dies:42},font:'proposta de l’app',entrenador:'2026-12-28'},
  // ——— Sessió ———
  'sessio.metres_minut':{n:'Límit d’horari: metres per minut que s’estimen per categoria quan el grup no diu els seus',v:[16,22,30,38,42,42],font:'proposta de l’app'},
  'sessio.recuperacio':{n:'Recuperació mínima i màxima de cada zona, en proporció al temps nedat',v:{AEL:[.05,.45],AEM:[.05,.4],AEI:[.08,.5],VO2:[.3,1.6],RP:[.1,8]},font:'proposta de l’app',nereu:'v1.1, documents 02 a 05, dictamen del 28/12/2026',entrenador:'2026-12-28'},
  // Per metres nedats al màxim: [fins a, descans mínim a la paret, descans màxim] en segons. Les fonts sostenen que cal diferenciar els descansos; els segons exactes són una decisió del CNE.
  // `pura`: per sobre d'aquests metres cal revisar l'objectiu abans de dir-ne velocitat pura. `llarg`: si l'entrenador ho confirma, en proporció al temps nedat.
  'sessio.velocitat':{n:'Descans a la paret en velocitat pura, segons els metres al màxim',v:{trams:[[15,30,60],[25,60,180],[50,120,300]],pura:50,llarg:[4,14]},font:'criteri operatiu del CNE',nereu:'v1.1, dictamen i fonts del 28/12/2026',entrenador:'2026-12-28',cient:['toubekis2005','toubekis2011','maglischo2012']},
  'velocitat.fatiga':{n:'Repeticions mínimes per descriure la caiguda en velocitat sota fatiga',v:{reps:3},font:'proposta de l’app. No hi ha cap llindar de caiguda: falten dades del club'},
  'sessio.carrils':{n:'Diferència de ritme màxima dins d’un carril',v:1.07,font:'proposta de l’app'},
  // Segons. inici: abans de començar. blocs: canvi de bloc. explica: cada sèrie principal, per categoria. entre: entre nedadors d'un carril; un: quan surten d'un en un. carrer: nedadors per carril si no se sap. nivell: només multiplica temps estimats.
  'sessio.temps':{n:'Temps que no és nedar (explicacions, canvis i sortides) i ajust dels temps estimats segons el domini del grup',v:{inici:60,blocs:30,explica:[60,60,45,30,30,30],entre:5,un:10,carrer:6,nivell:{solt:.9,mig:1,apren:1.2}},font:'proposta de l’app. Nereu l’accepta com a referència inicial editable (2/1/2027), no com a criteri validat: falta contrastar-la amb sessions reals del club'},
  'sessio.minuts':{n:'Durada de referència de la sessió segons l’edat',v:[60,60,75,105,105,105],font:'proposta de l’app'},
  'sessio.ordre':{n:'En quin ordre surten les propostes: seguretat i compatibilitat, objectiu principal, progressió, sessions del voltant, prova i estil, recursos i, al final, varietat',a:['shared/temporada.js','JER'],font:'dictamen de Nereu sobre el planificador (2/1/2027), pendent de provar'},
  'sessio.enrere':{n:'Quants dies enrere es mira per dir quan es va fer la mateixa estructura. Informa; no descarta ni endarrereix cap proposta',v:14,font:'referència editable a cada pla, no és cap criteri científic'},
  'sessio.prova':{n:'Quines sessions van bé per a cada prova',a:['shared/propostes.js','PLA'],font:'proposta de l’app'},
  'descans.son':{n:'Hores de son recomanades segons l’edat, per avisar de les sessions de primera hora. No bloqueja res i no es demana a ningú quant dorm',v:{fins:12,petits:[9,12],joves:[8,10]},font:'consens de l’American Academy of Sleep Medicine, citat per Nereu al dictamen de les Metodologies 5, 6 i 7 (2/1/2027) com a orientació general de salut'},
  'descans.matinal':{n:'Hora abans de la qual una sessió es considera de primera hora i surt l’avís',v:'8:00',font:'proposta de l’app'},
  'descans.vespre':{n:'Minuts entre acabar l’entrenament i haver d’estar dormint per sota dels quals l’avís diu que va just',v:120,font:'proposta de l’app'},
  'models.setmanes':{n:'Setmanes d’un macrocicle per sota i per sobre de les quals la comparació de models ho diu',v:{curt:6,llarg:10},font:'proposta de l’app. Només ordena els arguments, no tria cap model'},
  'sec.competicio':{n:'Dies abans d’una competició A en què s’avisa del treball en sec exigent. Orientatiu: cada pla el pot canviar',v:2,font:'proposta de l’app. Només avisa: no canvia cap sessió. Nereu l’accepta com a orientatiu i configurable (setena entrega, 31/12/2026)'},
  // ——— Planificació ———
  'pla.progressio':{n:'Com puja i baixa la càrrega dins d’un cicle',v:{estable:[1],p21:[1,1.05,.7],p31:[.95,1,1.05,.7]},font:'proposta de l’app'},
  'pla.zones':{n:'Repartiment de metres per zona segons el tipus de sessió',v:{AEL:[85,15,0,0,0],AEM:[48,45,7,0,0],AEI:[45,20,35,0,0],VO2:[60,15,5,20,0],RP:[72,14,4,0,10]},font:'proposta de l’app'},
  'pla.duresa':{n:'Duresa prevista de cada tipus de sessió',v:{AEL:3,AEM:4,AEI:6,VO2:8,RP:7},font:'proposta de l’app'},
  'pla.cicles':{n:'Ordre i durada dels cicles',a:['shared/plan.js','propose'],font:'proposta de l’app'},
  // ——— Tests de control ———
  'tests.marge':{n:'Dies sense test abans i després d’una competició',v:{A:[10,3],B:[4,3],C:[2,1]},font:'proposta de l’app'},
  'tests.repeticio':{n:'Setmanes entre dos tests iguals',v:{min:4,max:6},font:'proposta de l’app'},
  'tests.cicle':{n:'Quin test va amb cada cicle',v:{base:['regular-10x100','control-400','vel-12x25'],especific:['mrp-16x50','estil-8x50','max-6x100'],competicio:['vel-12x25','estil-8x50'],tecnica:['estil-8x50','vel-12x25']},font:'proposta de l’app'},
  'tests.sortides':{n:'Sortides dels protocols de test',a:['shared/control.js','PROTOCOLS'],font:'proposta de l’app'},
  // ——— Competició ———
  'comp.aprop':{n:'Quan una marca és a prop de la mínima',v:1.03,font:'proposta de l’app'},
  'comp.cami':{n:'Fins on es mira una mínima per proposar una prova',v:1.06,font:'proposta de l’app'},
  'comp.proves':{n:'Proves per nedador si la normativa no posa límit',v:3,font:'proposta de l’app'},
  // ——— Seguiment ———
  'marques.curses':{n:'Curses de la mateixa prova i piscina que calen per descriure la seqüència de les últimes (no és cap tendència consolidada), i per mostrar-ne la dispersió (exploratori)',v:{direccio:3,dispersio:8},font:'proposta de l’app'}};
 // Com es registra i es compara el que s'ha nedat. No són llindars: són regles de qualitat de les dades. `nereu` i `entrenador` volen dir el mateix que a dalt.
 const REGISTRE={nereu:'vistiplau del 29/12/2026',entrenador:'2026-12-29',l:[
  'L’execució té tres dimensions independents. Estructura: contínua o fraccionada; surt de les repeticions i no es pregunta, i només es marca si hi ha parades dins de la repetició. Distribució del ritme: constant, progressiva, regressiva o variable. Consigna: ritme prescrit, esforç màxim o lliure; la prevista surt de la zona.',
  'Una sortida llançada vol dir que el nedador ja es mou quan comença el crono. Es registra on comença. Els seus temps no s’equiparen als de paret ni als del pòdium.',
  'Només es dona per confirmat el que l’entrenador ha dit després de nedar. El previst, el que diu el text i el que surt de la zona no ho són.',
  'Per proposar un calibratge, les 3 repeticions en 6 setmanes han de tenir confirmats el material, la sortida, la distribució del ritme i la consigna. Les altres s’ensenyen a part i no compten. Sempre es diu de quantes sessions surten.',
  'L’entrenador pot confirmar una sessió tancada si se’n recorda. Queda escrit quan i qui ho ha fet. L’app no ho dedueix mai.',
  'Dues sèries de velocitat sota fatiga només es comparen si coincideixen estil, metres, esprint, piscina, repeticions previstes i fetes, sortida cada quant, estructura, material, sortida, distribució i consigna, tot confirmat. Dos valors desconeguts no són dues condicions iguals. En un esforç màxim la distribució és opcional: si consta en totes dues, ha de ser la mateixa; si no consta, la comparació és orientativa i no es presenta com una equivalència confirmada.',
  'El descans programat, el calculat i el tram suau són tres dades. L’app no mesura cap descans i no ho diu mai.',
  'Si s’ha nedat un altre estil, uns altres metres o amb un altre material, el ritme no es valora contra l’objectiu.',
  'Un test només està confirmat quan, en acabar o més tard, l’entrenador diu si s’ha complert el protocol. Haver triat les condicions abans de començar no és una confirmació. Amb desviacions es conserva i es veu, però no es compara. Cada anotació queda a l’historial.',
  'Que un test sigui vàlid i que una repetició serveixi per calibrar una zona són coses diferents. Un test màxim vàlid és una referència de rendiment segons el seu protocol i no calibra cap zona directament. Un test de ritme regular es pot proposar si se n’ha confirmat el protocol, i la zona la tria l’entrenador. Una consigna lliure o màxima tampoc calibra.',
  'La percepció d’esforç, de 0 a 10, és la valoració del nedador, encara que l’apunti l’entrenador. És voluntària. No té cap llindar ni dispara cap avís. Complir un ritme no demostra que s’hagi produït l’estímul buscat.']};
 // Planificació: què s'ha decidit i què està proposat i encara espera. Res de `pendent` fa cap càlcul a l'app. `estat` diu exactament qui ho ha dit.
 const PLANIFICACIO={data:'2026-12-29',decidit:[
  {t:'No hi ha cap ajust automàtic del volum. La regla que proposava baixar els quilòmetres si es feia menys del 93 % del pla s’ha tret. Es descriuen el volum previst, el registrat i la diferència, i es diu què no se sap. Fer menys metres dels previstos no vol dir necessàriament haver entrenat pitjor ni haver d’augmentar la càrrega després.',estat:'Decidit per Nereu'},
  {t:'Assistir a una sessió no vol dir haver-ne fet tots els metres. Els metres de cada nedador es proposen a partir del que s’ha registrat i els confirma l’entrenador. El que no se sap no es posa.',estat:'Demanat per Nereu'},
  {t:'Una adaptació prevista, com menys repeticions al carril lent, no és cap desviació: cada nedador es compara amb el que tenia previst.',estat:'Demanat per Nereu'},
  {t:'Previst, registrat, estimat i desconegut són quatre coses i surten amb el seu nom.',estat:'Demanat per Nereu'},
  {t:'Les zones són la intensitat prescrita o registrada. No confirmen la resposta fisiològica.',estat:'Demanat per Nereu'},
  {t:'Les respostes personals de «Com estàs» no s’envien a Nereu. L’esforç declarat en una sèrie i la mitjana del grup són dades diferents i no es barregen. Que hagin respost tres nedadors no garanteix l’anonimat. Qualsevol canvi el decideix expressament l’entrenador responsable.',estat:'Norma vigent, confirmada per Nereu'}],
 pendent:[
  {n:'Objectius de cicle',t:'Desenvolupament aeròbic, velocitat pura, sosteniment de velocitat, ritme específic de prova, eficiència tècnica, sortides i viratges, força i potència, recuperació i afinament, desenvolupament integral. Cada objectiu necessita un criteri d’èxit propi: variable, referència, valor objectiu si escau i protocol d’avaluació. Sense llindars universals. L’objectiu es veu a la setmana i a la sessió, però no totes les sessions l’han de treballar.'},
  {n:'Prioritats per fase',t:'Orientació que l’entrenador pot canviar, no una regla. Base: capacitat de treball, eficiència i habilitats generals. Específica: factors que limiten la prova, ritme i sosteniment. Competitiva: execució, preparació de la competició i gestió de la fatiga. Èmfasi tècnic: l’habilitat triada i passar-la al nedar. En cada fase es mantenen les altres qualitats, i la tècnica hi és tot l’any.'},
  {n:'Prioritats per categoria',t:'Prebenjamí i benjamí: habilitats, varietat, coordinació, tècnica i experiències positives. Aleví: consolidar estils, eficiència, velocitat i resistència progressiva. Infantil: més individualització segons maduració, nivell i perfil. Júnior i absolut: especialització progressiva. Ni percentatges, ni volums, ni durades de cicle només per l’edat.'},
  {n:'Tipus de variant',t:'Adaptació prevista, adaptació durant l’execució i tasca alternativa amb un altre objectiu. Totes poden ser decisions correctes, però no s’analitzen com si fossin equivalents, i un canvi no sempre conserva l’estímul.'},
  {n:'Motius d’una variant',t:'Nivell o perfil esportiu, maduració, especialitat, càrrega acumulada o recuperació, objectiu tècnic individual, competició propera, incidència durant la sessió, limitacions logístiques i altres. El comentari és opcional i mai cal posar-hi dades sensibles.'},
  {n:'Propostes de reajustament',t:'Han de dir els fets i d’on surten, l’objectiu afectat, la interpretació, el que falta, l’alternativa si es justifica, les conseqüències i els límits. Decideix l’entrenador. Si falten dades, no són compatibles o no hi ha criteri aprovat, no es proposa res. Cap compensació automàtica de volum ni diagnòstic de fatiga.'}],
 fonts:['ravé-2021','bergeron-2015']};
 // Quins criteris hi ha darrere de cada recomanació que surt a la pantalla.
 const US={sessio:['zones.factors','zones.curtes','sessio.metres_minut','sessio.temps','sessio.recuperacio','sessio.velocitat','velocitat.fatiga','sessio.carrils','sessio.ordre','sessio.prova'],pla:['pla.progressio','pla.zones','pla.duresa','pla.cicles'],
  tests:['tests.marge','tests.repeticio','tests.cicle','tests.sortides'],proves:['comp.aprop','comp.cami','comp.proves'],nereu:['marques.curses','sessio.prova']};
 const fixa=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(fixa);Object.freeze(o)}return o};fixa(L);fixa(US);fixa(REGISTRE);fixa(PLANIFICACIO);fixa(FONTS);
 const cal=id=>{if(!Object.hasOwn(L,id))throw new Error('criteri desconegut: '+id);return L[id]};
 const v=id=>cal(id).v;
 // 'validat' (tots dos) · 'nereu' o 'entrenador' (només un) · 'pendent' (cap)
 const estat=id=>{const c=cal(id);return c.nereu&&c.entrenador?'validat':c.nereu?'nereu':c.entrenador?'entrenador':'pendent'};
 const pendents=us=>(us?US[us]:Object.keys(L)).filter(id=>estat(id)!=='validat');
 // Què s'ha de dir al costat d'una recomanació. '' només si tots els seus criteris estan validats.
 const avis=us=>pendents(us).length?'Proposta sense validar: els criteris encara els han de contrastar Nereu i l’entrenador.':'';
 const api={L,REGISTRE,PLANIFICACIO,US,FONTS,v,estat,pendents,avis};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CRITERIS=api;
})(typeof self!=='undefined'?self:this);
