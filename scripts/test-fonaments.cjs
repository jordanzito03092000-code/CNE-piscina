// Cada proposta diu quins criteris són signats i quins no, tal com són al registre.
const as=require('assert/strict'),F=require('../shared/fonaments.js'),C=require('../shared/criteris.js');
const r=F.de({zones:{AEL:800,VEL:200,Suau:100},pr:1});as.deepEqual(r.ok.map(x=>x.id),['zones.factors','sessio.recuperacio','zones.curtes','sessio.velocitat']);as(r.no.some(x=>x.id==='sessio.metres_minut'));
for(const x of r.ok)as.equal(C.estat(x.id),'validat');for(const x of r.no)if(C.L[x.id])as.notEqual(C.estat(x.id),'validat');for(const x of[...r.ok,...r.no])as(x.t,x.id);
as(!F.de({zones:{AEL:8},mpm:30}).no.some(x=>x.id==='sessio.metres_minut'));as.deepEqual(F.de({zones:null,fis:1}).ok,[]);as(F.de({zones:null,fis:1}).no.some(x=>x.id==='dosi'));as(F.de({zones:{VEL:1},ot:1}).re.some(t=>/mancança física/.test(t)));
console.log('fonaments: proves correctes');
