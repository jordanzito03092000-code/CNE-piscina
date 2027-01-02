// Quant dura una sessió per al grup, què es pot ajustar si no hi cap i la demanda que hi registra l'entrenador. Càlculs purs, provats a scripts/test-temps.cjs.
// Els valors són a shared/criteris.js ('sessio.temps'): estimacions provisionals, pendents de contrastar amb sessions reals. Res d'aquí canvia cap entrenament sol.
(function(root){
 const N=typeof module!=='undefined'&&module.exports,C=(N?require('./criteris.js'):root.CRITERIS).v('sessio.temps'),X=()=>N?require('./sessions.js'):root.SESSIONS;
 const UN=/\bd['’]un en un\b/i,sum=(l,f)=>l.reduce((a,x)=>a+f(x),0);
 // Els valors d'aquesta sessió: els de partida o els que hi ha posat l'entrenador (s.tps).
 const VALS={inici:[0,600,30],blocs:[0,300,15],entre:[0,30,1],un:[0,60,5],carrer:[1,12,1]};
 const vals=s=>({...Object.fromEntries(Object.keys(VALS).map(k=>[k,C[k]])),niv:'mig',...(s.tps||{})});
 // Tasques: una sèrie, encara que el bloc es repeteixi unes quantes voltes.
 function tasques(s){const l=[];for(const[bi,b]of s.b.entries()){const v=X().volta(b);for(let n=0;n<v.p;n++){const its=b.i.filter((_,k)=>k%v.p===n);l.push({id:bi+','+n,b,bi,n,i:its[0],its,voltes:v.k,prot:!b.p||its[0].k==='suau'})}}
  // Prioritat de partida: essencial el que treballa l'objectiu de la sessió; opcional el complement; complementari, la resta. L'entrenador la canvia.
  const pr=l.filter(t=>!t.prot),de=i=>i.z&&(i.z===s.z||s.z==='MRP'&&i.mrp||s.z==='TEC'&&i.z==='VEL'),cap=!pr.some(t=>t.b.n!=='Complement'&&de(t.i)),gros=pr.slice().sort((a,b)=>sum(b.its,i=>i.r*i.d)-sum(a.its,i=>i.r*i.d))[0];
  for(const t of pr)t.pri=t.i.pri||(t.b.n==='Complement'?3:de(t.i)||cap&&t===gros?1:2);return l}
 // it: el que torna X.graella. o.mostra: sense nedadors de veritat (biblioteca), els carrils són de la mida que diu el valor.
 // Dos sistemes: amb descans fix, es neda i es descansa entre repeticions; amb cicle de sortida, l'interval ja inclou nedar.
 // Els carrils neden alhora: compta el que acaba més tard, no la suma.
 function temps(s,it,nv,o={}){const v=vals(s),k=C.nivell[v.niv]||1,r={inici:v.inici,neda:0,descans:0,explica:0,espera:0,junt:0,series:[],curts:[]},T=tasques(s),de=new Map(T.flatMap(t=>t.its.map((i,n)=>[i,{t,n}])));let ant=null;
  for(const[bi,b]of s.b.entries())for(const[ii,i]of b.i.entries()){const g=it.get(i),{t:tq,n:volta}=de.get(i),escrit=i.rit||X().ritDe(i.t),F=g.fila.length?g.fila:[{t:g.t0,cd:g.cd,r:i.r,q:[]}],e=UN.test(i.t+' '+i.nota)?v.un:v.entre,cicle=!!(i.cdL?.length||i.dcd);
   const L=F.map(f=>{const sap=!!escrit||f.q.some(q=>q.t&&!q.mostra&&q.te===f.t),t=(escrit||f.t)*(sap?1:k),per=!o.mostra&&(f.q.length||o.per)||v.carrer,d=i.rest||f.cd-f.t,base=cicle?Math.max(f.cd,t):t+d,int=f.r>1?Math.max(base,per*e):base,cua=(per-1)*e;return{r:f.r,t,sap,per,cua,base,int,cd:f.cd,desc:base-t,dur:(f.r-1)*int+t+cua,curt:cicle&&f.r>1&&f.cd-t<5}}),x=L.slice().sort((a,b)=>b.dur-a.dur)[0];
   const ex=volta?0:i.ex??(b.p&&i.k!=='suau'?C.explica[nv]*k:0),pre=ex+(ii===0&&bi>0?v.blocs:0);
   // Entre una sèrie i la següent: el descans de l'última repetició i l'explicació passen alhora. Si no s'explica res, cadascú surt quan ha descansat i l'espera no s'hi afegeix.
   let abans=0;if(ant){if(pre){const q=ant.cua+pre,de=Math.max(0,ant.desc-q);r.espera+=ant.cua;r.explica+=pre;r.descans+=de;r.junt+=Math.min(ant.desc,q);abans=q+de}else{r.descans+=ant.desc;r.junt+=Math.min(ant.cua,ant.desc);abans=ant.desc}}else{r.explica+=pre;abans=pre}
   r.neda+=x.r*x.t;r.descans+=(x.r-1)*x.desc;r.espera+=(x.r-1)*(x.int-x.base);if(x.curt)r.curts.push(i);
   let q=r.series.find(q=>q.id===tq.id);if(!q)r.series.push(q={id:tq.id,i,b,tasca:tq,seg:0,ex,cicle,...x,carrils:F.length});q.seg+=abans+(x.r-1)*x.int+x.t;ant=x}
  if(ant){r.espera+=ant.cua;r.series.at(-1).seg+=ant.cua}
  r.total=r.inici+r.neda+r.descans+r.explica+r.espera;return r}
 // ——— Si no hi cap ———
 const met=s=>sum(s.b,b=>sum(b.i,i=>i.r*i.d)),forma=t=>({r:t.i.r,d:t.i.d,k:t.voltes});
 // Tres maneres d'ajustar-la. Totes guarden l'essencial, l'escalfament, la calma, els descansos i les condicions. calc(s) → segons. Només proposa: no toca la sessió que rep.
 // Torna [{id,s,seg,m,cap,canvis:[{i,de,a}]}], i a «ajorna» una proposta per a cada tasca que es pot deixar.
 function adapta(s,calc,seg){const nova=()=>{const q=X().copia(s),l=tasques(q).map(t=>({...t,de:forma(t),k:t.voltes}));return{q,l}},viu=t=>t.k>0&&t.its.length>0;
  const tanca=(id,{q,l},mou)=>{q.b=q.b.filter(b=>b.i.length);const canvis=l.filter(t=>!t.prot&&(t.k!==t.de.k||t.i.r!==t.de.r)).map(t=>({i:t.i,de:t.de,a:t.k?{r:t.i.r,d:t.i.d,k:t.k}:null,pri:t.pri}));if(!canvis.length)return null;const d=calc(q);return{id,s:q,seg:d,m:met(q),cap:d<=seg,canvis,...mou}};
  const treu=t=>{t.b.i=t.b.i.filter(i=>!t.its.includes(i));t.its=[];t.k=0},volta=(l,b)=>{const p=l.filter(t=>t.b===b&&viu(t));for(const t of p){const x=t.its.pop();t.b.i.splice(t.b.i.indexOf(x),1);t.k--}},mig=n=>Math.ceil(n/2),lliure=(l,b)=>l.filter(t=>t.b===b&&!t.prot).every(t=>t.pri>1),out=[];
  // 1. Menys repeticions a cada sèrie que no és essencial, com a molt fins a la meitat.
  {const x=nova();let n=0;while(calc(x.q)>seg&&n++<80){const c=x.l.filter(t=>!t.prot&&t.pri>1&&(t.i.r>mig(t.de.r)||t.de.r===1&&t.k>mig(t.de.k)&&lliure(x.l,t.b))).sort((a,b)=>b.pri-a.pri||b.i.r*b.k/(b.de.r*b.de.k)-a.i.r*a.k/(a.de.r*a.de.k)||b.i.r*b.i.d-a.i.r*a.i.d)[0];if(!c)break;if(c.i.r>mig(c.de.r))for(const i of c.its)i.r--;else volta(x.l,c.b)}out.push(tanca('reps',x))}
  // 2. Blocs complementaris, d'un en un: la meitat i, si no n'hi ha prou, només la primera tasca. Una sèrie complementària dins d'un bloc amb feina essencial compta com un bloc.
  {const x=nova(),pr=x.l.filter(t=>!t.prot),pes=u=>sum(u,t=>t.de.r*t.de.d*t.de.k),us=[...new Set(pr.map(t=>t.b))].flatMap(b=>{const l=pr.filter(t=>t.b===b);return lliure(x.l,b)?[l]:l.filter(t=>t.pri>1).map(t=>[t])}).sort((a,b)=>Math.max(...b.map(t=>t.pri))-Math.max(...a.map(t=>t.pri))||pes(b)-pes(a));
   for(const u of us)if(calc(x.q)>seg){for(const t of u)for(const i of t.its)i.r=mig(i.r);if(lliure(x.l,u[0].b))for(let n=u[0].k,m=mig(n);n>m;n--)volta(x.l,u[0].b)}
   for(const u of us)if(u.length>1&&calc(x.q)>seg)for(const t of u.slice().sort((a,b)=>a.pri-b.pri||a.n-b.n).slice(1))treu(t);
   const z=tanca('blocs',x);if(z&&JSON.stringify(z.s)!==JSON.stringify(out[0]?.s))out.push(z)}
  // 3. Deixar una tasca per a un altre dia: la tria l'entrenador.
  for(const t of tasques(s).filter(t=>!t.prot&&(t.i.pri||t.pri)>1).sort((a,b)=>b.pri-a.pri)){const x=nova(),y=x.l.find(q=>q.id===t.id);treu(y);out.push(tanca('ajorna',x,{tasca:t.id}))}
  return out.filter(Boolean)}
 // ——— Demanda ———
 // La registra l'entrenador, si vol: la prevista i la que ha vist després. Quatre dimensions que no se sumen ni donen cap nota. No canvia cap càrrega.
 const DIMS={met:['Metabòlica','Quant exigeix el motor: respiració i pulsacions'],neu:['Neuromuscular','Força, potència i velocitat'],tec:['Tècnica i coordinativa','Precisió i novetat del moviment'],men:['Mental i atencional','Concentració i decisions']},GRAUS=['No valorada','Baixa','Moderada','Elevada'];
 function valora(s,quan,dim,g){if(!['pre','post'].includes(quan)||!DIMS[dim]||!(g>=0&&g<=3))return s;const d={...s.dm,[quan]:{...s.dm?.[quan]}};if(+g)d[quan][dim]=+g;else delete d[quan][dim];if(!Object.keys(d[quan]).length)delete d[quan];if(Object.keys(d).length)s.dm=d;else delete s.dm;return s}
 // Un canvi de l'entrenador als valors del temps. Torna true si ha canviat res.
 function posa(s,k,v){const t=s.tps||{};if(k==='niv'){if(!Object.hasOwn(C.nivell,v))return false;s.tps={...t,niv:v}}else if(VALS[k]){const[a,b,p]=VALS[k],n=Math.min(b,Math.max(a,vals(s)[k]+ +v*p));if(n===vals(s)[k])return false;s.tps={...t,[k]:n}}
  else if(k==='ex'||k==='pri'){const[id,n]=v.split(':'),q=tasques(s).find(x=>x.id===id);if(!q||k==='pri'&&(q.prot||![1,2,3].includes(+n)))return false;for(const i of q.its)k==='pri'?i.pri=+n:i.ex=Math.min(600,Math.max(0,+n))}else return false;return true}
 const api={temps,tasques,adapta,vals,VALS,DIMS,GRAUS,valora,posa,UN};if(N)module.exports=api;else root.TEMPS=api;
})(typeof self!=='undefined'?self:this);
