// Quan canvia la data d'una competició o un cicle va més lent o més ràpid del previst: quins cicles es podrien moure, què es conserva i per què. Càlculs purs, provats a scripts/test-cicles.cjs.
// Una setmana que es dona a un cicle es treu d'un altre: la temporada acaba el mateix dia. No toca cap sessió, cap metre posat a mà ni cap objectiu, i no reparteix metres. Torna opcions; les aplica l'entrenador.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,A=nod?require('./assist.js'):root.ASSIST,P=nod?require('./plan.js'):root.PLAN,AF=nod?require('./afinament.js'):root.AFINAMENT;
 const setm=n=>`${n} ${n===1?'setmana':'setmanes'}`,curt=d=>{const[,m,x]=d.split('-').map(Number);return`${x}/${m}`},cru=n=>Math.abs(n);
 // Els cicles amb les dates: [{n,id,nom,k,w,a,b}]. `w` permet mirar-ho amb unes altres durades sense tocar el pla.
 const llista=(p,w=p.m.map(x=>x.w))=>{let i=0;return p.m.map((x,n)=>{const a=A.addDays(p.start,7*i);i+=w[n];return{n,id:x.id,nom:x.name,k:x.k,w:w[n],a,b:A.addDays(p.start,7*i-1)}})};
 const qui=(l,d)=>l.find(x=>x.w>0&&x.a<=d&&d<=x.b);
 // Setmanes d'un cicle que ja han passat o són en curs: no es poden treure.
 const fixes=(x,avui)=>avui<x.a?0:avui>x.b?x.w:Math.floor(P.diff(x.a,avui)/7)+1,minim=(x,avui)=>Math.max(1,fixes(x,avui));
 // Allarga (+) o escurça (-) el cicle n. Les setmanes surten dels que vénen després del cicle `rere`, o hi van. Els del mig es mouen sencers. Nul si no hi cap.
 function mou(p,n,delta,avui,rere=n){const l=llista(p),w=l.map(x=>x.w),x=l[n];if(!x||!delta||x.b<avui)return null;w[n]+=delta;if(w[n]<minim(x,avui))return null;
  const seg=l.slice(rere+1).filter(y=>y.k!=='transicio');if(!seg.length)return null;if(delta<0)w[seg[0].n]-=delta;else{let q=delta;for(const y of seg){const t=Math.min(q,Math.max(0,y.w-1));w[y.n]-=t;q-=t;if(!q)break}if(q)return null}
  return w}
 // Què queda diferent amb aquestes durades. comps: [{id,t,d,pr}] amb les dates noves. conf: dies amb entrenament posat.
 function abans(p,w,{comps=[],conf=[],avui}){const a=llista(p),b=llista(p,w),can=b.filter(x=>x.w!==a[x.n].w||x.a!==a[x.n].a).map(x=>({nom:x.nom,k:x.k,de:[a[x.n].a,a[x.n].b,a[x.n].w],a:[x.a,x.b,x.w]})),dif=d=>{const x=qui(a,d),y=qui(b,d);return x&&y&&x.n!==y.n?[x.nom,y.nom]:null};
  return{can,conf:conf.filter(d=>d>=avui&&dif(d)),sets:Object.entries(p.marc?.s||{}).filter(([s,q])=>s>=avui&&Object.keys(q).length&&dif(s)).map(([s])=>s),comps:comps.filter(c=>c.d>=avui&&['A','B'].includes(c.pr)).map(c=>({t:c.t,q:dif(c.d)})).filter(c=>c.q)}}
 const avis=r=>[...r.can.filter(c=>c.k==='transicio'&&c.a[0]!==c.de[0]).map(c=>`«${c.nom}» passa del ${curt(c.de[0])} al ${curt(c.a[0])}. Si són vacances, no es mouen: torna a posar-la al seu lloc.`),r.conf.length&&`${r.conf.length===1?'1 dia confirmat passa':r.conf.length+' dies confirmats passen'} a un altre cicle. La sessió no canvia: mira si encara hi va bé.`,r.sets.length&&`${r.sets.length===1?'L’objectiu escrit de la setmana del '+curt(r.sets[0])+' queda':'Els objectius escrits de '+setm(r.sets.length)+' queden'} dins d’un altre cicle. No s’esborra.`,...r.comps.map(c=>`${c.t} passa de «${c.q[0]}» a «${c.q[1]}».`)].filter(Boolean);
 const CONSERVA=['Els objectius, les capacitats i els indicadors de cada cicle: van amb el cicle.','Les sessions confirmades i els metres posats a mà.','La data de final de temporada.'];
 // ——— Canvi de data ———
 // x: {c:{id,t,d,pr}, nova, avui, comps (dates d'ara), conf}. Torna {dies, setm, diu, cons, op:[{id,t,per,w,can,av}]}
 function data(p,x){const{c,nova,avui}=x,l=llista(p),s=d=>Math.floor(P.diff(p.start,d)/7),delta=s(nova)-s(c.d),dies=P.diff(c.d,nova),diu=[],op=[],de=qui(l,c.d),fi=l.at(-1)?.b,a=AF.de(p,c.id),comps=(x.comps||[]).map(y=>y.id===c.id?{...y,d:nova}:y);
  if(nova<avui)return{err:'La data nova ja ha passat.'};if(nova<p.start||nova>fi)return{err:'La data nova és fora del pla.'};if(!dies)return{err:'És la mateixa data.'};
  diu.push(`${cru(dies)===1?'1 dia':cru(dies)+' dies'} ${dies>0?'més tard':'abans'}. Queden ${P.diff(avui,nova)} dies fins a la competició.`);
  if(a?.f?.length){const S=(f,d)=>f.map((_,i)=>A.addDays(p.start,7*(s(d)-f.length+1+i))).filter(d=>d>=p.start);diu.push(`${a.heretat?'El pla hi té una reducció de metres que l’app hi va posar sola. Revisa-la. ':''}L’afinament va amb la competició: passa de les setmanes del ${S(a.f,c.d).map(curt).join(', ')} a les del ${S(a.f,nova).map(curt).join(', ')}.`)}else if(a)diu.push('El que has decidit per afinar va amb la competició. Mira si encara et serveix.');
  const ve=comps.filter(y=>y.id!==c.id&&['A','B'].includes(y.pr)&&y.d>=avui).map(y=>({y,n:P.diff(nova,y.d)})).sort((m,n)=>cru(m.n)-cru(n.n))[0];if(ve)diu.push(`${ve.y.t}, ${ve.y.pr}: ${ve.n===0?'queda el mateix dia':`queda ${cru(ve.n)===1?'1 dia':cru(ve.n)+' dies'} ${ve.n>0?'després':'abans'}`}.`);
  const posa=(id,t,n,q,per)=>{const w=mou(p,n,q,avui,de.n);if(!w||op.some(o=>o.w?.join()===w.join()))return;const r=abans(p,w,{comps:comps.filter(y=>y.id!==c.id),conf:x.conf,avui});op.push({id,t,per,w,can:r.can,av:avis(r)})};
  if(!delta)diu.push('És la mateixa setmana: cap cicle no s’ha de moure. Mira només els dies d’abans i de després.');
  else if(de){const pre=l.slice(0,de.n).filter(y=>y.k!=='transicio'&&y.b>=avui).at(-1),q=cru(delta);
   if(delta>0){if(pre)posa('abans',`Allarga «${pre.nom}» ${setm(q)}`,pre.n,delta,`«${de.nom}» es mou sencer amb la competició. Guanyes temps per al que es desenvolupa abans.`);posa('comp',`Allarga «${de.nom}» ${setm(q)}`,de.n,delta,`«${de.nom}» comença quan estava previst i dura més. Mira que no es faci llarg amb el mateix estímul.`)}
   else{if(pre)posa('abans',`Escurça «${pre.nom}» ${setm(q)}`,pre.n,delta,`«${de.nom}» es conserva sencer abans de la competició. Es perd temps de desenvolupament, i no es recupera posant més metres.`);posa('comp',`Escurça «${de.nom}» ${setm(q)}`,de.n,delta,`Es conserva tot el que hi ha abans. Queda menys temps per assajar la prova.`)}}
  op.push({id:'res',t:'Deixa els cicles com estan',per:'Canviar una data no obliga a canviar el pla. Mira si el que hi ha aquella setmana encara té sentit.',w:null,can:[],av:delta&&de&&qui(l,nova)&&qui(l,nova).n!==de.n?[`La competició quedaria dins de «${qui(l,nova).nom}».`]:[]});
  return{dies,setm:delta,diu,cons:CONSERVA,op:op.map((o,n)=>({...o,n}))}}
 // ——— Com respon el grup ———
 // x: {n, r:'si'|'mig'|'no', rs:{si,mig,no}, avui, comps, conf}. El que s'ha vist és del grup i de la tasca; no demostra cap adaptació.
 function resposta(p,x){const l=llista(p),c=l[x.n],{avui}=x,diu=[],op=[];if(!c)return{err:'Aquest cicle ja no és al pla.'};const t=x.rs||{},N=(t.si||0)+(t.mig||0)+(t.no||0),que=Math.max(0,Math.ceil((P.diff(avui,c.b)+1)/7));
  diu.push(N?`Has apuntat ${N===1?'1 resposta':N+' respostes'} en aquest cicle: ${[['si','s’ha vist'],['mig','a mitges'],['no','no s’ha vist']].filter(([k])=>t[k]).map(([k,n])=>`${n}, ${t[k]}`).join('; ')}.`:'En aquest cicle encara no has apuntat cap resposta. La decisió queda a criteri teu.',`El cicle acaba el ${curt(c.b)}${que>0?`: ${que===1?'és l’última setmana':`queden ${que} setmanes amb aquesta`}`:''}.`);
  const posa=(id,tt,q,per)=>{const w=mou(p,x.n,q,avui);if(!w)return;const r=abans(p,w,{comps:x.comps,conf:x.conf,avui});op.push({id,t:tt,per,w,can:r.can,av:avis(r)})};
  if(x.r==='si')posa('avanca','Acaba el cicle una setmana abans',-1,'El que buscaves ja es veu. El cicle següent comença abans i té més temps. Comprova-ho abans un altre dia: una sessió bona no ho demostra.');
  else posa('allarga','Dona-hi una setmana més',1,'El mateix objectiu, sense pujar metres. La setmana surt del cicle que ve després.');
  op.push({id:'tasca',t:x.r==='si'?'Mateix cicle, una tasca una mica més difícil':'Mateix cicle, una tasca més fàcil',per:x.r==='si'?'Un sol canvi: tram més llarg, menys descans o a més velocitat. Si es perd, torna enrere.':'Tram més curt, més descans o una sola consigna. Comprova abans si era la tasca, els dies que s’hi ha dedicat o com s’ha explicat.',w:null,can:[],av:[]},{id:'res',t:'No canviïs res encara',per:'Pots esperar a la revisió del cicle.',w:null,can:[],av:[]});
  return{diu,cons:CONSERVA,op:op.map((o,n)=>({...o,n}))}}
 // Posa les durades noves si el pla encara és el que es va mirar.
 const aplica=(p,o,vell)=>{if(!o.w)return true;if(vell&&p.m.map(x=>x.w).join()!==vell)return false;if(o.w.length!==p.m.length||o.w.some(x=>!(x>=1))||o.w.reduce((a,b)=>a+b,0)!==p.m.reduce((a,x)=>a+x.w,0))return false;p.m=p.m.map((x,n)=>({...x,w:o.w[n]}));return true};
 // Competicions amb prioritat que tenen una data diferent de la que tenien quan es va posar.
 const mogudes=(p,C,avui)=>C.filter(c=>{const v=p.pr[c.id]?.[2];return v?.d&&v.d!==c.d&&c.e>=avui&&p.pr[c.id][0]!=='X'}).map(c=>({id:c.id,t:c.t,de:p.pr[c.id][2].d,a:c.d}));
 // Dates que no lliguen: una competició que orienta un nivell i cau després que s'acabi, i una A sense cap setmana al darrere per revisar. Només ho diu.
 function coherencia(p,W,C,avui){const l=llista(p),o=[],fi=l.at(-1)?.b,nx=(id,nom,b)=>{const c=C.find(y=>y.id===id);if(c&&c.e>=avui&&c.d>b)o.push({id,t:`«${nom}» acaba el ${curt(b)} i orienta ${c.t}, que és el ${curt(c.d)}.`})};
  p.macs.forEach((n,i)=>{const q=l.filter((_,k)=>p.m[k].mac===i);if(q.length)for(const id of p.marc?.m?.[i]?.comp||[])nx(id,n,q.at(-1).b)});p.m.forEach((x,k)=>{for(const id of x.marc?.comp||[])nx(id,x.name,l[k].b)});
  for(const c of C)if(p.pr[c.id]?.[0]==='A'&&c.e>=avui&&P.diff(c.e,fi)<7)o.push({id:c.id,t:`Després de ${c.t} el pla s’acaba. No queda cap setmana per revisar-ho i fer la transició.`});
  return o}
 const api={coherencia,llista,qui,mou,data,resposta,aplica,mogudes,CONSERVA};if(nod)module.exports=api;else root.CICLES=api;
})(typeof self!=='undefined'?self:this);
