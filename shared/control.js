// Tests de control: protocols amb condicions fixes. Dos tests només es comparen si les condicions són idèntiques.
// Càlculs purs, provats a scripts/test-control.cjs.
(function(root){
 const X=typeof module!=='undefined'&&module.exports?require('./serie.js'):root.CNE_SERIE,bo=t=>Number.isFinite(t)&&t>0;
 // cd: sortida proposada en segons (es pot canviar abans de començar, i llavors és un altre test). des: 'paret' o 'podi'. tipus: què mira.
 const PROTOCOLS=[
  {id:'mrp-16x50',n:'16×50 a millor ritme mitjà',r:16,d:50,cd:75,des:'paret',tipus:'regular',z:'RP',nota:'Tria el ritme més ràpid que puguis repetir 16 vegades',nv:3},
  {id:'max-6x100',n:'6×100 al màxim',r:6,d:100,cd:180,des:'paret',tipus:'maxim',z:'VO2',nota:'Totes al màxim. No guardis per al final',nv:3},
  {id:'vel-12x25',n:'12×25 de velocitat',r:12,d:25,cd:75,des:'paret',tipus:'maxim',z:'VEL',nota:'Al màxim, amb descans parat',nv:2},
  {id:'control-400',n:'400 de control',r:1,d:400,cd:0,des:'paret',tipus:'unic',z:'AEI',nota:'Tan ràpid com puguis mantenir de principi a final',nv:2},
  {id:'regular-10x100',n:'10×100 aeròbic regular',r:10,d:100,cd:110,des:'paret',tipus:'regular',z:'AEM',nota:'Totes iguals. Compta la regularitat, no la velocitat',nv:2},
  {id:'estil-8x50',n:'8×50 de l’estil principal',r:8,d:50,cd:90,des:'paret',tipus:'regular',z:'RP',nota:'Mateix temps i mateixes braçades a cada una',nv:2}];
 const CAMPS=['p','r','d','st','pool','cd','des','mat'],firma=c=>CAMPS.map(k=>k==='mat'?[...(c.mat||[])].sort().join('+'):c[k]??'').join('|');
 const mediana=l=>{const a=l.filter(bo).sort((x,y)=>x-y),n=a.length;return n?n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2:NaN};
 function resum(t){const v=t.ts.filter(bo),m=X.mean(v),cv=X.cv(v);return{n:v.length,complet:v.length===t.c.r,millor:v.length?Math.min(...v):NaN,pitjor:v.length?Math.max(...v):NaN,mitjana:m,mediana:mediana(v),sd:cv*m,cv,perdua:X.drop(v),obj:bo(t.obj)&&v.length?m/t.obj-1:NaN}}
 // Si s'ha complert el protocol ho diu l'entrenador en acabar, o més tard si se'n recorda. t.prots només creix: {ok:1|0, des:[codis], nota, at, per}; val l'última.
 // Triar les condicions abans de començar no és confirmar que s'han complert.
 const DESV={mat:'Un altre material',sor:'Una altra sortida',desc:'Un altre descans',con:'No ha seguit la consigna',crono:'Problema amb el crono',alt:'Una altra cosa'};
 const prot=t=>(t.prots||[]).at(-1)||null;
 // Validesa del test: 'valid' (confirmat i complet), 'incomplet' (confirmat, però falten repeticions), 'desviat' o 'pendent' (ningú ho ha confirmat).
 const validesa=t=>{const p=prot(t);return!p?'pendent':!p.ok?'desviat':t.ts.filter(bo).length===t.c.r?'valid':'incomplet'};
 // Una altra cosa és si les seves repeticions poden servir per calibrar una zona. Un test màxim és una referència de rendiment, no un ritme de zona.
 // 'si', 'pendent' (falta confirmar el protocol) o 'no' (esforç màxim, protocol desconegut o amb desviacions).
 const calibrable=t=>{const p=prot(t);return PROTOCOLS.find(x=>x.id===t.c?.p)?.tipus!=='regular'||p&&!p.ok?'no':p?'si':'pendent'};
 // Què s'ha de mirar segons el tipus: al test màxim, la mitjana i la pèrdua; al regular, la mitjana amb la variabilitat; a l'únic, el temps.
 function evolucio(l){const G=new Map();for(const t of l.filter(t=>t.ts.some(bo)).sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(b.id)))(G.get(firma(t.c))||G.set(firma(t.c),[]).get(firma(t.c))).push({...t,s:resum(t)});
  return[...G.values()].map(g=>{// Un test amb desviacions es conserva i es veu, però no es compara. Si en falta confirmar algun dels dos, el canvi és provisional.
   const a=g[0],b=g.at(-1),ok=g.filter(t=>t.s.complet&&validesa(t)!=='desviat'),u=ok.at(-1),p=ok.at(-2);return{c:b.c,tests:g,canvi:u&&p?u.s.mitjana/p.s.mitjana-1:null,total:ok.length>1?u.s.mitjana/ok[0].s.mitjana-1:null,complets:ok.length,ult:u||null,ant:p||null,provisional:!!(u&&p)&&(validesa(u)!=='valid'||validesa(p)!=='valid'),
   // Amb un sol canvi més petit que la variació pròpia del test, no es pot dir que hagi millorat ni empitjorat.
   segur:u&&p?Math.abs(u.s.mitjana-p.s.mitjana)>Math.max(u.s.sd||0,p.s.sd||0)/Math.sqrt(Math.max(1,u.s.n))*2:false}}).sort((x,y)=>y.tests.at(-1).date.localeCompare(x.tests.at(-1).date))}
 const comparables=(a,b)=>firma(a.c)===firma(b.c);
 const difer=(a,b)=>CAMPS.filter(k=>JSON.stringify(k==='mat'?[...(a.mat||[])].sort():a[k]??'')!==JSON.stringify(k==='mat'?[...(b.mat||[])].sort():b[k]??''));
 const api={PROTOCOLS,DESV,prot,validesa,calibrable,firma,resum,mediana,evolucio,comparables,difer};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CONTROL=api;
})(typeof self!=='undefined'?self:this);
