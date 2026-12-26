// Entrenaments del pla: volum, durada, sortides viables, categoria i ordres escrites. node scripts/test-sessions.cjs
const S=require('../shared/sessions.js'),as=require('assert');
const Zf={AEL:.75,AEM:.825,AEI:.85,VO2:.95,RP:1},K={Lliure:1,Esquena:1.1,Braça:1.27,Papallona:1.14,Estils:1.13};
// Nedadors inventats: temps de 100 crol en segons.
const grup=(...t)=>t.map((x,i)=>({k:'n'+i,n:'N'+i,t:x}));
const motor=(sw,nv)=>s=>S.graella(s,sw,{nv,base:x=>x.t?x.t/.75:null,ritme:(x,i)=>{if(!x.t||nv<2)return null;const D=i.ref||i.d,T=x.t*K[i.st]*Math.pow(D/100,1.08);return{t:i.ref?T*i.d/D:T/Zf[i.z],mmp:T,dm:D}}});
const G=[grup(130,142),grup(98,110,121),grup(78,84,90,93),grup(64,68,71,76,83),grup(57,60,62,66,70,74),grup(54,56,58,63)];let n=0,pocs=[];
for(let nv=0;nv<6;nv++)for(const z of['AEL','AEM','AEI','VO2','RP','VEL','TEC','REC','MIX'])for(const st of Object.keys(S.NOM))for(const[m,min]of[[1200,60],[2500,75],[3500,90],[4500,105],[5500,105]])for(const sw of[G[nv],[]])for(const mat of[[],['pull','planxa','aletes'],['pull','pales','aletes','planxa','tub']]){
 const c={z,nv,st,ref:st==='Lliure'?400:200,fam:'m',ph:1,m,min,mat:new Set(mat)},gr=motor(sw,nv),P=S.proposa(c,gr,{llavor:n%3}),id=[nv,z,st,m,min,sw.length,mat].join(' ');
 if(P.length<3)pocs.push(id);as(P.length<=5,id);as.equal(new Set(P.map(p=>p.s.e)).size,P.length,'repetides '+id);
 for(const{s,G:g,v}of P){n++;as(s.why&&s.b.some(b=>b.p),id);as(g.dur<=min*60,'durada '+id+s.e);for(const i of s.b.flatMap(b=>b.i)){as(i.r>=1&&i.d>=25&&Number.isInteger(i.r)&&i.d%25===0,id+s.e+JSON.stringify(i));if(nv<2)as(!['AEI','VO2','RP'].includes(i.z),id+s.e);if(nv===2)as(i.z!=='VO2',id+s.e)}
  for(const[i,x]of g.it)for(const f of x.fila){if(i.r>1)for(const q of f.q)as(q.rec>=4.9,`sortida ${id} ${s.e} ${i.r}x${i.d} ${q.rec}`);as(f.r<=i.r&&f.r*f.cd<=x.dur+.1)}
  for(const q of v)if(['Durada','Sortides','Categoria','Seguretat'].includes(q.n))as(q.ok,id+s.e+q.t);if(sw.length)as.equal(g.C.flat().length,sw.length,id)}}
as(pocs.length===0,'menys de 3 propostes: '+pocs.length+' '+pocs.slice(0,6).join(' | '));
// Variació del volum
{const c={z:'AEM',nv:3,st:'Lliure',ref:200,ph:1,m:4000,min:105,mat:new Set()},gr=motor(G[3],3),P=S.proposa(c,gr),s=P[0].s;let r;
 as(P.every(p=>Math.abs(S.metres(p.s)-4000)<=400),P.map(p=>S.metres(p.s)).join());
 r=S.ordena('Redueix el volum a 3.500 metres.',s,c);as.equal(S.metres(r.s),3500);as(r.s.b.find(b=>b.p));r=S.ordena('Reduce el volumen a 3500 metros',s,c);as.equal(S.metres(r.s),3500);
 r=S.ordena('200 metres menys',s,c);as.equal(S.metres(r.s),S.metres(s)-200);
 const q=S.copia(s);q.b.find(b=>b.p).i=[S.I(12,100,'AEM','Lliure')];r=S.ordena('Mantén l’objectiu fisiològic, però canvia les sèries de 100 per sèries de 150.',q,c);as.deepEqual([r.s.b.find(b=>b.p).i[0].r,r.s.b.find(b=>b.p).i[0].d,r.s.b.find(b=>b.p).i[0].z],[8,150,'AEM']);
 r=S.ordena('Afegeix 400 metres de treball tècnic de braça.',s,c);as.equal(S.metres(r.s),S.metres(s)+400);const a=r.s.b.flatMap(b=>b.i).find(i=>i.st==='Braça');as.deepEqual([a.r,a.d,a.z],[8,50,'TEC']);
 as.deepEqual(S.ordena('Proposa’m tres entrenaments AEM per dimecres.',s,c).vull,{z:'AEM',dia:2,n:3,m:0});as.equal(S.ordena('Adapta els temps de sortida als nedadors presents.',s,c).fer,'presents');
 as.equal(S.ordena('Aquest entrenament s’assembla massa al de dilluns. Proposa una alternativa.',s,c).fer,'alternativa');const f=S.ordena('Avui hem fet físic de potència. Adapta la sessió d’aigua.',s,c);as.deepEqual([f.fer,f.dry],['forca','Potència']);
 as(S.ordena('bon dia',s,c).no);as(S.ordena('canvia les sèries de 100 per 130',q,c).no);as.equal(S.ordena('Treballem amb 4 carrils',s,c).n,4);
 r=S.ordena('Canvia el bloc principal a esquena',s,c);as(r.s.b.find(b=>b.p).i.every(i=>i.st==='Esquena'||i.k==='suau'));
 const v=S.ambForca({...s,b:[{n:'P',p:1,i:[S.I(10,100,'AEI','Lliure')]}]},c);as(v.s.b.flatMap(b=>b.i).find(i=>i.z==='AEI').r===9||v.s.b.flatMap(b=>b.i).find(i=>i.z==='AEI').r===8);
 // Una sortida massa justa s'ha de detectar
 const w=S.copia(s);for(const i of w.b.filter(b=>b.p).flatMap(b=>b.i))i.dcd=-60;as(!S.comprova(w,c,gr(w)).find(x=>x.n==='Sortides').ok);
 const h=S.comprova(s,{...c,fetes:[{e:s.e,dia:'dilluns'}]},gr(s));as(!h.find(x=>x.n==='Varietat').ok);
 as(!S.comprova({...s,z:'VO2'},{...c,ahir:{z:'VO2'}},gr(s)).find(x=>x.n==='Setmana').ok)}
console.log('OK',n,'sessions');
