// Com es llegeixen els temps d'una prova (dictàmens de Nereu del 2/1/2027: LAB v2.3 i v2.4). Coses diferents que no s'han de barrejar:
//  1. millor marca registrada   2. diferència amb la marca anterior   3. seqüència de les tres últimes   4. dispersió de les marques observades.
// Cap no demostra una adaptació. No es classifica el nedador (estable, en progressió, en regressió), no es preveu la marca següent
// i no es diu si un canvi supera la seva variabilitat: vuit marques al llarg de mesos no són l'error de mesura, i durant el creixement encara menys.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,MIN=CR.v('marques.curses');
 const mitja=l=>l.reduce((s,x)=>s+x,0)/l.length,cent=x=>Math.round(x*100);
 // l: curses de la MATEIXA prova i piscina, [{t,date}].
 function llegeix(l){l=l.filter(m=>m.t>0&&m.date).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);const n=l.length;if(!n)return null;
  const z=l[n-1],millor=l.reduce((x,m)=>m.t<x.t?m:x),o={n,l,millor,ultima:z,anterior:null,ultimes:null,dispersio:null};
  if(n>1){const a=l[n-2];o.anterior={marca:a,s:z.t-a.t,p:z.t/a.t-1}}
  // dir: -1 si cada temps és més baix que l'anterior, 1 si cada un és més alt, 0 si no van en una sola direcció.
  if(n>=MIN.direccio){const u=l.slice(-3),d=[cent(u[1].t)-cent(u[0].t),cent(u[2].t)-cent(u[1].t)];o.ultimes={l:u,dir:d.every(x=>x<0)?-1:d.every(x=>x>0)?1:0,s:u[2].t-u[0].t,p:u[2].t/u[0].t-1}}
  // Estadística descriptiva i prou. Amb menys curses no es mostra; amb aquestes, és un punt de partida exploratori.
  if(n>=MIN.dispersio){const t=l.map(m=>m.t),m=mitja(t);o.dispersio={n,min:Math.min(...t),max:Math.max(...t),mitjana:m,sd:Math.sqrt(t.reduce((s,x)=>s+(x-m)**2,0)/(n-1)),des:l[0].date,fins:z.date}}
  return o}
 const n1=v=>(Math.round(Math.abs(v)*1000)/10).toFixed(1).replace('.',',')+' %',s2=v=>Math.abs(v).toFixed(2).replace('.',',')+' s',igual=s=>Math.abs(s)<.005;
 const TXT={
  ultimes:x=>x.dir?`en les últimes tres curses comparables s’observen temps progressivament més ${x.dir<0?'baixos':'alts'} (${s2(x.s)}, ${n1(x.p)})`:'en les últimes tres curses comparables els temps no baixen ni pugen de manera seguida',
  anterior:x=>igual(x.s)?'la mateixa marca que l’anterior':`${s2(x.s)} més ${x.s<0?'ràpida':'lenta'} que l’anterior (${n1(x.p)})`,
  dispersio:x=>`Entre la més ràpida i la més lenta de ${x.n} curses hi ha ${s2(x.max-x.min)}. Descriu les marques observades: no és l’error de mesura ni diu si l’últim canvi surt del que és normal en ell`,
  poques:'Encara no hi ha prou informació per establir si reflecteixen una adaptació sostinguda',
  nota:'Un temps més ràpid no demostra sol una adaptació física: també hi compten la sortida, els viratges, la piscina, la competició, l’aprenentatge i el creixement'};
 const api={llegeix,TXT,MIN};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DIFERENCIA=api;
})(typeof self!=='undefined'?self:this);
