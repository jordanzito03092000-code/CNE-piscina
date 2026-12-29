// Catàleg d'exercicis: fitxes completes, dibuixos sense errors, rutines coherents amb l'accés i límits de seguretat acordats.
const assert=require('assert'),C=require('../nedadors/exercicis-cataleg.js'),D=require('../nedadors/exercicis-dibuix.js');
const O={casa:0,sup:1,presc:2};
assert.deepEqual([...D.ids()].sort(),C.E.map(e=>e.id).sort(),'cada fitxa té dibuix i cada dibuix, fitxa');
for(const e of C.E){for(const k of ['nom','objectiu','natacio','pista','dosi','facil','prog','pre'])assert(e[k],`${e.id}: falta ${k}`);
 assert(e.com.length>=3&&e.err.length&&e.font.length&&e.id in C.EX&&e.acces in O&&C.NIV[e.niv],e.id);
 for(const[k,m]of[['obj',C.OBJ],['reg',C.REG],['mat',C.MAT],['font',C.FONTS]])for(const x of e[k])assert(m[x],`${e.id}: ${k} ${x}`);
 const f=D.fases(e.id);assert(f.filter(x=>!x.mal).length>=2,e.id+': almenys dues fases');for(const x of f)assert(!/NaN|undefined/.test(x.svg),e.id+': dibuix trencat');
 assert(!D.comprova(e.id).some(x=>x.startsWith('fase')),`${e.id}: ${D.comprova(e.id)}`);
 // El nedador no pot fer sol res avançat ni de potència, i els petits no veuen res que calgui prescriure.
 if(e.niv===3)assert.equal(e.acces,'presc',e.id);if(e.sub==='Potència')assert(e.acces!=='casa',e.id);if(e.acces==='presc')assert(!e.petits,e.id);
 assert(!/apnea|hiperventil|fins a la fallada|sense respirar|1RM|\d ?kg/i.test(JSON.stringify(e)),e.id)}
for(const r of C.RUT)for(const i of r.ex){const e=C.EX[i];assert(e,r.id+' '+i);assert(O[e.acces]<=O[r.acces],`${r.id}: ${i} demana més supervisió que la rutina`);if(r.petits)assert(e.petits,r.id+' '+i)}
for(const k of ['ex','dosi','rut'])for(const[id,v]of Object.entries(C.VALIDAT[k])){assert((k==='rut'?C.R:C.EX)[id],'signatura sense fitxa: '+id);assert(/^\d{4}-\d\d-\d\d$/.test(v.nereu)&&/^\d{4}-\d\d-\d\d$/.test(v.entrenador),id+': calen les dues signatures')}
console.log('exercicis: OK');
