// Motor de ritmes: què s'ha de nedar, d'on surt el número i si té sentit. Càlculs purs, provats a scripts/test-ritmes.cjs.
//
// Paraules que no es poden barrejar:
//  · temps de repetició: el que es triga a nedar-la.          · recuperació: el que es descansa.
//  · sortida (cd/): temps de repetició + recuperació.         · marca (MMP): temps de cursa, amb sortida des del podi.
//  · ritme de prova: el temps que tocaria a cada tram d'una cursa. Amb sortida només val per al primer tram; des de paret és més lent.
(function(root){
 const C=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,VC=C.v('zones.critica'),CU=C.v('zones.curtes');
 const sum=l=>l.reduce((a,b)=>a+b,0),up5=s=>Math.ceil((s-1e-6)/5)*5,bo=t=>Number.isFinite(t)&&t>0;
 // Quant més ràpid és el primer 50 (amb sortida) que els altres. Surt de l'exemple publicat de 200 crol en 2:00 amb 30,6 de mitjana
 // als tres últims 50 (Papadimitriou, 2024): 28,2 contra 30,6. Per a altres proves i estils és una estimació: els parcials del nedador sempre manen.
 const PRIMER=1-28.2/30.6;
 // Parcials acumulats → temps de cada tram. null si no quadren amb la marca (mai s'arreglen).
 function trams(m){const sp=m?.sp;if(!Array.isArray(sp)||sp.length<2||m.d%sp.length)return null;const pas=m.d/sp.length;if(![25,50,100].includes(pas))return null;
  const l=sp.map((x,i)=>x-(i?sp[i-1]:0));if(l.some(x=>!bo(x))||Math.abs(sp.at(-1)-m.t)>.02||Math.max(...l)>Math.min(...l)*1.8)return null;return{pas,l}}
 // Ritme de prova per a repeticions de d metres dins d'una prova {t,d,sp}. on: 'paret' (per defecte) o 'podi'.
 // Torna {t,font:'parcials'|'estimat'|'marca',mitjana} o null. mitjana: marca repartida a parts iguals, només per comparar.
 function prova(m,d,on='paret'){if(!m||!bo(m.t)||!bo(d)||d>m.d)return null;const mitjana=m.t*d/m.d;if(d===m.d&&on==='podi')return{t:m.t,font:'marca',mitjana};
  const q=trams(m),resta=m.d-50;
  if(on==='podi'){if(q&&d%q.pas===0)return{t:sum(q.l.slice(0,d/q.pas)),font:'parcials',mitjana};if(d<50)return{t:mitjana*(1-(m.d>50?PRIMER:0)),font:'estimat',mitjana};
   const p=pas50(m,q);return p?{t:p.t*(d/50-PRIMER),font:'estimat',mitjana}:{t:mitjana,font:'estimat',mitjana}}
  // Una prova de 50 no té cap tram sense sortida: el ritme de paret no es pot deduir de la marca.
  if(resta<=0)return{t:mitjana,font:'marca',mitjana,senseParet:true};
  const p=pas50(m,q);return{t:p.t*d/50,font:p.font,mitjana}}
 // Un 50 mitjà sense el primer (el de la sortida).
 function pas50(m,q=trams(m)){if(m.d<=50)return null;if(q&&q.pas<=50){const k=50/q.pas,l=q.l.slice(k);return{t:sum(l)/l.length*k,font:'parcials'}}return{t:m.t/(m.d/50-PRIMER),font:'estimat'}}
 // Com es reparteix una cursa objectiu: cada tram de 50, amb el primer des del podi.
 function repartiment(m){if(!m||!bo(m.t)||m.d<100)return null;const p=pas50({t:m.t,d:m.d});return Array.from({length:m.d/50},(_,i)=>i?p.t:p.t*(1-PRIMER))}
 // Sortida i recuperació: una sola sortida per a tothom, amb la recuperació real de cadascú.
 const sortida=(t,rest)=>{const cd=up5(t+rest);return{cd,rec:cd-t}};
 // Velocitat crítica amb dues marques de 200 m o més: el pendent de distància i temps. Dona un punt de comparació, no una prescripció.
 function critica(l){const a=(l||[]).filter(x=>bo(x.t)&&x.d>=200&&x.d<=1500).sort((x,y)=>x.d-y.d);if(a.length<2)return null;const x=a[0],y=a.find(q=>q.d>=x.d*2)||null;if(!y)return null;
  const v=(y.d-x.d)/(y.t-x.t);if(!bo(v)||v>=x.d/x.t||v<y.d/y.t*.85)return null;return{v,per100:100/v,de:[x.d,y.d]}}
 // Marca que mana per a una repetició de d metres en una zona. En aeròbic, les curtes es neden al ritme del 200: la marca de 50 o de 100 porta massa velocitat.
 const marcaDe=(z,d)=>CU.zones.includes(z)&&d<CU.d?CU.d:Math.max(50,d);
 // Temps de la repetició amb una marca de T segons a D metres i el percentatge f de la zona.
 const zona=(T,D,d,f)=>bo(T)&&bo(D)&&bo(d)&&bo(f)?T*d/D/f:NaN;
 // Compara el ritme que surt amb la velocitat crítica i avisa si no quadra amb la zona.
 function contrast(z,d,t,vc){if(!vc||!bo(t)||!bo(d))return null;const r=d/t/vc.v,txt=Math.round(Math.abs(r-1)*100)+' %';
  if(z==='AEI'&&r>VC.alt)return{r,n:`Surt un ${txt} més ràpid que la velocitat crítica: en repeticions de ${d} comprova que el pugui repetir estable. És una estimació`};
  if(['AEL','AEM'].includes(z)&&r>1)return{r,n:`Surt més ràpid que la velocitat crítica: pot no ser ${z==='AEL'?'lleuger':'mitjà'}`};
  if(z==='AEI'&&r<VC.baix)return{r,n:`Surt un ${txt} més lent que la velocitat crítica: pot quedar-se curt per ser intens`};
  if(z==='VO2'&&r<1)return{r,n:'Surt per sota de la velocitat crítica: comprova que sigui prou exigent. És una estimació'};return{r,n:''}}
 // Des d'on se surt: «podi» o «sortida de cursa» a la nota o a la descripció.
 const desDe=txt=>/podi|poyet|sortida (de|des del) (cursa|podi)/i.test(txt||'')?'podi':'paret';
 const api={PRIMER,trams,prova,pas50,repartiment,sortida,critica,marcaDe,zona,contrast,desDe,up5};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RITMES=api;
})(typeof self!=='undefined'?self:this);
