const P=require('../shared/plan.js'),as=require('assert'),eq=as.deepStrictEqual;let n=0;const id=()=>'m'+n++;
const C=[{id:'a',t:'Final',d:'2027-03-13',e:'2027-03-14'},{id:'b',t:'Lliga',d:'2027-02-06',e:'2027-02-06'},{id:'z',t:'Estiu',d:'2027-07-03',e:'2027-07-04'}];
const ctx={dies:()=>[0,1,2,3,4],min:()=>105};
const mk=(o={})=>({start:'2027-01-04',end:'2027-07-31',km:20,kind:'comp',min:null,pr:{},over:{},days:{},macs:[],m:[],...o});
// La proposta omple sempre exactament la temporada i cada cicle té un macrocicle vàlid
for(const kind of['comp','tec'])for(const pr of[{},{a:['A',2]},{a:['A',2],z:['A',2]},{b:['A',1],a:['A',3],z:['A',2]}])for(let w=1;w<=50;w++){
 const p=mk({kind,pr,end:require('../shared/assist.js').addDays('2027-01-04',7*w-1)}),r=P.propose(p,C,id);
 eq(r.m.reduce((s,m)=>s+m.w,0),w,`${kind} ${JSON.stringify(pr)} ${w}`);as(r.m.every(m=>m.w>=1&&r.macs[m.mac]&&m.km>=0&&m.name&&m.goal));}
let p=mk({pr:{a:['A',2],b:['B',0]}});Object.assign(p,P.propose(p,C,id));let W=P.weeks(p,C);
const w=W.find(x=>x.mon==='2027-03-08');eq(w.m.k,'competicio');eq([W[w.i-1].t,w.t,W[w.i-2].t],[.75,.5,1]);eq(W[w.i+1].m.k,'transicio');
const ds=i=>[0,1,2,3,4,5,6].map(n=>P.day(p,W,C,require('../shared/assist.js').addDays(W[i].mon,n),ctx)).filter(Boolean),sum=a=>a.reduce((s,x)=>s+x.m,0);
for(const x of W)as(Math.abs(sum(ds(x.i))-x.km*1000)<=300,'el volum del dia suma la setmana');
eq(P.day(p,W,C,'2027-03-13',{...ctx,dies:()=>[5]}),null);eq(P.day(p,W,C,'2027-03-12',ctx).t,'Activació curta i sortides');eq(P.day(p,W,C,'2027-03-11',ctx).z,'AEL');
eq(P.day(p,W,C,'2027-01-03',ctx),null);eq(P.day(p,W,C,'2027-09-01',ctx),null);
// L'entrenador mana: volum de la setmana, dia canviat i dia sense entrenament
p.over['2027-01-04']=12;p.days['2027-01-06']={m:3000};p.days['2027-01-07']={off:1};W=P.weeks(p,C);const d0=ds(0);eq(W[0].km,12);eq(d0[2].m,3000);eq(d0[3].m,0);as(sum(d0)<12000+1000);
// Pla i fet: només els dies amb metres; pendents i sense metres queden fora
const r=P.compare(d0,{'2027-01-04':{m:2000},'2027-01-05':{m:0,no:true},'2027-01-06':{m:null}},'2027-01-08');eq([r.n,r.fm,r.falten,r.pm],[2,2000,1,d0[0].m+d0[1].m]);
as(!('adjust' in P),'cap ajust automàtic de volum');
// Els metres del dia són els dels entrenaments posats. Qui encara no en té queda estimat, i es diu.
{const x={d:'2027-01-05',m:4000,z:'AEM',off:false},s=(m,z)=>({m,z,st:{Lliure:m}});
 let y=P.real(x,[]);eq([y.m,y.m0,y.font,y.mse,y.mes],[4000,4000,'cicle',0,4000]);
 y=P.real(x,[{id:'a',cat:'a',n:8,ses:s(3800,{AEM:3000,Suau:800})}]);eq([y.m,y.m0,y.font,y.mes,y.zs.AEM],[3800,4000,'sessio',0,3000]);
 y=P.real(x,[{id:'a',cat:'a',n:5,pct:80,ses:s(3000,{AEL:3000})},{id:'b',cat:'b',n:15,ses:s(4200,{AEI:4200})}]);eq([y.m,y.font,Math.round(y.zs.AEL),Math.round(y.zs.AEI)],[3900,'sessio',750,3150]);
 y=P.real(x,[{id:'a',cat:'a',n:10,pct:80,ses:null},{id:'b',cat:'b',n:10,ses:s(4200,{AEI:4200})}]);eq([y.m,y.font,y.parts[0].m,y.parts[0].ses,y.mse,y.mes],[3700,'mixt',3200,false,2100,1600]);
 y=P.real(x,[{id:'a',cat:'a',n:0,ses:s(3000,{AEL:3000})}]);eq(y.m,3000);
 const D=[P.real(x,[{id:'a',cat:'a',n:8,ses:s(3800,{AEM:3000,Suau:800})}]),P.real({...x,m:2000},[]),{...x,off:true,m:0}],z=P.zones(D);
 eq([z.mse,z.mes,z.ses.AEM,Math.round(z.est.reduce((a,b)=>a+b,0)),z.st.Lliure],[3800,2000,3000,2000,3800]);
 eq(z.mse+z.mes,D[0].m+D[1].m,'zones i metres sumen el mateix')}
// Divendres sol o tres dies: mai falla
for(const dies of[[4],[0,2,4],[0,1,2,3,4,5,6]])as([0,1,2,3,4,5,6].map(k=>P.day(p,W,C,require('../shared/assist.js').addDays('2027-01-11',k),{...ctx,dies:()=>dies})).filter(Boolean).length===dies.length);
console.log('planificació: proves correctes');
