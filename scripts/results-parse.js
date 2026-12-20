// Lectura dels PDF de resultats i de sèries de la FAN (Splash Meet Manager, text de pdftotext -layout).
// Només es queden les marques dels nedadors del club (per defecte, C.N. Escaldes).
'use strict';
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const CLUB_RE=/C\.?\s?N\.?\s+Escaldes/i;
const TIME_RE=/^(?:(\d{1,2}):)?(\d{1,2})[.,](\d{2})$/;
const STATUS_RE=/^(Baixa(?:\s+enf)?\.?|BX|DSQ|DQ|DNS|DNF|WDR|NP|NT|DES|DESQ|ABS|EXH|EXC|SCR|BAJA)(?=\s|$)/i;
const STROKE_WORDS=[[/lliure|freestyle|libre|crol/i,'Lliure'],[/esquena|backstroke|espalda/i,'Esquena'],[/bra[çc]a|breaststroke|braza/i,'Braça'],[/papallona|butterfly|mariposa|dof[ií]/i,'Papallona'],[/estils|medley|estilos/i,'Estils']];
const EVENT_DIST={Lliure:[25,50,100,200,400,800,1500],Esquena:[25,50,100,200],'Braça':[25,50,100,200],Papallona:[25,50,100,200],Estils:[100,200,400]};

function timeSec(t){const m=String(t||'').match(TIME_RE);if(!m)return NaN;return (Number(m[1]||0)*60)+Number(m[2])+Number(m[3])/100}

// Capçalera de prova: «Prova 2   Masc., 50m Lliure   2020 i majors», «Event 1  Men, 50m Freestyle», «Prova 4, Masc., 50m Papallona».
const EV_RE=/^\s*(?:Prova|Event|Prueba|Épreuve|Epreuve)\s+(\d+)\s*,?\s+(.*)$/i;
function parseEventHeader(line){
  const m=line.match(EV_RE);if(!m)return null;
  const rest=m[2].trim();
  const sm=rest.match(/^(?:(Masc\.?|Fem\.?|Mixt[ae]?\.?|Men|Women|Boys|Girls|Mixed|Hombres|Mujeres|Mixto)\s*,?\s*)?(?:(\d+)\s*x\s*)?(\d+)\s*m\b\.?\s*(.*)$/i);
  if(!sm)return {num:Number(m[1]),valid:false};
  const sx=fold(sm[1]||'');const sex=/^(masc|men|boys|hombres)/.test(sx)?'M':/^(fem|women|girls|mujeres)/.test(sx)?'F':sx?'X':'';
  const desc=sm[4].split(/\s{2,}|,/)[0].trim();
  let stroke='';for(const [re,s] of STROKE_WORDS)if(re.test(desc)){stroke=s;break}
  const dist=Number(sm[3]),relay=!!sm[2];
  // Proves d'habilitats de la Lliga Base (immersió, viratge, sortida...) no són marques oficials comparables.
  const valid=!!stroke&&!relay&&!/immersi|kick|viratge|lliscar|sortida|subaqu|superf|nedar\s*\+/i.test(desc)&&(EVENT_DIST[stroke]||[]).includes(dist);
  // Anys de naixement admesos a la prova (per confirmar l'any de cada nedador).
  let years=null;const y1=rest.match(/YOB\s*(\d{4})(?:\s*-\s*(\d{4}))?/i),y2=rest.match(/(\d{4})\s+(?:i\s+majors|and\s+older|y\s+mayores|i\s+anteriors)/i),y3=rest.match(/(\d{4})\s+(?:i\s+menors|and\s+younger)/i);
  if(y1){const a=Number(y1[1]),b=Number(y1[2]||y1[1]);years=[Math.min(a,b),Math.max(a,b)]}else if(y2)years=[null,Number(y2[1])];else if(y3)years=[Number(y3[1]),null];
  return {num:Number(m[1]),sex,dist,stroke,relay,valid,years};
}

// Fila d'un nedador del club. Exemples (amb noms tallats i l'any enganxat):
//   «  6. PRIMER EL SEGONA, Y.8 8      C.N. Escaldes   2:23.40 325  32.57 ...»
//   «  9. PRIMER� SEGON, Nom14 C.N. Escaldes   3:11.03 258 ...»
//   «  BX  COGNOM, Nom   16   C.N. Escaldes»
//   «  3 COGNOM, Nom   16   C.N. Escaldes    39.70»  (sèries: carril i temps d'inscripció)
function parseRow(line,prevLine,series){
  const cm=line.match(CLUB_RE);if(!cm)return null;
  let pre=line.slice(0,cm.index).replace(/\s+$/,''),post=line.slice(cm.index+cm[0].length);
  if(/^\s*\d\b/.test(post)&&!/^\s*\d{1,2}[.:,]/.test(post))return null; // relleu «C.N. Escaldes 1»
  let rank=null,status='';
  let lead=pre.match(/^\s*(\d+)\.?\s+/);
  if(lead&&(series||/\./.test(lead[0]))&&!/^\s*\d+\s+\d/.test(pre)){rank=series?null:Number(lead[1]);pre=pre.slice(lead[0].length)}
  else{const st=pre.trim().match(STATUS_RE);if(st){status=st[1].toUpperCase();pre=pre.trim().slice(st[0].length)}}
  let m=pre.match(/^\s*(.*?)\s*(\d)\s?(\d)(?:\s+[A-Z]{3})?\s*$/);
  if(!m)return null;
  let name=m[1].trim();const yb=m[2]+m[3];
  if(!name&&prevLine){const pr=prevLine.match(/^\s*(\d+)\.\s+/);if(pr&&!series)rank=Number(pr[1]);
    const ps=prevLine.trim().match(STATUS_RE);if(ps&&!status)status=ps[1].toUpperCase();
    name=prevLine.trim().replace(/^\d+\.?\s+/,'').replace(STATUS_RE,'').trim()}
  if(!name||!/,/.test(name)||CLUB_RE.test(name))return null;
  const tok=post.trim().split(/\s+/);
  const t=tok[0]&&TIME_RE.test(tok[0])?tok[0]:'';
  const pts=t&&/^\d{1,4}$/.test(tok[1]||'')?Number(tok[1]):null;
  // Parcials acumulats (Splash: «50m 100m ...» a la mateixa fila); només si n'hi ha tants com trams i l'últim és el temps final.
  let splits=null;if(t){const rest=tok.slice(pts!=null?2:1).filter(x=>TIME_RE.test(x)).map(timeSec);if(rest.length>=2&&Math.abs(rest[rest.length-1]-timeSec(t))<.005)splits=rest}
  return {name,yb,rank,status:status||(t?'':(tok[0]==='NT'?'NT':'')),time:t,sec:t?timeSec(t):null,pts,splits};
}
// Fila de qualsevol nedador (per al rànquing de la FAN): «  3. COGNOMS, Nom   14   Club   1:02.33 ...»
const ANY_RE=/^\s*(?:\d+\.\s*)?([A-ZÀ-ÖØ-Þ][^,\d]*,[^\d]*?)\s*(\d)\s?(\d)(?:\s+[A-Z]{3})?\s+(\S.*?)\s{2,}((?:\d{1,2}:)?\d{1,2}[.,]\d{2})(?:\s|$)/;
function parseAnyRow(line){const m=line.match(ANY_RE);if(!m)return null;const club=m[4].trim();if(/^\d/.test(club))return null;
  return {name:m[1].trim(),yb:m[2]+m[3],club,sec:timeSec(m[5]),mine:CLUB_RE.test(club)}}

// Text complet d'un PDF → {date, city, rows:[{event, name, yb, time, sec, pts, rank}]}
function parseDoc(txt,{series=false}={}){
  const lines=txt.split(/\r?\n/);let ev=null,prev='';const rows=[],others=[];let date='',city='';
  const hd=txt.slice(0,600).match(/^\s*([^\n,]{2,40}),\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/m);
  if(hd){city=hd[1].trim();date=`${hd[4]}-${hd[3].padStart(2,'0')}-${hd[2].padStart(2,'0')}`}
  for(const line of lines){
    const h=parseEventHeader(line);
    if(h){ev=h;prev='';continue}
    if(ev&&ev.valid){const r=parseRow(line,prev,series);if(r)rows.push({...r,sex:ev.sex,dist:ev.dist,stroke:ev.stroke,ev:ev.num,years:ev.years})}
    if(ev&&ev.valid&&!series){const a=parseAnyRow(line);if(a)others.push({...a,sex:ev.sex,dist:ev.dist,stroke:ev.stroke})}
    if(line.trim())prev=line;
  }
  return {date,city,rows,others};
}

// Identitat d'un nedador: cognoms + inicial del nom + any (els noms poden sortir tallats: «PRIMER EL SEGONA, Y.»).
function swimmerKey(name,yb){const [sur,first='']=String(name).split(',');return `${fold(sur).replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim()}|${fold(first).trim().charAt(0)}|${yb}`}
const cap=w=>w.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(a,b,c)=>b+c.toUpperCase());
function displayName(name){const [sur,first='']=String(name).split(',');return `${cap(first.trim())} ${cap(sur.trim())}`.trim()}
function fullYear(yb,refYear){const y=Number(yb);const c=refYear%100;return y<=c?2000+y:1900+y}

module.exports={parseDoc,parseRow,parseAnyRow,parseEventHeader,swimmerKey,displayName,fullYear,timeSec,fold,CLUB_RE};
