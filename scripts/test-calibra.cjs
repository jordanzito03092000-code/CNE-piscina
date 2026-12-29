// Ritme teòric, calibrat i executat: no es barregen i no es perd cap decisió. Dades inventades. node scripts/test-calibra.cjs
const K=require('../shared/calibra.js'),C=require('../shared/compliment.js'),CR=require('../shared/criteris.js'),as=require('assert'),J=require('../shared/junta.js');
const o={z:'AEI',d:100,st:'Lliure',pool:'25 m'},f={tipus:'test',nom:'10×100',date:'2027-01-10',n:10},e=(id,at,t,x={})=>({id,at,t,font:f,...x});
// Desa font, data, estil, distància, piscina i historial. Canviar-lo no esborra l'anterior.
let l=K.fixa([],o,e('a',1,87.4,{teo:85.3,per:'C'}));as.deepEqual([l[0].z,l[0].d,l[0].st,l[0].pool],['AEI',100,'Lliure','25 m']);let v=K.vigent(l,o);as.equal(v.t,87.4);as.equal(v.teo,85.3);as.deepEqual(v.font,f);
const l1=JSON.stringify(l);l=K.fixa(l,o,e('b',2,86.8));as.equal(K.vigent(l,o).t,86.8);as.equal(l.length,1);as.deepEqual(l[0].hist.map(h=>h.id),['a','b']);as.equal(JSON.stringify(K.fixa([],o,e('a',1,87.4,{teo:85.3,per:'C'}))),l1);
// Només val per a exactament la mateixa repetició: res no s'estén a una altra zona, distància, estil o piscina.
for(const x of[{z:'AEM'},{d:50},{d:200},{st:'Braça'},{pool:'50 m'},{z:'RP'}])as.equal(K.vigent(l,{...o,...x}),null,JSON.stringify(x));
as.notEqual(K.clau({...o,z:'RP',ref:200,d:50}),K.clau({...o,z:'RP',ref:100,d:50}));as.equal(K.clau({...o,ref:0}),K.clau(o));
// Tornar al teòric també queda escrit.
const r=K.retira(l,o,{id:'c',at:3});as.equal(K.vigent(r,o),null);as.equal(r[0].hist.length,3);as.equal(K.vigents(r).length,0);as.equal(K.vigent(K.fixa(r,o,e('d',4,88)),o).t,88);as.equal(K.retira([],o,{id:'z',at:1}).length,0);
// Incomplet: no es desa.
for(const[x,y]of[[{...o,z:''},e('x',1,87)],[{...o,z:'VEL'},e('x',1,87)],[o,e('x',1,NaN)],[o,e('x',1,0)],[o,{...e('x',1,87),font:null}],[o,{...e('x',1,87),font:{tipus:'test',date:''}}],[o,{...e('x',1,87),font:{tipus:'observacio',date:'2027-01-10'}}],[{...o,z:'RP',ref:100,d:100},e('x',1,60)]])as.throws(()=>K.fixa([],x,y));
as(K.fixa([],o,{...e('x',1,87),font:{tipus:'observacio',date:'2027-01-10'},motiu:'Tècnica'}));
// Dos mòbils: cap decisió es perd, tampoc si un l'envia sense calibratges. Convergeixen en qualsevol ordre.
const A=K.fixa(l,o,e('m1',10,86)),B=K.fixa(K.fixa(l,o,e('m2',11,85.9)),{...o,d:200},e('m3',12,175));as.deepEqual(K.uneix(A,B),K.uneix(B,A));as.equal(K.vigent(K.uneix(A,B),o).t,85.9);as.deepEqual(K.uneix(A,B)[0].hist.map(h=>h.id),['a','b','m1','m2']);as.deepEqual(K.uneix(l,undefined),l);as.deepEqual(K.uneix(undefined,undefined),[]);
{const j=J.junta({cal:l},{cal:A},{cal:B});as.equal(j.conf.length,0);as(J.igual(K.uneix(j.v.cal,[]),K.uneix(A,B)))}
// Executat: amb prou repeticions es proposa, mai es calibra sol; d'un test no se'n dedueix la zona.
const TOT={mat:[],sor:'paret',rit:'constant',con:'prescrit'},set=x=>({reps:4,dist:100,zone:'AEI',stroke:'Lliure',kind:'nedar',desc:'crol',...x}),ses=(date,s,ts,x={})=>({date,name:'Sessió',pool:'25 m',cnd:{0:{v:TOT},1:{v:TOT}},sets:[s],logs:ts.map((t,i)=>({si:0,sw:'n1',rep:i+1,t})),...x}),cd=(s,t=[])=>K.candidats({sessions:s,tests:t,sw:'n1',avui:'2027-01-20'});
let c=cd([ses('2027-01-15',set(),[88,88,89,87])]);as.equal(c.length,1);as.equal(c[0].t,88);as.equal(c[0].n,4);as.equal(c[0].z,'AEI');
as.equal(cd([ses('2027-01-15',set(),[88,88])]).length,0);as.equal(cd([ses('2026-11-01',set(),[88,88,88])]).length,0);as.equal(cd([ses('2027-01-15',set(),[88,88,88],{discarded:true})]).length,0);as.equal(cd([ses('2027-01-15',set({zone:null}),[88,88,88])]).length,0);
for(const x of[{desc:'crol amb pales'},{note:'Des del podi'},{kind:'peus'},{zone:'VEL'}])as.equal(cd([ses('2027-01-15',set(x),[88,88,88],{cnd:{}})]).length,0,JSON.stringify(x));
// Les repeticions de sessions diferents s'ajunten i es diu de quantes surten. Arribar a tres només les ensenya.
c=cd([ses('2027-01-15',set(),[88,88]),ses('2027-01-10',set(),[91])]);as.deepEqual([c.length,c[0].n,c[0].ses,c[0].t,c[0].date,c[0].des],[1,3,2,89,'2027-01-15','2027-01-10']);c=cd([ses('2027-01-15',set(),[88,88,88])]);as.deepEqual([c[0].n,c[0].ses],[3,1]);
c=cd([{...ses('2027-01-15',set(),[88,88]),sets:[set(),set()],logs:[0,0,1,1].map((si,i)=>({si,sw:'n1',rep:i,t:88}))}]);as.deepEqual([c[0].n,c[0].ses],[4,1],'dues sèries del mateix dia són una sola sessió');as.equal(cd([ses('2027-01-15',set(),[88,88]),ses('2026-11-01',set(),[88,88])]).length,0,'fora de les sis setmanes no suma');
// Mai no es barregen condicions diferents per arribar a tres.
for(const x of[{zone:'AEM'},{stroke:'Braça'},{dist:50},{desc:'crol amb tub'},{desc:'crol, sortida de cursa'},{note:'Progressives, de la 1a a la 4a'},{kind:'tècnica'}])as.equal(cd([ses('2027-01-15',set(),[88,88]),ses('2027-01-14',set(x),[88,88],{cnd:{}})]).length,0,JSON.stringify(x));as.equal(cd([ses('2027-01-15',set(),[88,88]),ses('2027-01-14',set(),[88,88],{pool:'50 m'})]).length,0);
// Aplicar-lo demana la mateixa clau i les mateixes condicions: material, sortida, forma de nedar i ritme constant.
{const l=K.fixa([],{...o,z:'AEM'},e('q',1,90)),a=x=>K.aplica(l,{...o,z:'AEM',...x});as.equal(a({}).t,90);as.equal(a({txt:'crol Totes iguals: compta la mitjana, no la més ràpida'}).t,90);
 for(const x of[{z:'AEI'},{z:'AEL'},{z:'VO2'},{st:'Esquena'},{d:200},{pool:'50 m'},{mat:'pales'},{txt:'crol amb aletes'},{txt:'crol planxa'},{txt:'crol Des del podi'},{k:'pull'},{k:'peus'},{txt:'crol Segona meitat en negatiu'},{txt:'hipòxic'}])as.equal(a(x),null,JSON.stringify(x))}
// Ordre: el que s'ha escrit a la sèrie, el calibrat i el teòric. Es conserva sempre el teòric per comparar.
{const teo={t:86,mmp:140,est:true,av:'x'},cal={t:88};as.deepEqual((({t,font,teo,est})=>[t,font,teo,est])(K.resol({man:84,cal,teo})),[84,'manual',86,false]);as.deepEqual((({t,font,teo,est})=>[t,font,teo,est])(K.resol({cal,teo})),[88,'calibrat',86,false]);as.deepEqual((({t,font,teo,est})=>[t,font,teo,est])(K.resol({teo})),[86,'teoric',86,true]);as.equal(K.resol({}),null);as.equal(K.resol({teo:{t:NaN},man:0}),null);as.equal(K.resol({cal}).t,88)}
as.deepEqual(cd([ses('2027-01-15',set(),[88,88],{id:'s1'}),ses('2027-01-18',set(),[88],{id:'s2'})])[0].sids.sort(),['s1','s2']);
as.equal(K.candidats({sessions:[ses('2027-01-15',set(),[88,88,88])],sw:'un-altre',avui:'2027-01-20'}).length,0);
// Test: triar les condicions no és confirmar-les, i un test màxim vàlid no calibra cap zona
const TT=(p,prots,x={})=>[{id:'t1',date:'2027-01-12',c:{p,r:10,d:100,st:'Lliure',pool:'25 m',des:'paret',mat:[],...x},ts:Array(10).fill(86),...(prots?{prots}:{})}];
c=cd([],TT('regular-10x100'));as.deepEqual([c[0].ok,c[0].n,c[0].pend.n,c[0].pend.on[0].sid],[false,0,10,'t1']);as.equal(cd([],TT('regular-10x100',[{ok:0,des:['desc']}])).length,0);as.equal(cd([],TT('max-6x100',[{ok:1}])).length,0);as.equal(cd([],TT('control-400',[{ok:1}])).length,0);as.equal(cd([],TT(undefined,[{ok:1}])).length,0);
c=cd([],TT('regular-10x100',[{ok:1}]));as(c[0].ok);as.equal(c[0].z,'');as.throws(()=>K.fixa([],c[0],e('x',1,86)));as.equal(cd([],[{date:'2027-01-12',c:{p:'regular-10x100',r:10,d:100,st:'Lliure',pool:'25 m',des:'paret',mat:['pales']},ts:Array(10).fill(86),prots:[{ok:1}]}]).length,0);
// La zona és la prescrita: nedar un AEM a ritme d'AEI no el converteix en AEI.
const s=set({reps:4,zone:'AEM',timed:true}),q=C.serie(s,{nedadors:[{id:'a',ts:[85.3,85.3,85.3,85.3],t:87.9}]});as.equal(s.zone,'AEM');as.equal(q.rit,'be');as(!('zona'in q)&&!('zone'in q));
// Repeticions dins del marge sobre les programades. A velocitat i als tests al màxim, més ràpid no és cap fallada; a la resta, sí que es diu.
as.deepEqual(C.dinsMarge([87,88,95,NaN],87.9,s),{dins:2,fetes:3,prog:4});as.equal(C.dinsMarge([87],NaN,s),null);as.equal(C.dinsMarge([80],87.9,s).dins,0);
const V=set({zone:'VEL',timed:true}),n=t=>({nedadors:[{id:'a',ts:Array(4).fill(t),t:15}]});as.equal(C.dinsMarge([14,14,14,14],15,V).dins,4);let w=C.serie(V,n(14));as.equal(w.estat,'complert');as.equal(w.dins,1);as(/tècnica/.test(w.notes.join()));as.equal(C.serie(V,n(16)).estat,'desviat');
as.equal(C.serie(set({zone:'VO2',max:1,timed:true}),n(14)).estat,'complert');as.equal(C.serie(set({zone:'VO2',timed:true}),n(14)).estat,'desviat');as.equal(C.serie(set({zone:'RP',timed:true}),n(14.5)).rit,'rapid');
// L'objectiu desat amb la sèrie mana: canviar-lo després no canvia el que ja es va nedar.
as.deepEqual(C.sessio({present:['a'],sets:[s,s],logs:[{si:0,sw:'a',rep:1,t:88},{si:1,sw:'a',rep:1,t:88}]},{objectiu:(id,x,i)=>[88,80][i]}).series.map(x=>x.rit),['be','lent']);
as(!JSON.stringify(K).includes('mmp'));as.equal(CR.estat('ritme.candidat'),'entrenador');
// Condicions registrades: el camp mana sobre el text, i el que ha passat a la piscina mana sobre el previst. El que no consta no es dona per confirmat.
{const o={z:'AEM',d:100,st:'Lliure',pool:'25 m'},l=K.fixa([],o,{id:'c',at:1,t:88,font:{tipus:'test',date:'2027-01-01'}}),ap=(cnd,txt='')=>!!K.aplica(l,{...o,txt,cnd});
 as(ap()&&ap({mat:[]})&&ap({mat:[],sor:'paret',rit:'constant',con:'prescrit'})&&ap({mat:[]},'crol amb aletes'));for(const c of[{mat:['aletes']},{sor:'podi'},{sor:'llancada'},{rit:'progressiu'},{rit:'regressiu'},{rit:'variable'},{par:1},{con:'maxim'},{con:'lliure'}])as(!ap(c),JSON.stringify(c));as(!ap(undefined,'crol fraccionat'));
 const T=[88,88,88],s=(x,h)=>cd([ses('2027-01-15',set(x),T,{id:'s',cnd:{},...h})]),r=l=>[l[0].n,l[0].pend?.n||0,l[0].ok];as.deepEqual(r(s({})),[0,3,false],'sessió antiga: no està confirmada');as.deepEqual(r(s({cnd:TOT})),[0,3,false],'previst no és confirmat');as.deepEqual(r(s({cnd:TOT},{cnd:{0:{v:TOT}}})),[3,0,true]);as(Number.isNaN(s({})[0].t),'sense confirmades no hi ha ritme proposat');
 for(const k of Object.keys(TOT)){const v={...TOT};delete v[k];as.deepEqual(r(s({},{cnd:{0:{v}}})),[0,3,false],'falta '+k)}
 as.equal(s({cnd:TOT},{cnd:{0:{v:{...TOT,mat:['aletes']}}}}).length,0,'nedat amb aletes');as.equal(s({cnd:{...TOT,mat:['aletes']}},{cnd:{0:{v:TOT}}})[0].n,3,'previst amb aletes i nedat sense');as.equal(s({cnd:TOT},{cnd:{0:{v:TOT,per:{n1:{mat:['tub']}}}}}).length,0);as.equal(s({cnd:TOT},{cnd:{0:{v:TOT,per:{n2:{mat:['tub']}}}}})[0].n,3);
 // Dues de confirmades i dues sense no fan tres, i cada mitjana va a part
 const m=cd([ses('2027-01-15',set(),[88,88],{id:'a'}),ses('2027-01-14',set(),[80,80],{id:'b',cnd:{}})])[0];as.deepEqual([m.n,m.t,m.ses,m.ok,m.falten,m.pend.n,m.pend.t,m.pend.ses,m.pend.on],[2,88,1,false,1,2,80,1,[{sid:'b',si:0}]]);
 const u=cd([ses('2027-01-15',set(),[88,88],{id:'a'}),ses('2027-01-14',set(),[80,80],{id:'b'})])[0];as.deepEqual([u.n,u.ok,u.ses,u.pend],[4,true,2,null]);
 // L'estil i els metres són els nedats, i es diu com s'ha cronometrat
 const e=s({},{cnd:{0:{v:{...TOT,st:'Esquena',d:75}}}})[0];as.deepEqual([e.st,e.d],['Esquena',75]);const w=ses('2027-01-15',set(),T);w.logs[0].entry='teclat';w.logs[1].entry=w.logs[2].entry='crono';as.deepEqual(cd([w])[0].met,{teclat:1,crono:2})}
console.log('calibratges: proves correctes');
