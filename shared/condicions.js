// En quines condicions es neda cada sèrie: material, sortida i execució, i quin descans hi ha. Càlculs purs, provats a scripts/test-condicions.cjs.
//  · Un camp que no hi és vol dir «no registrat». «Sense material» és una altra cosa: mat = [] i ho ha dit l'entrenador.
//  · Previst (set.cnd) i real (sessió.cnd[sèrie]) es desen a part. El real mai no esborra el previst.
//  · El que només es llegeix del text es diu que surt del text. No es dona per confirmat.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports;
 const MAT={aletes:'Aletes',pales:'Manoples',pull:'Pull buoy',planxa:'Taula',tub:'Tub frontal'},SOR={paret:'De paret',podi:'Del pòdium',llancada:'Llançada'},EXE={constant:'Ritme constant',progressiu:'Progressiu',fraccionat:'Fraccionat',maxim:'Màxim',altres:'Altres'};
 const CAMPS=['mat','sor','exe'],NOMS={mat:'Material',sor:'Sortida',exe:'Execució'},ORD=Object.keys(MAT),pla=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const te=(c,k)=>k==='mat'?Array.isArray(c?.mat):!!c?.[k];
 // Només hi queden valors coneguts. Un valor que no s'entén es deixa sense registrar.
 function neta(c){const o={};if(Array.isArray(c?.mat)){const m=ORD.filter(k=>c.mat.includes(k));if(m.length||!c.mat.length)o.mat=m}if(SOR[c?.sor])o.sor=c.sor;if(EXE[c?.exe])o.exe=c.exe;return o}
 const buida=c=>!CAMPS.some(k=>te(c,k)),completa=c=>CAMPS.every(k=>te(c,k)),igual=(a,b,k)=>te(a,k)===te(b,k)&&String(a?.[k]??'')===String(b?.[k]??'');
 const nom=(k,v)=>k==='mat'?v.length?v.map(m=>MAT[m]).join(' + '):'Sense material':(k==='sor'?SOR:EXE)[v];
 const falta=k=>({mat:'Material no registrat',sor:'Sortida no registrada',exe:'Execució no registrada'})[k];

 // ——— Al text de la biblioteca: 8x100 AEM crol {material: aletes + tub; sortida: podi; execució: progressiu} | nota ———
 const PM=[[/^(cap|sense( material)?)$/,''],[/^alet/,'aletes'],[/^(manopl|pales|paletes)/,'pales'],[/^pull/,'pull'],[/^(taula|planxa)/,'planxa'],[/^tub/,'tub']],PS=[[/^(de |des de )?paret$/,'paret'],[/^(del |des del )?(podi|podium|poyet)$/,'podi'],[/^llancad/,'llancada']],PE=[[/^(ritme )?constant$/,'constant'],[/^progressi/,'progressiu'],[/^fraccionat/,'fraccionat'],[/^maxim/,'maxim'],[/^altres?$/,'altres']];
 const un=(P,v)=>P.find(([r])=>r.test(v))?.[1];
 function llegeix(linia){let cnd=null;const text=String(linia).replace(/\{([^{}]*)\}/,(tot,d)=>{const o={};let bo=0;for(const q of d.split(';')){const m=q.match(/^\s*([^:]+):\s*(.+?)\s*$/);if(!m)continue;const k=pla(m[1]);
   if(k==='material'){bo=1;const l=pla(m[2]).split(/\s*[+,]\s*/).map(v=>un(PM,v));if(l.length&&l.every(v=>v!==undefined)&&!(l.includes('')&&l.length>1))o.mat=l.filter(Boolean)}else if(k==='sortida'){bo=1;const v=un(PS,pla(m[2]));if(v)o.sor=v}else if(k==='execucio'){bo=1;const v=un(PE,pla(m[2]));if(v)o.exe=v}}
  if(!bo)return tot;cnd=neta(o);return' '});return{text:cnd?text.replace(/\s+/g,' ').trim():String(linia),cnd:cnd&&!buida(cnd)?cnd:null}}
 const TS={paret:'paret',podi:'podi',llancada:'llançada'},TE={constant:'constant',progressiu:'progressiu',fraccionat:'fraccionat',maxim:'màxim',altres:'altres'};
 function escriu(c){c=neta(c);const l=[te(c,'mat')&&'material: '+(c.mat.length?c.mat.map(m=>MAT[m].toLowerCase()).join(' + '):'cap'),c.sor&&'sortida: '+TS[c.sor],c.exe&&'execució: '+TE[c.exe]].filter(Boolean);return l.length?`{${l.join('; ')}}`:''}

 // Què diu el text lliure d'una sèrie. Només el que hi surt escrit: que no digui res no vol dir res. «Sense aletes» no és «amb aletes».
 function delText({txt='',mat='',k=''}={}){const t=pla(txt).replace(/sense [^,.;|]*/g,' '),m=new Set(mat&&MAT[mat]?[mat]:[]),o={};if(k==='pull')m.add('pull');
  for(const[r,v]of[[/\balet/,'aletes'],[/manopl|\bpales\b|paletes|\bmnps\b/,'pales'],[/\bpull\b/,'pull'],[/\bplanxa\b|\btaula\b/,'planxa'],[/\btub\b/,'tub']])if(r.test(t))m.add(v);if(m.size)o.mat=ORD.filter(x=>m.has(x));
  if(/\bpodi|poyet|sortida (de|des del) cursa/.test(t))o.sor='podi';else if(/sortida llancada/.test(t))o.sor='llancada';else if(/(des )?de paret/.test(t))o.sor='paret';
  if(/progressi/.test(t))o.exe='progressiu';else if(/fraccionat|trencat/.test(t))o.exe='fraccionat';return o}

 // Per a cada camp: {v, de}. de: 'real' (confirmat o canviat a la piscina), 'previst' (posat a la planificació), 'text' (només llegit) o '' (no registrat).
 function estat(set,real,sw){const T=delText({txt:(set.t??set.desc??'')+' | '+(set.nota??set.note??''),mat:set.mat,k:set.k??set.kind}),P=real?.per?.[sw],o={};
  for(const k of CAMPS)o[k]=te(P,k)?{v:P[k],de:'real'}:te(real?.v,k)?{v:real.v[k],de:'real'}:te(set.cnd,k)?{v:set.cnd[k],de:'previst'}:te(T,k)?{v:T[k],de:'text'}:{v:null,de:''};return o}
 // Només els camps que algú ha registrat: els de la piscina i, si no, els de la planificació.
 const registrat=(set,real,sw)=>{const e=estat(set,real,sw),o={};for(const k of CAMPS)if(e[k].de==='real'||e[k].de==='previst')o[k]=e[k].v;return o};
 const confirmada=(set,real,sw)=>{const e=estat(set,real,sw);return CAMPS.every(k=>e[k].de==='real')};
 // Dir «com estava previst» desa una còpia del previst, sense tapar el que ja s'havia canviat. El que no estava previst continua sense registrar.
 const confirma=(set,at,real)=>{const v=neta({...(set.cnd||{}),...(real?.v||{})});return buida(v)?null:{...(real||{}),v,at}};
 const perConfirmar=(set,real)=>CAMPS.some(k=>te(set.cnd,k)&&!te(real?.v,k));
 // Canvi a la piscina, per a tothom o per a un nedador. v undefined treu el camp.
 function canvia(real,k,v,at,sw){const r={...(real||{}),v:{...(real?.v||{})},at},posa=o=>{const x={...o};if(v===undefined)delete x[k];else x[k]=v;return neta(x)};
  if(sw){r.per={...(r.per||{}),[sw]:posa(r.per?.[sw]||{})};if(buida(r.per[sw]))delete r.per[sw];if(!Object.keys(r.per).length)delete r.per}else r.v=posa(r.v);return buida(r.v)&&!r.per?null:r}
 // En què ha estat diferent del previst. Si no hi havia previst, no hi ha diferència: hi ha una dada nova.
 const diferencies=(set,real,sw)=>{const r={...(real?.v||{}),...(real?.per?.[sw]||{})};return CAMPS.filter(k=>te(set.cnd,k)&&te(r,k)&&!igual(set.cnd,r,k)).map(k=>({k,previst:set.cnd[k],real:r[k]}))};

 // ——— Recuperació. Són tres dades i cap no en substitueix una altra; la que no consta és null. ———
 //  prog: el que diu l'entrenament. calc: sortida menys temps nedat, no està mesurat. actiu: nedant suau dins de la repetició.
 const bo=x=>Number.isFinite(x)&&x>0,mitjana=l=>l.reduce((a,b)=>a+b,0)/l.length;
 function recuperacio(set,{so,ts=[],actius=[],metresActius=0}={}){const v=ts.filter(bo),a=actius.filter(bo);
  return{prog:bo(set.sendOff)?{tipus:'sortida',s:set.sendOff}:bo(set.rest)?{tipus:'descans',s:set.rest}:null,calc:bo(so)&&v.length&&set.reps>1?{s:so-mitjana(v),so,n:v.length}:null,actiu:metresActius>0?{m:metresActius,s:a.length?mitjana(a):null,n:a.length}:null}}
 const api={MAT,SOR,EXE,CAMPS,NOMS,te,neta,buida,completa,igual,nom,falta,llegeix,escriu,delText,estat,registrat,confirmada,confirma,perConfirmar,canvia,diferencies,recuperacio};if(mod)module.exports=api;else root.CONDICIONS=api;
})(typeof self!=='undefined'?self:this);
