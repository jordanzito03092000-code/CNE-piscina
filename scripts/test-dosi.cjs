// Motor de dosis i classificació: coherència entre fitxa, patró, objectius i referències.
const a=require('assert'),D=require('../shared/dosi.js'),{FITXES:F}=require('../nedadors/exercicis-dades.js'),B=require('../nedadors/exercicis-bio.js'),P=D.PERFILS;
a.deepEqual(Object.keys(B.BIO).sort(),F.map(f=>f.id).sort(),'cada fitxa té classificació, i cap de més');
const ks=x=>Object.keys(x),AR=B.AREES.map(x=>x[0]),RE=B.REGIONS.map(x=>x[0]);
for(const f of F){const b=B.BIO[f.id],i=f.id;a(b.arees.length&&b.arees.every(x=>AR.includes(x)),i+' àrea');a(RE.includes(b.reg),i+' regió');a(B.PATRONS[b.pat],i+' patró');a([1,2,3].includes(b.dif),i+' dificultat');a(b.apt.length&&b.apt.every(k=>P[k]),i+' objectiu');
 a(b.art.length&&b.motors.length&&b.con&&b.pla,i+' biomecànica');for(const t of b.transf){a(B.ESTILS[t.e]&&B.HABILITATS[t.h],i+' transferència '+t.k);a([1,2,3].includes(t.g));if(t.g===1)a(B.FONT_TRANSF[t.k],i+': el grau 1 demana una font')}
 for(const k of['facil','exigent'])if(b[k])a(B.BIO[b[k]]&&b[k]!==i,i+' variant '+b[k]);
 // Un estirament només és flexibilitat, i al revés. La mobilitat no és força. La potència, només en salts. Màxima i hipertròfia, mai al que el nedador pot fer sol.
 a.equal(b.pat==='flx',b.apt.includes('flex'),i+' estirament');if(b.pat==='flx')a.deepEqual(b.apt,['flex']);if(b.pat==='mob')a(b.apt.every(k=>['act','mob'].includes(k)),i);if(b.apt.includes('pot'))a.equal(b.pat,'sal');
 if(f.grup!=='club')a(!b.apt.some(k=>P[k].presc),i+': objectiu exigent en una fitxa de nedador');
 const p=B.PASSOS[i];a(p.length===3&&p.every(t=>t>=0&&t<15),i+' passos')}
const c=(p,ap)=>D.comprova(p,ap||B.BIO[p.ex].apt);
a(c({ex:'pectoral',perfil:'fm',prescrit:true,rir:2,resist:'x'}).errors.length,'força màxima en un estirament');
let r=c({ex:'flexions',perfil:'fm',ser:3,q:3,des:180,prescrit:true});a(r.errors.some(x=>/fàcils/.test(x)),'tres flexions fàcils no són força màxima');
a(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,resist:'Llast'}).errors.some(x=>/prescripció/.test(x)),'sense prescripció, no');
a.deepEqual(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,resist:'Llast',prescrit:true}),{errors:[],avisos:[]});
a(c({ex:'salt-vertical',perfil:'pot',ser:3,q:4,des:30,prescrit:true}).avisos.some(x=>/Descans/.test(x)),'potència amb poc descans');
a.deepEqual(c({ex:'planxa-frontal',perfil:'iso',ser:2,q:20,des:45}),{errors:[],avisos:[]});a(c({ex:'planxa-frontal',perfil:'iso',u:'rep',ser:2,q:20}).errors.length);
a.equal(c({ex:'esquat',perfil:'fg',ser:2,q:8}).avisos[0],'No consta el descans.');a(D.comprova({},['act']).errors.length);
for(const l of Object.values(B.REVISIONS)){a(l.length);let d='';for(const[x,e]of l){a(x>=d&&B.ESTATS.includes(e));d=x}}
a(!/Revisat|Aprovat|Publicat/.test(B.REVISIONS.biomecanica.concat(B.REVISIONS.transferencia).map(x=>x[1]).join()),'el que és nou és proposta fins que es revisi');
console.log('dosi: proves correctes');
