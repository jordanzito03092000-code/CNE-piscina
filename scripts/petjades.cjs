// Petjades actuals d'una part del catàleg, per afegir una validació a nedadors/exercicis-validacions.js. Ús: node scripts/petjades.cjs dosi [id id…]
const V=require('../shared/versions.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),{BIO,PASSOS}=require('../nedadors/exercicis-bio.js'),{MEDIA_V}=require('../nedadors/exercicis-validacions.js');
const[part,...ids]=process.argv.slice(2);if(!V.PARTS[part]){console.error('Part: '+Object.keys(V.PARTS).join(', '));process.exit(1)}
console.log(JSON.stringify(Object.fromEntries(FITXES.filter(f=>!ids.length||ids.includes(f.id)).map(f=>[f.id,V.petjades(f,BIO[f.id],{v:MEDIA_V[f.id]||1,passos:PASSOS[f.id]})[part]]))));
