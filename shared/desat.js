// Com es desa la planificació: el pla del grup en una fila i els entrenaments de cada setmana en una altra. Càlculs purs, provats a scripts/test-desat.cjs.
// Abans tots els entrenaments anaven dins de la fila del pla i, a partir d'uns dos mesos, el servidor la rebutjava per massa gran.
(function(root){
 const N=typeof module!=='undefined'&&module.exports,J=N?require('./junta.js'):root.JUNTA,A=N?require('./assist.js'):root.ASSIST;
 const LOCALS=['dirty','srv','v','h','vell'];
 const monday=d=>A.addDays(d,-A.wd(d)),idS=(g,mon)=>g+'~'+mon,llegeixId=id=>{const m=String(id).match(/^(.+)~(\d{4}-\d\d-\d\d)$/);return m?{g:m[1],mon:m[2]}:null};
 const resum=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31+c)>>>0}return a.toString(36)+b.toString(36)+t.length.toString(36)};
 // Un entrenament no es modifica mai: cada canvi en fa un de nou. Per això el resum es pot guardar.
 const vist=new WeakMap(),empremta=x=>{if(x==null)return undefined;let h=vist.get(x);if(!h)vist.set(x,h=resum(J.canon(JSON.parse(JSON.stringify(x)))));return h};
 // El pla sense entrenaments (cos) i els entrenaments per «dia|categoria».
 function separa(p){const cos={},ses={};for(const[k,v]of Object.entries(p))if(!LOCALS.includes(k)&&k!=='days')cos[k]=v;
  if(p.days){cos.days={};for(const[d,o]of Object.entries(p.days)){const{ses:s,...r}=o;if(Object.keys(r).length)cos.days[d]=r;for(const[c,x]of Object.entries(s||{}))ses[d+'|'+c]=x}}return{cos,ses}}
 const parteix=k=>{const i=k.indexOf('|');return[k.slice(0,i),k.slice(i+1)]};
 // Posa (o treu, si és null) un entrenament a un pla.
 function posa(p,k,s){const[d,c]=parteix(k);p.days??={};if(s)(p.days[d]??={}).ses={...p.days[d].ses,[c]:s};else if(p.days[d]?.ses){const o={...p.days[d],ses:{...p.days[d].ses}};delete o.ses[c];if(!Object.keys(o.ses).length)delete o.ses;if(Object.keys(o).length)p.days[d]=o;else delete p.days[d]}}
 const ajunta=(cos,ses)=>{const p=JSON.parse(JSON.stringify(cos));for(const[k,s]of Object.entries(ses))posa(p,k,s);return p};
 const deSetmana=(p,mon)=>{const o={};for(let n=0;n<7;n++){const d=A.addDays(mon,n);for(const[c,s]of Object.entries(p?.days?.[d]?.ses||{}))o[d+'|'+c]=s}return o};
 const setmanes=p=>[...new Set(Object.entries(p?.days||{}).filter(([,o])=>o.ses).map(([d])=>monday(d)))];
 const empremtes=e=>Object.fromEntries(Object.entries(e).map(([k,s])=>[k,empremta(s)]));
 const iguals=(a={},b={})=>{const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>a[x]===b[x])};
 // La fila d'una setmana. «deleted» fa que cap pantalla, ni una versió anterior de l'app, la prengui per un pla.
 const fila=(g,mon,e)=>{const ses={};for(const[k,s]of Object.entries(e)){const[d,c]=parteix(k);(ses[d]??={})[c]=s}return{id:idS(g,mon),deleted:true,de:g,set:mon,ses}};
 const deFila=f=>{const o={};for(const[d,l]of Object.entries(f?.ses||{}))for(const[c,s]of Object.entries(l))if(s)o[d+'|'+c]=s;return o};
 // Tres versions: la d'aquí, l'última que tots dos tenien (empremtes) i la del servidor. Si només un l'ha tocat, val el seu canvi.
 // Si l'han tocat tots dos, queda la d'aquí i la de l'altre es guarda a conf perquè l'entrenador triï.
 function fusiona(aqui,base={},serv){const v={},conf={};for(const k of new Set([...Object.keys(aqui),...Object.keys(serv)])){const a=empremta(aqui[k]),s=empremta(serv[k]),b=base[k];
   if(a===s||s===b)v[k]=aqui[k];else if(a===b)v[k]=serv[k];else{v[k]=aqui[k];conf[k]=serv[k]??null}if(!v[k])delete v[k]}return{v,conf}}
 // Quines setmanes es guarden senceres al mòbil. De les altres en queda el resum i es tornen a baixar quan s'obren.
 const FINESTRA=[8,8],dins=(mon,avui,[a,b]=FINESTRA)=>{const m=monday(avui);return mon>=A.addDays(m,-7*a)&&mon<=A.addDays(m,7*b)};
 // El motiu d'un error del servidor, en paraules.
 const motiu=e=>{const t=(e?.code||'')+' '+(e?.message||'');return/23514|check constraint/.test(t)?'és massa gran per desar-la':/42501|row-level|NOMES_|permission/i.test(t)?'aquest compte no hi té permís':'el servidor no l’ha acceptada'};
 const xarxa=e=>/fetch|network|load failed|timeout|offline/i.test(e?.message||'');
 const api={monday,idS,llegeixId,empremta,separa,posa,ajunta,deSetmana,setmanes,empremtes,iguals,fila,deFila,fusiona,parteix,FINESTRA,dins,motiu,xarxa};
 if(N)module.exports=api;else root.DESAT=api;
})(typeof self!=='undefined'?self:this);
