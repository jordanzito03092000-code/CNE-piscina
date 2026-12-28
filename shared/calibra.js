// Tres ritmes que no es barregen:
//  · teòric: el calcula shared/ritmes.js amb la marca i els percentatges del club.
//  · calibrat: el que l'entrenador ha decidit per a un nedador, amb d'on surt i quan. Mana sobre el teòric només a la mateixa zona, distància, estil i piscina.
//  · executat: el que s'ha nedat de debò. Es pot proposar com a calibrat, però mai ho és sol.
// Cap funció d'aquí toca les marques ni els criteris. Càlculs purs, provats a scripts/test-calibra.cjs.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,C=mod?require('./criteris.js'):root.CRITERIS,X=mod?require('./serie.js'):root.CNE_SERIE,CA=C.v('ritme.candidat');
 const ZONES=['AEL','AEM','AEI','VO2','RP'],FONTS={sessio:'Entrenament',test:'Test',observacio:'Observació'},bo=t=>Number.isFinite(t)&&t>0;
 const clau=o=>[o.z,o.z==='RP'?+o.ref||0:0,+o.d,o.st,o.pool].join('|');
 // Amb material o des del podi no és el mateix ritme.
 const MATERIAL=/pales|paletes|mnps|manoples|alet|\btub\b|elàstic|\bpull\b|podi/i;
 const ordena=h=>[...h].sort((a,b)=>a.at-b.at||String(a.id).localeCompare(b.id));
 // Cada calibratge és una llista de decisions que només creix: {id,at,t,teo,font,motiu,per}. t null vol dir «torna al teòric».
 const vigent=(l,o)=>{const x=(l||[]).find(x=>x.id===clau(o)),u=x&&ordena(x.hist).at(-1);return u&&bo(u.t)?{...u,n:x.hist.length}:null};
 const vigents=l=>(l||[]).map(x=>({x,u:vigent(l,x)})).filter(y=>y.u);
 // Què falta per poder desar-lo. '' si està complet.
 function falta(o,e){if(!ZONES.includes(o.z)||!(+o.d>0)||!o.st||!o.pool)return'Falta la zona, la distància, l’estil o la piscina.';if(o.z==='RP'&&+o.ref&&+o.d>=+o.ref)return'La repetició ha de ser més curta que la prova.';if(!bo(e.t))return'Falta el temps.';
  if(!FONTS[e.font?.tipus]||!/^\d{4}-\d\d-\d\d$/.test(e.font.date||''))return'Falta d’on surt i de quin dia.';if(e.font.tipus==='observacio'&&!String(e.motiu||'').trim())return'Una observació necessita el motiu.';return''}
 function afegeix(l,o,e){const id=clau(o),x=(l||[]).find(x=>x.id===id),nou=x?{...x,hist:[...x.hist,e]}:{id,z:o.z,...(o.z==='RP'&&+o.ref?{ref:+o.ref}:{}),d:+o.d,st:o.st,pool:o.pool,hist:[e]};return[...(l||[]).filter(y=>y!==x),nou].sort((a,b)=>a.id.localeCompare(b.id))}
 function fixa(l,o,e){const n=falta(o,e);if(n)throw new Error(n);return afegeix(l,o,e)}
 const retira=(l,o,e)=>vigent(l,o)?afegeix(l,o,{...e,t:null}):l;
 // Unió de dues còpies: no es perd cap decisió de cap costat.
 function uneix(a,b){const M=new Map();for(const x of[...(a||[]),...(b||[])]){const y=M.get(x.id);M.set(x.id,y?{...y,hist:ordena([...new Map([...y.hist,...x.hist].map(h=>[h.id,h])).values()])}:{...x,hist:ordena(x.hist)})}return[...M.values()].sort((p,q)=>p.id.localeCompare(q.id))}
 // Ritmes executats fa poc, amb prou repeticions, que l'entrenador pot mirar. D'un test no se'n dedueix la zona: z queda buida i la tria ell.
 function candidats({sessions=[],tests=[],sw,avui}){const lim=new Date(Date.parse(avui+'T12:00Z')-CA.dies*864e5).toISOString().slice(0,10),o=[],dins=d=>d>=lim&&d<=avui;
  for(const h of sessions){if(h.discarded||h.test||!dins(h.date))continue;(h.sets||[]).forEach((q,si)=>{if(!ZONES.includes(q.zone)||(q.kind||'nedar')!=='nedar'||MATERIAL.test((q.desc||'')+' '+(q.note||'')))return;const v=h.logs.filter(g=>g.si===si&&g.sw===sw).map(g=>g.t).filter(bo);if(v.length>=CA.reps)o.push({tipus:'sessio',nom:h.name,date:h.date,z:q.zone,ref:q.ref||0,d:q.dist,st:q.stroke,pool:h.pool||'25 m',t:X.mean(v),n:v.length,cv:X.cv(v)})})}
  for(const t of tests){const v=(t.ts||[]).filter(bo),c=t.c||{};if(!dins(t.date)||v.length<CA.reps||c.des==='podi'||c.mat?.length)continue;o.push({tipus:'test',nom:`${c.r}×${c.d}`,date:t.date,z:'',ref:0,d:c.d,st:c.st,pool:c.pool,t:X.mean(v),n:v.length,cv:X.cv(v)})}
  o.sort((a,b)=>b.date.localeCompare(a.date));const vist=new Set();return o.filter(x=>{const k=x.tipus+clau(x);return vist.has(k)?false:vist.add(k)})}
 const api={ZONES,FONTS,MATERIAL,clau,vigent,vigents,falta,fixa,retira,uneix,candidats,ordena};if(mod)module.exports=api;else root.CALIBRA=api;
})(typeof self!=='undefined'?self:this);
