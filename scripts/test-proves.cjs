const a=require('assert'),fs=require('fs'),V=require('../shared/proves.js');
const src=fs.readFileSync(__dirname+'/../app.js','utf8'),i=src.indexOf('function parseTraining'),j=src.indexOf('const forCat',i),{parseTraining,metres}=new Function(src.slice(i,j)+';return{parseTraining,metres}')();
const E=(dist,stroke,sex,years,x={})=>({n:1,name:x.name||dist+' m '+stroke,dist,stroke,sex,years,relay:false,legs:1,...x});
a.equal(V.cat(2017,'2026-12-01'),'Benjamí');a.equal(V.cat(2017,'2027-04-01'),'Benjamí');a.equal(V.cat(2012,'2027-04-01'),'Infantil');a.equal(V.cat(2008,'2027-01-01'),'Absolut');a.equal(V.cat(2014,'2027-01-01'),'Aleví');
a.equal(V.focus(E(15,'','F',[],{name:'15 m Sortida amb subaquàtic'})).k,'hab|sortida');a.equal(V.focus(E(5,'Lliure','F',[],{name:'5 m Lliure + Viratge + 7,5m. Esq'})).k,'hab|viratge');a.equal(V.focus(E(150,'Estils','F',[])).fam,'e');a.equal(V.focus(E(600,'Lliure','F',[])).fam,'l');
const inf=[[2012,2013]],C=[{id:'x',d:'2027-01-16',t:'J4',pr:'',prog:[E(200,'Braça','X',inf),E(1500,'Lliure','M',inf),E(800,'Lliure','F',inf),E(100,'Papallona','X',[[2014,2015]]),E(25,'Esquena','X',[[2019,2019]]),E(75,'Lliure','X',[[2016,2017]])]},{id:'no',d:'2027-01-10',t:'No hi va',pr:'X',prog:[E(50,'Esquena','X',inf)]}];
const sw=(k,year,sex,o={})=>({k,name:k,year,sex,...o}),S=[sw('noia',2013,'F'),sw('noi',2012,'M'),sw('ale',2014,'F',{days:[0]}),sw('pet',2019,'M'),sw('ben',2016,'F'),sw('sense',null,'F')];
const ds=[['2026-12-28','AEL'],['2026-12-29','AEI'],['2026-12-30','AEM'],['2026-12-31','VO2'],['2027-01-01','RP']].map(([d,z],n)=>({d,z,n,m:4000,min:105}));
const W=V.setmana(ds,S,C);
for(const x of ds)for(const g of W[x.d]){for(const s of g.qui)a(C[0].prog.some(ev=>V.pot(ev,s)&&V.focus(ev).k===g.o.f.k),`${s.k} no pot nedar ${g.o.f.nom}`);a(g.o.c.id!=='no')}
a(W[ds[0].d].some(g=>g.cat==='Aleví'));a(!W[ds[1].d].some(g=>g.cat==='Aleví'),'només els dies que ve');
for(const k of['noia','noi']){const fets=new Set(ds.flatMap(x=>W[x.d].filter(g=>g.qui.some(s=>s.k===k)).map(g=>g.o.f.k)));a(fets.size>1,k+' varia de prova')}
// Preferència i tria manual
const pv=V.opcions([sw('n',2013,'F',{prefs:()=>({'200|Braça':'v'})})],C,'2026-12-28','AEM');a.equal(pv[0].f.k,'200|Braça');
a.equal(V.setmana(ds,[S[0]],C,{'2026-12-28':{Infantil:'800|Lliure'}})['2026-12-28'][0].o.f.k,'800|Lliure');
// Totes les sessions possibles: el format es llegeix, quadren els metres i els petits no porten zones altes.
let n=0;const F=[[15,'','15 m Sortida amb subaquàtic'],[10,'Esquena','10 m Nado Subaquàtic Esquena'],[5,'Lliure','5 m Lliure + Viratge']].map(([d,s,name])=>V.focus(E(d,s,'X',[],{name})));
for(const st of['Lliure','Esquena','Braça','Papallona','Estils'])for(const d of[25,50,75,100,150,200,400,800,1500])if(!(st==='Estils'&&d<100))F.push(V.focus(E(d,st,'X',[])));
for(const ct of V.CATS)for(const f of F)for(const ph of[0,1,2])for(const z of['AEL','AEM','AEI','VO2','RP'])for(const[m,min]of[[4800,120],[3000,75],[1500,60]])for(const rel of[[],[{peus:true,st:'Esquena'}],[{st:'Estils'}]]){
 const s=V.sessio({cat:ct,f,ph,z,m,min,rel}),b=parseTraining(s.text),t=[ct,f.k,ph,z,m].join(' ');n++;a.equal(metres(b),s.m,t);a(b.every(x=>x.items.every(i=>i.reps&&i.dist)),t+'\n'+s.text);a(s.m<=m*1.12+60,`${t}: ${s.m}\n${s.text}`);
 // Seguretat: als petits, cap sèrie sense respirar ni més de 5 m sota l'aigua.
 if(V.CATS.indexOf(ct)<2){a(!/sense respirar|no respir/i.test(s.text),t);for(const x of s.text.matchAll(/(\d+) m (?:sota|subaqu)/g))if(!s.text.includes('Habilitat: '+f.nom)||!f.nom.includes(x[0]))a(+x[1]<=5,t+x[0])}
 if(V.CATS.indexOf(ct)<2)a(!/\b(VO2|AEI|RP)\b/.test(s.text),t);if(ct==='Aleví')a(!/VO2/.test(s.text));if(m===4800&&min===120)a(s.m>=Math.min(m,min*V.RIT[V.CATS.indexOf(ct)])*.93,`${t} curt: ${s.m}`)}
const r=(st,x,y)=>Math.pow(y/x,1.1);a.equal(V.perfil({'50|Lliure':30,'100|Lliure':70},{fam:'c',d:100,st:'Lliure'},r).tipus,'aguantar');a.equal(V.perfil({'50|Lliure':30,'100|Lliure':61},{fam:'c',d:100,st:'Lliure'},r).tipus,'velocitat');a.equal(V.perfil({'50|Lliure':30},{fam:'c',d:100,st:'Lliure'},r),null);
console.log('proves i entrenaments: '+n+' sessions correctes');
