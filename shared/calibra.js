// Tres ritmes que no es barregen:
//  · teòric: el calcula shared/ritmes.js amb la marca i els percentatges del club.
//  · calibrat: el que l'entrenador ha decidit per a un nedador, amb d'on surt i quan. Mana sobre el teòric només a la mateixa zona, distància, estil i piscina, i en les mateixes condicions.
//  · executat: el que s'ha nedat de debò. Es pot proposar com a calibrat, però mai ho és sol.
// Cap funció d'aquí toca les marques ni els criteris. Càlculs purs, provats a scripts/test-calibra.cjs.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,C=mod?require('./criteris.js'):root.CRITERIS,X=mod?require('./serie.js'):root.CNE_SERIE,CD=mod?require('./condicions.js'):root.CONDICIONS,CA=C.v('ritme.candidat');
 const ZONES=['AEL','AEM','AEI','VO2','RP'],FONTS={sessio:'Entrenament',test:'Test',observacio:'Observació'},bo=t=>Number.isFinite(t)&&t>0;
 const clau=o=>[o.z,o.z==='RP'?+o.ref||0:0,+o.d,o.st,o.pool].join('|');
 // En quines condicions es neda. Un calibratge només val per a nedar complet, sense material, sortint de paret i a ritme constant: tota la resta és una altra cosa.
 const MAT=/pales|paletes|mnps|manoples|alet|\btub\b|elàstic|\bpull\b|planxa|\btaula\b|paraca|corda|\bgomes?\b|samarreta/i,PODI=/podi|poyet|sortida (de|des del) cursa/i,
  VAR=/progressi|regressi|negati[uv]|segona meitat|descendent|ascendent|hipòxi|apnea|sense respirar|cada una,? més ràpid|més ràpid(a|es)? que|(segon|últim)a?,? (el|la) més ràpid|últims? \d+ m? ?forts?/i,PAR=/fraccion|trencat/i;
 // El que s'ha registrat als camps (o.cnd, shared/condicions.js) mana. El text només compta on no hi ha res registrat.
 const condicions=o=>{const t=o.txt||'',c=o.cnd||{};return{mat:Array.isArray(c.mat)?c.mat.length?1:0:o.mat&&o.mat.length||MAT.test(t)?1:0,des:c.sor||(PODI.test(t)?'podi':'paret'),k:o.k||'nedar',var:c.rit?c.rit==='constant'?0:1:VAR.test(t)?1:0,par:c.par||PAR.test(t)?1:0,con:c.con||''}};
 const comparable=o=>{const c=condicions(o);return!c.mat&&c.des==='paret'&&c.k==='nedar'&&!c.var&&!c.par&&!['maxim','lliure'].includes(c.con)};
 const ordena=h=>[...h].sort((a,b)=>a.at-b.at||String(a.id).localeCompare(b.id));
 // Cada calibratge és una llista de decisions que només creix: {id,at,t,teo,font,motiu,per}. t null vol dir «torna al teòric».
 const vigent=(l,o)=>{const x=(l||[]).find(x=>x.id===clau(o)),u=x&&ordena(x.hist).at(-1);return u&&bo(u.t)?{...u,n:x.hist.length}:null};
 // El que s'aplica a una sèrie concreta: la mateixa clau i les mateixes condicions.
 const aplica=(l,o)=>comparable(o)?vigent(l,o):null;
 // Un sol ordre per a tota l'app: el que l'entrenador ha escrit a la sèrie, el calibrat vigent i, si no, el teòric.
 function resol({man,cal,teo}){const T=teo&&bo(teo.t)?teo:null,b=T?{...T,teo:T.t}:{};if(bo(man))return{...b,t:man,font:'manual',est:false,av:'',...(cal?{cal}:{})};if(cal&&bo(cal.t))return{...b,t:cal.t,font:'calibrat',cal,est:false,av:''};return T?{...b,font:'teoric'}:null}
 const vigents=l=>(l||[]).map(x=>({x,u:vigent(l,x)})).filter(y=>y.u);
 // Què falta per poder desar-lo. '' si està complet.
 function falta(o,e){if(!ZONES.includes(o.z)||!(+o.d>0)||!o.st||!o.pool)return'Falta la zona, la distància, l’estil o la piscina.';if(o.z==='RP'&&+o.ref&&+o.d>=+o.ref)return'La repetició ha de ser més curta que la prova.';if(!bo(e.t))return'Falta el temps.';
  if(!FONTS[e.font?.tipus]||!/^\d{4}-\d\d-\d\d$/.test(e.font.date||''))return'Falta d’on surt i de quin dia.';if(e.font.tipus==='observacio'&&!String(e.motiu||'').trim())return'Una observació necessita el motiu.';return''}
 function afegeix(l,o,e){const id=clau(o),x=(l||[]).find(x=>x.id===id),nou=x?{...x,hist:[...x.hist,e]}:{id,z:o.z,...(o.z==='RP'&&+o.ref?{ref:+o.ref}:{}),d:+o.d,st:o.st,pool:o.pool,hist:[e]};return[...(l||[]).filter(y=>y!==x),nou].sort((a,b)=>a.id.localeCompare(b.id))}
 function fixa(l,o,e){const n=falta(o,e);if(n)throw new Error(n);return afegeix(l,o,e)}
 const retira=(l,o,e)=>vigent(l,o)?afegeix(l,o,{...e,t:null}):l;
 // Unió de dues còpies: no es perd cap decisió de cap costat.
 function uneix(a,b){const M=new Map();for(const x of[...(a||[]),...(b||[])]){const y=M.get(x.id);M.set(x.id,y?{...y,hist:ordena([...new Map([...y.hist,...x.hist].map(h=>[h.id,h])).values()])}:{...x,hist:ordena(x.hist)})}return[...M.values()].sort((p,q)=>p.id.localeCompare(q.id))}
 // Ritmes executats fa poc que l'entrenador pot mirar. S'ajunten les repeticions de totes les sessions amb la mateixa clau i condicions, i es diu de quantes sessions surten.
 // Les repeticions amb totes les condicions confirmades (n, t…) i les altres (pend) no es barregen mai: només les confirmades compten per arribar al mínim (ok).
 // Arribar al mínim només fa que es pugui proposar: calibrar és sempre una decisió de l'entrenador. D'un test no se'n dedueix la zona: z queda buida i la tria ell.
 function candidats({sessions=[],tests=[],sw,avui}){const lim=new Date(Date.parse(avui+'T12:00Z')-CA.dies*864e5).toISOString().slice(0,10),G=new Map(),dins=d=>d>=lim&&d<=avui;
  const caixa=()=>({ts:[],S:new Map(),on:[],met:{}});
  const posa=(tipus,b,date,sid,nom,ts,conf,si,met)=>{const k=tipus+clau(b),g=G.get(k)||G.set(k,{o:{tipus,...b},si:caixa(),no:caixa()}).get(k),q=g[conf?'si':'no'];q.ts.push(...ts);q.on.push({sid,si});for(const m of met||[])if(m)q.met[m]=(q.met[m]||0)+1;q.S.set(sid,{date,nom})};
  for(const h of sessions){if(h.discarded||h.test||!dins(h.date))continue;(h.sets||[]).forEach((q,si)=>{const re=h.cnd?.[si],x=CD.nedat(q,re,sw);if(!ZONES.includes(q.zone)||!comparable({txt:(q.desc||'')+' '+(q.note||''),k:x.k,cnd:CD.registrat(q,re,sw)}))return;const v=h.logs.filter(g=>g.si===si&&g.sw===sw&&bo(g.t));if(v.length)posa('sessio',{z:q.zone,ref:q.ref||0,d:x.d,st:x.st,pool:h.pool||'25 m'},h.date,h.id||h.date+h.name,h.name,v.map(g=>g.t),CD.confirmada(q,re,sw),si,v.map(g=>g.entry))})}
  // Que un test sigui vàlid i que les seves repeticions serveixin per calibrar són coses diferents (CONTROL.validesa i CONTROL.calibrable).
  const KT=mod?require('./control.js'):root.CONTROL;
  for(const t of tests){const v=(t.ts||[]).filter(bo),c=t.c||{};if(!dins(t.date)||!v.length||c.des==='podi'||c.mat?.length)continue;const el=KT.calibrable(t);if(el==='no')continue;posa('test',{z:'',ref:0,d:c.d,st:c.st,pool:c.pool},t.date,t.id||t.date+c.r,`${c.r}×${c.d}`,v,el==='si',0,t.met)}
  const resum=q=>{if(!q.ts.length)return null;const l=[...q.S.values()].sort((a,b)=>b.date.localeCompare(a.date));return{n:q.ts.length,t:X.mean(q.ts),cv:X.cv(q.ts),nom:l.length===1?l[0].nom:'',date:l[0].date,des:l.at(-1).date,ses:l.length,sids:[...q.S.keys()],met:q.met}};
  return[...G.values()].filter(g=>g.si.ts.length+g.no.ts.length>=CA.reps).map(g=>{const s=resum(g.si),p=resum(g.no),ok=!!s&&s.n>=CA.reps;return{...g.o,...(s||{n:0,t:NaN,ses:0,sids:[],nom:'',met:{}}),ok,falten:Math.max(0,CA.reps-(s?.n||0)),pend:p&&{...p,on:g.no.on},date:ok?s.date:[s?.date,p?.date].filter(Boolean).sort().at(-1),des:ok?s.des:[s?.des,p?.des].filter(Boolean).sort()[0]}}).sort((a,b)=>b.ok-a.ok||b.date.localeCompare(a.date)||clau(a).localeCompare(clau(b)))}
 const api={ZONES,FONTS,condicions,comparable,aplica,resol,clau,vigent,vigents,falta,fixa,retira,uneix,candidats,ordena};if(mod)module.exports=api;else root.CALIBRA=api;
})(typeof self!=='undefined'?self:this);
