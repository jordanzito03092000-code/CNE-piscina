// Registre de criteris esportius: res no pot sortir com a validat sense Nereu i l'entrenador, i els càlculs fan servir els valors del registre. node scripts/test-criteris.cjs
const as=require('assert'),fs=require('fs'),C=require('../shared/criteris.js'),p=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),m=f=>require('../shared/'+f+'.js');
for(const[id,c]of Object.entries(C.L)){as(c.n&&c.font,id+': falta el nom o la font');as((c.v!==undefined)!==(c.a!==undefined),id+': ha de tenir un valor o dir on és');
 if(c.entrenador)as(/^\d{4}-\d\d-\d\d$/.test(c.entrenador),id+': la validació de l’entrenador ha de portar data');if(c.nereu)as(/^v\d/.test(c.nereu),id+': el contrast de Nereu ha de dir la versió');
 as.equal(C.estat(id)==='validat',!!(c.nereu&&c.entrenador));if(c.a)as(new RegExp(`(const|function) ${c.a[1]}\\b`).test(p(c.a[0])),`${id}: ${c.a[1]} no és a ${c.a[0]}`)}
// Cap recomanació s'anuncia com a validada si li falta un criteri, i el text ho diu.
for(const us of Object.keys(C.US)){for(const id of C.US[us])as(C.L[id],us+': '+id);as.equal(!!C.avis(us),C.US[us].some(id=>C.estat(id)!=='validat'))}
as(/sense validar/.test(C.avis('tests')));as.throws(()=>C.v('no.existeix'));as.throws(()=>{'use strict';C.v('tests.marge').A[0]=1});
// Cada pantalla que recomana ha de portar l'avís.
for(const[f,us]of[['seguiment.js','nereu'],['seguiment.js','tests'],['sessions.js','sessio'],['proposta.js','proves'],['planificacio.js','pla']])as(p(f).includes(`senseValidar('${us}')`),`${f}: recomana sense dir que no està validat`);
// Els motors llegeixen el registre: mateix valor, no una còpia.
const S=m('sessions'),T=m('calendari-tests'),V=m('serie');as.equal(S.RIT,C.v('sessio.metres_minut'));as.equal(S.LIM,C.v('sessio.recuperacio'));as.equal(m('proves').RIT,S.RIT);as.equal(T.LIM,C.v('tests.marge'));as.equal(T.PER,C.v('tests.cicle'));
as.equal(V.maxDrop('RP'),.02);as.equal(V.maxDrop('AEM'),.03);as.equal(V.FLAGS.cv,C.v('serie.regularitat'));
as(p('app.js').includes("CRITERIS.v('zones.factors')"));
as(p('ARCHITECTURE.md').includes(`Avui n'hi ha ${Object.keys(C.L).length}`),'ARCHITECTURE.md no diu el nombre de criteris actual');
console.log(`criteris: proves correctes (${Object.keys(C.L).length} criteris, ${C.pendents().length} pendents de validar)`);
