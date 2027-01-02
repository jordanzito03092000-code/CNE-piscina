// Revisió automàtica: els errors de càlcul surten sempre i no es confonen amb els avisos. node scripts/test-valida.cjs
const fs=require('fs'),as=require('assert'),p=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),a=p('app.js'),i=a.indexOf('function parseTraining'),V=require('../shared/valida.js');
const{L,N,parse}=new Function(p('library-data.js')+a.slice(i,a.indexOf('const metres=blocks'))+';return{L:[...NEW_LIBRARY,...BASE_LIBRARY,...CLUB_LIBRARY],N:NEW_LIBRARY,parse:parseTraining}')();
const R=(text,o={})=>{const l={id:'x',name:'Prova',type:'AEM',cats:['Júnior'],text,...o};return V.revisa(l,parse(text))},E=r=>r.errors.map(x=>x.t).join(' | '),A=r=>r.avisos.map(x=>x.t).join(' | ');
const base=x=>`# Escalfament\n600 crol suau\n# Principal\n${x}\n# Calma\n200 crol suau`;
// Seguretat: cap entrenament de la biblioteca per a prebenjamí o benjamí demana no respirar, un mínim de batecs ni més de 5 m sota l'aigua.
for(const l of L.filter(l=>(l.cats||[]).some(c=>/enjamí/.test(c)))){as(!/sense respirar|no respir|mínim \d+ ondul/i.test(l.text),l.id);for(const x of l.text.matchAll(/(\d+(?:,\d+)?) m (?:sota|subaqu|d'ondul|ondul|lliscament)/g))as(parseFloat(x[1].replace(',','.'))<=5,l.id+': '+x[0])}
let r=R(base('10x100 AEM crol r15"'));as.equal(E(r),'');as.equal(r.dades.m,1800);as.deepEqual(r.dades.blocs.map(b=>b.m),[600,1000,200]);as.equal(r.dades.zones.AEM,1000);
// Errors objectius
as(/8×200/.test(E(R(base('6x200 AEM crol r20"'),{name:'8×200 mitjà'}))));as(/suma/.test(E(R(base('10x100 AEM crol r15"'),{name:'Total 2.000 m'}))));as(/3 blocs de 5/.test(E(R(base('12x50 AEM crol r15" | en 3 blocs de 5')))));
as(/paret/.test(E(R(base('10x110 AEM crol r15"')))));as(/no deixa descansar/.test(E(R(base('10x100 AEM crol cd/1:05')))));as(/més curta/.test(E(R(base('6x200 RP R100 crol r1\''),{type:'RP'}))));as(/Cap|cap/.test(E(R(base('6x100 RP R800 esquena r1\''),{type:'RP'}))));
as(/no hi ha cap metre/.test(E(R(base('10x100 AEM crol r15"'),{type:'AEI'}))));as(/podi/.test(E(R(base('12x50 RP R200 crol r1\' | Des del podi, ritme dels últims 50'),{type:'RP'}))));as(/No s’entén/.test(E(R('Sèrie 10x100 AEM\n'+base('10x100 AEM crol r15"')))));as.equal(E(R('Text lliure de l’entrenador\n'+base('10x100 AEM crol r15"'))),'');
// Avisos: criteri, mai error
for(const[x,o,q]of[['8x100 RP crol r1\'',{type:'RP'},/de quina prova/],['10x100 AEI crol r15"',{cats:['Benjamí'],type:'AEI'},/no toca encara/],['12x50 VEL crol r15"',{type:'VEL'},/curt/],['10x100 AEL crol r15" | a tope',{type:'AEL'},/al màxim/],['30x100 AEI crol r15"',{type:'AEI'},/topall/],['4x100 papallona AEM r20"',{cats:['Infantil']},/papallona/],['4x200 AEL pull crol amb pales r20"',{type:'AEL',cats:['Aleví']},/pales/]]){r=R(base(x),o);as(q.test(A(r)),x+' → '+A(r));as.equal(E(r),'',x)}
// Velocitat: els metres al màxim canvien l'avís, i mai és un error.
for(const[x,q]of[['8x25 VEL crol r45"',/25 m|tota la repetició/],['8x25 VEL crol màx 15 m r45"',null],['8x25 VEL crol r45" | 15 m al màxim i 10 suaus',null],['4x50 VEL crol r1\'30"',/va de 2:00 a 5:00/],['8x25 VEL crol r4\'',/llarg/],['8x25 VEL crol amb fatiga r15"',null],['8x25 VEL crol sota fatiga r15"',null]]){r=R(base(x),{type:'VEL'});const t=r.avisos.filter(a=>a.k==='Descans').map(a=>a.t).join();q?as(q.test(t),x+' → '+t):as.equal(t,'',x);as.equal(E(r),'',x)}
as(/passa de 50 m/.test(A(R(base('4x75 VEL crol r3\''),{type:'VEL'}))));as(!/passa de 50 m/.test(A(R(base('4x75 VEL crol sota fatiga r30"'),{type:'VEL'}))));
as(/Tecnificació no té pales/.test(R(base('4x200 AEL pull crol amb pales r20"'),{type:'AEL'}).notes.join()));as(/50 m/.test(R(base('8x25 AEM crol r15"')).notes.join()));as.equal(R('').errors.length,1);
// La biblioteca sencera no té cap error de càlcul. Els 16 nous continuen per validar: això no els aprova.
for(const l of L){const q=V.revisa(l,parse(l.text));as.equal(E(q),'',l.id)}as.equal(N.length,16);as(N.every(l=>!('val'in l)));as(!('aprovat'in r));
console.log('OK revisió:',L.length,'entrenaments');
// Hi cap en el temps: ho decideixen el temps, el nivell i les explicacions, mai els metres. Els descansos no es toquen i l'objectiu es guarda.
{const l=L.find(x=>x.id==='base-28'),b=parse(l.text),C=(o={})=>V.cap(l,b,{nv:1,min:60,...o}),m=C(),s=C({nivell:'solt'}),a=C({nivell:'apren'});as(s.total<m.total&&m.total<a.total);as(Math.abs(s.descans-a.descans)<1,'el nivell no ha de tocar els descansos');as(Math.abs(m.neda+m.descans+m.explica+m.espera-m.total)<.1);
 const j=C({min:45});as(j.treu.length&&j.treu.every(x=>!['TEC','VEL'].includes(x.i.z)),'retalla l’objectiu');as.equal(C({min:200}).treu.length,0);
 for(const l of L)as(!/són massa/.test(V.revisa(l,parse(l.text)).avisos.map(x=>x.t).join()),l.id);
 const d=x=>require('../shared/sessions.js').classifica(require('../shared/sessions.js').deText(parse(base(x)),{type:'AEL'})).dem;as.equal(d('20x100 AEL crol r20"\n6x25 VEL crol r1\'').pic,'VEL');as(!/lleugera\./i.test(d('20x100 AEL crol r20"').t));
 // Lliga Base i sortides: les condicions de seguretat hi són escrites, cap mínim d'ondulacions i la tombarella no és el viratge de braça.
 for(const id of['base-18','base-20','base-28','base-29','base-30','base-31']){const t=L.find(x=>x.id===id).text;as(/# Condicions/.test(t)&&/límit, no un objectiu/.test(t)&&/mira directament/.test(t),id);if(/podi|vora/.test(t.split('# Condicions')[0]))as(/impuls des de la paret/.test(t),id)}
 as(/no és el viratge de braça/.test(L.find(x=>x.id==='base-30').text))}
