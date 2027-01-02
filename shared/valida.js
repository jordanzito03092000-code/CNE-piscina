// Revisió automàtica d'un entrenament escrit. Dues coses que no es barregen: «errors» (un càlcul que no quadra, objectiu)
// i «avisos» (criteri esportiu, ho decideix l'entrenador). «notes» són recordatoris de piscina i material. Mai aprova res. Provat a scripts/test-valida.cjs.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,ZF=CR.v('zones.factors');
 const R=typeof module!=='undefined'&&module.exports?require('./ritmes.js'):root.RITMES,X=typeof module!=='undefined'&&module.exports?require('./sessions.js'):root.SESSIONS,V=typeof module!=='undefined'&&module.exports?require('./velocitat.js'):root.VELOCITAT,CAT=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut'],nom=z=>X.ZN[z]||z,de=z=>(/^[aeiou]/i.test(nom(z))?'d’':'de ')+nom(z),m=v=>v.toLocaleString('ca')+' m';
 const PROVA={Lliure:[50,100,200,400,800,1500],Esquena:[50,100,200],Braça:[50,100,200],Papallona:[50,100,200],Estils:[100,200,400]};
 // Marques de mostra per edat (100 crol, segons): només per calcular durades i si una sortida és possible. No són de cap nedador.
 const MOSTRA=[130,110,88,72,64,60];
 // Minuts reals d'aigua del club: Competició 105, Tecnificació 75.
 const MIN=CR.v('sessio.minuts');
 // l: {name,type,cats,text}. blocs: sortida de parseTraining(l.text).
 function revisa(l,blocs,o={}){const errors=[],avisos=[],notes=[],e=(k,t)=>errors.push({k,t}),a=(k,t)=>avisos.push({k,t});const s=X.deText(blocs,l),its=s.b.flatMap(b=>b.i.map(i=>({...i,b}))),tot=X.metres(s);
  // ——— Text ———
  for(const b of blocs)for(const i of b.items)if(!i.dist&&/^\d|\d\s*[x×]\s*\d/i.test(i.text))e('Nomenclatura',`No s’entén la línia «${i.text}»: no compta metres`);
  if(!its.length){e('Volum','No hi ha cap sèrie amb metres');return{errors,avisos,notes,dades:{m:0,blocs:[],zones:{}}}}
  const c0=(l.cats?.length?l.cats:CAT.slice(3)).map(c=>CAT.indexOf(c)).filter(n=>n>=0),cats=c0.length?c0:[5],f=X.classifica(s),pr=its.filter(i=>i.b.p&&i.k!=='suau');
  for(const x of String(l.name).matchAll(/(\d+)\s*[×x]\s*(\d+)/g))if(!its.some(i=>i.r===+x[1]&&i.d===+x[2])&&its.filter(i=>i.d===+x[2]&&i.b.p).reduce((n,i)=>n+i.r,0)!==+x[1])e('Volum',`El títol diu ${x[1]}×${x[2]} i aquesta sèrie no hi és`);
  const dit=String(l.name+' '+l.text).match(/total:?\s*([\d.]{3,6})\s*m\b/i);if(dit&&+dit[1].replace(/\./g,'')!==tot)e('Volum',`Diu un total de ${dit[1]} m i en suma ${m(tot)}`);
  for(const i of its){const n=(i.nota||'').match(/en (\d+) blocs de (\d+)/i),q=`${i.r}×${i.d}`;if(n&&+n[1]*+n[2]!==i.r)e('Volum',`${q}: ${n[1]} blocs de ${n[2]} no fan ${i.r}`);
   if(i.d%25)e('Piscina',`${q}: no acaba en una paret de 25 m`);
   const p=(i.nota+' '+i.t).match(/\b(\d+)\s*\+\s*(\d+)(?:\s*\+\s*(\d+))?\b/);if(p&&i.d===+p[1]+ +p[2]+(+p[3]||0)&&(+p[1]%5))a('Piscina',`${q}: el repartiment ${p[0]} és difícil de marcar a l’aigua`);
   if(i.z==='RP'){if(!i.ref)a('Ritme',`${q} a ritme de prova: falta dir de quina prova (R100, R200…). Sense això es pren la marca de ${i.d}`);
    else if(i.d>i.ref||i.ref>50&&i.d===i.ref)e('Ritme',`${q} a ritme de ${i.ref}: la repetició ha de ser més curta que la prova`);else if(!PROVA[i.st]?.includes(i.ref))e('Ritme',`No hi ha cap prova de ${i.ref} ${X.NOM[i.st]}`)}
   else if(i.ref)a('Nomenclatura',`${q}: porta R${i.ref} però no és ritme de prova`);
   if(/podi/i.test(i.nota+i.t)&&/segona meitat|segon 50|últims? 50|de paret/i.test(i.nota+i.t)&&!/no el/i.test(i.nota))e('Ritme',`${q}: diu que se surt del podi i alhora que és el ritme d’un tram sense sortida`)}
  if(/\bvirats?\b/i.test(l.text))a('Nomenclatura','Diu «virat»: al club en diem viratge');
  // ——— Objectiu i contingut ———
  const zp={};for(const i of pr)if(i.z)zp[i.z]=(zp[i.z]||0)+i.r*i.d;const pm=pr.reduce((n,i)=>n+i.r*i.d,0),tz=l.type;
  if(tz&&!['MIX','REC'].includes(tz)){if(!f.zones[tz])e('Objectiu',`És un entrenament ${de(tz)} i no hi ha cap metre d’aquest tipus`);
   else{const altres=Object.entries(zp).filter(([z,v])=>z!==tz&&X.INT.concat('VEL').includes(z)&&v>(zp[tz]||0));if(altres.length)a('Objectiu',`Al bloc principal hi ha més ${nom(altres[0][0])} (${m(altres[0][1])}) que ${nom(tz)} (${m(zp[tz]||0)})`)}}
  if(tz==='REC'){const v=X.INT.concat('VEL','AEM').reduce((n,z)=>n+(f.zones[z]||0),0);if(v)a('Objectiu',`És recuperació i té ${m(v)} de treball exigent`)}
  for(const i of its)if(i.z==='VEL'&&V.tipus(i)==='revisar')a('Objectiu',`${i.r}×${i.d} al màxim passa de 50 m: digues si és velocitat pura o sota fatiga, o canvia’n la zona`);
  if(['AEI','VO2','RP','VEL'].includes(tz)&&f.zones[tz]>tot*.45)a('Intensitat',`${m(f.zones[tz])} ${de(tz)} són ${Math.round(f.zones[tz]/tot*100)} % de la sessió`);
  const esc=s.b[0],pi=its.findIndex(i=>['VO2','RP','VEL','AEI'].includes(i.z)),abans=its.slice(0,Math.max(0,pi)).reduce((n,i)=>n+i.r*i.d,0);
  if(pi>=0&&abans<(Math.min(...cats)<2?200:400))a('Estructura',`Només hi ha ${m(abans)} abans de la primera sèrie exigent`);
  if(its.at(-1).z&&!['AEL','REC','TEC'].includes(its.at(-1).z))a('Estructura','No acaba amb res suau');
  // Velocitat i ritme de prova volen el nedador fresc.
  const iv=its.findIndex(i=>i.z==='VEL'&&V.tipus(i)!=='fatiga'&&i.b.p&&i.k!=='suau'),dur0=iv>0?its.slice(0,iv).filter(i=>['AEI','VO2'].includes(i.z)).reduce((n,i)=>n+i.r*i.d,0):0;if(dur0>=400)a('Estructura',`La velocitat va després de ${m(dur0)} intensos: arribarà cansada`);
  for(const i of its){const t=(i.nota+' '+i.t),q=`${i.r}×${i.d} ${nom(i.z)}`;if(['AEL','REC'].includes(i.z)&&/\b(al màxim|a tope|màxima velocitat|esprint)\b/i.test(t))a('Contradicció',`${q} i la nota demana anar al màxim`);if(['VEL','VO2','RP'].includes(i.z)&&/sense pressa|relaxat|còmode/i.test(t)&&!/recuper|suau/i.test(t))a('Contradicció',`${q} i la nota diu que és còmode`);
   if(/sense respirar|apnea/i.test(t)&&i.d>=25)a('Seguretat',`${i.r}×${i.d}: contenir la respiració, només amb vigilància i mai fins al límit`);const su=t.match(/(\d+)(?:\s*[-a]\s*(\d+))?\s*m\s+(?:sota|subaqu)/i);if(su&&+(su[2]||su[1])>=15)a('Seguretat',`${i.r}×${i.d}: ${su[2]||su[1]} m subaquàtics repetits demanen descans complet i vigilància`)}
  // ——— Per edat: durada, sortides, descans, topalls i material ———
  const per=new Map(),posa=(k,t,c)=>{const x=k+'|'+t;(per.get(x)||per.set(x,[]).get(x)).push(c)};let dades=null;
  for(const nv of cats){const B=MOSTRA[nv],ritme=(x,i)=>{const D=i.ref||R.marcaDe(i.z,i.d),T=B*({Lliure:1,Esquena:1.1,Braça:1.28,Papallona:1.15,Estils:1.14})[i.st]*Math.pow(D/100,1.09);return{t:i.ref?T*i.d/D*1.02:R.zona(T,D,i.d,ZF[i.z]),mmp:T,dm:D}},G=X.graella(s,[{k:'x',n:'mostra'}],{nv,base:()=>B/ZF.AEL,ritme,carrers:1}),min=o.min?.[CAT[nv]]||MIN[nv],mi=Math.round(X.temps(s,G.it,nv,X.TP.carrer,X.TP.nivell[o.nivell]||1).total/60),c=CAT[nv];
   dades={m:tot,min:mi,...(dades?{min:Math.max(dades.min,mi),min0:Math.min(dades.min0??dades.min,mi)}:{})};
   if(mi>min)posa('Durada',`pot passar de ${min} minuts. Mira «Hi cap en el temps?»`,`${c} (uns ${mi})`);
   for(const[i,g]of G.it){if(i.r<2)continue;const t=g.t0,q=`${i.r}×${i.d}${i.z?' '+nom(i.z):''}`,L=X.LIM[i.z],ned=!i.k||i.k==='nedar';
    const cm=i.cdL&&Math.max(...i.cdL);if(i.cdL&&ned&&L&&cm-t<3)posa(cm<t*.9?'Sortides!':'Sortides',`${q}: la sortida cada ${X.rel(cm)} no deixa descansar`,c);
    else if(i.z==='VEL'&&(i.rest||i.cdL)){const iv=V.interval(i,t);if(!iv)continue;const r=i.rest||cm-t,[a,b]=iv,s5=v=>Math.round(v/5)*5;if(r<a-.01||r>b+5)posa('Descans',`${q}, amb ${V.esprint(i)===i.d?'tota la repetició':String(V.esprint(i)).replace('.',',')+' m'} al màxim: ${i.rest?X.rel(r):'uns '+X.rel(s5(r))} de descans a la paret és ${r<a?'curt':'llarg'}. El marge orientatiu va de ${X.rel(s5(a))} a ${X.rel(s5(b))}`,c)}
    else if(i.rest&&L&&ned){const r=i.rest/t;if(r<L[0])posa('Descans',`${q}: ${X.rel(i.rest)} de descans és curt. El marge orientatiu comença a ${X.rel(Math.ceil(t*L[0]/5)*5)}`,c);else if(r>L[1]*1.15&&i.rest>25)posa('Descans',`${q}: ${X.rel(i.rest)} de descans és llarg. El marge orientatiu acaba a ${X.rel(Math.round(t*L[1]/5)*5)}`,c)}}
   for(const z of['AEI','VO2','RP','VEL']){const v=its.filter(i=>i.z===z&&(!i.k||i.k==='nedar')).reduce((n,i)=>n+i.r*i.d,0),T=X.TOPE[z][nv];if(!v)continue;if(T===0)posa('Categoria',`${nom(z)} no toca encara a aquesta edat`,c);else if(v>T*1.15)posa('Categoria',`${m(v)} ${de(z)} superen el topall orientatiu de ${m(T)}`,c)}
   if(nv<3&&f.mat.includes('pales'))posa('Material','les pales, només a partir d’infantil',c);if(nv<4&&its.some(i=>i.st==='Papallona'&&i.d>(nv<2?25:50)&&i.k!=='peus'&&!/crol/i.test(i.t+i.nota)))posa('Categoria','papallona massa llarga per mantenir la tècnica',c)}
  for(const[x,cs]of per){const[k,t]=x.split('|');(k.endsWith('!')?e:a)(k.replace('!',''),`${[...new Set(cs)].join(', ')}: ${t}`)}
  const no50=its.filter(i=>i.d%50&&i.d%25===0);if(no50.length)notes.push('En piscina de 50 m cal adaptar '+[...new Set(no50.map(i=>i.r+'×'+i.d))].join(', '));
  const mt=f.mat.filter(k=>['pales','tub'].includes(k)),al=f.mat.includes('aletes');if(mt.length)notes.push(`Tecnificació no té ${mt.map(k=>X.MAT[k].toLowerCase()).join(' ni ')}`);if(al)notes.push('A Tecnificació només alguns tenen aletes: per torns');
  return{errors,avisos,notes,dades:{...dades,zones:f.zones,pm,pct:Math.round(pm/tot*100),blocs:s.b.map(b=>({n:b.n,m:b.i.reduce((n,i)=>n+i.r*i.d,0)}))}}}
 // Hi cap en el temps? nv: categoria. nivell: 'solt', 'mig' o 'apren'. min: minuts d'aigua. Els metres no decideixen res.
 function cap(l,blocs,{nv,nivell='mig',min}){const s=X.deText(blocs,l),B=MOSTRA[nv],ritme=(x,i)=>{const D=i.ref||R.marcaDe(i.z,i.d),T=B*({Lliure:1,Esquena:1.1,Braça:1.28,Papallona:1.15,Estils:1.14})[i.st]*Math.pow(D/100,1.09);return{t:i.ref?T*i.d/D*1.02:R.zona(T,D,i.d,ZF[i.z]),mmp:T,dm:D}},G=X.graella(s,[{k:'x',n:'mostra'}],{nv,base:()=>B/ZF.AEL,ritme,carrers:1}),T=X.temps(s,G.it,nv,X.TP.carrer,X.TP.nivell[nivell]||1);return{...T,sobra:min*60-T.total,...X.prioritza(s,T,min*60)}}
 const api={revisa,cap,CAT,MIN};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VALIDA=api;
})(typeof self!=='undefined'?self:this);
