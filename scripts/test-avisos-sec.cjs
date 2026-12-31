// Motor d'avisos del treball en sec: executa el motor amb cada cas i compara el que surt amb el que s'esperava. Dades inventades.
// «node scripts/test-avisos-sec.cjs --registre» escriu entrada, esperat i obtingut de cada cas, amb la versió del codi, en JSON.
const a=require('assert'),A=require('../shared/avisos-sec.js'),T=require('./avisos-sec-casos.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),B=require('../nedadors/exercicis-bio.js');
const C=T.casos({FITXES,BIO:B.BIO,PERMIS:B.PERMIS}),R=T.executa(A,C),RI=T.executaI(A,C.integracio);
if(process.argv[2]==='--registre'){const fs=require('fs'),h=f=>require('crypto').createHash('sha256').update(fs.readFileSync(require.resolve(f))).digest('hex').slice(0,16);console.log(JSON.stringify({executat:new Date().toISOString(),node:process.version,motor:h('../shared/avisos-sec.js'),dosi:h('../shared/dosi.js'),casos:R.length,correctes:R.filter(r=>r.ok).length,integracio:RI.length,integracioCorrectes:RI.filter(r=>r.ok).length,resultats:R,resultatsIntegracio:RI},null,1));process.exit([...R,...RI].every(r=>r.ok)?0:1)}
for(const r of R)a(r.ok,`${r.regla} · ${r.nom}: s'esperava ${r.esperat} «${r.diu}» i ha sortit ${r.obtingut} «${r.text}»`);
for(const r of RI)a(r.ok,`integració · ${r.nom}: s'esperava ${JSON.stringify(r.esperat)} i ha sortit ${JSON.stringify(r.obtingut)}, pot ${r.pot}\n${r.text.join('\n')}`);
for(const r of A.REGLES){a(r.v&&r.entrada.length&&r.cond&&r.msg&&r.font&&r.estat&&['bloqueig','advertencia','informacio'].includes(r.sev),r.id);a(C.some(c=>c.regla===r.id&&c.esp===r.sev)&&C.some(c=>c.regla===r.id&&!c.esp),r.id+' sense prova');a(!/Aprovat/.test(r.estat))}
a.equal(A.REGLES.length,24);a(!A.METODE.some(id=>id[0]==='B'),'cap bloqueig no es configura');a.equal(A.RETIRADES[0].per,'A10');for(const id of['A12','A13','A14'])a(/Acceptada per Nereu amb canvis/.test(A.REGLES.find(r=>r.id===id).estat),id);
// Repeticions en reserva altes amb força màxima: avisa i deixa seguir.
{const c=C.filter(c=>c.regla==='A07'&&c.esp);a(c.length&&c.every(c=>A.avalua(c.ctx).pot),'A07 no bloqueja mai')}
// L'app no calcula ni proposa cap percentatge del màxim, ni cap repetició en reserva.
for(const r of[...R,...RI])a(!/%|\b[1RM]RM\b|Epley/.test([].concat(r.text).join(' ')),'percentatge a '+r.nom);
// La prova ha de poder fallar: si el motor no digués res, els casos ho han de notar.
a(T.executa({avalua:()=>({avisos:[],pot:true})},C).filter(r=>!r.ok).length===C.filter(c=>c.esp).length,'els casos detecten un motor mut');
// Els textos que va escriure Nereu, tal com són.
const M=id=>A.REGLES.find(r=>r.id===id).msg;a.equal(M('A01'),'Revisa la recuperació. La potència requereix preservar la qualitat de l\'execució.');a.equal(M('A02'),'Possible interferència amb el bloc de velocitat. Revisa la demanda del treball en sec.');a.equal(M('A03'),'Aquest circuit pot reduir la qualitat dels esforços explosius. Confirma si l\'objectiu és potència o condicionament.');a.equal(M('A05'),'Les repeticions, per si soles, no permeten determinar que aquest treball sigui de força màxima.');
// Una sessió correcta no en fa sortir cap, i el motor no canvia l'entrada.
const net=C.find(c=>c.regla==='B01'&&!c.esp).ctx,abans=JSON.stringify(net);a.deepEqual(A.avalua(net),{avisos:[],pot:true,desar:true});a.equal(JSON.stringify(net),abans);
// Acceptar: les advertències, amb motiu. Els bloquejos, mai.
const av=id=>{const c=C.find(c=>c.regla===id&&c.esp&&c.esp!=='informacio');return A.avalua(c.ctx).avisos.find(x=>x.regla===id)},q={qui:'entrenador-prova',quan:'2027-01-15'};
a.equal(A.accepta(av('A01'),{...q,motiu:'Avui es treballa la tècnica'}).v,2);a.throws(()=>A.accepta(av('A01'),{...q,motiu:' '}),/per què/);for(const r of A.REGLES.filter(r=>r.sev==='bloqueig'))a.throws(()=>A.accepta(av(r.id),{...q,motiu:'x'}),/no es pot acceptar/,r.id);
console.log(`avisos-sec: ${C.length} casos executats, i ${RI.length} sessions amb més d'una regla, tots amb el resultat esperat`);
