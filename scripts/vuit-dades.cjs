// Escriu shared/vuit-dades.js: la petjada de cada animació i què ha comprovat el programa sobre el dibuix.
// node scripts/vuit-dades.cjs [auditoria.json] [carpeta dels a-*.js que no són a l'app]. Sense arguments només posa al dia les petjades de l'app.
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),R=path.join(__dirname,'..'),S=path.join(R,'shared/vuit-dades.js'),D3=path.join(R,'nedadors/3d'),[aud,extra]=process.argv.slice(2);
let ara={DIBUIX:{},PETJADES:{}};try{ara=require(S)}catch{}
const h=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,12),P=extra?{}:{...ara.PETJADES};
for(const d of[extra,D3].filter(Boolean))for(const f of fs.readdirSync(d).filter(f=>/^a-.*\.js$/.test(f)))P[f.slice(2,-3)]=h(path.join(d,f));
const DB=aud?JSON.parse(fs.readFileSync(aud,'utf8')):ara.DIBUIX,ord=o=>'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(o[k])).join(',\n')+'}';
fs.writeFileSync(S,`// Generat per scripts/vuit-dades.cjs. No s'edita a mà.\n// DIBUIX: tipus de moviment, mm que entra a terra, mm que es mou un contacte, graus que gira, mm que el centre de masses estimat surt de la base, 1 si hi surt quiet i sense agafar-se, on s'agafa, i per què es mou el contacte.\n(function(r){const D={DIBUIX:${ord(DB)},\nPETJADES:${ord(P)}};\nif(typeof module!=='undefined'&&module.exports)module.exports=D;else r.VUIT_DADES=D})(typeof window!=='undefined'?window:globalThis);\n`);
console.log(Object.keys(DB).length,'dibuixos,',Object.keys(P).length,'petjades');
