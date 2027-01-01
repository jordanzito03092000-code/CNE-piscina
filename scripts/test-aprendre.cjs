// «Aprèn», rutines i parelles sec-aigua: només exercicis del catàleg, sense promeses, sense premis i amb els fitxers que calen.
const a=require('assert'),fs=require('fs'),path=require('path'),N=path.join(__dirname,'../nedadors'),D=require('../nedadors/aprendre-dades.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),{BIO}=require('../nedadors/exercicis-bio.js'),per=id=>FITXES.find(f=>f.id===id),src=fs.readFileSync(path.join(N,'aprendre.js'),'utf8');
const M=src.match(/M3D=\[(.*?)\]/)[1].replace(/'/g,'').split(',');
// Els set apartats: cada fitxa que veu el nedador hi surt una vegada, i cap del repertori de l'entrenador.
const t=D.seccions.flatMap(s=>s.ex);a.equal(D.seccions.length,7);a.deepEqual([...t].sort(),FITXES.filter(f=>f.grup!=='club'&&f.aut!=='prescriu').map(f=>f.id).sort(),'el que només es fa prescrit no surt al repertori');
for(const s of D.seccions)a(s.ex.length||s.buit,s.id);
// Rutines: curtes i només amb exercicis de casa ja publicats. Cap d'explosiva, de força avançada ni prescrita.
a.equal(D.rutines.length,8);for(const id of['espatlles','control','coordinacio'])a(D.rutines.find(r=>r.id===id).cal,id+': falta la condició');
// Cap quantitat sense signar no arriba al nedador: ni a la fitxa, ni a la llista, ni dins d'una rutina.
a(!/Orientatiu/.test(src)&&/fer=r=>oberta\(r\)&&llista\(r\)\.every\(quant\)/.test(src)&&/if\(!F\)return pagina/.test(src));
for(const r of D.rutines){a(r.quan&&r.no,r.id);a(r.ex.length>=2&&r.ex.length<=4,r.id);for(const e of r.ex){const f=per(e);a(f&&f.grup!=='club'&&f.aut!=='prescriu',r.id+': '+e);a(f.petits,r.id+': '+e+' no és per a petits')}}
// Temes i parelles: 12 temes, 5 parelles, animació disponible i grau d'evidència igual o més prudent que el de la fitxa.
a.equal(D.temes.length,12);for(const x of D.temes){a(x.t&&x.c&&x.p.length===3&&x.m,x.id);a(D.grups.some(g=>g[0]===x.g),x.id);if(x.v.m)a(M.includes(x.v.m)||per(x.v.m),x.id)}
a.equal(D.parelles.length,5);for(const p of D.parelles){a(per(p.sec)&&M.includes(p.sec)&&M.includes(p.aigua),p.id);a(p.no&&D.graus[p.q],p.id);const g=Math.min(...BIO[p.sec].transf.map(t=>t.g));a(p.q>=g,p.id+': més segur que la fitxa');a(p.q>=2,p.id+': cap parella té estudis directes');if(p.q===3)a(/podria/i.test(p.per),p.id)}
for(const id of M){const f=path.join(N,'3d',`a-${id}.js`);a(fs.existsSync(f)&&fs.statSync(f).size>1e4,id)}
const marques=fs.readFileSync(path.join(N,'3d/marques.js'),'utf8');a.deepEqual(FITXES.map(f=>f.id).filter(i=>!M.includes(i)),[],'tota fitxa es pot girar en 3D');
// Als temes i a les parelles l'error porta etiqueta al dibuix. A la resta de fitxes ho diu el text «Evita».
for(const id of new Set([...D.temes.map(t=>t.v.m).filter(i=>i&&M.includes(i)&&!/^(estil|hab)-/.test(i)),...D.parelles.flatMap(p=>[p.sec,p.aigua])]))a(new RegExp(`"${id}":\\{"e":\\["`).test(marques),id+': sense error marcat');
a.deepEqual(fs.readdirSync(path.join(N,'3d')).filter(f=>f.startsWith('a-')).map(f=>f.slice(2,-3)).sort(),[...M].sort());
// Acadèmia: quatre estils i set habilitats, amb fases seguides de 0 a 1, animació, errors en moviment i exercicis del catàleg.
const CAD=require('../shared/cadenes.js'),AC=require('../nedadors/academia-dades.js');a.deepEqual(Object.values(AC.estils).map(e=>e.t),['Crol','Esquena','Braça','Papallona']);a.equal(AC.habs.length,7);
const seguides=(l,q)=>{a.equal(l[0][0],0,q);a.equal(l[l.length-1][1],1,q);l.forEach((x,i)=>i&&a.equal(x[0],l[i-1][1],q))};
const errors=id=>{const w={};new Function('window',fs.readFileSync(path.join(N,'3d',`a-${id}.js`),'utf8'))(w);return w.ANIM[id]};
// Els errors van primer i les variants després: cap variant no surt mai pintada com a error, ni al revés.
const moviments=(x,l,q)=>{const v=x.var.filter(v=>v[1]!=null).map(v=>v[1]);a.deepEqual(l.map((e,i)=>e.v?i:-1).filter(i=>i>=0),v,q+': variants');a.equal(l.length-v.length,x.e.length,q+': cada error, amb el seu moviment')};
// Cinc calaixos separats: reglament, recomanable, variant, error i perill.
for(const x of[...Object.values(AC.estils),...AC.habs,...AC.surts]){a(x.reg.length&&x.var.length,x.t);a(Array.isArray(x.ins),x.t);if(!AC.estils[x.m.slice(6)]&&x.f)a(x.ins.length,x.t+': falta el perill')}
a.match(AC.reglament,/2026\/11\/26/);a.match(AC.visor,/No són mesures/);a.match(AC.model,/No hi ha una sola manera/);
for(const h of AC.habs)for(const s of h.surt||[])a(AC.surts.some(x=>x.id===s),s);
for(const e of Object.values(AC.estils)){a(M.includes(e.m));for(const r of e.l){seguides(r[2],e.t+' '+r[0]);a(AC.parts.some(p=>p[0]===r[1]))}for(const[k]of AC.parts)a.equal(e[k].length,3,e.t+' '+k);const n=errors(e.m);moviments(e,n.errs,e.t);a.equal(n.segs[0][4],2);a(e.l.some(r=>r[2].some(b=>b[3]===1)))}
for(const h of[...AC.habs,...AC.surts,...AC.tecs]){a(M.includes(h.m));seguides(h.f,h.t);moviments(h,errors(h.m).errs,h.t);a(h.est&&h.p.length===3,h.id)}
for(const x of[...Object.values(AC.estils),...AC.habs,...AC.surts])for(const ex of x.sec){const f=per(ex),k=Object.keys(AC.estils).find(k=>AC.estils[k]===x)||x.id,c=CAD.de(k,ex);a(f&&f.grup!=='club',ex);a(c,k+'>'+ex+' sense cadena');a([2,3].includes(c.g),k+': cap relació no és demostrada')}
// La cadena sencera: exercici, capacitat, habilitat i indicador. Una hipòtesi es diu com a hipòtesi, i cada relació diu què no demostra.
{// Les que no surten a l'acadèmia són les dels exercicis que només porta l'entrenador. Es veuen des de l'exercici.
 const ac=new Set([...Object.entries(AC.estils),...[...AC.habs,...AC.surts].map(h=>[h.id,h])].flatMap(([k,x])=>x.sec.map(e=>k+'|'+e)));a.deepEqual(CAD.L.map(x=>x.d+'|'+x.ex).filter(k=>!ac.has(k)),['crol|planxa-tocs','brasa|rotacio-maluc-activa','sortida|salt-vertical','sortida|salt-horitzontal','viratge-crol|salt-vertical']);a.equal(CAD.L.length,ac.size+5);for(const x of CAD.L)a(x.w,x.d+'>'+x.ex+' sense tasca')}
a.equal(new Set(CAD.L.map(x=>x.d+x.ex)).size,CAD.L.length);for(const x of CAD.L)a(x.h&&x.c&&x.i&&x.j&&x.l.length>12,x.d+'>'+x.ex);
for(const[d,ex]of[['brasa','esquat'],['esquena','pont-glutis'],['viratge-obert','llibre-obert'],['superficie','fletxa-paret'],['ondulacio','gat-vaca']])a.equal(CAD.de(d,ex).g,3,d+': dictamen del 31/12, només hipòtesi');a.match(CAD.AVIS,/S'aprèn nedant/);
a.match(AC.avisHab,/no ho provis sol/);a.match(AC.avisHab,/només amb l'entrenador/);
// Cap animació de terra no baixa de terra més de mig centímetre abans que la pantalla ho retalli: ho mira l'exportador. Aquí, que la pantalla ho faci.
a.match(fs.readFileSync(path.join(N,'3d/giratori.js'),'utf8'),/P\[i\+2\]<0&&!A\.aigua/);
// Dictamen de Nereu del 31/12: cap dolor no s'aguanta, i tremolar sense control és senyal de parar.
a(!D.normal.some(x=>/tremol/i.test(x)));a(D.para.some(x=>/encara que sigui petit/.test(x)));a(D.para.some(x=>/tremoles i perds/i.test(x)));for(const x of[/mareig/i,/nàusees/i,/visió borrosa/i,/formigueig/i,/respirar/i])a(D.para.some(y=>x.test(y)),String(x));
// Llenguatge: ni promeses, ni rànquings, ni consells d'apnea. I la família sap què no fa l'app.
const txt=JSON.stringify([D,AC]).replace('No promet evitar lesions ni recuperar-se abans.','').replace('No posa notes, rànquings ni ratxes.','').replace('No és cap garantia de no fer-se mal','');
a(!/prev[eé] lesions|evita(r)? lesions|garant|nedaràs més ràpid|rècord|ratxa|rànquing|punts\b|medalla|repte setmanal/i.test(txt),txt.match(/prev[eé] lesions|evita(r)? lesions|garant|nedaràs més ràpid|rècord|ratxa|rànquing|punts\b|medalla/i)?.[0]);
a.match(txt,/No facis mai jocs d'aguantar la respiració/);a.match(D.greu,/116.*112/);a.equal(D.prova.o.filter(o=>o[1]).length,1);
// Aprenc: tres consignes com a màxim, curtes i sense promeses, anatomia ni angles.
const SIS=require('../nedadors/sis-preguntes.js');a.deepEqual(Object.keys(SIS).sort(),FITXES.filter(f=>f.grup!=='club').map(f=>f.id).sort());for(const[k,l]of Object.entries(SIS)){a.equal(l.length,3,k);for(const x of l)a(x.length>15&&x.length<95&&!/lesi|garant|més ràpid|prev/i.test(x.replace('No fa nedar més ràpid.','')),k+': '+x)}
for(const x of[...Object.values(AC.estils),...AC.habs,...AC.surts,...AC.tecs]){a.equal(x.q.length,4,x.t);a.equal(x.q[2].length,3,x.t);a(x.x&&x.xd,x.t+': en què t\'has de fixar');for(const y of[...x.q.flat(),x.x])a(y.length>15&&y.length<80&&!/graus|múscul|dorsal|pectoral|estudi|més ràpid|garant|\d/i.test(y),x.t+': '+y)}
// Tècnica amb l'entrenador: cinc maneres, cap quantitat, i el que Jordan va demanar: cara fora, sense pes, sense cronòmetre i mai sol.
{a.equal(AC.tecs.length,1);const t=AC.tecs[0],x=JSON.stringify(t);a.deepEqual(t.man.map(m=>m[1]),['Amb la paret','Amb aletes','Braços creuats','Braços mig alçats','Fletxa']);for(const m of t.man)a(M.includes(m[0]),m[0]);a.equal(t.e.length,5);a.match(x,/boca i el nas són sempre fora/);a.match(x,/Sense pes, sense cronòmetre/);a.match(x,/taló obert/);a.match(AC.avisTec,/No és un exercici per fer sol/);a(!/\d+ ?(s|segons|minuts|sèries|rep)\b/i.test(x),'cap dosi');a(t.est.includes('es comprova després, nedant'))}
// No desa ni envia res.
a(!/localStorage|sessionStorage|indexedDB|fetch\(|sb\.|\.rpc\(|\.from\(/.test(src),'aprendre.js no ha de desar ni enviar res');
a.equal((src.match(/\['Què has de fer'.*?\]\]/)[0].match(/\['/g)||[]).length,3,'tres consignes');
console.log('aprendre: proves correctes');
