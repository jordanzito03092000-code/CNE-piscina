// Què estava previst i què s'ha fet, sèrie a sèrie. Càlculs purs, provats a scripts/test-compliment.cjs.
// Una adaptació que l'entrenador ha decidit no és un incompliment: es compta a part. I sense temps apuntats no es diu res.
(function(root){
 const C=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,TL=C.v('zones.tolerancia');
 const X=typeof module!=='undefined'&&module.exports?require('./serie.js'):root.CNE_SERIE,bo=t=>Number.isFinite(t)&&t>0;
 const TOL=z=>TL[z]??TL.altres;
 // A velocitat i als tests al màxim, anar més ràpid que la referència no és cap fallada.
 const rapidBe=set=>set.zone==='VEL'||!!set.max,compleix=(t,ob,set)=>{const d=t/ob-1,tol=TOL(set.zone)+1e-9;return d<=tol&&(d>=-tol||rapidBe(set))};
 // Repeticions dins del marge, sobre les programades. La zona és sempre la prescrita: el temps fet no la canvia.
 const dinsMarge=(ts,ob,set)=>bo(ob)?{dins:ts.filter(t=>bo(t)&&compleix(t,ob,set)).length,fetes:ts.filter(bo).length,prog:set.reps}:null;
 // set: {reps,dist,zone,kind,timed,rest,sendOff}. fet: {so,dur} de la sèrie. nedadors: [{id,ts:[],t}] amb t = ritme objectiu.
 // r: repeticions que tenia previstes aquell nedador, si el seu carril en fa menys. És una adaptació prevista: es compara amb les seves.
 // so: la sortida real del seu carril; cd: la prevista. d: metres de cada repetició, si l'entrenador ha dit que no eren els previstos.
 // manual: 'fet'|'mig'|'no' per a les sèries que no es cronometren. mot: {m:'adaptat'|'incident',t}
 function serie(set,{fet,nedadors=[],manual,mot,d}={}){const rp=n=>n.r||set.reps,mitja=l=>l.reduce((s,n)=>s+rp(n),0)/l.length,R=nedadors.length?mitja(nedadors):set.reps,prev=Math.round(R*set.dist),o={prev,prevD:prev,fet:null,reps:null,dev:null,rit:null,desc:null,int:'',dur:fet?.dur||null,durPrev:null,notes:[],mot:mot||null};
  let RA=R;if(new Set(nedadors.map(rp)).size>1||nedadors.some(n=>rp(n)<set.reps))o.adapt=1;
  if(set.timed&&nedadors.some(n=>n.ts.some(bo))){const amb=nedadors.map(n=>({...n,v:n.ts.filter(bo)})).filter(n=>n.v.length);
   RA=mitja(amb);o.prevD=Math.round(RA*set.dist);o.reps=amb.reduce((s,n)=>s+n.v.length,0)/amb.length;o.fet=Math.round(amb.reduce((s,n)=>s+n.v.length*(n.d||set.dist),0)/amb.length);
   const ob=amb.filter(n=>bo(n.t));if(ob.length){o.per=ob.map(n=>({id:n.id,mitjana:X.mean(n.v),t:n.t,dev:X.mean(n.v)/n.t-1,cv:X.cv(n.v),drop:X.drop(n.v),marge:dinsMarge(n.v,n.t,{...set,reps:rp(n)})}));o.dev=o.per.reduce((s,n)=>s+n.dev,0)/ob.length;
    const tol=TOL(set.zone);o.dins=o.per.filter(n=>compleix(n.mitjana,n.t,set)).length;const sobra=o.dev<-tol;o.rit=o.dev>tol?'lent':sobra&&!rapidBe(set)?'rapid':'be';if(sobra&&rapidBe(set))o.notes.push('Més ràpid que la referència: bé, si la tècnica s’ha mantingut');
    if(o.rit==='rapid')o.int='més alta';else if(o.rit==='lent')o.int='més baixa';else o.int='la prevista'}
   if(fet?.so){const mt=amb.reduce((s,n)=>s+X.mean(n.v),0)/amb.length;o.desc=amb.reduce((s,n)=>s+(n.so||fet.so),0)/amb.length-mt;const p=set.sendOff&&ob.length?ob.reduce((s,n)=>s+(n.cd||set.sendOff)-n.t,0)/ob.length:set.rest||null;o.descPrev=p;if(p>0&&Math.abs(o.desc-p)>Math.max(5,p*.25))o.notes.push(`Descans real de ${Math.round(o.desc)}" i n’hi havia ${Math.round(p)}" previstos`);
    o.durPrev=set.sendOff?set.sendOff*set.reps:null}}
  else if(manual)o.fet=manual==='no'?0:Math.round(R*(d||set.dist)/(manual==='mig'?2:1));
  const q=o.fet==null?null:o.fet/(RA*set.dist);o.pct=q==null?null:Math.round(q*100);
  if(o.fet!=null&&o.reps!=null&&o.reps<RA-.25)o.notes.unshift(`${String(Math.round(o.reps*10)/10).replace('.',',')} de ${String(Math.round(RA*10)/10).replace('.',',')} repeticions`);
  if(o.rit&&o.rit!=='be')o.notes.push(`Ritme ${Math.abs(o.dev*100).toFixed(1).replace('.',',')} % més ${o.rit==='lent'?'lent':'ràpid'} que l’objectiu`);
  const desv=q!=null&&(q<.9||q>1.1||o.rit&&o.rit!=='be'||o.notes.some(n=>/^Descans/.test(n)));
  o.estat=q==null?'sense':!desv?'complert':mot?.m==='adaptat'?'adaptat':mot?.m==='incident'?'incident':'desviat';return o}
 // Carril d'un nedador en una sèrie: {r,cd,so}. Buit si la sèrie no té carrils.
 const carril=(set,id)=>set.carr?.findIndex(f=>f.qui.includes(id))??-1;
 const delCarril=(c,i,id)=>{const n=carril(c.sets[i],id);return n<0?{}:{r:c.sets[i].carr[n].r,cd:c.sets[i].carr[n].cd,...(c.fet?.[i]?.sos?{so:c.fet[i].sos[n]}:{})}};
 // Metres d'un nedador. reg: repeticions amb temps. dit: el que l'entrenador ha dit que s'ha fet, sense cronometrar. desc: no se sap. prop és el que es proposa; el que no se sap no hi entra.
 function nedador(c,id){const o={prev:0,reg:0,dit:0,desc:0};c.sets.forEach((set,i)=>{const r=delCarril(c,i,id).r||set.reps,re=c.cnd?.[i],d=re?.per?.[id]?.d||re?.v?.d||set.dist,n=c.logs.filter(x=>x.si===i&&x.sw===id&&bo(x.t)).length,m=c.manual?.[i];o.prev+=r*set.dist;
   if(n){o.reg+=n*d;o.desc+=Math.max(0,r-n)*d}else if(m==='fet')o.dit+=r*d;else if(m==='mig')o.dit+=r*d/2;else if(m!=='no')o.desc+=r*d});
  for(const k in o)o[k]=Math.round(o[k]);o.prop=o.reg+o.dit;return o}
 // Resum per bloc i de tota la sessió. El percentatge només es fa amb les sèries que tenen dada.
 function sessio(c,{objectiu,duradaPrev}={}){const S=c.sets.map((set,i)=>({i,set,...serie(set,{fet:c.fet?.[i],manual:c.manual?.[i],mot:c.mot?.[i],d:c.cnd?.[i]?.v?.d,nedadors:c.present.map(id=>({id,...delCarril(c,i,id),d:c.cnd?.[i]?.per?.[id]?.d||c.cnd?.[i]?.v?.d,ts:c.logs.filter(x=>x.si===i&&x.sw===id).sort((a,b)=>a.rep-b.rep).map(x=>x.t),t:objectiu?.(id,set,i)}))})})),B=new Map();
  for(const s of S){const b=B.get(s.set.block)||B.set(s.set.block,{n:s.set.block,prev:0,ambDada:0,cob:0,fet:0,series:[]}).get(s.set.block);b.prev+=s.prev;b.series.push(s);if(s.fet!=null){b.ambDada+=s.prevD;b.cob+=s.prev;b.fet+=s.fet}}
  const T=[...B.values()],sum=k=>T.reduce((n,b)=>n+b[k],0),dur=c.endedAt&&c.startedAt?Math.round((c.endedAt-c.startedAt)/6e4):null;
  return{series:S,blocs:T.map(b=>({...b,pct:b.ambDada?Math.round(b.fet/b.ambDada*100):null})),prev:sum('prev'),ambDada:sum('ambDada'),fet:sum('fet'),pct:sum('ambDada')?Math.round(sum('fet')/sum('ambDada')*100):null,cobert:sum('prev')?Math.round(sum('cob')/sum('prev')*100):0,dur,durPrev:duradaPrev||null,
   n:Object.fromEntries(['complert','adaptat','incident','desviat','sense'].map(k=>[k,S.filter(s=>s.estat===k).length]))}}
 const api={serie,sessio,carril,delCarril,nedador,TOL,dinsMarge};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.COMPLIMENT=api;
})(typeof self!=='undefined'?self:this);
