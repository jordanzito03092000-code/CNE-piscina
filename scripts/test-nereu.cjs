// Nereu escrit amb nedadors inventats: no inventa, separa fets d'hipòtesis i no canvia res. node scripts/test-nereu.cjs
const N=require('../shared/nereu.js'),as=require('assert'),avui='2026-12-28',m=(date,t,sp)=>({d:200,st:'Lliure',pool:'25 m',nom:'200 lliures',date,t,sp});
let r=N.nedador({nom:'Ona',avui});as.equal(r.fets.length,0);as.equal(r.inferencies.length,0);as.equal(r.hipotesis.length,0);as(r.falta.length>=4&&!r.prou);
r=N.nedador({nom:'Ona',avui,marques:[m('2026-10-01',130),m('2026-11-01',129)]});as.equal(r.inferencies.length,0);as(r.falta.some(x=>/tres curses/.test(x)));
const lib=[{id:'a',type:'RP',name:'A',ok:0},{id:'b',type:'RP',name:'B',ok:1},{id:'c',type:'TEC',name:'C',ok:0}],marques=[m('2026-02-01',130),m('2026-10-01',130.2),m('2026-11-01',130.1),m('2026-12-01',130,[28,60,94.5,130])];
r=N.nedador({nom:'Ona',avui,marques,assist:{p:5,a:5,j:0,n:10,pc:50},lib});as(r.inferencies.some(x=>/estables/.test(x))&&r.inferencies.some(x=>/perd/.test(x)));as(r.hipotesis.every(x=>/pot|potser/i.test(x))&&r.hipotesis.length===2,r.hipotesis.join());as.deepEqual(r.propostes[0].lib.map(x=>x.id),['b']);
// Marques de fa més d'un any o del futur no compten
as.equal(N.nedador({avui,marques:[m('2024-01-01',130),m('2027-01-01',120)]}).fets.length,0);
// Debriefing: una vegada és un fet, dues ja és una inferència. Sense entrenament validat, es diu.
const db=(date,o={})=>({id:date,date,asp:{viratges:1,ritme:3},...o});r=N.nedador({avui,deb:[db('2026-11-01')],lib});as(r.fets.some(x=>/viratges/.test(x))&&!r.inferencies.length);r=N.nedador({avui,deb:[db('2026-11-01',{prio:'Entrar més ràpid',accio:'10 viratges cada dia'}),db('2026-12-01')],lib});as(r.inferencies.some(x=>/En 2/.test(x)));as.deepEqual([r.propostes[0].lib.length,r.propostes[0].senseValidar],[0,1]);as(r.fets.some(x=>/Entrar més ràpid/.test(x)));
// Mínimes: tenir el temps no és poder participar
r=N.nedador({avui,minimes:[{nom:'Catalunya',prova:'200 lliures',falta:-1,estat:'ok',req:'dubte'},{nom:'Espanya',prova:'200 lliures',falta:-1,estat:'data',req:'no'},{nom:'Espanya',prova:'100 lliures',falta:1.2,estat:'prop',req:'no'}]});as(/no estan tots confirmats/.test(r.fets[0])&&/fora de dates/.test(r.fets[1])&&/a 1,20 s/.test(r.fets[2]));
const g=N.grup([{nom:'Ona',deb:[db('2026-12-01')],assist:{n:10,pc:50}},{nom:'Pol',deb:[db('2026-12-01')],assist:{n:10,pc:90}},{nom:'Nil'}],lib);as(g.inferencies[0].includes('Ona, Pol'));as(g.fets.some(x=>/60 %: Ona/.test(x)));as(g.falta.some(x=>/1 de 3 no tenen cap debriefing/.test(x)));
const no=[{k:'1',n:'Ona Fictícia'},{k:'2',n:'Pol Inventat'},{k:'3',n:'Ona Exemple'}],q=t=>N.entén(t,no);as.deepEqual([q('Com va el Pol?').que,q('Com va el Pol?').qui],['progres','2']);as(q('com va ona').no);as.equal(q('Com va l’Ona Exemple').qui,'3');as.equal(q('Què li poso al Pol demà?').que,'proposta');as.equal(q('Qui té la mínima?').que,'minimes');as.equal(q('Canvia la marca del Pol').que,'canvi');as.equal(q('Què s’ha fet del que estava previst?').que,'compliment');as(q('').no);as.equal(q('hola').que,'');
const d={nom:'x',avui,marques:marques.map(x=>({...x})),deb:[db('2026-12-01')]},c=JSON.stringify(d);N.nedador(d);as.equal(JSON.stringify(d),c);
console.log('OK Nereu');
