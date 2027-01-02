// El bloc principal, explicat: què demana, què cal saber per fer-lo, què s'hi mira, com s'adapta i quan s'atura. I quatre maneres de fer-lo progressar. Càlculs purs, provats a scripts/test-blocs.cjs.
// Dictamen de Nereu sobre el planificador (2/1/2027), punts 1.4, 2, 3 i 4. Res d'això no canvia cap sèrie. El que falta es diu; no s'omple.
// Textos de Claude, pendents de Nereu i de l'entrenador responsable.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,V=nod?require('./velocitat.js'):root.VELOCITAT;
 const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),met=n=>Math.round(n).toLocaleString('ca')+' m';
 const EFI='Mira junts el temps, les braçades i el descans que els queda. Cap d’ells, sol, no diu si neda bé.';
 // Per zona: el que val quan l'estructura no en té de propi. mira, ada, para: [frase…]. n: demanda neuromuscular, només si es pot justificar pel que demana la sèrie. t: demanda tècnica.
 const Z={
  AEL:{mira:['Ritme semblant de principi a final','Com la noten','Si la forma es manté'],ada:'Menys repeticions o una sortida més còmoda.',para:'Si la forma es desfà i no torna amb el descans previst.',n:'Baixa',t:'Mitjana: hi ha temps per pensar en el gest'},
  AEM:{mira:['Diferència entre la primera i l’última','Com la noten','Què canvia al gest'],ada:'Canvia una sola cosa: repeticions, distància o sortida.',para:'Si han de sortir del ritme mitjà per acabar-la.',n:'Baixa o mitjana',t:'Mitjana'},
  AEI:{mira:['Si el ritme es manté','Què es perd primer: velocitat, freqüència o posició','Com la noten'],ada:'Parteix la distància o dona més descans abans de baixar la qualitat.',para:'Quan no poden mantenir el ritme ni la forma després d’un descans.',n:'Mitjana',t:'Alta: cal sostenir el gest amb cansament'},
  VO2:{mira:['Si el ritme es manté','On es trenca la tècnica','Com la noten'],ada:'Distàncies més curtes, amb el mateix ritme.',para:'Quan es trenca la tècnica. Acabar la sèrie no és l’objectiu.',n:'Mitjana o alta',t:'Alta'},
  RP:{mira:['Temps de cadascú al costat del seu objectiu','Regularitat','Si neda com a la prova'],ada:'Trams més curts o més descans, amb el mateix ritme.',para:'Quan dues repeticions seguides s’allunyen del ritme de cadascú, o el gest ja no és el de la prova.',n:'Mitjana o alta, segons la prova',t:'Alta: la tècnica de la prova'},
  VEL:{mira:['Si cada repetició surt ràpida i neta','Temps del tram explosiu, si el mesures','Si descansen de debò'],ada:'Menys repeticions i el mateix descans.',para:'Quan cau la velocitat o el gest es desordena.',n:'Alta: esforços màxims i curts',t:'Alta'},
  TEC:{mira:['Si el canvi apareix nedant sencer','Si surt sense recordar-ho'],ada:'Canvia la tasca abans d’afegir paraules.',para:'Si després d’uns intents no surt, fes-la més fàcil.',n:'Baixa',t:'És l’objectiu'},
  REC:{mira:['Com arriben i com marxen'],ada:'Menys metres, o res.',para:'Si els costa encara que sigui fluix.',n:'Molt baixa',t:'Baixa'},
  MIX:{mira:['El que mana avui, i prou'],ada:'Retalla el bloc que no mana.',para:'Si el primer bloc treu qualitat al que mana.',n:'Segons el bloc',t:'Segons el bloc'}};
 // Per estructura (ids de sessions.js). cal: el que s'ha d'haver decidit abans de fer-la. dec: el que l'entrenador ha de concretar, perquè l'app no ho pot saber.
 const B={
  'ael-piramide':{mira:['Ritme per 100 a cada distància','Com la noten a la part alta','Si la tècnica es manté quan s’allarga'],ada:'Treu el graó més llarg o fes-ne la meitat.',para:'Si al tram llarg la forma es desfà i al següent no torna.'},
  'aei-piramide':{mira:['Ritme a cada distància','Com la noten','Què es perd al tram llarg'],ada:'Parteix el tram més llarg en dos.',para:'Si al tram següent no recuperen la forma.'},
  'rp-mrp50':{mira:['Temps de cadascú al costat del seu objectiu','Si recuperen com havies previst','Regularitat','Com fan el viratge, si n’hi ha'],ada:'Trams de 25 o més descans, sense canviar el ritme.',cal:1},
  'rp-trencat':{mira:['Suma dels trams al costat del que buscava','Quin tram s’escapa','Si surt massa ràpid'],ada:'Parteix-lo en trams més curts.',cal:1},
  'rp-contrast':{mira:['Si noten la diferència entre els dos ritmes','Temps del 75 al costat de l’objectiu'],ada:'Deixa el ràpid en menys metres.',cal:1},
  'rp-final':{mira:['Ritme de la segona meitat al costat de l’objectiu','Què canvia al gest'],ada:'Menys preparació, perquè el final surti ben fet.',cal:1},
  'aem-negativa':{mira:['Temps de les dues meitats','Com reparteixen l’esforç','Si la tècnica es manté a la segona'],ada:'Digues a cadascú quina diferència busca. Si no en té cap, prova primer de fer les dues meitats iguals.',para:'Si acceleren a còpia de perdre la forma.',dec:['Quina diferència entre meitats busca cadascú']},
  'aei-negativa':{mira:['Temps de l’últim 50 al costat dels primers','Com reparteixen l’esforç','Si la tècnica es manté'],ada:'Que comencin més còmodes, no que acabin més forçats.',dec:['Quina diferència busca cadascú']},
  'aem-regressiva':{mira:['Si el ritme per 100 puja de veritat a cada tram','Si l’últim tram continua sent aeròbic mitjà','Si al tram curt neden diferent'],ada:'Puja el ritme només als dos últims trams.',para:'Si l’últim tram ja és un esforç intens: la distància baixa, però la intensitat prescrita no canvia de zona.',dec:['Quant puja el ritme per 100 a cada tram, per a cadascú']},
  'vo2-regressiva':{mira:['Si el ritme per 100 puja a cada tram','A partir de quin tram ja no neden bé'],ada:'Comença pel 150.',dec:['Quant puja el ritme a cada tram, per a cadascú']},
  'vel-viratges':{mira:['Com s’acosten: sense allargar ni escurçar l’última braçada','Contacte com diu el reglament','Peus i impuls','Alineació en sortir','On comencen a nedar'],ada:'Canvia la velocitat d’entrada o fes només una part del viratge.',para:'Quan l’impuls o l’alineació ja no surten com a les primeres, o si es fan nosa a la paret.',org:['Comencen a 10 m de la paret i acaben el tram ràpid a 10 m','D’un en un per carril, i el següent surt quan la paret és lliure','Tornen suaus pel costat del carril'],dec:['A quina velocitat hi entren','Quantes en fa cadascú: no hi ha cap nombre fix'],seg:'Fondària suficient, paret lliure i l’entrenador mirant-la.'},
  'vo2-viratges':{mira:['Contacte i alineació quan hi ha cansament','Ritme del 75'],ada:'Torna a fer el viratge fresc i curt.',seg:'Paret lliure abans de cada arribada.'},
  'vel-sortides':{mira:['Reacció, impuls i entrada, per separat','On surten a nedar'],ada:'Des de la paret per a qui no domina la del podi.',para:'Si l’entrada no és segura o l’impuls ja no és el mateix.',org:['D’un en un, amb el carril lliure'],dec:['Qui surt del podi i qui de la paret'],seg:'Fondària adequada, carril lliure i l’entrenador al costat.'},
  'tec-braces':{mira:['Braçades i temps, sempre junts','Si només llisquen més'],ada:'Treu la consigna de les braçades i torna a nedar normal.'},
  'ael-control':{mira:['Braçades i temps, sempre junts','Si el gest canvia al final'],ada:'Menys repeticions.'}};
 const de=(e,z)=>({...(Z[z==='MRP'?'AEI':z]||Z.AEM),...(B[e]||{})});
 // Repeticions i distàncies del principal, tal com es diuen a peu de piscina.
 const principal=s=>{const p=(s?.b||[]).filter(b=>b.p);return(p.length?p:s?.b||[]).flatMap(b=>b.i)};
 // Metres que es neden i metres al màxim: dues coses. Només les sèries de velocitat. {tasca, ex, fora}: fora és el que hi ha de velocitat lluny del principal.
 function explosiu(s){const pr=new Set(principal(s)),l=(s?.b||[]).flatMap(b=>b.i).filter(i=>i.z==='VEL'),f=q=>({tasca:sum(q,i=>i.r*i.d),ex:sum(q,i=>i.r*V.esprint(i))});return{pr:f(l.filter(i=>pr.has(i))),fora:f(l.filter(i=>!pr.has(i)))}}
 const diuEx=x=>x.ex<x.tasca?`${met(x.tasca)} de tasca i ${met(x.ex)} d’esforç explosiu`:`${met(x.tasca)} al màxim`;
 // x: {prova: nom de la prova o '', marques:{amb,tots}|null, ritme: text, cd: text, sortida: 'podi'|'paret'|'', consigna, ind, obj, sec:[…], mat, abans, despres, estil}
 // Torna [{n,t,f}]. f: falta i l'ha de dir l'entrenador.
 function fitxa(s,x={}){const e=s.e||'',q=de(e,s.z),pr=principal(s),rp=pr.filter(i=>i.z==='RP'),o=[],put=(n,t,falta)=>{if(t)o.push({n,t});else if(falta)o.push({n,t:falta,f:1})};
  put('Objectiu principal',x.obj,'Encara no en té');put('Objectius secundaris',(x.sec||[]).join(', '),'');
  put('Estil i prova de referència',[x.estil,x.prova].filter(Boolean).join(', '),rp.length?'Falta la prova objectiu':'');
  if(rp.length||q.cal){const m=x.marques;put('Marca de referència',m&&m.amb===m.tots&&m.tots?'Tots en tenen':'',!m||!m.tots?'No se sap qui la té':`En falta la de ${m.tots-m.amb} de ${m.tots}: aquests van per sensacions`);put('Ritme de cadascú',x.ritme,'Sense marca no es pot posar');put('Com comencen',{podi:'Des del podi',paret:'Des de la paret'}[x.sortida],'Falta dir si surten del podi o de la paret: canvia el temps')}
  put('Distància i repeticions',pr.filter(i=>i.k!=='suau').map(i=>`${i.r>1?i.r+'×':''}${i.d}`).join(', '),'Sense sèries');
  put('Intensitat que demanes',x.int);const ex=explosiu(s);if(ex.pr.tasca)put('Metres de velocitat',diuEx(ex.pr));
  put('Recuperació',[x.cd,x.pausa].filter(Boolean).join('. '),'Sense sortida ni descans escrits');put('Material',x.mat||'Cap');put('Demanda neuromuscular, estimada',q.n);put('Demanda tècnica, estimada',q.t);
  for(const t of q.org||[])put('Com s’organitza',t);if(q.seg)put('Seguretat',q.seg);put('Consigna',x.consigna,'Sense consigna triada');
  put('Què mires',[x.ind,...q.mira].filter(Boolean).slice(0,5).join('. '));put('Com s’adapta',q.ada);put('Quan l’atures',q.para);
  put('Abans i després',[x.abans,x.despres].filter(Boolean).join('. '));for(const t of q.dec||[])put('Ho has de concretar tu',t);
  return o}
 // ——— Sis preguntes ———
 // El mateix guió a la sessió, a la fitxa de traspàs i a l'Acadèmia (dictamen del LAB v2.5, 2/1/2027, punt 7). Les claus són fixes: qui ho llegeixi en un altre lloc fa servir PREG i no en copia els textos.
 const PREG={vol:'Què volem aconseguir?',per:'Per què ho fem així?',obs:'Què hem d’observar?',err:'Quins errors podem corregir?',ada:'Com ho podem adaptar?',apr:'Què hem après?'};
 // Estructures que treballen sempre la mateixa habilitat, encara que no s'hagi triat cap objectiu. Claus de MOTOR.TEC.
 const HAB={'vel-viratges':'Viratges','vo2-viratges':'Viratges','vel-sortides':'Sortides','tec-braces':'Braçada'};
 // Per zona: fitxa de l'Acadèmia que explica la metodologia i el que acostuma a anar malament, amb què provar. Són errors de la tasca; no diuen per què li passa a un nedador.
 const ZP={
  AEL:{a:'energia|aerobic',er:[['Van més de pressa del que demanes','Recorda la intenció o dona una sortida més còmoda.'],['Neden sense pensar en res','Una sola consigna, i canvia-la entre sèries.']]},
  AEM:{a:'energia|aerobic',er:[['Surten ràpid i acaben lents','Que la primera sigui la més còmoda.'],['El ritme puja fins a ser intens','Baixa el ritme, no la distància.']]},
  AEI:{a:'energia|llindars',er:[['Aguanten el temps a còpia de perdre la forma','Parteix la distància o dona més descans.'],['Cada repetició surt més lenta','Mira si el ritme era el seu abans de demanar més esforç.']]},
  VO2:{a:'energia|vo2',er:[['La primera és la millor i després cauen','Que surtin a un ritme que puguin repetir.'],['Acaben la sèrie, però ja no neden bé','Atura-la abans o escurça la distància.']]},
  RP:{a:'comp|ritme',er:[['Van més ràpid que el ritme de la prova','Dona el parcial de cadascú i comprova’l a la primera.'],['Surten amb el ritme del company','Separa les sortides o canvia l’ordre del carril.']]},
  VEL:{a:'energia|neuromuscular',er:[['Retallen el descans','Surten quan tu ho dius, no quan arriben.'],['Hi posen més força i es desordenen','«Ràpid i net». Si no surt, menys metres.']]},
  TEC:{a:'aprendre|repetir',er:[['Surt a l’exercici i no quan neden','Alterna l’exercici i nedar sencer en trams curts.'],['Massa consignes alhora','Queda’t amb una.']]},
  REC:{a:'energia|recuperacio',er:[['Es converteix en una altra sèrie','Treu el rellotge.']]}};
 const habDe=(s,h)=>h||HAB[s?.e]||'';
 // x: el mateix que fitxa(), i {per: motiu, hab: {t, f: fitxa de l'Acadèmia amb err i d3}, ref: ref de la fitxa, rs:{i,t} d'avui, h:{i,d} última vegada, RS: noms de les respostes}.
 // Torna sempre les sis, en ordre: [{k, q, l:[frases], f: falta, er:[[què es veu, què més pot ser, què provar]], aca:[[text, ref]]}].
 function preguntes(s,x={}){const q=de(s.e||'',s.z),z=ZP[s.z==='MRP'?'RP':s.z]||ZP.AEM,F=x.hab?.f,net=l=>l.filter(Boolean),o=[],put=(k,l,falta,mes={})=>{l=net(l);o.push({k,q:PREG[k],l:l.length?l:falta?[falta]:[],...(l.length||!falta?{}:{f:1}),...mes})};
  put('vol',[x.obj,x.consigna&&`Consigna: ${x.consigna}`],'Encara no té objectiu');
  put('per',[x.per],'Encara no hi ha cap motiu escrit',{aca:net([z.a&&['Com funciona aquest treball',z.a]])});
  put('obs',[...net([x.ind,...q.mira]).slice(0,5),EFI]);
  const er=F?.err?.length?F.err:z.er.map(([a,b])=>[a,'',b]);
  put('err',[],'',{er,aca:x.ref?[[F?.d3?.length?`${F.t}: com es fa, amb l’animació`:F?.t||x.hab?.t,x.ref]]:[]});
  put('ada',[q.ada,`Atura: ${q.para.replace(/^./,a=>a.toLowerCase())}`,q.seg&&`Seguretat: ${q.seg.replace(/^./,a=>a.toLowerCase())}`]);
  const R=x.RS||{},diu=r=>[R[r.i],r.t].filter(Boolean).join(': ');
  put('apr',[x.rs&&(x.rs.i||x.rs.t)?`Avui: ${diu(x.rs)}`:'',x.h?.i?`L’última vegada, fa ${x.h.d} ${x.h.d===1?'dia':'dies'}: ${diu(x.h)}`:''],'S’omple després de la sessió');
  return o}
 // ——— Quatre progressions ———
 // Canvia una sola cosa i la resta queda igual: si no, no sabràs què ha fet la diferència. Cap número surt d'aquí.
 const PRO={quant:'Quantitativa',qual:'Qualitativa',int:'D’intensitat',esp:'D’especificitat'};
 const PZ={VEL:['Una repetició més, només si l’última ha sortit com la primera.','Les mateixes, més netes: millor entrada, millor sortida.','Més velocitat a cada una, amb el mateix descans o més.','Amb la sortida, el viratge o l’arribada de la seva prova.'],
  RP:['Una repetició o un tram més, al mateix ritme.','El mateix ritme amb menys diferència entre repeticions.','Menys descans al mateix ritme, o el mateix descans una mica més ràpid. Una de les dues.','Trams més semblants a la prova: la distància, la sortida i el viratge.'],
  TEC:['Més oportunitats repartides en més dies, no més seguides.','Que surti sense recordar-ho, i un altre dia.','El mateix gest una mica més ràpid.','L’etapa següent d’aquesta habilitat, dins de la seva prova.'],
  _:['Una mica més de metres, o una repetició més.','Els mateixos metres amb el ritme més igualat i millor forma al final.','Una sortida una mica més ajustada o un ritme una mica més alt. Una de les dues.','El mateix treball amb el seu estil o amb els viratges com a la prova.']};
 // x: {z, rs:'si'|'mig'|'no'|'', dies: des de l'última vegada}. Sense resposta apuntada no es diu que toqui progressar.
 function progressa(x){const l=PZ[x.z]||PZ._,quan=x.rs==='si'?'L’última vegada es va veure el que buscaves. Si vols progressar, tria’n una i deixa la resta igual.':x.rs?'L’última vegada no es va veure del tot. Repetir-la, o fer-la més fàcil, també és progressar.':'No hi ha cap resposta apuntada d’una sessió igual. Abans de progressar, mira com va aquesta.';
  return{quan,l:Object.keys(PRO).map((k,i)=>({k,t:PRO[k],d:l[i]}))}}
 const api={Z,B,EFI,PRO,PREG,HAB,ZP,habDe,preguntes,de,principal,explosiu,diuEx,fitxa,progressa};if(nod)module.exports=api;else root.BLOCS=api;
})(typeof self!=='undefined'?self:this);
