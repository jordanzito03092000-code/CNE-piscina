// Motor de ritmes amb marques inventades i casos límit. node scripts/test-ritmes.cjs
const R=require('../shared/ritmes.js'),as=require('assert'),a=(x,y,e=.05)=>as(Math.abs(x-y)<=e,x+' ≠ '+y);
// 200 en 2:00: l'exemple publicat. Els tres últims 50 són 30,6 i no 30,0.
let m={t:120,d:200};a(R.prova(m,50).t,30.6,.01);a(R.prova(m,50,'podi').t,28.2,.01);as.equal(R.prova(m,50).font,'estimat');a(R.prova(m,50).mitjana,30);a(R.repartiment(m).reduce((x,y)=>x+y),120,.001);
// Amb parcials propis manen els parcials, i mai el primer.
m={t:130,d:200,sp:[29,62,96,130]};a(R.prova(m,50).t,(130-29)/3,.001);as.equal(R.prova(m,50).font,'parcials');a(R.prova(m,50,'podi').t,29);a(R.prova(m,100,'podi').t,62);a(R.prova(m,25).t,(130-29)/6,.001);
// Parcials de 25: s'exclou el primer 50 sencer. Parcials de 100: no serveixen per al 50.
a(R.prova({t:64,d:100,sp:[14,30,47,64]},25).t,17);as.equal(R.prova({t:300,d:400,sp:[70,146,223,300]},50).font,'estimat');
// Parcials que no quadren: es descarten, no s'arreglen.
for(const sp of[[29,62,96,131],[29,28,96,130],[1,62,96,130],[130],null,'x'])as.equal(R.trams({t:130,d:200,sp}),null);
// 50: no hi ha cap tram sense sortida. I res fora de rang.
as(R.prova({t:28,d:50},25).senseParet);as.equal(R.prova({t:28,d:50},100),null);for(const x of[null,{},{t:NaN,d:100},{t:0,d:100},{t:-3,d:100}])as.equal(R.prova(x,50),null);as.equal(R.prova({t:60,d:100},0),null);
a(R.prova({t:60,d:100},100,'podi').t,60);as(R.prova({t:60,d:100},100).t>60);
// Propietats: de paret sempre més lent que la mitjana, del podi sempre més ràpid, i més marca, més temps.
for(const d of[100,200,400,800,1500])for(let t=d*.5;t<d*1.6;t+=d*.07)for(const r of[25,50,100]){if(r>=d)continue;const p=R.prova({t,d},r),q=R.prova({t,d},r,'podi');as(p.t>p.mitjana&&q.t<q.mitjana,d+' '+r);as(R.prova({t:t+1,d},r).t>p.t);as(p.t/p.mitjana<1.05)}
// Repetició, recuperació i sortida no es confonen.
as.deepEqual(R.sortida(30.6,60),{cd:95,rec:95-30.6});a(R.sortida(40,20).rec,20);
// Velocitat crítica
let c=R.critica([{d:200,t:130},{d:400,t:276}]);a(c.v,200/146,.0001);a(c.per100,73,.01);as.equal(R.critica([{d:200,t:130}]),null);as.equal(R.critica([{d:100,t:60},{d:200,t:130}]),null);as.equal(R.critica([{d:200,t:130},{d:400,t:250}]),null);as.equal(R.critica([{d:200,t:130},{d:400,t:400}]),null);
as(R.contrast('AEI',50,32.6,c).n);as.equal(R.contrast('AEI',100,72,c).n,'');as(R.contrast('AEM',50,33,c).n);as.equal(R.contrast('AEL',200,170,c).n,'');as(R.contrast('VO2',100,80,c).n);as.equal(R.contrast('AEI',100,72,null),null);
as.equal(R.desDe('Des del podi, amb arribada de cursa'),'podi');as.equal(R.desDe('Ritme de la segona meitat del 200, no el de la sortida'),'paret');
console.log('OK ritmes');
