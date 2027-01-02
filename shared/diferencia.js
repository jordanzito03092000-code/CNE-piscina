// Com es llegeixen els temps d'una prova. Quatre coses diferents que no s'han de barrejar (dictamen de Nereu del 2/1/2027):
//  1. millor marca registrada   2. diferència amb la marca anterior   3. tendència de la temporada   4. canvi que supera el que varien les seves curses.
// Cap llindar universal: la 4 només surt si el nedador té prou curses per estimar la SEVA variació. Si no, es diu que no se sap.
// Cap de les quatre demostra una adaptació física: també hi compten la sortida, els viratges, la piscina, la competició i el creixement.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,MIN=CR.v('marques.curses');
 // Valor de t al 95 % (dues cues) per als graus de llibertat d'1 a 30. És estadística, no criteri d'entrenador.
 const T95=[12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.16,2.145,2.131,2.12,2.11,2.101,2.093,2.086,2.08,2.074,2.069,2.064,2.06,2.056,2.052,2.048,2.045,2.042];
 const mitja=l=>l.reduce((s,x)=>s+x,0)/l.length;
 // l: curses de la MATEIXA prova i piscina, [{t,date}].
 function llegeix(l){l=l.filter(m=>m.t>0&&m.date).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);const n=l.length;if(!n)return null;
  const z=l[n-1],millor=l.reduce((x,m)=>m.t<x.t?m:x),o={n,l,millor,ultima:z,anterior:null,tendencia:null,variacio:null};
  if(n>1){const a=l[n-2];o.anterior={marca:a,s:z.t-a.t,p:z.t/a.t-1}}
  if(n>=MIN.tendencia){const k=Math.floor(n/2),a=mitja(l.slice(0,k).map(m=>m.t)),b=mitja(l.slice(-k).map(m=>m.t));o.tendencia={k,s:b-a,p:b/a-1}}
  // La variació es calcula amb els canvis d'una cursa a la següent, sense comptar l'últim, que és el que es vol jutjar.
  if(n>=MIN.variacio){const d=[];for(let i=1;i<n-1;i++)d.push(Math.log(l[i].t/l[i-1].t));const m=mitja(d),sd=Math.sqrt(d.reduce((s,x)=>s+(x-m)**2,0)/(d.length-1)),
   marge=Math.max(.01/z.t,T95[Math.min(d.length-1,30)-1]*sd*Math.sqrt(1+1/d.length)),c=Math.log(z.t/l[n-2].t);o.variacio={marge:Math.exp(marge)-1,supera:Math.abs(c)>marge,curses:n-1}}
  return o}
 const n1=v=>(Math.round(Math.abs(v)*1000)/10).toFixed(1).replace('.',',')+' %',s2=v=>Math.abs(v).toFixed(2).replace('.',',')+' s',igual=s=>Math.abs(s)<.005;
 const TXT={
  tendencia:x=>igual(x.s)?'les últimes curses són iguals que les primeres, de mitjana':`les últimes curses són ${s2(x.s)} més ${x.s<0?'ràpides':'lentes'} que les primeres, de mitjana (${n1(x.p)})`,
  anterior:x=>igual(x.s)?'la mateixa marca que l’anterior':`${s2(x.s)} més ${x.s<0?'ràpida':'lenta'} que l’anterior (${n1(x.p)})`,
  variacio:o=>o.variacio?o.variacio.supera?`L’últim canvi supera el que acostumen a variar les seves curses (estimat amb ${o.variacio.curses})`:`L’últim canvi entra dins del que acostumen a variar les seves curses (estimat amb ${o.variacio.curses})`:`Per saber si un canvi supera la seva variació normal calen ${MIN.variacio} curses de la mateixa prova i piscina, i en té ${o.n}`,
  nota:'Un temps més ràpid no demostra sol una adaptació física: també hi compten la sortida, els viratges, la piscina, la competició i el creixement'};
 const api={llegeix,TXT,MIN};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DIFERENCIA=api;
})(typeof self!=='undefined'?self:this);
