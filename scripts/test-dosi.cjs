// Classificació i motor de dosis: coherència entre fitxa, patró, objectius, dosi revisada i rang general.
const a=require('assert'),D=require('../shared/dosi.js'),{FITXES:F}=require('../nedadors/exercicis-dades.js'),B=require('../nedadors/exercicis-bio.js'),P=D.PERFILS;
a.deepEqual(Object.keys(B.BIO).sort(),F.map(f=>f.id).sort(),'cada fitxa té classificació, i cap de més');
const AR=B.AREES.map(x=>x[0]),RE=B.REGIONS.map(x=>x[0]);
for(const f of F){const b=B.BIO[f.id],i=f.id;a(b.arees.length&&b.arees.every(x=>AR.includes(x)),i+' àrea');a(RE.includes(b.reg),i+' regió');a(B.PATRONS[b.pat]&&b.sec.every(x=>B.PATRONS[x]&&x!==b.pat),i+' patrons');a([1,2,3].includes(b.dif),i+' dificultat');a(b.fam,i+' família');
 a(b.apt.length&&b.apt.every(k=>P[k])&&b.obj===b.apt[0],i+' objectius');a(b.mov.length&&b.mov.every(m=>m[0]&&m[1])&&b.motors.length&&b.pla&&b.fases.length&&b.fases.every(m=>m[0]&&m[1]),i+' biomecànica');
 for(const r of b.req)a(r.t&&typeof r.o==='boolean'&&(!r.ex||B.BIO[r.ex]&&r.ex!==i),i+' prerequisit');
 for(const k of['facil','exigent'])if(b[k])a(B.BIO[b[k]]&&b[k]!==i,i+' variant '+b[k]);
 // Cada relació és exercici → capacitat → habilitat. «Suport científic» demana una font llegida, amb població i límits.
 for(const t of b.transf){a(B.CAPACITATS[t.c]&&B.ESTILS[t.e]&&B.HABILITATS[t.h]&&B.GRAUS[t.g],i+' transferència '+t.r);a(!t.lim||t.g===1,i+' «limitat» només és un matís del suport científic');if(t.g===1)a(t.f.length,i+': el grau 1 demana una font');if(t.h==='impuls'&&t.e==='viratge'&&t.g===1)a(t.lim,i+': en el viratge el suport és limitat')}
 a.equal(b.pat==='flx',b.apt.includes('flex'),i+' estirament');if(b.pat==='flx')a.deepEqual(b.apt,['flex']);if(b.apt.includes('pot'))a.equal(b.pat,'sal');
 if(f.grup!=='club')a(!P[b.obj].presc&&!b.apt.some(k=>P[k].presc),i+': objectiu exigent en una fitxa de nedador');
 const p=B.PASSOS[i];a(p.length===3&&p.every(t=>t>=0&&t<15),i+' passos');
 // La dosi estructurada diu el mateix que la que es veu.
 const d=b.dosi,nums=s=>(s.match(/\d+/g)||[]).map(Number);a.equal(d.presc,f.dosi.startsWith('La posa'),i+' prescripció');a(D.UNITATS[D.unitat(d)],i+' unitat');
 if(!d.presc){a.deepEqual(new Set([...(d.ser||[]),...d.q].filter(n=>nums(f.dosi).includes(n))),new Set([...d.q,...d.ser.filter(n=>n!==1||/^1 /.test(f.dosi)&&f.dosi.includes('×'))]),i+' dosi '+f.dosi);
  if(/ s( |$)/.test(f.dosi)&&!/contraccions/.test(f.dosi))a.equal(d.u,'s',i);if(/minut/.test(f.dosi))a.equal(d.u,'min',i);if(/respiracions/.test(f.dosi))a.equal(d.u,'resp',i);if(/per costat/.test(f.dosi))a.equal(d.per,'costat',i);if(/sentit/.test(f.dosi))a(/sentit/.test(d.per),i)
  // La dosi revisada mana: no surt mai com a errònia, tampoc quan queda fora del rang general.
  const r=D.comprova({perfil:b.obj,ser:d.ser,q:d.q,u:d.u,per:d.per,des:d.des,prescrit:true},b);a.deepEqual([r.errors,r.avisos],[[],[]],i+' la seva pròpia dosi')}}
const ruta=Object.values(B.FONTS);for(const x of ruta)for(const k of['t','u','pob','edat','int','vari','res','lim','vist','rev'])a(x[k],'font sense '+k);
// Les onze fitxes amb dosi pròpia que el rang antic no recollia conserven la seva.
const Q={'llibre-obert':[5,6],'cercles-maluc':[5],'extensio-paret':[5],'extensio-cadira':[5],'gambada-curta':[4,5],'gambada-rotacio':[4,5],'aterratge':[4,5],'lateral-paret':[8,15],'planxa-lateral':[8,15],'fletxa-paret':[8,10],'fletxa-terra':[8,15]};for(const[k,q]of Object.entries(Q))a.deepEqual(B.BIO[k].dosi.q,q,k);
a.deepEqual([P.mob.q,P.act.q,P.tec.q,P.iso.q],[[5,10],[4,12],[4,10],[8,30]],'rangs generals del 30/12');
const c=p=>D.comprova(p,B.BIO[p.ex]),net=r=>a.deepEqual([r.errors,r.avisos],[[],[]]);
a(c({ex:'pectoral',perfil:'fm',prescrit:true,rir:2,resist:'x'}).errors.length,'força màxima en un estirament');
a(c({ex:'flexions',perfil:'fm',ser:3,q:3,des:180,prescrit:true}).avisos.some(x=>/per si soles/.test(x)),'tres flexions no són força màxima');
a(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,resist:'Llast'}).errors.some(x=>/prescripció/.test(x)),'sense prescripció, no');
net(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,resist:'Llast',prescrit:true}));
a(c({ex:'salt-vertical',perfil:'pot',ser:3,q:4,u:'contacte',des:30,prescrit:true}).avisos.some(x=>/Descans/.test(x)),'potència amb poc descans');
let r=c({ex:'planxa-frontal',perfil:'iso',u:'rep',ser:2,q:20});a(/No es converteix/.test(r.avisos.join()),'segons i repeticions no es barregen');
r=c({ex:'esquat',perfil:'fg',ser:2,q:8,des:60});net(r);a(/dosi revisada/.test(r.infos.join()));a(c({ex:'esquat',perfil:'fg',ser:2,q:20,des:60}).avisos.length,'fora de la dosi revisada');
r=c({ex:'esquat',perfil:'fg'});a(/No es pot valorar/.test(r.infos[0])&&!r.avisos.length,'sense dades no es jutja');a(c({ex:'esquat',perfil:'fg',ser:2,q:8}).infos.includes('No consta el descans.'));a(D.comprova({},{apt:['act']}).errors.length);
r=c({ex:'cercles-maluc',perfil:'mob',ser:1,q:5,u:'rep',per:'cama'});a(r.avisos.length,'per cama no és el mateix que per cama i sentit');
// Qui mana: restricció, prescripció, dosi específica validada, rang.
const e=B.BIO.esquat.dosi,pr={ser:1,q:5,u:'rep'};a.equal(D.resol({restriccions:[{t:'Exercici aturat'}],prescripcio:pr,especifica:e,validada:true,perfil:'fg'}).origen,'restriccio');a.equal(D.resol({restriccions:[{t:'x'}],prescripcio:pr}).dosi,null,'una prescripció no treu una restricció');
a.equal(D.resol({prescripcio:pr,especifica:e,validada:true}).dosi,pr);a.equal(D.resol({especifica:e,validada:true}).origen,'especifica');r=D.resol({especifica:e,validada:false,perfil:'fg'});a.deepEqual([r.origen,r.dosi],['orientatiu',null],'el rang general no es dona com a dosi');a.equal(D.resol({especifica:B.BIO['salt-vertical'].dosi,validada:true,perfil:'pot'}).dosi,null);
console.log('dosi: proves correctes');
