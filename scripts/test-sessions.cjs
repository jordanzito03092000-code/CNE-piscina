// Entrenaments del pla: volum, durada, sortides viables, categoria i ordres escrites. node scripts/test-sessions.cjs
const S=require('../shared/sessions.js'),as=require('assert');
const Zf={AEL:.75,AEM:.825,AEI:.85,VO2:.95,RP:1},K={Lliure:1,Esquena:1.1,Braça:1.27,Papallona:1.14,Estils:1.13};
// Nedadors inventats: temps de 100 crol en segons.
const grup=(...t)=>t.map((x,i)=>({k:'n'+i,n:'N'+i,t:x}));
const motor=(sw,nv)=>s=>S.graella(s,sw,{nv,base:x=>x.t?x.t/.75:null,ritme:(x,i)=>{if(!x.t||nv<2)return null;const D=i.ref||i.d,T=x.t*K[i.st]*Math.pow(D/100,1.08);return{t:i.ref?T*i.d/D:T/Zf[i.z],mmp:T,dm:D}}});
const G0=nv=>G[nv];const G=[grup(130,142),grup(98,110,121),grup(78,84,90,93),grup(64,68,71,76,83),grup(57,60,62,66,70,74),grup(54,56,58,63)];let n=0,pocs=[];
for(let nv=0;nv<6;nv++)for(const z of['AEL','AEM','AEI','VO2','RP','VEL','TEC','REC','MIX','MRP'])for(const st of Object.keys(S.NOM))for(const[m,min]of[[1200,60],[2500,75],[3500,90],[4500,105],[5500,105]])for(const sw of[G[nv],[]])for(const mat of[[],['pull','planxa','aletes'],['pull','pales','aletes','planxa','tub']]){
 const c={z,nv,st,ref:st==='Lliure'?400:200,fam:'m',ph:1,m,min,mat:new Set(mat)},gr=motor(sw,nv),P=S.proposa(c,gr,{llavor:n%3}),id=[nv,z,st,m,min,sw.length,mat].join(' ');
 if(P.length<3)pocs.push(id);as(P.length<=5,id);as.equal(new Set(P.map(p=>p.s.e)).size,P.length,'repetides '+id);
 for(const{s,G:g,v}of P){n++;as(s.why&&s.b.some(b=>b.p),id);as(g.dur<=min*60,'durada '+id+s.e);for(const i of s.b.flatMap(b=>b.i)){as(i.r>=1&&i.d>=25&&Number.isInteger(i.r)&&i.d%25===0,id+s.e+JSON.stringify(i));if(nv<2)as(!['AEI','VO2','RP'].includes(i.z),id+s.e);if(nv===2)as(i.z!=='VO2',id+s.e)}
  for(const[i,x]of g.it)for(const f of x.fila){if(i.r>1)for(const q of f.q)as(q.rec>=4.9,`sortida ${id} ${s.e} ${i.r}x${i.d} ${q.rec}`);as(f.r<=i.r&&f.r*f.cd<=x.dur+.1)}
  for(const q of v)if(['Durada','Sortides','Referència','Seguretat'].includes(q.n))as(q.ok,id+s.e+q.t);if(sw.length)as.equal(g.C.flat().length,sw.length,id)}}
as(pocs.length===0,'menys de 3 propostes: '+pocs.length+' '+pocs.slice(0,6).join(' | '));
// Variació del volum
{const c={z:'AEM',nv:3,st:'Lliure',ref:200,ph:1,m:4000,min:105,mat:new Set()},gr=motor(G[3],3),P=S.proposa(c,gr),s=P[0].s;let r;
 as(P.every(p=>Math.abs(S.metres(p.s)-4000)<=400),P.map(p=>S.metres(p.s)).join());
 r=S.ordena('Redueix el volum a 3.500 metres.',s,c);as.equal(S.metres(r.s),3500);as(r.s.b.find(b=>b.p));r=S.ordena('Reduce el volumen a 3500 metros',s,c);as.equal(S.metres(r.s),3500);
 r=S.ordena('200 metres menys',s,c);as.equal(S.metres(r.s),S.metres(s)-200);
 const q=S.copia(s);q.b.find(b=>b.p).i=[S.I(12,100,'AEM','Lliure')];r=S.ordena('Mantén l’objectiu fisiològic, però canvia les sèries de 100 per sèries de 150.',q,c);as.deepEqual([r.s.b.find(b=>b.p).i[0].r,r.s.b.find(b=>b.p).i[0].d,r.s.b.find(b=>b.p).i[0].z],[8,150,'AEM']);
 r=S.ordena('Afegeix 400 metres de treball tècnic de braça.',s,c);as.equal(S.metres(r.s),S.metres(s)+400);const a=r.s.b.flatMap(b=>b.i).find(i=>i.st==='Braça');as.deepEqual([a.r,a.d,a.z],[8,50,'TEC']);
 as.deepEqual(S.ordena('Proposa’m tres entrenaments AEM per dimecres.',s,c).vull,{z:'AEM',dia:2,n:3,m:0});as.equal(S.ordena('Adapta els temps de sortida als nedadors presents.',s,c).fer,'presents');
 as.equal(S.ordena('Aquest entrenament s’assembla massa al de dilluns. Proposa una alternativa.',s,c).fer,'alternativa');const f=S.ordena('Avui hem fet físic de potència. Adapta la sessió d’aigua.',s,c);as.deepEqual([f.fer,f.dry],['forca','Potència']);
 as(S.ordena('bon dia',s,c).no);as(S.ordena('canvia les sèries de 100 per 130',q,c).no);as.equal(S.ordena('Treballem amb 4 carrils',s,c).n,4);
 r=S.ordena('Canvia el bloc principal a esquena',s,c);as(r.s.b.find(b=>b.p).i.every(i=>i.st==='Esquena'||i.k==='suau'));
 const v=S.ambForca({...s,b:[{n:'P',p:1,i:[S.I(10,100,'AEI','Lliure')]}]},c);as(v.s.b.flatMap(b=>b.i).find(i=>i.z==='AEI').r===9||v.s.b.flatMap(b=>b.i).find(i=>i.z==='AEI').r===8);
 // Una sortida massa justa s'ha de detectar
 const w=S.copia(s);for(const i of w.b.filter(b=>b.p).flatMap(b=>b.i))i.dcd=-60;as(!S.comprova(w,c,gr(w)).find(x=>x.n==='Sortides').ok);
 const h=S.comprova(s,{...c,fetes:[{e:s.e,dia:'dilluns'}]},gr(s));as(h.find(x=>x.n==='Varietat').ok,'repetir una estructura no és cap error');
 as(!S.comprova({...s,z:'VO2'},{...c,ahir:{z:'VO2'}},gr(s)).find(x=>x.n==='Setmana').ok)}
// Biblioteca: tot es classifica, els nous tenen font i cap no s'ofereix fora de la seva edat.
{const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),a=p('app.js'),i=a.indexOf('function parseTraining'),{L,N,F,parse}=new Function(p('library-data.js')+a.slice(i,a.indexOf('const metres=blocks'))+';return{L:[...BASE_LIBRARY,...CLUB_LIBRARY,...NEW_LIBRARY],N:NEW_LIBRARY,F:LIB_FONTS,parse:parseTraining}')();
 const it=x=>parse('# Principal\n'+x)[0].items[0];as.equal(it('20x25 RP R100 crol r35"').rest,'35"');as.equal(it("12x50 RP R200 crol r1'").rest,"1'");as.equal(it('8x100 AEI r20').rest,'20');as.equal(it('12x50 RP R200 crol cd/1:40').rest,'');
 as.equal(new Set(L.map(l=>l.id)).size,L.length);const CT=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut'];
 for(const l of L){const s=S.deText(parse(l.text),l),f=S.classifica(s);as(l.why&&f.pm>0&&f.int,l.id);as.equal(Object.values(f.zones).reduce((a,b)=>a+b),f.m,l.id);as.equal(Object.values(f.estils).reduce((a,b)=>a+b),f.m,l.id)}
 // Aquest descansa 45 segons en 25 m al màxim: surt amb avís i el revisa l'entrenador, l'app no el canvia.
 const JUST=['nou-vel-parat'];
 for(const l of N){as(l.src.length&&l.src.every(k=>F[k]?.diu)&&l.cats.length,l.id);for(const ct of l.cats){const nv=CT.indexOf(ct),c={z:l.type,nv,st:'Lliure',ref:100,ph:1,m:9e3,min:105,mat:new Set(Object.keys(S.MAT))},s=S.deText(parse(l.text),l),G=motor(G0(nv),nv)(s),v=S.comprova(s,{...c,m:S.metres(s)},G);for(const q of v)as(q.ok||q.n==='Setmana'||q.n==='Recuperació'&&JUST.includes(l.id)&&/^Més curta.*velocitat$/.test(q.t),l.id+' '+ct+' '+q.n+' '+q.t);as(!l.src.includes('jin')||nv>2);as(!l.src.includes('lopezplaza')||nv>3)}}
 // Primer la biblioteca; Nereu només omple.
 const c={z:'AEM',nv:4,st:'Lliure',ref:200,ph:1,m:4000,min:105,mat:new Set(Object.keys(S.MAT))},ex=L.filter(l=>l.type==='AEM'&&(!l.cats||l.cats.includes('Júnior'))).map(l=>({...S.escala(S.deText(parse(l.text),l),4000,1),o:{font:'base'}})),P=S.proposa(c,motor(G0(4),4),{extra:ex});as.equal(P.length,4);as(P.every(p=>p.s.bib));as(new Set(P.map(p=>p.f.sig)).size>=3);
 const P2=S.proposa({...c,z:'RP',st:'Braça'},motor(G0(4),4),{extra:L.filter(l=>l.type==='RP').map(l=>({...S.deText(parse(l.text),l),o:{font:'base'}}))});as(P2.length>=3&&P2.every(p=>!p.s.bib),'ritme de prova de crol per a un bracista')}
// Velocitat: el descans va segons els metres al màxim. La sortida que proposa l'app hi arriba sempre, i si s'escurça, avisa.
for(const nv of[0,1,2,3,4,5])for(const[d,max]of[[25],[50],[25,15],[50,25],[75]]){const s={n:'v',z:'VEL',e:'v',b:[{n:'Principal',p:1,i:[S.I(8,d,'VEL','Lliure',{...(max?{max}:{}),...(d>50?{fat:0}:{})})]}]},c={z:'VEL',nv,st:'Lliure',m:8*d,min:105,mat:new Set()},q=()=>{const G=motor(G0(nv),nv)(s);return{G,ok:!/velocitat/.test(S.comprova(s,c,G).find(x=>x.n==='Recuperació').t)}},a=q(),mi=t=>({15:30,25:60,50:120})[max||d]||4*t;
 for(const g of a.G.it.values())for(const f of g.fila)as(f.cd-f.t>=mi(f.t)-.01,nv+' '+d);as(a.ok,nv+' '+d+' '+max);s.b[0].i[0].dcd=-25;as(!q().ok,nv+' '+d+': no avisa del descans curt');s.b[0].i[0].dcd=2000;as(!q().ok,nv+' '+d+': no avisa del descans llarg')}
// El que marca l'entrenador es desa al text de la biblioteca i en torna igual; si la distància baixa per sota, es treu.
{const parse=(()=>{const p=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8'),a=p('app.js'),i=a.indexOf('function parseTraining');return new Function(a.slice(i,a.indexOf('const metres=blocks'))+';return parseTraining')()})(),s={n:'v',z:'VEL',e:'v',b:[{n:'Principal',p:1,i:[S.I(8,25,'VEL','Papallona',{max:15}),S.I(4,50,'VEL','Lliure',{max:25,nota:'Des del podi'})]}]},x=S.deText(parse(S.text(s)),{style:'Lliure'}).b[0].i;
 as.deepEqual(x.map(i=>[i.r,i.d,i.z,i.st,i.max,i.k,i.t]),[[8,25,'VEL','Papallona',15,'nedar',''],[4,50,'VEL','Lliure',25,'nedar','']]);as(!/undefined/.test(S.text(s)));const y=S.canviaDist?.(s,50,25);if(y)as.equal(y.b[0].i[1].max,25)}
// Sota fatiga no hi ha avís de descans; més de 50 m sense dir què és demana revisar l'objectiu. Tot es desa al text i en torna igual.
{const s=(o,d=25)=>({n:'v',z:'VEL',e:'v',b:[{n:'Principal',p:1,i:[S.I(8,d,'VEL','Lliure',{rest:15,...o})]}]}),c={z:'VEL',nv:4,st:'Lliure',m:200,min:105,mat:new Set()},co=x=>S.comprova(x,c,motor(G0(4),4)(x)),av=x=>/velocitat/.test(co(x).find(q=>q.n==='Recuperació').t),ob=x=>co(x).some(q=>q.n==='Objectiu'&&!q.ok);
 as.deepEqual([{},{fat:1},{nota:'Amb fatiga, al màxim'},{nota:'sota fatiga',fat:0}].map(o=>av(s(o))),[true,false,false,true]);as.deepEqual([[{},75],[{fat:0},75],[{fat:1},100],[{max:50},75],[{},50]].map(([o,d])=>ob(s(o,d))),[true,false,false,false,false]);
 const f=require('fs').readFileSync(__dirname+'/../app.js','utf8'),i=f.indexOf('function parseTraining'),parse=new Function(f.slice(i,f.indexOf('const metres=blocks'))+';return parseTraining')(),v=o=>{const q=S.deText(parse(S.text(s(o))),{style:'Lliure'}).b[0].i[0];return[q.fat,q.max,q.rit,q.t,q.k]};
 as.deepEqual(v({fat:1,max:15}),[1,15,undefined,'','nedar']);as.deepEqual(v({fat:0,rit:13.5}),[0,undefined,13.5,'','nedar']);as.deepEqual(S.deText(parse('8x100 AEM crol ritme 1:20 r15"'),{}).b[0].i.map(q=>[q.rit,q.t,q.rest]),[[80,'',15]]);
 // Condicions registrades: van i tornen pel text, i sense registrar es queda sense registrar.
 {globalThis.CONDICIONS=require('../shared/condicions.js');const rt=o=>S.deText(parse(S.text(s(o))),{style:'Lliure'}).b[0].i[0];as.deepEqual(rt({cnd:{mat:['aletes','tub'],sor:'podi',con:'maxim'},nota:'x'}).cnd,{mat:['aletes','tub'],sor:'podi',con:'maxim'});as.deepEqual(rt({cnd:{mat:[]}}).cnd,{mat:[]});as.equal(rt({}).cnd,undefined);
  const i=S.deText(parse('8x100 AEM crol amb aletes'),{}).b[0].i[0];as.equal(i.cnd,undefined);as.deepEqual(S.mats(i),['aletes']);S.posaCnd(i,'mat',[]);as.deepEqual([i.cnd,i.mat,/alet/.test(S.desc(i))],[{mat:[]},undefined,false]);S.posaCnd(i,'mat',undefined);as.equal(i.cnd,undefined);
  const t=S.treuMat({b:[{i:[{r:1,d:100,k:'nedar',cnd:{mat:['tub','aletes'],sor:'paret'}},{r:1,d:50,k:'nedar'}]}]}).b[0].i;as.deepEqual([t[0].cnd,t[1].cnd],[{mat:[],sor:'paret'},undefined]);delete globalThis.CONDICIONS}
 // «Ritme de 200» o una nota no són una prescripció de temps.
 as.deepEqual(['ritme 1:20','ritme 1:20,5','ritme 32,5','ritme de 200','ritme 200','a ritme','ritme 1:20:30'].map(S.ritDe),[80,80.5,32.5,0,0,0,0]);as.deepEqual([80,80.5,32.5,59.96].map(S.ritT),['1:20,0','1:20,5','32,5','1:00,0'])}
// Proposta conjunta, d'aleví a absolut: mateixa estructura, estil i consigna; metres i ritmes de cada categoria.
{const NM=[0,0,3200,4200,4800,5200];let fetes=0;for(const[z,st]of['AEL','AEM','AEI','VO2','RP','VEL','TEC','REC','MIX'].flatMap(z=>['Lliure','Braça','Papallona'].map(s=>[z,s]))){const L=[2,3,4,5].map(nv=>({id:'c'+nv,gr:motor(G[nv]||G0(nv),nv),c:{cat:'c'+nv,z,nv,st,ref:200,fam:'m',ph:1,m:z==='REC'?NM[nv]/2:NM[nv],min:105,mat:new Set(['pull','planxa'])}}));
  const J=S.conjunta(L,{z,quantes:3});as(J.length,z+': cap proposta conjunta');for(const j of J){fetes++;as.equal(j.per.length,4);as(j.per.every(p=>p.s.e===j.per[0].s.e),z);as(j.per.every(p=>p.s.b.length>=3&&JSON.stringify(p.s.b.find(b=>b.p).i.map(i=>[i.st]).slice(0,1))===JSON.stringify(j.per[0].s.b.find(b=>b.p).i.map(i=>[i.st]).slice(0,1))));as(j.per[0].m<=j.per[3].m,`${z} ${j.e}: aleví ${j.per[0].m} m i absolut ${j.per[3].m} m`);
   as(j.per[0].s.b.flatMap(b=>b.i).every(i=>i.z!=='VO2'),'VO₂ a aleví');for(const p of j.per)as(p.v.every(q=>q.ok||!['Durada','Sortides','Referència','Seguretat'].includes(q.n)),z)}
  as.notEqual(S.conjunta(L,{z,quantes:1,llavor:1})[0].e,z==='REC'||J.length<2?'':J[0].e,z+': «una altra» torna la mateixa')}
 as.deepEqual(S.conjunta([{id:'b',c:{nv:1}}],{z:'AEL'}),[]);as.deepEqual(S.conjunta([],{z:'AEL'}),[]);console.log(fetes+' propostes conjuntes')}
console.log('OK',n,'sessions');
