#!/usr/bin/env node
// Actualitza fan-data.js i inscripcions.ics a partir de la web de la FAN.
// 1) Calendari de natació (API pública del calendari de fan.ad).
// 2) Normatives de natació (fan.ad/normatives-i-circulars): llegeix els PDF amb pdftotext
//    i en treu les dates d'obertura i tancament d'inscripcions (Clupik / Leverade)
//    i el programa de proves (quines proves pot nedar cada any de naixement i sexe, i els límits).
// Ús: node scripts/update-fan.js [carpeta-sortida]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const E=require('./fan-estat.js');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {calParse,calMateixa,fanFetchAll,fanDecode,fanSeasonStart}=require(path.join(OUT,'fan.js'));
const CAL_PAGE='https://fan.ad/calendari/';
const NORM_PAGE='https://fan.ad/normatives-i-circulars/';
const UA={headers:{'User-Agent':'CNE-app-calendari/1.0'}};

const DATE=/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/g;
const iso=(d,m,y)=>{y=Number(y);if(y<100)y+=2000;return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`};
const datesIn=line=>[...line.matchAll(DATE)].map(m=>iso(m[1],m[2],m[3]));
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const text=h=>fanDecode(String(h||'').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();

// Normatives de natació de competició de la pàgina de normatives (sense artística, waterpolo, màsters, econòmica ni llicències).
function normativeLinks(html){
  const out=[];let section='';
  const re=/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>|<a\s[^>]*href=["']([^"']+\.pdf)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for(const m of html.matchAll(re)){
    if(m[1]){section=fold(text(m[2]));continue}
    const label=text(m[4]),f=fold(label);
    if(!/natacio/.test(section)||/artistica|waterpolo|master/.test(section))continue;
    if(!/^normativa/.test(f)||/economica|llicencies/.test(f))continue;
    out.push({label,url:fanDecode(m[3])});
  }
  return out;
}

// Dates d'inscripció dins el text d'una normativa.
function extractDeadlines(txt){
  const lines=txt.split(/\r?\n/),out=[];
  const platform=/leverade/i.test(txt)?'Leverade (Clupik)':'Clupik';
  // a) Taula de jornades: DATA ... APERTURA  DATA LÍMIT ... (lliga catalana / andorrana)
  if(/apertura/i.test(txt)&&/l[ií]mit/i.test(txt)){
    for(const l of lines){const t=l.trim();const ds=datesIn(t);if(ds.length>=3&&/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(t)&&ds[1]<ds[0]&&ds[2]<ds[0]&&ds[1]<=ds[2])out.push({comp:ds[0],open:ds[1],close:ds[2],platform})}
  }
  // b) Files «Obertura Clupik» / «Tancament Clupik» amb una fila de dates de jornada a sobre.
  const rowOf=re=>lines.findIndex(l=>re.test(l));
  const iClose=rowOf(/tancament\s+(clupik|leverade)/i),iOpen=rowOf(/obertura\s+(clupik|leverade)/i);
  if(iClose>=0){
    const close=datesIn(lines[iClose]),open=iOpen>=0?datesIn(lines[iOpen]):[];
    let comps=[];
    for(let k=Math.min(iClose,iOpen>=0?iOpen:iClose)-1;k>=0&&k>=iClose-6;k--){const ds=datesIn(lines[k]);if(ds.length===close.length&&lines[k].replace(DATE,'').trim().length<5){comps=ds;break}}
    if(!comps.length&&close.length===1){const dl=lines.find(l=>/^\s*data\b/i.test(l)&&datesIn(l).length);if(dl)comps=[datesIn(dl)[0]]}
    close.forEach((c,k)=>{if(comps[k])out.push({comp:comps[k],open:open[k]||'',close:c,platform})});
  }
  // Una sola entrada per data de competició.
  const seen=new Map();out.forEach(d=>{if(!seen.has(d.comp))seen.set(d.comp,d)});return [...seen.values()];
}

// Programa de proves de la normativa: quines proves pot nedar cada any de naixement i sexe.
// Anys de naixement de cada categoria per a una temporada que comença l'any Y.
function catYears(cat,Y){const c=fold(cat);
  if(/^preb/.test(c))return [Y-8,Y-7];if(/^benj/.test(c))return [Y-10,Y-9];if(/^alev/.test(c))return [Y-12,Y-11];
  if(/^inf/.test(c))return [Y-14,Y-13];if(/^jun/.test(c))return [Y-17,Y-15];if(/^abs/.test(c))return [null,Y-18];if(/^master/.test(c))return [null,Y-25];return null}
const STROKES=[[/lliure|crol/,'Lliure'],[/esquena/,'Esquena'],[/braca/,'Braça'],[/papallona|dofi/,'Papallona'],[/estils/,'Estils']];
const strokeOf=s=>{const f=fold(s);for(const [re,v] of STROKES)if(re.test(f))return v;return ''};
const sexOf=s=>{const f=fold(s);return /^(f|fem)/.test(f)?'F':/^(m$|masc)/.test(f)?'M':'X'};
function parseEvent(name){const m=name.match(/^(?:(\d+)\s*x\s*)?(\d+)\s*m\.?\s*(.*)$/i);if(!m)return null;
  return {relay:!!m[1],legs:m[1]?Number(m[1]):1,dist:Number(m[2]),stroke:strokeOf(m[3]),name:name.replace(/\s+/g,' ').replace(/(\d)m\.\s*/,'$1 m ').trim()}}
// «2016/2017 + 2012-2013 i anteriors + Benjamina» → rangs [min,max] (min null = i anteriors)
function yearRanges(spec,Y){const out=[];
  for(let part of spec.split('+').map(s=>s.trim()).filter(Boolean)){
    const ant=/anteriors|ant\b/i.test(part),ys=(part.match(/\b(19|20)\d{2}\b/g)||[]).map(Number);
    if(ys.length){out.push([ant?null:Math.min(...ys),Math.max(...ys)]);continue}
    const r=catYears(part,Y);if(r)out.push(r)}
  return out}
const seasonY=dateIso=>{const [y,m]=dateIso.split('-').map(Number);return m>=8?y:y-1};
function lastJornadaDate(lines,i){for(let k=i;k>=0;k--){if(/jornada/i.test(lines[k])){const d=datesIn(lines[k]);if(d.length)return d[0]}}return ''}
function extractProgram(txt){
  const lines=txt.split(/\r?\n/),byComp=new Map();
  const dataLine=lines.find(l=>/^\s*data\s*:/i.test(l)&&datesIn(l).length);const single=dataLine?datesIn(dataLine)[0]:'';
  const add=(comp,ev)=>{if(!comp)return;if(!byComp.has(comp))byComp.set(comp,[]);const a=byComp.get(comp);if(!a.some(x=>x.n===ev.n&&x.name===ev.name&&x.sex===ev.sex))a.push(ev)};
  let cols=null;const taula=[];// capçalera de columnes amb X
  lines.forEach((l,i)=>{
    // a) Format llista: nº  Prova  Sexe  Categoria  Any naixement  Tipus
    let m=l.match(/^\s*(\d{1,2})\s+((?:\d+\s*x\s*)?\d+\s*m\.?\s*[A-Za-zÀ-ÿ]+)\s+(Femen\S*|Mascul\S*|Conjunt\S*|Mixt\S*|MIX)\s+(.+?)\s{2,}(.+?)\s{2,}(\S.*)$/i);
    if(m){const comp=lastJornadaDate(lines,i)||single;const ev=parseEvent(m[2]);if(!ev||!comp)return;
      const Y=seasonY(comp);add(comp,{n:Number(m[1]),...ev,sex:sexOf(m[3]),cats:m[4].trim(),years:yearRanges(m[5],Y),kind:m[6].trim()});return}
    // b) Format taula amb X per categoria o per any
    const toks=[...l.matchAll(/\S+/g)];
    const isHead=toks.length>=3&&toks.filter(t=>/^(abs|jun|inf|alev|benj|preb|m[aà]ster|(19|20)\d{2})$/i.test(t[0])).length>=3;
    if(isHead){const hs=toks.filter(t=>/^(abs|jun|inf|alev|benj|preb|m[aà]ster|(19|20)\d{2})$/i.test(t[0]));cols=hs.map(t=>({label:t[0],c:t.index+t[0].length/2}));return}
    if(!cols)return;
    m=l.match(/^\s*(\d{1,2})\s+(.+?)\s{2,}(Fem\S*|Masc\S*|F|M|MIX|Mixt\S*|Conjunt\S*)\s+(X.*)$/i);
    if(!m)return;const ev=parseEvent(m[2]);if(!ev)return;
    const comp=lastJornadaDate(lines,i)||single;if(!comp)return;const Y=seasonY(comp);
    const xs=[...l.matchAll(/X/g)].map(x=>x.index).filter(p=>p>l.indexOf(m[4])-1);
    taula.push({cols,comp,Y,xs,ev:{n:Number(m[1]),...ev,sex:sexOf(m[3]),kind:ev.relay?'Relleu':''}});
  });
  // En una taula per anys les X no queden sempre sota l'any (el PDF les desplaça). Si les files amb una sola X formen tantes columnes
  // com la capçalera, manen les X; una fila plena va a tots els anys. Si no, compta la capçalera més propera.
  for(const cs of new Set(taula.map(t=>t.cols))){const T=taula.filter(t=>t.cols===cs),pos=[];
    if(cs.every(c=>/^\d{4}$/.test(c.label)))for(const p of T.filter(t=>t.xs.length===1).map(t=>t.xs[0]).sort((a,b)=>a-b))if(!pos.length||p-pos.at(-1)>2)pos.push(p);
    const prop=(l,p)=>l.reduce((b,c)=>Math.abs(c.c-p)<Math.abs(b.c-p)?c:b).label,guia=pos.length===cs.length?cs.map((c,i)=>({label:c.label,c:pos[i]})):cs;
    for(const t of T){const picked=t.xs.length===cs.length?cs.map(c=>c.label):[...new Set(t.xs.map(p=>prop(guia,p)))];
      const years=picked.map(lb=>/^\d{4}$/.test(lb)?[Number(lb),Number(lb)]:catYears(lb,t.Y)).filter(Boolean);add(t.comp,{...t.ev,cats:picked.join(', '),years})}}
  return byComp;
}
// Límits de proves per nedador (frases de la normativa).
function extractLimits(txt){
  const lines=txt.split(/\r?\n/),out=[];let cat='';
  lines.forEach((l,i)=>{let t=l.trim();if(/^(PREBENJAMINA|BENJAMINA|ALEVINA|INFANTIL|J[UÚ]NIOR|ABSOLUTA|M[AÀ]STER)$/i.test(t)){cat=t[0]+t.slice(1).toLowerCase();return}
    if(/^[0-9.]+\s+[A-ZÀ-Ú ]{4,}$/.test(t)||/^[A-ZÀ-Ú ]{6,}$/.test(t))cat='';
    if(/(m[aà]xim|l[ií]mit)\s+de\s+(\d+\s+)?proves|l[ií]mit de proves|no hi ha l[ií]mit de participaci/i.test(t)){if(!/[.:]$/.test(t)&&lines[i+1]&&lines[i+1].trim())t+=' '+lines[i+1].trim();const s=(cat?cat+': ':'')+t.replace(/\s+/g,' ');if(!out.includes(s))out.push(s)}});
  return out}

function pdfText(buf){
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'fan-')),'n.pdf');fs.writeFileSync(f,buf);
  return execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8',maxBuffer:32*1024*1024});
}

// Tria l'esdeveniment de natació d'una data (si n'hi ha més d'un, el que comparteix més paraules amb la normativa).
// Primer les dates exactes; després, amb un dia de marge, només els esdeveniments encara lliures.
function pickEvent(events,comp,label,near){
  const close=(a,b)=>Math.abs((new Date(a)-new Date(b))/864e5)<=1;
  const cands=events.filter(e=>near?close(e.start,comp):e.start<=comp&&comp<=(e.end||e.start));if(!cands.length)return null;
  const words=fold(label).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!['normativa','2026','2027'].includes(w));
  const score=e=>words.filter(w=>fold(e.title).includes(w)).length;
  return cands.sort((a,b)=>score(b)-score(a))[0];
}
function addNormLink(e,src){if(!e.links.some(l=>l.url===src.url)){e.links=e.links.filter(l=>l.kind!=='normativa');e.links.unshift({label:src.label,url:src.url,kind:'normativa',kindName:'Normativa'})}}
function attach(events,deadlines,programs){
  for(const near of [false,true]){
    for(const d of deadlines){if(d.done)continue;const e=pickEvent(events,d.comp,d.source.label,near);if(!e||(near&&e.deadline))continue;d.done=1;
      e.deadline={open:d.open,close:d.close,platform:d.platform,source:d.source.label,sourceUrl:d.source.url};addNormLink(e,d.source)}
    for(const p of programs){if(p.done)continue;const e=pickEvent(events,p.comp,p.source.label,near);if(!e||e.program)continue;p.done=1;
      e.program={events:p.events,limits:p.limits,source:p.source.label,sourceUrl:p.source.url};addNormLink(e,p.source)}
  }
}

const icsEsc=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
const icsDate=d=>d.replace(/-/g,'');
const nextDay=d=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+1);return t.toISOString().slice(0,10)};
function buildIcs(events,stamp){
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CNE//Inscripcions FAN//CA','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:CNE · Inscripcions FAN','X-WR-TIMEZONE:Europe/Andorra','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H'];
  for(const e of events){if(!e.deadline)continue;const d=e.deadline;
    L.push('BEGIN:VEVENT',`UID:${e.id}-inscripcions@cne-piscina`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${icsDate(d.close)}`,`DTEND;VALUE=DATE:${icsDate(nextDay(d.close))}`,
      `SUMMARY:${icsEsc('Tanquen inscripcions '+d.platform.split(' ')[0]+': '+e.title)}`,
      `DESCRIPTION:${icsEsc(`Competició: ${e.title} (${e.start.split('-').reverse().join('/')})\nTancament d'inscripcions: ${d.close.split('-').reverse().join('/')}\nFont: ${d.source}\n${d.sourceUrl}`)}`,
      `URL:${e.url}`,'TRANSP:TRANSPARENT',
      'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${icsEsc('Queden 3 dies per tancar les inscripcions: '+e.title)}`,'TRIGGER:-P2DT15H','END:VALARM',
      'END:VEVENT');}
  L.push('END:VCALENDAR');return L.map(l=>l.length>74?l.match(/.{1,74}/g).join('\r\n '):l).join('\r\n')+'\r\n';
}

(async()=>{
  // L'API del calendari de vegades falla des dels servidors de GitHub: es reintenta i, si continua fallant,
  // es fa servir la darrera còpia (fan-data.js) perquè la resta (normatives, resultats, sèries) s'actualitzi igualment.
  let events=null,calVell=false;const fallades=[];
  let abans={};try{const s=fs.readFileSync(path.join(OUT,'fan-data.js'),'utf8');abans=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))}catch{}
  for(let k=0;k<4&&!events;k++){
    try{events=await fanFetchAll((u,o)=>fetch(u,{...o,...UA}),fanSeasonStart())}
    catch(err){console.warn(`Calendari FAN, intent ${k+1}: ${err.message}`);if(k<3)await new Promise(ok=>setTimeout(ok,[10,30,60][k]*1000))}
  }
  if(!events){
    if(!abans.events?.length)throw new Error('No s’ha pogut llegir el calendari de la FAN ni la còpia anterior');
    fallades.push('calendari web');events=abans.events.map(e=>{const {deadline,program,...rest}=e;return rest});
    console.warn(`Es fa servir la còpia anterior del calendari (${events.length} competicions).`);
  }
  else if(!E.lecturaBona(events,abans.events)){console.warn(`Només ${events.length} competicions (abans ${abans.events.length}): es conserva l'anterior.`);fallades.push('calendari web');events=abans.events.map(e=>{const {deadline,program,...rest}=e;return rest})}
  let html='';try{html=await (await fetch(NORM_PAGE,UA)).text()}catch(err){console.warn('Normatives: '+err.message)}
  const norms=normativeLinks(html);const deadlines=[],programs=[];let falla=!norms.length;
  for(const n of norms){
    try{let buf;for(let k=0;k<3&&!buf;k++){const r=await fetch(n.url,UA);const b=r.ok?Buffer.from(await r.arrayBuffer()):null;if(b&&b.slice(0,5).toString()==='%PDF-')buf=b;else if(k<2)await new Promise(ok=>setTimeout(ok,3000));else throw new Error(r.ok?'no és un PDF':r.status)}const t=pdfText(buf);
      const ds=extractDeadlines(t);ds.forEach(d=>deadlines.push({...d,source:n}));
      const pr=extractProgram(t),lim=extractLimits(t);for(const [comp,evs] of pr)programs.push({comp,events:evs,limits:lim,source:n});
      console.log(`${n.label}: ${ds.length} terminis, ${pr.size} programes de proves`);}
    catch(err){falla=true;console.warn(`No s'ha pogut llegir ${n.label}: ${err.message}`)}
  }
  attach(events,deadlines,programs);if(falla)fallades.push('normatives');
  // De vegades la web de la FAN bloqueja els servidors de GitHub. Llavors es conserven els terminis i les proves que ja teníem.
  if(falla){let n=0;for(const e of events){const v=abans.events?.find(x=>x.id===e.id);if(!v)continue;
    if(!e.deadline&&v.deadline){e.deadline=v.deadline;n++}if(!e.program&&v.program){e.program=v.program;n++}}
    console.warn(`No s'han pogut llegir totes les normatives: es conserven ${n} dades de l'última lectura.`)}
  // Calendari de tota la temporada (PDF). Si no es pot llegir bé, es conserva el que ja hi havia.
  let calendar=null;
  try{const pg=await (await fetch(CAL_PAGE,UA)).text(),u=[...pg.matchAll(/href="([^"]+\.pdf)"/gi)].map(m=>m[1]).find(x=>/calendari/i.test(x)&&!/art[ií]stica|waterpolo/i.test(x));if(!u)throw new Error('no hi ha cap PDF');
    const r=await fetch(u,UA);if(!r.ok)throw new Error(r.status);const c=calParse(pdfText(Buffer.from(await r.arrayBuffer())));if(c.rows.length<15)throw new Error(`només s'hi han llegit ${c.rows.length} competicions`);calendar={url:u,...c}}
  catch(err){console.warn(`Calendari anual de la FAN: ${err.message}. Es conserva l'anterior.`);calVell=true;calendar=abans.calendar||null}
  // Jornades que tenen normativa però encara no són al calendari web (p. ex. la Lliga Base): el programa va a la fila del calendari anual.
  calendar=E.programes(calendar,abans.calendar,programs,falla,c=>events.some(e=>calMateixa(c,e)));if(calVell)fallades.push('calendari anual');
  const today=new Date().toISOString().slice(0,10);
  // Només s'escriu el que ha canviat de debò: cada escriptura és un commit i una publicació de la web.
  const fD=path.join(OUT,'fan-data.js'),fI=path.join(OUT,'inscripcions.ics'),fE=path.join(OUT,'fan-estat.js'),ara=new Date().toISOString().slice(0,16)+':00Z';
  const haCanviat=!E.igual({e:events,c:calendar},{e:abans.events,c:abans.calendar}),nous=haCanviat?E.canvis(abans,{events,calendar},today):[];
  if(haCanviat)fs.writeFileSync(fD,`// Còpia del calendari de natació de la FAN, amb els terminis d'inscripció de les normatives.\n// Generat per scripts/update-fan.js el ${today}. No l'editis a mà.\nconst FAN_SNAPSHOT=${JSON.stringify({checked:today,events,calendar})};\n`);
  const senseSegell=t=>t.replace(/DTSTAMP:\w+/g,''),ics=buildIcs(events,new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''));let vell='';try{vell=fs.readFileSync(fI,'utf8')}catch{}
  if(senseSegell(ics)!==senseSegell(vell))fs.writeFileSync(fI,ics);
  let ant={};try{const t=fs.readFileSync(fE,'utf8');ant=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch{}
  const r=E.estat(ant,{ara,fallades,haCanviat,nous,avui:today});
  if(r.desa)fs.writeFileSync(fE,`// Estat de la lectura del calendari de la FAN (scripts/update-fan.js). No l'editis a mà.\nconst FAN_ESTAT=${JSON.stringify(r.e)};\n`);
  console.log(`${haCanviat?`Hi ha canvis (${nous.length} per revisar)`:'Sense canvis al calendari'}${fallades.length?` · no s'ha pogut llegir: ${fallades.join(', ')}`:''}.`);
  console.log(`${events.length} competicions, ${events.filter(e=>e.deadline).length} amb termini d'inscripció, ${events.filter(e=>e.program).length} amb programa de proves.`);
})().catch(e=>{console.error(e);process.exit(1)});
