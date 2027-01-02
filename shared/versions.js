// Versions i validacions del catàleg d'exercicis. Cada part d'una fitxa té una petjada del seu contingut, i una aprovació val només per a aquella petjada:
// si canvia la dosi, cau l'aprovació de la dosi i cap altra. Una prescripció guarda una còpia i les petjades, i no canvia mai quan canvia el catàleg.
(function(root){
 const canon=x=>Array.isArray(x)?`[${x.map(canon).join()}]`:x&&typeof x==='object'?`{${Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()}}`:JSON.stringify(x??null);
 // cyrb53: serveix per saber si el contingut ha canviat. No és una signatura de seguretat.
 function petjada(x){const s=canon(x);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
 const PARTS={textos:'Textos',permisos:'Permís i supervisió',dosi:'Dosi de referència',animacio:'Animació',biomecanica:'Biomecànica',transferencia:'Transferència'};
 // L'animació inclou les consignes que hi surten sincronitzades i les variants que canvien l'execució: si canvien, s'ha de tornar a mirar.
 // f: fitxa (exercicis-dades). b: classificació (exercicis-bio). m: {h: petjada dels fitxers d'imatge i vídeo (exercicis-media.js), passos}.
 const parts=(f,b,m)=>{const{arees,reg,dif,transf,dosi,caps,...bio}=b;return{textos:{nom:f.nom,sub:f.sub,obj:f.obj,com:f.com,no:f.no,si:f.si,facil:f.facil,aigua:f.aigua,para:f.para,nota:f.nota,on:f.on},permisos:{grup:f.grup,aut:f.aut,petits:f.petits,pre:f.pre},dosi:{t:f.dosi,det:f.det},animacio:{fitxers:m.h,passos:m.passos,angles:f.angles,consignes:f.com,variants:b.vars},biomecanica:bio,transferencia:{caps,transf}}};
 const petjades=(f,b,m)=>Object.fromEntries(Object.entries(parts(f,b,m)).map(([k,x])=>[k,petjada(x)]));
 // registre: llista que només creix, de {quan, qui:'nereu'|'entrenador', part, h:{id:petjada}, nota}. Amb tipus:'dictamen', diu que aquella versió s'ha de corregir: no és una aprovació.
 function estat(id,part,h,registre){const r={nereu:null,entrenador:null,caducades:[],dictamen:null};for(const x of registre)if(x.part===part&&x.h?.[id]){if(x.tipus==='dictamen')r.dictamen={qui:x.qui,quan:x.quan,vigent:x.h[id]===h};else if(x.h[id]===h)r[x.qui]=x.quan;else r.caducades.push({qui:x.qui,quan:x.quan})}
  r.caducades=r.caducades.filter(c=>!r[c.qui]);r.t=r.nereu&&r.entrenador?'Aprovat per l\'entrenador':r.nereu?'Revisat per Nereu':r.dictamen?(r.dictamen.vigent?'Nereu ha demanat canvis':'Corregit. Falta que Nereu ho confirmi'):r.caducades.length?'Ha canviat: cal tornar-ho a revisar':'Proposta';return r}
 // Una dosi es valida per a exercici + variant + objectiu + perfil + versió. Validada per a activació no vol dir validada per a força-resistència.
 const PERFILS_NED={general:'Infantil i més grans',alevi:'Aleví',petits:'Prebenjamí i Benjamí, amb un adult'};
 const clau=(ex,variant,obj,perfil)=>{if(!ex||!variant||!obj||!PERFILS_NED[perfil])throw Error('La clau de la dosi demana exercici, variant, objectiu i perfil.');return[ex,variant,obj,perfil].join('/')};
 function dosiValida(k,dosi,registre){const h=petjada(dosi),q={};let abans=false;for(const x of registre)if(x.part==='dosi-clau'&&x.k?.[k]){if(x.k[k]===h)q[x.qui]=x.quan;else abans=true}return{ok:!!(q.nereu&&q.entrenador),nereu:q.nereu||null,entrenador:q.entrenador||null,abans,h}}
 const copia=x=>JSON.parse(JSON.stringify(x));
 // Congela el que es prescriu. El catàleg pot canviar després; això no.
 const congela=(id,f,b,m,dosi,variant='',obj='')=>{const o={ex:id,variant,obj,h:petjades(f,b,m),nom:f.nom,com:copia(f.com),no:f.no,dosi:copia(dosi)};const fix=x=>{Object.values(x).forEach(y=>y&&typeof y==='object'&&fix(y));return Object.freeze(x)};return fix(o)};
 const canvis=(congelat,f,b,m)=>{const h=petjades(f,b,m);return Object.keys(h).filter(k=>h[k]!==congelat.h[k])};
 const V={PARTS,PERFILS_NED,petjada,parts,petjades,estat,clau,dosiValida,congela,canvis};if(typeof module!=='undefined')module.exports=V;else root.VERSIONS=V;
})(typeof self!=='undefined'?self:this);
