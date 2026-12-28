// Calendari de tests amb plans inventats. node scripts/test-calendari-tests.cjs
const T=require('../shared/calendari-tests.js'),P=require('../shared/plan.js'),as=require('assert');let n=0;
function pla(comps,kind='comp',start='2026-12-28',end='2027-07-31'){const p={start,end,kind,km:24,min:105,days:{},over:{},pr:Object.fromEntries(comps.map(c=>[c.id,[c.pr,c.tp||0]]))};const r=P.propose(p,comps,()=>'m'+n++);p.m=r.m;p.macs=r.macs;const W=P.weeks(p,comps),ctx={dies:()=>[0,1,2,3,4],min:()=>105};return{p,W,comps,dia:d=>P.day(p,W,comps,d,ctx)}}
const C=[{id:'a',d:'2027-03-19',e:'2027-03-21',t:'Campionat A',pr:'A',tp:2},{id:'b',d:'2027-02-06',e:'2027-02-07',t:'Trofeu B',pr:'B'},{id:'c',d:'2027-01-16',e:'2027-01-16',t:'Jornada C',pr:'C'},{id:'d',d:'2027-06-25',e:'2027-06-27',t:'Final A',pr:'A',tp:2}];
const comprova=(o,l)=>{for(const x of l){const y=o.dia(x.d);as(y&&!y.off,x.d+' sense entrenament');as(y.w.t===1,'afinament');as(y.w.m.k!=='transicio');as(x.d>=o.avui);as.equal(T.revisa(x.d,o),'');for(const c of o.comps){const ab=P.diff(x.d,c.d);if(c.pr==='A')as(ab<=0||ab>10,x.d+' massa a prop de '+c.t);if(c.pr==='B')as(ab<=0||ab>4)}}
 for(let i=1;i<l.length;i++)as(P.diff(l[i-1].d,l[i].d)>=7,'massa junts');for(const x of l.filter(x=>x.moment==='repeticio')){const s=P.diff(P.monday(x.ref),P.monday(x.d))/7;as(s>=4&&s<=6,'separació '+s);as(l.some(y=>y.d===x.ref&&y.p===x.p)||o.no||o.fets?.some(f=>f.date===x.ref))}};
let o={...pla(C),avui:'2026-12-28',nv:3},r=T.proposa(o);if(process.argv[2]){console.log(o.W.map(w=>w.mon+' '+w.m.k+' '+w.f+' '+w.t).join('\n'));console.log(r.l.map(x=>`${x.d} ${x.n} | ${x.cicle} | ${x.moment} | ${x.motiu} | ref ${x.ref||''}`).join('\n'),r.salts)}
comprova(o,r.l);as(r.l.length>=4&&r.l.length<=12,String(r.l.length));as(r.l.some(x=>x.moment==='repeticio'));
// Aleví: res de 16×50 ni 6×100. Benjamí: cap test.
r=T.proposa({...o,nv:2});comprova(o,r.l);as(r.l.length&&!r.l.some(x=>['mrp-16x50','max-6x100'].includes(x.p)));as.equal(T.proposa({...o,nv:1}).no,'petits');
// Pla de tècnica, sense cap A
o={...pla([],'tec'),avui:'2026-12-28',nv:2};r=T.proposa(o);comprova(o,r.l);as(r.l.length);
// Un test ja fet compta com a primer, i el següent es compara amb ell
o={...pla(C),avui:'2027-01-11',nv:3,fets:[{p:'regular-10x100',date:'2027-01-05'}]};r=T.proposa(o);comprova(o,r.l);as(!r.l.some(x=>x.moment==='inici'&&x.p==='regular-10x100'&&x.d<'2027-02-01'),JSON.stringify(r.l[0]));
// Confirmar-ne un no en fa sortir un altre d'igual al costat; treure'n un no el substitueix
{const a=T.proposa({...pla(C),avui:'2026-12-28',nv:3}),f=a.l[0],b=T.proposa({...pla(C),avui:'2026-12-28',nv:3,fixos:[{p:f.p,d:f.d}]});as.deepEqual(b.l.map(x=>x.d+x.p),a.l.map(x=>x.d+x.p));as(b.l[0].ok);const q=a.l.find(x=>x.moment==='repeticio'),c=T.proposa({...pla(C),avui:'2026-12-28',nv:3,no:[q.id]});as(!c.l.some(x=>x.id===q.id)&&c.l.length<=a.l.length);const m=T.proposa({...pla(C),avui:'2026-12-28',nv:3,fixos:[{p:f.p,d:'2027-03-17'}]}).l.find(x=>x.ok);as(m.avis)}
// Passada la temporada no proposa res; una A cada quinze dies deixa poc espai i ho diu
o={...pla(C),avui:'2027-09-01',nv:3};as.equal(T.proposa(o).l.length,0);
const D=Array.from({length:8},(_,i)=>{const d=new Date(Date.UTC(2027,0,9+i*7)).toISOString().slice(0,10);return{id:'x'+i,d,e:d,t:'Cursa '+i,pr:'A',tp:1}});o={...pla(D,'comp','2026-12-28','2027-03-07'),avui:'2026-12-28',nv:3};comprova(o,T.proposa(o).l);
as(/falten 3 dies/.test(T.revisa('2027-03-16',{...pla(C),avui:'2026-12-28'})||'')||/afinament/.test(T.revisa('2027-03-16',{...pla(C),avui:'2026-12-28'})));
console.log('OK calendari de tests');
