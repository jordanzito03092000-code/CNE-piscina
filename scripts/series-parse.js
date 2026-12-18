// Lectura dels PDF de sèries / llistat de sortida / inscrits de la FAN (Splash Meet Manager, text de pdftotext -layout).
// Totes les proves (també les d'habilitats de la Lliga Base i els relleus), amb hora, sèries, carrils i
// el recompte d'inscrits de cada prova; només es guarden les files del club (per defecte, C.N. Escaldes).
'use strict';
const {fold,CLUB_RE}=require('./results-parse.js');
const STROKES=[[/lliure|freestyle|libre|crol/i,'Lliure'],[/esquena|backstroke|espalda/i,'Esquena'],[/bra[çc]a|breaststroke|braza/i,'Braça'],[/papallona|butterfly|mariposa|dof[ií]/i,'Papallona'],[/estils|medley|estilos/i,'Estils']];
const EV_RE=/^\s*(?:Prova|Event|Prueba)\s+(\d+)\s*,?\s+(.*)$/i;
const HEAT_RE=/^\s*(?:S[èe]rie|Heat|Serie)\s+(\d+)\s+(?:de|of)\s+(\d+)/i;
const TIME_TOK=/^(?:NT|\d{1,2}:\d{2}[.,]\d{2}|\d{1,2}[.,]\d{2})$/i;

function parseHeader(num,rest){
  const parts=rest.trim().split(/\s{2,}/);let desc=parts[0].replace(/,\s*$/,'').trim();const years=(parts[1]||'').trim();
  const sm=desc.match(/^(?:(Masc\.?|Fem\.?|Mixt[ae]?\.?|Men|Women|Mixed)\s*,?\s*)?(?:(\d+)\s*x\s*)?(\d+)\s*m\b\.?\s*(.*)$/i);
  const sx=fold(sm?.[1]||'');const sex=/^(masc|men)/.test(sx)?'M':/^(fem|women)/.test(sx)?'F':sx?'X':'';
  let stroke='';const what=sm?sm[4]:desc;for(const [re,s] of STROKES)if(re.test(what)){stroke=s;break}
  // Proves d'habilitats (sortida, viratge, immersió...) no són una prova de l'estil.
  if(/immersi|kick|viratge|lliscar|sortida|subaqu|superf|nedar\s*\+/i.test(what))stroke='';
  return {n:num,name:desc,sex,dist:sm?Number(sm[3]):null,legs:sm&&sm[2]?Number(sm[2]):1,relay:!!(sm&&sm[2]),stroke,what:sm?sm[4].trim():desc,years,time:'',heats:0,entries:0,clubs:new Set()};
}

// Fila: «    4 ZAMBRANO MALDONADO, Valentina 15       C.N. Encamp        NT» o relleu «    4 C.N. Escaldes 1     C.N. Escaldes     4:10.00».
function parseRow(line,inHeat){
  const m=line.match(/^\s{0,8}(\d{1,2})\s+(\S.*\S)\s*$/);let lane=null,body;
  if(m&&inHeat){lane=Number(m[1]);body=m[2]}else if(!inHeat&&/,/.test(line)&&/\s\d{2}\s{2,}/.test(line)){body=line.trim().replace(/^\d{1,3}\.?\s+/,'')}else return null;
  const segs=body.split(/\s{2,}/);let entry='';
  if(segs.length>1&&TIME_TOK.test(segs[segs.length-1]))entry=segs.pop();
  if(segs.length<2)return null;
  const club=segs.pop().trim();let who=segs.join('  ').trim();let yb='';
  const y=who.match(/^(.*?,.*?)\s+(\d{2})(?:\s+[A-Z]{3})?$/);
  if(y){who=y[1].trim();yb=y[2]}else if(/,/.test(who))return null;
  return {lane,name:who,yb,club,entry:entry.toUpperCase()==='NT'?'NT':entry.replace('.',','),relay:!yb};
}

function parseSeries(txt){
  const lines=txt.split(/\r?\n/),events=new Map(),club=[];let ev=null,heat=null,meet='',city='',date='';
  const hd=txt.slice(0,400).match(/^\s*(\S[^\n]*?)\s*\n\s*([^\n,]{2,40}),\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/m);
  if(hd){meet=hd[1].trim();city=hd[2].trim();date=`${hd[5]}-${hd[4].padStart(2,'0')}-${hd[3].padStart(2,'0')}`}
  for(const line of lines){
    const h=line.match(EV_RE);
    if(h){const n=Number(h[1]);ev=events.get(n)||parseHeader(n,h[2]);events.set(n,ev);heat=null;continue}
    if(!ev)continue;
    const t=line.match(/^\s*\d{1,2}\/\d{1,2}\/\d{4}\s*-\s*(\d{1,2}:\d{2})/);if(t){ev.time=t[1];continue}
    const s=line.match(HEAT_RE);if(s){heat=Number(s[1]);ev.heats=Math.max(ev.heats,Number(s[2]));continue}
    if(/Splash Meet Manager|Registered to|P[àa]gina\s+\d/i.test(line)){continue}
    const r=parseRow(line,heat!=null);if(!r)continue;
    ev.entries++;ev.clubs.add(fold(r.club));
    if(CLUB_RE.test(r.club))club.push({n:ev.n,heat,lane:r.lane,name:r.name,yb:r.yb,entry:r.entry,relay:r.relay||ev.relay});
  }
  const evs=[...events.values()].map(e=>({n:e.n,name:e.name,sex:e.sex,dist:e.dist,legs:e.legs,relay:e.relay,stroke:e.stroke,what:e.what,years:e.years,time:e.time,heats:e.heats,entries:e.entries,clubs:e.clubs.size}));
  return {meet,city,date,events:evs,club};
}
module.exports={parseSeries,parseRow,parseHeader};
