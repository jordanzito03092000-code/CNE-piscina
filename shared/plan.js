// Planificació de temporada: càlculs purs (sense pantalla ni xarxa). Provats a scripts/test-plan.cjs.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,PF=typeof module!=='undefined'&&module.exports?require('./pla-fisic.js'):root.PLA_FISIC,PR=CR.v('pla.progressio');
 const A=typeof module!=='undefined'&&module.exports?require('./assist.js'):root.ASSIST,{addDays:add,wd}=A;
 const num=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5},diff=(a,b)=>num(b)-num(a);
 const monday=s=>add(s,-wd(s));
 // Com es reparteix el volum dins d'un cicle. Res obliga a fer 3+1: es tria a cada cicle.
 const PT={estable:['Estable',PR.estable],prog:['Puja a poc a poc',null],p21:['2 de càrrega i 1 suau',PR.p21],p31:['3 de càrrega i 1 suau',PR.p31]};
 // Afinament: només el que ha decidit l'entrenador a cada competició (afinament.js). La lletra A no redueix res.
 const AF=typeof module!=='undefined'&&module.exports?require('./afinament.js'):root.AFINAMENT;
 // Percentatge de metres per zona (AEL, AEM, AEI, VO2, RP) segons el tipus principal de la sessió, i duresa prevista.
 const ZD=CR.v('pla.zones'),ZR=CR.v('pla.duresa');
 const SH=[.19,.21,.2,.21,.19,.2,.19];
 const TD={base:[['Tècnica i aeròbic lleuger','AEL','Mobilitat i tronc, 15 min'],['Aeròbic mitjà, sèries de 200 i 400','AEM',''],['Cames i tècnica d’estils','AEL','Mobilitat i tronc, 15 min'],['Aeròbic intens, sèries de 100','AEI',''],['Velocitat curta i viratges','RP','Salts i coordinació, 10 min']],
  especific:[['Tècnica i aeròbic lleuger','AEL','Força amb el pes del cos, 20 min'],['VO₂, sèries de 100 i 200','VO2',''],['Estils i cames','AEM','Mobilitat, 10 min'],['Ritme de prova trencat','RP',''],['Aeròbic mitjà i subaquàtic','AEM','Salts i coordinació, 10 min']],
  competicio:[['Recuperació i tècnica','AEL','Mobilitat, 10 min'],['Ritme de prova, descans llarg','RP',''],['Aeròbic mitjà curt','AEM',''],['VO₂ curt','VO2',''],['Sortides, viratges i arribades','RP','Mobilitat, 10 min']],
  tecnica:[['Crol: posició del cos i respiració','AEL','Jocs de mobilitat, 10 min'],['Esquena i viratges','AEL',''],['Aeròbic amb canvis d’estil','AEM','Coordinació, 10 min'],['Braça i papallona','AEL',''],['Sortides, viratges i velocitat curta','RP','']],
  transicio:[['Neda suau, estil lliure','AEL',''],['Jocs i relleus','AEL',''],['Neda suau','AEL',''],['Jocs i relleus','AEL',''],['Lliure','AEL','']]};

 // comps: [{id,d,e,t}]. Retorna una fila per setmana amb els km ja afinats (auto) i els que mana l'entrenador (km).
 function weeks(p,comps){const o=[];
  p.m.forEach((m,mi)=>{for(let j=0;j<m.w;j++){const q=PT[m.pt]||PT.estable,f=q[1]?q[1][j%q[1].length]:m.w>1?.85+.2*j/(m.w-1):1;o.push({i:o.length,m,mi,j,f,t:1})}});
  for(const c of comps){const x=p.pr[c.id];if(!x||x[0]==='X')continue;const w=Math.floor(diff(p.start,c.d)/7),ft=AF.de(p,c.id)?.f||[];ft.forEach((f,k)=>{const y=o[w-ft.length+1+k];if(y&&y.m.k!=='transicio'&&f<y.t){y.t=f;y.a=c}})}
  for(const y of o){y.mon=add(p.start,7*y.i);y.auto=Math.round(y.m.km*y.f*y.t*2)/2;y.km=p.over[y.mon]??y.auto}
  return o}
 // ctx.dies(d): dies de la setmana que s'entrena (0 = dilluns). ctx.min(d): minuts de l'horari, o null.
 function day(p,W,comps,d,ctx){const i=Math.floor(diff(p.start,d)/7),w=W[i],n=wd(d);if(!w)return null;
  const Q=comps.filter(c=>p.pr[c.id]?.[0]==='A'),cu=x=>Q.some(c=>c.d<=x&&c.e>=x),o=p.days[d]||{};
  if(cu(d))return null;const dies=ctx.dies(d);if(!dies.includes(n))return null;
  // Dos dies abans, suau; el dia abans, activació curta. Només si l'entrenador ho ha triat (u), sigui quina sigui la lletra. Els metres no es toquen, tret dels plans antics.
  const U=comps.filter(c=>'ABC'.includes(p.pr[c.id]?.[0]||'-')).map(c=>({d:c.d,a:AF.de(p,c.id)})).filter(c=>c.a?.u),ab=(x,k)=>U.find(c=>c.d===add(x,k));
  const t=ab(d,1)?['Activació curta i sortides','RP','Mobilitat, 10 min']:ab(d,2)?['Recuperació i tècnica','AEL','']:TD[w.m.k][dies.length>4?n%5:Math.min(4,n)];
  const pes=k=>{const x=add(w.mon,k);return SH[k]*(cu(x)?0:ab(x,1)?.a.w?.65:ab(x,2)?.a.w?.9:1)},T=dies.reduce((s,k)=>s+pes(k),0)||1,z=o.z||t[1];
  const base=ctx.min(d)||p.min||90;
  return{d,n,w,off:!!o.off,m:o.off?0:o.m??Math.round(w.km*10*pes(n)/T)*100,min:o.off?0:o.min??Math.round(base*Math.min(1,.62+.38*w.t)*(w.m.k==='transicio'?.6:1)/5)*5,z,r:o.r??ZR[z],t:o.t??t[0],dry:o.dry??PF.text(w.m,n)??t[2],lib:o.lib||null,ed:Object.keys(o).some(k=>!['ses','fo','jor'].includes(k))}}
 // Pla i fet. fets: {dia:{m,min,no}}; m null = llista sense metres. Els dies sense dades queden fora dels dos costats.
 function compare(ds,fets,avui){const pas=ds.filter(x=>x.d<avui&&!x.off&&x.m!==0),ok=pas.filter(x=>fets[x.d]&&fets[x.d].m!=null);
  return{pm:ok.reduce((s,x)=>s+x.m,0),fm:ok.reduce((s,x)=>s+fets[x.d].m,0),n:ok.length,falten:pas.length-ok.length}}
 // Metres d'un dia. Si hi ha entrenaments posats, manen ells; les categories que encara no en tenen compten pel cicle i queden com a estimades.
 // parts: [{id,cat,n,pct,ses:{m,z,st}|null}], n = nedadors. El dia és la mitjana per nedador. m0 és l'objectiu del cicle o el que ha posat l'entrenador.
 function real(x,parts){if(!x)return x;const o={...x,m0:x.m,font:'cicle',parts:[],mse:0,mes:x.m};if(x.off||!parts.some(q=>q.ses))return o;
  const T=parts.reduce((s,q)=>s+(q.n||0),0),w=q=>T?(q.n||0)/T:1/parts.length;o.parts=parts.map(q=>({id:q.id,cat:q.cat,n:q.n,m:q.ses?q.ses.m:Math.round(x.m*(q.pct??100)/1000)*10,ses:!!q.ses}));
  o.mse=0;o.mes=0;o.zs={};o.st={};parts.forEach((q,i)=>{if(!q.ses){o.mes+=o.parts[i].m*w(q);return}o.mse+=q.ses.m*w(q);for(const[k,f]of[['zs','z'],['st','st']])for(const[a,v]of Object.entries(q.ses[f]||{}))o[k][a]=(o[k][a]||0)+v*w(q)});
  o.m=Math.round(o.mse+o.mes);o.font=parts.every(q=>q.ses)?'sessio':'mixt';return o}
 // Hi afegeix els metres d'una altra sessió del mateix dia. Només compta el que hi ha posat: una segona sessió sense entrenament no s'estima.
 function afegeix(y,parts){if(!y||!parts.some(q=>q.ses))return y;const e=real({...y,m:0},parts),zs={...y.zs},st={...y.st};for(const[a,b]of[[zs,e.zs],[st,e.st]])for(const[k,v]of Object.entries(b||{}))a[k]=(a[k]||0)+v;
  return{...y,m:y.m+e.m,mse:y.mse+e.mse,zs,st,font:y.mes?'mixt':'sessio',parts:(y.parts.length?y.parts:parts.map(q=>({id:q.id,cat:q.cat,n:q.n,m:0,ses:true}))).map(q=>({...q,m:q.m+(e.parts.find(z=>z.id===q.id)?.m||0)}))}}
 // Zones i estils: a part el que surt dels entrenaments posats i el que s'estima pel tipus de dia.
 const zones=ds=>{const r={ses:{},st:{},est:[0,0,0,0,0],mse:0,mes:0};for(const x of ds){if(x.off)continue;const e=x.mes??x.m;r.mse+=x.mse||0;r.mes+=e;ZD[x.z].forEach((q,i)=>r.est[i]+=e*q/100);for(const[k,t]of[['zs',r.ses],['st',r.st]])for(const[a,v]of Object.entries(x[k]||{}))t[a]=(t[a]||0)+v}return r};

 // Proposta de cicles a partir de la durada i de les competicions A. És un punt de partida: tot es pot canviar.
 const G={base:['Base','Fer créixer la base aeròbica sense perdre velocitat curta.','p31',1],especific:['Específic','Acostar les sèries al ritme de les proves.','p31',1.05],competicio:['Competició','Arribar fresc i amb la cursa assajada.','estable',.9],transicio:['Setmana de descans','Recuperar-se i nedar per gust.','estable',.5]};
 const FOC=[['Crol i esquena','Cos alineat i respiració als dos costats.'],['Viratges i sortides','Viratge complet i batecs sota l’aigua a cada paret.'],['Braça i papallona','Coordinació de braços i cames sense presses.'],['Els quatre estils','Nedar 100 estils amb viratges correctes.']];
 function propose(p,comps,id){const N=Math.max(1,Math.floor(diff(p.start,p.end)/7)+1),out=[],macs=[];let mac=-1;
  const put=(k,w,name,goal,pt)=>{if(w>0)out.push({id:id(),mac,k,name:name||G[k][0],w,km:Math.round(p.km*(G[k]||[0,0,0,1])[3]),pt:pt||(w<3?'estable':w===3?'p21':G[k]?G[k][2]:'prog'),goal:goal||G[k][1]})};
  const trossos=(k,w)=>{const n=Math.ceil(w/6);for(let i=0;i<n;i++)put(k,Math.floor(w/n)+(i<w%n?1:0),n>1?G[k][0]+' '+(i+1):'')};
  if(p.kind==='tec'){macs.push('Temporada');mac=0;let r=N,i=0;while(r>0){if(r<=2&&out.length){put('transicio',1);if(r>1)out[out.length-2].w++;break}const w=r-1>=12||r<=6?Math.min(6,r>6?6:Math.max(1,r-1)):Math.ceil((r-1)/2),f=FOC[i++%4];put('tecnica',w,f[0],f[1],w>=4?'p31':'estable');r-=w;if(r===1){put('transicio',1);break}}return{macs,m:out}}
  const A=[...new Map(comps.filter(c=>p.pr[c.id]?.[0]==='A').map(c=>[Math.floor(diff(p.start,c.d)/7),c])).entries()].filter(([w])=>w>=0&&w<N).sort((a,b)=>a[0]-b[0]);
  let cur=0;const pre=w=>{const e=Math.min(6,Math.round(w*.45));trossos('base',w-e);put('especific',e)};
  A.forEach(([w,c],i)=>{const L=w-cur+1;if(L<1)return;macs.push(('Fins a '+c.t).slice(0,40));mac++;const k=Math.min(3,L);pre(L-k);put('competicio',k);cur=w+1;const seg=(A[i+1]?A[i+1][0]+1:N)-cur;if(seg>=4||(!A[i+1]&&seg>0)){put('transicio',1);cur++}});
  if(cur<N){macs.push(A.length?'Final de temporada':'Temporada');mac++;const r=N-cur;if(r<4)put('base',r);else{for(let q=r-1,k=0;q>0;k++){const w=q>=8?4:q>5?Math.ceil(q/2):q;put(k%2?'especific':'base',w,`${k%2?'Específic':'Base'} ${(k>>1)+1}`);q-=w}put('transicio',1)}}
  return{macs,m:out}}
 const api={diff,monday,PT,ZD,ZR,weeks,day,compare,real,afegeix,zones,propose};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PLAN=api;
})(typeof self!=='undefined'?self:this);
