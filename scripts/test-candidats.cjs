// Fitxes candidates: completes, coherents i fora del catàleg fins que es validin.
const a=require('assert'),fs=require('fs'),path=require('path'),D=require('../shared/dosi.js'),B=require('../nedadors/exercicis-bio.js'),T=require('../nedadors/candidats/tanda-a.js'),R=path.join(__dirname,'..'),F=T.FITXES,X=T.BIO,hi=id=>B.BIO[id]||X[id];
a.equal(F.length,20);a.deepEqual(F.filter(f=>f.ajornada).map(f=>f.id),['rotacio-alcades']);
for(const f of F){const b=X[f.id],i=f.id;a(!B.BIO[i],i+' ja és al catàleg');a(!f.mira||B.BIO[f.mira],i+' mira');for(const k of['nom','tipus','perque','no','si','atura','dec'])a(f[k],i+' '+k);a(f.com.length===3&&f.angles.length===2,i);
 a(B.PATRONS[b.pat]&&b.sec.every(x=>B.PATRONS[x])&&b.motors.length&&b.pos&&b.sup.length&&b.res.length&&b.rpla&&b.fases.every(x=>x[0]&&x[1])&&b.mov.every(x=>x[0]&&x[1]),i+' biomecànica');a(b.apt.every(k=>D.PERFILS[k]),i);a(b.caps.every(c=>B.CAPACITATS[c]),i);
 for(const[k,x]of b.rel)a(B.LLIGAMS[k]&&hi(x)&&x!==i,i+' '+x);for(const r of b.req)a(!r.ex||hi(r.ex),i+' '+r.ex);for(const t of b.transf)a(t.g>1&&t.mec&&t.lim,i+': cap candidata té suport científic propi');
 if(!b.dosi.presc){const r=D.comprova({perfil:b.obj,ser:b.dosi.ser,q:b.dosi.q,u:b.dosi.u,per:b.dosi.per,des:b.dosi.des,prescrit:true},b);a.deepEqual([r.errors,r.avisos],[[],[]],i);const P=D.PERFILS[b.obj];if(P.us.includes(b.dosi.u))a(b.dosi.q[0]>=P.q[0]&&b.dosi.q.at(-1)<=P.q[1],i+' fora del rang orientatiu')}
 a(f.grup==='club'||!b.apt.some(k=>D.PERFILS[k].presc),i)}
const f=id=>F.find(x=>x.id===id),o=(id,k)=>X[id].req.some(r=>r.k===k&&r.o);
for(const id of['cactus-actiu','fletxa-activa','noranta-noranta','canells-grapes'])a.equal(f(id).aut,'autoritza',id);
a(f('jumping-jacks').grup==='club'&&o('jumping-jacks','tec')&&o('jumping-jacks','mat')&&/2 recepcions/.test(f('jumping-jacks').nota));a(!X['jacks-sense-salt'].sec.includes('sal'));a(o('desplacament-lateral','mat')&&!X['desplacament-lateral'].transf.length);
a(!X['rotacio-asseguda'].rel.some(r=>r[1]==='extensio-cadira'));a(/rotació interna quan el peu va enfora/.test(X['rotacio-maluc-activa'].mov[0][1]));a(!F.some(x=>/cercle gran|espatlles avall|obliga/i.test(x.com.join())));
// Cap pantalla les carrega.
for(const p of['index.html','sw.js','nedadors/index.html','nedadors/sw.js'])a(!/candidats/.test(fs.readFileSync(path.join(R,p),'utf8')),p);
console.log('candidats: proves correctes');
