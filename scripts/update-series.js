#!/usr/bin/env node
// Sèries, llistats de sortida i llistats d'inscrits de les competicions de la FAN.
// Per a cada competició recent o propera (des de fa 21 dies), baixa els PDF que la FAN enllaça al calendari,
// en fa una còpia (per obrir-los o desar-los des de l'app, també sense cobertura) i llegeix
// les proves (hora, sèries i inscrits) i les files dels nedadors del club (sèrie, carril i temps d'inscripció).
// Tot va a .privat/ i d'aquí a Supabase (scripts/privat.js): porta noms de menors i no pot anar al repositori.
// Ús: node scripts/update-series.js [carpeta-de-l'app]   (després de update-fan.js)
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{execFileSync}=require('child_process');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {parseSeries}=require('./series-parse.js');
const {highlightPdf}=require('./highlight-pdf.js');
const HL=2; // versió del marcat en groc de les files del club (si canvia, es tornen a generar les còpies)
const P=require('./results-parse.js');
const PRIV=process.env.CNE_PRIVAT||path.join(OUT,'.privat'),DIR=path.join(PRIV,'series');
const UA={headers:{'User-Agent':'CNE-app-series/1.0'}};
const KINDS=['series','sortida','inscrits'];
const KEEP_DAYS=21;
const today=new Date().toISOString().slice(0,10);
const addDays=(iso,n)=>new Date(Date.parse(iso)+n*864e5).toISOString().slice(0,10);

function readJs(file,name){try{const s=fs.readFileSync(file,'utf8');return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))}catch{return null}}
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
// Nedador dels resultats (mateixa identitat que la pestanya Resultats): cognoms + inicial + any, amb 1-2 lletres d'errada.
function matcher(rd){const list=(rd?.swimmers||[]);
  return (name,yb)=>{const k=P.swimmerKey(name,yb);const ex=list.find(s=>s.key===k);if(ex)return ex.id;
    const [sa,ia,ya]=k.split('|');const near=list.find(s=>{const [sb,ib,yb2]=s.key.split('|');return ya===yb2&&ia===ib&&Math.abs(sa.length-sb.length)<=2&&lev(sa,sb)<=2});return near?near.id:null}}
// Baixes del club: no surten a les files del club ni al resum (mateix id que update-results.js; llista a Supabase).
const readJson=n=>{try{return JSON.parse(fs.readFileSync(path.join(PRIV,n),'utf8'))}catch{return null}};
const BAIXES=readJson('baixes.json')||[];
const DESATS=new Set(readJson('fitxers.json')||[]); // PDF que ja són a Supabase: només es pugen els nous o canviats
const isGone=(name,yb)=>BAIXES.includes(P.fold(P.swimmerKey(name,yb)).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
const safeName=url=>decodeURIComponent(url.split('/').pop().split('?')[0]).replace(/[^\w.-]+/g,'_').replace(/^_+/,'');

async function download(url){
  for(let k=0;k<3;k++){const r=await fetch(encodeURI(decodeURI(url)),UA).catch(()=>null);const b=r&&r.ok?Buffer.from(await r.arrayBuffer()):null;
    if(b&&b.slice(0,5).toString()==='%PDF-')return b;await new Promise(ok=>setTimeout(ok,3000))}
  throw new Error('no s’ha pogut baixar');
}
function pdfText(buf){const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'ser-')),'s.pdf');fs.writeFileSync(f,buf);return execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8',maxBuffer:64*1024*1024})}

async function main(){
  const fan=readJs(path.join(OUT,'fan-data.js'));if(!fan)throw new Error('Falta fan-data.js (cal executar abans update-fan.js)');
  const rd=readJson('resultats.json');const sid=matcher(rd);
  const prev=readJson('series.json')||{docs:[]};
  const from=addDays(today,-KEEP_DAYS);
  const docs=[];
  for(const e of fan.events){
    if((e.end||e.start)<from)continue;
    for(const l of e.links.filter(l=>KINDS.includes(l.kind))){
      const old=prev.docs.find(d=>d.url===l.url&&d.ev===e.id);
      try{
        const buf=await download(l.url);const hash=crypto.createHash('sha1').update(buf).digest('hex').slice(0,12);
        const file='series/'+safeName(l.url);fs.mkdirSync(DIR,{recursive:true});
        // Còpia per a l'app amb les files del club marcades en groc (el PDF original queda a la FAN).
        const p=parseSeries(pdfText(buf));
        const club=p.club.filter(r=>r.relay||!isGone(r.name,r.yb)).map(r=>({...r,nm:r.relay?r.name:P.displayName(r.name),sid:r.relay?null:sid(r.name,r.yb)}));
        let kb=old?.kb,hlRows=old?.hlRows||0,summaryPages=old?.summaryPages||0;
        if(!DESATS.has(path.basename(file))||old?.hash!==hash||old?.hl!==HL){
          // Les sèries i els llistats de sortida porten al principi una pàgina de resum dels nedadors del club.
          const summary=l.kind==='inscrits'?null:{meet:p.meet||e.title,city:p.city||e.city,date:p.date||e.start,club:'C.N. Escaldes',events:p.events,rows:club};
          let out=buf;try{const r=await highlightPdf(buf,summary);out=r.buf;hlRows=r.rows;summaryPages=r.summaryPages}catch(err){console.warn('No s’ha pogut marcar',l.url,err.message);hlRows=0;summaryPages=0}
          fs.writeFileSync(path.join(DIR,path.basename(file)),out);kb=Math.round(out.length/1024)}
        docs.push({ev:e.id,title:e.title,date:e.start,kind:l.kind,label:l.label,url:l.url,file,hash,hl:HL,hlRows,summaryPages,kb,
          first:old?.first||today,changed:old&&old.hash===hash?old.changed:today,meet:p.meet,city:p.city,events:p.events,club});
        console.log(`${e.title} · ${l.label}: ${p.events.length} proves, ${p.events.reduce((a,x)=>a+x.entries,0)} inscripcions, ${club.length} del club`);
      }catch(err){console.warn('No s’ha pogut llegir',l.url,err.message);if(old)docs.push(old)}
    }
  }
  // Esborra les còpies de PDF que ja no fan falta (competicions de fa més de 21 dies).
  const keep=new Set(docs.map(d=>path.basename(d.file)));
  if(fs.existsSync(DIR))for(const f of fs.readdirSync(DIR))if(!keep.has(f))fs.unlinkSync(path.join(DIR,f));
  const data={checked:today,club:'C.N. Escaldes',docs};
  fs.mkdirSync(PRIV,{recursive:true});fs.writeFileSync(path.join(PRIV,'series.json'),JSON.stringify(data));
  console.log(`Sèries: ${docs.length} documents.`);
}
main().catch(e=>{console.error(e);process.exit(1)});
