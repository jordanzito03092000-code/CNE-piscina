// Exercicis en 3D: fitxes completes, imatges que hi són i límits acordats amb Nereu i l'entrenador responsable.
const a=require('assert'),fs=require('fs'),path=require('path'),N=path.join(__dirname,'../nedadors'),{AVIS,TEMES,FITXES:F,DOSI_SIGNADA:S}=require('../nedadors/exercicis-dades.js');
const n=f=>F.filter(f).length,hi=x=>fs.existsSync(path.join(N,'ex3d',x))&&fs.statSync(path.join(N,'ex3d',x)).size>1000;
a.equal(F.length,56);a.equal(new Set(F.map(f=>f.id)).size,56,'cap id repetit');
a.deepEqual(['sol','casa','club'].map(g=>n(f=>f.grup===g)),[21,12,23]);
const T=TEMES.map(t=>t[0]),usats=new Set;
for(const f of F){for(const k of['nom','dosi','obj','on','si','font','no'])a(f[k],f.id+': falta '+k);
 a.equal(f.com.length,3,f.id+': tres passos');a.equal(f.angles.length,2,f.id+': dos angles');a(f.temes.length&&f.temes.every(t=>T.includes(t)),f.id+': objectiu desconegut');a(['','autoritza','prescriu',undefined].includes(f.aut),f.id+': permís desconegut');
 for(const m of['-0.mp4','-1.mp4','-0.jpg','-1.jpg','-f1.jpg','-f2.jpg','-f3.jpg',...(f.senseNo?[]:['-no.jpg'])]){a(hi(f.id+m),'falta ex3d/'+f.id+m);usats.add(f.id+m)}
 if(f.grup==='casa')a(f.dif&&f.origN.length,f.id+': una variant diu què canvia respecte de l\'original');
 // Ni promeses, ni fallada, ni apnea.
 a(!/hiperventil|aguanta la respiraci|fins a la fallada|màxim de repeticions|prev[eé] lesions|evita lesions|nedaràs més ràpid/i.test([f.obj,f.dosi,f.det,...f.com,f.dif,f.nota].join(' ')),f.id+': text no acceptat')}
a.deepEqual(fs.readdirSync(path.join(N,'ex3d')).filter(x=>!usats.has(x)),[],'imatges que no fa servir ningú');
// La força i l'estabilitat demanen permís individual; el pectoral a terra, només prescrit.
a.deepEqual(F.filter(f=>f.grup==='sol'&&f.aut==='autoritza').length,6);a(n(f=>f.grup==='casa'&&f.aut)>=9);
a(F.filter(f=>f.temes.includes('forca')&&f.grup==='sol').every(f=>f.aut),'la força no va mai sense permís');
a.match(AVIS,/només si el teu entrenador te'ls ha ensenyat/);
for(const[id,d]of Object.entries(S))a(F.some(f=>f.id===id)&&/^\d{4}-\d\d-\d\d$/.test(d),'signatura incorrecta '+id);
console.log('exercicis: proves correctes');
