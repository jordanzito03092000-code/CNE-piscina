const a=require('assert'),T=require('../shared/transfer-sec.js'),B=require('../nedadors/exercicis-bio.js'),C=require('../shared/control.js');
for(const o of T.OBSERVABLES){a(o.caps.every(c=>B.CAPACITATS[c]),o.id);a(o.habs.every(h=>B.HABILITATS[h.split('.').at(-1)]),o.id);a(o.fix.length&&o.fix.every(k=>T.CONDICIONS[k]),o.id);a(o.control===''||C.PROTOCOLS.some(p=>p.id===o.control),o.id+': control desconegut');a.equal(o.tipus==='mesura',!!o.u,o.id);
 // Cada parella ha de tenir una relació escrita, amb el seu grau i els seus límits: no se n'inventa cap de nova aquí.
 a(o.caps.some(c=>o.habs.some(h=>B.RELACIONS[c+'>'+h]||Object.keys(B.RELACIONS).some(k=>k===c+'>'+h.split('.').at(-1)))),o.id+' sense relació')}
a.equal(new Set(T.OBSERVABLES.map(o=>o.id)).size,T.OBSERVABLES.length);a.deepEqual(T.de('pot').map(o=>o.id),['sortida-5-15']);
const s=T.OBSERVABLES[0],x={sortida:'podi',piscina:25,estil:'crol',fatiga:'inici'};a.deepEqual(T.difer(s,x,{...x}),[]);a.deepEqual(T.difer(s,x,{...x,piscina:50}),['no és la mateixa piscina']);a.deepEqual(T.difer(s,x,{...x,fatiga:null}),['no consta el mateix moment de la sessió']);
console.log(`transfer-sec: ${T.OBSERVABLES.length} variables a l'aigua, cap connectada encara`);
