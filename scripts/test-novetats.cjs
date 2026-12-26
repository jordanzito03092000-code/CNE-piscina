const a=require('assert'),N=require('../shared/novetats.js');
const L=[{id:'c',d:'2027-01-02',per:['gran'],t:'C',x:'x'},{id:'b',d:'2027-01-01',per:['gran','petit'],t:{gran:'BG',petit:'BP'},x:{gran:'1',petit:'2'}},{id:'a',d:'2026-12-01',per:['piscina'],t:'A',x:'x'}];
a.deepEqual(N.noves('gran',['b'],false,L).map(x=>x.id),['c'],'només les no vistes');
a.deepEqual(N.noves('petit',null,false,L).map(x=>x.t),['BP'],'text de cada públic');
a.equal(N.noves('gran',null,true,L).length,0,'qui estrena no veu les antigues');a.equal(N.noves('gran',['a','b','c'],false,L).length,0);
a.deepEqual(N.canvis(null,{x:'1'}),[],'primera visita');a.deepEqual(N.canvis({x:'1',y:'2'},{x:'1',y:'3',z:'4',w:''}),['y','z']);
a.equal(new Set(N.LLISTA.map(x=>x.id)).size,N.LLISTA.length);
for(const n of N.LLISTA)for(const q of n.per){const m=N.per(q).find(x=>x.id===n.id);a(m.t&&m.x&&!m.v===!m.b,n.id+' '+q);a(m.x.length<190,n.id+' massa llarg')}
console.log('novetats: proves correctes');
