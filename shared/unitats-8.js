// Metodologia CNE, metodologies 13 (vídeo i tecnologia) i 15 (acadèmia d'entrenadors i famílies). Part que comparteixen les dues apps. Amplia UNITATS: cal carregar-lo després d'unitats-7.js.
// Textos de Claude, pendents de Nereu i de l'entrenador responsable. La 15 no té part de nedadors. Cap nedador no s'ha de gravar per llegir això.
(function(root){
 const U=typeof module!=='undefined'&&module.exports?require('./unitats-7.js'):root.UNITATS;
 Object.assign(U.FONTS,{
  patrons22:{t:'Silva i col., 2022. Coordinar els braços a crol (revisió sistemàtica)',u:'https://pubmed.ncbi.nlm.nih.gov/36223481/',v:'resum',p:'Estudis amb nedadors de nivells i edats diferents',a:'b',d:'Hi ha més d\'una solució bona. La coordinació canvia amb la velocitat, la tasca i la persona.',l:'N\'hem llegit el resum. No dona cap patró ideal per copiar.'},
  angle19:{t:'Puig-Diví i col., 2019. Mesurar angles i distàncies en vídeo amb Kinovea',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6550386/',v:'text',p:'Una figura plana impresa, filmada a 5 metres al laboratori',a:'c',d:'Mesurar de costat donava els millors resultats. Com més esbiaixada la càmera, més error, sobretot a 45 graus.',l:'Cap persona i cap piscina: l\'aigua i un cos que gira hi afegeixen error.'},
  aigua15:{t:'De Jesus i col., 2015. Càmeres sobre i sota l\'aigua',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4484834/',v:'text',p:'Estructura amb punts coneguts en una piscina, sis càmeres',a:'c',d:'Fins i tot amb sis càmeres i calibratge, la posició d\'un punt s\'equivocava de 7 a 16 mil·límetres. El mètode de calibrar hi compta.',l:'Equip de laboratori. Un mòbil sense calibrar pot fallar molt més.'},
  rellot22:{t:'Morais i col., 2022. Sensors portàtils en natació (revisió)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9147718/',v:'text',p:'18 estudis, la majoria amb prototips',a:'c',d:'Alguns sensors van mesurar bé algunes coses. Cada aparell i cada dada s\'havien de comprovar per separat.',l:'És un punt de partida. No certifica cap rellotge que es pugui comprar.'},
  formar25:{t:'Formar entrenadors d\'esport de joves, 2025 (metaanàlisi)',u:'https://doi.org/10.1177/17479541241283442',v:'resum',p:'45 estudis de molts esports',a:'b',d:'Formar els entrenadors va anar bé, de mitjana, per a ells i també, una mica menys, per als esportistes.',l:'N\'hem llegit el resum. L\'efecte canviava molt d\'un programa a l\'altre i no sempre durava.'},
  pares06:{t:'Stroebel, 2006. Com veuen els nedadors els seus pares (tesi)',u:'https://scholar.ufs.ac.za/handle/11660/1708',v:'resum',p:'93 nedadors de competició de 13 a 22 anys, Sud-àfrica',a:'a',d:'Del pare n\'haurien volgut menys implicació i menys pressió, i fins i tot menys elogis. De la mare, en general, n\'estaven satisfets. La majoria gaudia molt de nedar.',l:'Una tesi, un sol país i respostes d\'un moment. N\'hem llegit el resum.'}
 });
 // ——— Quants fotogrames fa un vídeo ——— Entre dues imatges no hi ha res. [imatges per segon]
 const IMATGES=[30,60,240],entre=f=>1000/f;
 const IMG_TXT={1:'Un vídeo són moltes fotos seguides. Si en fa poques, es perd el moment del toc.',2:'Entre una foto i la següent no saps què ha passat. Amb més fotos, el forat és més petit.',3:'És el temps nominal entre dues imatges, no l\'error total. Hi compten també des d\'on graves, l\'aigua i qui marca el moment.'};
 U.NED.push({id:'tecno',t:'Mira\'t en vídeo',s:'Què hi pots veure i què no.',ico:'lupa',vis:'imatges',
  n:{1:{idea:'Un vídeo t\'ajuda a veure coses que nedant no notes.',
    p:['Mira una sola cosa cada vegada.','Busca primer una cosa que surti bé.','A poc a poc es veu millor.'],
    fes:['Mira un moviment en 3D a poc a poc. Explica a algú què fan les cames.'],
    prova:[{q:'Què mires primer en un vídeo teu?',o:[['Una cosa que em surti bé',1,'Sí! Des d\'aquí es millora.'],['Tot el que faig malament',0,'Amb una cosa cada vegada en tens prou.']]},
     {q:'Algú et vol gravar i no vols. Què fas?',o:[['Dic que no i aviso un adult',1,'Molt bé. Tens dret a dir que no.'],['M\'hi poso i callo',0,'Pots dir que no. I explica-ho a un adult.']]}]},
   2:{idea:'El vídeo ensenya què fas. El perquè l\'has de buscar amb l\'entrenador.',
    p:['Digues què creus que es veurà abans de mirar-lo.','Compara dos intents fets igual.','Ningú no grava al vestidor. I els vídeos no es passen sense permís.'],
    mes:['El dibuix en 3D ensenya una idea. No has de semblar igual.','Si la càmera és de biaix, sembla que el braç o el cos estiguin més torts. Grava de costat.','Una xifra d\'un rellotge és una pista. Els rellotges de vegades es descompten d\'un llarg o no entenen l\'estil.'],
    fes:['Abans de mirar un vídeo, acaba la frase: «crec que veuré…». Després, compara.'],
    prova:[{q:'El vídeo mostra que el colze cau. Ja saps per què?',o:[['Sí, em falta força',0,'Pot ser això o moltes altres coses. Parla-ho i prova.'],['No, però ja sé què mirar',1,'Exacte. El vídeo diu què passa, no per què.']]},
     {q:'Un company et demana que pengis un vídeo seu i d\'altres.',o:[['El penjo si surt bé',0,'Hi surten altres persones. Cal permís.'],['No el penjo',1,'Ben fet. Els vídeos dels altres no són teus.']]}]},
   3:{idea:'Cada eina veu una part. Saber on s\'equivoca val tant com saber fer-la servir.',
    p:['Una pregunta, una càmera ben posada i un moment concret.','Angles i temps d\'un mòbil són orientatius.','Si la dada no concorda amb el que notes, mira-la dues vegades.'],
    mes:['Un vídeo de 60 imatges per segon en fa una cada 17 mil·lèsimes, més o menys. Això no vol dir que puguis mesurar amb aquesta precisió.','A sota l\'aigua les coses es veuen desplaçades, i el que s\'acosta a la càmera sembla més gran.','Per comparar dos vídeos, comença els dos al mateix moment, com el senyal o el toc.','Un nedador campió és una referència per entendre, no una plantilla.'],
    fes:['Tria un moviment en 3D i mira\'l des de dos angles. Escriu una cosa que només es veu des d\'un dels dos.'],
    prova:[{q:'Dos vídeos diuen que has girat dues centèsimes més ràpid. Què en penses?',o:[['He millorat',0,'Dues centèsimes poden caber entre dues imatges. Cal repetir-ho.'],['Amb un mòbil no ho puc assegurar',1,'Exacte. És més petit que el que la càmera pot veure.']]},
     {q:'El rellotge diu que avui has fet 8 llargs i en recordes 10.',o:[['Mana el rellotge',0,'S\'equivoquen, sobretot si canvies d\'estil o t\'atures.'],['Ho comprovo abans de creure-m\'ho',1,'Molt bé. Una dada també es comprova.']]}]}}});
 U.FAM.push({id:'tecno',t:'Vídeos, rellotges i xarxes',que:'El vídeo pot ajudar a aprendre si té una pregunta, si és breu i si el nedador hi està d\'acord.',
  saber:['L\'app no puja ni desa cap vídeo dels nedadors.','Un rellotge s\'equivoca de llargs i d\'estil més sovint del que sembla. No cal comprar-ne cap.','Una imatge no explica per què passa una cosa.'],
  feu:['Pregunteu-li si vol que el graveu, i respecteu un no.','Si graveu, que no hi surtin altres nens.','Deixeu que us expliqui ell què hi veu.'],
  no:['Gravar al vestidor o a les dutxes. Mai.','Penjar vídeos d\'altres nens sense el permís de les seves famílies.','Repassar cada cursa fotograma a fotograma a casa.'],
  pregunta:'Vols que ho mirem junts, o avui no?',parla:'Si algú grava sense permís o demana vídeos al vostre fill, parleu de seguida amb el club.',f:['jo05','rellot22']});
 U.FAM.push({id:'formacio',t:'Acompanyar, pas a pas',que:'No cal saber de natació per ajudar. Cal ser-hi, escoltar i deixar que l\'esport sigui seu.',
  saber:['La feina es reparteix: el nedador neda, l\'entrenador entrena i la família acompanya.','En un estudi amb nedadors de 13 a 22 anys, del pare n\'haurien volgut menys pressió i que s\'hi fiqués menys.','Una mala cursa no demana cap explicació el mateix dia.'],
  feu:['Abans: «gaudeix-ne». Al final: «m\'agrada veure\'t nedar».','Si vol parlar, escolteu primer. Si no, música i berenar.','Els dubtes d\'entrenament, a l\'entrenador, i no davant del nedador.'],
  no:['Corregir la tècnica des de la grada o al cotxe.','Comparar-lo amb un germà o amb un company.','Fer dependre un regal o un càstig d\'una marca.'],
  pregunta:'Què ha estat el millor d\'avui?',parla:'Si deixa de voler-hi anar, canvia l\'humor, té un dolor que dura o us explica una cosa que us preocupa, parleu amb l\'entrenador. Si és una urgència, 112.',f:['pares06','mossman22']});
 // ——— Guia per moments ——— Ordena el que ja hi ha: cada moment porta a la fitxa on s'explica. Cap text repetit. [moment, exemple, fitxes]
 const MOMENTS=[
  ['Comença a nedar al club','Ha vingut content i no sap explicar què ha fet. Està bé: pregunteu-li amb qui ha nedat.',['formacio','aprendre','pla']],
  ['Un dia d\'entrenament','Arriba cansat i amb gana. Sopar, parlar una mica i dormir.',['salut','energia','forca']],
  ['Abans de competir','La nit abans està nerviós. «És normal. Ja saps què vols provar?»',['ment','comp']],
  ['Després d\'una cursa','Surt plorant. Una tovallola i una abraçada. El temps, ja el mirareu un altre dia.',['formacio','rend','ment']],
  ['Ha crescut o s\'ha encallat','Fa mesos que no baixa el temps. Pot passar quan el cos canvia.',['energia','pla','rend']],
  ['Alguna cosa no va bé','Diu que li fa mal o que no hi vol anar. Creieu-lo, pregunteu i parleu amb l\'entrenador.',['salut','ment']],
  ['Mòbils, vídeos i rellotges','Us demana que el graveu. Graveu-lo a ell, i no els altres.',['tecno']]];
 Object.assign(U,{IMATGES,entre,IMG_TXT,MOMENTS});
 if(typeof module!=='undefined'&&module.exports)module.exports=U;
})(typeof self!=='undefined'?self:this);
