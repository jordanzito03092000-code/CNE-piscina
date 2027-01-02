// Metodologia CNE: contingut sencer, fonts que existeixen, res de números sense font a l'app dels nedadors i cap promesa, rànquing, diagnòstic ni dada desada.
const a=require('assert'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),U=require('../shared/unitats-4.js'),C=require('../shared/unitats-entrenador-4.js'),D=require('../shared/dosi.js'),S=require('../shared/sec-cataleg.js'),CR=require('../shared/criteris.js'),ll=f=>fs.readFileSync(path.join(R,f),'utf8');
const IDS=['energia','forca','ment','aprendre','aigua','pla'],F=U.FONTS;for(const l of[U.NED,U.FAM,C.UNITATS])a.deepEqual(l.map(x=>x.id),IDS);
// Cada font diu què diu, fins on arriba i què se n'ha llegit, i es fa servir en algun lloc.
for(const[k,f]of Object.entries(F)){a(/^https:\/\//.test(f.u)&&f.t&&f.d&&f.l.length>12,k);a(['text','resum','nereu'].includes(f.v),k);a(f.p?.length>3&&U.APLICA[f.a],k+': població i aplicabilitat')}
const us=new Set();for(const x of[...C.ENERGIA,...C.MENT,...C.APRENDRE,...C.BIOMECANICA,...C.PLANIFICA])for(const[t,f]of x.sap){a(t&&F[f],x.id+': resultat sense font');us.add(f)}
for(const x of C.CAPACITATS)for(const f of x.fo){a(F[f],x.id+' '+f);us.add(f)}for(const x of C.ENERGIA)for(const f of x.f2||[])us.add(f);for(const x of U.FAM)for(const f of x.f){a(F[f]);us.add(f)}for(const p of U.ENERGIA.proves){a(F[p.f]);us.add(p.f)}
for(const f of C.PROTECCIO.f){a(F[f],f);us.add(f)}us.add('consens14').add('agarwal21').add('iannetta20').add('bogdanis95');a.deepEqual(Object.keys(F).filter(k=>!us.has(k)),[],'fonts que no es fan servir');
// Nedadors: tres nivells, una idea, tres punts com a màxim, i cada pregunta amb resposta i explicació.
for(const u of U.NED)for(const n of[1,2,3]){const x=u.n[n],q=u.id+n;a(x.idea&&x.p.length<=3&&x.fes.length===1&&x.prova.length>=2,q);a(n===1||x.mes,q);for(const p of x.prova){a.equal(p.o.filter(o=>o[1]).length,1,q);for(const o of p.o)a(o[2].length>10,q)}
 if(n===1)a(x.p.every(t=>t.split(' ').length<=14),q+': frase massa llarga per als petits')}
// El nedador no hi veu mai zones, tipus de sessió ni quantitats; ningú no hi troba pes corporal, calories, rànquings ni apnea com a repte.
const ned=JSON.stringify(U.NED)+JSON.stringify(U.MANERES)+JSON.stringify(U.PLA)+JSON.stringify(U.AIGUA)+JSON.stringify([U.CAMI,U.DIES]);a(!/\bA[1-3]\b|AEL|AEM|AEI|sèrie principal|tipus de sessió|\d ?× ?\d/.test(ned));
const tot=ned+JSON.stringify(U.FAM)+JSON.stringify(C);a(!/calori|greix|aprimar|rànquing|ratxa|\bIMC\b/i.test(tot));a(!/garanteix que|prevé lesions|evita lesions/i.test(tot));a(/No aguantis mai la respiració/.test(ned)&&/mai respiracions ràpides ni aguantar l'aire/.test(tot));
a(!/virat/i.test(tot.replace(/viratge/gi,'')));
// Demostrat, criteri i límits, separats a cada fitxa.
a.equal(C.ENERGIA.length,12);for(const x of C.ENERGIA)a(x.que&&x.per&&x.com.length&&x.cr&&x.no.length,x.id);a.equal(C.APRENDRE.length,12);for(const x of C.APRENDRE)a(x.que&&x.per&&x.com.length&&x.cr.length&&x.no.length,x.id);
a.equal(C.CAPACITATS.length,10);for(const x of C.CAPACITATS){for(const k of['f','o','met','dos','pre','pro','int','ind','lim'])a(x[k]?.length,x.id+' '+k);a(D.PERFILS[x.d],x.id);if(!x.buit)a(S.f.some(f=>S.b[f.id].apt?.includes(x.d)),x.id+': cap exercici al catàleg')}
a.equal(C.MENT.length,14);for(const x of C.MENT)a(x.fes.length&&x.ex.length===3&&x.sit&&x.no&&x.sap.length,x.id);a(C.MENT.some(x=>x.id==='derivar'&&/112/.test(x.no)));
// Les zones són les dels criteris, amb el mateix nom, i cap fitxa no en reescriu el percentatge.
a.deepEqual(C.ZONES.map(z=>z[0]),[...Object.keys(CR.v('zones.factors')),'VEL']);a(!/0,825|82,5|percentatge de zona/.test(JSON.stringify(C.ZONES)));
// Les dades del dibuix: percentatges que sumen 100 i cap punt entremig inventat.
for(const l of U.ENERGIA.llargs)a(Math.abs(l[1]+l[2]+l[3]-100)<.2,l[0]);a.deepEqual(U.ENERGIA.proves.map(p=>p.a),[34,54,71,83]);
// Deu repeticions: les 24 combinacions tenen resposta, i les que no encaixen es diuen.
const V={r:['l','m','e'],e:['ll','p'],v:['c','r'],d:['c','t']};let n=0;const T=new Set();for(const r of V.r)for(const e of V.e)for(const v of V.v)for(const d of V.d){const o=C.orienta({r,e,v,d});a(o.t&&o.p,r+e+v+d);if(r==='e')a(!o.ok);T.add(o.t);n++}a.equal(n,24);a(T.size>=7,'la mateixa quantitat ha de donar orientacions diferents');a(!/\bkg\b|%/.test([...T].join()));
// Cada afirmació porta un dels cinc tipus; les relacions exercici-aigua, també, i cap exercici reactiu surt sense fitxa ni sense dir si rebota.
a.deepEqual(Object.keys(C.TIPUS),['ev','ju','cr','hi','ob']);for(const x of C.CADENA)a(S.b[x.id]&&x.c&&x.h&&x.o&&x.no&&C.TIPUS[x.b],x.id);const cea=C.CAPACITATS.find(x=>x.ex);a(cea.ex.length===6);for(const[i,n,t]of cea.ex){const f=S.f.find(f=>f.id===i);a(f&&n&&t,i);a(f.grup==='club',i+': només amb l\'entrenador')}
// Dictamen del 2/1/2027: quatre objectius, familiarització curta que no se suma, i cap progressió obligatòria.
a.equal(C.REACTIVA.objectius.length,4);a.deepEqual(C.REACTIVA.dosi.map(x=>x[2]),['3-5','4-6','3-5','3-4 en total']);a(/No hi ha una progressió obligatòria/.test(C.REACTIVA.acces)&&/entre 6 i 12/.test(C.REACTIVA.notes[0])&&/No és un llindar científic/.test(C.REACTIVA.estat));
// Protecció: un senyal preocupant no espera dies, i la família no és sempre la primera a saber-ho.
a(/No cal esperar/.test(C.PROTECCIO.nivells[1].f)&&/112/.test(C.PROTECCIO.nivells[2].f)&&/casa/.test(C.PROTECCIO.casa)&&C.PROTECCIO.falta.length===3);a(/110 o 872 000/.test(C.PROTECCIO.avis[0][1])&&/PAS/.test(C.PROTECCIO.avis[1][1])&&/no el substitueix/.test(C.PROTECCIO.deure)&&/cap registre clínic/.test(C.PROTECCIO.dades)&&/articles 69 i 70/.test(C.PROTECCIO.llei));a(!/dues setmanes/.test(JSON.stringify(C.MENT.find(x=>x.id==='derivar'))));
// Del problema a la tasca: les 24 combinacions responen, cap no fa diagnòstics i l'error es diu de tres maneres.
{const v=k=>C.PREG.find(x=>x[0]===k)[2].map(o=>o[0]),K=new Set();let m=0;for(const q of v('q'))for(const s of v('s'))for(const p of v('p')){const o=C.corregeix({q,s,p});a(o.t&&o.a&&o.b,q+s+p);if(p==='n')a.equal(o.k,'cos');K.add(o.k);m++}a.equal(m,24);a.equal(K.size,7)}
a.equal(C.CONSIGNES.length,9);for(const x of C.CONSIGNES){a(x.length===6&&x.every(Boolean),x[0]);a(x[1].split(' ').length<=9&&x[2].split(' ').length<=11,x[0]+': consigna massa llarga per a la vora')}
for(const n of[1,2,3])for(const x of U.DETECTIU[n])a(x.length===4&&x[2].length>=2,x[0]);a(/diferència és molt petita/.test(JSON.stringify(U.NED))&&!/sempre és millor/.test(JSON.stringify(C.APRENDRE)));
// Biomecànica: fitxes senceres, sense angles ni xifres venudes com a objectiu, i errors amb una segona explicació.
a.equal(C.BIOMECANICA.length,24);for(const x of C.BIOMECANICA){a(x.que&&x.per&&x.com.length&&x.sap.length&&x.cr.length&&x.no.length&&C.BLOCS.some(b=>b[0]===x.b),x.id);for(const e of x.err||[])a(e.length===3&&e.every(Boolean),x.id)}
{const b=JSON.stringify([C.BIOMECANICA,C.PRACTICA.aigua,U.NED.find(x=>x.id==='aigua'),U.AIGUA]);a(!/\d ?(°|graus)/.test(b),'cap angle com a objectiu');a(!/més econòmic|validat/i.test(b));a(/Menys braçades no vol dir menys energia/.test(b)&&/són un límit del reglament, no un objectiu/.test(b));
 const v=C.BIOMECANICA.find(x=>x.id==='vertical');a(/Sempre amb tu/.test(v.cr[0])&&/Sense pes, sense temps a aguantar/.test(v.cr.join())&&/no els va fer anar més ràpid/.test(v.sap[0][0]));a(/Boca i nas sempre fora/.test(U.AIGUA.drets.ver))}
// Dictamen del 2/1/2027 sobre la segona entrega: el que demanava treure no torna a sortir, i el que demanava dir hi és.
{const t=JSON.stringify([U.NED,U.DETECTIU,U.AIGUA,U.FAM,C.ENERGIA,C.APRENDRE,C.CONSIGNES,C.PRACTICA,C.MENT,C.BIOMECANICA,C.CASOS,C.CONNEXIO,C.TASCA3D]);for(const r of[/peus d'ànec/i,/barbeta toca/i,/ample i allarga/i,/és que ho has après/,/arribes més lluny/i,/lliscats/,/cames cremant/,/aire als músculs/,/tres o quatre vegades seguides/,/sense escalfar/,/retard sorpresa/,/externa o cap/])a(!r.test(t),'torna a sortir: '+r);
 for(const r of[/la sang porta oxigen als músculs/,/és senyal que ho estàs aprenent/,/després de l'escalfament habitual/i,/la consigna coneguda que millor li funcioni/,/no té cap transferència específica|no que n'hagi après/,/no diu, sola, quina n'és la causa fisiològica/,/no és una edat que es mesuri/,/No és la velocitat de nedar/])a(r.test(t),'falta: '+r);a(/aigua a les ulleres/.test(t)&&/No es provoca cap molèstia/.test(t))}
// Els quatre estils, sencers: fases, paper de cada una, coordinació, respiració i errors amb una altra explicació possible.
for(const i of['crol','esquena','brasa','papallona']){const x=C.BIOMECANICA.find(x=>x.id===i);a(x.seq.f.length>=5&&x.seq.f.every(f=>f[0]&&f[1].length>20&&C.PAPERS[f[2]])&&x.seq.f.some(f=>f[2]==='E')&&x.seq.c.length>=3&&x.seq.r.length>40&&x.err.length>=3,i)}
// Físic, tècnica i aigua: vuit baules, exercicis que existeixen, mesures que no són rècords, i cap quantitat.
{const K=require('../shared/cadenes.js');a.equal(C.BAULES.length,8);a.equal(C.CONNEXIO.length,9);for(const c of C.CONNEXIO){a(c.p&&c.c.length>=3&&c.w.length&&c.v.length&&c.m.length&&C.TIPUS[c.g]&&c.gt&&c.r,c.id);for(const[t,k]of c.cap)a(t&&D.PERFILS[k],c.id);for(const d of c.d){a(K.desti(d).length,c.id+' '+d);for(const x of K.desti(d))a.equal(C.NOMS[x.ex],S.f.find(f=>f.id===x.ex).nom)}}a(!/\d+ ?(x|×|sèries|repeticions|kg)\b/.test(JSON.stringify(C.CONNEXIO)))}
// Cada error del visor 3D porta una tasca per provar, una segona explicació i una fitxa que existeix.
{globalThis.window??=globalThis;const A=require('../nedadors/academia-dades.js'),Q=A?.estils?A:globalThis.ACADEMIA;for(const[id,h]of[...Object.entries(Q.estils),...[...Q.habs,...Q.surts,...Q.tecs].map(h=>[h.id,h])])for(const i of(h.e||[]).keys()){const t=C.TASCA3D[id]?.[i];a(t?.length===3&&C.BIOMECANICA.some(x=>x.id===t[2]),id+' '+i+': error sense tasca')}}
// Freqüència i distància: la velocitat quadra, i menys cicles al mateix temps no es llegeix com a estalvi.
{const r=U.cicles({m:20,s:14,c:10});a(Math.abs(r.v-r.f/60*r.d)<1e-9);a.equal(U.cicles({m:20,s:0,c:3}),null);const q=(s,c)=>U.compara({m:20,s:14,c:10},{m:20,s,c});a.equal(q(14,10).t,'Han sortit iguals');a(/No vol dir que gasti menys/.test(q(14,9).p));a.equal(q(13,10).t,'Més ràpid');a.equal(q(15,9).t,'Més lent')}
// L'ona del dibuix: arriba abans al maluc que als peus, creix, i el genoll no es doblega al revés.
{const vm=require('vm'),x={UNITATS:U,document:{addEventListener(){}}};vm.runInNewContext(ll('shared/unitats-visor.js')+';this.V=UnitatsVisor',x);const am=(m,i,k=0)=>{const y=Array.from({length:72},(_,t)=>x.V.ona('hor',m,t/72,k)[i][1]);return Math.max(...y)-Math.min(...y)};
 a(am('be',2)<am('be',3)&&am('be',3)<am('be',4)&&am('be',4)<am('be',5));a(am('genolls',3)<1e-9);a(am('coixa',5,1)<am('coixa',5,0)*.75);
 for(const o of['hor','ver'])for(const[m]of U.AIGUA.modes)for(const k of[0,1])for(let t=0;t<36;t++){const q=x.V.ona(o,m,t/36,k),g=(i)=>Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0]);a(g(4)-g(3)<.09,`${o} ${m}: genoll al revés`)}}
// Pràctica i avaluació a cada unitat.
for(const i of IDS){a(C.PRACTICA[i].length>=3);a.equal(C.AVALUA[i].length,4)}
// Els nedadors no reben el fitxer de l'entrenador, i res no desa ni envia.
a(!/unitats-entrenador|metodologia\.js/.test(ll('nedadors/index.html')+ll('nedadors/sw.js')));for(const f of['shared/unitats-visor.js','metodologia.js'])a(!/localStorage|fetch\(|supabase|\bsave\(/i.test(ll(f)),f);
// Cada fitxa respon què, per què, com ho entrenem, com ho observem i com sabem si funciona; sense dosis ni mínims
for(const f of C.BIOMECANICA){a(f.que&&f.per&&f.com.length&&f.cinc?.length===2&&f.cinc.every(x=>x.length>30),f.id);a(!/\d+ ?[×x] ?\d|mínim de|almenys \d/.test(f.cinc.join(' ')),f.id)}
// Planificació: cada bloc té fitxes senceres; els casos segueixen les sis baules sense cap quantitat, i el nedador no hi llegeix mai què toca entrenar.
{a.equal(C.PLANIFICA.length,15);for(const[k]of C.BLOCS4)a(C.PLANIFICA.some(x=>x.b===k),k);for(const f of C.PLANIFICA){a(f.que&&f.per&&f.com.length&&f.cr.length&&f.no.length&&f.cinc.every(x=>x.length>30)&&C.BLOCS4.some(b=>b[0]===f.b),f.id);a(f.sap.length||f.id==='revisar',f.id+': sense font')}
 a.equal(C.CADENA_CNE.join(' → '),'Capacitat física → Moviment corporal → Habilitat aquàtica → Intervenció tècnica → Indicador observable → Contrast individual');for(const c of C.CASOS_PLA)a(c.ca.length===6&&c.pla&&c.alt&&c.rev&&c.q,c.id);
 a(!/\d+ ?(x|×|sèries|repeticions|kg|metres)\b/.test(JSON.stringify(C.CASOS_PLA).replace('als 5 o als 10 metres','')));a.equal(C.GRAONS.passos.length,5);a.equal(C.GRAONS.exemple.length,5);a(/no és l'única/.test(C.GRAONS.exemple[1])&&/no assigna cap exercici/.test(C.GRAONS.avis));a(C.MAPA.every(x=>x.length===5&&!/\d+ anys/.test(x.join())));
 const n=JSON.stringify([U.NED.find(x=>x.id==='pla'),U.DIES,U.CAMI]);a(!/afinament|cicle de|setmana de càrrega|microcicle|demà toca|sèrie/i.test(n),'el nedador no veu el pla');a(!/potencial/.test(n+JSON.stringify(U.FAM.at(-1))))}
// Dues marques: només la diferència observada. Cap llindar, cap veredicte i cap percentatge de grup venut com a marge d'una persona (dictamen del 2/1/2027).
{const r=U.dif({a:60,b:59.4});a.equal(r.s,.6);a(Math.abs(r.d-.01)<1e-9);a.deepEqual(Object.keys(r),['s','d']);a.equal(U.dif({a:0,b:3}),null);a.equal(U.canvi,undefined);const t=JSON.stringify([U.NED,U.FAM,U.CAMI,U.CANVI,C.PLANIFICA,C.CASOS_PLA])+ll('metodologia.js');
 a(!/1,4 %|3,9|No es pot distingir|Pot ser una millora/.test(t));for(const r of[/sense fatiga no hi ha estímul/i,/costa més d'obrir després/,/res de càrregues noves/i,/41 i un 60/,/no necessiten afinar/])a(!r.test(t),'torna a sortir: '+r);
 for(const r of[/no cal per millorar/,/no hi ha cap edat en què es tanqui/,/no obliga a aturar la progressió/,/Cap model és millor/,/De vacances:/,/D'una malaltia:/,/D'una lesió:/,/No és cap repartiment obligatori/,/Separa quatre menes d'objectiu/,/no una llei del cos/,/no demana començar cansat/])a(r.test(t),'falta: '+r)}
// El camí del dibuix: de lluny millora encara que entremig hi hagi curses pitjors, com diu el text.
{const t=U.CAMI.temps;a.equal(t.filter((x,i)=>i&&x>t[i-1]).length,5);a(Math.abs((t[0]-t.at(-1))/t[0]-.03)<.005);for(const n of[1,2,3])for(const v of U.CAMI.vistes)a(U.CAMI.txt[n][v[0]]);a(t[5]>t[4])}
console.log('unitats: proves correctes');
