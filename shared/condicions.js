// En quines condicions es neda cada sèrie: material, sortida, distribució del ritme i consigna, i quin descans hi ha. Càlculs purs, provats a scripts/test-condicions.cjs.
//  · Un camp que no hi és vol dir «no registrat». «Sense material» és una altra cosa: mat = [] i ho ha dit l'entrenador.
//  · Previst (set.cnd) i real (sessió.cnd[sèrie]) es desen a part. El real mai no esborra el previst.
//  · El que només es llegeix del text es diu que surt del text. No es dona per confirmat.
//  · El que l'app ja sap no es pregunta: l'estructura surt de les repeticions, i la consigna prevista, de la zona.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports;
 const MAT={aletes:'Aletes',pales:'Manoples',pull:'Pull buoy',planxa:'Taula',tub:'Tub frontal'},SOR={paret:'De paret',podi:'Del pòdium',llancada:'Llançada'},RIT={constant:'Ritme constant',progressiu:'Progressiu',regressiu:'Regressiu',variable:'Variable'},CON={prescrit:'Ritme prescrit',maxim:'Esforç màxim',lliure:'Lliure'};
 // On comença a comptar el crono en una sortida llançada.
 const INI={paret:'Crono des de la paret',m5:'Crono des dels 5 m',m10:'Crono des dels 10 m',m15:'Crono des dels 15 m'};
 // Què s'ha nedat de debò, només si no és el que deia la sèrie.
 const EST={Lliure:'Crol',Esquena:'Esquena',Braça:'Braça',Papallona:'Papallona',Estils:'Estils'},NAT={nedar:'Nat complet',peus:'Peus',pull:'Braços','tècnica':'Exercici tècnic',suau:'Suau'};
 // CAMPS: els quatre que es confirmen. EXTRES: només quan toca.
 const CAMPS=['mat','sor','rit','con'],EXTRES=['ini','par'],NEDAT=['st','d','k'],D={sor:SOR,rit:RIT,con:CON,ini:INI,st:EST,k:NAT},NOMS={mat:'Material',sor:'Sortida',rit:'Distribució del ritme',con:'Consigna',ini:'Inici del crono',par:'Estructura',st:'Estil',d:'Distància',k:'Manera de nedar'},ORD=Object.keys(MAT),pla=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const te=(c,k)=>k==='mat'?Array.isArray(c?.mat):k==='par'?c?.par===0||c?.par===1:!!c?.[k];
 // Només hi queden valors coneguts. Un valor que no s'entén es deixa sense registrar.
 function neta(c){const o={};if(Array.isArray(c?.mat)){const m=ORD.filter(k=>c.mat.includes(k));if(m.length||!c.mat.length)o.mat=m}for(const k of['sor','rit','con','ini','st','k'])if(typeof c?.[k]==='string'&&Object.hasOwn(D[k],c[k]))o[k]=c[k];if(o.ini&&o.sor&&o.sor!=='llancada')delete o.ini;if(te(c,'par'))o.par=c.par;if(Number.isFinite(c?.d)&&c.d>0)o.d=c.d;return o}
 const TOTS=[...CAMPS,...EXTRES,...NEDAT],buida=c=>!TOTS.some(k=>te(c,k)),igual=(a,b,k)=>te(a,k)===te(b,k)&&String(a?.[k]??'')===String(b?.[k]??'');
 const nom=(k,v)=>k==='mat'?v.length?v.map(m=>MAT[m]).join(' + '):'Sense material':k==='par'?v?'Amb parades a dins':'Sense parades a dins':k==='d'?v+' m':D[k][v];
 const llista=c=>TOTS.filter(k=>te(c,k)).map(k=>nom(k,c[k]));

 // ——— Al text de la biblioteca: 8x100 AEM crol {material: aletes + tub; sortida: podi; ritme: progressiu} | nota ———
 const PM=[[/^(cap|sense( material)?)$/,''],[/^alet/,'aletes'],[/^(manopl|pales|paletes)/,'pales'],[/^pull/,'pull'],[/^(taula|planxa)/,'planxa'],[/^tub/,'tub']],PS=[[/^(de |des de )?paret$/,'paret'],[/^(del |des del )?(podi|podium|poyet)$/,'podi'],[/^llancad/,'llancada']],PR=[[/^(ritme )?constant$/,'constant'],[/^progressi/,'progressiu'],[/^regressi/,'regressiu'],[/^variable/,'variable']],PC=[[/^(ritme )?prescrit$/,'prescrit'],[/^(esforc )?maxim$/,'maxim'],[/^lliure$/,'lliure']],PI=[[/^paret$/,'paret'],[/^5 ?m$/,'m5'],[/^10 ?m$/,'m10'],[/^15 ?m$/,'m15']];
 const un=(P,v)=>P.find(([r])=>r.test(v))?.[1],CL={sortida:['sor',PS],ritme:['rit',PR],consigna:['con',PC],crono:['ini',PI],parades:['par',[[/^si$/,1],[/^no$/,0]]]};
 function llegeix(linia){let cnd=null;const text=String(linia).replace(/\{([^{}]*)\}/,(tot,d)=>{const o={};let bo=0;for(const q of d.split(';')){const m=q.match(/^\s*([^:]+):\s*(.+?)\s*$/);if(!m)continue;const k=pla(m[1]);
   if(k==='material'){bo=1;const l=pla(m[2]).split(/\s*[+,]\s*/).map(v=>un(PM,v));if(l.length&&l.every(v=>v!==undefined)&&!(l.includes('')&&l.length>1))o.mat=l.filter(Boolean)}else if(Object.hasOwn(CL,k)){bo=1;const v=un(CL[k][1],pla(m[2]));if(v!==undefined)o[CL[k][0]]=v}}
  if(!bo)return tot;cnd=neta(o);return' '});return{text:cnd?text.replace(/\s+/g,' ').trim():String(linia),cnd:cnd&&!buida(cnd)?cnd:null}}
 const TX={sor:{paret:'paret',podi:'podi',llancada:'llançada'},con:{prescrit:'prescrit',maxim:'màxim',lliure:'lliure'},ini:{paret:'paret',m5:'5 m',m10:'10 m',m15:'15 m'}};
 function escriu(c){c=neta(c);const l=[te(c,'mat')&&'material: '+(c.mat.length?c.mat.map(m=>MAT[m].toLowerCase()).join(' + '):'cap'),c.sor&&'sortida: '+TX.sor[c.sor],c.ini&&'crono: '+TX.ini[c.ini],c.rit&&'ritme: '+c.rit,c.con&&'consigna: '+TX.con[c.con],te(c,'par')&&'parades: '+(c.par?'sí':'no')].filter(Boolean);return l.length?`{${l.join('; ')}}`:''}

 // Què diu el text lliure d'una sèrie. Només el que hi surt escrit: que no digui res no vol dir res. «Sense aletes» no és «amb aletes».
 function delText({txt='',mat='',k=''}={}){const t=pla(txt).replace(/sense [^,.;|]*/g,' '),m=new Set(mat&&MAT[mat]?[mat]:[]),o={};if(k==='pull')m.add('pull');
  for(const[r,v]of[[/\balet/,'aletes'],[/manopl|\bpales\b|paletes|\bmnps\b/,'pales'],[/\bpull\b/,'pull'],[/\bplanxa\b|\btaula\b/,'planxa'],[/\btub\b/,'tub']])if(r.test(t))m.add(v);if(m.size)o.mat=ORD.filter(x=>m.has(x));
  if(/\bpodi|poyet|sortida (de|des del) cursa/.test(t))o.sor='podi';else if(/sortida llancada/.test(t))o.sor='llancada';else if(/(des )?de paret/.test(t))o.sor='paret';
  if(/progressi/.test(t))o.rit='progressiu';else if(/regressi/.test(t))o.rit='regressiu';if(/fraccionat|trencat/.test(t))o.par=1;return o}

 const zona=s=>s.zone??s.z,nat=s=>s.kind??s.k??'nedar',est=s=>s.stroke??s.st,dist=s=>s.dist??s.d,reps=s=>s.reps??s.r??1;
 // La zona ja diu la consigna: a velocitat, al màxim; a les altres zones amb ritme, el ritme prescrit. Sense zona, o si no és nedar complet, no se sap.
 const consigna=s=>nat(s)&&nat(s)!=='nedar'?'':zona(s)==='VEL'?'maxim':['AEL','AEM','AEI','VO2','RP'].includes(zona(s))?'prescrit':'';
 // Contínua: una sola repetició seguida. Fraccionada: més d'una repetició, o parades a dins.
 const estructura=(s,c)=>reps(s)>1||c?.par?'fraccionada':'continua';
 // Per a cada camp: {v, de}. de: 'real' (confirmat o canviat a la piscina), 'previst' (posat a la planificació), 'text' (només llegit), 'zona' (la consigna que ja diu la zona) o '' (no registrat).
 function estat(set,real,sw){const T=delText({txt:(set.t??set.desc??'')+' | '+(set.nota??set.note??''),mat:set.mat,k:set.k??set.kind}),P=real?.per?.[sw],Z=consigna(set),o={};
  for(const k of[...CAMPS,...EXTRES])o[k]=te(P,k)?{v:P[k],de:'real'}:te(real?.v,k)?{v:real.v[k],de:'real'}:te(set.cnd,k)?{v:set.cnd[k],de:'previst'}:te(T,k)?{v:T[k],de:'text'}:k==='con'&&Z?{v:Z,de:'zona'}:{v:null,de:''};if(o.sor.v!=='llancada')o.ini={v:null,de:''};return o}
 // Només els camps que algú ha registrat: els de la piscina i, si no, els de la planificació.
 const registrat=(set,real,sw)=>{const e=estat(set,real,sw),o={};for(const k of Object.keys(e))if(e[k].de==='real'||e[k].de==='previst')o[k]=e[k].v;return o};
 // Què falta confirmar. En un esforç màxim la distribució no es demana; en una llançada cal saber on comença el crono.
 const falten=(set,real,sw)=>{const e=estat(set,real,sw);return[...CAMPS.filter(k=>e[k].de!=='real'&&!(k==='rit'&&e.con.de==='real'&&e.con.v==='maxim')),...(e.sor.v==='llancada'&&e.ini.de!=='real'?['ini']:[])]};
 const confirmada=(set,real,sw)=>!falten(set,real,sw).length;
 // Què s'ha nedat: el que deia la sèrie, si ningú ha dit que era una altra cosa.
 function nedat(set,real,sw){const r={...(real?.v||{}),...(real?.per?.[sw]||{})},o={st:r.st||est(set),d:r.d||dist(set),k:r.k||nat(set)};return{...o,canvi:o.st!==est(set)||o.d!==dist(set)||o.k!==nat(set)}}
 // Dir «com estava previst» desa una còpia del previst i de la consigna que ja deia la zona, sense tapar el que ja s'havia canviat. El que no estava previst continua sense registrar.
 const posaTot=(real,c,at,sw)=>sw?{...(real||{}),per:{...(real?.per||{}),[sw]:neta({...c,...(real?.v||{}),...(real?.per?.[sw]||{})})},at}:{...(real||{}),v:neta({...c,...(real?.v||{})}),at};
 const ambCon=(set,c)=>{const z=consigna(set);return{...(z?{con:z}:{}),...c}};
 const confirma=(set,at,real,sw)=>buida(set.cnd)&&buida(real?.v)?null:posaTot(real,ambCon(set,set.cnd||{}),at,sw);
 // El més habitual, perquè l'entrenador ho pugui dir amb un toc. No es posa mai sol.
 const habitual=set=>({mat:[],sor:'paret',...(zona(set)==='VEL'?{}:{rit:'constant'})});
 const confirmaHabitual=(set,at,real,sw)=>posaTot(real,ambCon(set,habitual(set)),at,sw);
 const perConfirmar=(set,real)=>[...CAMPS,...EXTRES].some(k=>te(set.cnd,k)&&!te(real?.v,k)&&!(k==='ini'&&te(real?.v,'sor')&&real.v.sor!=='llancada'));
 // Canvi a la piscina, per a tothom o per a un nedador. v undefined treu el camp.
 function canvia(real,k,v,at,sw){const r={...(real||{}),v:{...(real?.v||{})},at},posa=o=>{const x={...o};if(v===undefined)delete x[k];else x[k]=v;if(k==='sor'&&v!=='llancada')delete x.ini;return neta(x)};
  if(sw){r.per={...(r.per||{}),[sw]:posa(r.per?.[sw]||{})};if(buida(r.per[sw]))delete r.per[sw];if(!Object.keys(r.per).length)delete r.per}else r.v=posa(r.v);return buida(r.v)&&!r.per?null:r}
 // Confirmar una sessió ja tancada queda escrit: quan, qui i, si és només per a un nedador, per a quin. `obert` identifica el mateix full, perquè diversos tocs seguits siguin una sola confirmació.
 function despres(real,{at,per,sw,obert}){if(!real)return real;const l=real.post||[],i=l.findIndex(x=>x.o===obert&&(x.sw||'')===(sw||'')),x={at,o:obert,...(per?{per}:{}),...(sw?{sw}:{})};return{...real,post:i<0?[...l,x]:l.map((y,j)=>j===i?x:y)}}
 // En què ha estat diferent del previst. Si no hi havia previst, no hi ha diferència: hi ha una dada nova.
 const diferencies=(set,real,sw)=>{const r={...(real?.v||{}),...(real?.per?.[sw]||{})},P=ambCon(set,{...(set.cnd||{}),st:est(set),d:dist(set),k:nat(set)}),l=TOTS.filter(k=>te(P,k)&&te(r,k)&&!igual(P,r,k)).map(k=>({k,previst:P[k],real:r[k]}));return l};

 // ——— Recuperació. Són tres dades i cap no en substitueix una altra; la que no consta és null. ———
 //  prog: el que diu l'entrenament. calc: sortida menys temps nedat, no està mesurat. actiu: nedant suau dins de la repetició. L'app no mesura cap descans.
 const bo=x=>Number.isFinite(x)&&x>0,mitjana=l=>l.reduce((a,b)=>a+b,0)/l.length;
 function recuperacio(set,{so,ts=[],actius=[],metresActius=0}={}){const v=ts.filter(bo),a=actius.filter(bo);
  return{prog:bo(set.sendOff)?{tipus:'sortida',s:set.sendOff}:bo(set.rest)?{tipus:'descans',s:set.rest}:null,calc:bo(so)&&v.length&&set.reps>1?{s:so-mitjana(v),so,n:v.length}:null,actiu:metresActius>0?{m:metresActius,s:a.length?mitjana(a):null,n:a.length}:null}}
 const api={MAT,SOR,RIT,CON,INI,EST,NAT,CAMPS,EXTRES,NOMS,te,neta,buida,igual,nom,llista,llegeix,escriu,delText,consigna,estructura,estat,registrat,falten,confirmada,nedat,confirma,habitual,confirmaHabitual,perConfirmar,canvia,despres,diferencies,recuperacio};if(mod)module.exports=api;else root.CONDICIONS=api;
})(typeof self!=='undefined'?self:this);
