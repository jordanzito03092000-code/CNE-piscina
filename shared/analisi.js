// Anàlisi individual d'una prova (dictamen de Nereu del 2/1/2027, punt 3): ajunta el que l'app JA té i diu què falta.
// No recull cap dada nova, no desa res i no dona cap puntuació de talent, d'eficiència ni de potencial. Cada apartat diu també què no demostra.
// Textos pendents de Nereu i de l'entrenador responsable. Proves: scripts/test-analisi.cjs.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,D=mod?require('./diferencia.js'):root.DIFERENCIA,R=mod?require('./ritmes.js'):root.RITMES,K=mod?require('./control.js'):root.CONTROL,V=mod?require('./velocitat.js'):root.VELOCITAT;
 const clau=m=>[m.d,m.st,m.pool].join('|'),perData=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0,mitja=l=>l.reduce((s,x)=>s+x,0)/l.length;
 // Proves que ha nedat, primer les que té més cops.
 const proves=ms=>{const G=new Map();for(const m of ms)if(m.t>0&&m.date)(G.get(clau(m))||G.set(clau(m),[]).get(clau(m))).push(m);return[...G].map(([k,l])=>({k,d:l[0].d,st:l[0].st,pool:l[0].pool,n:l.length,ultima:l.map(x=>x.date).sort().at(-1)})).sort((a,b)=>b.n-a.n||(a.ultima<b.ultima?1:-1))};
 // Parcials d'una cursa: el primer va a part, perquè inclou la sortida.
 const llegeixParcials=m=>{const q=R.trams(m);if(!q)return null;const r=q.l.slice(1);return{date:m.date,pas:q.pas,l:q.l,primer:q.l[0],resta:mitja(r),dins:r.length>1?Math.max(...r)-Math.min(...r):null}};
 // Què hi ha dins de cada tram, segons prova, piscina i llargada del tall. Crol i esquena toquen la paret amb els peus: el gir és dins del tram que acaba. Braça i papallona, amb les mans: cau al següent. A estils depèn del canvi.
 const conte=(d,st,pool,pas)=>{const L=parseInt(pool,10);if(!(d>0&&L>0&&pas>0&&d%pas===0))return[];const P=['Lliure','Crol','Esquena'].includes(st),M=['Braça','Papallona'].includes(st);return Array.from({length:d/pas},(_,i)=>{const a=i*pas,b=a+pas,o=[],paret=a>0&&a%L===0,dins=Math.ceil(b/L)-1-Math.floor(a/L);
  if(!a)o.push('sortida i part subaquàtica');if(paret)o.push(M?'gir, empenta i part subaquàtica':'empenta i part subaquàtica');o.push('nado');if(dins>0)o.push(dins===1?'un viratge sencer':dins+' viratges sencers');o.push(b===d?'arribada':b%L===0?P?'aproximació i gir':M?'aproximació fins al contacte':'aproximació a la paret':'acaba a mitja piscina');return{a,b,c:o}})};
 // x: {marques:[{d,st,pool,t,date,sp}], deb, tests, obj, fatiga:[{date,nom,st,pool,ts,prog}]}. k: 'd|st|pool'.
 function munta(x,k){const ms=(x.marques||[]).filter(m=>clau(m)===k).sort(perData),[d,st,pool]=k.split('|'),meu=y=>y&&+y.d===+d&&y.st===st&&y.pool===pool,o={k,d:+d,st,pool};
  o.historic=D.llegeix(ms);
  const P=ms.map(llegeixParcials).filter(Boolean),u=P.at(-1)||null,ig=u?P.filter(p=>p.pas===u.pas):[];
  o.parcials=u?{ultima:u,anterior:ig.at(-2)||null,sense:ms.length-P.length}:null;
  // Ritme: la mitjana dels trams sense el primer, cursa a cursa i sempre amb el mateix tall.
  o.ritme=ig.length>1?ig.map(p=>({date:p.date,pas:p.pas,t:p.resta})):null;
  const reg=K.evolucio((x.tests||[]).filter(t=>t.c?.st===st&&t.c?.pool===pool)).filter(g=>g.ult&&K.PROTOCOLS.find(p=>p.id===g.c.p)?.tipus==='regular');
  o.control=reg.map(g=>({p:g.c.p,date:g.ult.date,mitjana:g.ult.s.mitjana,cv:g.ult.s.cv,provisional:K.validesa(g.ult)!=='valid'}));
  o.fatiga=(x.fatiga||[]).filter(f=>f.st===st&&f.pool===pool).map(f=>({...f,v:V.avalua(f.ts,f.prog)})).filter(f=>f.v.prou).sort(perData).slice(-3).reverse();
  const B=(x.deb||[]).filter(b=>meu(b.mk)).sort(perData).reverse();
  o.trossos=B.filter(b=>Object.keys(b.asp||{}).length).slice(0,3).map(b=>({date:b.date,asp:b.asp}));
  const z=B.find(b=>b.prio);o.tecnic=z?{prio:z.prio,accio:z.accio||'',date:z.date,fet:!!z.fet}:null;
  const ob=(x.obj||[]).filter(meu).sort((a,b)=>String(b.fins||'').localeCompare(String(a.fins||'')))[0];o.objectiu=ob?{t:ob.t,fins:ob.fins||''}:null;
  return o}
 // [apartat, què no demostra, què es pot fer si falta]
 const TXT={
  historic:['Històric','Una millor marca nova no demostra una adaptació ni diu la causa.','Encara no hi ha marques amb data d\'aquesta prova.'],
  parcials:['Parcials','El primer parcial inclou la sortida: descriu el repartiment, però no són les mateixes condicions de nado. Els parcials diuen on, no per què.','No hi ha parcials d\'aquesta prova.'],
  ritme:['Evolució del ritme','Inclou el que passa a les parets: no és velocitat de nado net.','Calen dues curses amb els mateixos parcials.'],
  fatiga:['Velocitat sota fatiga','Que caigui no diu quin sistema el limita, i no hi ha cap llindar.','No hi ha cap sèrie de velocitat amb fatiga cronometrada en aquest estil i piscina.'],
  cicle:['Freqüència i distància per cicle','Menys cicles no vol dir més eficiència.','L\'app no en desa cap mesura. Es pot comparar al moment amb l\'eina de la Metodologia: cal un tram net, sense paret, i els cicles comptats.'],
  trossos:['Sortida, viratges i arribada','És el que vas valorar tu en aquella cursa, no una mesura.','Encara no has comentat cap cursa d\'aquesta prova al debriefing.'],
  hipotesi:['Objectiu tècnic i hipòtesi','És una idea per comprovar. Si millora, pot haver-hi altres motius.','Escriu una prioritat i una feina al debriefing de l\'última cursa.'],
  revisio:['Quan es revisa','Una sola cursa no ho resol.','Posa una data a l\'objectiu d\'aquesta prova i sortirà aquí.']};
 const AVIS='Ajunta el que ja hi ha a la seva fitxa. No el compara amb ningú, no el puntua i no canvia cap entrenament.';
 const api={conte,clau,proves,llegeixParcials,munta,TXT,AVIS};if(mod)module.exports=api;else root.ANALISI=api;
})(typeof self!=='undefined'?self:this);
