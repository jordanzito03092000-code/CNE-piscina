// Previst i fet. Temps inventats. node scripts/test-compliment.cjs
const C=require('../shared/compliment.js'),as=require('assert'),set={reps:10,dist:100,zone:'AEI',timed:true,rest:20,sendOff:95,block:'Principal'},n=(t,k=10,ob=75)=>[{id:'a',ts:Array(k).fill(t),t:ob}];
let r=C.serie(set,{fet:{so:95,dur:950},nedadors:n(75)});as.equal(r.estat,'complert');as.equal(r.fet,1000);as.equal(r.int,'la prevista');as.equal(Math.round(r.desc),20);
r=C.serie(set,{fet:{so:95},nedadors:n(75,6)});as.equal(r.estat,'desviat');as.equal(r.fet,600);as(/6 de 10/.test(r.notes[0]));
as.equal(C.serie(set,{nedadors:n(75,6),mot:{m:'adaptat',t:'Porten força'}}).estat,'adaptat');as.equal(C.serie(set,{nedadors:n(75,6),mot:{m:'incident'}}).estat,'incident');
// Justificar una sèrie complerta no la converteix en adaptada
as.equal(C.serie(set,{nedadors:n(75),mot:{m:'adaptat'}}).estat,'complert');
r=C.serie(set,{nedadors:n(80)});as.equal(r.rit,'lent');as.equal(r.int,'més baixa');r=C.serie(set,{nedadors:n(70)});as.equal(r.rit,'rapid');as.equal(C.serie(set,{nedadors:n(76.5)}).rit,'be');as.equal(C.serie({...set,zone:'RP'},{nedadors:n(77)}).rit,'lent');
r=C.serie(set,{fet:{so:120},nedadors:n(75)});as(/Descans real de 45/.test(r.notes.join()));as.equal(r.estat,'desviat');
// Sense dades no s'inventa res
r=C.serie(set,{});as.equal(r.estat,'sense');as.equal(r.fet,null);as.equal(C.serie(set,{nedadors:[{id:'a',ts:[NaN,undefined],t:75}]}).estat,'sense');as.equal(C.serie({...set,timed:false},{manual:'mig'}).fet,500);as.equal(C.serie({...set,timed:false},{manual:'no'}).estat,'desviat');as.equal(C.serie(set,{nedadors:n(75,10,NaN)}).rit,null);
const c={present:['a','b'],startedAt:1000,endedAt:3601000,sets:[{reps:1,dist:400,timed:false,block:'Escalfament'},set,{reps:1,dist:200,timed:false,block:'Calma'}],manual:{0:'fet'},fet:{1:{so:95}},logs:[...Array(20)].map((_,i)=>({si:1,sw:i%2?'a':'b',rep:(i>>1)+1,t:75}))},s=C.sessio(c,{objectiu:()=>75});
as.deepEqual([s.prev,s.ambDada,s.fet,s.pct,s.cobert,s.dur],[1600,1400,1400,100,88,60]);as.deepEqual(s.n,{complert:2,adaptat:0,incident:0,desviat:0,sense:1});as.equal(s.blocs[2].pct,null);
// Si s'han nedat uns altres metres, el volum fet és el real i el previst no canvia
{const q=C.sessio({...c,cnd:{0:{v:{d:200}},1:{per:{a:{d:50}}}}},{objectiu:()=>75});as.deepEqual([q.prev,q.fet],[1600,200+750])}
console.log('OK compliment');
