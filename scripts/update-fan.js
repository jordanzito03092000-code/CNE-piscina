#!/usr/bin/env node
// Actualitza fan-data.js i inscripcions.ics a partir de la web de la FAN.
// 1) Calendari de natació (API pública del calendari de fan.ad).
// 2) Normatives de natació (fan.ad/normatives-i-circulars): llegeix els PDF amb pdftotext
//    i en treu les dates d'obertura i tancament d'inscripcions (Clupik / Leverade).
// Ús: node scripts/update-fan.js [carpeta-sortida]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {fanFetchAll,fanDecode,fanSeasonStart}=require(path.join(OUT,'fan.js'));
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

function pdfText(buf){
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'fan-')),'n.pdf');fs.writeFileSync(f,buf);
  return execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8',maxBuffer:32*1024*1024});
}

// Assigna cada termini a l'esdeveniment de natació d'aquell dia (si n'hi ha més d'un, el que comparteix més paraules amb la normativa).
function attach(events,deadlines){
  for(const d of deadlines){
    const cands=events.filter(e=>e.start<=d.comp&&d.comp<=(e.end||e.start));if(!cands.length)continue;
    const words=fold(d.source.label).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!['normativa','2026','2027'].includes(w));
    const score=e=>words.filter(w=>fold(e.title).includes(w)).length;
    const e=cands.sort((a,b)=>score(b)-score(a))[0];
    e.deadline={open:d.open,close:d.close,platform:d.platform,source:d.source.label,sourceUrl:d.source.url};
    if(!e.links.some(l=>l.url===d.source.url)){e.links=e.links.filter(l=>l.kind!=='normativa');e.links.unshift({label:d.source.label,url:d.source.url,kind:'normativa',kindName:'Normativa'})}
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
  const events=await fanFetchAll((u,o)=>fetch(u,{...o,...UA}),fanSeasonStart());
  const html=await (await fetch(NORM_PAGE,UA)).text();
  const norms=normativeLinks(html);const deadlines=[];
  for(const n of norms){
    try{const r=await fetch(n.url,UA);if(!r.ok)throw new Error(r.status);const t=pdfText(Buffer.from(await r.arrayBuffer()));
      const ds=extractDeadlines(t);ds.forEach(d=>deadlines.push({...d,source:n}));console.log(`${n.label}: ${ds.length} terminis`);}
    catch(err){console.warn(`No s'ha pogut llegir ${n.label}: ${err.message}`)}
  }
  attach(events,deadlines);
  const today=new Date().toISOString().slice(0,10);
  fs.writeFileSync(path.join(OUT,'fan-data.js'),`// Còpia del calendari de natació de la FAN, amb els terminis d'inscripció de les normatives.\n// Generat per scripts/update-fan.js el ${today}. No l'editis a mà.\nconst FAN_SNAPSHOT=${JSON.stringify({checked:today,events})};\n`);
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  fs.writeFileSync(path.join(OUT,'inscripcions.ics'),buildIcs(events,stamp));
  console.log(`${events.length} competicions, ${events.filter(e=>e.deadline).length} amb termini d'inscripció.`);
})().catch(e=>{console.error(e);process.exit(1)});
