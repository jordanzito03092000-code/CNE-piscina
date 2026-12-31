// «Aprèn», rutines i parelles sec-aigua: només exercicis del catàleg, sense promeses, sense premis i amb els fitxers que calen.
const a=require('assert'),fs=require('fs'),path=require('path'),N=path.join(__dirname,'../nedadors'),D=require('../nedadors/aprendre-dades.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),{BIO}=require('../nedadors/exercicis-bio.js'),per=id=>FITXES.find(f=>f.id===id),src=fs.readFileSync(path.join(N,'aprendre.js'),'utf8');
const M=src.match(/M3D=\[(.*?)\]/)[1].replace(/'/g,'').split(',');
// Els set apartats: cada fitxa que veu el nedador hi surt una vegada, i cap del repertori de l'entrenador.
const t=D.seccions.flatMap(s=>s.ex);a.equal(D.seccions.length,7);a.deepEqual([...t].sort(),FITXES.filter(f=>f.grup!=='club').map(f=>f.id).sort());
for(const s of D.seccions)a(s.ex.length||s.buit,s.id);
// Rutines: curtes i només amb exercicis de casa ja publicats. Cap d'explosiva, de força avançada ni prescrita.
a.equal(D.rutines.length,8);for(const r of D.rutines){a(r.ex.length>=2&&r.ex.length<=4,r.id);for(const e of r.ex){const f=per(e);a(f&&f.grup!=='club'&&f.aut!=='prescriu',r.id+': '+e);a(f.petits,r.id+': '+e+' no és per a petits')}}
// Temes i parelles: 12 temes, 5 parelles, animació disponible i grau d'evidència igual o més prudent que el de la fitxa.
a.equal(D.temes.length,12);for(const x of D.temes){a(x.t&&x.c&&x.p.length===3&&x.m,x.id);a(D.grups.some(g=>g[0]===x.g),x.id);if(x.v.m)a(M.includes(x.v.m)||per(x.v.m),x.id)}
a.equal(D.parelles.length,5);for(const p of D.parelles){a(per(p.sec)&&M.includes(p.sec)&&M.includes(p.aigua),p.id);a(p.no&&D.graus[p.q],p.id);const g=Math.min(...BIO[p.sec].transf.map(t=>t.g));a(p.q>=g,p.id+': més segur que la fitxa');a(p.q>=2,p.id+': cap parella té estudis directes');if(p.q===3)a(/podria/i.test(p.per),p.id)}
for(const id of M){const f=path.join(N,'3d',`a-${id}.js`);a(fs.existsSync(f)&&fs.statSync(f).size>1e4,id)}
const marques=fs.readFileSync(path.join(N,'3d/marques.js'),'utf8');for(const id of M)a(new RegExp(`"${id}":\\{"e":\\["`).test(marques),id+': sense error marcat');
a.deepEqual(fs.readdirSync(path.join(N,'3d')).filter(f=>f.startsWith('a-')).map(f=>f.slice(2,-3)).sort(),[...M].sort());
// Llenguatge: ni promeses, ni rànquings, ni consells d'apnea. I la família sap què no fa l'app.
const txt=JSON.stringify(D).replace('No promet evitar lesions ni recuperar-se abans.','').replace('No posa notes, rànquings ni ratxes.','').replace('no és cap garantia de no fer-se mal','');
a(!/prev[eé] lesions|evita(r)? lesions|garant|nedaràs més ràpid|rècord|ratxa|rànquing|punts\b|medalla|repte setmanal/i.test(txt),txt.match(/prev[eé] lesions|evita(r)? lesions|garant|nedaràs més ràpid|rècord|ratxa|rànquing|punts\b|medalla/i)?.[0]);
a.match(txt,/No facis mai jocs d'aguantar la respiració/);a.match(D.greu,/116.*112/);a.equal(D.prova.o.filter(o=>o[1]).length,1);
// No desa ni envia res.
a(!/localStorage|sessionStorage|indexedDB|fetch\(|sb\.|\.rpc\(|\.from\(/.test(src),'aprendre.js no ha de desar ni enviar res');
console.log('aprendre: proves correctes');
