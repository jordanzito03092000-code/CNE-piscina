// Condicions de cada sèrie. Dades inventades.
const as=require('assert'),K=require('../shared/condicions.js');
// «Sense material» i «no registrat» no són el mateix, ni al text ni a les dades
as.deepEqual(K.llegeix('8x100 AEM crol {material: cap}').cnd,{mat:[]});as.equal(K.llegeix('8x100 AEM crol').cnd,null);
as.equal(K.estat({cnd:{mat:[]}}).mat.de,'previst');as.deepEqual(K.estat({}).mat,{v:null,de:''});as.equal(K.nom('mat',[]),'Sense material');as.equal(K.falta('mat'),'Material no registrat');
// Anada i tornada pel text de la biblioteca
for(const c of[{mat:[]},{mat:['aletes','tub']},{mat:['pales','pull'],sor:'podi',exe:'maxim'},{sor:'llancada'},{exe:'altres'},{mat:['planxa'],sor:'paret',exe:'constant'},{exe:'progressiu'},{exe:'fraccionat'}]){const r=K.llegeix('6x50 VEL crol '+K.escriu(c)+' cd/1:00');as.deepEqual(r.cnd,c);as.equal(r.text,'6x50 VEL crol cd/1:00')}
as.equal(K.escriu({}),'');as.deepEqual(K.llegeix('100 {Material: Taula, tub frontal; Execució: Màxim}').cnd,{mat:['planxa','tub'],exe:'maxim'});
// El que no s'entén no es registra, i unes claus que no són nostres es deixen com estan
as.equal(K.llegeix('100 {material: xurro}').cnd,null);as.equal(K.llegeix('100 {material: aletes + xurro}').cnd,null);as.equal(K.llegeix('100 {material: cap + aletes}').cnd,null);as.deepEqual(K.llegeix('100 {material: aletes; sortida: mar}').cnd,{mat:['aletes']});as.equal(K.llegeix('100 {apunts}').text,'100 {apunts}');
as.deepEqual(K.neta({mat:['res'],sor:'x',exe:1}),{});as.deepEqual(K.neta({mat:['tub','aletes','res']}),{mat:['aletes','tub']});
// Del text només surt el que hi ha escrit, i es diu que surt del text
as.deepEqual(K.delText({txt:'crol'}),{});as.deepEqual(K.delText({txt:'Sense aletes: mateixa línia'}),{});as.deepEqual(K.delText({txt:'Sense material'}),{});as.deepEqual(K.delText({txt:'pull amb pales'}),{mat:['pales','pull']});as.deepEqual(K.delText({txt:'crol progressius des del podi'}),{sor:'podi',exe:'progressiu'});as.deepEqual(K.delText({mat:'aletes'}),{mat:['aletes']});
{const e=K.estat({desc:'crol amb aletes',note:''});as.deepEqual(e.mat,{v:['aletes'],de:'text'});as.deepEqual(K.registrat({desc:'crol amb aletes'}),{});as.equal(e.sor.de,'')}
// Previst i real, els dos desats
const set={cnd:{mat:['aletes'],sor:'paret'},desc:'crol'},abans=JSON.stringify(set);let r=K.confirma(set,5);as.deepEqual(r,{v:{mat:['aletes'],sor:'paret'},at:5});as.equal(K.confirmada(set,r),false,'l’execució no constava i no es pot donar per confirmada');
as.deepEqual(K.diferencies(set,r),[]);r=K.canvia(r,'mat',[],6);as.deepEqual(K.diferencies(set,r),[{k:'mat',previst:['aletes'],real:[]}]);as.equal(JSON.stringify(set),abans,'el canvi real ha tocat el previst');
r=K.canvia(r,'exe','constant',7);as(K.confirmada(set,r));as.deepEqual(K.diferencies(set,r).map(x=>x.k),['mat'],'una dada que no estava prevista no és un canvi');
as.equal(K.confirma({desc:'crol amb aletes'},1),null,'confirma una cosa que ningú ha registrat');
{const a=K.canvia(null,'mat',[],1),b=K.canvia(a,'exe','maxim',2,'n9');as(K.perConfirmar(set,b));const f=K.confirma(set,3,b);as.deepEqual(f,{v:{mat:[],sor:'paret'},per:{n9:{exe:'maxim'}},at:3},'confirmar no pot tapar un canvi');as(!K.perConfirmar(set,f)&&!K.perConfirmar({},null))}
// Un nedador diferent dels altres
r=K.canvia(r,'mat',['aletes'],8,'n2');as.deepEqual(K.registrat(set,r,'n1').mat,[]);as.deepEqual(K.registrat(set,r,'n2').mat,['aletes']);as.equal(K.registrat(set,r,'n2').exe,'constant');as.deepEqual(K.diferencies(set,r,'n2'),[]);
as.equal(K.canvia(r,'mat',undefined,9,'n2').per,undefined);as.equal(K.canvia({v:{exe:'maxim'}},'exe',undefined,1),null);
// Les tres recuperacions: cap no omple el forat d'una altra
let q=K.recuperacio({reps:4,sendOff:100},{so:105,ts:[80,82]});as.deepEqual(q,{prog:{tipus:'sortida',s:100},calc:{s:24,so:105,n:2},actiu:null});
as.deepEqual(K.recuperacio({reps:4}),{prog:null,calc:null,actiu:null});as.deepEqual(K.recuperacio({reps:4,rest:20}).prog,{tipus:'descans',s:20});as.equal(K.recuperacio({reps:4,sendOff:100},{so:100}).calc,null);as.equal(K.recuperacio({reps:1},{so:900,ts:[60]}).calc,null);
as.deepEqual(K.recuperacio({reps:4},{metresActius:10}).actiu,{m:10,s:null,n:0});as.equal(K.recuperacio({reps:4},{metresActius:10,actius:[12,null,14]}).actiu.s,13);
console.log('condicions: proves correctes');
