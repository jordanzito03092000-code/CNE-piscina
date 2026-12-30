// Classificació biomecànica i metodològica de les fitxes d'exercicis-dades.js. Una línia per exercici; cada fitxa surt a tantes àrees com calgui sense duplicar-se.
// ESTAT: proposta. Anatomia i patrons, de coneixement general d'anatomia funcional; falta contrast amb una font i el vistiplau de Nereu i de l'entrenador responsable.
// Cap percentatge d'activació muscular ni força articular: no n'hi ha dades verificables aquí.
// Files: id | àrees | regió | articulacions | patró | motors principals | estabilitzadors | contracció | pla | dificultat | objectius | transferència | més fàcil | més exigent
const EX_AREES=[['esc','Escalfament i activació','Abans de l\'aigua. Prepara sense cansar.'],['mob','Mobilitat articular','Rang útil i controlat, no el màxim.'],['for','Força i condicionament','Es para quan la tècnica canvia.'],['est','Estiraments i flexibilitat','Suau i sense dolor. No just abans de nedar ràpid.'],['nat','Preparació específica de natació','Relació amb la sortida, la fletxa i els estils.']];
const EX_REGIONS=[['sup','Tren superior'],['inf','Tren inferior'],['core','Core'],['tot','Cos complet']];
const EX_PATRONS={emp:'Empenta',tra:'Tracció',esc:'Control escapular',rot:'Rotació d\'espatlla',ant:'Core · antiextensió',aro:'Core · antirotació',lat:'Core · estabilitat lateral',din:'Core · control dinàmic',esq:'Dominant de genoll',fro:'Dominant de maluc',uni:'Gambada i suport en una cama',add:'Adductors',tal:'Turmell i taló',sal:'Salt i aterratge',loc:'Desplaçament',mob:'Mobilitat activa',flx:'Estirament estàtic'};
const EX_ESTILS={crol:'Crol',esquena:'Esquena',brasa:'Braça',papallona:'Papallona',sortida:'Sortides i viratges',subaquatic:'Treball subaquàtic'};
const EX_HABILITATS={rotacio:'control de la rotació',tronc:'estabilitat del tronc',traccio:'capacitat de tracció',escapula:'control escapular',espatlla:'mobilitat funcional d\'espatlla',alineacio:'alineació corporal',toracica:'mobilitat toràcica',maluc:'mobilitat de maluc',adductors:'control d\'adductors',turmell:'mobilitat de turmell',genoll:'control del genoll',cames:'força de cames',ondulacio:'control de l\'ondulació',potencia:'potència',impulsio:'capacitat d\'impulsió',fletxa:'control de la fletxa',coordinacio:'coordinació'};
// Grau de cada relació amb la natació. Semblar-se al gest no és transferir. El grau 1 és del tipus de treball, no d'aquest exercici ni d'aquesta dosi.
const EX_GRAUS={1:'Suport científic',2:'Plausible',3:'Hipòtesi per comprovar al CNE'};
const EX_FONT_TRANSF={'sortida.potencia':'Muniz-Pardos i col., 2022 (33 estudis): la potència de cames, sobretot amb salts, millora la sortida fins als 5-15 m.'};
const EX_FITXA_BIO={};
`gat-vaca|mob esc|core|columna|mob|flexors i extensors del tronc|cintura escapular|dinàmica lenta|sagital|1|act mob|papallona.ondulacio:3|-|-
llibre-obert|mob|core|columna toràcica, espatlla|mob|rotadors del tronc|adductors i pelvis|dinàmica lenta|transversal|1|mob|crol.rotacio:3 esquena.toracica:2|-|-
lliscament-paret|mob esc|sup|espatlla, escàpula|esc|serrat anterior, trapezi inferior i superior|abdominals|dinàmica lenta|escapular|1|act mob tec|crol.escapula:2 esquena.escapula:2 papallona.espatlla:2|-|-
cercles-maluc|mob esc|inf|maluc|mob|flexors, abductors i rotadors de maluc|gluti mitjà de la cama de suport|dinàmica lenta|combinat|1|act mob|brasa.maluc:3|-|-
eixugaparabrises|mob|inf|maluc|mob|rotadors interns i externs de maluc|tronc|dinàmica lenta|transversal|1|mob|brasa.maluc:2|-|-
genoll-paret|mob|inf|turmell|mob|tibial anterior|peu i genoll|dinàmica lenta|sagital|1|mob|brasa.turmell:3 sortida.impulsio:3|-|-
punta-flex|mob|inf|turmell|tal|tibial anterior, bessons i soli|-|dinàmica lenta|sagital|1|mob|subaquatic.turmell:3 brasa.turmell:3|-|-
marxa-genolls|esc|tot|maluc, espatlla|loc|flexors de maluc|gluti mitjà, abdominals|dinàmica|sagital|1|act|-|-|-
cercles-bracos|esc mob|sup|espatlla, escàpula|mob|deltoide, manegot dels rotadors|trapezi, serrat|dinàmica|combinat|1|act mob|crol.espatlla:3|-|-
balanceig-cames|esc mob|inf|maluc|mob|flexors i extensors de maluc|gluti mitjà, abdominals|dinàmica|sagital|2|act mob|-|cercles-maluc|-
dead-bug|for|core|maluc, espatlla|ant|abdominals|flexors de maluc, espatlla|isomètrica del tronc|sagital|2|tec|crol.tronc:2 papallona.tronc:2 esquena.alineacio:3|-|planxa-frontal
bird-dog|for esc|core|maluc, espatlla, columna|aro|extensors del tronc, gluti major|oblics, serrat|isomètrica del tronc|sagital i transversal|2|act tec|crol.rotacio:3 crol.tronc:2|-|antirotacio
flexio-escapular|for esc|sup|escàpula|esc|serrat anterior|abdominals, tríceps|dinàmica lenta|transversal|2|act tec|crol.escapula:2 papallona.espatlla:3|toc-espatlla-paret|flexions
esquat|for esc|inf|maluc, genoll, turmell|esq|quàdriceps, gluti major|tronc, adductors|concèntrica i excèntrica|sagital|1|act tec fg fr|sortida.cames:2 brasa.cames:2|-|salt-vertical
pont-glutis|for esc|inf|maluc|fro|gluti major, isquiotibials|abdominals|concèntrica i excèntrica|sagital|1|act tec fg fr|sortida.cames:3|-|frontissa
puntes-peu|for esc|inf|turmell|tal|bessons, soli|peu|concèntrica i excèntrica|sagital|1|act tec fg fr|sortida.impulsio:3|-|-
dorsal-genolls|est|sup|espatlla, columna toràcica|flx|dorsal ample, rodó major|-|passiva|sagital|1|flex|papallona.espatlla:3|-|-
quadriceps|est|inf|genoll, maluc|flx|quàdriceps, sobretot el recte|gluti de la cama de suport|passiva|sagital|1|flex|-|-|-
flexor-maluc|est|inf|maluc|flx|psoes ilíac, recte femoral|gluti, abdominals|passiva|sagital|2|flex|subaquatic.coordinacio:3|quadriceps|-
bessons|est|inf|turmell|flx|bessons|-|passiva|sagital|1|flex|-|-|-
papallona-assegut|est|inf|maluc|flx|adductors|tronc|passiva|frontal i transversal|1|flex|brasa.maluc:3|-|-
extensio-paret|mob|core|columna toràcica, espatlla|mob|extensors toràcics|abdominals|dinàmica lenta|sagital|1|mob|sortida.fletxa:3 esquena.toracica:3|-|extensio-cadira
gambada-curta|esc for|inf|maluc, genoll|uni|quàdriceps, gluti major|gluti mitjà, tronc|concèntrica i excèntrica|sagital|1|act tec|sortida.cames:3|esquat|gambada-enrere
w-dret|esc for|sup|espatlla, escàpula|rot|infraespinós, trapezi mitjà i inferior|abdominals|concèntrica i excèntrica|transversal|1|act tec|crol.escapula:3|-|t-i-w
planxa-paret|for|core|espatlla, columna|ant|abdominals|serrat, glutis|isomètrica|sagital|1|tec iso|crol.tronc:3|-|planxa-frontal
lateral-paret|for|core|espatlla, columna|lat|oblics, quadrat lumbar|gluti mitjà, espatlla|isomètrica|frontal|1|tec iso|crol.tronc:3|-|planxa-lateral
fletxa-paret|for nat|tot|espatlla, escàpula, columna|ant|abdominals, serrat, trapezi|glutis, quàdriceps|isomètrica|sagital|1|tec iso|sortida.fletxa:2 subaquatic.alineacio:2|lliscament-paret|fletxa-terra
toc-espatlla-paret|for|core|espatlla, columna|aro|oblics|serrat, manegot dels rotadors|isomètrica del tronc|transversal|1|tec|crol.rotacio:3|planxa-paret|planxa-frontal
rotacio-activa|esc for|sup|espatlla|rot|infraespinós, rodó menor|estabilitzadors de l'escàpula|concèntrica i excèntrica|transversal|1|act tec|crol.escapula:3|-|rotacio-externa
flexions-paret|for esc|sup|espatlla, colze|emp|pectoral, tríceps, deltoide anterior|serrat, abdominals|concèntrica i excèntrica|transversal|1|act tec fg fr|crol.tronc:3|-|flexions
frontissa-paret|for esc|inf|maluc|fro|isquiotibials, gluti major|extensors del tronc|concèntrica i excèntrica|sagital|1|act tec|sortida.impulsio:3|-|frontissa
pectoral-terra|est|sup|espatlla|flx|pectoral|-|passiva|transversal|1|flex|-|-|-
isquios-mans|est|inf|maluc, genoll|flx|isquiotibials|-|passiva|sagital|1|flex|-|-|isquios-cinta
extensio-cadira|mob|core|columna toràcica, espatlla|mob|extensors toràcics|abdominals|dinàmica lenta|sagital|2|mob|sortida.fletxa:3 esquena.toracica:3|extensio-paret|-
gambada-rotacio|esc|tot|maluc, genoll, columna toràcica|uni|quàdriceps, gluti major, rotadors del tronc|gluti mitjà|concèntrica i excèntrica|sagital i transversal|2|act|crol.rotacio:3|gambada-curta|-
obrir-goma|esc for|sup|espatlla, escàpula|tra|deltoide posterior, romboides, trapezi mitjà|abdominals|concèntrica i excèntrica|transversal|1|act tec fg fr|crol.escapula:2 esquena.escapula:2|w-dret|t-i-w
planxa-frontal|for|core|espatlla, columna|ant|abdominals|serrat, glutis|isomètrica|sagital|2|iso|crol.tronc:2 papallona.tronc:2|planxa-paret|fletxa-terra
planxa-lateral|for|core|espatlla, columna|lat|oblics, quadrat lumbar|gluti mitjà, espatlla|isomètrica|frontal|2|iso|crol.tronc:2|lateral-paret|-
fletxa-terra|for nat|core|espatlla, columna, maluc|ant|abdominals|flexors de maluc, serrat|isomètrica|sagital|3|iso|sortida.fletxa:2 subaquatic.tronc:2|fletxa-paret|-
antirotacio|for|core|columna|aro|oblics|glutis, espatlla|isomètrica del tronc|transversal|2|tec fg fr|crol.rotacio:3|bird-dog|-
os|for esc|tot|espatlla, maluc|loc|deltoide, serrat, quàdriceps|abdominals|dinàmica|combinat|2|act fr|crol.tronc:3|bird-dog|-
t-i-w|for esc|sup|espatlla, escàpula|esc|trapezi mitjà i inferior, romboides, infraespinós|extensors del tronc|concèntrica i excèntrica|transversal|2|act tec fr|crol.escapula:2 esquena.escapula:2|w-dret|-
rotacio-externa|for esc|sup|espatlla|rot|infraespinós, rodó menor|estabilitzadors de l'escàpula|concèntrica i excèntrica|transversal|1|act tec fg fr|crol.escapula:3|rotacio-activa|-
flexions|for|sup|espatlla, colze|emp|pectoral, tríceps, deltoide anterior|serrat, abdominals|concèntrica i excèntrica|transversal|3|tec fg fm hip fr|crol.tronc:3|flexions-paret|-
rem-goma|for esc|sup|espatlla, escàpula, colze|tra|dorsal ample, romboides, trapezi mitjà|bíceps, tronc|concèntrica i excèntrica|sagital|1|act tec fg hip fr|crol.traccio:2|-|rem-invertit
rem-invertit|for|sup|espatlla, escàpula, colze|tra|dorsal ample, romboides, trapezi mitjà|bíceps, abdominals, glutis|concèntrica i excèntrica|transversal|2|tec fg fm hip fr|crol.traccio:2|rem-goma|dominada-ajuda
dominada-ajuda|for|sup|espatlla, escàpula, colze|tra|dorsal ample, rodó major|bíceps, trapezi inferior, abdominals|concèntrica i excèntrica|frontal|3|tec fg fm hip|crol.traccio:2 papallona.traccio:2|rem-invertit|-
frontissa|for|inf|maluc|fro|isquiotibials, gluti major|extensors del tronc|concèntrica i excèntrica|sagital|2|tec fg fm hip fr|sortida.impulsio:2|frontissa-paret|-
gambada-enrere|for esc|inf|maluc, genoll|uni|quàdriceps, gluti major|gluti mitjà, tronc|concèntrica i excèntrica|sagital|2|act tec fg fm hip fr|sortida.cames:2|gambada-curta|-
adductors-pilota|for|inf|maluc|add|adductors|abdominals|isomètrica|frontal|1|tec iso|brasa.adductors:2|-|-
aterratge|for nat|inf|maluc, genoll, turmell|sal|quàdriceps, glutis, soli|tronc|excèntrica|sagital|2|tec|sortida.coordinacio:3|esquat|salt-vertical
salt-vertical|for nat|inf|maluc, genoll, turmell|sal|quàdriceps, glutis, bessons i soli|tronc|cicle estirament-escurçament|sagital|3|pot|sortida.potencia:1|aterratge|salt-horitzontal
salt-horitzontal|for nat|inf|maluc, genoll, turmell|sal|glutis, quàdriceps, bessons i soli|tronc|cicle estirament-escurçament|sagital|3|pot|sortida.potencia:1|salt-vertical|-
pectoral|est|sup|espatlla|flx|pectoral|-|passiva|transversal|1|flex|-|pectoral-terra|-
isquios-cinta|est|inf|maluc, genoll|flx|isquiotibials|-|passiva|sagital|1|flex|-|isquios-mans|-
brac-creuat|est|sup|espatlla|flx|deltoide posterior, càpsula posterior|-|passiva|transversal|1|flex|-|-|-`.split('\n').forEach(l=>{const[id,ar,reg,art,pat,mot,sta,con,pla,dif,apt,tr,fac,exi]=l.split('|'),ll=x=>x==='-'?[]:x.split(' '),co=x=>x==='-'?[]:x.split(', ');
 EX_FITXA_BIO[id]={arees:ll(ar),reg,art:co(art),pat,motors:co(mot),estab:co(sta),con,pla,dif:+dif,apt:ll(apt),transf:ll(tr).map(t=>{const[k,g]=t.split(':'),[e,h]=k.split('.');return{k,e,h,g:+g}}),facil:fac==='-'?'':fac,exigent:exi==='-'?'':exi}});
// Governança: cada part de la fitxa té el seu estat i cap no n'arrossega una altra. L'historial només creix.
const EX_ESTATS=['Proposta','Pendent de contrast científic','Pendent de validació biomecànica','Revisat per Nereu','Aprovat per l\'entrenador','Publicat'];
const EX_REVISIONS={
 fitxa:[['2026-12-30','Revisat per Nereu','Textos i condicions de les 56 fitxes'],['2026-12-30','Publicat','Publicació autoritzada per l\'entrenador responsable']],
 animacio:[['2026-12-30','Pendent de validació biomecànica','Estil acceptat i correccions fetes. Falta que Nereu miri les animacions senceres']],
 dosi:[['2026-12-30','Revisat per Nereu','Referències inicials orientatives. Falta la signatura de l\'entrenador']],
 biomecanica:[['2026-12-30','Proposta','Primera classificació, sense revisar']],
 transferencia:[['2026-12-30','Proposta','Graus proposats, sense revisar']]};
// Segon del vídeo on comença cada pas, igual als dos angles. Surt dels fotogrames de l'animació.
const EX_PASSOS={'gat-vaca':[0.04,2.29,6.96],'llibre-obert':[0.04,1.71,2.79],'lliscament-paret':[0.04,1.38,2.38],'cercles-maluc':[0.04,1.71,2.46],'eixugaparabrises':[0.04,1.96,5.79],'genoll-paret':[0.04,1.96,4.27],'punta-flex':[0.04,1.62,5.29],'marxa-genolls':[0.04,1.21,3.12],'cercles-bracos':[1.21,1.96,2.71],'balanceig-cames':[0.04,1.54,4.21],'dead-bug':[0.04,1.96,6.12],'bird-dog':[0.04,1.96,6.46],'flexio-escapular':[0.96,0.04,1.62],'esquat':[0.04,2.04,4.19],'pont-glutis':[0.04,1.21,1.88],'puntes-peu':[0.04,1.54,2.79],'dorsal-genolls':[0.04,1.38,2.29],'quadriceps':[0.04,1.38,2.12],'flexor-maluc':[0.04,1.12,2.04],'bessons':[0.04,1.88,3.29],'papallona-assegut':[0.04,1.38,2.29],'extensio-paret':[0.04,1.46,2.29],'gambada-curta':[0.04,1.29,2.04],'w-dret':[0.04,1.12,1.88],'planxa-paret':[0.04,1.54,2.62],'lateral-paret':[0.04,1.54,2.62],'fletxa-paret':[0.04,1.38,2.62],'toc-espatlla-paret':[0.04,1.54,4.54],'rotacio-activa':[0.04,1.21,1.96],'flexions-paret':[0.04,1.96,3.86],'frontissa-paret':[0.04,2.04,4.36],'pectoral-terra':[0.04,1.38,2.38],'isquios-mans':[0.04,1.38,2.29],'extensio-cadira':[0.04,1.38,2.29],'gambada-rotacio':[0.04,2.21,4.04],'obrir-goma':[0.04,1.12,1.88],'planxa-frontal':[0.04,1.12,1.88],'planxa-lateral':[0.04,1.12,1.88],'fletxa-terra':[0.04,1.71,3.04],'antirotacio':[0.04,1.04,1.62],'os':[0.04,1.04,1.96],'t-i-w':[0.04,2.12,6.54],'rotacio-externa':[0.04,1.88,3.21],'flexions':[0.04,1.96,3.77],'rem-goma':[0.04,1.79,3.12],'rem-invertit':[0.04,1.96,3.46],'dominada-ajuda':[0.04,1.38,2.29],'frontissa':[0.04,1.96,4.19],'gambada-enrere':[0.04,2.46,5.04],'adductors-pilota':[0.04,1.54,4.36],'aterratge':[0.04,1.21,1.96],'salt-vertical':[1.38,2.38,4.46],'salt-horitzontal':[1.38,2.46,4.46],'pectoral':[0.04,1.21,1.96],'isquios-cinta':[0.04,1.38,2.29],'brac-creuat':[0.04,1.21,1.96]};
if(typeof module!=='undefined')module.exports={AREES:EX_AREES,REGIONS:EX_REGIONS,PATRONS:EX_PATRONS,ESTILS:EX_ESTILS,HABILITATS:EX_HABILITATS,GRAUS:EX_GRAUS,FONT_TRANSF:EX_FONT_TRANSF,BIO:EX_FITXA_BIO,ESTATS:EX_ESTATS,REVISIONS:EX_REVISIONS,PASSOS:EX_PASSOS};
