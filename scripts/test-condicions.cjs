// Condicions de cada sèrie. Dades inventades.
const as=require('assert'),K=require('../shared/condicions.js');
// «Sense material» i «no registrat» no són el mateix, ni al text ni a les dades
as.deepEqual(K.llegeix('8x100 AEM crol {material: cap}').cnd,{mat:[]});as.equal(K.llegeix('8x100 AEM crol').cnd,null);
as.equal(K.estat({cnd:{mat:[]}}).mat.de,'previst');as.deepEqual(K.estat({}).mat,{v:null,de:''});as.equal(K.nom('mat',[]),'Sense material');
// Anada i tornada pel text de la biblioteca
for(const c of[{mat:[]},{mat:['aletes','tub']},{mat:['pales','pull'],sor:'podi',con:'maxim'},{sor:'llancada'},{sor:'llancada',ini:'m10'},{con:'lliure'},{con:'prescrit',rit:'variable'},{mat:['planxa'],sor:'paret',rit:'constant'},{rit:'progressiu'},{rit:'regressiu'},{par:1},{par:0}]){const r=K.llegeix('6x50 VEL crol '+K.escriu(c)+' cd/1:00');as.deepEqual(r.cnd,c);as.equal(r.text,'6x50 VEL crol cd/1:00')}
as.equal(K.escriu({}),'');as.deepEqual(K.llegeix('100 {Material: Taula, tub frontal; Consigna: Esforç màxim}').cnd,{mat:['planxa','tub'],con:'maxim'});
// El que no s'entén no es registra, i unes claus que no són nostres es deixen com estan
as.equal(K.llegeix('100 {material: xurro}').cnd,null);as.equal(K.llegeix('100 {material: aletes + xurro}').cnd,null);as.equal(K.llegeix('100 {material: cap + aletes}').cnd,null);as.deepEqual(K.llegeix('100 {material: aletes; sortida: mar}').cnd,{mat:['aletes']});as.equal(K.llegeix('100 {apunts}').text,'100 {apunts}');
as.deepEqual(K.neta({mat:['res'],sor:'x',rit:1,con:'toString'}),{});as.deepEqual(K.neta({mat:['tub','aletes','res']}),{mat:['aletes','tub']});
// Del text només surt el que hi ha escrit, i es diu que surt del text
as.deepEqual(K.delText({txt:'crol'}),{});as.deepEqual(K.delText({txt:'Sense aletes: mateixa línia'}),{});as.deepEqual(K.delText({txt:'Sense material'}),{});as.deepEqual(K.delText({txt:'pull amb pales'}),{mat:['pales','pull']});as.deepEqual(K.delText({txt:'crol progressius des del podi'}),{sor:'podi',rit:'progressiu'});as.deepEqual(K.delText({txt:'fraccionat'}),{par:1});as.deepEqual(K.delText({mat:'aletes'}),{mat:['aletes']});
{const e=K.estat({desc:'crol amb aletes',note:''});as.deepEqual(e.mat,{v:['aletes'],de:'text'});as.deepEqual(K.registrat({desc:'crol amb aletes'}),{});as.equal(e.sor.de,'')}
// Previst i real, els dos desats
const set={cnd:{mat:['aletes'],sor:'paret'},desc:'crol'},abans=JSON.stringify(set);let r=K.confirma(set,5);as.deepEqual(r,{v:{mat:['aletes'],sor:'paret'},at:5});as.equal(K.confirmada(set,r),false,'l’execució no constava i no es pot donar per confirmada');
as.deepEqual(K.diferencies(set,r),[]);r=K.canvia(r,'mat',[],6);as.deepEqual(K.diferencies(set,r),[{k:'mat',previst:['aletes'],real:[]}]);as.equal(JSON.stringify(set),abans,'el canvi real ha tocat el previst');
r=K.canvia(r,'rit','constant',7);as.deepEqual(K.falten(set,r),['con']);r=K.canvia(r,'con','prescrit',7);as(K.confirmada(set,r));as.deepEqual(K.diferencies(set,r).map(x=>x.k),['mat'],'una dada que no estava prevista no és un canvi');
as.equal(K.confirma({desc:'crol amb aletes'},1),null,'confirma una cosa que ningú ha registrat');
{const a=K.canvia(null,'mat',[],1),b=K.canvia(a,'con','maxim',2,'n9');as(K.perConfirmar(set,b));const f=K.confirma(set,3,b);as.deepEqual(f,{v:{mat:[],sor:'paret'},per:{n9:{con:'maxim'}},at:3},'confirmar no pot tapar un canvi');as(!K.perConfirmar(set,f)&&!K.perConfirmar({},null))}
// Un nedador diferent dels altres
r=K.canvia(r,'mat',['aletes'],8,'n2');as.deepEqual(K.registrat(set,r,'n1').mat,[]);as.deepEqual(K.registrat(set,r,'n2').mat,['aletes']);as.equal(K.registrat(set,r,'n2').rit,'constant');as.deepEqual(K.diferencies(set,r,'n2'),[]);
as.equal(K.canvia(r,'mat',undefined,9,'n2').per,undefined);as.equal(K.canvia({v:{con:'maxim'}},'con',undefined,1),null);
// Tres dimensions independents, i el que l'app ja sap no es pregunta: estructura per les repeticions, consigna per la zona
as.equal(K.estructura({reps:1}),'continua');as.equal(K.estructura({reps:8}),'fraccionada');as.equal(K.estructura({reps:1},{par:1}),'fraccionada');
{const z=x=>K.estat({zone:'AEM',reps:4,dist:100,stroke:'Lliure',kind:'nedar',...x}).con;as.deepEqual(z(),{v:'prescrit',de:'zona'});as.deepEqual(z({zone:'VEL'}),{v:'maxim',de:'zona'});as.equal(z({zone:null}).de,'');as.equal(z({kind:'peus'}).de,'');as.deepEqual(K.registrat({zone:'AEM'}),{},'la zona no és una confirmació')}
{const A={zone:'AEM',reps:4,dist:100,stroke:'Lliure',kind:'nedar',cnd:{mat:[],sor:'paret',rit:'constant'}},c=K.confirma(A,1);as.deepEqual(c.v,{mat:[],sor:'paret',rit:'constant',con:'prescrit'});as(K.confirmada(A,c));as(!K.perConfirmar(A,c));as.deepEqual(K.confirmaHabitual({...A,cnd:undefined},1).v,c.v);
 // Un esforç màxim no demana distribució; una llançada demana on comença el crono, i canviar la sortida el treu
 const V={zone:'VEL',reps:4,dist:25};as.deepEqual(K.confirmaHabitual(V,1).v,{mat:[],sor:'paret',con:'maxim'});as(K.confirmada(V,K.confirmaHabitual(V,1)));let l=K.canvia(K.confirmaHabitual(V,1),'sor','llancada',2);as.deepEqual(K.falten(V,l),['ini']);l=K.canvia(l,'ini','m10',3);as(K.confirmada(V,l));as.equal(K.canvia(l,'sor','paret',4).v.ini,undefined);
 // Un nedador amb inici de crono propi, i confirmar només per a ell
 const p=K.canvia(l,'ini','m15',5,'n1');as.equal(K.estat(V,p,'n1').ini.v,'m15');as.equal(K.estat(V,p,'n2').ini.v,'m10');const s=K.confirma(A,1,null,'n1');as(K.confirmada(A,s,'n1')&&!K.confirmada(A,s,'n2')&&!K.confirmada(A,s));
 // El que s'ha nedat de debò
 as.deepEqual(K.nedat(A,null),{st:'Lliure',d:100,k:'nedar',canvi:false});const e=K.canvia(c,'st','Esquena',2,'n1');as.deepEqual(K.nedat(A,e,'n1'),{st:'Esquena',d:100,k:'nedar',canvi:true});as(!K.nedat(A,e,'n2').canvi);as.deepEqual(K.diferencies(A,e,'n1'),[{k:'st',previst:'Lliure',real:'Esquena'}]);as.deepEqual(K.diferencies(A,K.canvia(c,'d',75,2)),[{k:'d',previst:100,real:75}]);
 // Confirmar després queda escrit; diversos tocs al mateix full són una sola confirmació
 let q=K.despres(c,{at:10,per:'E',obert:'a'});q=K.despres(q,{at:12,per:'E',obert:'a'});q=K.despres(q,{at:20,sw:'n1',obert:'b'});as.deepEqual(q.post,[{at:12,o:'a',per:'E'},{at:20,o:'b',sw:'n1'}]);as.deepEqual(K.canvia(q,'rit','variable',21).post,q.post);as.equal(K.despres(null,{at:1}),null)}
// Les tres recuperacions: cap no omple el forat d'una altra
let q=K.recuperacio({reps:4,sendOff:100},{so:105,ts:[80,82]});as.deepEqual(q,{prog:{tipus:'sortida',s:100},calc:{s:24,so:105,n:2},actiu:null});
as.deepEqual(K.recuperacio({reps:4}),{prog:null,calc:null,actiu:null});as.deepEqual(K.recuperacio({reps:4,rest:20}).prog,{tipus:'descans',s:20});as.equal(K.recuperacio({reps:4,sendOff:100},{so:100}).calc,null);as.equal(K.recuperacio({reps:1},{so:900,ts:[60]}).calc,null);
as.deepEqual(K.recuperacio({reps:4},{metresActius:10}).actiu,{m:10,s:null,n:0});as.equal(K.recuperacio({reps:4},{metresActius:10,actius:[12,null,14]}).actiu.s,13);
console.log('condicions: proves correctes');
