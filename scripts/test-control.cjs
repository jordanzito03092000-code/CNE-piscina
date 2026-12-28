// Tests de control amb temps inventats. node scripts/test-control.cjs
const T=require('../shared/control.js'),as=require('assert'),a=(x,y,e=.001)=>as(Math.abs(x-y)<=e,x+' ≠ '+y),c={p:'max-6x100',r:6,d:100,st:'Lliure',pool:'25 m',cd:180,des:'paret',mat:[]},t=(date,ts,o={},obj)=>({id:date,date,ts,obj,c:{...c,...o}});
let r=T.resum(t('2026-10-01',[60,61,62,63,64,65],{},62));as.deepEqual([r.n,r.complet,r.millor,r.pitjor,r.mitjana,r.mediana],[6,true,60,65,62.5,62.5]);a(r.sd,Math.sqrt(3.5));a(r.cv,Math.sqrt(3.5)/62.5);a(r.perdua,64.5/60.5-1);a(r.obj,62.5/62-1);
r=T.resum(t('x',[60]));as.equal(r.complet,false);as(Number.isNaN(r.sd)&&Number.isNaN(r.perdua)&&Number.isNaN(r.obj));as.equal(T.mediana([3,1,2]),2);as(Number.isNaN(T.resum(t('x',[])).mitjana));
// Qualsevol condició diferent separa els tests
for(const o of[{pool:'50 m'},{cd:170},{st:'Esquena'},{des:'podi'},{mat:['aletes']},{r:5},{d:50},{p:'altre'}]){as(!T.comparables(t('a',[60]),t('b',[60],o)),JSON.stringify(o));as.equal(T.difer(c,{...c,...o}).length,1)}as(T.comparables(t('a',[],{mat:['pull','aletes']}),t('b',[],{mat:['aletes','pull']})));
let e=T.evolucio([t('2026-11-01',[59,60,61,61,62,62]),t('2026-10-01',[61,62,63,63,64,65]),t('2026-11-15',[50,50,50,50,50,50],{pool:'50 m'}),t('2026-12-01',[58,58])]);
as.equal(e.length,2);const g=e.find(x=>x.c.pool==='25 m');as.equal(g.tests.length,3);as.equal(g.complets,2);a(g.canvi,(365/6)/63-1);as(g.segur);as.equal(e.find(x=>x.c.pool==='50 m').canvi,null);
as(!T.evolucio([t('a',[60,61,62,63,64,65]),t('b',[60,61,62,63,64,64.5])])[0].segur);as.equal(new Set(T.PROTOCOLS.map(p=>p.id)).size,6);for(const p of T.PROTOCOLS)as(p.d%25===0&&(p.r===1||p.cd>0)&&p.nota);
console.log('OK control');
