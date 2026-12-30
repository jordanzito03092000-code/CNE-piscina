// Versions i validacions del catàleg d'exercicis. Cada part d'una fitxa té una petjada del seu contingut, i una aprovació val només per a aquella petjada:
// si canvia la dosi, cau l'aprovació de la dosi i cap altra. Una prescripció guarda una còpia i les petjades, i no canvia mai quan canvia el catàleg.
(function(root){
 const canon=x=>Array.isArray(x)?`[${x.map(canon).join()}]`:x&&typeof x==='object'?`{${Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()}}`:JSON.stringify(x??null);
 // cyrb53: serveix per saber si el contingut ha canviat. No és una signatura de seguretat.
 function petjada(x){const s=canon(x);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
 const PARTS={textos:'Textos',permisos:'Permís i supervisió',dosi:'Dosi',animacio:'Animació',biomecanica:'Biomecànica',transferencia:'Transferència'};
 // f: fitxa (exercicis-dades). b: classificació (exercicis-bio). m: versió de les imatges.
 const parts=(f,b,m)=>({textos:{nom:f.nom,sub:f.sub,obj:f.obj,com:f.com,no:f.no,si:f.si,facil:f.facil,aigua:f.aigua,para:f.para,nota:f.nota,on:f.on},permisos:{grup:f.grup,aut:f.aut,petits:f.petits,pre:f.pre},dosi:{t:f.dosi,det:f.det},animacio:{m:m.v,passos:m.passos,angles:f.angles},biomecanica:{fam:b.fam,pat:b.pat,sec:b.sec,mov:b.mov,pla:b.pla,motors:b.motors,estab:b.estab,fases:b.fases,obj:b.obj,apt:b.apt,req:b.req,facil:b.facil,exigent:b.exigent},transferencia:b.transf});
 const petjades=(f,b,m)=>Object.fromEntries(Object.entries(parts(f,b,m)).map(([k,x])=>[k,petjada(x)]));
 // registre: llista que només creix, de {quan, qui:'nereu'|'entrenador', part, h:{id:petjada}, nota}.
 function estat(id,part,h,registre){const r={nereu:null,entrenador:null,caducades:[]};for(const x of registre)if(x.part===part&&x.h[id]){if(x.h[id]===h)r[x.qui]=x.quan;else r.caducades.push({qui:x.qui,quan:x.quan})}
  r.caducades=r.caducades.filter(c=>!r[c.qui]);r.t=r.nereu&&r.entrenador?'Aprovat per l\'entrenador':r.nereu?'Revisat per Nereu':r.caducades.length?'Ha canviat: cal tornar-ho a revisar':'Proposta';return r}
 const copia=x=>JSON.parse(JSON.stringify(x));
 // Congela el que es prescriu. El catàleg pot canviar després; això no.
 const congela=(id,f,b,m,dosi)=>{const o={ex:id,h:petjades(f,b,m),nom:f.nom,com:copia(f.com),no:f.no,dosi:copia(dosi)};const fix=x=>{Object.values(x).forEach(y=>y&&typeof y==='object'&&fix(y));return Object.freeze(x)};return fix(o)};
 const canvis=(congelat,f,b,m)=>{const h=petjades(f,b,m);return Object.keys(h).filter(k=>h[k]!==congelat.h[k])};
 const V={PARTS,petjada,parts,petjades,estat,congela,canvis};if(typeof module!=='undefined')module.exports=V;else root.VERSIONS=V;
})(typeof self!=='undefined'?self:this);
