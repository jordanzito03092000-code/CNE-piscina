// Velocitat pura i sota fatiga, i les dues recuperacions. Temps inventats. node scripts/test-velocitat.cjs
const V=require('../shared/velocitat.js'),as=require('assert'),I=(d,o={})=>({d,z:'VEL',t:'',nota:'',...o});
// Metres al màxim: mana el que marca l'entrenador, després el text i, si no diu res, la repetició sencera.
for(const[d,t,nota,m]of[[25,'','15 m al màxim i 10 suaus',15],[25,'','Surt des de mitja piscina: viratge i 10 m al màxim; la resta, suau',10],[25,'','Transferència: 10 m explosius notant la força, i suau',10],[50,'','25 màxim + 25 suau; en 3 blocs de 4',25],[25,'capbussada + 10 m ràpids','',10],[25,'sortida + 15 m','Cronometrar',15],[25,'','Batec ràpid fins a 10 m i la resta suau',10],[25,'crol màx 15 m','',15],
 [25,'','Al màxim. Descans parat, sense nedar',25],[25,'ràpid','Últims 5 m sense respirar',25],[25,'',"Sortida 1'00\" · 1r crol MAX · 2n EP MAX · 3r 12,5 MAX + 12,5 suau",25],[50,'','Des del podi, amb arribada de cursa',50]])as.equal(V.esprint(I(d,{t,nota})),m,t+nota);
as.equal(V.esprint(I(25,{max:25,nota:'15 m al màxim i 10 suaus'})),25);as.equal(V.esprint(I(25,{max:50})),25);
// Tipus: el que diu l'entrenador mana; més de 50 m al màxim no és pura fins que ho digui.
as.deepEqual([I(25),I(50),I(75),I(100,{max:50}),I(75,{fat:0}),I(75,{t:'crol pura'}),I(25,{fat:1}),I(25,{t:'crol amb fatiga'}),I(25,{nota:'Sota fatiga'}),I(25,{fat:0,nota:'Sota fatiga'}),I(100,{fat:1})].map(V.tipus),['pura','pura','revisar','pura','pura','pura','fatiga','fatiga','fatiga','pura','fatiga']);
as.deepEqual([I(25,{max:15}),I(25),I(50),I(100,{fat:0}),I(100),I(25,{fat:1})].map(i=>V.interval(i,70)),[[30,60],[60,180],[120,300],[280,980],null,null]);
// Parat i suau, sempre separats. Els segons suaus només surten si s'ha marcat el final de l'esprint.
as.deepEqual(V.recuperacio(I(25,{max:15}),60),{paret:60,actiu:10});as.deepEqual(V.recuperacio(I(50),0),{paret:null,actiu:0});as.deepEqual(V.recuperacio(I(25,{nota:'12,5 MAX + 12,5 suau'}),45),{paret:45,actiu:12.5});
as.deepEqual(V.rep({t:22,splits:[{d:15,t:8}]},I(25,{max:15}),60),{esprint:8,actiu:14,paret:38});as.deepEqual(V.rep({t:22,splits:null},I(25,{max:15}),60),{esprint:null,actiu:null,paret:38});as.deepEqual(V.rep({t:14},I(25),60),{esprint:14,actiu:0,paret:46});as.equal(V.rep({t:14},I(25)).paret,null);as.equal(V.rep({t:22,splits:[{d:10,t:5}]},I(25,{max:15}),60).esprint,null,'un parcial d’una altra distància no és l’esprint');
// Sota fatiga es descriu la caiguda. No hi ha nota, ni es diu si és massa: cap llindar no està aprovat.
let a=V.avalua([14,14.2,14.6,15.2],4);as.equal(a.millor,14);as.equal(+a.mitjana.toFixed(2),14.5);as.equal(+(a.caiguda*100).toFixed(2),3.57);as.equal(+(a.final*100).toFixed(2),5.67);as(!a.abans&&!Object.keys(a).some(k=>/estat|nota|be$|llindar/.test(k)));
as.equal(V.avalua([14,NaN,15],8).prou,false);as.equal(V.avalua([14,14,14],4,[15,15]).abans,undefined);as.equal(V.avalua([14,14,14],4,[14,15,16]).abans.millor,14);
// Només es comparen sèries idèntiques, també en la sortida.
const o={reps:8,st:'Lliure',pool:'25 m',so:40},k=V.clau(I(25,{fat:1}),o);as.equal(k,V.clau(I(25,{t:'crol sota fatiga'}),o));for(const[i,x]of[[I(25),{}],[I(50,{fat:1}),{}],[I(25,{fat:1,max:15}),{}],[I(25,{fat:1}),{so:45}],[I(25,{fat:1}),{reps:6}],[I(25,{fat:1}),{st:'Braça'}],[I(25,{fat:1}),{pool:'50 m'}]])as.notEqual(V.clau(i,{...o,...x}),k);
as.notEqual(V.clau(I(25),{reps:4,cnd:'{material: cap}'}),V.clau(I(25),{reps:4}));as.equal(V.clau(I(25),{reps:4}),V.clau(I(25),{reps:4}));
console.log('velocitat: proves correctes');
