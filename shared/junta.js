// Ajuntar els canvis de dos entrenadors sobre la mateixa fitxa, a partir de l'última versió que tots dos tenien (base).
// Regla: si només un ha tocat una cosa, val el seu canvi. Si l'han tocada tots dos, es queda la d'aquest mòbil i s'anota la de l'altre:
// mai es perd res sense dir-ho. Sense base (primer cop que es troben), val la del servidor i també s'anota.
(function(root){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 // Text canònic: claus ordenades i sense buits, perquè Postgres (jsonb) canvia l'ordre de les claus.
 function canon(x){if(Array.isArray(x))return '['+x.map(y=>canon(y===undefined?null:y)).join(',')+']';
  if(obj(x))return '{'+Object.keys(x).filter(k=>x[k]!==undefined&&x[k]!==null).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';return JSON.stringify(x??null)}
 const igual=(a,b)=>canon(a)===canon(b);
 const ambId=l=>l.every(x=>obj(x)&&x.id!=null);
 function junta(base,meva,seva,cami=[],conf=[]){
  const fi=v=>({v,conf});
  if(igual(meva,seva))return fi(meva);
  if(base!==undefined){if(igual(meva,base))return fi(seva);if(igual(seva,base))return fi(meva)}
  // Una referència de ritme és una sola cosa (temps i distància). La que ha posat un entrenador passa davant de l'automàtica de la FAN.
  if(cami[0]==='refs'&&cami.length===3){if(meva?.src==='FAN'&&seva)return fi(seva);if(seva?.src==='FAN'&&meva)return fi(meva)}
  else if(obj(meva)&&obj(seva)){const o={};for(const k of new Set([...Object.keys(seva),...Object.keys(meva)])){const r=junta(obj(base)?base[k]:base===undefined?undefined:null,meva[k],seva[k],[...cami,k],conf).v;if(r!=null)o[k]=r}return fi(o)}
  else if(Array.isArray(meva)&&Array.isArray(seva)){const b=Array.isArray(base)?base:[];
   if(ambId(meva)&&ambId(seva)&&(meva.length||seva.length)){const M=l=>new Map(l.map(x=>[x.id,x])),mb=M(b),mm=M(meva),ms=M(seva),o=[];
    for(const id of new Set([...ms.keys(),...mm.keys()])){const r=junta(base===undefined?undefined:mb.get(id)??null,mm.get(id),ms.get(id),[...cami,id],conf).v;if(r!=null)o.push(r)}return fi(o)}
   if([...meva,...seva].every(x=>!x||typeof x!=='object')){const tret=new Set(b.filter(x=>!meva.includes(x)||!seva.includes(x)));return fi([...new Set([...seva,...meva])].filter(x=>!tret.has(x)))}}
  // Sense base i només un dels dos en té: no és cap conflicte.
  if(base===undefined&&(meva==null||seva==null))return fi(meva??seva);
  const guanya=base===undefined?seva:meva;conf.push({cami:cami.join(' › '),queda:guanya??null,altra:(base===undefined?meva:seva)??null});return fi(guanya)}
 const api={canon,igual,junta};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.JUNTA=api;
})(typeof self!=='undefined'?self:this);
