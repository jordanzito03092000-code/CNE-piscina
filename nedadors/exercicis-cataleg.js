// Catàleg d'exercicis en sec de CNE Nedadors: fitxes, rutines, fonts i estat de validació.
// Un exercici, una dosi o una rutina només arriba als nedadors quan Nereu i l'entrenador responsable l'han signat a VALIDAT.
// Tres propietats independents. Veure una fitxa no autoritza a fer-la:
//  vis: 'tots' · 'grans' (no surt a Prebenjamí i Benjamí) · 'assignat' (només si l'entrenador l'ha posat a aquell nedador).
//  ind: '' · 'autoritza' (per fer-lo sense l'entrenador cal el seu permís individual) · 'prescriu' (cal prescripció individual sempre).
//  sup: 1 = amb l'entrenador al costat, també si està prescrit.
// dosiInd: la quantitat la posa l'entrenador a cada nedador; el catàleg no en proposa cap.
// d: descans entre sèries, en segons, quan no hi ha v.
// t: segons per al temporitzador (per costat si n'hi ha dos). v: [sèries, segons per sèrie, descans], només per estimar durades i dir el descans.
// var: variants amb accés propi. A les rutines s'escriuen 'exercici:variant'.
const EXCAT=(()=>{
const FONTS={
 guo:{t:'Guo i col., 2022. Mètodes i intensitat del treball de força en nedadors adolescents (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/35444975/',diu:'16 estudis, 338 nedadors de fins a 20 anys. El treball de força, dins i fora de l\'aigua, millora el rendiment sobretot en 50 i 100. Recomana càrregues baixes i execució ràpida.',no:'No valida exercicis concrets. Qualitat moderada i resultats poc consistents; sortides i viratges, poc estudiats.'},
 muniz:{t:'Muniz-Pardos i col., 2022. Força o potència inespecífica i rendiment en natació (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/32149877/',diu:'33 estudis. La potència de cames, sobretot amb salts, millora la sortida des del poyet fins als 5-15 m, i el salt és el que millor la prediu.',no:'L\'eficàcia de la força en sec sobre la velocitat de nedar no queda clara.'},
 mck:{t:'Escalfament en natació i protocols en sec, 2022 (revisió exploratòria)',u:'https://pubmed.ncbi.nlm.nih.gov/36153425/',diu:'42 estudis. L\'activació en sec ajuda després de l\'escalfament a l\'aigua, sobretot en velocitat i mantenint la temperatura.',no:'Resultats contradictoris i pocs estudis amb dones. No diu quins exercicis cal fer.'},
 lloyd:{t:'Lloyd i col., 2014. Consens internacional sobre entrenament de força en joves',u:'https://bjsm.bmj.com/content/48/7/498',diu:'Document de posició avalat per societats de medicina de l\'esport, ciències de l\'exercici i pediatria.',no:'Contrastat per Nereu amb el text complet (29/12/2026): avala la familiarització progressiva, les càrregues inicials moderades, la supervisió qualificada i la recuperació suficient. No valida cap dosi del catàleg ni justifica que els menors entrenin força sols.'},
 aap:{t:'American Academy of Pediatrics, 2020. Entrenament de força en infants i adolescents',u:'https://doi.org/10.1542/peds.2020-1011',diu:'Document de referència de la pediatria nord-americana. Aportat i contrastat per Nereu.',no:'Principis generals. No valida exercicis ni dosis del catàleg.'},
 yoma:{t:'Yoma, Herrington i Mackenzie, 2022. Exercici i dolor d\'espatlla en nedadors de competició (revisió exploratòria)',u:'https://pubmed.ncbi.nlm.nih.gov/35196648/',diu:'14 estudis. De 6 a 8 setmanes de força de rotadors externs i retractors de l\'escàpula, amb estiraments del pectoral, poden reduir la incidència de dolor d\'espatlla.',no:'Els mateixos autors demanen prudència per la qualitat dels estudis. Guanyar força de rotació externa no es va associar a menys dolor.'},
 mcka:{t:'McKenzie A. i col., 2023. Factors associats al dolor d\'espatlla en nedadors de competició (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/37515375/',diu:'22 estudis. La resistència de la musculatura del darrere de l\'espatlla podria ser el factor modificable més rellevant.',no:'Cap dels 80 factors té evidència forta. El rang de rotació no s\'associa al dolor, amb evidència moderada.'},
 mckm:{t:'McKenzie M. i col., 2022. Escalfament en sec entre l\'aigua i la prova (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/35980952/',diu:'25 estudis, a partir de 15 anys. Escurçar l\'espera, abrigar-se i activar-se en sec s\'associa a temps una mica millors.',no:'Els protocols de potenciació s\'han d\'usar amb prudència, sobretot amb els braços. No hi ha dades de menors de 15 anys.'},
 donti:{t:'Donti i col., 2022. Flexibilitat en infants i adolescents (revisió i metaanàlisi)',u:'https://pubmed.ncbi.nlm.nih.gov/35792993/',diu:'28 estudis. Els estiraments amplien el rang tant en infants com en adolescents.',no:'Parla de rang, no de rendiment ni de lesions.'},
 behm:{t:'Behm i col., 2016. Efectes aguts dels estiraments (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/26642915/',diu:'Just després, l\'estirament estàtic baixa una mica el rendiment (−3,7 %; −1,1 % si dura menys de 60 s per múscul) i el dinàmic el puja una mica (+1,3 %). Tots amplien el rang, normalment menys de 30 minuts.',no:'Sense efecte clar sobre les lesions en conjunt ni les de sobreús.'},
 afonso:{t:'Afonso i col., 2021. Estirar després de l\'exercici i recuperació (revisió i metaanàlisi)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/',diu:'11 assajos. Estirar després no recupera millor la força ni redueix les agulletes respecte del repòs.',no:'Evidència de confiança molt baixa i en adults: no es pot recomanar com a eina de recuperació.'},
 ofici:{t:'Criteri d\'entrenador',u:'',diu:'Proposta basada en la pràctica i en el patró de moviment. No surt de cap de les fonts.',no:'Cal que Nereu la contrasti.'}};
const BLOCS=[
 {id:'mob',t:'Mobilitat a casa',s:'Moure\'t bé i amb control',q:'Un dia qualsevol, a casa. Lent, sense dolor i sense buscar arribar més lluny que ahir.'},
 {id:'act',t:'Escalfament i activació',s:'Abans d\'entrenar o competir',q:'Abans d\'entrar a l\'aigua. A competició, també entre l\'escalfament i la prova, abrigat.'},
 {id:'for',t:'Preparació física',s:'Amb l\'entrenador',q:'Amb l\'entrenador al costat. Es para quan la tècnica canvia, no quan ja no pots més.'},
 {id:'est',t:'Estiraments',s:'Flexibilitat, suau',q:'En un moment tranquil, no just abans de nedar ràpid. Serveixen per al rang, no per recuperar abans.'}];
const OBJ={toracica:'Columna toràcica',espatlla:'Mobilitat d\'espatlla',maluc:'Mobilitat de maluc',turmell:'Turmell',tronc:'Control del tronc',escapula:'Força escapular',traccio:'Tracció',empenta:'Empenta',cames:'Força de cames',potencia:'Sortides i viratges',activar:'Entrar en calor',flex:'Flexibilitat'};
const REG={espatlla:'Espatlla i braços',esquena:'Esquena',tronc:'Tronc',maluc:'Maluc',cuixa:'Cuixa',turmell:'Turmell i bessó'};
const MAT={cap:'Sense material',estora:'Estora',paret:'Paret',goma:'Goma',cadira:'Cadira',barra:'Barra',pal:'Pal',pilota:'Pilota',cinta:'Cinta o tovallola'};
const NIV={1:'Inicial',2:'Mitjà',3:'Avançat'};
// Etiqueta curta de l'accés, amb la classe de color.
const acces=e=>e.ind==='prescriu'?['presc',e.sup?'Prescrit i amb l\'entrenador':'Només prescrit']:e.sup?['sup','Amb l\'entrenador']:e.ind==='autoritza'?['sup','A casa, amb autorització']:['casa','A casa, un cop après'];
const SUP={1:'Amb l\'entrenador',0:'Sense l\'entrenador'},IND={cap:'Cap permís',autoritza:'Autorització per fer-lo sol',prescriu:'Prescripció individual'},VIS={tots:'Tothom',grans:'No surt als petits',assignat:'Només qui el té posat'};
const PARA='Para si et fa mal, si et mareges o si no el pots fer bé. Digues-ho a l\'entrenador.';
const E=[
// ——— Mobilitat a casa ———
{id:'gat-vaca',b:'mob',nom:'Gat i vaca',obj:['toracica'],reg:['esquena'],mat:['estora'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Doblegar i estirar tota la columna amb control.',natacio:'Ajuda a notar com es mou l\'esquena, base de l\'ondulació.',
 com:['Mans sota les espatlles i genolls sota els malucs.','Treu l\'aire i arrodoneix tota l\'esquena.','Agafa aire i deixa que s\'estiri, fins on sigui còmode.'],pista:'Suau i seguit, sense buscar el límit.',dosi:'1 o 2 × 6-8, lents',v:[[1,2],[35,50],15],
 err:['Forçar la lumbar al final','Fer-ho de pressa'],facil:'Assegut en una cadira, mans als genolls.',prog:'Atura\'t un moment a cada punt.',pre:'Cap.',font:['ofici']},
{id:'llibre-obert',b:'mob',nom:'Llibre obert',obj:['toracica','espatlla'],reg:['esquena','espatlla'],mat:['estora'],niv:1,ctx:['casa'],vis:'tots',ind:'',sup:0,
 objectiu:'Girar l\'esquena alta sense girar la lumbar.',natacio:'El crol i l\'esquena demanen rotar el tronc. Si el tòrax gira, l\'espatlla no ho ha de fer tot.',
 com:['De costat, malucs i genolls a 90° i coixí sota el cap.','Obre el braç de dalt i segueix la mà amb la mirada.','Treu l\'aire al final i torna a poc a poc.'],pista:'Els genolls no se separen.',dosi:'1 o 2 × 5-6 per costat',v:[[1,2],[60,85],15],
 err:['Obrir els genolls per arribar més lluny','Forçar el braç cap a terra'],facil:'Mà a les costelles en lloc de braç estirat.',prog:'A quatre grapes, mà al clatell i gir del colze cap amunt.',pre:'Cap.',stop:'Pessic al davant de l\'espatlla.',font:['ofici']},
{id:'extensio-cadira',b:'mob',nom:'Extensió toràcica a la cadira',obj:['toracica','espatlla'],reg:['esquena','espatlla'],mat:['cadira','estora'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Estirar l\'esquena alta amb els braços amunt.',natacio:'La fletxa demana braços amunt sense arquejar la lumbar.',
 com:['Genolls a terra i colzes sobre una cadira que no es mogui.','Porta el maluc enrere.','Deixa baixar el pit entre els braços i respira.'],pista:'Costelles avall.',dosi:'1 × 5 respiracions suaus',t:30,v:[1,30,0],
 err:['Penjar-se de les espatlles','Arquejar la lumbar'],facil:'La variant a la paret.',prog:'Colzes més junts, sense perdre la posició.',pre:'Gat i vaca ben fet.',stop:'Pessic a l\'espatlla, formigueig a la mà o sensació que l\'espatlla se\'n va.',font:['ofici'],
 var:{paret:{nom:'Extensió toràcica a la paret',sup:0,ctx:['casa','piscina','gimnas'],mat:['paret'],dib:'extensio-paret',com:['Dret, mans a la paret a l\'altura de les espatlles.','Porta el maluc enrere i deixa baixar el pit una mica.','Empeny la paret i torna dret.'],pista:'Tu portes el moviment, no t\'hi pengis.',err:['Penjar-se de les espatlles','Arquejar la lumbar'],facil:'Mans més amunt i menys recorregut.'}}},
{id:'lliscament-paret',b:'mob',nom:'Lliscament a la paret',obj:['espatlla','escapula'],reg:['espatlla'],mat:['paret'],niv:1,ctx:['casa','piscina','gimnas'],vis:'tots',ind:'',sup:0,
 objectiu:'Pujar els braços amb l\'escàpula acompanyant.',natacio:'És el gest de braç amunt de la fletxa i de l\'entrada, sense càrrega i controlat.',
 com:['Avantbraços a la paret, a l\'altura del pit.','Empeny suau la paret.','Llisca amunt, deixa que l\'escàpula giri amb el braç, i torna.'],pista:'L\'escàpula acompanya el braç.',dosi:'1 o 2 × 8, lents',v:[[1,2],[40,50],15],
 err:['Treure costelles per arribar més amunt','Voler mantenir les escàpules quietes o avall'],facil:'Recorregut més curt.',prog:'Al final, separa un dit les mans de la paret.',pre:'Cap.',stop:'Pessic en pujar.',font:['ofici']},
{id:'cercles-maluc',b:'mob',nom:'Cercles de maluc',obj:['maluc'],reg:['maluc'],mat:['paret'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Moure el maluc en totes direccions sense moure la pelvis.',natacio:'La cama de braça i els viratges demanen malucs que es moguin amb control.',
 com:['Dret, una mà a la paret.','Puja el genoll, obre\'l i baixa\'l fent un cercle.','Després, fes el cercle al revés.'],pista:'Cercle petit i net abans que gran.',dosi:'1 o 2 × 5 per cama i sentit',v:[[1,2],[80,100],15],
 err:['Girar tot el cos amb la cama','Balancejar la cama de pressa'],facil:'Només puja i obre el genoll.',prog:'Sense agafar-te, si no perds l\'equilibri.',pre:'Aguantar-se en un peu amb suport.',stop:'Dolor a l\'engonal o clic dolorós.',font:['ofici']},
{id:'eixugaparabrises',b:'mob',nom:'Eixugaparabrises de maluc',obj:['maluc'],reg:['maluc'],mat:['estora'],niv:1,ctx:['casa'],vis:'tots',ind:'',sup:0,
 objectiu:'Rotació interna i externa de maluc.',natacio:'La puntada de braça fa servir la rotació de maluc. Aquí la treballes sense càrrega.',
 com:['Assegut, mans darrere i peus més amples que els malucs.','Deixa caure els genolls cap a un costat.','Torna al centre i cap a l\'altre.'],pista:'El moviment surt del maluc, no del genoll.',dosi:'1 o 2 × 6 per costat',v:[[1,2],[45,60],15],
 err:['Empènyer el genoll cap a terra','Enfonsar-se sobre les mans'],facil:'Esquena recolzada a la paret.',prog:'Sense mans a terra, amb l\'esquena llarga.',pre:'Cap.',stop:'Dolor a la cara interna del genoll.',font:['ofici']},
{id:'genoll-paret',b:'mob',nom:'Genoll a la paret',obj:['turmell'],reg:['turmell'],mat:['paret','estora'],niv:1,ctx:['casa','piscina','gimnas'],vis:'tots',ind:'',sup:0,
 objectiu:'Doblegar el turmell cap endavant amb el taló a terra.',natacio:'Dona marge per ajupir-se al poyet i a la paret, i per girar els peus a la braça.',
 com:['Un genoll a terra i el peu de davant a prop de la paret.','Porta el genoll cap a la paret.','Torna sense aixecar el taló.'],pista:'Genoll cap al segon dit.',dosi:'1 o 2 × 8 per peu',v:[[1,2],[50,65],15],
 err:['Aixecar el taló','Deixar caure el genoll cap endins'],facil:'Peu més a prop de la paret.',prog:'Peu una mica més lluny, amb el taló a terra.',pre:'Cap.',stop:'Pessic al davant del turmell o esquinç recent.',font:['ofici']},
{id:'punta-flex',b:'mob',nom:'Punta i flex de turmell',obj:['turmell'],reg:['turmell'],mat:['estora'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Controlar el turmell en tot el recorregut, amb la força pròpia.',natacio:'La batuda i l\'ondulació volen el peu llarg. Aquí hi arribes tu, sense pes al damunt.',
 com:['Assegut, cames estirades.','Porta les puntes cap a tu.','Allarga l\'empenya sense arrugar els dits.'],pista:'Peu llarg, dits tranquils.',dosi:'1 o 2 × 10, lents',v:[[1,2],[35,45],15],
 err:['Arrugar els dits (vénen rampes)','Anar de pressa'],facil:'Un peu cada vegada.',prog:'Aguanta dos segons a cada extrem.',pre:'Cap.',stop:'Rampa: para i relaxa el peu.',font:['ofici']},
// ——— Escalfament i activació ———
{id:'marxa-genolls',b:'act',nom:'Marxa amb genolls amunt',obj:['activar','maluc'],reg:['maluc','tronc'],mat:['cap'],niv:1,ctx:['piscina','casa'],vis:'tots',ind:'',sup:0,
 objectiu:'Pujar la temperatura i despertar malucs i tronc.',natacio:'Entres a l\'aigua amb el cos ja en marxa.',
 com:['Dret, camina al lloc.','Puja el genoll fins al maluc i porta el braç contrari endavant.','Apuja el ritme a poc a poc.'],pista:'Alt, com si et tiressin d\'un fil.',dosi:'1 o 2 minuts, a ritme còmode',t:60,v:[1,[60,120],0],
 err:['Tirar el cos enrere','Fer-ho corrent en terra moll'],facil:'Genolls més baixos.',prog:'Avançant, si el terra és sec.',pre:'Terra sec.',font:['mckm','mck','ofici']},
{id:'cercles-bracos',b:'act',nom:'Cercles de braços controlats',obj:['activar','espatlla'],reg:['espatlla'],mat:['cap'],niv:1,ctx:['piscina','casa'],vis:'tots',ind:'',sup:0,
 objectiu:'Escalfar l\'espatlla, de petit a gran.',natacio:'Prepara el recorregut del recobrament abans de carregar-lo a l\'aigua.',
 com:['Dret, costelles avall.','Comença amb cercles petits i lents.','Fes-los créixer i canvia de sentit.'],pista:'Lent i rodó, sense llançar els braços.',dosi:'8 endavant i 8 enrere',v:[1,[40,55],0],
 err:['Fer molinets ràpids','Arquejar la lumbar en passar per dalt'],facil:'Un braç cada vegada.',prog:'Braços alterns, coordinats com a esquena.',pre:'Espai lliure al voltant.',stop:'Pessic o clic dolorós.',font:['behm','ofici']},
{id:'gambada-rotacio',b:'act',nom:'Gambada amb rotació',obj:['activar','maluc','toracica'],reg:['maluc','esquena'],mat:['cap'],niv:2,ctx:['piscina','gimnas'],vis:'grans',ind:'',sup:0,
 objectiu:'Obrir maluc i tòrax en un sol gest.',natacio:'Combina cama estable i tronc que gira, com a crol i esquena.',
 com:['Fes una passa curta i baixa només una mica.','Obre un braç i gira el pit cap a la cama de davant.','Torna, puja i canvia.'],pista:'Primer estable, després gira.',dosi:'4-5 per costat',v:[1,[45,60],0],
 err:['Baixar massa','Girar des de la lumbar'],facil:'Encara més curta i sense gir.',prog:'Una passa una mica més llarga, si no perds el control.',pre:'Aguantar la passa sense perdre l\'equilibri.',stop:'Dolor de genoll.',font:['behm','ofici']},
{id:'balanceig-cames',b:'act',nom:'Balanceig de cames',obj:['activar','maluc'],reg:['maluc','cuixa'],mat:['paret'],niv:1,ctx:['piscina','gimnas'],vis:'grans',ind:'',sup:0,
 objectiu:'Mobilitat dinàmica del maluc endavant i enrere.',natacio:'Prepara la batuda i els viratges.',
 com:['Una mà a la paret i el tronc quiet.','Mou la cama curt i lent.','Frena tu a cada costat, sense llançar-la.'],pista:'La portes tu, no la inèrcia.',dosi:'8 per cama',v:[1,[35,45],0],
 err:['Llançar la cama','Buscar altura','Arquejar la lumbar enrere'],facil:'Recorregut molt curt.',prog:'Després, de costat a costat.',pre:'Suport ferm i terra sec.',stop:'Estirada darrere la cuixa.',font:['behm','ofici']},
{id:'obrir-goma',b:'act',nom:'Obrir la goma davant del pit',obj:['activar','escapula'],reg:['espatlla','esquena'],mat:['goma'],niv:1,ctx:['piscina','gimnas'],vis:'grans',ind:'',sup:1,
 objectiu:'Activar la musculatura que ajunta les escàpules.',natacio:'Nedar treballa molt el davant de l\'espatlla. Aquí desperta el darrere.',
 com:['Goma lleugera davant del pit.','Obre els braços fins on l\'espatlla vagi còmoda.','Torna frenant.'],pista:'No cal arribar a la creu.',dosi:'1 × 6-10, goma lleugera',v:[1,[20,35],0],
 err:['Goma massa dura','Encongir les espatlles'],facil:'Goma més suau o agafada més ampla.',prog:'Pausa de dos segons amb els braços oberts.',pre:'Goma sense talls ni esquerdes.',stop:'Pessic a l\'espatlla.',font:['mckm','yoma','ofici']},
// ——— Tronc ———
{id:'dead-bug',b:'for',sub:'Tronc',nom:'Escarabat (dead bug)',obj:['tronc'],reg:['tronc'],mat:['estora'],niv:1,ctx:['casa','piscina','gimnas'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Mantenir el tronc quiet mentre braços i cames es mouen.',natacio:'A l\'aigua braços i cames empenyen des d\'un tronc que no s\'ha de doblegar.',
 com:['Panxa amunt, braços al sostre i genolls sobre els malucs.','Treu l\'aire i allarga un braç i la cama contrària.','Torna i canvia.'],pista:'La lumbar no canvia de lloc.',dosi:'2 × 5-6 per costat, lents',v:[2,[50,65],[30,60]],
 err:['Separar la lumbar de terra','Aguantar la respiració'],facil:'Només toca a terra amb un taló, braços quiets.',prog:'Cama més a prop de terra.',pre:'Trobar la posició de la lumbar a terra.',font:['ofici']},
{id:'bird-dog',b:'for',sub:'Tronc',nom:'Braç i cama contraris (bird dog)',obj:['tronc','escapula'],reg:['tronc','esquena'],mat:['estora'],niv:1,ctx:['casa','piscina','gimnas'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Control del tronc contra el gir.',natacio:'Braç llarg endavant i maluc quiet: la mateixa idea que lliscar a crol.',
 com:['A quatre grapes, esquena llarga.','Allarga una cama i el braç contrari.','Aguanta un moment i torna sense caure de costat.'],pista:'Llarg, no alt.',dosi:'2 × 5-6 per costat, 3 segons',v:[2,[50,65],[30,60]],
 err:['Pujar massa la cama','Girar el maluc'],facil:'Només la cama o només el braç.',prog:'Ajunta colze i genoll abans de tornar a allargar.',pre:'Gat i vaca.',font:['ofici']},
{id:'planxa-frontal',b:'for',sub:'Tronc',nom:'Planxa frontal',obj:['tronc'],reg:['tronc','espatlla'],mat:['estora'],niv:1,ctx:['piscina','gimnas'],vis:'tots',ind:'',sup:1,
 objectiu:'Aguantar una línia recta sense que el maluc caigui.',natacio:'Entrena la tensió per mantenir el cos alineat. No substitueix aprendre la posició a l\'aigua.',
 com:['Colzes sota les espatlles, genolls a terra.','Prem glutis i empeny el terra.','Aguanta la línia i respira. Amb els genolls a terra ja és l\'exercici sencer.'],pista:'Orella, maluc i genoll en línia.',dosi:'1 o 2 × 10-20 s',t:15,v:[[1,2],[10,20],[30,60]],
 err:['Maluc que cau o que puja','Aguantar temps amb mala posició'],facil:'Avantbraços en un banc.',prog:'Aixecar els genolls. Abans que més temps, més qualitat.',pre:'Bird dog controlat.',stop:'Es para quan el maluc cau, encara que quedi temps.',font:['ofici']},
{id:'planxa-lateral',b:'for',sub:'Tronc',nom:'Planxa lateral',obj:['tronc','escapula'],reg:['tronc','espatlla'],mat:['estora'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Control lateral del tronc i suport d\'espatlla.',natacio:'Ajuda a mantenir el cos llarg quan rota.',
 com:['De costat, colze sota l\'espatlla.','Empeny el terra i puja el maluc.','Aguanta la línia i respira.'],pista:'Empeny el terra lluny de l\'orella.',dosi:'2 × 8-15 s per costat',t:12,v:[2,[20,35],[30,60]],
 err:['Enfonsar-se sobre l\'espatlla','Girar el pit cap a terra'],facil:'Genolls doblegats a terra.',prog:'Peus un sobre l\'altre, després braç amunt.',pre:'Planxa frontal amb bona línia.',stop:'Molèstia a l\'espatlla de suport.',font:['ofici']},
{id:'fletxa-terra',b:'for',sub:'Tronc',nom:'Fletxa a terra',obj:['tronc','potencia'],reg:['tronc'],mat:['estora'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Aguantar el tronc amb braços i cames lluny.',natacio:'És la forma que busquem després de la sortida i del viratge.',
 com:['Panxa amunt, genolls doblegats i lumbar a terra.','Allarga només els braços, o només les cames.','Ajunta-ho quan cada part surti bé sola.'],pista:'Costelles avall, respira.',dosi:'1 o 2 × 8-15 s',t:10,v:[[1,2],[8,15],[30,60]],
 err:['Lumbar que se separa','Coll en tensió','Aguantar la respiració'],facil:'Genolls doblegats i braços al sostre.',prog:'Primer els braços o primer les cames, mai tot de cop.',pre:'Escarabat amb la lumbar quieta.',stop:'Dolor lumbar.',font:['ofici']},
{id:'antirotacio',b:'for',sub:'Tronc',nom:'Press antirotació amb goma',obj:['tronc'],reg:['tronc'],mat:['goma'],niv:2,ctx:['gimnas'],vis:'grans',ind:'',sup:1,
 objectiu:'Que el tronc no giri quan el tiren de costat.',natacio:'A crol i esquena les forces de braços i cames fan girar el cos. Cal poder-ho controlar.',
 com:['De costat a l\'ancoratge, mans al pit.','Estira els braços endavant.','Aguanta dos segons i torna.'],pista:'Melic endavant tota l\'estona.',dosi:'2 × 6-8 per costat, goma suau',v:[2,[50,70],[30,60]],
 err:['Girar cap a la goma','Encongir les espatlles'],facil:'Més a prop de l\'ancoratge.',prog:'Peus més junts, o un genoll a terra.',pre:'Ancoratge comprovat per l\'entrenador.',font:['ofici']},
// ——— Escàpula ———
{id:'flexio-escapular',b:'for',sub:'Escàpula',nom:'Flexió escapular',obj:['escapula'],reg:['espatlla'],mat:['estora'],niv:1,ctx:['piscina','gimnas','casa'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Separar i ajuntar les escàpules amb els colzes estirats.',natacio:'El serrat ajuda l\'escàpula a girar quan el braç va amunt.',
 com:['A quatre grapes, colzes estirats.','Deixa baixar el pit entre les espatlles.','Empeny el terra i puja l\'esquena alta.'],pista:'Els colzes no es dobleguen.',dosi:'2 × 8-10, lents',v:[2,[30,45],[30,60]],
 err:['Doblegar els colzes','Moure la lumbar'],facil:'La variant a la paret.',prog:'En planxa, només amb l\'entrenador al costat.',pre:'Cap.',stop:'Dolor de canell o d\'espatlla.',font:['ofici'],
 var:{paret:{nom:'Flexió escapular a la paret',mat:['paret'],dib:'escapular-paret',com:['Dret, mans a la paret i colzes estirats.','Deixa que el pit s\'acosti una mica a la paret.','Empeny i separa l\'esquena alta.'],pista:'Els colzes no es dobleguen.',err:['Doblegar els colzes','Moure tot el cos'],facil:'Peus més a prop de la paret.'}}},
{id:'t-i-w',b:'for',sub:'Escàpula',nom:'T i W boca avall',obj:['escapula'],reg:['espatlla','esquena'],mat:['estora'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Resistència de la musculatura que aguanta l\'escàpula.',natacio:'Complementa la feina repetida de la braçada.',
 com:['Boca avall, front sobre una tovallola.','W: colzes enrere. T: braços en creu.','Aixeca un dit, aguanta i baixa.'],pista:'Poc recorregut i coll tranquil.',dosi:'1 o 2 × 5-6 de cada, sense pes',v:[[1,2],[35,50],60],
 err:['Encongir les espatlles','Aixecar el pit per pujar més'],facil:'Només la W.',prog:'Una pausa més llarga a dalt.',pre:'Flexió escapular controlada.',stop:'Pessic o molèstia a l\'espatlla.',font:['mcka','yoma','ofici']},
{id:'rotacio-externa',b:'for',sub:'Escàpula',nom:'Rotació externa amb goma',obj:['escapula'],reg:['espatlla'],mat:['goma','cinta'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Força i resistència dels rotadors externs.',natacio:'La braçada treballa molt la rotació interna. Aquest és el complement. No garanteix que l\'espatlla no faci mal.',
 com:['Colze al costat, amb una tovallola plegada.','Gira la mà enfora.','Torna en tres segons.'],pista:'El colze no es mou.',dosi:'2 × 10-12 per braç, goma suau',v:[2,[80,100],60],
 err:['Girar el tronc','Goma massa dura','Doblegar el canell'],facil:'Sense goma, estirat de costat.',prog:'Tornada més lenta, abans que més goma.',pre:'Sense dolor d\'espatlla en repòs.',stop:'Qualsevol dolor a l\'espatlla.',font:['mcka','yoma']},
// ——— Tracció i empenta ———
{id:'rem-goma',b:'for',sub:'Tracció i empenta',nom:'Rem amb goma',obj:['traccio','escapula'],reg:['esquena','espatlla'],mat:['goma'],niv:1,ctx:['gimnas','piscina'],vis:'tots',ind:'',sup:1,
 objectiu:'Aprendre a estirar coordinant braç i escàpula.',natacio:'Força general d\'estirar. No imita la braçada ni ho pretén.',
 com:['Goma ancorada a l\'altura del pit.','Porta el colze enrere i deixa que l\'escàpula l\'acompanyi.','Torna frenant, també amb l\'escàpula.'],pista:'Colze i escàpula, alhora.',dosi:'2 × 8-12, goma suau',v:[2,[30,45],60],
 err:['Ajuntar les escàpules amb força al final','Tirar el cos enrere','Encongir les espatlles'],facil:'Més a prop de l\'ancoratge.',prog:'Un braç, sense girar el tronc.',pre:'Goma i ancoratge comprovats per l\'entrenador.',font:['yoma','guo']},
{id:'rem-invertit',b:'for',sub:'Tracció i empenta',nom:'Rem invertit a la barra',obj:['traccio'],reg:['esquena','tronc'],mat:['barra'],niv:2,ctx:['gimnas'],vis:'grans',ind:'',sup:1,
 objectiu:'Estirar el propi cos amb el tronc ferm.',natacio:'Força de tracció regulable, pas previ a la dominada.',
 com:['Barra provada, que no roda ni es mou.','Cos recte i talons a terra. Més dret, més fàcil.','Porta el pit cap a la barra i baixa controlant.'],pista:'Cos de fusta.',dosi:'1 o 2 × 5-8',v:[[1,2],[20,35],[60,90]],
 err:['Maluc que cau','Treure el cap endavant'],facil:'Barra més alta, cos més dret.',prog:'Cos més inclinat.',pre:'Rem amb goma i planxa controlats. Barra i suports comprovats per l\'entrenador.',stop:'Dolor de colze o d\'espatlla.',font:['guo','ofici']},
{id:'flexions',b:'for',sub:'Tracció i empenta',nom:'Flexions de braços',obj:['empenta','tronc'],reg:['espatlla','tronc'],mat:['estora'],niv:2,ctx:['gimnas','piscina'],vis:'grans',ind:'',sup:1,
 objectiu:'Empènyer amb el cos en bloc.',natacio:'Força general d\'empenta i control de l\'escàpula. No reprodueix el final de la braçada.',
 com:['Mans sota les espatlles, cos en línia.','Baixa tot alhora.','Empeny el terra i puja sencer.'],pista:'Pit i maluc arriben alhora.',dosi:'1 o 2 × 5-8',v:[[1,2],[20,35],[60,90]],
 err:['Maluc que cau','Colzes oberts a 90°'],facil:'Mans a la paret, després en un banc.',prog:'Baixada en tres segons.',pre:'Planxa frontal amb bona línia.',stop:'Dolor al davant de l\'espatlla.',font:['guo','ofici']},
{id:'dominada-ajuda',b:'for',sub:'Tracció i empenta',nom:'Dominada amb ajuda',obj:['traccio'],reg:['esquena','espatlla'],mat:['barra','goma'],niv:3,ctx:['gimnas'],vis:'assignat',ind:'prescriu',sup:1,
 objectiu:'Força de tracció vertical.',natacio:'Hi ha relació entre força del tren superior i velocitat, però que millorar-la faci nedar més ràpid no està clar.',
 com:['L\'entrenador fixa la goma a la barra i n\'aguanta l\'altre extrem.','Puja a un calaix estable, agafa la barra i posa els dos peus dins la goma.','Baixa les escàpules i puja portant els colzes a les costelles.','Baixa controlant fins a estirar els braços.','Per acabar, peus al calaix. L\'entrenador treu la goma sense deixar-la anar estirada.'],pista:'Colzes a les butxaques.',dosi:'La posa l\'entrenador per a cada nedador',dosiInd:1,d:[60,90],
 err:['Balancejar-se','Deixar-se caure','Encongir les espatlles','Treure els peus de la goma sense l\'entrenador'],facil:'Rem invertit.',prog:'Menys ajuda.',pre:'Rem invertit controlat i cap molèstia d\'espatlla. L\'entrenador comprova la barra i la goma abans de cada sessió: sense talls ni esquerdes, i fixada com diu el fabricant.',stop:'Qualsevol dolor d\'espatlla o de colze.',font:['muniz','guo']},
// ——— Cames ———
{id:'esquat',b:'for',sub:'Cames',nom:'Esquat',obj:['cames'],reg:['cuixa','maluc'],mat:['cap'],niv:1,ctx:['gimnas','piscina','casa'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Aprendre a ajupir-se i empènyer amb les dues cames.',natacio:'És el patró de la impulsió a la paret i la base per saltar.',
 com:['Peus a l\'amplada dels malucs, braços endavant.','Seu enrere i avall.','Empeny el terra i puja.'],pista:'Genolls cap als dits del peu.',dosi:'2 × 6-8, sense pes',v:[2,[25,35],60],
 err:['Talons enlaire','Genolls endins','Esquena rodona'],facil:'Fins a tocar una cadira.',prog:'Braços en fletxa si no arqueges la lumbar.',pre:'Cap.',stop:'Dolor de genoll.',font:['guo','ofici']},
{id:'frontissa',b:'for',sub:'Cames',nom:'Frontissa de maluc amb pal',obj:['cames','potencia'],reg:['maluc','cuixa','esquena'],mat:['pal'],niv:1,ctx:['gimnas','piscina'],vis:'tots',ind:'',sup:1,
 objectiu:'Doblegar pel maluc amb l\'esquena llarga.',natacio:'És la posició carregada al poyet i la preparació del salt.',
 com:['Pal tocant cap, esquena i sacre.','Porta el maluc enrere.','Torna prement els glutis.'],pista:'Tanca una porta amb el cul.',dosi:'2 × 6-8, sense pes',v:[2,[25,35],60],
 err:['Arrodonir l\'esquena','Convertir-ho en un esquat'],facil:'D\'esquena a la paret, tocar-la amb el cul.',prog:'Sense pal. Pes només amb prescripció.',pre:'Cap.',stop:'Dolor lumbar.',font:['ofici']},
{id:'pont-glutis',b:'for',sub:'Cames',nom:'Pont de glutis',obj:['cames','tronc'],reg:['maluc','cuixa'],mat:['estora'],niv:1,ctx:['casa','gimnas','piscina'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Estendre el maluc amb el gluti, no amb la lumbar.',natacio:'Estendre el maluc és part de la sortida, del viratge i de la cama de braça.',
 com:['Panxa amunt, peus a prop dels glutis.','Empeny amb els talons i puja el maluc.','Aguanta dos segons i baixa.'],pista:'Costelles avall a dalt de tot.',dosi:'2 × 8-10',v:[2,[35,50],60],
 err:['Pujar arquejant la lumbar','Obrir o tancar els genolls'],facil:'Recorregut més curt.',prog:'Un peu un moment enlaire, sense que caigui el maluc.',pre:'Cap.',stop:'Rampa darrere la cuixa: descansa.',font:['ofici']},
{id:'gambada-enrere',b:'for',sub:'Cames',nom:'Gambada enrere',obj:['cames'],reg:['cuixa','maluc'],mat:['cap'],niv:2,ctx:['gimnas'],vis:'grans',ind:'',sup:1,
 objectiu:'Força i control a una cama.',natacio:'A la sortida amb un peu davant, cada cama fa una feina diferent.',
 com:['Dret, mans a la cintura.','Passa enrere i baixa recte.','Empeny amb el peu de davant i torna.'],pista:'El genoll va cap on mira el peu.',dosi:'2 × 5-6 per cama, sense pes',v:[2,[45,60],[60,90]],
 err:['Genoll que cau endins','Tirar el tronc endavant'],facil:'Agafat a la paret i sense baixar tant.',prog:'Pausa de dos segons a baix.',pre:'Esquat controlat.',stop:'Dolor de genoll.',font:['guo','ofici']},
{id:'puntes-peu',b:'for',sub:'Cames',nom:'Puntes de peu',obj:['cames','turmell'],reg:['turmell'],mat:['paret'],niv:1,ctx:['gimnas','piscina','casa'],vis:'tots',ind:'autoritza',sup:0,
 objectiu:'Força del bessó en tot el recorregut.',natacio:'El turmell és l\'últim que empeny a la sortida i al viratge.',
 com:['Dret, una mà a la paret.','Puja recte, amb el pes repartit a l\'avantpeu.','Baixa en tres segons.'],pista:'Pes a tot l\'avantpeu, no en un sol dit.',dosi:'2 × 10-12',v:[2,[45,60],60],
 err:['Rebotar','Tombar el peu cap enfora o cap endins'],facil:'Amb més suport de les mans.',prog:'A una cama, amb l\'entrenador.',pre:'Cap.',stop:'Dolor al taló o al tendó d\'Aquil·les.',font:['ofici']},
{id:'adductors-pilota',b:'for',sub:'Cames',nom:'Prémer la pilota amb els genolls',obj:['cames'],reg:['cuixa','maluc'],mat:['pilota','estora'],niv:1,ctx:['gimnas','piscina'],vis:'assignat',ind:'prescriu',sup:1,
 objectiu:'Força suau dels adductors sense moviment.',natacio:'Només quan l\'entrenador hi veu un objectiu per a tu. No és un exercici per a tots els bracistes.',
 com:['Panxa amunt, pilota tova entre els genolls.','Prem a poc a poc.','Aguanta respirant i deixa anar.'],pista:'Prem fluix, com si l\'abracessis.',dosi:'1 o 2 × 5 contraccions lleugeres de 5 s',t:5,v:[[1,2],[35,45],60],
 err:['Prémer de cop','Aguantar la respiració'],facil:'Prémer molt suau.',prog:'Cames més estirades.',pre:'Sense dolor d\'engonal.',stop:'Dolor a l\'engonal.',font:['ofici']},
{id:'os',b:'for',sub:'Cames',nom:'Caminar com l\'os',obj:['tronc','escapula'],reg:['tronc','espatlla'],mat:['estora'],niv:1,ctx:['gimnas','piscina'],vis:'tots',ind:'',sup:1,
 objectiu:'Coordinar mans i peus amb el tronc quiet, jugant.',natacio:'Coordinació creuada de braços i cames i suport d\'espatlla.',
 com:['Mans i peus a terra, genolls un pam enlaire.','Avança mà i peu contraris.','Passes curtes i silencioses.'],pista:'Que no caigui un got que portes a l\'esquena.',dosi:'2 × 5-8 m',v:[2,[20,35],60],
 err:['Pujar el maluc','Anar de pressa'],facil:'Genolls a terra.',prog:'Enrere i de costat.',pre:'Bird dog.',stop:'Dolor de canell.',font:['ofici']},
// ——— Potència ———
{id:'aterratge',b:'for',sub:'Potència',nom:'Aterratge: aprendre a frenar',obj:['potencia'],reg:['cuixa','maluc'],mat:['cap'],niv:2,ctx:['gimnas'],vis:'grans',ind:'',sup:1,
 objectiu:'Aprendre a frenar abans de saltar.',natacio:'És el pas previ a qualsevol salt.',
 com:['De puntetes, braços amunt.','Baixa a mig esquat frenant tu, primer a poc a poc.','Queda\'t quiet dos segons, amb els peus sencers a terra.'],pista:'Frena tu, en silenci.',dosi:'2 × 4-5, amb pausa',v:[2,[25,35],[60,90]],
 err:['Genolls endins','Deixar-se caure','Continuar movent-se'],facil:'Més lent i menys avall.',prog:'Baixar una mica més de pressa, sempre frenant.',pre:'Esquat i frontissa ben fets. Terra sec i calçat.',stop:'Dolor de genoll o de turmell.',font:['muniz','ofici']},
{id:'salt-vertical',b:'for',sub:'Potència',nom:'Salt vertical',obj:['potencia'],reg:['cuixa','maluc'],mat:['cap'],niv:3,ctx:['gimnas'],vis:'assignat',ind:'prescriu',sup:1,
 objectiu:'Força ràpida de cames.',natacio:'Treballa l\'empenta de cames. Saltar més no garanteix sortir millor: la sortida s\'entrena també al poyet.',
 com:['Impuls curt i braços enrere.','Salta recte amunt.','Aterra quiet i descansa abans del següent.'],pista:'Cada salt, fresc i net.',dosi:'La posa l\'entrenador. Pocs salts, descans complet',dosiInd:1,d:[120,180],
 err:['Encadenar salts cansat','Aterrar amb els genolls endins'],facil:'Aterratge: caure i frenar.',prog:'Salt horitzontal.',pre:'Aterratge estable, sense dolor de genoll ni de taló.',stop:'Es para quan el salt o l\'aterratge empitjora.',font:['muniz','guo']},
{id:'salt-horitzontal',b:'for',sub:'Potència',nom:'Salt horitzontal amb els peus junts',obj:['potencia'],reg:['cuixa','maluc'],mat:['cap'],niv:3,ctx:['gimnas'],vis:'assignat',ind:'prescriu',sup:1,
 objectiu:'Empènyer endavant i frenar bé.',natacio:'La sortida i el viratge empenyen més endavant que amunt.',
 com:['Impuls curt, pes al mig del peu.','Empeny el terra enrere.','Aterra amb els dos peus i aguanta.'],pista:'Llarg només si aterres quiet.',dosi:'La posa l\'entrenador. Pocs salts, descans complet',dosiInd:1,d:[120,180],
 err:['Caure endavant','Buscar distància sense control'],facil:'Salts curts, a mitja força.',prog:'La decideix l\'entrenador.',pre:'Salt vertical amb bon aterratge. Mai en terra moll.',stop:'Es para quan l\'aterratge empitjora.',font:['muniz']},
// ——— Estiraments ———
{id:'dorsal-genolls',b:'est',nom:'Dorsal de genolls',obj:['flex','espatlla'],reg:['esquena','espatlla'],mat:['estora'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Allargar el dorsal i el costat del tronc.',natacio:'Un dorsal molt tibant pot limitar el braç amunt.',
 com:['A quatre grapes, porta el maluc una mica enrere.','Allarga les mans fins on vagi còmode.','Respira i mantén les espatlles actives.'],pista:'Allarga, no t\'hi pengis.',dosi:'1 o 2 × 20-30 s',t:25,v:[[1,2],[20,30],15],
 err:['Deixar-se penjar de les espatlles','Clavar el pit a terra'],facil:'Mans en una cadira.',prog:'Mans cap a un costat i cap a l\'altre.',pre:'Cap.',stop:'Pessic a dalt de l\'espatlla.',font:['donti','behm','afonso','ofici']},
{id:'brac-creuat',b:'est',nom:'Braç creuat davant del pit',obj:['flex','espatlla'],reg:['espatlla'],mat:['cap'],niv:1,ctx:['casa','piscina'],vis:'assignat',ind:'prescriu',sup:0,
 objectiu:'Estirar suau el darrere de l\'espatlla.',natacio:'Només si l\'entrenador hi ha vist una necessitat. No tothom el necessita.',
 com:['Creua el braç davant del pit.','Aguanta\'l per sobre del colze.','Espatlla avall i respira.'],pista:'Es nota al darrere, mai al davant.',dosi:'La posa l\'entrenador per a cada nedador',dosiInd:1,
 err:['Estirar del colze amb força','Pujar l\'espatlla'],facil:'Recolzat a la paret, per fixar l\'escàpula.',prog:'No en cal cap.',pre:'Comprovació individual de l\'entrenador: una necessitat clara, sense dolor ni signes d\'inestabilitat.',stop:'Pessic al davant.',font:['yoma','behm']},
{id:'pectoral',b:'est',nom:'Pectoral al marc de la porta',obj:['flex','espatlla'],reg:['espatlla'],mat:['paret'],niv:2,ctx:['casa','gimnas'],vis:'assignat',ind:'prescriu',sup:1,
 objectiu:'Allargar el pectoral sense estirar el davant de l\'espatlla.',natacio:'Només quan l\'entrenador l\'ha posat per a tu. No tothom el necessita.',
 com:['Avantbraç al marc, colze sota l\'espatlla.','Fes una passa curta.','Atura\'t a la primera tensió al pit.'],pista:'Tensió al pit, no a l\'articulació.',dosi:'La posa l\'entrenador per a cada nedador',dosiInd:1,
 err:['Fer una passa llarga','Colze per sobre de l\'espatlla'],facil:'Estirat panxa amunt, braços oberts.',prog:'No en cal cap.',pre:'Prescripció de l\'entrenador. Si hi ha dolor, inestabilitat o dubtes, abans ho valora un professional sanitari.',stop:'Tensió o clic al davant de l\'espatlla, formigueig.',font:['yoma','behm']},
{id:'quadriceps',b:'est',nom:'Quàdriceps dret',obj:['flex'],reg:['cuixa'],mat:['paret'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Allargar el davant de la cuixa.',natacio:'La batuda i els impulsos fan treballar molt el quàdriceps.',
 com:['Una mà a la paret.','Agafa el turmell i porta el taló cap al glutis.','Pelvis recta i genolls junts.'],pista:'Prem el glutis i ja es nota.',dosi:'1 o 2 × 20-30 s per cama',t:25,v:[[1,2],[45,65],15],
 err:['Arquejar la lumbar','Estirar del peu amb força'],facil:'Estirat de costat.',prog:'No en cal cap.',pre:'Suport ferm.',stop:'Dolor de genoll.',font:['donti','behm','ofici']},
{id:'isquios-cinta',b:'est',nom:'Isquiotibials amb cinta',obj:['flex'],reg:['cuixa'],mat:['cinta','estora'],niv:1,ctx:['casa','gimnas'],vis:'tots',ind:'',sup:0,
 objectiu:'Allargar el darrere de la cuixa amb l\'esquena recolzada.',natacio:'Dona marge per ajupir-se al poyet i plegar-se al viratge.',
 com:['Panxa amunt, cinta a la planta del peu.','Cuixa enlaire i genoll doblegat.','Estira el genoll fins a notar tensió.'],pista:'El sacre no s\'aixeca.',dosi:'1 o 2 × 20-30 s per cama',t:25,v:[[1,2],[50,70],15],
 err:['Estirar fort de la cinta','Aixecar el maluc'],facil:'Genoll més doblegat.',prog:'Estirar i doblegar el genoll a poc a poc.',pre:'Cap.',stop:'Formigueig a la cama o al peu.',font:['donti','behm','ofici']},
{id:'flexor-maluc',b:'est',nom:'Flexor de maluc',obj:['flex','maluc'],reg:['maluc'],mat:['estora'],niv:2,ctx:['casa','gimnas'],vis:'grans',ind:'',sup:0,
 objectiu:'Allargar el davant del maluc sense arquejar la lumbar.',natacio:'Un maluc que s\'estén bé ajuda a mantenir el cos pla.',
 com:['Un genoll a terra, l\'altre peu davant.','Prem el glutis de la cama de darrere.','Avança uns centímetres.'],pista:'Primer el glutis, després avança.',dosi:'1 o 2 × 20-30 s per costat',t:25,v:[[1,2],[50,70],15],
 err:['Arquejar la lumbar per arribar més lluny'],facil:'Coixí sota el genoll i sense avançar.',prog:'Braç del mateix costat amunt.',pre:'Cap.',stop:'Pessic a l\'engonal o dolor de genoll.',font:['donti','behm','ofici']},
{id:'bessons',b:'est',nom:'Bessons a la paret',obj:['flex','turmell'],reg:['turmell'],mat:['paret'],niv:1,ctx:['casa','piscina'],vis:'tots',ind:'',sup:0,
 objectiu:'Allargar el bessó.',natacio:'Batuda i impulsos el deixen tibant, i això pot limitar el turmell.',
 com:['Mans a la paret.','Una cama enrere, genoll estirat i taló a terra.','Acosta el cos fins a notar tensió.'],pista:'Taló enganxat, peu recte.',dosi:'1 o 2 × 20-30 s per cama',t:25,v:[[1,2],[45,65],15],
 err:['Girar el peu enfora','Aixecar el taló'],facil:'Peu més a prop.',prog:'La variant amb el genoll de darrere una mica doblegat i el taló a terra.',pre:'Cap.',stop:'Dolor al tendó d\'Aquil·les.',font:['donti','behm','ofici']},
{id:'papallona-assegut',b:'est',nom:'Papallona assegut',obj:['flex','maluc'],reg:['maluc','cuixa'],mat:['estora'],niv:1,ctx:['casa'],vis:'tots',ind:'',sup:0,
 objectiu:'Obrir el maluc i allargar els adductors sense empènyer.',natacio:'Opcional, si et fa falta. No és obligatori per a cap bracista.',
 com:['Assegut, plantes dels peus juntes.','Esquena llarga.','Deixa que els genolls baixin sols.'],pista:'No els empenyis amb els colzes.',dosi:'1 o 2 × 20-30 s',t:25,v:[[1,2],[20,30],15],
 err:['Rebotar','Empènyer els genolls'],facil:'Assegut sobre un coixí, peus més lluny.',prog:'No en cal cap.',pre:'Cap.',stop:'Dolor a la cara interna del genoll o a l\'engonal.',font:['donti','behm','ofici']}];
// Rutines. L'accés surt dels exercicis: posar una rutina no prescriu ni autoritza cap exercici.
// fix: sempre hi són. tria: {de, min, max, def, no}: se'n tria de min a max; def, la proposta; avis, parelles que s'assemblen: es poden ajuntar, però no per defecte. cond: què cal abans.
const RUT=[
 {id:'r-espatlla',b:'mob',vis:'grans',nom:'Espatlles i esquena',qui:'Nedadors que arriben justos a la fletxa.',fix:['gat-vaca','llibre-obert','extensio-cadira:paret','lliscament-paret']},
 {id:'r-maluc',b:'mob',vis:'grans',nom:'Malucs i turmells',qui:'Qui s\'ajup amb dificultat al poyet.',fix:['eixugaparabrises','cercles-maluc','genoll-paret','punta-flex']},
 {id:'r-petits',b:'mob',vis:'petits',nom:'Mou-te com un gat',qui:'Prebenjamí i Benjamí, amb la família a prop.',fix:['gat-vaca','llibre-obert','cercles-maluc','punta-flex']},
 {id:'r-entrenar',b:'act',vis:'tots',nom:'Abans d\'entrenar',qui:'Tothom, a la vora de la piscina i en terra sec.',fix:['marxa-genolls','cercles-bracos','lliscament-paret','esquat']},
 {id:'r-competir',b:'act',vis:'grans',nom:'Abans de la prova',qui:'Després de l\'escalfament a l\'aigua, abrigat, mentre esperes la prova.',fix:['marxa-genolls','cercles-bracos','gambada-rotacio','balanceig-cames'],tria:{de:['obrir-goma'],min:0,max:1,def:[],cond:{'obrir-goma':'Només si ja l\'has practicat entrenant. El dia de la prova no s\'estrena res.'}}},
 {id:'r-tronc',b:'for',vis:'grans',nom:'Tronc: aprendre a aguantar',qui:'Qui comença amb la preparació física. Tres exercicis per començar, quatre quan els controla.',fix:[],tria:{de:['dead-bug','planxa-frontal','bird-dog','pont-glutis','planxa-lateral'],min:3,max:4,def:['dead-bug','bird-dog','pont-glutis'],avis:[['dead-bug','planxa-frontal']],cond:{'planxa-lateral':'Quan la planxa frontal ja surt amb bona línia.'}}},
 {id:'r-escapula',b:'for',vis:'grans',nom:'Escàpula i espatlla',qui:'Segons la necessitat i el que ja s\'ha nedat. Amb dolor d\'espatlla no es fa: primer cal valorar-lo.',fix:[],tria:{de:['flexio-escapular','rem-goma','rotacio-externa','t-i-w'],min:2,max:3,def:['flexio-escapular','rem-goma']}},
 {id:'r-cames',b:'for',vis:'grans',nom:'Cames: els patrons bàsics',qui:'Primer ajupir-se i doblegar pel maluc. La resta, quan això surt bé.',fix:['esquat','frontissa'],tria:{de:['puntes-peu','gambada-enrere','aterratge'],min:1,max:2,def:['puntes-peu'],cond:{'gambada-enrere':'Amb l\'esquat controlat.',aterratge:'Només amb l\'esquat i la frontissa ben fets.'}}},
 {id:'r-potencia',b:'for',vis:'assignat',nom:'Sortides i viratges',qui:'Qui ja domina els patrons i l\'aterratge. Frescos, mai després de nedar fort.',fix:['aterratge'],tria:{de:['salt-vertical','salt-horitzontal'],min:1,max:1,def:[]}},
 {id:'r-joc',b:'for',vis:'petits',nom:'Joc de força per a petits',qui:'Prebenjamí i Benjamí, en grup i amb l\'entrenador.',fix:['os','esquat','bird-dog','pont-glutis']},
 {id:'r-suau',b:'est',vis:'tots',nom:'Estiraments suaus',qui:'Opcional. Només els que et facin falta; no recuperen més de pressa.',fix:[],tria:{de:['dorsal-genolls','quadriceps','isquios-cinta','bessons'],min:1,max:4,def:[]}},
 {id:'r-braca',b:'est',vis:'grans',nom:'Mobilitat funcional del maluc',qui:'Qui la necessita, nedi l\'estil que nedi. Ser bracista no vol dir que calgui més amplitud.',fix:['eixugaparabrises','flexor-maluc'],tria:{de:['papallona-assegut'],min:0,max:1,def:[],cond:{'papallona-assegut':'Opcional, si et fa falta.'}}}];
// Fora del catàleg, i per què.
const FORA=[
 ['Elevació de pit boca avall','Retirat per Nereu. No garanteix que treballi només l\'esquena alta i hi ha alternatives més fàcils de controlar. No vol dir que sigui perjudicial.'],
 ['Salt a la caixa baixa','Retirat per Nereu. No cal en un primer catàleg. Pot tornar més endavant com a exercici especialitzat i supervisat.'],
 ['La Y de la sèrie T i W','Nereu demana que no sigui una progressió automàtica. No hi és.'],
 ['Imitar la braçada amb gomes, politges o banc isocinètic','Sembla específic, però la goma frena més al final, just on el braç té menys marge; el cos no rota ni avança, i no hi ha aigua per agafar. Afegeix volum al mateix gest que ja es repeteix milers de vegades. Cap de les fonts en demostra un avantatge sobre la força general. Si algun dia es vol provar, ha de ser prescrit, amb un objectiu mesurable i restant volum d\'aigua.'],
 ['Dislocacions d\'espatlla amb pal o goma','Porten l\'espatlla al límit articular sense que faci falta.'],
 ['Seure sobre els talons o que un company empenyi els peus','Força el turmell i el genoll amb el pes del cos. Se substitueix per mobilitat activa.'],
 ['Estiraments amb un company que empeny','Ningú pot notar el límit d\'un altre. Risc innecessari en menors.'],
 ['Superman i abdominals d\'esquena rodona ràpids','Repeteixen extensió o flexió lumbar, que papallona, braça i viratges ja carreguen.'],
 ['Salts de granota, salts des d\'altura i circuits de salts','Molts impactes amb fatiga i mala tècnica. La potència es treballa fresc i amb pocs salts.'],
 ['Sèries fins a la fallada, repeticions màximes i proves de 1RM','No calen per aprendre ni per progressar a aquestes edats i no hi poden ser com a rutina autònoma.'],
 ['Apnea i hiperventilació','Risc de pèrdua de coneixement. No hi són en cap format, tampoc en sec.']];
// ——— Validació ———
// Per signar: VALIDAT.ex['gat-vaca']={nereu:'AAAA-MM-DD',entrenador:'AAAA-MM-DD'}. «dosi» i «rut» se signen a part.
// temps: rutines provades amb cronòmetre, {'r-maluc':'AAAA-MM-DD'}. Fins llavors la durada surt com a estimació.
const VALIDAT={ex:{},dosi:{},rut:{},temps:{}};
// Vistiplau metodològic de Nereu, condicionat. No és cap signatura i no obre res als nedadors.
const DICTAMEN={data:'2026-12-29',falta:['Que Nereu confirmi el dibuix de la dominada','Provar els exercicis a la pràctica','Cronometrar les rutines','La validació final de l\'entrenador']};
const EX=Object.fromEntries(E.map(e=>[e.id,e])),R=Object.fromEntries(RUT.map(r=>[r.id,r]));
const signat=(k,id)=>{const v=VALIDAT[k][id];return !!(v&&v.nereu&&v.entrenador)};
// 'exercici' o 'exercici:variant' → la fitxa amb els canvis de la variant. base és sempre la fitxa que se signa.
const peca=k=>{const[id,v]=k.split(':'),e=EX[id];if(!e)return null;if(!v)return{...e,clau:k,base:id,dib:id};const x=e.var?.[v];return x?{...e,...x,clau:k,base:id,dib:x.dib||id}:null};
const totes=r=>[...r.fix,...(r.tria?.de||[])];
// Per què no val una tria; '' si val.
const falla=(r,l)=>{const t=r.tria;if(!t)return l.length?'No s\'hi pot triar res':'';if(new Set(l).size!==l.length||l.some(x=>!t.de.includes(x)))return 'Hi ha un exercici que no és de la rutina';
 return l.length<t.min||l.length>t.max?(t.min===t.max?`Tria'n ${t.min}`:`Tria'n de ${t.min} a ${t.max}`):''};
// Avís, no prohibició: no són equivalents ni incompatibles.
const semblants=(r,l)=>(r.tria?.avis||[]).filter(p=>p.every(x=>l.includes(x))).map(p=>`${p.map(x=>EX[x].nom).join(' i ')} s'assemblen. Ajunta'ls només si hi ha un motiu.`).join(' ');
// Imprescindibles: els fixos i els triats que calen per arribar al mínim. La resta de triats són opcionals.
const imprescindible=(r,l,k)=>r.fix.includes(k)||l.length<=(r.tria?.min||0);
// Imprescindibles que ara no es poden fer: si n'hi ha cap, la rutina no comença. pot(k): es pot fer.
const manca=(r,l,pot)=>{const no=l.filter(k=>!pot(k));return[...r.fix.filter(k=>!pot(k)),...(l.length-no.length<(r.tria?.min||0)?no:[])]};
const sequencia=(r,l)=>[...r.fix,...(r.tria?.de||[]).filter(x=>l.includes(x))];
// Minuts estimats [mínim, màxim]: feina, descans entre sèries i canvi d'un exercici a l'altre. ind: hi falta la feina que només dosifica l'entrenador.
const CANVI={for:[45,60],altres:[15,25]},dos=x=>[].concat(x,x).slice(0,Array.isArray(x)?2:undefined);
const durada=(r,seq)=>{const s=[0,0];let ind=false;for(const k of seq){const e=peca(k);if(!e.v){ind=true;continue}const[n,w,d]=e.v.map(dos);for(const i of [0,1])s[i]+=n[i]*w[i]+(n[i]-1)*d[i]}
 const c=CANVI[r.b]||CANVI.altres;return{min:Math.max(1,Math.round((s[0]+(seq.length-1)*c[0])/60)),max:Math.max(1,Math.ceil((s[1]+(seq.length-1)*c[1])/60)),ind}};
const minuts=(r,seq)=>{const{min,max,ind}=durada(r,seq);return `${min===max?min:min+'-'+max} min${ind?' més els salts':''}`};
const descans=e=>{const d=e.b==='for'&&(e.d||e.v&&e.v[2]);if(!d)return'';const l=[].concat(d),m=l[0]>=120;return `Descansa ${l.length<2?'uns ':''}${l.map(x=>m?x/60:x).join('-')} ${m?'min':'s'} entre sèries, o més si no t'has recuperat o la tècnica baixa.`};
return {FONTS,BLOCS,OBJ,REG,MAT,NIV,SUP,IND,VIS,PARA,E,RUT,FORA,VALIDAT,DICTAMEN,EX,R,signat,acces,peca,totes,falla,semblants,imprescindible,manca,sequencia,durada,minuts,descans}})();
if(typeof module!=='undefined')module.exports=EXCAT;
