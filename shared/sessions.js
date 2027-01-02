// Entrenaments per a un dia del pla: estructures, muntatge, ritmes i sortides per carrer, i comprovacions. Càlculs purs, provats a scripts/test-sessions.cjs.
// Una sessió és {n,z,e,why,b:[{n,p,i:[{r,d,z,st,k,t,nota,ref,mrp,mat,rest,cd}]}]}. p=1 vol dir bloc principal. k: nedar, peus, pull, tècnica, suau.
(function(root){
 const NOM={Lliure:'crol',Esquena:'esquena',Braça:'braça',Papallona:'papallona',Estils:'estils'},up5=s=>Math.ceil((s-1e-6)/5)*5,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
 const rel=s=>{s=Math.round(s);return s<60?s+'"':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 const ZN={AEL:'aeròbic lleuger',AEM:'aeròbic mitjà',AEI:'aeròbic intens',VO2:'VO₂màx',RP:'ritme de prova',MRP:'millor ritme mitjà',VEL:'velocitat',TEC:'tècnica',REC:'recuperació',MIX:'treball mixt'},INT=['AEI','VO2','RP','MRP'];
 // Blocs de control on compta la mitjana (MRP): el dia els tracta com a aeròbic intens.
 const MRPS=['aem-mrp','aei-control','vo2-cents','rp-mrp50'];
 const MAT={planxa:'Planxa',pull:'Pull',pales:'Pales',aletes:'Aletes',tub:'Tub frontal',elastic:'Elàstic'};
 // Metres per minut de sessió amb pauses i explicacions (0 prebenjamí ... 5 absolut). Sostre orientatiu del club.
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,RIT=CR.v('sessio.metres_minut'),RF=typeof module!=='undefined'&&module.exports?require('./referencies.js'):root.REFERENCIES,caben=RF.caben,TL=CR.v('zones.tolerancia');
 const metres=s=>sum(s.b,b=>sum(b.i,i=>i.r*i.d));

 // ——— Estructures del bloc principal ———
 // f(c,M) torna les sèries. c: st, nv, ph, ref (distància de la prova). M: metres principals. nv: categoria mínima. mat: material necessari.
 // Sèries curtes i llargues de repeticions: sempre parells, més fàcils de portar a la piscina.
 const n=(M,d,a,b,mul=1)=>{if(mul===1&&d<=100&&M/d>6)mul=2;return cl(Math.round(M/d/mul)*mul,a,b)},I=(r,d,z,st,o={})=>({r,d,z,st,k:'nedar',t:'',nota:'',...o});
 const curt=c=>c.st==='Papallona'||c.nv===2&&c.st==='Braça';
 // Papallona i braça llargues: la meitat en crol, perquè la tècnica no es trenqui.
 const E=[
  {id:'ael-control',z:'AEL',nom:'Control de braçades',f:(c,M)=>[I(n(M,100,4,16),100,'AEL',curt(c)?'Lliure':c.st,{nota:'Compta les braçades: les mateixes a cada 25, amb una de marge',ctl:1})],why:'Al mateix temps, amb menys braçades, avances més a cada una. No diu quanta energia gastes. Serveix de control per comparar setmanes.'},
  {id:'ael-piramide',z:'AEL',nom:'Piràmide aeròbica',f:(c,M)=>pir(c,M,'AEL',[100,200,300,200,100]),why:'Volum aeròbic còmode. Els canvis de distància mantenen l’atenció i la llargada de braçada.'},
  {id:'ael-frigolino',z:'AEL',nom:'Coordinació d’estils',f:(c,M)=>{const r=n(M,150,4,12,2);return[I(r,50,'AEL','Estils',{t:'frigolino',k:'tècnica',nota:'Braços d’un estil i cames d’un altre. Canvia la combinació a cada repetició'}),I(r,100,'AEL',c.st==='Lliure'?'Esquena':'Lliure',{nota:'Nedar complet, amb la sensació de l’exercici anterior'})]},why:'Coordinació sense càrrega: obliga a sentir per separat la braçada i la batuda.'},
  {id:'ael-cames',z:'AEL',nom:'Cames i nedar',f:(c,M)=>{const r=n(M,150,4,12,2);return[I(r,50,'AEL',c.st,{k:'peus',nota:'Batuda contínua des del maluc'}),I(r,100,'AEL',curt(c)?'Lliure':c.st,{nota:'Mantén la mateixa batuda nedant'})]},why:'Les cames sostenen la posició del cos. Es treballen soles i es passen de seguida al nedar.'},
  {id:'ael-pull',z:'AEL',nom:'Propulsió amb pull',mat:'pull',nv:2,f:(c,M)=>{const d=c.nv>2&&M>=1600?300:200;return[I(n(M*.6,d,2,6),d,'AEL','Lliure',{k:'pull',mat:'pull',nota:'Respira cada 3 i cada 5, un 50 de cada. Colze alt en l’agafada'}),I(n(M*.4,100,2,8),100,'AEL',c.st,{nota:'Sense material: busca el mateix suport a l’aigua'})]},why:'Primer se sent la tracció amb pull i després es transfereix al nedar complet, sense material.'},
  {id:'ael-tub',z:'AEL',nom:'Posició i rotació amb tub',mat:'tub',nv:2,f:(c,M)=>[I(n(M*.45,50,6,16),50,'AEL','Lliure',{k:'tècnica',mat:'tub',nota:'Cap quiet i rotació des del maluc'}),I(n(M*.55,100,3,12),100,'AEL','Lliure',{nota:'Sense tub: la mateixa línia del cos quan respires'})],why:'El tub treu la respiració de l’equació i deixa sentir la línia del cos. Després es comprova respirant.'},
  {id:'ael-aletes',z:'AEL',nom:'Batuda amb aletes i transferència',mat:'aletes',nv:2,f:(c,M)=>{const r=n(M,150,4,12,2),s=c.st==='Braça'||c.st==='Estils'?'Papallona':c.st;return[I(r,50,'AEL',s,{k:'peus',mat:'aletes',nota:'Batuda des del maluc, amplitud curta'}),I(r,100,'AEL',s==='Papallona'?'Lliure':s,{nota:'Sense aletes: mateixa línia i mateixa batuda'})]},why:'Les aletes ajuden a sentir la batuda des del maluc. El 100 sense material comprova que es manté.'},
  {id:'aem-negativa',z:'AEM',nom:'Doscents en negativa',nv:2,f:(c,M)=>[I(n(M,200,3,12),200,'AEM',curt(c)?'Lliure':c.st,{nota:'Segona meitat 1 o 2 segons més ràpida que la primera'})],why:'Ensenya a repartir l’esforç i a acabar fort, sense passar d’aeròbic mitjà.'},
  {id:'aem-regressiva',z:'AEM',nom:'Escala regressiva',nv:2,f:(c,M)=>{const L=c.nv>2&&M>=1800?[400,300,200,100]:[200,150,100,50],v=n(M,sum(L,x=>x),1,3);return Array.from({length:v},(_,k)=>L.map((d,j)=>I(1,d,'AEM',k%2&&!curt(c)?c.st:'Lliure',{nota:j?'Una mica més ràpid que l’anterior':'Comença controlat'}))).flat()},why:'La distància baixa i el ritme puja una mica: es guanya velocitat aeròbica sense entrar en intens.'},
  {id:'aem-blocs',z:'AEM',nom:'Blocs amb canvi d’intensitat',nv:2,f:(c,M)=>{const v=c.nv>2?3:2,r=n(M/v-100,100,2,6);return Array.from({length:v},()=>[I(r,100,'AEM',curt(c)?'Lliure':c.st,{nota:'Ritme constant'}),I(4,25,'VEL',c.st,{nota:'15 m ràpids i 10 suaus, ben nedats'})]).flat()},why:'Manté el treball aeròbic i no deixa perdre la velocitat: les fibres ràpides es desperten a cada bloc.'},
  {id:'aem-mrp',z:'AEM',nom:'Millor ritme mitjà en 100',nv:2,f:(c,M)=>[I(n(M,100,6,20,2),100,'AEM',curt(c)?'Lliure':c.st,{mrp:1,ctl:1,nota:'Totes iguals: compta la mitjana, no la més ràpida'})],why:'Bloc de control: la mitjana i la diferència entre la primera i l’última diuen si la base millora.'},
  {id:'aem-progressiva',z:'AEM',nom:'Progressives de quatre en quatre',nv:2,f:(c,M)=>[I(n(M,100,4,16,4),100,'AEM',curt(c)?'Lliure':c.st,{nota:'De la 1a a la 4a, cada una més ràpida. La 4a, gairebé intensa'})],why:'Aprendre a canviar de ritme amb control. La càrrega puja només a una de cada quatre.'},
  {id:'aem-canvis',z:'AEM',nom:'Cent cinquantes amb canvi d’estil',nv:2,f:(c,M)=>[I(n(M,150,4,12),150,'AEM','Estils',{nota:'50 papallona o esquena, 50 esquena o braça, 50 braça o crol. Va canviant'})],why:'Força la transició entre estils, que és on es perd temps als estils, amb una intensitat sostenible.'},
  {id:'aem-propulsio',z:'AEM',nom:'Propulsió i transferència',mat:'pales',nv:3,f:(c,M)=>{const v=n(M,400,2,5);return[I(v,200,'AEM','Lliure',{k:'pull',mat:'pales',nota:'Pull i pales: braçada llarga, sense pressa'}),I(v,200,'AEM','Lliure',{nota:'Sense material, amb el mateix nombre de braçades'})]},why:'La pala augmenta el suport. El 200 sense material comprova que aquesta força passa a la braçada.'},
  {id:'aei-control',z:'AEI',nom:'Cents exigents i estables',nv:2,f:(c,M)=>[I(n(M,100,6,20,2),100,'AEI',curt(c)?'Lliure':c.st,{mrp:1,ctl:1,nota:'Ritme exigent però estable. Si perds més d’un 3 %, para una repetició'})],why:'Puja el ritme que es pot sostenir. Descans curt perquè l’exigència sigui aeròbica i no de velocitat.'},
  {id:'aei-fraccionada',z:'AEI',nom:'Doscents fraccionats',nv:2,f:(c,M)=>{const v=n(M,200,3,9),s=c.st;return[I(v,100,'AEI',curt(c)?'Lliure':s,{nota:'Primera part del 200, controlada',rest:10}),I(v*2,50,'AEI',s,{nota:'Dos 50 seguits per acabar el 200: el segon, el més ràpid'})]},why:'Partir el 200 permet nedar-lo sencer a un ritme més alt que si fos continu.'},
  {id:'aei-piramide',z:'AEI',nom:'Piràmide d’aeròbic intens',nv:3,f:(c,M)=>pir(c,M,'AEI',[100,200,300,200,100]),why:'Obliga a ajustar el ritme a cada distància. La part alta és la que construeix resistència.'},
  {id:'aei-dosu',z:'AEI',nom:'Dues intenses i una suau',nv:2,f:(c,M)=>{const v=n(M,300,2,8);return Array.from({length:Math.min(v,4)},(_,k)=>[I(2*(v>4&&k<v-4?2:1),100,'AEI',curt(c)?'Lliure':c.st,{nota:'Intens i igualat'}),I(1,100,'AEL','Lliure',{nota:'Recupera nedant llarg'})]).flat()},why:'La repetició suau ajuda a netejar l’esforç, i així les intenses es mantenen amb bona tècnica.'},
  {id:'aei-negativa',z:'AEI',nom:'Cent cinquantes en negativa',nv:3,f:(c,M)=>[I(n(M,150,4,14),150,'AEI',curt(c)?'Lliure':c.st,{nota:'Últims 50 més ràpids que els primers'})],why:'Acabar fort quan ja hi ha cansament, que és el que decideix un 200.'},
  {id:'vo2-cents',z:'VO2',nom:'Cents a VO₂',nv:3,f:(c,M)=>[I(n(M,100,5,12),100,'VO2',curt(c)?'Lliure':c.st,{mrp:1,ctl:1,nota:'Esforç alt i igualat. Si es trenca la tècnica, s’acaba el bloc'})],why:'Prou llarg i prou intens per exigir al màxim el cor i els pulmons.'},
  {id:'vo2-cinquantes',z:'VO2',nom:'Blocs de cinquantes',nv:3,f:(c,M)=>{const r=n(M/3,50,4,8);return[0,1,2].flatMap(k=>[I(r,50,'VO2',c.st,{nota:'Ràpid i ben nedat'}),...(k<2?[I(1,100,'REC','Lliure',{k:'suau',nota:'Recupera abans del bloc següent'})]:[])])},why:'Repeticions curtes: s’acumula temps a alta intensitat amb l’estil principal ben fet.'},
  {id:'vo2-regressiva',z:'VO2',nom:'Regressiva 200, 150, 100, 50',nv:3,f:(c,M)=>Array.from({length:n(M,500,1,2)},()=>[200,150,100,50].map(d=>I(1,d,'VO2',curt(c)||d>100?'Lliure':c.st,{nota:d===50?'L’últim, el més ràpid':'Més ràpid que l’anterior'}))).flat(),why:'Comença amb una repetició que puja el consum d’oxigen i el manté alt a mesura que s’escurça.'},
  {id:'vo2-viratges',z:'VO2',nom:'Setanta-cincs amb viratge fort',nv:3,f:(c,M)=>[I(n(M,75,6,16),75,'VO2',c.st==='Estils'?'Lliure':c.st,{nota:c.st==='Braça'?'5 m abans i 10 m després de cada paret, al màxim. Toc amb dues mans i braçada sota l’aigua sencera':'5 m abans i 10 m després de cada paret, al màxim. Batecs curts mentre et facin avançar'})],why:'Treballa el viratge amb cansament, tal com arriba a la cursa.'},
  {id:'rp-mrp50',z:'RP',nom:'Cinquantes a ritme de prova',nv:2,f:(c,M)=>[I(n(M,50,6,20),50,'RP',c.st,{ref:c.ref>400?400:Math.max(100,c.ref),mrp:1,ctl:1,nota:'Ritme de la prova, ni més ràpid ni més lent'})],why:'El cos aprèn el ritme exacte de la cursa. És comparable d’una setmana a l’altra.'},
  {id:'rp-trencat',z:'RP',nom:'La prova trencada',nv:2,f:(c,M)=>{const D=c.ref>=400?400:c.ref>=150?200:100,p=D/4,v=n(M,D,2,D===100?6:4);return Array.from({length:v},()=>[I(4,p,'RP',c.st,{ref:D,rest:10,nota:`${D} trencat: suma els quatre parcials`}),I(1,100,'REC','Lliure',{k:'suau',nota:'Recuperació completa'})]).flat()},why:'Es neda la distància sencera a ritme de cursa gràcies a les pauses de 10 segons.'},
  {id:'rp-contrast',z:'RP',nom:'Contrast de ritmes',nv:3,f:(c,M)=>{const v=n(M,100,3,8),D=c.ref>=400?400:c.ref>=150?200:100;return[I(v,25,'RP',c.st,{ref:50,nota:'Ritme de 50, des del podi o amb empenta forta'}),I(v,75,'RP',c.st,{ref:D,nota:`Ritme de ${D}: nota com de controlat es fa després del ràpid`})]},why:'Alternar dos ritmes ajuda a sentir la diferència i a no sortir massa ràpid.'},
  {id:'rp-final',z:'RP',nom:'La segona meitat de la prova',nv:2,f:(c,M)=>{const D=c.ref>=400?400:c.ref>=150?200:100,a=c.nv<4?50:100;return[I(n(M*.5,a,3,8),a,'AEI','Lliure',{nota:'Preparació: arriba una mica cansat'}),I(n(M*.5,50,4,10),50,'RP',c.st,{ref:D,nota:`Ritme de la segona meitat del ${D}: no escurcis la braçada`})]},why:'S’assaja el tram on cau el ritme, havent-hi arribat ja amb cansament.'},
  {id:'vel-sortides',z:'VEL',nom:'Sortides i primers 15 metres',nv:2,f:(c,M)=>[I(n(M*.6,25,6,12),25,'VEL',c.st==='Estils'?'Papallona':c.st,{nota:'Des del podi: 15 m al màxim i 10 suaus. D’un en un'}),I(n(M*.4,50,2,5),50,'VEL',c.st==='Estils'?'Lliure':c.st,{nota:'Al màxim, amb arribada de cursa'})],why:'Velocitat pura amb descans llarg: només serveix si cada repetició és de qualitat.'},
  {id:'vel-viratges',z:'VEL',nom:'Viratges a velocitat',nv:2,f:(c,M)=>[I(n(M,25,8,16),25,'VEL',c.st==='Estils'?'Lliure':c.st,{nota:'Surt des de mitja piscina: viratge i 10 m al màxim; la resta, suau'})],why:'El viratge es practica a la velocitat amb què es farà a la cursa.'},
  {id:'vel-frequencia',z:'VEL',nom:'Freqüència i llargada',nv:2,f:(c,M)=>[I(n(M*.5,25,4,10,2),25,'VEL',c.st==='Estils'?'Lliure':c.st,{nota:'Alterna: una amb màxima freqüència, una amb les mínimes braçades'}),I(n(M*.5,25,4,10,2),25,'VEL',c.st==='Estils'?'Lliure':c.st,{nota:'Ajunta les dues coses: ràpid sense perdre llargada'})],why:'La velocitat surt de combinar freqüència i llargada de braçada. Primer se separen i després s’ajunten.'},
  {id:'vel-aletes',z:'VEL',nom:'Velocitat de cames i sortida',mat:'aletes',nv:2,f:(c,M)=>[I(n(M*.5,25,4,8),25,'VEL','Papallona',{k:'peus',mat:'aletes',nota:'Batec ràpid fins a 10 m i la resta suau. D’un en un'}),I(n(M*.5,25,4,8),25,'VEL',c.st==='Estils'?'Lliure':c.st,{nota:'Sense aletes: la mateixa velocitat de batec a la sortida'})],why:'Primer se sent un batec ràpid amb més suport i de seguida es busca sense material.'},
  {id:'tec-contrast',z:'TEC',nom:'Contrast tècnic',f:(c,M)=>[I(n(M*.6,50,6,16),50,'TEC',c.st,{k:'tècnica',nota:'25 exercici i 25 nedar notant el canvi'}),I(n(M*.4,50,3,10),50,'AEL',c.st,{nota:'Nedar complet, amb una sola consigna al cap'})],why:'Exercici i nedar seguits perquè el canvi tècnic passi a l’estil i no es quedi en l’exercici.'},
  {id:'tec-transicions',z:'TEC',nom:'Subaquàtic i transicions',f:(c,M)=>[I(n(M*.5,25,6,16),25,'TEC',c.st==='Estils'?'Papallona':c.st,{k:'tècnica',nota:c.st==='Braça'?'Fletxa, la braçada sota l’aigua sencera i sortir nedant sense parar. Respiració lliure entre repeticions':'Fletxa, batecs curts i sortir nedant sense parar. Respiració lliure entre repeticions'}),I(n(M*.5,100,2,8),100,'AEL','Lliure',{nota:'Mateixa sortida de paret a cada viratge'})],why:'Cada paret és velocitat de franc. S’aprèn curt i es manté en repeticions més llargues.'},
  {id:'tec-braces',z:'TEC',nom:'Menys braçades, mateix temps',f:(c,M)=>[I(n(M,50,8,20,4),50,'TEC',c.st,{k:'tècnica',nota:'De quatre en quatre, treu una braçada sense nedar més lent. L’última, normal'})],why:'Suma temps i braçades: si el total baixa, ha canviat la relació entre temps i braçades. No diu quanta energia gasta.'},
  {id:'rec-suau',z:'REC',nom:'Recuperació activa',f:(c,M)=>[I(n(M*.5,200,1,5),200,'REC','Lliure',{k:'suau',nota:'Nedar llarg i relaxat, 50 crol i 50 esquena'}),I(n(M*.5,50,4,16),50,'TEC',c.st,{k:'tècnica',nota:'Exercici a triar, sense pressa'})],why:'Dia per assimilar la feina: moure’s sense afegir cansament.'},
  {id:'rec-jocs',z:'REC',nom:'Suau amb habilitats',f:(c,M)=>[I(n(M*.5,100,2,8),100,'REC','Estils',{k:'suau',nota:'25 de cada estil'}),I(n(M*.5,25,6,16),25,'TEC','Estils',{k:'tècnica',nota:'Lliscaments, sculling i girs, per parelles'})],why:'Baixa la càrrega i manté la sensibilitat a l’aigua.'},
  {id:'mix-aemvel',z:'MIX',nom:'Aeròbic i velocitat',nv:2,f:(c,M)=>[I(n(M*.75,200,2,8),200,'AEM','Lliure',{nota:'Últims 25 forts'}),I(n(M*.25,25,6,12),25,'VEL',c.st,{nota:'15 m al màxim i 10 suaus'})],why:'Combina base i velocitat curta en dos blocs separats, perquè cap dels dos perdi qualitat.'},
  {id:'mix-estils',z:'MIX',nom:'Circuit de quatre blocs',nv:2,f:(c,M)=>[I(n(M*.3,100,2,6),100,'AEM','Lliure',{nota:'Ritme constant'}),I(n(M*.2,50,2,8),50,'AEL',c.st,{k:'peus',nota:'Cames fortes'}),I(n(M*.3,100,2,6),100,'AEM','Estils',{nota:'Viratges correctes'}),I(n(M*.2,50,2,6),50,'AEI',c.st,{nota:'Acabar fort'})],why:'Quatre estímuls diferents en una sessió: útil quan el grup és divers.'}
 ];
 // Prebenjamí i benjamí: tècnica, varietat i velocitat curta. Serveixen per a qualsevol tipus de dia.
 const PET=[
  {id:'pet-escala',nom:'Escala 25, 50, 75',f:(c,M)=>Array.from({length:n(M,150,2,6)},()=>[25,50,75].map(d=>I(1,d,'AEL',c.st==='Papallona'&&d>25?'Lliure':c.st,{nota:d===75?'Tan ben nedat com el 25':''}))).flat(),why:'La distància creix a poc a poc i l’objectiu és el mateix: arribar al final nedant bé.'},
  {id:'pet-contrast',nom:'Exercici i nedar',f:(c,M)=>[I(n(M*.6,25,8,20),25,'TEC',c.st,{k:'tècnica',nota:'Un exercici, un nedant. Una sola consigna'}),I(n(M*.4,50,2,8),50,'AEL',c.st==='Papallona'?'Lliure':c.st,{nota:'Nedar complet pensant en la consigna'})],why:'Aprenen més si l’exercici i el nedar van seguits i la consigna és única.'},
  {id:'pet-estacions',nom:'Estacions d’habilitats',f:(c,M)=>[I(n(M*.3,25,4,10),25,'TEC','Papallona',{k:'tècnica',nota:'Fletxa i batecs curts, màxim 5 m. D’un en un'}),I(n(M*.3,25,4,10),25,'AEL',c.st,{k:'peus',nota:'Peus relaxats i maluc alt'}),I(n(M*.4,25,4,12),25,'AEL',c.st,{nota:'Nedar complet amb viratge'})],why:'Tres tasques curtes mantenen l’atenció i toquen posició, cames i paret.'},
  {id:'pet-velocitat',nom:'Velocitat i relleus',f:(c,M)=>[I(cl(Math.round(M*.3/25),4,8),25,'VEL',c.st,{nota:'Ràpid i ben nedat, amb descans llarg'}),I(4,25,'VEL',c.st,{nota:'Per equips: presa de relleu correcta'}),I(n(M*.4,50,2,8),50,'AEL','Esquena',{nota:'Suau entre jocs'})],why:'A aquesta edat la velocitat s’entrena curta i jugant, mai fins a l’esgotament.'},
  {id:'pet-estils',nom:'Els quatre estils',f:(c,M)=>[I(n(M*.6,100,2,6),100,'AEL','Estils',{nota:'25 de cada, amb pausa curta si cal'}),I(n(M*.4,25,4,12),25,'TEC',c.st,{k:'tècnica',nota:'L’estil que avui costa més'})],why:'Construir els quatre estils ara evita especialitzar-se massa d’hora.'}
 ];
 function pir(c,M,z,L){const t=sum(L,x=>x),v=n(M,t,1,3),k=M<t*.75?2:1;return Array.from({length:v},()=>L.map(d=>I(1,d/k,z,curt(c)||d/k>200?'Lliure':c.st,{nota:d===300?'La part alta: no perdis llargada':''}))).flat()}
 // Material que Jordan ha dit que té cada grup (2 = per a tothom, 1 = només alguns).
 const matGrup=nom=>/compet/i.test(nom)?{aletes:2,pull:2,pales:2,planxa:2,tub:2}:/tecnif/i.test(nom)?{planxa:2,pull:2,aletes:1}:{};
 const TROS={AEL:.45,AEM:.5,AEI:.42,MRP:.42,VO2:.24,RP:.18,VEL:.12,TEC:.4,REC:.45,MIX:.45};

 // ——— Muntatge ———
 const esc3=[(c,g)=>[I(1,g?c.nv>2?400:300:200,'',"Lliure",{k:'suau',t:'i esquena'}),I(4,50,'','Lliure',{t:'progressius',nota:'Cada 50, una mica més ràpid'})],
  (c,g)=>[I(1,200,'','Lliure',{k:'suau'}),I(g?4:2,50,'','Estils',{k:'suau',t:'un de cada'}),I(4,25,'','Lliure',{t:'amb viratge',nota:'Fletxa a cada sortida de paret'})],
  (c,g)=>[I(g?3:2,100,'','Lliure',{k:'suau',nota:'50 crol i 50 esquena'}),I(4,50,'',c.st,{k:'peus',t:'i nedar',nota:'25 peus i 25 nedar'})]];
 const CON={Lliure:['Colze alt i girar el cap sense aixecar-lo','Punt mort: una mà espera l’altra al davant','Puny tancat i mà oberta, un 25 de cada'],Esquena:['Maluc alt i rotació d’espatlles','Un sol braç, l’altre al costat','Doble braçada amb pausa a dalt'],Braça:['Dues cames per cada braçada','Lliscar comptant fins a dos','Braços de braça amb batec de papallona'],Papallona:['Un braç, un braç i complet','Batecs de costat, amb un braç estirat','Tres batecs i una braçada'],Estils:['L’estil que més costa','Canvis d’estil a la paret sense pausa','Braços d’un estil i cames d’un altre']};
 const potencia=t=>/pot[eè]ncia|salts|pliom|for[cç]a/i.test(t||'');
 function munta(c,e,v=0){const pet=c.nv<2,M=Math.max(600,Math.round(Math.min(c.m,caben(c))/50)*50),g=M>=2600,B=[];
  // Dia de força o potència: menys metres intensos i una activació per passar la força a l'aigua.
  const pot=potencia(c.dry),share=(pet?.42:TROS[e.z]||.45)*(pot&&INT.includes(e.z)?.85:1),sost=RF.sostre(c,e.z)||1e9,P=Math.min(M*share,sost);
  const cs=CON[c.st]||CON.Lliure;
  B.push({n:'Escalfament',i:pet?[I(1,c.nv&&M>=1200?200:100,'','Lliure',{k:'suau',t:'i esquena'}),I(4,25,'',v%2?'Esquena':'Lliure',{k:'peus',nota:'Peus relaxats'})]:esc3[v%3](c,g)});
  const te=[I(cl(Math.round(M*.1/(pet||curt(c)?25:50)),4,8),pet||curt(c)?25:50,'TEC',c.st,{k:'tècnica',nota:cs[v%3]})];
  if(pot&&!pet)te.push(I(4,25,'VEL','Lliure',{nota:'Transferència: 10 m explosius notant la força, i suau'}));
  if(!/^(tec|pet-contrast|pet-estacions)/.test(e.id))B.push({n:pot&&!pet?'Tècnica i transferència':'Tècnica',i:te});
  B.push({n:'Principal: '+e.nom,p:1,i:e.f({...c},P)});
  const usa=()=>sum(B,b=>sum(b.i,i=>i.r*i.d)),calma=pet?50:M>=2000&&c.nv>2?200:100;let falta=M-usa()-calma;
  if(falta>=150){const it=[],T=k=>c.mat?.has(k);
   if(pet){const u=cl(Math.floor(falta*.4/25),2,12);it.push(I(u,25,'',v%2?'Braça':'Lliure',{k:'peus',nota:'Un estil cada vegada'}));falta-=u*25;const w=Math.floor(falta/50);if(w)it.push(I(Math.min(w,10),50,'AEL',v%2?'Lliure':'Esquena',{nota:'Tranquil i ben nedat'}));falta-=Math.min(w,10)*50}
   else{const l=[()=>{const r=cl(Math.floor(falta*.35/50),4,8);it.push(I(r,50,'',c.st==='Lliure'?'Esquena':c.st,{k:'peus',...(T('planxa')?{mat:'planxa'}:{}),nota:'Els últims 15 m, forts'}));falta-=r*50},()=>{const r=cl(Math.floor(falta*.4/100),2,6);if(T('pull'))it.push(I(r,100,'AEL','Lliure',{k:'pull',mat:'pull',nota:'Respira cada 3'}));else it.push(I(r,100,'AEL','Lliure',{nota:'Respira cada 3 i cada 5, un 50 de cada'}));falta-=r*100},()=>{const r=cl(Math.floor(falta*.4/100),2,6);it.push(I(r,100,'AEL','Estils',{nota:'Viratges correctes entre estils'}));falta-=r*100}];
    if(falta>=300)l[v%3]();const d=falta>=1200?200:falta>=100?100:50,r=Math.floor(falta/d);if(r>0){it.push(I(r,d,'AEL',c.st==='Lliure'&&v%2?'Esquena':'Lliure',{nota:v%2?'Rotació i maluc alt':'Llarg i relaxat'}));falta-=r*d}}
   if(it.length)B.push({n:'Complement',i:it})}
  B.push({n:'Calma',i:[I(1,calma+Math.max(0,Math.floor(Math.max(0,falta)/50)*50),'','Lliure',{k:'suau',t:'i esquena'})]});
  if(c.alguns)for(const i of B.flatMap(b=>b.i))if(c.alguns.has(i.mat))i.nota='Per torns, no n’hi ha per a tothom. '+i.nota;
  return{n:e.nom,z:pet?c.z:c.z==='MRP'&&MRPS.includes(e.id)?'MRP':e.z,e:e.id,why:e.why+(pot&&!pet?' Hi ha treball de força avui: menys metres intensos i una activació curta per transferir-lo.':''),b:B}}

 // ——— Ritmes, recuperació i sortides ———
 const LIM=CR.v('sessio.recuperacio'),V=typeof module!=='undefined'&&module.exports?require('./velocitat.js'):root.VELOCITAT,CD=typeof module!=='undefined'&&module.exports?require('./condicions.js'):root.CONDICIONS;
 function descans(i,t){if(i.rest)return i.rest;if(i.z==='VEL'){const q=V.interval({...i,fat:0},t);return Math.max(45,q[0])}if(i.k==='peus'||i.k==='tècnica'||i.z==='TEC')return i.d<=25?20:15;
  switch(i.z){case'AEL':return cl(t*.12,10,30);case'AEM':return cl(t*.15,10,40);case'AEI':return cl(t*.18,10,45);case'VO2':return cl(t*.6,25,120);case'RP':return i.ref<=50?Math.max(45,t*3.5):i.ref<=100?Math.max(30,t*1.2):i.ref<=200?Math.max(15,t*.5):Math.max(10,t*.25)}
  return i.r>1?15:0}
 // Temps orientatiu per 100 m aeròbic lleuger segons categoria. Només serveix per calcular la durada quan no hi ha cap marca.
 const BASE=[165,140,118,102,94,90],FK={peus:1.5,'tècnica':1.3,pull:1.02,suau:1.08,nedar:1},FS={Lliure:1,Esquena:1.1,Braça:1.28,Papallona:1.15,Estils:1.14},FZ={VEL:.72,RP:.76,VO2:.8,AEI:.9,AEM:.93};
 const aprox=(i,base)=>base*i.d/100*FK[i.k||'nedar']*FS[i.st||'Lliure']*(i.k==='nedar'||!i.k?FZ[i.z]||1:1);
 const tol=(i,t)=>Math.max(.3,t*(TL[i.z]??TL.altres));
 // Material d'una sèrie: el que s'ha registrat i, si no, el que diu el text.
 const mats=i=>Array.isArray(i.cnd?.mat)?i.cnd.mat:i.mat?[i.mat]:[];
 const ambRitme=i=>!!i.rit||!!i.z&&!['TEC','REC','VEL'].includes(i.z)&&(!i.k||i.k==='nedar')&&!mats(i).length;
 // Reparteix nedadors ordenats per ritme en k carrers fent que cada carrer sigui tan homogeni com es pugui.
 function reparteix(L,k){const N=L.length;k=Math.min(k,N);if(!k)return[];const c=(a,b)=>(L[b].t-L[a].t)**2+((b-a+1)-N/k)**2*.15*(L[N-1].t-L[0].t+.5)/N,D=[],Q=[];
  for(let q=0;q<k;q++){D[q]=[];Q[q]=[];for(let b=0;b<N;b++){if(!q){D[q][b]=c(0,b);Q[q][b]=0;continue}D[q][b]=Infinity;for(let a=q;a<=b;a++){const v=D[q-1][a-1]+c(a,b);if(v<D[q][b]){D[q][b]=v;Q[q][b]=a}}}}
  const o=[];let b=N-1;for(let q=k-1;q>=0;q--){const a=Q[q][b];o.unshift(L.slice(a,b+1));b=a-1}return o}
 // sws: [{k,n}]. ritme(s,i) → {t,mmp,dm,est,font} o null. base(s) → segons per 100 aeròbic lleuger (o null).
 function graella(s,sws,o){const {ritme,base,nv}=o,bs=sws.map(x=>base(x)).filter(Boolean),B0=bs.length?Math.max(...bs):BASE[nv],pr=s.b.filter(b=>b.p).flatMap(b=>b.i),clau=[...pr].filter(ambRitme).sort((a,b)=>b.r*b.d-a.r*a.d)[0];
  // Qui no té marca a l'estil del dia va al carrer que li toca pel seu crol, però no se li posa cap ritme.
  const L=[],sense=[];for(const x of sws){const t=(clau&&ritme(x,clau)?.t)||(base(x)&&(clau?aprox(clau,base(x)):base(x)));t?L.push({x,t}):sense.push(x)}
  L.sort((a,b)=>a.t-b.t);let C;if(o.carrers)C=reparteix(L,o.carrers);else for(let k=Math.max(1,Math.ceil(L.length/6));;k++){C=reparteix(L,k);if(k>=Math.min(o.maxim||5,L.length)||C.every(g=>g.at(-1).t/g[0].t<=CR.v('sessio.carrils')))break}
  const it=new Map();for(const b of s.b)for(const i of b.i){const ls=b.p?C:[],fila=ls.map((g,ci)=>{const q=g.map(({x})=>({x,...(ambRitme(i)?ritme(x,i):null)})),ts=q.map(y=>y.t||aprox(i,base(y.x)||B0)),t=Math.max(...ts),d=descans(i,t),cd=Math.max(5,(i.cdL?.slice().sort((a,b)=>a-b).find(q=>q-t>=Math.max(5,d*.6))||up5(t+d))+(i.dcd||0));return{q:q.map((y,k)=>({...y,te:ts[k],rec:cd-ts[k],tol:y.t?tol(i,y.t):0})),cd,t}});
   // Tots els carrers acaben alhora: els més lents fan menys repeticions.
   if(fila.length>1&&i.r>=4){const caixa=i.r*fila[0].cd;for(const f of fila)f.r=Math.max(2,Math.min(i.r,Math.round(caixa/f.cd)))}else for(const f of fila)f.r=i.r;
   const t0=aprox(i,B0),cd=fila.length?fila[0].cd:Math.max(5,(i.cdL?.slice().sort((a,b)=>a-b).find(q=>q-t0>=5)||up5(t0+descans(i,t0)))+(i.dcd||0)),dur=fila.length?Math.max(...fila.map(f=>f.r*f.cd)):i.r*cd;it.set(i,{fila,cd,dur,t0:fila.length?fila[0].t:t0})}
  const dur=sum([...it.values()],x=>x.dur)+s.b.length*30+pr.length*15+60;return{it,dur,C:C.map(g=>g.map(y=>y.x)),sense,estimada:!bs.length}}

 // ——— Comprovacions ———
 function comprova(s,c,G){const o=[],put=(ok,n,t)=>o.push({ok,n,t}),m=metres(s),its=s.b.flatMap(b=>b.i),pet=c.nv<2,z=k=>sum(its.filter(i=>i.z===k&&(!i.k||i.k==='nedar')),i=>i.r*i.d);
  const max=Math.round(caben(c)/50)*50,obj=Math.min(c.m,max);put(Math.abs(m-obj)<=Math.max(150,obj*.1),'Volum',`${m.toLocaleString('ca')} m, amb un objectiu de ${obj.toLocaleString('ca')}${c.m>max?` (és el que hi cap en ${c.min} minuts)`:''}`);
  const mi=Math.round(G.dur/60);put(G.dur<=c.min*60,'Durada',`${mi} de ${c.min} minuts${c.min-mi>=10?`: en queden ${c.min-mi} de marge`:''}${G.estimada?', estimada sense marques':''}`);
  const curtes=[],llargues=[],inv=[];for(const[i,g]of G.it){if(i.r<2)continue;const L=LIM[i.z];for(const f of g.fila.length?g.fila:[{cd:g.cd,t:g.t0,q:[]}]){const ra=(f.cd-f.t)/f.t;if(f.cd-f.t<4.9){const q=f.q.filter(x=>x.rec<4.9);inv.push(q.length?`${q.map(x=>x.x.n).join(', ')} a ${i.r}×${i.d}`:`${i.r}×${i.d}`)}else if(L&&(!i.k||i.k==='nedar')&&!(i.rest)&&ra<L[0]&&f.cd-f.t<9.9)curtes.push(`${i.r}×${i.d} ${i.z}`);else if(L&&(!i.k||i.k==='nedar')&&ra>L[1]&&f.cd-f.t>25)llargues.push(`${i.r}×${i.d} ${i.z}`)}
    if(i.z==='VEL'&&V.tipus(i)==='pura'){const F=g.fila.length?g.fila:[{cd:g.cd,t:g.t0}],q=`${i.r}×${i.d} velocitat`;if(F.some(f=>f.cd-f.t<V.interval(i,f.t)[0]-.01))curtes.push(q);else if(F.some(f=>f.cd-f.t>V.interval(i,f.t)[1]+5))llargues.push(q)}}
  const rv=its.filter(i=>i.z==='VEL'&&V.tipus(i)==='revisar');if(rv.length)put(false,'Objectiu',`${rv[0].r}×${rv[0].d} al màxim passa de 50 m: digues si és velocitat pura o sota fatiga, o canvia’n la zona`);
  const u=l=>[...new Set(l)].slice(0,2).join(' i ');put(!inv.length,'Sortides',inv.length?`No hi ha temps per descansar: ${u(inv)}`:'Tothom arriba amb temps de sortir');
  put(!curtes.length&&!llargues.length,'Recuperació',curtes.length?`Més curta que el marge orientatiu: ${u(curtes)}`:llargues.length?`Més llarga que el marge orientatiu: ${u(llargues)}`:'Dins dels marges orientatius');
  const ref=RF.mira(c,Object.fromEntries(RF.Z.map(k=>[k,z(k)])));put(ref.ok,'Referència',ref.t);
  const cat=[];if(!(c.rf?.tec>2)&&c.nv<4&&its.some(i=>i.st==='Papallona'&&i.d>(pet?25:50)&&i.k!=='peus'&&i.z!=='RP'))cat.push('papallona en repeticions llargues: mira que no es perdi la tècnica');put(!cat.length,'Tècnica',cat.join('; ')||'Distàncies que permeten mantenir la tècnica');
  const w=[];if(INT.includes(s.z)){if(INT.includes(c.ahir?.z))w.push(`ahir ja era intens (${c.ahir.z})`);if(INT.includes(c.dema?.z))w.push(`demà també és intens (${c.dema.z})`);if(c.intensos>3)w.push(`${c.intensos} dies intensos aquesta setmana`);if(potencia(c.dry)&&s.z==='VO2')w.push('coincideix amb força o potència')}if(c.comp?.dies<=2&&['VO2','AEI'].includes(s.z))w.push('la competició és massa a prop');put(!w.length,'Setmana',w.length?w.join('; '):'Encaixa amb els dies del voltant');
  const re=(c.fetes||[]).find(x=>x.e===s.e);const di=new Set(its.map(i=>i.k+i.st+i.z)).size;put(!re&&di>=3,'Varietat',re?`Mateixa estructura que ${re.dia}`:di<3?'Poques tasques diferents':'Estructura nova aquesta setmana');
  const sg=[],fa=[...new Set(its.flatMap(mats).filter(k=>k&&!c.mat?.has(k)))];if(fa.length)sg.push('falta material: '+fa.map(k=>MAT[k]||k).join(', ').toLowerCase());if(c.nv<3&&!c.rf?.pales&&its.some(i=>mats(i).includes('pales')))sg.push('pales: confirma a les referències del grup que ja hi poden treballar');if(its.some(i=>/apnea|sense respirar/i.test(i.t+i.nota)&&i.d>25))sg.push('treball sense respirar massa llarg');if(its.some(i=>/subaqu/i.test(i.t)&&i.d>25))sg.push('subaquàtic massa llarg');put(!sg.length,'Seguretat',sg.length?sg.join('; '):'Material i exercicis adequats');
  return o}

 // Ajusta a l'horari: retalla primer el complement i després el principal.
 function ajusta(s,c,gr){let G=gr(s),k=0;while(G.dur>c.min*60&&k++<60){const co=s.b.find(b=>b.n==='Complement'),l=(co?.i.length?co.i:s.b.filter(b=>b.p).flatMap(b=>b.i).filter(i=>i.r>2)).slice().sort((a,b)=>b.r*b.d-a.r*a.d)[0];if(!l)break;if(l.r>1)l.r--;else co.i=co.i.filter(i=>i!==l);if(co&&!co.i.length)s.b=s.b.filter(b=>b!==co);G=gr(s)}return G}
 // ——— Fitxa de cada entrenament ———
 // Es calcula sempre del text: així la biblioteca no s'ha d'omplir a mà ni pot quedar desactualitzada.
 const OBJ={AEL:'Base aeròbica còmoda: metres ben nedats sense acumular cansament.',AEM:'Fa créixer la base sostenint un ritme mitjà i igualat.',AEI:'Puja el ritme que es pot mantenir, amb descans curt.',VO2:'Exigeix el cor i els pulmons gairebé al màxim, amb prou descans per nedar bé.',RP:'El cos aprèn el ritme exacte de la cursa.',MRP:'Bloc de control: la mitjana de les repeticions diu com avança el nedador.',VEL:'Velocitat pura: poques repeticions, molt descans i tècnica neta.',TEC:'Consolida la tècnica sense càrrega.',REC:'Assimilar la feina sense afegir cansament.',MIX:'Combina dos estímuls en blocs separats.'};
 const INTEN={REC:'Molt suau',AEL:'Lleugera',TEC:'Lleugera',AEM:'Mitjana',MIX:'Mitjana',AEI:'Alta',MRP:'Alta',VO2:'Molt alta',RP:'Ritme de prova',VEL:'Màxima i curta'};
 const HAB=[['Viratges',/viratge|banderes|transici|sortida de paret/i],['Sortides',/podi|sortida (i|de cursa)|sortides/i],['Subaquàtic',/subaqu|ondula|batecs|batud[ae]s? d'esquena|lliscament|fletxa/i],['Arribades',/arribada|tocar/i],['Braçada',/braçad|colze|agafada|punt mort|llarg/i],['Respiració',/respir|girar el cap/i],['Posició del cos',/posició|maluc|cos llarg|tronc/i],['Control del ritme',/rellotge|igual|parcial|mateix temps|ritme|negativa/i],['Coordinació',/coordina|frigolino|un braç|mixt/i]];
 function classifica(s){const its=s.b.flatMap(b=>b.i),m=metres(s),z={},st={},pr=s.b.filter(b=>b.p).flatMap(b=>b.i).filter(i=>i.k!=='suau'),add=(o,k,v)=>o[k]=(o[k]||0)+v;
  for(const i of its){const v=i.r*i.d;add(z,i.z&&i.k!=='suau'?i.z:i.k==='peus'?'Cames':'Suau',v);add(st,i.st,v)}
  const mrp=pr.some(i=>i.mrp),PE={VEL:4,RP:3,VO2:3,AEI:1.5,TEC:1.5,Cames:1,AEM:1,AEL:.5},sec=Object.entries(z).filter(([k,v])=>k!==s.z&&PE[k]&&v>=(k==='VEL'?75:150)).sort((a,b)=>b[1]*PE[b[0]]-a[1]*PE[a[0]])[0]?.[0]||'';
  const ps={};for(const i of pr)add(ps,i.st,i.r*i.d);const est=Object.entries(ps).sort((a,b)=>b[1]-a[1])[0]?.[0]||'Lliure',tx=its.map(i=>i.t+' '+i.nota).join(' | ');
  return{z:mrp&&s.z!=='RP'?'MRP':s.z,tipus:s.z,mrp:mrp?1:0,sec,int:INTEN[s.z]||'',m,pm:sum(pr,i=>i.r*i.d),zones:z,estils:st,est,refs:[...new Set(pr.map(i=>i.ref).filter(Boolean))],mat:[...new Set(its.flatMap(mats))],hab:HAB.filter(([,re])=>re.test(tx)).map(x=>x[0]).concat(z.Cames?['Cames']:[]),sig:[...new Set(pr.map(i=>i.d+i.st))].sort().join()}}
 // Dies de qualitat o de recuperació: fer menys metres que els del pla és normal, i l'avís de volum ho explica.
 const MENYS={RP:.6,VEL:.6,VO2:.7,TEC:.7,REC:.35};
 // ——— Fins a quin punt encaixa amb el dia ———
 // o: {font:'own'|'club'|'base'|'nou'|'', val, cats, dry}. Torna {q,r}: puntuació i motius, o null si no és adequada.
 function valora(s,f,c,o={}){let q=0;const r=[],D=c.ref>=400?400:c.ref>=150?200:100,obj=Math.min(c.m,Math.round(caben(c)/50)*50),pot=potencia(c.dry);
  if(s.z==='RP'&&(f.est!==c.st||f.refs.some(x=>x!==D)||!f.refs.length))return null;
  if(o.dry&&!pot)return null;
  if(o.dry)q+=2,r.push('Pensat per a dies amb força');else if(pot&&['VO2','VEL'].includes(s.z))q-=1;
  if(c.st!=='Lliure'&&f.est===c.st)q+=2,r.push(`Bloc principal ${/^e/.test(NOM[c.st])?'d’':'de '}${NOM[c.st]}, l’estil de la prova`);else if(f.est===c.st)q+=1;else if(f.est==='Estils')q+=.3;else if(f.est!=='Lliure')q-=1;
  if(f.refs.includes(D))q+=2,r.push(`Ritme de ${D}, com la prova`);
  if(o.cats?.length)q+=1;
  if(c.ahir?.st&&c.ahir.st!==f.est)q+=.6,r.push(`Ahir va ser sobretot ${NOM[c.ahir.st]}: avui canvia`);else if(c.ahir?.sig&&c.ahir.sig===f.sig)q-=2;
  if(c.comp&&c.comp.dies<=10){q-=f.pm/Math.max(1,obj)*4;if(f.pm<=obj*.35)r.push(`Bloc principal curt: competició d’aquí a ${c.comp.dies} dies`)}
  else if(c.ph===0&&f.hab.length>=3)q+=.5,r.push('Lluny de la prova: hi ha espai per a la tècnica');
  if(c.z==='MRP'&&f.mrp)r.push('Deixa una mitjana per comparar');
  if(f.sec&&!['AEL','Cames','TEC'].includes(f.sec))r.push(`També toca ${ZN[f.sec]}`);
  if(f.mat.some(k=>c.alguns?.has(k)))q-=.4;else if(f.mat.length)q+=.2;
  const ra=(c.recents||{})[s.e];if(ra!=null)q-=ra<8?6:3;else if(o.font&&Object.keys(c.recents||{}).length>3)r.push('No s’ha fet les últimes 3 setmanes');
  q+=o.font==='club'||o.font==='own'?1:o.font==='nou'?(o.val?.t?.5:-.3):0;
  return{q,r:r.slice(0,3)}}
 // Entre 3 i 5 propostes diferents. gr(s) calcula la graella. extra: sessions de la biblioteca ja convertides, amb s.o (origen).
 // Primer la biblioteca, si encaixa; Nereu només omple el que falta.
 function proposa(c,gr,{llavor=0,quantes=4,extra=[]}={}){const pet=c.nv<2,fetes=new Set((c.fetes||[]).map(x=>x.e)),es=c.z==='MRP'?e=>MRPS.includes(e.id):e=>e.z===c.z;
  const cand=[];for(const x of extra){if(fetes.has(x.e))continue;const s=copia(x),o=s.o||{};delete s.o;const pm=()=>JSON.stringify(s.b.filter(b=>b.p)),abans=pm(),G=ajusta(s,c,gr);if(pm()!==abans)continue;const v=comprova(s,c,G);const f=classifica(s),obj=Math.min(c.m,caben(c)),curta=MENYS[s.z]&&f.m<obj&&f.m>=obj*MENYS[s.z];if(v.some(q=>!q.ok&&(q.n==='Volum'?!curta:['Durada','Sortides','Referència','Tècnica','Seguretat'].includes(q.n))))continue;const w=valora(s,f,c,o);if(w&&!v.find(q=>q.n==='Volum').ok)w.q-=.5;if(w&&w.q>-1.5)cand.push({s,G,v,f,q:w.q,r:w.r,o})}
  // Es trien d'una en una, i baixa la que s'assembla massa a una ja triada.
  const bib=[];while(cand.length){const q=x=>x.q-sum(bib.slice(-(quantes-1)),y=>y.f.sig===x.f.sig?3:y.f.est===x.f.est?.4:0);cand.sort((a,b)=>q(b)-q(a));bib.push(cand.shift())}
  const out=bib.slice(llavor*quantes,(llavor+1)*quantes);if(out.length>=quantes)return out;
  let P=(pet?PET:E.filter(e=>es(e)&&(e.nv||0)<=c.nv&&(!e.mat||c.mat?.has(e.mat))));
  // Si l'edat no admet aquesta intensitat (p. ex. VO₂ a aleví), es fa servir la més propera que sí.
  const propis=new Set(P);if(!pet&&P.length<=quantes){const alt={VO2:['AEI','VEL'],RP:['VEL'],MRP:['AEI','AEM'],MIX:['AEM'],VEL:['RP'],REC:['TEC','AEL'],TEC:['AEL']}[c.z]||['AEM'];for(const z of alt)if(P.length<=quantes+1)P=P.concat(E.filter(e=>e.z===z&&!P.includes(e)&&(e.nv||0)<=c.nv&&(!e.mat||c.mat?.has(e.mat))))}
  const ord=P.map((e,k)=>({e,q:(fetes.has(e.id)?-5:0)+(pet||propis.has(e)?0:-4)+(c.ph===2&&/trencat|contrast|sortides/.test(e.id)?1.5:0)+(c.ph===0&&/control|mrp|tec|frigolino/.test(e.id)?1:0)+(c.st==='Estils'&&/canvis|estils|frigolino/.test(e.id)?1.5:0)+(c.fam==='l'&&/negativa|control|piramide/.test(e.id)?1:0)-((k-llavor*3)%P.length+P.length)%P.length*.45})).sort((a,b)=>b.q-a.q).map(x=>x.e),iguals=[];
  while(ord.length&&out.length<quantes){const e=ord.shift(),s=munta(c,e,out.length+llavor),G=ajusta(s,c,gr),v=comprova(s,c,G);if(v.some(x=>!x.ok&&['Durada','Sortides','Referència','Tècnica','Seguretat'].includes(x.n)))continue;const f=classifica(s),y={s,G,v,f,r:valora({...s,z:s.z==='RP'?'AEI':s.z},f,c)?.r||[],o:{}};if(out.some(q=>q.f.sig===f.sig&&q.f.z===f.z)){iguals.push(y);continue}out.push(y)}
  while(iguals.length&&out.length<Math.min(3,quantes))out.push(iguals.shift());
  return out}

 // ——— Text de la biblioteca ———
 // Què es fa a la sèrie. Si l'entrenador ho ha escrit amb una frase (i.txt), es respecta tal com és.
 const ritT=s=>{const c=Math.round(s*10),m=Math.floor(c/600),q=c-m*600;return(m?m+':'+String(Math.floor(q/10)).padStart(2,'0'):String(Math.floor(q/10)))+','+q%10};
 // Ritme escrit per l'entrenador a la sèrie: «ritme 1:20» o «ritme 32,5». «Ritme de 200» no ho és.
 const RIT_T=/(?:^|\s)ritme\s+(?:(\d{1,2})[:'’](\d{2})(?:[.,](\d{1,2}))?|(\d{1,2})[.,](\d{1,2}))(?![\d:])/i,ritDe=t=>{const m=String(t||'').match(RIT_T);if(!m)return 0;return m[1]!=null?+m[1]*60+ +m[2]+(m[3]?+('.'+m[3]):0):+m[4]+ +('.'+m[5])};
 const desc=i=>[i.txt?i.t:[i.k==='peus'?'peus':i.k==='pull'?'pull':i.k==='tècnica'&&i.z!=='TEC'?'tècnica':'',NOM[i.st]||'',i.t,i.k==='suau'?'suau':'',i.mat&&i.mat!=='pull'?'amb '+(MAT[i.mat]||i.mat).toLowerCase():''].filter(Boolean).join(' '),i.max?`màx ${i.max} m`:'',i.fat?'sota fatiga':i.fat===0?'pura':'',i.rit?'ritme '+ritT(i.rit):''].filter(Boolean).join(' ');
 const linia=(i,cd)=>`${i.r>1?i.r+'x':''}${i.d} ${[i.z,i.ref?'R'+i.ref:'',desc(i),i.mrp?'MRP':'',i.cnd?CD.escriu(i.cnd):''].filter(Boolean).join(' ')}${i.r>1&&cd?' cd/'+cd:''}${i.nota?' | '+i.nota:''}`;
 const text=(s,G)=>s.b.map(b=>'# '+b.n+'\n'+b.i.map(i=>{const g=G?.it.get(i),cs=g?(g.fila.length?[...new Set(g.fila.map(f=>rel(f.cd)))].join('·'):rel(g.cd)):'';return linia(i,cs)}).join('\n')).join('\n');
 // Un bloc que es repeteix sencer (piràmides, trencats) es llegeix com «3 vegades».
 const volta=b=>{const n=b.i.length,j=b.i.map(i=>JSON.stringify(i));for(let p=1;p<=n/2;p++)if(n%p===0&&j.every((x,k)=>x===j[k%p]))return{p,k:n/p};return{p:n,k:1}};
 const seg=v=>{const m=String(v).match(/^(\d+)[:'’](\d{2})"?$/);return m?+m[1]*60+ +m[2]:parseInt(v)||0};
 // Del format de la biblioteca (parseTraining) a sessió, per poder-hi posar ritmes i sortides.
 function deText(blocs,l={}){const STR=t=>/esquena/i.test(t)&&/braça/i.test(t)?'Estils':/esquena/i.test(t)?'Esquena':/bra[çc]a(?!d)/i.test(t)?'Braça':/papallona|dofí/i.test(t)?'Papallona':/estils|frigolino/i.test(t)?'Estils':/crol|lliure/i.test(t)?'Lliure':null;const b=[];
  for(const x of blocs){const i=[];for(const q of x.items){if(!q.dist)continue;let t=q.desc||'',nota=q.note||'';const vel=q.zone==='VEL',treu=r=>{t=t.replace(r,' ').trim()},mx=vel&&t.match(V.MAX);if(mx)treu(V.MAX);const fat=vel?V.FAT.test(t)?1:V.PURA.test(t)?0:null:null;if(fat!=null)treu(fat?V.FAT:V.PURA);const rit=ritDe(t);if(rit)treu(RIT_T);const ref=+(t.match(/\bR(\d{2,3})\b/)||[])[1]||0,mrp=/\bMRP\b/.test(t)?1:0,mat=/pales|paletes|mnps|manoples/i.test(t)?'pales':/alet/i.test(t)?'aletes':/tub\b/i.test(t)?'tub':/planxa|taula/i.test(t)?'planxa':q.kind==='pull'?'pull':'';
     const so=(nota+' '+t).match(/sortida\s*((?:\d+['’:]\s*\d{2}"?|\d{2}")(?:\s*\/\s*\d+['’:]\s*\d{2}"?)*)/i),cdL=q.cd?q.cd.split('·').map(seg):so?so[1].split('/').map(z=>seg(z.trim())).filter(Boolean):null,rs=q.rest?q.rest.includes("'")||q.rest.includes(':')?(+q.rest.split(/[':]/)[0]*60+(parseInt(q.rest.split(/[':]/)[1])||0)):parseInt(q.rest):0;
     const st=STR(t)||(q.zone||q.kind==='nedar'?l.style:null)||'Lliure';t=t.replace(/\b(MRP|R\d{2,3})\b/g,'').replace(/\s+/g,' ').trim();const frase=t;t=t.replace(/\b(peus|pull|tècnica|suau|crol|esquena|braça|papallona|estils)\b/gi,'').replace(/amb (pales|aletes|tub frontal|planxa|elàstic|pull)/i,'').replace(/\s+/g,' ').trim();
     const txt=/[:'’]/.test(t)||t==='i'||t.split(' ').length>2;i.push({r:q.reps||1,d:q.dist,z:q.zone||'',st,k:txt&&q.zone&&q.kind==='suau'?'nedar':q.kind||'nedar',t:txt?frase:t,...(txt?{txt:1}:{}),nota,ref,mrp,mat,...(mx&&+mx[1]>=5&&+mx[1]<=q.dist?{max:+mx[1]}:{}),...(fat!=null?{fat}:{}),...(rit?{rit}:{}),...(rs?{rest:rs}:{}),...(cdL?.length?{cdL}:{}),...(q.cnd?{cnd:q.cnd}:{}) })}
   if(i.length)b.push({n:x.name,p:/principal|habilitat|velocitat|part/i.test(x.name)?1:0,i})}
  if(b.length&&!b.some(x=>x.p))b.slice().sort((x,y)=>sum(y.i,i=>i.r*i.d)-sum(x.i,i=>i.r*i.d))[0].p=1;
  return{n:l.name||'Entrenament',z:l.type||'AEL',e:'bib-'+(l.id||''),why:l.why||OBJ[l.type]||'',bib:1,b}}
 // ——— Canvis per escrit o amb un toc. Tot es calcula aquí: cap dada surt del mòbil. ———
 const pla0=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'"),copia=s=>JSON.parse(JSON.stringify(s));
 const DIA=[['dilluns','lunes'],['dimarts','martes'],['dimecres','miercoles'],['dijous','jueves'],['divendres','viernes'],['dissabte','sabado'],['diumenge','domingo']];
 const num=x=>+String(x).replace(/\.(?=\d{3}\b)/g,'').replace(',','.');
 const treuBuits=s=>{s.b=s.b.filter(b=>b.i.length);return s};
 // Porta la sessió a uns metres: primer el complement i el nedar suau, i només al final el bloc principal.
 function escala(s,obj,fix){s=copia(s);let k=0;const quins=(min)=>[s.b.filter(b=>b.n==='Complement'),s.b.filter(b=>!b.p&&b.n!=='Escalfament'&&b.n!=='Calma'),fix?[]:s.b.filter(b=>b.p)].map(l=>l.flatMap(b=>b.i).filter(i=>i.r>min));
  while(metres(s)-obj>=25&&k++<200){const dif=metres(s)-obj,[a,t,p]=quins(0),cand=(a.length?a:t.some(i=>i.r>4)&&k%3===0?t.filter(i=>i.r>4):p.filter(i=>i.r>2)).filter(i=>i.d<=dif+25).sort((x,y)=>y.r*y.d-x.r*x.d)[0];
   if(!cand){const e=s.b.flatMap(b=>b.i).filter(i=>i.r===1&&i.d>=200&&!i.z).sort((x,y)=>y.d-x.d)[0];if(e&&dif>=50){e.d-=50;continue}break}cand.r--;for(const b of s.b)b.i=b.i.filter(i=>i.r>0)}
  while(obj-metres(s)>=25&&k++<400){const dif=obj-metres(s),[a,,p]=quins(1),l=(k%2&&p.length?p:a.length?a:p).filter(i=>i.d<=dif+25&&i.z!=='VEL').sort((x,y)=>x.r*x.d-y.r*y.d)[0]||[...a,...p].filter(i=>i.d<=dif+25&&i.z!=='VEL')[0];if(!l)break;l.r++}
  return treuBuits(s)}
 const TIP=[[/\bmrp\b|millor ritme mitja|mejor ritmo medio/,'MRP'],[/\bvo ?2|vo₂/,'VO2'],[/\bael\b|aerobic lleuger|aerobico ligero/,'AEL'],[/\baem\b|aerobic mitja|aerobico medio/,'AEM'],[/\baei\b|aerobic intens|aerobico intens|llindar|umbral/,'AEI'],[/\brp\b|ritme de prova|ritmo de prueba|ritmo de competicion/,'RP'],[/velocitat|velocidad|\bvel\b/,'VEL'],[/recupera/,'REC'],[/mixt/,'MIX'],[/tecni/,'TEC']];
 const estil=t=>/braca|braza/.test(t)?'Braça':/esquena|espalda/.test(t)?'Esquena':/papallona|mariposa/.test(t)?'Papallona':/estils|estilos/.test(t)?'Estils':/crol|lliure|libre/.test(t)?'Lliure':null;
 function afegeix(s,c,m,k,st,z){s=copia(s);const pet=c.nv<2,o={k:'nedar',z:z||'AEL',d:100,nota:''};
  if(k==='tec'){o.k='tècnica';o.z='TEC';o.d=pet||m<200||st==='Papallona'?25:50;o.nota=(CON[st]||CON.Lliure)[0]}else if(k==='peus'){o.k='peus';o.z='';o.d=pet?25:50;o.nota='Batuda contínua des del maluc'}else if(k==='pull'){o.k='pull';o.mat='pull';o.nota='Respira cada 3'}else if(k==='suau'){o.k='suau';o.z='REC'}else if(z==='VEL')o.d=25;else if(z==='VO2'||z==='RP'||pet||curt({st,nv:c.nv}))o.d=50;
  if(m<o.d*2)o.d=m%50?25:50;const it={r:Math.max(1,Math.round(m/o.d)),d:o.d,z:o.z,st,k:o.k,t:'',nota:o.nota,...(o.mat?{mat:o.mat}:{}),...(z==='RP'?{ref:c.ref}:{})};
  const n=k==='tec'?'Tècnica':k==='peus'?'Cames':k==='pull'?'Pull':k==='suau'?'Suau':'Bloc '+(ZN[z]||'afegit');const j=s.b.findIndex(b=>b.p),e=s.b.find(b=>b.n===n);if(e)e.i.push(it);else{const nou={n,i:[it]};if(k==='tec'&&j>=0)s.b.splice(j,0,nou);else{const f=s.b.findIndex(b=>b.n==='Calma');s.b.splice(f<0?s.b.length:f,0,nou)}}
  return{s,it}}
 function canviaDist(s,a,b){s=copia(s);const its=s.b.filter(x=>x.p).flatMap(x=>x.i),l=its.filter(i=>i.d===a);if(!l.length)return null;for(const i of l){const m=i.r*i.d;i.d=b;i.r=Math.max(1,Math.round(m/b));delete i.cdL;delete i.dcd;if(i.max>b)delete i.max}return s}
 // Condicions d'una sèrie, posades per l'entrenador. Si treu un material que era al text, el text tampoc el diu.
 const RM={pull:/ ?(amb )?\bpull( buoy)?\b/gi,pales:/ ?(amb )?\b(pales|paletes|manoples)\b/gi,aletes:/ ?(amb )?\baletes\b/gi,planxa:/ ?(amb )?\b(planxa|taula)\b/gi,tub:/ ?(amb )?\btub( frontal)?\b/gi};
 function posaCnd(i,k,v){const c={...(i.cnd||{})};if(v===undefined)delete c[k];else c[k]=v;if(k==='sor'&&v!=='llancada')delete c.ini;const n=CD.neta(c);if(CD.buida(n))delete i.cnd;else i.cnd=n;
  if(k==='mat'){const m=n.mat||[];for(const x of Object.keys(RM))if(!m.includes(x)&&i.txt)i.t=i.t.replace(RM[x],'').trim();if(!m.includes(i.mat)){if(i.mat==='pull'&&i.k==='pull')i.k='nedar';if(m[0])i.mat=m[0];else delete i.mat}}return i}
 const treuMat=(s,k)=>{s=copia(s);for(const i of s.b.flatMap(b=>b.i))if(i.cnd?.mat?.length&&(!k||i.cnd.mat.includes(k)))posaCnd(i,'mat',k?i.cnd.mat.filter(x=>x!==k):[]);else if(i.mat&&(!k||i.mat===k)){delete i.mat;if(i.k==='pull')i.k='nedar';if(i.txt)i.t=i.t.replace(/ ?(amb )?(pull|pales|aletes|planxa|tub frontal)\b/gi,'').trim()}return s};
 // Força al gimnàs el mateix dia: 15 % menys de metres intensos i una activació curta per portar la força a l'aigua.
 function ambForca(s,c){s=copia(s);let n=0;for(const i of s.b.filter(b=>b.p).flatMap(b=>b.i))if(INT.includes(i.z)&&i.r>3){const r=Math.max(2,Math.round(i.r*.85));n+=(i.r-r)*i.d;i.r=r}
  if(c.nv>=2&&!s.b.some(b=>b.i.some(i=>/Transferència/.test(i.nota)))){const t=s.b.find(b=>/^T[eè]cnica/.test(b.n)),it=I(4,25,'VEL','Lliure',{nota:'Transferència: 10 m explosius notant la força, i suau'});if(t)t.i.push(it);else s.b.splice(1,0,{n:'Transferència',i:[it]})}
  return{s,n}}
 // Torna {s,msg} si canvia la sessió; {vull:{...}} si demana propostes; {fer:'...'} si ho ha de fer la pantalla; {no:msg} si no ho entén.
 function ordena(txt,s,c){const t=pla0(txt).replace(/\s+/g,' ').trim();if(!t)return{no:''};const dia=DIA.findIndex(l=>l.some(n=>t.includes(n))),z=TIP.find(([re])=>re.test(t))?.[1],st=estil(t),nums=[...t.matchAll(/(\d[\d.,]*)\s*(km|m\b|metres|metros|minuts|minutos|min\b|%)?/g)].map(x=>({n:num(x[1].replace(/[.,]$/,'')),u:x[2]||''})),m=nums.find(x=>/^(m|metres|metros|km)$/.test(x.u)),M=m?m.u==='km'?m.n*1000:m.n:0;
  if(/fisic|fuerza|forca|potencia|gimnas/.test(t)&&/avui|hoy|hem fet|hemos hecho|adapta|fisic/.test(t)&&!/proposa|propon/.test(t))return{fer:'forca',dry:/potencia/.test(t)?'Potència':/forca|fuerza/.test(t)?'Força':'Treball físic'};
  if(/(s'assembla|se parece|repetit|repetid|alternativa|un altre entren|otro entren|diferent)/.test(t))return{fer:'alternativa'};
  if(/(presents|presentes|que han vingut|que han venido|els que hi son)/.test(t))return{fer:'presents'};
  if(/(proposa|propon|dona'm|dame|genera|busca|vull|quiero).*(entren|sessio|sesion|propost|propuest)/.test(t)){const q=t.match(/\b(tres|quatre|cuatro|cinc|cinco|[3-5])\b/)?.[1];return{vull:{z,dia,n:{tres:3,quatre:4,cuatro:4,cinc:5,cinco:5}[q]||+q||4,m:M||0}}}
  if(!s)return{no:'Primer posa un entrenament al dia, o demana’m propostes.'};
  let r=t.match(/\b(\d{2,4})\s*(?:m\b|metres|metros)?\s*(?:per|por|a|en)\s+(?:(?:unes|unas|les|las)\s+)?(?:series\s+)?(?:de\s+|d')?(\d{2,4})\b/);
  if(r&&/canvi|cambia|substitu|sustitu|passa|pasa|series/.test(t)&&!/volum/.test(t)){const a=+r[1],b=+r[2];if(b%25||b<25||b>1500)return{no:`Les distàncies han de ser múltiples de 25. No puc fer sèries de ${b}.`};const vel=s.b.some(x=>x.p&&x.i.some(i=>i.d===a&&i.z==='VEL'));if(vel&&b>50)return{no:'La velocitat no es pot allargar més de 50 metres: deixaria de ser velocitat.'};const q=canviaDist(s,a,b);if(!q)return{no:`Al bloc principal no hi ha cap sèrie de ${a}.`};return{s:q,msg:`Sèries de ${a} canviades per ${b}, amb la mateixa intensitat i gairebé els mateixos metres`}}
  if(/afegeix|afegir|anade|suma|posa'?m?|pon\b|incorpora/.test(t)&&M){const k=/tecni/.test(t)?'tec':/peus|cames|piernas|pies/.test(t)?'peus':/pull/.test(t)?'pull':/suau|suave|recupera/.test(t)?'suau':'';if(!k&&!z)return{no:'Digues quin treball vols afegir: tècnica, cames, pull, suau o una intensitat.'};const e=afegeix(s,c,M,k,st||(k==='tec'?c.st:'Lliure'),z);return{s:e.s,msg:`Afegit ${e.it.r}×${e.it.d} ${k==='tec'?'de tècnica':k||z} de ${NOM[e.it.st]}`}}
  if(/volum|metres|metros|redue|reduc|baixa|baja|puja|sube|augmenta|aumenta|menys|menos|mes curt|mas corto|km/.test(t)){const ara=metres(s),men=/redue|reduc|baixa|baja|menys|menos|curt|corto/.test(t),pc=nums.find(x=>x.u==='%');let o=0;if(pc)o=ara*(1+(men?-1:1)*pc.n/100);else if(M)o=/\b(menys|menos|mes|mas)\b/.test(t)&&M<ara*.6||/\ben \d/.test(t)?ara+(men?-M:M):M;else if(/redue|reduc|baixa|baja|puja|sube|augmenta|aumenta|curt|corto/.test(t))o=ara*(men?.9:1.1);
   if(o){o=Math.round(o/50)*50;if(o<400||o>12000)return{no:'Digues un volum entre 400 i 12.000 metres.'};const q=escala(s,o);return{s:q,msg:`Volum: de ${ara.toLocaleString('ca')} a ${metres(q).toLocaleString('ca')} metres`}}}
  if(/sense|sin\b|treu|quita/.test(t)){const k=/pull/.test(t)?'pull':/pales|palas/.test(t)?'pales':/planxa|tabla/.test(t)?'planxa':/alet/.test(t)?'aletes':/material/.test(t)?'*':'';if(k){const q=treuMat(s,k==='*'?'':k);return{s:q,msg:k==='*'?'Sessió sense material':`Tret: ${MAT[k].toLowerCase()}`}}}
  if(/descans|recupera/.test(t)&&/mes|mas|menys|menos/.test(t)){const d=/menys|menos/.test(t)?-1:1,q=copia(s),v=(nums[0]?.n||5)*d;for(const i of q.b.filter(b=>b.p).flatMap(b=>b.i))if(i.r>1)i.dcd=(i.dcd||0)+Math.round(v/5||d)*5;return{s:q,msg:`${Math.abs(v)} segons ${d>0?'més':'menys'} de descans al bloc principal`}}
  if(/carril|calle/.test(t)&&nums[0])return{fer:'carrers',n:cl(Math.round(nums[0].n),1,8)};
  if(st&&/canvi|cambia|passa|pasa|fes|haz/.test(t)){const q=copia(s);for(const i of q.b.filter(b=>b.p).flatMap(b=>b.i))if(i.k!=='suau'){if(i.txt){i.t='';delete i.txt}i.st=curt({st,nv:c.nv})&&i.d>50?'Lliure':st}return{s:q,msg:`Bloc principal de ${NOM[st]}${curt({st,nv:c.nv})?', amb les sèries llargues a crol':''}`}}
  if(z||/entren|propost/.test(t))return{vull:{z,dia,n:4,m:M}};
  return{no:'No ho he entès. Prova «Redueix el volum a 3.500 metres» o «Canvia les sèries de 100 per 150».'}}
 const api={LIM,ritDe,ritT,RF,caben,classifica,valora,desc,OBJ,INTEN,volta,matGrup,escala,afegeix,ambForca,treuMat,posaCnd,mats,ordena,copia,E,PET,NOM,ZN,MAT,RIT,INT,BASE,metres,munta,graella,comprova,proposa,ajusta,text,deText,descans,reparteix,ambRitme,potencia,rel,up5,I};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SESSIONS=api;
})(typeof self!=='undefined'?self:this);
