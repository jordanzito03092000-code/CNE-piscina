// Anàlisi individual: només ajunta dades que ja hi ha, diu què falta i no puntua. Dades inventades.
const a=require('assert'),A=require('../shared/analisi.js');
const M=(date,t,sp,o={})=>({d:200,st:'Lliure',pool:'25 m',t,date,sp,...o}),ms=[M('2026-10-01',144,[32,68,106,144]),M('2026-11-01',143,[31,66.5,104.5,143]),M('2026-12-01',142,[31.5,67,104,142]),M('2026-12-02',65,null,{d:100}),M('2026-12-05',140,null,{pool:'50 m'})],k='200|Lliure|25 m';
a.deepEqual(A.proves(ms).map(x=>[x.k,x.n]),[[k,3],['200|Lliure|50 m',1],['100|Lliure|25 m',1]]);
const x={marques:ms,deb:[{mk:{d:200,st:'Lliure',pool:'25 m'},date:'2026-11-01',asp:{viratges:1},prio:'sortir de la paret en línia',accio:'viratge i empenta'},{mk:{d:100,st:'Lliure',pool:'25 m'},date:'2026-12-02',asp:{final:3},prio:'una altra prova'}],obj:[{d:200,st:'Lliure',pool:'25 m',t:139,fins:'2027-03-01'}],fatiga:[{date:'2026-12-10',nom:'sèrie',st:'Lliure',pool:'25 m',ts:[14,14.5,15,15.5,15.2,15.6],prog:6},{date:'2026-12-10',nom:'altra',st:'Braça',pool:'25 m',ts:[20,20,20,20],prog:4}]};
const c=JSON.stringify(x),o=A.munta(x,k);a.equal(JSON.stringify(x),c,'no toca les dades');
a.equal(o.historic.n,3);a.equal(o.historic.millor.t,142);a.deepEqual(o.parcials.ultima.l,[31.5,35.5,37,38]);a.equal(o.parcials.anterior.date,'2026-11-01');a.equal(o.ritme.length,3);a(Math.abs(o.ritme[2].t-36.8333)<.001,'el primer parcial no entra al ritme');
a.equal(o.fatiga.length,1);a.equal(o.trossos.length,1);a.deepEqual([o.tecnic.prio,o.objectiu.fins],['sortir de la paret en línia','2027-03-01']);
// Sense dades no s'inventa res
const b=A.munta({marques:[M('2026-10-01',144)]},k);a.deepEqual([b.parcials,b.ritme,b.tecnic,b.objectiu,b.fatiga,b.trossos,b.control],[null,null,null,null,[],[],[]]);a.equal(A.munta({},k).historic,null);
// Cap clau ni cap text que soni a nota de potencial
a(!/talent|potencial|eficiència|puntuaci|score|rànquing/i.test(JSON.stringify([Object.keys(o),o])));for(const[t,no,f]of Object.values(A.TXT))a(t&&no&&f);a(/no el puntua/.test(A.AVIS));
console.log('analisi: proves correctes');
