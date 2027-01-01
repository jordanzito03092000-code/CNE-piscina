// Reglament dels quatre estils, per a l'entrenador. Separa el que és norma del que és consell tècnic i del que és particular d'una competició andorrana.
// Font de les normes: World Aquatics, Competition Regulations, en vigor des del novembre de 2026, segona part. L'article va al costat de cada norma. Si canvien, cal tornar-les a contrastar.
// Un límit del reglament no és mai un objectiu d'entrenament sota l'aigua.
(function(root){
 const WA={t:'World Aquatics, Competition Regulations (novembre de 2026)',u:'https://resources.fina.org/fina/document/2026/11/26/a63658dd-6078-4ef8-ab2a-2da081347f6b/_2026-11-26_World-Aquatics_CR.pdf',vist:'2026-12-31'};
 // [quan, norma, article]
 const ESTILS={
  crol:{t:'Lliure',n:[
   ['Estil','A la prova de lliure es pot nedar qualsevol estil. Nedem crol perquè és el més ràpid, no perquè ho mani la norma.','5.1'],
   ['Sortida i viratges','Alguna part del cos ha de trencar la superfície tota la prova, menys al viratge i, com a molt, 15 metres després de la sortida i de cada viratge. El cap ha d\'haver sortit com a molt tard als 15 metres.','5.3'],
   ['Viratge','Cal tocar la paret amb alguna part del cos a cada llargada. No diu com s\'ha de girar.','5.2'],
   ['Arribada','Es toca amb qualsevol part del cos. Quan el cap ha passat la marca dels 5 metres finals, es pot anar submergit del tot.','5.2 i 5.4']],
   c:['La tombarella, l\'angle dels peus i quants cops de peu es fan són tècnica: cap norma no els demana.','No hi ha una sola coordinació de braços bona.']},
  estils:{t:'Tram de lliure a les proves d\'estils',n:[
   ['Estil','No s\'hi pot nedar esquena, braça ni papallona.','5.1'],
   ['Posició','El cos va de bocaterrosa, menys al viratge. S\'hi ha de tornar abans de cap batuda o braçada.','9.3'],
   ['Sortir de la paret','Es pot sortir d\'esquena, però no es pot batre fins que el cos ha passat la vertical cap a bocaterrosa.','9.3'],
   ['Canvis d\'estil','Cada tram s\'acaba amb la norma d\'arribada del seu estil: la papallona i la braça, amb dues mans; l\'esquena, d\'esquena.','9.4']],
   c:['El viratge d\'esquena a braça té normes a la paret i maneres diferents de fer-lo. Quina va millor es decideix nedador a nedador.']},
  esquena:{t:'Esquena',n:[
   ['Sortida','Dins de l\'aigua, de cara a la paret i amb les dues mans a les agafadores. Amb el suport per als peus, almenys un dit de cada peu toca la paret o la placa. No es doblegen els dits per sobre de la vora.','6.1'],
   ['Estil','Sempre d\'esquena, menys al viratge. El cos pot girar cap al costat sense arribar als 90 graus. La posició del cap no compta.','6.2'],
   ['Sota l\'aigua','Com a molt 15 metres després de la sortida i de cada viratge. El cap ha d\'haver sortit com a molt tard als 15 metres.','6.3'],
   ['Viratge','Es pot passar a bocaterrosa i fer de seguida una sola estirada contínua, d\'un braç o de tots dos alhora, per començar a girar. Cal tocar la paret i deixar-la ja d\'esquena.','6.4'],
   ['Arribada','Es toca d\'esquena. Quan el cap ha passat la marca dels 5 metres finals, es pot anar submergit del tot.','6.5']],
   c:['Lliscar de bocaterrosa abans de girar fa perdre velocitat i, a més, pot ser infracció: l\'estirada i el viratge han de ser seguits.','Comptar braçades des de les banderes ajuda, però canvia amb la velocitat i el cansament. No és cap garantia.']},
  brasa:{t:'Braça',n:[
   ['Sortida i viratges','Una braçada sencera fins a les cames, amb el cos submergit. Abans de la primera puntada es pot fer un sol cop de papallona. No hi ha límit de 15 metres.','7.1'],
   ['Sortir a la superfície','El cap ha de trencar l\'aigua abans que les mans girin cap endins al punt més ample de la segona braçada.','7.1'],
   ['Cicle','Una braçada i una puntada, en aquest ordre. Tots dos braços alhora i totes dues cames alhora. El cap surt a cada cicle.','7.3 i 7.5'],
   ['Braços','Les mans no passen de la línia dels malucs, menys a la primera braçada després de la sortida i de cada viratge.','7.4'],
   ['Cames','Els peus van girats enfora a la part de la puntada que empeny. No hi ha tisores ni cops de papallona, tret del permès sota l\'aigua.','7.6'],
   ['Viratge i arribada','Dues mans separades i alhora. A l\'última braçada no cal fer puntada, i el cap pot anar submergit després d\'aquella estirada si ha sortit durant l\'últim cicle.','7.7']],
   c:['Portar massa enrere les mans dins del límit és un problema d\'eficiència. Passar la línia dels malucs és una infracció.','Cap norma ni cap criteri general no fixa quant s\'han d\'obrir els genolls.']},
  papallona:{t:'Papallona',n:[
   ['Braços','Endavant alhora per sobre de l\'aigua i enrere alhora per sota.','8.3'],
   ['Cames','Pugen i baixen alhora. No cal que els peus estiguin a la mateixa altura, però no poden alternar. La puntada de braça no hi val.','8.4'],
   ['Sota l\'aigua','Com a molt 15 metres després de la sortida i de cada viratge, amb una o més batudes i una sola estirada que porta a la superfície. El cap ha d\'haver sortit com a molt tard als 15 metres.','8.6'],
   ['Viratge i arribada','Dues mans separades i alhora.','8.5'],
   ['Arribada','Quan el cap ha passat la marca dels 5 metres finals, es pot anar submergit del tot.','8.7']],
   c:['Respirar cada cicle o cada dos és una tria de ritme i de tècnica. Nedar sense respirar no és un repte.']}};
 // Particularitats de la Federació Andorrana, llegides als documents de la temporada 2026-27.
 const FAN=[
  {t:'Lliga Base 2026-27 (provisional)',u:'https://fan.ad/wp-content/uploads/2026/10/N_LLIGA-BASE_2627_01102026.pdf',d:['Per als nascuts el 2016 hi ha proves d\'habilitats en lloc de proves normals. Inclouen 15 metres sota l\'aigua des del poiet, 10 metres d\'ondulació d\'esquena sota l\'aigua i trams curts sense respirar.','Recomana no respirar als 5 primers i als 5 últims metres de papallona i de crol.','Dates: 13 de novembre, 5 de febrer, 5 de març i la quarta al maig. El document en dona dues per a la quarta, el 14 i el 15 de maig: cal demanar-ho a la federació.'],
   avis:'Són normes només d\'aquesta competició: ni reglament general ni pauta d\'entrenament del club. Amb nedadors de 10 i 11 anys, el treball sota l\'aigua només es fa curt, descansat, amb l\'entrenador mirant i sense repetir-lo seguit ni aguantar la respiració a posta. Cal decidir com es preparen.'},
  {t:'Lligues catalanes i andorranes 2026-27',u:'https://fan.ad/wp-content/uploads/2026/10/N_LL-CAT_LL-AND-ABS_2026_27_21102026.pdf',d:['No hi hem trobat cap norma tècnica diferent de les de World Aquatics per a cap categoria.'],avis:''}];
 const AVIS='Els límits del reglament no són objectius d\'entrenament sota l\'aigua. En competició mana el que digui el jutge àrbitre i la normativa de cada prova.';
 const R={WA,ESTILS,FAN,AVIS};if(typeof module!=='undefined')module.exports=R;else root.REGLAMENT=R;
})(typeof self!=='undefined'?self:this);
