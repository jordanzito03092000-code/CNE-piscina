// Petjades d'ara, per afegir una validació a nedadors/exercicis-validacions.js.
// Una part: node scripts/petjades.cjs textos [id id…]
// Una dosi es firma per exercici, variant, objectiu i perfil: node scripts/petjades.cjs dosi-clau general [id id…]
const V=require('../shared/versions.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),{BIO,PASSOS}=require('../nedadors/exercicis-bio.js'),{MEDIA}=require('../nedadors/exercicis-media.js');
const[part,...r]=process.argv.slice(2),clau=part==='dosi-clau',perfil=clau?r.shift():'';if(clau?!V.PERFILS_NED[perfil]:!V.PARTS[part]){console.error('Part: '+Object.keys(V.PARTS).join(', ')+'\nO bé: dosi-clau '+Object.keys(V.PERFILS_NED).join('|'));process.exit(1)}
const F=FITXES.filter(f=>!r.length||r.includes(f.id)),def=b=>b.vars.find(v=>v.def)?.id||'fitxa';
console.log(JSON.stringify(Object.fromEntries(clau?F.filter(f=>!BIO[f.id].dosi.presc).map(f=>{const b=BIO[f.id];return[V.clau(f.id,def(b),b.obj,perfil),V.petjada(b.dosi)]}):F.map(f=>[f.id,V.petjades(f,BIO[f.id],{h:MEDIA[f.id],passos:PASSOS[f.id]})[part]]))));
