// Calendari de tests de control: quin test i quin dia, segons els cicles del pla i les competicions que queden. Només proposa; l'entrenador confirma.
// Càlculs purs, provats a scripts/test-calendari-tests.cjs.
// Criteris (editables aquí): se'n fa un al començament d'un cicle i un altre d'igual cap al final o de 4 a 6 setmanes després, per poder comparar.
// Mai en afinament, transició ni setmana de competició A o B; ni a menys de 10 dies abans d'una A, 4 d'una B o 2 d'una altra; ni els 3 dies de després d'una A o B (1, si és una altra).
// Fonts: coachsci.sdsu.edu/swim/physiol/anderson.htm (els tests de mitja temporada serveixen per seguir l'entrenament, no per predir la marca final) i PMC10875687 (48 h entre esforços màxims, mateixa hora i mateix escalfament; un canvi petit pot ser soroll). Els dies i les setmanes són criteri d'entrenador, per validar.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,K=mod?require('./control.js'):root.CONTROL,P=mod?require('./plan.js'):root.PLAN,A=mod?require('./assist.js'):root.ASSIST,add=A.addDays;
 const LIM={A:[10,3],B:[4,3],C:[2,1]},MIN=4,MAX=6;
 // Quin test mira el que treballa cada cicle, per ordre de preferència. nv: l'edat del grup hi té l'última paraula.
 const PER={base:['regular-10x100','control-400','vel-12x25'],especific:['mrp-16x50','estil-8x50','max-6x100'],competicio:['vel-12x25','estil-8x50'],tecnica:['estil-8x50','vel-12x25']};
 const QUE={'regular-10x100':'si la base aeròbica millora: mateix temps mitjà amb menys variació, o més ràpid','control-400':'el fons general, amb un sol esforç','mrp-16x50':'el ritme de prova que es pot repetir','max-6x100':'quant s’aguanta a alta intensitat','vel-12x25':'si es manté la velocitat','estil-8x50':'l’estil principal: temps i braçades'};
 const n4=(a,b)=>Math.round(P.diff(a,b)/7);

 // Un dia serveix? Torna '' si sí, o el motiu si no.
 function noServeix(d,x,o){if(!x||x.off)return'no hi ha entrenament';const w=x.w;if(w.t<1)return'és setmana d’afinament';if(w.m.k==='transicio')return'és setmana de descans';
  for(const c of o.comps){const L=LIM[c.pr]||LIM.C;if(c.d<=d&&c.e>=d)return`hi ha ${c.t}`;const ab=P.diff(d,c.d),de=P.diff(c.e,d);if(ab>0&&ab<=L[0])return`falten ${ab} dies per a ${c.t}`;if(de>0&&de<=L[1])return`fa ${de===1?'1 dia':de+' dies'} de ${c.t}`}
  return''}
 // o: {avui, W (setmanes de PLAN.weeks), dia(d), comps:[{d,e,t,pr}], nv (nivell de l'edat més jove del grup), fets:[{p,date}] (tests ja fets pel grup), fixos:[{p,d}] (confirmats), no:[id] (els que l'entrenador no vol), tipus(x) (zona del dia)}
 function proposa(o){const fi=add(o.W.at(-1)?.mon||o.avui,6),dur=x=>['VO2','RP','AEI','VEL'].includes(o.tipus?o.tipus(x):x.z),prot=k=>(PER[k]||[]).map(id=>K.PROTOCOLS.find(p=>p.id===id)).filter(p=>p&&p.nv<=o.nv);
  if(o.nv<2)return{l:[],no:'petits'};
  // Cicles del mateix tipus seguits es miren junts: Base 1 i Base 2 comparteixen test.
  const B=[];for(const w of o.W){const u=B.at(-1);if(u&&u.k===w.m.k&&(w.m.k!=='tecnica'||u.m===w.m))u.w.push(w);else B.push({k:w.m.k,m:w.m,w:[w]})}
  const fixos=(o.fixos||[]).filter(x=>x.d>=o.avui),tots=[...(o.fets||[]),...fixos.map(x=>({p:x.p,date:x.d}))],trets=new Set(o.no||[]),out=fixos.map(x=>{const w=o.W.find(w=>w.mon===P.monday(x.d)),pr=K.PROTOCOLS.find(p=>p.id===x.p);return pr&&{d:x.d,p:x.p,n:pr.n,k:w?.m.k,cicle:w?w.m.name.replace(/ \d+$/,''):'',moment:'fix',mira:QUE[x.p],motiu:'',ok:1,avis:noServeix(x.d,o.dia(x.d),o)}}).filter(Boolean),salts=[],des=add(o.avui,2);
  // El millor dia d'una setmana: prou descansat (sense feina dura el dia abans), millor en setmana suau.
  const dies=w=>[0,1,2,3,4,5,6].map(i=>add(w.mon,i)).filter(d=>d>=des).map(d=>{const x=o.dia(d),no=noServeix(d,x,o);if(no)return{d,no};const a=o.dia(add(d,-1)),q=(a&&!a.off&&dur(a)?-3:a&&!a.off?0:1)+(w.f<.8?1.5:0)+(dur(x)?1:0);return{d,x,q,motiu:!a||a.off?'el dia abans és de descans':dur(a)?'':'el dia abans no és dur',suau:w.f<.8}});
  const millor=w=>{const l=dies(w).filter(x=>!x.no);return l.sort((a,b)=>b.q-a.q||a.d.localeCompare(b.d))[0]||null},perque=w=>dies(w).map(x=>x.no).filter(x=>x&&x!=='no hi ha entrenament')[0]||'';
  const lliure=d=>!out.some(x=>Math.abs(P.diff(x.d,d))<7);
  B.forEach((b,bi)=>{const ps=prot(b.k);if(!ps.length)return;const F=b.w.filter(w=>add(w.mon,6)>=des);if(!F.length)return;const p=ps[0],nom=b.m.name.replace(/ \d+$/,'');
   const posa=(w,pr,moment,ref,c=0)=>{const x=millor(w);if(!x||!lliure(x.d))return null;const y={id:[pr.id,moment,c,b.w[0].mon].join('|'),d:x.d,alt:dies(w).filter(z=>!z.no&&z.d!==x.d&&z.q>=0).map(z=>z.d),p:pr.id,n:pr.n,k:b.k,cicle:nom,moment,mira:QUE[pr.id],motiu:[x.suau?'setmana suau':'',x.motiu].filter(Boolean).join(' i '),...(ref?{ref}:{})};if(!trets.has(y.id))out.push(y);return y};
   // Primer test: la primera setmana que es pot. Si ja se n'ha fet un d'igual fa poc, compta com a primer.
   const fet=tots.filter(t=>t.p===p.id&&t.date>=b.w[0].mon&&t.date<=add(b.w.at(-1).mon,6)).sort((a,c)=>a.date.localeCompare(c.date))[0];let u=fet?{d:fet.date}:null,i=0;
   if(!u)for(;i<F.length&&!u;i++)u=posa(F[i],p,'inici');
   if(!u){salts.push({cicle:nom,per:F.map(perque).find(Boolean)||''});return}
   // Repetició: entre 4 i 6 setmanes després, i el més a prop possible del final del cicle.
   // Si l'específic és curt, la repetició pot caure a la primera setmana de competició, abans d'afinar: diu com s'hi arriba.
   const FF=b.k==='especific'&&B[bi+1]?.k==='competicio'?[...F,...B[bi+1].w]:F;let prev=u,c=0;while(c++<8){const ja=tots.filter(t=>t.p===p.id&&P.diff(prev.d,t.date)>0&&P.diff(prev.d,t.date)<=49&&t.date<=add(FF.at(-1).mon,6)).sort((a,z)=>a.date.localeCompare(z.date))[0];if(ja){prev={d:ja.date};continue}const cand=FF.filter(w=>{const n=n4(P.monday(prev.d),w.mon);return n>=MIN&&n<=MAX});let z=null;const ord=cand.slice().sort((a,q)=>(q.f<.8)-(a.f<.8)||q.mon.localeCompare(a.mon));for(const w of ord){z=posa(w,p,'repeticio',prev.d,c);if(z)break}if(!z)break;prev=z}
   // Cicle massa curt per repetir-lo dins: queda com a punt de partida, i es compara amb el proper cicle igual.
   if(ps[1]&&b.w.length>=6){const w=F.find(w=>!out.some(x=>x.d>=w.mon&&x.d<=add(w.mon,6))&&(w.j>=1)&&millor(w)&&lliure(millor(w).d));if(w)posa(w,ps[1],'complement')}});
  // El mateix test en dos cicles separats també es compara, si les condicions són les mateixes.
  out.sort((a,b)=>a.d.localeCompare(b.d));for(const x of out)if(!x.ref){const a=[...tots.map(t=>({p:t.p,d:t.date})),...out].filter(y=>y.p===x.p&&y.d<x.d).sort((a,b)=>a.d.localeCompare(b.d)).at(-1);if(a)x.ref=a.d}
  return{l:out,salts,fi}}
 // L'entrenador mou un test a un altre dia: es diu si aquell dia no és bo, però decideix ell.
 const revisa=(d,o)=>noServeix(d,o.dia(d),o);
 const api={proposa,revisa,LIM,PER,QUE,MIN,MAX};if(mod)module.exports=api;else root.CALTESTS=api;
})(typeof self!=='undefined'?self:this);
