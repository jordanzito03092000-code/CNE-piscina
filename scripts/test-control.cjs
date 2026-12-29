// Tests de control amb temps inventats. node scripts/test-control.cjs
const T=require('../shared/control.js'),as=require('assert'),a=(x,y,e=.001)=>as(Math.abs(x-y)<=e,x+' ≠ '+y),c={p:'max-6x100',r:6,d:100,st:'Lliure',pool:'25 m',cd:180,des:'paret',mat:[]},t=(date,ts,o={},obj)=>({id:date,date,ts,obj,c:{...c,...o}});
let r=T.resum(t('2026-10-01',[60,61,62,63,64,65],{},62));as.deepEqual([r.n,r.complet,r.millor,r.pitjor,r.mitjana,r.mediana],[6,true,60,65,62.5,62.5]);a(r.sd,Math.sqrt(3.5));a(r.cv,Math.sqrt(3.5)/62.5);a(r.perdua,64.5/60.5-1);a(r.obj,62.5/62-1);
r=T.resum(t('x',[60]));as.equal(r.complet,false);as(Number.isNaN(r.sd)&&Number.isNaN(r.perdua)&&Number.isNaN(r.obj));as.equal(T.mediana([3,1,2]),2);as(Number.isNaN(T.resum(t('x',[])).mitjana));
// Qualsevol condició diferent separa els tests
for(const o of[{pool:'50 m'},{cd:170},{st:'Esquena'},{des:'podi'},{mat:['aletes']},{r:5},{d:50},{p:'altre'}]){as(!T.comparables(t('a',[60]),t('b',[60],o)),JSON.stringify(o));as.equal(T.difer(c,{...c,...o}).length,1)}as(T.comparables(t('a',[],{mat:['pull','aletes']}),t('b',[],{mat:['aletes','pull']})));
let e=T.evolucio([t('2026-11-01',[59,60,61,61,62,62]),t('2026-10-01',[61,62,63,63,64,65]),t('2026-11-15',[50,50,50,50,50,50],{pool:'50 m'}),t('2026-12-01',[58,58])]);
as.equal(e.length,2);const g=e.find(x=>x.c.pool==='25 m');as.equal(g.tests.length,3);as.equal(g.complets,2);a(g.canvi,(365/6)/63-1);as(g.segur);as.equal(e.find(x=>x.c.pool==='50 m').canvi,null);
as(!T.evolucio([t('a',[60,61,62,63,64,65]),t('b',[60,61,62,63,64,64.5])])[0].segur);as.equal(new Set(T.PROTOCOLS.map(p=>p.id)).size,6);for(const p of T.PROTOCOLS)as(p.d%25===0&&(p.r===1||p.cd>0)&&p.nota);
// Validesa: sense confirmar, vàlid, incomplet o amb desviacions. Val l'última anotació i les anteriors es conserven
const pr=(d,ts,...prots)=>({...t(d,ts),...(prots.length?{prots}:{})}),six=[60,61,62,63,64,65],sis=[58,59,60,61,62,63];
as.deepEqual([pr('a',six),pr('a',six,{ok:1}),pr('a',[60],{ok:1}),pr('a',six,{ok:0,des:['mat']}),pr('a',six,{ok:0},{ok:1})].map(T.validesa),['pendent','valid','incomplet','desviat','valid']);
// Un test vàlid no sempre calibra: el màxim és una referència; el regular, sí, un cop confirmat
const cal=(p,...x)=>T.calibrable({...pr('a',six,...x),c:{...c,p}});as.deepEqual([cal('max-6x100',{ok:1}),cal('vel-12x25',{ok:1}),cal('control-400',{ok:1}),cal('regular-10x100',{ok:1}),cal('regular-10x100'),cal('regular-10x100',{ok:0}),cal('inventat',{ok:1})],['no','no','no','si','pendent','no','no']);
// Amb desviacions es conserva però no es compara; si en falta confirmar un, el canvi és provisional
{const x=(a,b,z)=>T.evolucio([pr('2026-10-01',six,...a),pr('2026-11-01',sis,...b),...(z?[pr('2026-12-01',[50,50,50,50,50,50],{ok:0})]:[])])[0];let g=x([],[]);as(g.canvi<0&&g.provisional);g=x([{ok:1}],[{ok:1}],1);as(!g.provisional);as.equal(g.tests.length,3);as.equal(g.ult.date,'2026-11-01');as.equal(g.ant.date,'2026-10-01');as.equal(x([{ok:0}],[{ok:1}]).canvi,null)}
console.log('OK control');
