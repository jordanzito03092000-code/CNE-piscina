const T=require('../shared/tria.js'),A=require('assert'),eq=A.deepStrictEqual,fs=require('fs'),w={};
new Function('w',fs.readFileSync(__dirname+'/../minimes-data.js','utf8').replace('const MINIMES_DATA','w.M'))(w);new Function('w',fs.readFileSync(__dirname+'/../fan-data.js','utf8').replace('const FAN_SNAPSHOT','w.F'))(w);
const ev=(n,dist,stroke,sex='X',relay=false)=>({n,dist,stroke,sex,relay,name:dist+' m '+stroke,years:[[null,2013]]});
const E=(l,o={})=>({id:'e',title:'4ª J LLIGA',start:'2027-01-16',program:{events:l,limits:['Infantil: màxim de 3 proves per sessió en les Jornades 1, 2, 4 i 5.','Infantil: màxim de 6 proves en la Jornada 3.']},...o});
const S={cat:'Infantil',from:'2026-01-10',to:'2027-02-21',date:'2027-03-12',cols:[{sex:'F',ranges:[[2013,2013]]}],times:{'25':{'100|Lliure':[60],'200|Esquena':[150],'50|Braça':[36]},'50':{'100|Lliure':[62]}}},L={id:'a',year:2013,sex:'F',cat:'Infantil'};
const m=(d,st,t,date='2026-12-01',pool='25 m')=>({d,st,t,date,pool}),P=(l,o={},e={})=>T.proposa(E(l,e),L,{sets:[S],marques:[],...o}),tr=r=>r.proves.filter(x=>x.tria).map(x=>x.ev.n),mo=(r,n)=>r.proves.find(x=>x.ev.n===n).motius.map(x=>x.k);
const base=[ev(1,100,'Lliure'),ev(2,50,'Papallona'),ev(3,25,'Braça'),ev(4,200,'Esquena'),ev(5,50,'Lliure'),ev(6,75,'Braça'),ev(7,50,'Braça')];
let r=P(base,{marques:[m(100,'Lliure',60.5),m(200,'Esquena',149,'2025-12-01'),m(50,'Braça',35),m(50,'Lliure',30),m(50,'Papallona',35),m(25,'Braça',17),m(75,'Braça',60)]});
eq(tr(r),[1,4]);eq(mo(r,1),['prop','ultima']);eq(mo(r,4),['data','ultima']);eq(mo(r,7),['ok']);eq(r.limit,{n:3,norma:true});// qui ja té el temps no necessita repetir-la
const alt=E([ev(1,100,'Lliure')],{id:'f',start:'2027-02-06'});eq(mo(P(base,{marques:[m(100,'Lliure',60.5)],properes:[alt]}),1),['prop']);// encara té una altra ocasió
eq(mo(P(base,{marques:[m(100,'Lliure',60.5)],properes:[{...alt,start:'2027-03-06'}]}),1),['prop','ultima']);
eq(mo(P(base,{marques:[m(100,'Lliure',60.5)]},{start:'2027-03-06'}),1),[]);// fora de termini ja no compta
r=P(base,{marques:base.map(x=>m(x.dist,x.stroke,999)),prefs:{'50|Lliure':'v','100|Lliure':'n'}});eq(tr(r),[5]);eq(mo(r,1),['no']);
r=P(base,{marques:[m(100,'Lliure',60.5)],prefs:{'100|Lliure':'n'}});A(!tr(r).includes(1)&&mo(r,1).includes('prop'));// mai es proposa el que prefereix no nedar, però es veu el motiu
eq(P([ev(1,100,'Lliure','M')]).proves.length,0);eq(P([ev(1,100,'Lliure'),ev(2,100,'Lliure')]).proves.length,1);
r=P([ev(1,100,'Lliure','M'),ev(2,100,'Lliure','F'),ev(3,200,'Esquena','M'),ev(4,200,'Esquena','F'),ev(5,50,'Braça','F')]);eq(T.justes(E([ev(2,100,'Lliure'),ev(3,200,'Esquena','M'),ev(4,200,'Esquena','F'),ev(5,1500,'Lliure'),ev(6,100,'Braça')]),[2,4,6]).map(x=>[x[0].n,x[1].n]),[[2,4]]);
eq(T.limit(E([],{title:'3ª J LLIGA'}),'Infantil').n,6);eq(T.limit(E([],{title:'6ª J LLIGA'}),'Infantil'),{n:3,norma:false});eq(T.limit(E([]),'Aleví').norma,false);
eq(T.proposa(E([ev(1,100,'Lliure')]),{...L,cat:'Benjamí'},{sets:[S],marques:[m(100,'Lliure',60.5)]}).proves[0].motius,[]);// als petits, cap mínima
r=T.proposa(E([ev(1,100,'Lliure'),ev(3,200,'Braça')]),{...L,year:2009,cat:'Júnior'},{});eq([tr(r),mo(r,1)],[[],['nova']]);// a un júnior no se li inventa una prova
r=P([ev(1,50,'Lliure'),ev(3,50,'Braça'),ev(5,50,'Esquena'),ev(7,50,'Papallona')]);eq(tr(r).length,1);
// Programes reals i nedadors inventats: mai més del límit, mai una prova que no pot nedar ni repetida
let n=0,s=3;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,cat=y=>y>2018?'Prebenjamí':y>2017?'Prebenjamí':y>2015?'Benjamí':y>2013?'Aleví':y>2011?'Infantil':y>2008?'Júnior':'Absolut',Q=w.F.events.filter(e=>e.program?.events?.length),t0=Date.now();
for(const e of Q)for(let y=2004;y<=2019;y++)for(const sex of['F','M'])for(let i=0;i<4;i++){const sw={id:'x',year:y,sex,cat:cat(y)},ms=[],pr={};for(const v of T.individuals(e,sw)){if(rnd()<.6)ms.push(m(v.dist,v.stroke,v.dist*(.55+rnd()*.3),rnd()<.3?'2025-11-01':'2026-12-01'));if(rnd()<.2)pr[T.clau(v)]='vin'[Math.floor(rnd()*3)]}
 const r=T.proposa(e,sw,{sets:w.M.sets,marques:ms,prefs:pr,properes:Q}),t=r.proves.filter(x=>x.tria);A(t.length<=r.limit.n&&t.length<=3);A(t.every(x=>x.ev.years.some(([a,b])=>(a==null||y>=a)&&y<=b)&&!x.ev.relay&&pr[T.clau(x.ev)]!=='n'));eq(new Set(t.map(x=>T.clau(x.ev))).size,t.length);n++}
console.log('tria de proves: correcta,',n,'casos en',Date.now()-t0,'ms');
