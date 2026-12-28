// Propostes per a una prova: mateix estil, distància i nombre que es demana. node scripts/test-propostes.cjs
const P=require('../shared/propostes.js'),X=require('../shared/sessions.js'),as=require('assert'),tot=new Set(['aletes','pull','pales','planxa','tub']);
const o=(d,st,n,mes={})=>({n,prova:{d,st},cat:'Infantil',nv:3,m:3600,min:105,mat:tot,...mes}),est=s=>{const p=s.b.filter(b=>b.p).flatMap(b=>b.i).filter(i=>i.k!=='suau'),t=p.reduce((a,i)=>a+i.r*i.d,0);return q=>p.filter(i=>i.st===q).reduce((a,i)=>a+i.r*i.d,0)/t};
// El cas que va fallar: 4 entrenaments per al 200 braça, tots de braça.
let r=P.busca(o(200,'Braça',4));as.equal(r.l.length,4);for(const x of r.l){as.equal(x.f.est,'Braça');as(est(x.s)('Braça')>=.5);if(x.z==='RP')as.deepEqual(x.f.refs,[200]);as(x.per)}as(new Set(r.l.map(x=>x.z)).size>=3);as(!JSON.stringify(r.l.map(x=>x.s)).includes('3 batecs'));
for(const st of['Lliure','Esquena','Braça','Papallona','Estils'])for(const d of[50,100,200,400])for(const n of[1,3,5]){if(st==='Estils'&&d===50||d===400&&!['Lliure','Estils'].includes(st))continue;
 for(const[cat,nv,m,min]of[['Aleví',2,2800,90],['Infantil',3,3600,105],['Júnior',4,4500,120]]){r=P.busca(o(d,st,n,{cat,nv,m,min}));if(r.l.length<n)console.log('menys',d,st,cat,n,r.l.length);as(r.l.length>=Math.min(n,3),`${d} ${st} ${cat} ${n}: ${r.l.length}`);for(const x of r.l)as(est(x.s)(st)>=.5,`${d} ${st} ${x.s.n}`);as.equal(new Set(r.l.map(x=>x.s.z+x.f.sig)).size,r.l.length)}}
// Biblioteca: entra la de braça i no la d'esquena
const lib=[['b','AEI','16x100 AEI Braça'],['e','AEI','16x100 AEI Esquena']].map(([id,z,t])=>{const s=X.munta({cat:'Infantil',nv:3,z:'AEI',st:id==='b'?'Braça':'Esquena',ref:200,m:3600,min:105,dry:'',mat:tot,alguns:new Set()},X.E.find(e=>e.id==='aei-control'));return{...s,o:{id,font:'base'}}});
r=P.busca(o(200,'Braça',4,{lib}));as(r.l.some(x=>x.o.id==='b')&&!r.l.some(x=>x.o.id==='e'));as.equal(r.l.length,4);
// Zona, aspecte, petits i competició a prop
as(P.busca(o(200,'Braça',3,{zona:'VO2'})).l.every(x=>x.z==='VO2'&&x.f.est==='Braça'));as(P.busca(o(null,null,2,{aspecte:'viratges'})).l.every(x=>/viratg/i.test(JSON.stringify(x.s))));
r=P.busca(o(50,'Braça',3,{cat:'Benjamí',nv:1,m:1200,min:60}));as(r.petits&&r.l.length>=2);as(!r.l.some(x=>['RP','VO2','AEI'].includes(x.z)));
r=P.busca(o(200,'Braça',4,{comp:{dies:6,t:'x'}}));as(r.prop&&r.l.every(x=>['RP','VEL','TEC'].includes(x.z)));
if(process.argv[2])for(const x of P.busca(o(200,'Braça',4)).l)console.log('\n'+x.s.n+'\n'+X.text(x.s,x.G)+'\n→ '+x.per);
console.log('OK propostes');
