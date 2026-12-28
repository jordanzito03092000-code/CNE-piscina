// Quines proves convé que nedi cadascú en una competició: mínimes a tocar, marques que cal repetir, última ocasió abans
// que tanqui el termini, el que vol nedar, proves sense marca i descans entre proves. És una proposta: decideix l'entrenador.
// Càlculs purs (sense pantalla ni xarxa). Provats a scripts/test-tria.cjs.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,CAMI=CR.v('comp.cami');
 const C=typeof module!=='undefined'&&module.exports?require('./classif.js'):root.CLASSIF;
 const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),clau=ev=>ev.dist+'|'+(ev.stroke||ev.name);
 const pot=(ev,s)=>!ev.relay&&(ev.sex==='X'||!s.sex||ev.sex===s.sex)&&ev.years.some(([a,b])=>(a==null||s.year>=a)&&s.year<=b);
 const individuals=(e,s)=>(e.program?.events||[]).filter(v=>pot(v,s)).filter((v,i,l)=>l.findIndex(w=>clau(w)===clau(v))===i);
 // Límit que diu la normativa per a la categoria i la jornada. Si no en diu cap, en proposem fins a 3 (criteri de l'app, no del reglament).
 function limit(e,cat){const c=fold(cat),j=(e.title.match(/^(\d+)\s*ª/)||[])[1];
  for(const l of e.program?.limits||[]){const[cap,...r]=l.split(':'),t=fold(r.join(':'));if(!c||fold(cap).slice(0,5)!==c.slice(0,5))continue;const m=t.match(/maxim de (\d+) proves/);if(!m)continue;
   const js=t.match(/jornad(?:a|es) ([\d, i]+)/);if(js&&!(js[1].match(/\d+/g)||[]).includes(j))continue;return{n:+m[1],norma:true}}
  return{n:CR.v('comp.proves'),norma:false}}
 // Blocs del programa: noies i nois de la mateixa prova van junts. Entre dues proves, com més blocs, més descans.
 function blocs(e){let i=-1,ant='';const o={};for(const v of e.program?.events||[]){const k=clau(v)+v.relay;if(k!==ant){i++;ant=k}o[v.n]={i,llarg:!v.relay&&v.dist>=400}}return o}
 function entremig(B,a,b){const x=B[a].i,y=B[b].i,lo=Math.min(x,y),hi=Math.max(x,y),vist=new Set();let n=0;for(const q of Object.values(B))if(q.i>lo&&q.i<hi&&!vist.has(q.i)){vist.add(q.i);n+=q.llarg?2:1}return n}
 // s: {id,year,sex,cat}. o: {marques:[{d,st,pool,t,date}], sets, prefs:{clau:'v'|'i'|'n'}, objectiu:(d,st)=>t, properes:[competicions amb programa posteriors], pool}
 // Torna {proves:[{ev,punts,motius:[{k,t}],tria}], n, limit, justes:[[ev,ev]]}. k: 'data' repetir · 'prop' a prop · 'ultima' · 'vol' · 'nova' · 'objectiu' · 'ok' ja té el temps · 'no' prefereix no
 function proposa(e,s,o){const pool=C.p2(o.pool||'25'),ind=individuals(e,s),B=blocs(e),lim=limit(e,s.cat),gran=!['Prebenjamí','Benjamí'].includes(s.cat);
  const mira=!gran?[]:(o.sets||[]).filter(t=>t.date>=e.start&&C.vigent(t,e.start)).map(t=>({t,c:C.col(t,s)})).filter(x=>x.c>=0);
  const estils=new Set((o.marques||[]).filter(m=>m.t>0).map(m=>m.st));
  // Els petits i alevins han de tocar-ho tot; a infantil, com a molt una de nova; júnior i absolut ja s'especialitzen i no se'ls n'afegeix.
  const nova={'Prebenjamí':1,'Benjamí':1,'Aleví':.7,Infantil:.5}[s.cat]||0,es=(x,k)=>x.motius.some(m=>m.k===k);
  const X=ind.map(ev=>{const d=ev.dist,st=ev.stroke,k=clau(ev),ms=(o.marques||[]).filter(m=>+m.d===d&&m.st===st&&m.t>0),aqui=ms.filter(m=>C.p2(m.pool)===pool),motius=[];let punts=0;
   const pf=o.prefs?.[k];let millor=null;
   for(const{t,c}of mira){const min=t.times[pool]?.[k]?.[c];if(min==null)continue;const propia=t.cat===s.cat?1:.6;
    const r=C.mira(t,s,ms).files.find(x=>x.k===k);if(!r)continue;if(r.estat==='ok'){if(!millor)millor={q:0,k:'ok',t,min};continue}
    const b=aqui.length?Math.min(...aqui.map(m=>m.t)):null,ra=b?b/min:null,fet=r.estat==='data';if(!fet&&(ra==null||ra>(propia===1?CAMI:C.APROP)))continue;
    const ultima=!(o.properes||[]).some(p=>p.start>e.start&&p.start<=t.to&&individuals(p,s).some(w=>clau(w)===k));
    const q=propia*((fet?3.4:ra<=C.APROP?3:1.2)+(ultima?1.4:0));if(!millor||q>millor.q)millor={q,k:fet?'data':ra<=C.APROP?'prop':'cami',t,min,b,ultima,falta:b?Math.max(0,Math.round((b-min)*100)/100):null,vell:fet?{t:r.t,date:r.date,pool:r.pool}:null}}
   if(millor){punts+=millor.q;motius.push({k:millor.k,set:millor.t,min:millor.min,falta:millor.falta,vell:millor.vell,b:millor.b});if(millor.q&&millor.ultima)motius.push({k:'ultima',set:millor.t})}
   const g=o.objectiu?.(d,st),b=aqui.length?Math.min(...aqui.map(m=>m.t)):null;if(g&&b&&b>g){punts+=.8;motius.push({k:'objectiu',t:g,falta:Math.round((b-g)*100)/100})}
   if(pf==='v'){punts+=2;motius.push({k:'vol'})}
   if(!ms.length){punts+=nova*(st&&!estils.has(st)?1.4:1);motius.push({k:'nova',estil:!!st&&!estils.has(st)})}
   if(pf==='n'){punts-=6;motius.push({k:'no'})}
   return{ev,punts:Math.round(punts*100)/100,motius,marca:b,altra:b==null&&ms.length?Math.min(...ms.map(m=>m.t)):null}});
  // Tria el grup de proves amb més valor: resta si van massa seguides o si n'hi ha dues de molt llargues, i suma una mica si toca més d'un estil.
  // Amb mínimes a tocar no s'omple el programa: es proposen les que tenen un motiu; als petits, fins a tres per tocar-ho tot.
  const c=X.filter(x=>x.punts>0).sort((a,b)=>b.punts-a.punts||a.ev.n-b.ev.n).slice(0,14),N=Math.min(lim.n,3);let best=[],bv=0;
  const val=l=>{let v=l.reduce((a,x)=>a+x.punts,0)-.35*Math.max(0,l.length-1);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const m=entremig(B,l[i].ev.n,l[j].ev.n),dur=Math.max(l[i].ev.dist,l[j].ev.dist)>50;v-=m<1?dur?2.6:1.4:m<2&&dur?.8:0;if(l[i].ev.dist>=400&&l[j].ev.dist>=400)v-=1.5;if(l[i].ev.stroke!==l[j].ev.stroke)v+=.3}if(s.cat==='Infantil')v-=.8*Math.max(0,l.filter(x=>es(x,'nova')&&!es(x,'vol')).length-1);return v};
  (function va(i,l){if(l.length){const v=val(l);if(v>bv+1e-9){bv=v;best=l}}if(l.length===N)return;for(let j=i;j<c.length;j++)va(j+1,[...l,c[j]])})(0,[]);
  const T=new Set(best.map(x=>x.ev.n));
  return{proves:X.map(x=>({...x,tria:T.has(x.ev.n)})),limit:lim,justes:justes(e,[...T])}}
 // Parelles amb poc descans (cap o una sola prova entremig), per avisar quan l'entrenador canvia la tria.
 function justes(e,ns){const B=blocs(e),E=e.program.events,o=[];const l=ns.filter(n=>B[n]).sort((a,b)=>a-b);for(let i=1;i<l.length;i++){const m=entremig(B,l[i-1],l[i]);if(m<1||m<2&&Math.max(...[l[i-1],l[i]].map(n=>E.find(v=>v.n===n).dist))>50)o.push([E.find(v=>v.n===l[i-1]),E.find(v=>v.n===l[i]),m])}return o}
 const api={proposa,limit,individuals,justes,clau};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TRIA=api;
})(typeof self!=='undefined'?self:this);
