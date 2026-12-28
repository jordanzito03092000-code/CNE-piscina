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
  VAR=/progressi|regressi|negati[uv]|segona meitat|descendent|ascendent|hipòxi|apnea|sense respirar|fraccion|trencat|cada una,? més ràpid|més ràpid(a|es)? que|(segon|últim)a?,? (el|la) més ràpid|últims? \d+ m? ?forts?/i;
 // El que s'ha registrat als camps (o.cnd, shared/condicions.js) mana. El text només compta on no hi ha res registrat.
 const condicions=o=>{const t=o.txt||'',c=o.cnd||{};return{mat:Array.isArray(c.mat)?c.mat.length?1:0:o.mat&&o.mat.length||MAT.test(t)?1:0,des:c.sor||(PODI.test(t)?'podi':'paret'),k:o.k||'nedar',var:c.exe?c.exe==='constant'?0:1:VAR.test(t)?1:0}};
 const comparable=o=>{const c=condicions(o);return!c.mat&&c.des==='paret'&&c.k==='nedar'&&!c.var};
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
 // Arribar al mínim només fa que es pugui ensenyar: calibrar és sempre una decisió de l'entrenador. D'un test no se'n dedueix la zona: z queda buida i la tria ell.
 function candidats({sessions=[],tests=[],sw,avui}){const lim=new Date(Date.parse(avui+'T12:00Z')-CA.dies*864e5).toISOString().slice(0,10),G=new Map(),dins=d=>d>=lim&&d<=avui;
  const posa=(tipus,b,date,sid,nom,ts,conf)=>{const k=tipus+clau(b),g=G.get(k)||G.set(k,{tipus,...b,ts:[],conf:0,S:new Map()}).get(k);g.ts.push(...ts);if(conf)g.conf+=ts.length;const s=g.S.get(sid);g.S.set(sid,{date,nom,n:(s?.n||0)+ts.length})};
  for(const h of sessions){if(h.discarded||h.test||!dins(h.date))continue;(h.sets||[]).forEach((q,si)=>{const re=h.cnd?.[si];if(!ZONES.includes(q.zone)||!comparable({txt:(q.desc||'')+' '+(q.note||''),k:q.kind,cnd:CD.registrat(q,re,sw)}))return;const v=h.logs.filter(g=>g.si===si&&g.sw===sw).map(g=>g.t).filter(bo);if(v.length)posa('sessio',{z:q.zone,ref:q.ref||0,d:q.dist,st:q.stroke,pool:h.pool||'25 m'},h.date,h.id||h.date+h.name,h.name,v,CD.confirmada(q,re,sw))})}
  for(const t of tests){const v=(t.ts||[]).filter(bo),c=t.c||{};if(!dins(t.date)||!v.length||c.des==='podi'||c.mat?.length)continue;posa('test',{z:'',ref:0,d:c.d,st:c.st,pool:c.pool},t.date,t.id||t.date+c.r,`${c.r}×${c.d}`,v)}
  return[...G.values()].filter(g=>g.ts.length>=CA.reps).map(({ts,S,conf,...g})=>{const l=[...S.values()].sort((a,b)=>b.date.localeCompare(a.date));return{...g,nom:l.length===1?l[0].nom:'',date:l[0].date,des:l.at(-1).date,ses:l.length,sids:[...S.keys()],...(g.tipus==='sessio'?{conf}:{}),n:ts.length,t:X.mean(ts),cv:X.cv(ts)}}).sort((a,b)=>b.date.localeCompare(a.date)||clau(a).localeCompare(clau(b)))}
 const api={ZONES,FONTS,condicions,comparable,aplica,resol,clau,vigent,vigents,falta,fixa,retira,uneix,candidats,ordena};if(mod)module.exports=api;else root.CALIBRA=api;
})(typeof self!=='undefined'?self:this);
