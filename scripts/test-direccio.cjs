// El fil de la temporada: nivells, herència, registre de decisions, cobertura de la setmana i les nou respostes de «Per què avui».
const assert=require('assert'),D=require('../shared/direccio.js'),P=require('../shared/plan.js'),X=require('../shared/sessions.js'),F=require('../shared/fisic.js'),DS=require('../shared/desat.js'),DOSI=require('../shared/dosi.js'),ok=t=>console.log('  ✓ '+t);
const I=(r,d,z,o={})=>({r,d,z,st:'Lliure',k:'nedar',t:'',nota:'',ref:0,mrp:0,mat:'',...o}),VEL={n:'Velocitat inventada',z:'VEL',b:[{n:'Escalfament',i:[I(1,400,'',{k:'suau'})]},{n:'Principal',p:1,i:[I(8,25,'VEL',{nota:'sortida del podi'})]}]};
const pla=()=>{let k=0;const p={id:'g',start:'2026-09-07',end:'2027-07-25',km:20,min:105,kind:'comp',pr:{a:['A',2]},own:[],over:{},days:{},cats:{},deleted:false,v:0},C=[{id:'a',d:'2027-02-20',e:'2027-02-21',t:'Campionat de mostra'}];Object.assign(p,P.propose(p,C,()=>'c'+k++));return{p,C,W:P.weeks(p,C)}};
// Cada enllaç a l'Acadèmia existeix, i la fitxa principal diu què mirar
{const E=[...Object.values(D.CAP),...Object.values(D.FIS)];for(const r of[...E.flatMap(x=>x.aca.map(a=>a[1])),...Object.values(D.HAB),...Object.keys(D.MEN).map(k=>'ment|'+k)])assert(D.fitxa(r),'fitxa que no existeix: '+r);for(const x of E)assert(D.fitxa(x.aca[0][1]).mira.length,x.t+': sense què mirar');
 for(const k in F.OB_AIGUA)assert(D.acad({de:'aigua',k}),'objectiu d’aigua sense fitxa: '+k);for(const k in DOSI.PERFILS)if(k!=='auto')assert(D.acad({de:'sec',k}),'objectiu de físic sense fitxa: '+k);ok('cada objectiu porta a fitxes que existeixen')}
// Potència: què és, diferència amb la força màxima i com podria arribar a sortides i viratges
assert.deepEqual(D.FIS.pot.aca.map(a=>a[1]),['forca|pot','forca|fm','aigua|con-sortida','aigua|con-viratge']);
// Herència: mana el nivell més concret i es diu d'on surt
{const{p,W}=pla(),w=W[3],c='c:'+w.m.id;D.posa(p,'t',{obj:'Nedar millor els quatre estils',cap:['efi'],man:['vel'],ind:'Indicador de temporada'});D.posa(p,c,{...D.llegeix(p,c),cap:['vel','svi']});D.posa(p,'s:'+w.mon,{obj:'Setmana de viratges'});
 const L=D.cadena(p,W,3),v=D.vigent(L);assert.deepEqual(L.map(x=>x.n),['t','m','c','s']);assert.deepEqual([v.obj.v,v.obj.de],['Setmana de viratges','s']);assert.deepEqual([v.cap.v,v.cap.de],[['vel','svi'],'c']);assert.equal(v.ind.de,'t');assert.equal(v.man,undefined,'una prioritat no surt també com a estímul que es manté');
 assert.equal(D.vigent(D.cadena(p,W,W.length-1)).cap.de,'t');ok('mana el nivell més concret, i diu de quin nivell surt')}
// Desar: l'objectiu del cicle és el que ja tenia, res de la càrrega no es mou i el registre només creix
{const{p,C,W}=pla(),c='c:'+p.m[1].id,km=W.map(w=>w.km),g0=p.m[1].goal,ses=structuredClone(p.days);assert.deepEqual(D.posa(p,c,{...D.llegeix(p,c)}),[]);assert.equal(p.dec,undefined,'desar sense canvis no apunta res');
 assert.deepEqual(D.posa(p,c,{obj:'Objectiu nou',cap:['aer'],fis:['fg']},'Perquè sí',1000),['obj','cap','fis']);assert.equal(p.m[1].goal,'Objectiu nou');assert.deepEqual([p.dec[0].abans,p.dec[0].ara,p.dec[0].per],[{obj:g0},{obj:'Objectiu nou',cap:['aer'],fis:['fg']},'Perquè sí']);
 D.posa(p,c,{obj:'Un altre'},'',2000);assert.equal(p.dec.length,2);assert.deepEqual(p.dec[1].abans.cap,['aer']);assert.deepEqual(p.m[1].marc,undefined);assert.deepEqual(P.weeks(p,C).map(w=>w.km),km);assert.deepEqual(p.days,ses);ok('el registre guarda l’abans i el motiu, i cap càrrega no canvia')}
// Valors que no es coneixen, massa llargs o repetits
assert.deepEqual(D.neteja({cap:['vel','vel','xx'],man:['vel'],obj:' '.repeat(5),sec:'a'.repeat(999),rev:'demà',mod:'millor',altre:1}),{sec:'a'.repeat(D.MAX.sec),cap:['vel']});assert.deepEqual(['x','c:','m','z9',''].map(D.clau),[null,null,null,null,null]);
// Refer els cicles: un objectiu no passa a un macrocicle diferent
{const{p}=pla(),a=p.macs;D.posa(p,'m0',{obj:'U'});D.posa(p,'m1',{obj:'Dos'});p.macs=[a[0],'Un altre'];D.refets(p,a);assert.deepEqual(p.marc.m,{0:{obj:'U'}});ok('en refer els cicles cap objectiu no canvia de macrocicle')}
// Què toca una sessió
const cl=X.classifica(VEL);assert.equal(D.toca('vel',[{c:cl,f:[]}]).m,200);assert.deepEqual(D.toca('svi',[{c:cl,f:[]}]).h,['Sortides']);assert.equal(D.toca('aer',[{c:cl,f:[]}]),null);assert.equal(D.toca('for',[{c:null,f:[['pot',12]]}]).min,12);assert.equal(D.toca('int',[{c:cl,f:[]}]).no,1);
{const c=D.cobertura({cap:{v:['vel','aer']},man:{v:['int']}},[{d:'2027-01-11',l:[{c:cl,f:[]}]},{d:'2027-01-12',l:[]}]);assert.deepEqual([c.posats,c.total,c.l.map(x=>x.dies.length),c.l[2].no],[1,2,[1,0,0],true]);ok('la setmana diu a quins dies surt cada capacitat i què no es pot comptar')}
// Per què avui: nou preguntes. El que falta es diu i no s'omple
{const buit=D.perque({v:{},cad:[{n:'c',nom:'Base'},{n:'s',nom:'Setmana 1 de 4'}],ob:null,l:[],comps:[]});assert.equal(buit.length,9);assert(buit.every(q=>q.l.length));assert(D.falten(buit)>=7);
 const{p,W}=pla();D.posa(p,'t',{obj:'Objectiu',cap:['vel'],hab:['Sortides'],ind:'Surten rectes',rev:'2027-02-01',crit:'Si surt a totes'});const cad=D.cadena(p,W,18),v=D.vigent(cad),l=[{c:cl,f:[]}],ob=F.objectius(VEL,null),r=D.perque({v,cad,ob,l,nota:'Volem sortides netes',comps:[{t:'Campionat de mostra',dies:12,pr:'A'}],cob:null,d:'2027-01-12'});
 assert.equal(D.falten(r),0);assert.match(r[2].l[1].t,/Velocitat pura: 200 m en VEL/);assert.match(r[3].l[0].t,/d’aquí a 12 dies/);assert.equal(r[4].l[0].aca[0][1],'energia|neuromuscular');assert.match(r[8].l[1].t,/01\/02\/2027/);assert(r.flatMap(q=>q.l).every(y=>D.ORIGEN[y.de]!=null&&!/undefined|null|NaN/.test(y.t)));
 const no=D.perque({v:{...v,cap:{v:['aer'],de:'t'}},cad,ob,l,comps:[]});assert.match(no[2].l[1].t,/no totes les sessions/);ok('les nou respostes diuen d’on surten i què falta')}
// Cap text no promet millores, ni dona percentatges o dosis
{const t=JSON.stringify([D.CAP,D.FIS,D.MOD]);assert(!/\d+ ?%|garanteix|segur que|diagn[oò]stic/i.test(t))}
// Una temporada sencera ben plena cap a la fila del pla (el servidor no accepta 300 kB)
{const{p,W}=pla(),pl={};for(const k in D.CAMPS)pl[k]=D.LLISTES.includes(k)?Object.keys({cap:D.CAP,man:D.CAP,ajo:D.CAP,hab:D.HAB,fis:D.FIS,men:D.MEN,comp:{a:1,b:1}}[k]).slice(0,4):k==='rev'?'2027-01-01':k==='mod'?'mixt':'x'.repeat(D.MAX[k]);
 for(const k of['t',...p.macs.map((_,i)=>'m'+i),...p.m.map(x=>'c:'+x.id),...W.map(w=>'s:'+w.mon)])D.posa(p,k,pl,'y'.repeat(D.MAX.per));for(let i=0;p.dec.length<150;i++)D.posa(p,'t',{...pl,obj:'z'.repeat(119)+i%10},'y'.repeat(160));
 for(let i=0;i<W.length*5;i++)p.days[DS.monday('2026-09-07')+i]={jor:{1:{pq:'x'.repeat(D.MAX.nota)}}};const kb=JSON.stringify(DS.separa(p).cos).length/1000;console.log('    pla ple: '+Math.round(kb)+' kB');assert(kb<270,'el pla no hi cap: '+kb);ok('una temporada plena cap al servidor')}
{const{p,W}=pla();D.posa(p,'m0',{rev:'2027-01-01',crit:'x'});D.posa(p,'c:'+p.m[0].id,{rev:'2027-03-01'});assert.deepEqual(D.perRevisar(p,W,'2027-01-02').map(x=>x.k),['m0'])}
console.log('Direcció: proves correctes');
