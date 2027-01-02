// Metodologia CNE: contingut sencer, fonts que existeixen, res de números sense font a l'app dels nedadors i cap promesa, rànquing, diagnòstic ni dada desada.
const a=require('assert'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),U=require('../shared/unitats-2.js'),C=require('../shared/unitats-entrenador-2.js'),D=require('../shared/dosi.js'),S=require('../shared/sec-cataleg.js'),CR=require('../shared/criteris.js'),ll=f=>fs.readFileSync(path.join(R,f),'utf8');
const IDS=['energia','forca','ment','aprendre'],F=U.FONTS;for(const l of[U.NED,U.FAM,C.UNITATS])a.deepEqual(l.map(x=>x.id),IDS);
// Cada font diu què diu, fins on arriba i què se n'ha llegit, i es fa servir en algun lloc.
for(const[k,f]of Object.entries(F)){a(/^https:\/\//.test(f.u)&&f.t&&f.d&&f.l.length>12,k);a(['text','resum'].includes(f.v),k);a(f.p?.length>3&&U.APLICA[f.a],k+': població i aplicabilitat')}
const us=new Set();for(const x of[...C.ENERGIA,...C.MENT,...C.APRENDRE])for(const[t,f]of x.sap){a(t&&F[f],x.id+': resultat sense font');us.add(f)}
for(const x of C.CAPACITATS)for(const f of x.fo){a(F[f],x.id+' '+f);us.add(f)}for(const x of C.ENERGIA)for(const f of x.f2||[])us.add(f);for(const x of U.FAM)for(const f of x.f){a(F[f]);us.add(f)}for(const p of U.ENERGIA.proves){a(F[p.f]);us.add(p.f)}
for(const f of C.PROTECCIO.f){a(F[f],f);us.add(f)}us.add('consens14').add('agarwal21').add('iannetta20').add('bogdanis95');a.deepEqual(Object.keys(F).filter(k=>!us.has(k)),[],'fonts que no es fan servir');
// Nedadors: tres nivells, una idea, tres punts com a màxim, i cada pregunta amb resposta i explicació.
for(const u of U.NED)for(const n of[1,2,3]){const x=u.n[n],q=u.id+n;a(x.idea&&x.p.length<=3&&x.fes.length===1&&x.prova.length>=2,q);a(n===1||x.mes,q);for(const p of x.prova){a.equal(p.o.filter(o=>o[1]).length,1,q);for(const o of p.o)a(o[2].length>10,q)}
 if(n===1)a(x.p.every(t=>t.split(' ').length<=14),q+': frase massa llarga per als petits')}
// El nedador no hi veu mai zones, tipus de sessió ni quantitats; ningú no hi troba pes corporal, calories, rànquings ni apnea com a repte.
const ned=JSON.stringify(U.NED)+JSON.stringify(U.MANERES)+JSON.stringify(U.PLA);a(!/\bA[1-3]\b|AEL|AEM|AEI|sèrie principal|tipus de sessió|\d ?× ?\d/.test(ned));
const tot=ned+JSON.stringify(U.FAM)+JSON.stringify(C);a(!/calori|greix|aprimar|rànquing|ratxa|\bIMC\b/i.test(tot));a(!/garanteix que|prevé lesions|evita lesions/i.test(tot));a(/No aguantis mai la respiració/.test(ned)&&/mai respiracions ràpides ni aguantar l'aire/.test(tot));
a(!/virat/i.test(tot.replace(/viratge/gi,'')));
// Demostrat, criteri i límits, separats a cada fitxa.
a.equal(C.ENERGIA.length,12);for(const x of C.ENERGIA)a(x.que&&x.per&&x.com.length&&x.cr&&x.no.length,x.id);a.equal(C.APRENDRE.length,12);for(const x of C.APRENDRE)a(x.que&&x.per&&x.com.length&&x.cr.length&&x.no.length,x.id);
a.equal(C.CAPACITATS.length,10);for(const x of C.CAPACITATS){for(const k of['f','o','met','dos','pre','pro','int','ind','lim'])a(x[k]?.length,x.id+' '+k);a(D.PERFILS[x.d],x.id);if(!x.buit)a(S.f.some(f=>S.b[f.id].apt?.includes(x.d)),x.id+': cap exercici al catàleg')}
a.equal(C.MENT.length,14);for(const x of C.MENT)a(x.fes.length&&x.ex.length===3&&x.sit&&x.no&&x.sap.length,x.id);a(C.MENT.some(x=>x.id==='derivar'&&/112/.test(x.no)));
// Les zones són les dels criteris, amb el mateix nom, i cap fitxa no en reescriu el percentatge.
a.deepEqual(C.ZONES.map(z=>z[0]),[...Object.keys(CR.v('zones.factors')),'VEL']);a(!/0,825|82,5|percentatge de zona/.test(JSON.stringify(C.ZONES)));
// Les dades del dibuix: percentatges que sumen 100 i cap punt entremig inventat.
for(const l of U.ENERGIA.llargs)a(Math.abs(l[1]+l[2]+l[3]-100)<.2,l[0]);a.deepEqual(U.ENERGIA.proves.map(p=>p.a),[34,54,71,83]);
// Deu repeticions: les 24 combinacions tenen resposta, i les que no encaixen es diuen.
const V={r:['l','m','e'],e:['ll','p'],v:['c','r'],d:['c','t']};let n=0;const T=new Set();for(const r of V.r)for(const e of V.e)for(const v of V.v)for(const d of V.d){const o=C.orienta({r,e,v,d});a(o.t&&o.p,r+e+v+d);if(r==='e')a(!o.ok);T.add(o.t);n++}a.equal(n,24);a(T.size>=7,'la mateixa quantitat ha de donar orientacions diferents');a(!/\bkg\b|%/.test([...T].join()));
// Cada afirmació porta un dels cinc tipus; les relacions exercici-aigua, també, i cap exercici reactiu surt sense fitxa ni sense dir si rebota.
a.deepEqual(Object.keys(C.TIPUS),['ev','ju','cr','hi','ob']);for(const x of C.CADENA)a(S.b[x.id]&&x.c&&x.h&&x.o&&x.no&&C.TIPUS[x.b],x.id);const cea=C.CAPACITATS.find(x=>x.ex);a(cea.ex.length===6);for(const[i,n,t]of cea.ex){const f=S.f.find(f=>f.id===i);a(f&&n&&t,i);a(f.grup==='club',i+': només amb l\'entrenador')}
// Protecció: un senyal preocupant no espera dies, i la família no és sempre la primera a saber-ho.
a(/No cal esperar/.test(C.PROTECCIO.nivells[1].f)&&/112/.test(C.PROTECCIO.nivells[2].f)&&/casa/.test(C.PROTECCIO.casa)&&C.PROTECCIO.falta.length===3);a(!/dues setmanes/.test(JSON.stringify(C.MENT.find(x=>x.id==='derivar'))));
// Del problema a la tasca: les 24 combinacions responen, cap no fa diagnòstics i l'error es diu de tres maneres.
{const v=k=>C.PREG.find(x=>x[0]===k)[2].map(o=>o[0]),K=new Set();let m=0;for(const q of v('q'))for(const s of v('s'))for(const p of v('p')){const o=C.corregeix({q,s,p});a(o.t&&o.a&&o.b,q+s+p);if(p==='n')a.equal(o.k,'cos');K.add(o.k);m++}a.equal(m,24);a.equal(K.size,7)}
a.equal(C.CONSIGNES.length,8);for(const x of C.CONSIGNES){a(x.length===6&&x.every(Boolean),x[0]);a(x[1].split(' ').length<=9&&x[2].split(' ').length<=10,x[0]+': consigna massa llarga per a la vora')}
for(const n of[1,2,3])for(const x of U.DETECTIU[n])a(x.length===4&&x[2].length>=2,x[0]);a(/diferència és molt petita/.test(JSON.stringify(U.NED))&&!/sempre és millor/.test(JSON.stringify(C.APRENDRE)));
// Pràctica i avaluació a cada unitat.
for(const i of IDS){a(C.PRACTICA[i].length>=3);a.equal(C.AVALUA[i].length,4)}
// Els nedadors no reben el fitxer de l'entrenador, i res no desa ni envia.
a(!/unitats-entrenador|metodologia\.js/.test(ll('nedadors/index.html')+ll('nedadors/sw.js')));for(const f of['shared/unitats-visor.js','metodologia.js'])a(!/localStorage|fetch\(|supabase|\bsave\(/i.test(ll(f)),f);
console.log('unitats: proves correctes');
