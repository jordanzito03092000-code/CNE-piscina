const C=require('../shared/classif.js'),A=require('assert'),eq=A.deepStrictEqual,w={};new Function('w',require('fs').readFileSync(__dirname+'/../minimes-data.js','utf8').replace('const MINIMES_DATA','w.M'))(w);
const S={from:'2026-01-10',to:'2027-02-21',date:'2027-03-12',cols:[{sex:'F',ranges:[[2013,2013]]},{sex:'F',ranges:[[2012,2012]]},{sex:'F',ranges:[[2011,2013]]}],times:{'25':{'100|Lliure':[60,58,57]},'50':{'100|Lliure':[62,60,59]}},prev:{times:{'25':{'100|Lliure':[61,59,58]},'50':{}}}},L={year:2013,sex:'F'};
const m=(t,date='2026-12-01',pool='25 m')=>({d:100,st:'Lliure',pool,t,date}),f=(...x)=>C.mira(S,L,x).files[0];
eq(C.col(S,L),0);eq(C.col(S,{year:2011,sex:'F'}),2);eq(C.col(S,{year:2013}),-1);eq(C.col(S,{year:2000,sex:'F'}),-1);
eq(f(m(60)).estat,'ok');eq(f(m(60.01)).estat,'prop');eq(f(m(60.01)).falta,.01);eq(f(m(61.8)).estat,'prop');eq(f(m(61.81)).estat,'lluny');
eq(f(m(59,'2025-12-20')).estat,'data');eq(f(m(59,'')).estat,'data');eq(f(m(60,'2026-01-10')).estat,'ok');eq(f(m(60,'2027-02-21')).estat,'ok');eq(f(m(60,'2027-02-22')).estat,'data');
eq([f(m(61),m(61.5,'2026-12-02','50 m')).pool,f(m(61),m(61.5,'2026-12-02','50 m')).min],['50',62]);// compta la piscina on ho té millor
let x=f(m(59,'2025-12-20'),m(61));eq([x.estat,x.t,x.val2.t],['data',59,61]);x=f(m(59,''),m(60));eq([x.estat,x.t],['ok',60]);x=f(m(61,'2025-12-20'),m(62));eq([x.t,x.millor.t],[62,61]);
eq([f(m(60)).prev,f(m(60,'2026-12-01','50 m')).prev],[61,null]);eq(C.mira(S,L,[]).estat,'sense');eq(C.mira(S,L,[{...m(30),d:50}]).files.length,0);
eq([C.fase(S,'2026-12-26'),C.fase(S,'2027-02-21'),C.fase(S,'2027-02-22'),C.fase(S,'2027-03-13')],['obert','obert','tancat','fet']);eq(C.dies('2026-12-26','2027-02-21'),57);
// Tenir la mínima, complir els requisits i estar inscrit són tres coses diferents
{const p=(e,lic,ins,avui='2027-01-01')=>C.passos({org:'FCN',close:'2027-02-24'},{files:[{estat:e}]},lic,ins,avui);eq([p('ok','s').minima,p('ok','s').req,p('ok','s').ins],['si','si','no']);eq(p('ok','').req,'dubte');eq(p('ok','n').req,'no');eq([p('data','s').minima,p('data','s').req],['si','no']);eq(p('prop','s').minima,'no');eq(p('ok','s',1).ins,'si');eq(p('ok','s',0,'2027-02-25').ins,'tard')}
// Dades reals: dates coherents i, si hi ha temporada passada, valors semblants (cap taula mal llegida)
for(const s of w.M.sets){A(s.from<s.to&&s.to<=s.close&&s.close<s.date,s.id);A(s.crit&&s.lic,s.id);
 for(const p of['25','50'])for(const[k,r]of Object.entries(s.times[p])){eq(r.length,s.cols.length);r.forEach((t,i)=>{const q=s.prev?.times[p]?.[k]?.[i];if(q)A(t/q>.95&&t/q<1.05,s.id+k)})}}
console.log('classificacions: proves correctes');
