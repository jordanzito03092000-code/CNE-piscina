const A=require('../shared/assist.js'),eq=require('assert').deepStrictEqual;
const g={id:'g',name:'G',members:[{k:'x',n:'X'},{k:'y',n:'Y'}],sched:[{from:'2026-12-21',slots:[{d:0,t:'18:00',min:60},{d:0,t:'07:00',min:60},{d:2,t:'18:00',min:60}]}]};
const S=(r,a='2026-12-14',b='2026-12-30')=>A.sessions([g],r,a,b);
eq(S({}).map(s=>s.id),['2026-12-21|g|07:00','2026-12-21|g|18:00','2026-12-23|g|18:00','2026-12-28|g|07:00','2026-12-28|g|18:00','2026-12-30|g|18:00']); // res abans de crear el grup
const now=new Date(2026,11,28,12,0);
eq(A.pending(S({}),now).length,4);
const rec=(id,l,o={})=>{const[d,gg,t]=id.split('|');return{id,g:gg,d,t,min:60,done:true,m:1000,pm:1000,l,...o}};
const R={};for(const r of[rec('2026-12-21|g|07:00',{x:{n:'X',s:'p'},y:{n:'Y',s:'j'}}),rec('2026-12-21|g|18:00',{x:{n:'X',s:'p'},y:{n:'Y',s:'a'}},{m:null}),rec('2026-12-23|g|18:00',{},{done:false})])R[r.id]=r;
eq(A.pending(S(R),now).map(s=>s.id),['2026-12-28|g|07:00']);
let st=A.stats(S(R),g.members,true);eq([st.pc,st.n,st.m,st.noM],[50,2,1000,1]);eq(st.per.map(x=>[x.k,x.pc]),[['y',0],['x',100]]);
eq(A.stats(S(R),g.members,false).pc,67);eq(A.stats([],g.members,true).pc,null);
// Canviar l'horari no toca el passat ni duplica una llista ja feta avui
const g2={...g,sched:A.setSlots(g,[{d:0,t:'19:00',min:90}],'2026-12-28')};
eq(A.sessions([g2],R,'2026-12-21','2026-12-28').map(s=>s.id),['2026-12-21|g|07:00','2026-12-21|g|18:00','2026-12-23|g|18:00','2026-12-28|g|19:00']);
const R2={...R,'2026-12-28|g|18:00':rec('2026-12-28|g|18:00',{})};
eq(A.sessions([g2],R2,'2026-12-28','2026-12-28').map(s=>s.id),['2026-12-28|g|18:00']);
// Grup esborrat: es conserven les llistes i desapareixen les pendents
eq(A.sessions([{...g,deleted:true}],R,'2026-12-21','2026-12-30').length,3);
// Canvi d'hora oficial
eq(A.addDays('2026-10-24',2),'2026-10-26');eq(A.addDays('2027-03-27',2),'2027-03-29');
eq(A.merge({a:{id:'a',v:1,dirty:true},b:{id:'b',v:1}},[{id:'a',v:2},{id:'b',v:2},{id:'c',v:1}]),{a:{id:'a',v:1,dirty:true},b:{id:'b',v:2},c:{id:'c',v:1}});
// Dies de cada nedador: només surt a la llista quan li toca; un dia extra no mou el percentatge
const g3={...g,members:[{k:'x',n:'X',days:[0]},{k:'y',n:'Y',days:[2]},{k:'z',n:'Z'}]};
eq(A.due(g3,'2026-12-21').map(m=>m.k),['x','z']);eq(A.due(g3,'2026-12-23').map(m=>m.k),['y','z']);
eq(A.pending(A.sessions([{...g,members:[{k:'x',n:'X',days:[0]}]}],{},'2026-12-23','2026-12-23'),now),[]); // dimecres no toca a ningú
const R3={a:rec('2026-12-21|g|18:00',{x:{n:'X',s:'a'},z:{n:'Z',s:'p'}}),b:rec('2026-12-23|g|18:00',{y:{n:'Y',s:'p'},x:{n:'X',s:'p',x:true},z:{n:'Z',s:'p'}})};
st=A.stats(A.sessions([g3],R3,'2026-12-21','2026-12-23'),g3.members,true);
eq(st.per.map(x=>[x.k,x.pc,x.ex]),[['x',0,1],['y',100,0],['z',100,0]]);eq(st.pc,75);
// Qui competeix no queda pendent ni compta com a falta
{const g4={id:'c',name:'C',sched:[{from:'2026-12-01',slots:[{d:0,t:'18:00',min:60}]}],members:[{k:'x',n:'X'},{k:'y',n:'Y'}]},d='2026-12-21',R4={s:{id:d+'|c|18:00',g:'c',d,t:'18:00',min:60,done:true,l:{x:{s:'a'},y:{s:'p'}}}},L4=A.sessions([g4],R4,d,d),f=k=>k==='x';
 const s4=A.stats(L4,g4.members,true,f);eq([s4.pc,s4.per.find(m=>m.k==='x').cp],[100,1]);eq(A.pending(A.sessions([g4],{},d,d),new Date(2026,11,22),()=>true),[])}
console.log('assistència: proves correctes');
