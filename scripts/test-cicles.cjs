// Canvi de data d'una competició i resposta d'un cicle: què es proposa, què es conserva i què no es toca. Dades inventades.
const assert=require('assert/strict'),C=require('../shared/cicles.js'),P=require('../shared/plan.js');
const pla=()=>({start:'2027-01-04',over:{'2027-02-01':17},pr:{c:['B',0]},days:{'2027-02-02':{ses:{x:{}}}},marc:{s:{'2027-02-01':{obj:'x'}}},m:[['a','Base',4,'base'],['b','Específic',4,'especific'],['d','Competició',2,'competicio'],['t','Descans',1,'transicio'],['e','Base 2',5,'base']].map(([id,name,w,k])=>({id,name,w,k,km:20,pt:'estable',marc:{cap:['vel']}}))});
const w=p=>p.m.map(x=>x.w).join(),base={c:{id:'c',t:'Trofeu',d:'2027-03-13',pr:'B'},avui:'2027-01-20',comps:[{id:'c',t:'Trofeu',d:'2027-03-13',pr:'B'},{id:'z',t:'Final',d:'2027-04-10',pr:'A'}],conf:['2027-02-02']};
let p=pla(),j=JSON.stringify(p),r=C.data(p,{...base,nova:'2027-03-27'});
assert.equal(r.setm,2);assert.deepEqual(r.op.map(o=>o.id),['abans','comp','res']);assert.equal(r.op[0].w.join(),'4,6,2,1,3');assert.equal(r.op[1].w.join(),'4,4,4,1,3');assert.equal(JSON.stringify(p),j,'mirar no canvia res');assert.match(r.diu.join(),/Final, A: queda 14 dies després/);
// Aplicar: la temporada dura igual, els objectius van amb el cicle i dies, metres i setmanes no es toquen
assert(C.aplica(p,r.op[0],'4,4,2,1,5'));assert.equal(w(p),'4,6,2,1,3');const q=pla();for(const k of['over','days','marc','pr'])assert.deepEqual(p[k],q[k]);assert.deepEqual(p.m.map(x=>x.marc),q.m.map(x=>x.marc));assert.equal(P.weeks(p,[]).length,P.weeks(q,[]).length);
assert.match(r.op[0].av.join(),/«Descans» passa del.*vacances/);assert(!C.aplica(p,r.op[0],'4,4,2,1,5'),'si el pla ja ha canviat, no s’aplica');
// Abans: el cicle d'abans s'escurça i el que es guanya va després
p=pla();r=C.data(p,{...base,nova:'2027-02-27'});assert.equal(r.op[0].w.join(),'4,2,2,1,7');assert(!r.op.some(o=>o.id==='comp'),'un cicle no pot quedar sense setmanes');
// La mateixa setmana no mou res; una data passada, fora o igual, es diu
assert.deepEqual(C.data(p,{...base,nova:'2027-03-10'}).op.map(o=>o.id),['res']);for(const n of['2027-01-10','2028-01-10','2027-03-13'])assert(C.data(p,{...base,nova:n}).err);
// Les setmanes passades no es treuen, i si no n'hi ha prou, l'opció no hi és
assert.equal(C.mou(p,0,-2,'2027-01-20'),null);assert.equal(C.mou(p,0,-1,'2027-01-20').join(),'3,5,2,1,5');assert.equal(C.mou(p,0,1,'2027-02-10'),null);assert.equal(C.mou(p,4,1,'2027-01-20'),null);assert.equal(C.mou(p,2,9,'2027-01-20'),null);
// Un dia confirmat i una setmana escrita que canvien de cicle es diuen
r=C.resposta(p,{n:0,r:'no',rs:{mig:1,no:2},avui:'2027-01-20',comps:base.comps,conf:base.conf});assert.deepEqual(r.op.map(o=>o.id),['allarga','tasca','res']);assert.match(r.op[0].av.join(),/1 dia confirmat passa.*setmana del 1\/2 queda/s);assert.match(r.diu[0],/3 respostes.*a mitges, 1; no s’ha vist, 2/);
r=C.resposta(p,{n:0,r:'si',avui:'2027-01-12',comps:[],conf:[]});assert.equal(r.op[0].id,'avanca');assert.match(r.diu[0],/cap resposta/);
// Afinament: va amb la competició, i l'heretat es diu
p.pr.c=['A',2];assert.match(C.data(p,{...base,nova:'2027-03-27'}).diu.join(),/l’app hi va posar sola.*1\/3, 8\/3 a les del 15\/3, 22\/3/);
// Cap opció parla de recuperar ni afegir metres
for(const n of['2027-03-27','2027-02-27'])assert(!/recuperar? els metres|puja(r)? els? metres/i.test(JSON.stringify(C.data(pla(),{...base,nova:n}))));
p=pla();p.pr={c:['B',0,{t:'Trofeu',d:'2027-03-06',e:'2027-03-06'}]};assert.deepEqual(C.mogudes(p,[{id:'c',t:'Trofeu',d:'2027-03-13',e:'2027-03-13'}],'2027-01-20'),[{id:'c',t:'Trofeu',de:'2027-03-06',a:'2027-03-13'}]);
console.log('cicles: proves correctes');
