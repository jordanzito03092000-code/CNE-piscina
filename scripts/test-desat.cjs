// Com es parteix i s'ajunta la planificació per desar-la. Dades inventades. node scripts/test-desat.cjs
const D=require('../shared/desat.js'),as=require('assert'),eq=as.deepEqual;
const s=(n,m=100)=>({n,z:'AEL',b:[{n:'P',p:1,i:[{r:4,d:m,z:'AEL',st:'Lliure'}]}]});
const p={id:'g1',km:20,start:'2026-09-07',v:3,dirty:9,days:{'2026-12-28':{m:3000,ses:{'Aleví':s('a'),'Infantil1':s('b')}},'2026-12-31':{ses:{'Aleví':s('c')}},'2027-01-04':{ty:'AEL'}}};
// Partir i ajuntar no perd ni canvia res
{const{cos,ses}=D.separa(p);eq(cos,{id:'g1',km:20,start:'2026-09-07',days:{'2026-12-28':{m:3000},'2027-01-04':{ty:'AEL'}}});eq(Object.keys(ses),['2026-12-28|Aleví','2026-12-28|Infantil1','2026-12-31|Aleví']);
 const{v,dirty,...net}=p;eq(D.ajunta(cos,ses),net);eq(D.setmanes(p),['2026-12-28']);const f=D.fila('g1','2026-12-28',D.deSetmana(p,'2026-12-28'));eq([f.id,f.deleted,f.de],['g1~2026-12-28',true,'g1']);eq(D.deFila(JSON.parse(JSON.stringify(f))),ses)}
eq(D.llegeixId('g-1a2b~2026-12-28'),{g:'g-1a2b',mon:'2026-12-28'});eq(D.llegeixId('cne-llicencies'),null);as((`g-`+'x'.repeat(36)+'~2026-12-28').length<=60,'l’identificador hi cap');
// Postgres canvia l'ordre de les claus: el resum ha de ser el mateix
as.equal(D.empremta({b:1,a:{d:2,c:null}}),D.empremta({a:{d:2},b:1}));as.notEqual(D.empremta(s('a',100)),D.empremta(s('a',200)));
// Treure un entrenament no deixa dies buits ni toca la resta del dia
{const q=JSON.parse(JSON.stringify(p));D.posa(q,'2026-12-31|Aleví',null);as(!q.days['2026-12-31']);D.posa(q,'2026-12-28|Aleví',null);D.posa(q,'2026-12-28|Infantil1',null);eq(q.days['2026-12-28'],{m:3000})}
// Fusió: aquí, base i servidor
{const a=s('a'),b=s('b'),c=s('c'),E=D.empremtes,k='2026-12-28|X',y='2026-12-29|X',f=(x,z,w)=>D.fusiona(x,z,w);
 eq(f({[k]:b},E({[k]:a}),{[k]:a}),{v:{[k]:b},conf:{}},'només jo');eq(f({[k]:a},E({[k]:a}),{[k]:b}),{v:{[k]:b},conf:{}},'només l’altre');eq(f({[k]:b},E({[k]:a}),{[k]:c}),{v:{[k]:b},conf:{[k]:c}},'tots dos');
 eq(f({[k]:b},E({[k]:a}),{[k]:b}),{v:{[k]:b},conf:{}},'el mateix canvi');eq(f({[k]:a},{},{[y]:b}),{v:{[k]:a,[y]:b},conf:{}},'dies diferents');eq(f({},E({[k]:a}),{[k]:a}),{v:{},conf:{}},'l’he tret');eq(f({[k]:a},E({[k]:a}),{}),{v:{},conf:{}},'l’ha tret');eq(f({[k]:b},E({[k]:a}),{}),{v:{[k]:b},conf:{[k]:null}},'jo el canvio i ell el treu')}
as(D.dins('2026-12-28','2026-12-29'));as(D.dins('2026-11-02','2026-12-29'));as(!D.dins('2026-10-26','2026-12-29'));as(!D.dins('2027-03-01','2026-12-29'));
as.match(D.motiu({code:'23514',message:'x'}),/massa gran/);as.match(D.motiu({message:'new row violates row-level security policy'}),/permís/);as(D.xarxa(new Error('Failed to fetch')));as(!D.xarxa({code:'23514',message:'violates check constraint'}));
console.log('OK desat');
