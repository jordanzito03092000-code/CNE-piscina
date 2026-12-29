// Catàleg d'exercicis: fitxes completes, dibuixos sense errors, rutines coherents amb l'accés i límits de seguretat acordats.
const assert=require('assert'),C=require('../nedadors/exercicis-cataleg.js'),D=require('../nedadors/exercicis-dibuix.js');
const dibs=C.E.flatMap(e=>[e.id,...Object.values(e.var||{}).map(v=>v.dib)]);
assert.deepEqual([...D.ids()].sort(),dibs.sort(),'cada fitxa i variant té dibuix, i cada dibuix, fitxa');
// Dictamen de Nereu del 29/12/2026: 44 exercicis, 24 per als petits, 12 rutines i aquestes dosis.
assert.equal(C.E.length,44);assert.equal(C.E.filter(e=>e.vis==='tots').length,24);assert.equal(C.RUT.length,12);assert(!C.EX['elevacio-pit']&&!C.EX['salt-caixa']);
for(const[id,d]of Object.entries({'extensio-cadira':'1 × 5 respiracions suaus','obrir-goma':'1 × 6-10, goma lleugera','planxa-frontal':'1 o 2 × 10-20 s','fletxa-terra':'1 o 2 × 8-15 s','t-i-w':'1 o 2 × 5-6 de cada, sense pes','rem-invertit':'1 o 2 × 5-8',flexions:'1 o 2 × 5-8','adductors-pilota':'1 o 2 × 5 contraccions lleugeres de 5 s',os:'2 × 5-8 m'}))assert.equal(C.EX[id].dosi,d,id);
assert.deepEqual(C.E.filter(e=>e.dosiInd).map(e=>e.id).sort(),['brac-creuat','dominada-ajuda','pectoral','salt-horitzontal','salt-vertical']);
assert.deepEqual(C.E.filter(e=>e.b==='for'&&!e.sup).map(e=>e.id).sort(),['bird-dog','dead-bug','esquat','flexio-escapular','pont-glutis','puntes-peu'],'força sense l\'entrenador: només aquests sis');
for(const e of C.E){for(const k of ['nom','objectiu','natacio','pista','dosi','facil','prog','pre'])assert(e[k],`${e.id}: falta ${k}`);
 assert(e.com.length>=3&&e.err.length&&e.font.length&&C.VIS[e.vis]&&C.IND[e.ind||'cap']&&C.SUP[e.sup]&&C.NIV[e.niv],e.id);
 for(const[k,m]of[['obj',C.OBJ],['reg',C.REG],['mat',C.MAT],['font',C.FONTS]])for(const x of e[k])assert(m[x],`${e.id}: ${k} ${x}`);
 // La força sense l'entrenador vol sempre autorització; el que es prescriu no surt a la biblioteca; l'avançat i la potència, amb ell al costat.
 if(e.b==='for'&&!e.sup)assert.equal(e.ind,'autoritza',e.id);assert.equal(e.ind==='prescriu',e.vis==='assignat',e.id);if(e.dosiInd)assert(e.ind==='prescriu'&&!e.t&&!/\d/.test(e.dosi),e.id);if(e.niv===3)assert(e.sup&&e.ind==='prescriu',e.id);if(e.sub==='Potència')assert(e.sup,e.id);assert(e.v||e.dosiInd,e.id+': falta v');
 assert(!/apnea|hiperventil|fins a la fallada|sense respirar|1RM|\d ?kg/i.test(JSON.stringify(e)),e.id);
 // Cap promesa de rendiment, prevenció o recuperació als textos que llegeix el nedador.
 assert(!/millora (la|el) (sortida|rendiment|viratge)|nedar(às)? més ràpid|prev(é|eu|enir)|evita (el dolor|lesions)|protegei|recupera|laxitud|\blax/i.test(JSON.stringify({...e,font:0}).replace(/no està clar/g,'').replace(/però que millorar-la faci nedar més ràpid/,'')),e.id+': promesa o diagnòstic')}
for(const id of dibs){const f=D.fases(id);assert(f.filter(x=>!x.mal).length>=2,id+': almenys dues fases');for(const x of f)assert(!/NaN|undefined/.test(x.svg),id+': dibuix trencat');if(D.movil(id))for(let t=0;t<9000;t+=450)assert(!/NaN|undefined/.test(D.quadreMov(id,t).html),id+': moviment trencat');assert(!/NaN|undefined/.test(D.mini(id)),id);assert(!D.comprova(id).some(x=>x.startsWith('fase')),`${id}: ${D.comprova(id)}`)}
for(const r of C.RUT){const T=r.tria;for(const k of C.totes(r)){const e=C.peca(k);assert(e,r.id+' '+k);if(r.vis!=='assignat'){assert(e.vis!=='assignat',`${r.id}: ${k} s'ha de prescriure`);if(r.vis!=='grans')assert.equal(e.vis,'tots',r.id+' '+k)}}
 if(T){assert(T.min<=T.max&&T.max<=T.de.length,r.id);for(const k of Object.keys(T.cond||{}))assert(T.de.includes(k),r.id);if(T.def.length||!T.min)assert.equal(C.falla(r,T.def),'',r.id);assert(C.falla(r,['pectoral']),'no s\'hi cola res');assert(!T.max||C.falla(r,[T.de[0],T.de[0]]))}
 const d=C.durada(r,C.sequencia(r,T?T.def.length?T.def:T.de.slice(0,T.min):[]));assert(d.min>=1&&d.min<=d.max&&d.max<=15,r.id+JSON.stringify(d))}
// Escarabat i planxa: no junts per defecte, però tampoc prohibits (segona revisió de Nereu).
{const r=C.R['r-tronc'],l=['dead-bug','planxa-frontal','bird-dog'];assert.equal(C.falla(r,l),'');assert(C.semblants(r,l)&&!C.semblants(r,r.tria.def))}
assert(!C.R['r-cames'].tria.def.includes('aterratge'));
// Un imprescindible bloquejat atura la rutina; un d'opcional, no.
{const no=(...x)=>k=>!x.includes(k),m=(r,l,...x)=>C.manca(C.R[r],l,no(...x)).join();assert.equal(m('r-entrenar',[],'esquat'),'esquat');assert.equal(m('r-competir',['obrir-goma'],'obrir-goma'),'');assert.equal(m('r-potencia',['salt-vertical'],'salt-vertical'),'salt-vertical');assert.equal(m('r-potencia',['salt-vertical'],'aterratge'),'aterratge');
 const t=['dead-bug','bird-dog','pont-glutis'];assert.equal(m('r-tronc',t,'bird-dog'),'bird-dog');assert.equal(m('r-tronc',[...t,'planxa-frontal'],'bird-dog'),'');assert(C.imprescindible(C.R['r-tronc'],t,'bird-dog')&&!C.imprescindible(C.R['r-competir'],['obrir-goma'],'obrir-goma'))}
for(const[id,d]of Object.entries({'dead-bug':'30-60 s','planxa-frontal':'30-60 s',esquat:'uns 60 s','rem-goma':'uns 60 s',flexions:'60-90 s',aterratge:'60-90 s','salt-vertical':'2-3 min','salt-horitzontal':'2-3 min'}))assert(C.descans(C.EX[id]).startsWith(`Descansa ${d} `),id+': '+C.descans(C.EX[id]));
assert(C.falla(C.R['r-potencia'],['salt-vertical','salt-horitzontal']));assert(!C.sequencia(C.R['r-competir'],[]).includes('obrir-goma'));assert(C.durada(C.R['r-potencia'],['aterratge','salt-vertical']).ind);
for(const d of Object.values(C.VALIDAT.temps))assert(/^\d{4}-\d\d-\d\d$/.test(d));
for(const k of ['ex','dosi','rut'])for(const[id,v]of Object.entries(C.VALIDAT[k])){assert((k==='rut'?C.R:C.EX)[id],'signatura sense fitxa: '+id);assert(/^\d{4}-\d\d-\d\d$/.test(v.nereu)&&/^\d{4}-\d\d-\d\d$/.test(v.entrenador),id+': calen les dues signatures')}
console.log('exercicis: OK');
