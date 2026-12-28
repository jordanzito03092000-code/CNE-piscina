// Proves de la unió de canvis de dos entrenadors. Dades inventades.
const assert=require('assert'),{junta,canon,igual}=require('../shared/junta.js');
const b={name:'Nedadora U',year:2013,refs:{'25 m':{Lliure:{t:70,d:100}}},man:[{id:'m1',t:70}],plan:{e1:[1,2]}};
const c=x=>structuredClone(x);
{const m=c(b),s=c(b);m.refs['25 m'].Lliure.t=69;s.man.push({id:'m2',t:33});const r=junta(b,m,s);assert.equal(r.conf.length,0);assert.equal(r.v.refs['25 m'].Lliure.t,69);assert.equal(r.v.man.length,2)}
{const m=c(b),s=c(b);m.year=2012;s.year=2014;const r=junta(b,m,s);assert.equal(r.v.year,2012);assert.deepEqual(r.conf,[{cami:'year',queda:2012,altra:2014}])}
{const m=c(b),s=c(b);m.man=[];s.plan.e1=[1,2,3];const r=junta(b,m,s);assert.deepEqual(r.v.man,[]);assert.deepEqual(r.v.plan.e1,[1,2,3]);assert.equal(r.conf.length,0)}
{const m=c(b),s=c(b);m.plan.e1=[2];s.plan.e1=[1,2,5];assert.deepEqual(junta(b,m,s).v.plan.e1,[2,5])}
{const m=c(b),s=c(b);m.man=[];s.man[0].t=68;const r=junta(b,m,s);assert.equal(r.conf.length,1,'esborrar i editar alhora s’anota');assert.deepEqual(r.v.man,[])}
{const m=c(b),s=c(b);m.refs['25 m'].Lliure={t:68,d:100,src:'FAN'};s.refs['25 m'].Lliure={t:66,d:100};const r=junta(b,m,s);assert.equal(r.v.refs['25 m'].Lliure.t,66);assert.equal(r.conf.length,0)}
{const m={name:'X',year:2010,man:[{id:'a'}]},s={name:'X',year:2011,man:[{id:'b'}]};const r=junta(undefined,m,s);assert.equal(r.v.year,2011);assert.equal(r.v.man.length,2);assert.equal(r.conf.length,1)}
{const m=c(b),s=c(b);delete m.refs;const r=junta(b,m,s);assert.equal(r.v.refs,undefined)}
assert(igual({a:1,b:null,c:[{y:1,x:2}]},{c:[{x:2,y:1}],a:1}));assert.equal(canon({b:1,a:2}),'{"a":2,"b":1}');
// Convergència: apliquen canvis a l'atzar dos mòbils i tots dos acaben igual.
let x=7;const R=n=>(x=(x*1103515245+12345)%2147483648)%n;
for(let k=0;k<3000;k++){let srv=c(b),A=c(b),B=c(b),bA=c(b),bB=c(b);const mou=o=>{const q=R(5);if(q===0)o.year=2005+R(12);else if(q===1)o.man.push({id:'m'+R(9),t:R(90)});else if(q===2)o.man.splice(R(3),1);else if(q===3)o.plan['e'+R(3)]=[R(5)];else o.refs['25 m'].Lliure={t:50+R(40),d:100}};
 for(let i=0;i<4;i++){mou(A);mou(B);A=c(junta(bA,A,srv).v);srv=c(A);bA=c(A);B=c(junta(bB,B,srv).v);srv=c(B);bB=c(B)}
 A=junta(bA,A,srv).v;assert(igual(A,B)&&igual(B,srv),'no convergeixen')}
console.log('unió de canvis: proves correctes');
