// Model tècnic: cada apunt té tipus i, si és un resultat científic o una recomanació federativa, també font pròpia. I no torna cap de les frases que Nereu va fer corregir.
const assert=require('assert'),T=require('../shared/tecnica.js'),A=require('../nedadors/academia-dades.js');
let n=0;const us=new Set(T.MUSF);
for(const id of Object.keys(T.M))for(const a of T.apunts(id)){n++;const[ap,tx,t,f]=a,on=`${id} · ${ap} · ${tx}`;
 assert(tx&&!/undefined/.test(tx),on);assert(T.TIPUS[t],'Sense tipus: '+on);assert(Array.isArray(f),'Sense llista de fonts: '+on);
 if(t==='R'||t==='F')assert(f.length,'Cal una font: '+on);
 for(const k of f){const x=T.FONT(k);us.add(x.k);assert(/^https:/.test(x.u)&&x.l,'Font desconeguda: '+k);if(x.k==='manual')assert(x.on,'El manual ha de dir la taula: '+on)}
 if(t==='F')assert(f.some(k=>k.startsWith('manual:')),'Una recomanació federativa surt d\'un material federatiu: '+on);
 if(t==='R')assert(f.every(k=>!k.startsWith('manual')),'El manual no és cap estudi: '+on)}
assert.deepStrictEqual(Object.keys(T.FONTS).filter(k=>!us.has(k)),[],'Fonts que ningú fa servir');
const tot=JSON.stringify(T.M)+JSON.stringify(A);
for(const r of [/mira enrere empeny enrere/,/si es mou, el cos fa ziga/,/meitat del moviment/,/menys batudes i més tranquil/i,/com més plegat, més ràpid/i,/en lloc de sis/,/apnea/i,/aguanta la respiració/i])assert(!r.test(tot),'Torna una frase corregida: '+r);
console.log(`Model tècnic: ${n} apunts, cada un amb tipus i font o amb l'avís que no en té.`);
