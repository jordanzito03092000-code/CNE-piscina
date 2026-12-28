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
// Signats per l'entrenador el 28 de desembre de 2026. Només és validat el que Nereu també ha contrastat.
for(const id of['ritme.candidat','zones.factors','zones.curtes','zones.tolerancia','serie.regularitat','sessio.recuperacio','sessio.velocitat'])as.equal(C.L[id].entrenador,'2026-12-28',id);
as.deepEqual(Object.keys(C.L).filter(id=>C.estat(id)==='validat'),['zones.factors','zones.curtes','zones.tolerancia','serie.perdua','serie.regularitat','sessio.recuperacio','sessio.velocitat']);
// Els valors signats no es mouen sense una altra signatura. El de velocitat, amb les fonts de Nereu, segueix sent un criteri del CNE.
as.deepEqual([C.v('zones.factors'),C.v('zones.curtes').d,C.v('zones.tolerancia'),C.v('serie.regularitat'),C.v('sessio.recuperacio'),C.v('sessio.velocitat')],[{AEL:.75,AEM:.825,AEI:.85,VO2:.95,RP:1},200,{RP:.02,VEL:.02,altres:.03},.02,{AEL:[.05,.45],AEM:[.05,.4],AEI:[.08,.5],VO2:[.3,1.6],RP:[.1,8]},{trams:[[15,30,60],[25,60,180],[50,120,300]],pura:50,llarg:[4,14]}]);
// Les dues pantalles que calculen ritmes i el revisor passen per la mateixa funció.
for(const f of['app.js','sessions.js','shared/valida.js'])as(/marcaDe\(/.test(p(f))&&/\.zona\(/.test(p(f)),f+': calcula ritmes pel seu compte');
as(p('ARCHITECTURE.md').includes(`Avui n'hi ha ${Object.keys(C.L).length}`),'ARCHITECTURE.md no diu el nombre de criteris actual');
// Aprovat pel club, amb fonament científic i comprovat amb dades són tres coses: cap no en fa certa una altra, i el document surt del registre.
for(const c of Object.values(C.L))for(const f of c.cient||[])as(C.FONTS[f]?.t&&C.FONTS[f].limit&&C.FONTS[f].vist,f);as.equal(C.estat('velocitat.fatiga'),'pendent');as(!Object.values(C.L).some(c=>c.dades),'un criteri diu que està comprovat amb dades: actualitza la prova i el document');
as.equal(p('CRITERIS.md'),require('./criteris-doc.cjs')(),'CRITERIS.md no està al dia: node scripts/criteris-doc.cjs > CRITERIS.md');
console.log(`criteris: proves correctes (${Object.keys(C.L).length} criteris, ${C.pendents().length} pendents de validar)`);
