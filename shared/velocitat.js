// Velocitat: quants metres són al màxim, si és pura o sota fatiga, quin descans hi ha i com s'avalua. Càlculs purs, provats a scripts/test-velocitat.cjs.
//  · pura: cada repetició ha de ser de qualitat. Es mira si el descans a la paret és prou llarg i si es perd velocitat.
//  · fatiga: el descans curt és part de l'exercici. Es mira quant cau la velocitat, no si cau: no hi ha cap llindar aprovat.
//  · revisar: més de 50 m al màxim. No és velocitat pura mentre l'entrenador no digui quin objectiu té.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,C=mod?require('./criteris.js'):root.CRITERIS,X=mod?require('./serie.js'):root.CNE_SERIE,VS=C.v('sessio.velocitat'),VF=C.v('velocitat.fatiga'),bo=t=>Number.isFinite(t)&&t>0;
 const MAX=/(?:^|\s)màx\s*(\d+)(?:\s*m(?![a-zà-ú]))?/i,FAT=/(?:amb|sota) fatiga/i,PURA=/(?:^|\s)(?:velocitat )?pura(?![a-zà-ú])/i;
 // i: {d,z,t,nota,max,fat}. Mana el que marca l'entrenador (max); després «màx 15 m»; després la frase («15 m al màxim i 10 suaus»); si no, tota la repetició.
 function esprint(i){if(i.max)return Math.min(i.max,i.d);const m=(i.t||'').match(MAX);if(m&&+m[1]>=5)return Math.min(+m[1],i.d);const t=`${i.t||''} | ${i.nota||''}`;if(/(^|[^\d])\d+(r|n|t|a)\s/.test(t))return i.d;
  const n=[/(\d+(?:,5)?)\s*m\s+(?:ràpids|al màxim|explosius|forts)/gi,/(\d+(?:,5)?)\s*(?:màxim|max)(?![a-zà-ú])/gi,/(?:sortida|viratge)[^|]*?\+\s*(\d+)\s*m(?![a-zà-ú])/gi,/ràpid fins a (\d+)\s*m(?![a-zà-ú])/gi].flatMap(r=>[...t.matchAll(r)].map(x=>+x[1].replace(',','.'))).filter(x=>x>=5&&x<i.d);
  return n.length?Math.max(...n):i.d}
 function tipus(i){if(i.fat!=null)return i.fat?'fatiga':'pura';const t=`${i.t||''} | ${i.nota||''}`;return FAT.test(t)?'fatiga':PURA.test(i.t||'')?'pura':esprint(i)>VS.pura?'revisar':'pura'}
 // Descans orientatiu a la paret [mínim, màxim] en segons, només per a velocitat pura. t: temps de la repetició, per a més de 50 m.
 function interval(i,t){if(tipus(i)!=='pura')return null;const m=esprint(i),q=VS.trams.find(q=>m<=q[0]);return q?[q[1],q[2]]:[t*VS.llarg[0],t*VS.llarg[1]]}
 // Les dues recuperacions no se sumen: parat a la paret (segons) i nedant suau dins de la repetició (metres; els segons, només si s'han cronometrat).
 const recuperacio=(i,paret)=>({paret:bo(paret)?paret:null,actiu:Math.round((i.d-esprint(i))*10)/10});
 // Un log de l'entrenament en directe: {t, splits:[{d,t}]}. so: sortida cada. Si hi ha tram suau i no s'ha marcat on acaba l'esprint, no s'inventa: esprint i actiu queden buits.
 function rep(l,i,so){const e=esprint(i),p=e<i.d?l.splits?.find(x=>x.d===e)?.t:l.t;return{esprint:bo(p)?p:null,actiu:e<i.d?(bo(p)?l.t-p:null):0,paret:bo(so)&&bo(l.t)?so-l.t:null}}
 // ts: temps de cada esprint, en ordre. abans: el mateix d'una altra vegada, amb les mateixes condicions (o null).
 function avalua(ts,prog,abans){const v=(ts||[]).filter(bo),o={n:v.length,prog,prou:v.length>=VF.reps};if(!o.prou)return o;
  const de=a=>{const b=Math.min(...a);return{millor:b,mitjana:X.mean(a),caiguda:X.mean(a)/b-1,final:X.drop(a)}};Object.assign(o,de(v));const w=(abans||[]).filter(bo);if(w.length>=VF.reps)o.abans=de(w);return o}
 // Què fa que dues sèries siguin el mateix exercici. Que ho siguin no vol dir que es puguin comparar: això ho diu compara().
 const clau=(i,o)=>[i.d,esprint(i),tipus(i),o.st,o.pool].join('|');
 // a i b: {cnd:{mat,sor,rit,con,ini,par}, falten:[], reps, fetes, so}. Torna els motius pels quals no són comparables; buit si ho són.
 // Dos valors desconeguts no són dues condicions iguals.
 const T={mat:'material diferent',sor:'sortida diferent',ini:'inici del crono diferent',rit:'distribució del ritme diferent',con:'consigna diferent',par:'estructura diferent'};
 // En un esforç màxim la distribució és opcional. Si no consta en un dels dos, es poden mirar de costat, però no és una equivalència confirmada.
 const reserva=(a,b)=>a.cnd?.rit==null||b.cnd?.rit==null?'distribució del ritme no registrada':'';
 function compara(a,b){const o=[],v=(x,k)=>String(x.cnd?.[k]??(k==='par'?0:''));if(a.falten.length)o.push('falta confirmar les condicions d’avui');if(b.falten.length)o.push('les d’aquell dia no estan confirmades');
  for(const k of Object.keys(T))if((a.cnd?.[k]!=null||b.cnd?.[k]!=null)&&!(k==='rit'&&reserva(a,b))&&v(a,k)!==v(b,k)&&!(a.falten.includes(k)||b.falten.includes(k)))o.push(T[k]);
  if(a.reps!==b.reps)o.push('repeticions diferents');else if(a.fetes!==b.fetes)o.push('no s’han fet les mateixes repeticions');if(!bo(a.so)||!bo(b.so))o.push('recuperació no registrada');else if(a.so!==b.so)o.push('recuperació diferent');return o}
 const api={MAX,FAT,PURA,esprint,tipus,interval,recuperacio,rep,avalua,clau,compara,reserva};if(mod)module.exports=api;else root.VELOCITAT=api;
})(typeof self!=='undefined'?self:this);
