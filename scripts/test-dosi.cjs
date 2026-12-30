// Classificació i motor de dosis: coherència entre fitxa, patró, objectius, dosi revisada i rang general.
const a=require('assert'),D=require('../shared/dosi.js'),{FITXES:F}=require('../nedadors/exercicis-dades.js'),B=require('../nedadors/exercicis-bio.js'),P=D.PERFILS;
a.deepEqual(Object.keys(B.BIO).sort(),F.map(f=>f.id).sort(),'cada fitxa té classificació, i cap de més');
const AR=B.AREES.map(x=>x[0]),RE=B.REGIONS.map(x=>x[0]);
for(const f of F){const b=B.BIO[f.id],i=f.id;a(b.arees.length&&b.arees.every(x=>AR.includes(x)),i+' àrea');a(RE.includes(b.reg),i+' regió');a(B.PATRONS[b.pat]&&b.sec.every(x=>B.PATRONS[x]&&x!==b.pat),i+' patrons');a([1,2,3].includes(b.dif),i+' dificultat');a(b.fam,i+' família');
 a(b.apt.length&&b.apt.every(k=>P[k])&&b.obj===b.apt[0],i+' objectius');a(b.mov.length&&b.mov.every(m=>m[0]&&m[1])&&(b.motors.length||b.motNota)&&b.pla&&b.ext&&(b.eix.length||b.pla==='sense recorregut')&&b.eix.every(e=>e[1]&&['local','global'].includes(e[2]))&&b.pos&&b.sup.length&&b.fases.length&&b.fases.every(m=>m[0]&&m[1]),i+' biomecànica');
 // Un múscul que s'estira no és un motor.
 if(b.pat==='flx')a(b.tei.length,i+': falta què s\'estira');for(const m of b.tei)a(!b.motors.includes(m),i+': '+m+' surt com a motor i com a estirat');
 for(const r of b.req)a(r.t&&['tec','mat','ses'].includes(r.k)&&typeof r.o==='boolean'&&(!r.ex||B.BIO[r.ex]&&r.ex!==i),i+' prerequisit');
 for(const[k,x]of b.rel)a(B.LLIGAMS[k]&&B.BIO[x]&&x!==i,i+' relació '+k+' '+x);
 if(b.vars.some(v=>v.def))a.equal(b.vars.filter(v=>v.def).length,1,i+' una sola variant de referència');for(const v of b.vars)a(v.id&&v.t&&(!v.apt||v.apt.every(k=>P[k])),i+' variant '+v.id);
 // Els eixos de les rotacions d'espatlla, de maluc i de tronc s'escriuen, no es dedueixen.
 if(b.mov.some(m=>/rotació/.test(m[1].replace(/sense forçar la rotació externa/,''))&&!/escàpula/.test(m[0])))a(b.eix.some(e=>e[2]==='local'&&e[0]),i+': falta l\'eix local de la rotació');
 // Cada relació és exercici → capacitat → habilitat. «Suport científic» demana una font llegida, amb població i límits.
 for(const t of b.transf){a(B.CAPACITATS[t.c]&&B.ESTILS[t.e]&&B.HABILITATS[t.h]&&B.GRAUS[t.g],i+' transferència '+t.r);a(t.mec&&t.vari&&t.lim&&t.rend&&B.ADQ[t.ad]&&B.ABAST[t.abast],i+': cada relació diu mecanisme, abast, què es miraria a l\'aigua i límits');a(!t.sl||t.g===1,i+' «limitat» només és un matís del suport científic');if(t.g===1)a(t.f.length,i+': el grau 1 demana una font');if(t.h==='impuls'&&t.e==='viratge'&&t.g===1)a(t.sl,i+': en el viratge el suport és limitat')}
 a.equal(b.pat==='flx',b.apt.includes('flex'),i+' estirament');if(b.pat==='flx')a.deepEqual(b.apt,['flex']);if(b.apt.includes('pot'))a.equal(b.pat,'sal');
 if(f.grup!=='club')a(!P[b.obj].presc&&!b.apt.some(k=>P[k].presc),i+': objectiu exigent en una fitxa de nedador');
 const p=B.PASSOS[i];a(p.length===3&&p.every(t=>t>=0&&t<15),i+' passos');
 // La dosi estructurada diu el mateix que la que es veu.
 const d=b.dosi,nums=s=>(s.match(/\d+/g)||[]).map(Number);a.equal(d.presc,f.dosi.startsWith('La posa'),i+' prescripció');a(D.UNITATS[d.u]&&D.FACTOR[d.per],i+' unitat i a què correspon');a.deepEqual(d.tot,D.total(d),i+' total');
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
a(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,capRep:6,capData:'2027-01-08',resist:'Llast'}).errors.some(x=>/prescripció/.test(x)),'sense prescripció, no');
net(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,rir:2,capRep:6,capData:'2027-01-08',resist:'Llast',prescrit:true}));net(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:180,intens:80,capRep:6,capData:'2027-01-08',resist:'Llast',prescrit:true}));a.deepEqual(c({ex:'flexions',perfil:'fm',ser:3,q:4,des:300,rir:2,capRep:6,capData:'2027-01-08',resist:'Llast',prescrit:true}).avisos,[],'2-4 minuts o més');
a(c({ex:'flexions',perfil:'fg',ser:1,q:6,fi:'fallada'}).errors.some(x=>/fallada/.test(x)));
a(c({ex:'salt-vertical',perfil:'pot',ser:3,q:4,u:'contacte',des:30,prescrit:true}).avisos.some(x=>/Descans/.test(x)),'potència amb poc descans');
let r=c({ex:'planxa-frontal',perfil:'iso',u:'rep',ser:2,q:20});a(/No es converteix/.test(r.avisos.join()),'segons i repeticions no es barregen');
r=c({ex:'esquat',perfil:'fg',ser:2,q:8,des:60});net(r);a(/dosi de referència/.test(r.infos.join()));a(c({ex:'esquat',perfil:'fg',ser:2,q:20,des:60}).avisos.length,'fora de la dosi de la fitxa');
r=c({ex:'esquat',perfil:'fg'});a(/No es pot valorar/.test(r.infos[0])&&!r.avisos.length,'sense dades no es jutja');a(c({ex:'esquat',perfil:'fg',ser:2,q:8}).infos.includes('No consta el descans.'));a(D.comprova({},{apt:['act']}).errors.length);
r=c({ex:'cercles-maluc',perfil:'mob',ser:1,q:5,u:'rep',per:'cama'});a(/per cama i sentit/.test(r.avisos.join()),'per cama no és el mateix que per cama i sentit');
// Correccions de dades del dictamen: totals, segons aguantats i unitats.
const S=id=>B.BIO[id].dosi;a.deepEqual([S('dead-bug').per,S('dead-bug').tot],['costat',[10,12]]);a.deepEqual(S('bird-dog').mant,[3]);a.deepEqual(S('adductors-pilota').mant,[5]);a.deepEqual([S('cercles-maluc').per,S('cercles-maluc').tot],['cama i sentit',[20]]);a.equal(S('t-i-w').per,'posició');a(S('pont-glutis').mant&&S('puntes-peu').exc);a.equal(S('aterratge').u,'rep');
a.deepEqual([P.fg.ser,P.fr.ser,P.fm.mes,P.pot.mes,P.pot.us],[[1,3],[1,3],true,true,['rep','contacte']]);
// Relacions que Nereu va fer treure.
for(const k of['flexions','flexions-paret'])a(!B.BIO[k].transf.some(t=>t.h==='recobrament'||t.h==='traccio'),k+' no té relació amb el recobrament ni la tracció');a(!B.BIO['rotacio-activa'].apt.some(k=>['fg','fm','hip','fr'].includes(k)),'rotació sense càrrega: mobilitat i control');for(const k of['frontissa','frontissa-paret'])a(B.BIO[k].transf.every(t=>t.ad==='patro'),k+': patró, no força');a.equal(B.BIO['dorsal-genolls'].caps[0],'flxe');{const[s,v]=B.BIO['salt-vertical'].transf;a(s.lim!==v.lim&&s.rend!==v.rend&&/metodologia/.test(s.lim)&&/metodologia/.test(v.lim),'sortida i viratge, per separat')}
// Una prescripció ha de portar la dosi sencera, i no s'acaba en la fallada.
const pr={ser:2,q:5,u:'rep',per:'total',des:60,fi:'tecnica'},falta=(o,k='fg')=>D.completa({...pr,...o},k);a.deepEqual(falta({}),[]);a.deepEqual(falta({ser:1,des:null}),[]);for(const[o,t]of[[{ser:null},/sèries/],[{q:null},/quantitat/],[{q:[8,6]},/quantitat/],[{u:'voltes'},/unitat/],[{per:''},/per costat/],[{des:null},/descans/],[{fi:'fallada'},/s'acaba/]])a(t.test(falta(o).join()),JSON.stringify(o));a.equal(falta({},'fm').length,3);a.deepEqual(falta({resist:'x',rir:3,capRep:6,capData:'2027-01-08'},'fm'),[]);
for(const[id,o,t]of[['pont-glutis',{mant:2},/aguantant/],['puntes-peu',{exc:3},/baixada/],['dominada-ajuda',{assist:'Goma verda'},/assistència/]]){const F=S(id);a(t.test(D.completa(pr,'fg',F).join()),id+': el que diu la fitxa és obligatori');a.deepEqual(D.completa({...pr,...o},'fg',F),[],id)}
// La intensitat ha de quadrar amb la resistència i amb el que se li ha vist fer.
const I=o=>D.intensitat({resist:'Llast',q:4,rir:2,capRep:6,capData:'2027-01-08',...o},'fm').errors.join();a.equal(I({}),'');for(const[o,t]of[[{rir:0},/fallada/],[{rir:9},/massa lleugera/],[{q:7,rir:1},/només/],[{capRep:15},/No quadra/],[{rir:null,intens:'alta'},/percentatge/],[{rir:null,intens:120},/percentatge/],[{rir:null,intens:95},/fallada/],[{rir:null,intens:40},/massa lleugera/]])a(t.test(I(o)),JSON.stringify(o)+I(o));
// T i W: 5-6 cadascuna si es trien soles, 10-12 només juntes. Una variant sense dosi no hereta la de la fitxa.
const V=(id,v)=>D.deVariant(B.BIO[id],v);a.deepEqual([V('t-i-w','T').tot,V('t-i-w','W').tot,V('t-i-w','T-i-W').tot],[[5,6],[5,6],[10,12]]);a.equal(V('planxa-frontal','puntes'),null);a.equal(V('planxa-frontal','genolls'),B.BIO['planxa-frontal'].dosi);a.equal(V('esquat','inventada'),null);a.equal(falta({},'pot').length,1);
// Qui mana: restricció, prescripció, dosi específica validada, rang.
const e=S('esquat');a.equal(D.resol({restriccions:[{t:'Exercici aturat'}],prescripcio:pr,especifica:e,validada:true,perfil:'fg'}).origen,'restriccio');a.equal(D.resol({restriccions:[{t:'x'}],prescripcio:pr,perfil:'fg'}).dosi,null,'una prescripció no treu una restricció');
a.equal(D.resol({prescripcio:pr,especifica:e,validada:true,perfil:'fg'}).dosi,pr);r=D.resol({prescripcio:{q:5},especifica:e,validada:true,perfil:'fg'});a.deepEqual([r.origen,r.dosi],['incompleta',null],'una prescripció incompleta no cau a la dosi de la fitxa');a.equal(D.resol({especifica:e,validada:true}).origen,'especifica');r=D.resol({especifica:e,validada:false,perfil:'fg'});a.deepEqual([r.origen,r.dosi],['orientatiu',null],'el rang general no es dona com a dosi');a.deepEqual([D.resol({prescripcio:pr,perfil:'fg'}).nivell,D.resol({especifica:e,validada:true}).nivell,D.resol({especifica:e,perfil:'fg'}).nivell,D.resol({perfil:'fg'}).nivell],['individual','validada','variant','general'],'quatre nivells de dosi');a.equal(D.resol({especifica:S('salt-vertical'),validada:true,perfil:'pot'}).dosi,null);
console.log('dosi: proves correctes');
