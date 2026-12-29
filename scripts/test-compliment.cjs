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
// Carril lent amb menys repeticions: és el que hi havia previst, no una desviació
{const st={...set,sendOff:95,carr:[{r:10,cd:95,qui:['a']},{r:8,cd:115,qui:['b']}]},L=(id,n,t)=>Array.from({length:n},(_,i)=>({si:0,sw:id,rep:i+1,t})),K=(nb,x={})=>({present:['a','b'],sets:[st],fet:{0:{so:95,sos:[95,115]}},logs:[...L('a',10,75),...L('b',nb,92)],...x}),o={objectiu:id=>id==='a'?75:92};
 let r=C.sessio(K(8),o),q=r.series[0];as.deepEqual([q.estat,q.adapt,r.prev,r.fet,r.pct],['complert',1,900,900,100]);as(!q.notes.length,q.notes.join());
 // Si el carril lent en fa menys de les seves, sí que es diu
 q=C.sessio(K(4),o).series[0];as.equal(q.estat,'desviat');as(/7 de 9 repeticions/.test(q.notes[0]),q.notes[0]);
 as.deepEqual(C.nedador(K(8),'b'),{prev:800,reg:800,dit:0,desc:0,prop:800});as.deepEqual(C.nedador(K(5),'b'),{prev:800,reg:500,dit:0,desc:300,prop:500})}
// Metres per nedador: haver-hi estat no els posa. El que no se sap no se suma
{const c={present:['a','b'],sets:[{reps:1,dist:400,timed:false},set,{reps:4,dist:50,timed:false}],logs:Array.from({length:10},(_,i)=>({si:1,sw:'a',rep:i+1,t:75}))};
 as.deepEqual(C.nedador(c,'b'),{prev:1600,reg:0,dit:0,desc:1600,prop:0});c.manual={0:'fet',2:'mig'};as.deepEqual(C.nedador(c,'a'),{prev:1600,reg:1000,dit:500,desc:0,prop:1500});c.manual[2]='no';as.deepEqual(C.nedador(c,'b'),{prev:1600,reg:0,dit:400,desc:1000,prop:400});
 c.cnd={1:{per:{a:{d:50}}}};as.equal(C.nedador(c,'a').reg,500)}
console.log('OK compliment');
