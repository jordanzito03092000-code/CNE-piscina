const assert=require('assert'),E=require('./fan-estat.js'),V=require('../shared/vigencia.js');
const src={label:'NORMATIVA LLIGA BASE',url:'u'},ev=(id,start,x={})=>({id,title:id,start,end:start,...x}),pr={events:[{n:1}],limits:[],source:'NORMATIVA LLIGA BASE',sourceUrl:'u'};
// Regressió: si fallen alhora les normatives i el PDF, els programes de la Lliga Base no es perden.
{const cal={rows:[{id:'r1',d:'2027-01-10',t:'Lliga Base 2',program:pr}]};const r=E.programes(cal,cal,[],true,()=>false);assert.deepEqual(r.rows[0].program,pr);assert.deepEqual(cal.rows[0].program,pr)}
{const cal={rows:[{id:'r1',d:'2027-01-10',t:'Lliga Base 2',program:pr}]};assert.equal(E.programes(cal,cal,[],false,()=>false).rows[0].program,undefined);const n=E.programes(cal,cal,[{comp:'2027-01-10',events:[{n:2}],limits:[],source:src}],false,()=>false);assert.equal(n.rows[0].program.events[0].n,2)}
assert(!E.lecturaBona([],[1]));assert(!E.lecturaBona([1,2],Array(17).fill(1)));assert(E.lecturaBona(Array(16).fill(1),Array(17).fill(1)));assert(E.lecturaBona([1],undefined));
{const a={events:[ev('a','2027-01-10',{deadline:{close:'2027-01-05'}}),ev('b','2027-02-01'),ev('p','2026-10-01'),ev('z','2027-03-01',{program:{events:[1]}})]},b={events:[ev('a','2027-01-11',{deadline:{close:'2027-01-06'}}),ev('n','2027-04-01'),ev('z','2027-03-01',{program:{events:[1,2]}})]};
 assert.deepEqual(E.canvis(a,b,'2026-12-28').map(x=>x.id+x.c).sort(),['adata','atermini','btreta','nnova','zproves']);assert.deepEqual(E.canvis(a,a,'2026-12-28'),[]);for(const x of E.canvis(a,b,'2026-12-28'))assert(V.frase(x).length>5)}
const t0='2026-12-28T06:00:00Z',base={consulta:t0,intent:t0,canvi:t0,falla:[],canvis:[]},o=(h,x={})=>({ara:new Date(Date.parse(t0)+h*36e5).toISOString(),fallades:[],haCanviat:false,nous:[],avui:'2026-12-28',...x});
assert.equal(E.estat(base,o(3)).desa,false,'sense canvis no hi ha commit');assert.equal(E.estat(base,o(21)).desa,true);assert.equal(E.estat(base,o(1,{haCanviat:true})).desa,true);
{const r=E.estat(base,o(1,{fallades:['normatives']}));assert(r.desa);assert.equal(r.e.consulta,t0,'si falla, la consulta bona és l’anterior');assert.equal(E.estat(r.e,o(2,{fallades:['normatives']})).desa,false);assert.equal(E.estat(r.e,o(3)).desa,true,'quan es recupera, es diu')}
{const T=Date.parse(t0),H=36e5;assert.equal(V.vigencia(base,null,T+10*H).n,'ok');assert.equal(V.vigencia(base,null,T+40*H).n,'vell');assert.equal(V.vigencia(base,T+39*H,T+40*H).n,'dubte');assert.equal(V.vigencia({},null,T).n,'dubte')}
console.log('estat del calendari: proves correctes');
