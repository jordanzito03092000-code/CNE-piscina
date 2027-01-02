// Referències per grup i afinament decidit per l'entrenador: res automàtic per l'edat ni per la lletra A. node scripts/test-referencies.cjs
const as=require('assert'),R=require('../shared/referencies.js'),F=require('../shared/afinament.js'),P=require('../shared/plan.js'),X=require('../shared/sessions.js'),C=require('../shared/criteris.js'),fs=require('fs');
// Límit d'horari: surt dels minuts i dels metres per minut del grup, i l'entrenador els pot canviar.
as.equal(R.caben({nv:3,min:90}),90*C.v('sessio.metres_minut')[3]);as.equal(R.caben({nv:3,min:90,rf:{mpm:45}}),4050);
// Recomanació: sense configurar no hi ha cap número, tingui l'edat que tingui.
for(let nv=0;nv<6;nv++)for(const z of R.Z)as.equal(R.sostre({nv},z),0);
as(R.mira({nv:4},{VO2:5000}).ok);as(/Decideix/.test(R.mira({nv:2},{VO2:300}).t)&&!/no toca|edat/.test(R.mira({nv:2},{VO2:300}).t));
as(R.mira({nv:2,rf:{top:{VO2:400}}},{VO2:300}).ok,'un grup d’alevins amb referència pròpia hi pot treballar');const q=R.mira({nv:5,rf:{top:{RP:500}}},{RP:600});as(!q.ok&&/la teva referència/.test(q.t));
// L'app no ofereix cap número per acceptar.
as(!('partida' in R));as.throws(()=>C.v('sessio.partida'));as.throws(()=>C.v('nereu.lectura'));
// A la sessió, la mateixa separació.
const c={nv:3,cat:'Infantil',z:'RP',st:'Lliure',ref:100,ph:1,m:3000,min:90,dry:'',mat:new Set,intensos:0,fetes:[]},m=(rf)=>{const s=X.munta({...c,rf},X.E.find(e=>e.z==='RP'&&!e.nv&&!e.mat)||X.E.find(e=>e.z==='RP'));return s.b.flatMap(b=>b.i).filter(i=>i.z==='RP').reduce((n,i)=>n+i.r*i.d,0)};
as(m({top:{RP:200}})<m(null),'la proposta respecta la referència del grup');
// Afinament. La lletra sola no treu cap metre; amb la decisió de l'entrenador, sí, i val per a qualsevol lletra.
const pla=o=>({start:'2026-09-07',m:[{k:'competicio',w:6,km:20,pt:'estable'}],pr:{},over:{},...o}),W=[{id:'c',d:'2026-10-10',e:'2026-10-11',t:'C'}],km=p=>P.weeks(p,W).map(x=>x.auto);
for(const l of['A','B','C'])as.deepEqual(km(pla({pr:{c:[l,0]}})),km(pla({})),l+' sola no canvia res');
as(km(pla({pr:{c:['B',0]},af:{c:{f:[.9,.7]}}}))[4]<km(pla({}))[4]);as.deepEqual(km(pla({pr:{c:['X',0]},af:{c:{f:[.5]}}})),km(pla({})));
// Plans que ja tenien la reducció de l'app: no canvien sols en actualitzar, i es diu que és heretada.
as.deepEqual(F.de({pr:{c:['A',2]}},'c').f,[.75,.5]);as(F.de({pr:{c:['A',2]}},'c').heretat);as.equal(F.de({pr:{c:['B',2]}},'c'),null);as(!F.de({pr:{c:['A',2]},af:{c:{f:[]}}},'c').heretat,'mana el que ha decidit l’entrenador');
// Heretada vol dir per revisar, encara que l'entrenador n'hagi tocat una altra part (h). Revisada, els metres són els mateixos i deixa de ser-ho.
as(F.de({pr:{c:['A',0]},af:{c:{f:[.75,.5],e:'metres',u:1,w:1,h:1}}},'c').heretat);as(!('h' in F.de({pr:{},af:{c:{f:[],h:1}}},'c')));as.deepEqual(km(pla({pr:{c:['A',2]}})),km(pla({pr:{c:['A',0]},af:{c:{f:[.75,.5],u:1,w:1}}})));
// Els dos dies abans: la lletra sola no els toca. Si l'entrenador ho tria, canvia el tipus de sessió i cap metre, amb qualsevol lletra.
{const ctx={dies:()=>[0,1,2,3,4],min:()=>90},dies=o=>{const p=pla({days:{},...o}),q=P.weeks(p,W);return[0,1,2,3,4].map(n=>P.day(p,q,W,'2026-10-0'+(5+n),ctx))},r0=dies({pr:{c:['C',0]}}),t=l=>l.map(x=>x.t),mt=l=>l.map(x=>x.m);
 const a=dies({pr:{c:['A',0]}});as.deepEqual([t(a),mt(a)],[t(r0),mt(r0)],'la A sola ha canviat els dies');
 for(const l of['A','B']){const u=dies({pr:{c:[l,0]},af:{c:{f:[],u:1}}});as.deepEqual(t(u).slice(3),['Recuperació i tècnica','Activació curta i sortides']);as.deepEqual(mt(u),mt(r0))}
 as.equal(t(dies({pr:{c:['A',2]}}))[4],'Activació curta i sortides','un pla heretat no canvia sol')}
// Les estratègies no porten xifres, i només fan servir opcions que existeixen.
for(const e of F.ESTRAT){as(!/\d/.test(JSON.stringify({...e,id:''})),e.n);e.r.forEach(x=>as(F.REDUIR.includes(x)));e.m.forEach(x=>as(F.MANTENIR.includes(x)));e.v.forEach(x=>as(F.VALORAR.includes(x)))}
as.throws(()=>C.v('pla.afinament'));
console.log('OK Referències i afinament');
