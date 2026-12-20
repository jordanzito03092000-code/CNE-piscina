#!/usr/bin/env node
// Actualitza resultats-data.js amb les marques oficials dels nedadors del club a les competicions de la FAN.
// 1) Pàgina «Resultats i rècords» de fan.ad: PDF de resultats de natació (sense artística).
// 2) Calendari de la FAN: nom de la competició i PDF de sèries (temps d'inscripció de cada nedador).
// Els PDF de més de 30 dies ja llegits no es tornen a baixar (es reaprofiten de resultats-data.js).
// Ús: node scripts/update-results.js [carpeta-sortida]
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {fanFetchAll,fanDecode}=require(path.join(OUT,'fan.js'));
const P=require('./results-parse.js');
const BAIXES=require('./baixes.js');
const PAGE='https://fan.ad/resultats-i-records/';
const UA={headers:{'User-Agent':'CNE-app-resultats/1.0'}};
const FILE=path.join(OUT,'resultats-data.js');
const HISTORY_FROM='2025-08-01';
const today=new Date().toISOString().slice(0,10);
// Temporada (setembre-agost) i categoria oficial per any de naixement (normativa Lligues FCN / Lliga Andorrana).
const seasonEnd=iso=>{const [y,m]=iso.split('-').map(Number);return m>=9?y+1:y};
const SEASON_START=`${seasonEnd(today)-1}-09-01`;
const catOf=(year,iso)=>{const a=seasonEnd(iso)-year;return a<=9?'Prebenjamí':a<=11?'Benjamí':a<=13?'Aleví':a<=15?'Infantil':a<=18?'Júnior':'Absolut'};
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const text=h=>fanDecode(String(h||'').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();

function resultLinks(html){
  const out=[],seen=new Set();
  for(const m of html.matchAll(/<a\s[^>]*href=["']([^"']+\.pdf)["'][^>]*>([\s\S]*?)<\/a>/gi)){
    const url=fanDecode(m[1]).trim(),label=text(m[2]);const t=P.fold(label+' '+url);
    if(seen.has(url)||!/resultat/.test(t)||/figures|artistica|rutines|premiacio/.test(t))continue;
    seen.add(url);out.push({url,label,masters:/(^|[_\s-])ma[_\s]|master/.test(t)});
  }
  return out;
}
function labelDate(label){const m=String(label).match(/^(\d{8,9})/);if(!m)return '';let d=m[1];if(d.length===9)d=d.slice(0,4)+d.slice(5);return `${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}`}
function cleanLabel(label){return String(label).replace(/^\d{6,9}_*/,'').replace(/_?MA_/,'').replace(/RESULTATS?\s*(TOTALS?|Tots_?)?/i,'').replace(/_/g,' ').replace(/\s+/g,' ').trim()}
async function getPdfText(url){
  const r=await fetch(encodeURI(decodeURI(url)),UA);if(!r.ok)throw new Error(r.status+' '+url);
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'res-')),'r.pdf');fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));
  return execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8',maxBuffer:64*1024*1024});
}
// Si el mateix dia hi ha més d'una competició, tria la que comparteix més paraules amb el nom del PDF.
const words=t=>new Set(P.fold(t).replace(/(\d+)\s*(a|ª|j)\b/g,'$1').split(/[^a-z0-9]+/).filter(w=>w.length>0&&!/^(de|la|el|i|resultats?|and|fcn|20\d\d)$/.test(w)));
function pickByWords(near,label){if(near.length<2)return near[0]||null;const lw=words(cleanLabel(label));
  const sc=near.map(e=>[e,[...words(e.title)].filter(w=>lw.has(w)).length]).sort((a,b)=>b[1]-a[1]);return sc[0][1]>sc[1][1]?sc[0][0]:null}
// Distància d'edició (per ajuntar noms amb una errada: SEGONA / SEGOONA).
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function loadPrev(){try{const s=fs.readFileSync(FILE,'utf8');return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))}catch{return null}}

async function main(){
  const prev=loadPrev();
  const html=await (await fetch(PAGE,UA)).text();
  const links=resultLinks(html);
  if(!links.length)throw new Error('No s’ha trobat cap PDF de resultats a '+PAGE);
  let events=[];try{events=await fanFetchAll((u,o)=>fetch(u,{...o,...UA}),HISTORY_FROM)}catch(e){console.warn('Calendari FAN:',e.message)}
  const comps=[],raw=[],seen=[],field=[];
  for(const l of links){
    const old=prev?.comps?.find(c=>c.url===l.url);
    // Reaprofita els resultats antics (ja definitius) i torna a llegir els recents (poden ser provisionals).
    if(old&&daysBetween(old.date,today)>30&&old.date<SEASON_START){comps.push(old);(prev.swimmers||[]).forEach(x=>(x.docs||[]).filter(d=>d.slice(2)===old.id).forEach(d=>seen.push({key:x.key,doc:d,yb:String(x.year).slice(2),ok:(x.okDocs||[]).includes(d),bad:(x.badDocs||[]).includes(d),date:old.date})));prev.marks.filter(m=>m.c===old.id).forEach(m=>raw.push({...m,_old:true}));continue}
    let doc;try{doc=P.parseDoc(await getPdfText(l.url))}catch(e){console.warn('No s’ha pogut llegir',l.url,e.message);if(old){comps.push(old);prev.marks.filter(m=>m.c===old.id).forEach(m=>raw.push({...m,_old:true}))}continue}
    const date=doc.date||labelDate(l.label);if(!date)continue;
    const near=events.filter(e=>e.start<=date&&(e.end||e.start)>=date&&!/internacional|campeonato de espa|world|european/i.test(e.title+' '+e.cats.join(' ')));
    const ev=near.find(e=>e.links.some(k=>k.url===l.url))||pickByWords(near,l.label);
    const title=(ev?ev.title:cleanLabel(l.label))+(l.masters?' · Màsters':'');
    const id=date+'-'+P.fold(title).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
    const comp={id,title,date,city:doc.city||ev?.city||'',url:l.url,masters:l.masters};
    // Temps d'inscripció: PDF de sèries o llistat de sortida de la mateixa competició.
    const entries=new Map();
    for(const e of near)for(const k of e.links.filter(k=>k.kind==='series'||k.kind==='sortida')){
      try{for(const r of P.parseDoc(await getPdfText(k.url),{series:true}).rows){seen.push({key:P.swimmerKey(r.name,r.yb),doc:'S:'+id,yb:r.yb,years:r.years,date});if(r.sec)entries.set(`${P.swimmerKey(r.name,r.yb)}|${r.dist}|${r.stroke}`,r.sec)}}catch(err){console.warn('Sèries',k.url,err.message)}
    }
    comps.push(comp);
    if(date>=SEASON_START)for(const o of doc.others||[])if(o.sex)field.push({...o,date});
    for(const r of doc.rows)seen.push({key:P.swimmerKey(r.name,r.yb),doc:'R:'+id,yb:r.yb,years:r.years,date});
    for(const r of doc.rows){if(!r.time&&r.status!=='DSQ')continue;
      raw.push({c:id,name:r.name,yb:r.yb,sex:r.sex,d:r.dist,st:r.stroke,t:r.sec,pts:r.pts,rank:r.rank,status:r.time?'':r.status,sp:r.splits||null,
        entry:entries.get(`${P.swimmerKey(r.name,r.yb)}|${r.dist}|${r.stroke}`)??null})}
  }
  // Nedadors: un per identitat (cognoms + inicial + any); el nom més complet guanya.
  const sw=new Map();
  const ref=r=>r._old?prev.swimmers.find(s=>s.id===r.s):null;
  for(const r of raw){
    let key,name,year,sex;
    if(r._old){const s=ref(r);if(!s)continue;key=s.key;name=s.raw;year=s.year;sex=s.sex}
    else{const comp=comps.find(c=>c.id===r.c);key=P.swimmerKey(r.name,r.yb);name=r.name;year=P.fullYear(r.yb,Number(comp.date.slice(0,4)));sex=r.sex}
    r._key=key;const s=sw.get(key)||{key,raw:name,year,sexes:{},names:{},n:0};s.n++;s.names[name]=(s.names[name]||0)+1;
    const first=n=>(String(n).split(',')[1]||'').trim();
    const score=n=>(/\./.test(first(n))?0:100)+(n.match(/[^\x00-\x7F]/g)||[]).length+(n===n.toUpperCase()?-50:0);
    const rank=n=>score(n)+(s.names[n]||0)*1000;if(rank(name)>rank(s.raw))s.raw=name;if(sex)s.sexes[sex]=(s.sexes[sex]||0)+1;sw.set(key,s);
  }
  // Ajunta identitats gairebé iguals (mateix any i inicial, cognoms amb 1-2 lletres de diferència) a la més freqüent.
  const alias=new Map();const list=[...sw.values()].sort((a,b)=>b.n-a.n);
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(alias.has(b.key)||alias.has(a.key))continue;
    const [sa,ia,ya]=a.key.split('|'),[sb,ib,yb]=b.key.split('|');
    if(ya===yb&&ia===ib&&Math.abs(sa.length-sb.length)<=2&&lev(sa,sb)<=2){alias.set(b.key,a.key);a.n+=b.n;Object.entries(b.sexes).forEach(([k,v])=>a.sexes[k]=(a.sexes[k]||0)+v);sw.delete(b.key)}}
  raw.forEach(r=>{if(alias.has(r._key))r._key=alias.get(r._key)});
  // Any de naixement confirmat: documents (resultats i sèries) on surt amb aquest any, i proves amb anys admesos que hi encaixen.
  const ev=new Map();
  for(const x of seen){const k=alias.get(x.key)||x.key;if(!sw.has(k))continue;const e=ev.get(k)||{docs:new Set(),ok:new Set(),bad:new Set()};e.docs.add(x.doc);
    const y=P.fullYear(x.yb,Number(String(x.date).slice(0,4)));
    if(x.ok)e.ok.add(x.doc);else if(x.bad)e.bad.add(x.doc);
    else if(x.years){const [a,b]=x.years;if((a==null||y>=a)&&(b==null||y<=b))e.ok.add(x.doc);else e.bad.add(x.doc)}
    ev.set(k,e)}
  const swimmers=[...sw.values()].map(s=>{const sex=Object.entries(s.sexes).sort((a,b)=>b[1]-a[1])[0]?.[0]||s.sex||'';const e=ev.get(s.key)||{docs:new Set(),ok:new Set(),bad:new Set()};
    return {id:P.fold(s.key).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),key:s.key,raw:s.raw,name:P.displayName(s.raw),year:s.year,sex:sex==='X'?'':sex,
      docs:[...e.docs].sort(),okDocs:[...e.ok].sort(),badDocs:[...e.bad].filter(d=>!e.ok.has(d)).sort()}})
    .filter(s=>!BAIXES.includes(s.id)) // baixes del club: fora de l'app
    .sort((a,b)=>a.name.localeCompare(b.name,'ca'));
  const idOf=new Map(swimmers.map(s=>[s.key,s.id]));
  // Una marca per nedador, competició i prova (la millor, si hi ha eliminatòria i final).
  const best=new Map();
  for(const r of raw){const s=idOf.get(r._key);if(!s)continue;const k=`${s}|${r.c}|${r.d}|${r.st}`;const m={c:r.c,s,d:r.d,st:r.st,t:r.t,pts:r.pts??null,rank:r.rank??null,status:r.status||'',entry:r.entry??null};if(r.sp)m.sp=r.sp;
    const o=best.get(k);if(!o||(m.t&&(!o.t||m.t<o.t)))best.set(k,m)}
  const marks=[...best.values()].sort((a,b)=>a.c.localeCompare(b.c));
  const used=new Set(marks.map(m=>m.c));
  const outComps=comps.filter(c=>used.has(c.id)).sort((a,b)=>a.date.localeCompare(b.date));
  // Rànquing de la temporada a les competicions de la FAN: millor temps de cada nedador per prova i sexe,
  // comparat amb els de la mateixa categoria (per any de naixement). Només la temporada en curs.
  const fbest=new Map();
  for(const o of field){const k0=P.swimmerKey(o.name,o.yb);const key=alias.get(k0)||k0;const y=P.fullYear(o.yb,Number(o.date.slice(0,4)));
    const ek=`${o.sex}|${o.dist}|${o.stroke}`;const pk=ek+'#'+key;const cur=fbest.get(pk);if(!cur||o.sec<cur.t)fbest.set(pk,{ek,key,t:o.sec,cat:catOf(y,today)})}
  const groups=new Map();for(const b of fbest.values()){const g=b.ek+'|'+b.cat;(groups.get(g)||groups.set(g,[]).get(g)).push(b)}
  const ranks=[];
  for(const sw of swimmers){for(const b of fbest.values()){if(b.key!==sw.key)continue;const [sx,d,st]=b.ek.split('|');const g=groups.get(b.ek+'|'+b.cat);
    ranks.push({s:sw.id,d:Number(d),st,cat:b.cat,pos:1+g.filter(x=>x.t<b.t).length,n:g.length})}}
  const season=`${seasonEnd(today)-1}-${String(seasonEnd(today)).slice(2)}`;
  const data={checked:today,club:'C.N. Escaldes',pool:'25 m',source:PAGE,comps:outComps,swimmers,marks,ranks:{season,list:ranks},gone:BAIXES};
  fs.writeFileSync(FILE,`// Marques oficials dels nedadors del C.N. Escaldes a les competicions de la FAN (PDF de resultats i de sèries).\n// Generat per scripts/update-results.js el ${today}. No l'editis a mà.\nconst RESULTS_DATA=${JSON.stringify(data)};\nif(typeof module!=='undefined')module.exports=RESULTS_DATA;\n`);
  // Mateixes dades en JSON per a CNE Manager (PC): «Actualitza les fitxes amb la FAN».
  fs.writeFileSync(path.join(OUT,'resultats-data.json'),JSON.stringify(data));
  console.log(`Resultats: ${outComps.length} competicions, ${swimmers.length} nedadors, ${marks.length} marques.`);
}
main().catch(e=>{console.error(e);process.exit(1)});
