// Traçabilitat: cada fitxa, publicada o candidata, diu d'on surt i no presumeix de cap autor ni de cap estudi que no toca.
const a=require('assert'),O=require('../nedadors/candidats/origens.js'),l=O.tots();
a.equal(new Set(l.map(o=>o.id)).size,l.length);a(l.length>=56+19+21+9+32);
for(const o of l){for(const k of['nom','lot','quan','origen','demana','fitxa','revisa','dosi','nota'])a(o[k],o.id+': '+k);a(o.estudis.every(e=>/^https:/.test(e.u)),o.id);if(o.estudis.length)a.match(o.nota,/Cap no ha provat aquesta fitxa/)}
for(const id of Object.keys(O.ENTRENADOR))a(l.some(o=>o.id===id),id);
console.log(`origens: ${l.length} fitxes amb el seu origen. ${l.filter(o=>o.estudis.length).length} tenen estudis relacionats.`);
