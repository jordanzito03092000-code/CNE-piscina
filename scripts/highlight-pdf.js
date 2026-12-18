// Marca en groc (com un retolador) les files del club dins un PDF de sèries / llistat de sortida.
// Posicions de les paraules: pdftotext -bbox-layout (poppler). Dibuix: pdf-lib (scripts/vendor, llicència MIT).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {PDFDocument,rgb,BlendMode,StandardFonts}=require('./vendor/pdf-lib.min.js');
const CLUB_RE=/C\.?\s?N\.?\s*Escaldes/i;

// Files del text on surt el club: [{page, x0, y0, x1, y1}] en punts, origen a dalt a l'esquerra.
function clubRows(pdfFile){
  const html=execFileSync('pdftotext',['-bbox-layout',pdfFile,'-'],{encoding:'utf8',maxBuffer:128*1024*1024});
  const out=[];let page=-1;
  for(const pg of html.split(/<page\b/).slice(1)){page++;
    const words=[...pg.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)].map(m=>({x0:+m[1],y0:+m[2],x1:+m[3],y1:+m[4],t:m[5].replace(/&amp;/g,'&')}));
    const rows=[];for(const w of words.sort((a,b)=>a.y0-b.y0||a.x0-b.x0)){const r=rows.find(r=>Math.abs(r.y0-w.y0)<2);if(r)r.w.push(w);else rows.push({y0:w.y0,w:[w]})}
    for(const r of rows){const ws=r.w.sort((a,b)=>a.x0-b.x0);const text=ws.map(w=>w.t).join(' ');if(!CLUB_RE.test(text))continue;
      out.push({page,x0:Math.min(...ws.map(w=>w.x0)),y0:Math.min(...ws.map(w=>w.y0)),x1:Math.max(...ws.map(w=>w.x1)),y1:Math.max(...ws.map(w=>w.y1))})}
  }
  return out;
}
// Pàgina(es) de resum al principi: tots els nedadors del club amb prova, hora, sèrie, carril i temps d'inscripció.
// summary={meet, city, date, club:'C.N. Escaldes', events:[{n,name,time}], rows:[{n,heat,lane,nm,yb,entry,relay}]}
async function addSummary(doc,summary){
  const font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const safe=t=>String(t??'').replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2019\u00B7]/g,'');
  const W=595.28,H=841.89,M=40;const evOf=n=>summary.events.find(e=>e.n===n)||{name:'',time:''};
  const ind=summary.rows.filter(r=>!r.relay),rel=summary.rows.filter(r=>r.relay);
  const by=new Map();for(const r of ind){const k=r.nm+'|'+r.yb;(by.get(k)||by.set(k,[]).get(k)).push(r)}
  const people=[...by.entries()].sort((a,b)=>a[0].localeCompare(b[0],'ca'));
  const cols=[{t:'Nedador',x:M},{t:'Any',x:M+168},{t:'Prova',x:M+196},{t:'Hora',x:M+352},{t:'Sèrie',x:M+386},{t:'Carril',x:M+420},{t:'Inscripció',x:M+458}];
  const lines=[];
  for(const [,rs] of people){rs.sort((a,b)=>a.n-b.n);rs.forEach((r,i)=>lines.push({first:i===0,r,name:r.nm,yb:r.yb}))}
  if(rel.length){lines.push({section:'Relleus'});rel.sort((a,b)=>a.n-b.n).forEach(r=>lines.push({first:true,r,name:r.nm,yb:''}))}
  const LH=14.5;let page=null,y=0,pageNo=0,shade=false;const pages=[];
  const newPage=()=>{page=doc.insertPage(pageNo,[W,H]);pageNo++;pages.push(page);y=H-M;
    page.drawText(safe(`Resum del ${summary.club}`),{x:M,y,size:16,font:bold,color:rgb(0.04,0.16,0.36)});y-=18;
    page.drawText(safe([summary.meet,summary.city,summary.date&&summary.date.split('-').reverse().join('/')].filter(Boolean).join(' · ')),{x:M,y,size:10,font,color:rgb(0.3,0.3,0.3)});y-=14;
    page.drawText(safe(`${people.length} nedadors · ${ind.length} proves individuals${rel.length?` · ${rel.length} relleus`:''}. Les files del club també surten marcades en groc a les sèries.`),{x:M,y,size:9,font,color:rgb(0.3,0.3,0.3)});y-=20;
    for(const c of cols)page.drawText(safe(c.t),{x:c.x,y,size:9,font:bold});y-=4;
    page.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:0.8,color:rgb(0.2,0.2,0.2)});y-=LH-2};
  newPage();
  for(const l of lines){
    if(y<M+20){newPage()}
    if(l.section){y-=4;page.drawText(safe(l.section),{x:M,y,size:10,font:bold});y-=LH;continue}
    if(l.first){shade=!shade;if(!l.r.relay)page.drawLine({start:{x:M,y:y+LH-3.5},end:{x:W-M,y:y+LH-3.5},thickness:0.3,color:rgb(0.75,0.75,0.75)})}
    if(shade)page.drawRectangle({x:M-3,y:y-3.5,width:W-2*M+6,height:LH,color:rgb(0.95,0.96,0.98)});
    const ev=evOf(l.r.n),f=l.first?bold:font;
    const cell=(i,t,fnt=font)=>{let s=safe(t);const max=(cols[i+1]?cols[i+1].x:W-M)-cols[i].x-4;while(s&&fnt.widthOfTextAtSize(s,9.5)>max)s=s.slice(0,-1);page.drawText(s,{x:cols[i].x,y,size:9.5,font:fnt})};
    if(l.first){cell(0,l.name,f);cell(1,l.yb)}
    cell(2,`P${l.r.n}  ${ev.name}`);cell(3,ev.time||'');cell(4,l.r.heat??'');cell(5,l.r.lane??'');cell(6,l.r.entry||'');
    y-=LH;
  }
  pages.forEach((p,i)=>p.drawText(safe(`Resum ${i+1}/${pages.length} · generat per l'app del C.N. Escaldes a partir del PDF de la FAN`),{x:M,y:24,size:7.5,font,color:rgb(0.45,0.45,0.45)}));
  return pages.length;
}
async function highlightPdf(buf,summary){
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'hl-')),'in.pdf');fs.writeFileSync(f,buf);
  const rows=clubRows(f);if(!rows.length&&!summary?.rows?.length)return {buf,rows:0,summaryPages:0};
  const doc=await PDFDocument.load(buf);const pages=doc.getPages();
  for(const r of rows){const p=pages[r.page];if(!p)continue;const {height}=p.getSize();
    p.drawRectangle({x:r.x0-3,y:height-r.y1-1.5,width:r.x1-r.x0+6,height:r.y1-r.y0+3,color:rgb(1,0.86,0.2),opacity:0.55,blendMode:BlendMode.Multiply})}
  const summaryPages=summary?.rows?.length?await addSummary(doc,summary):0;
  return {buf:Buffer.from(await doc.save()),rows:rows.length,summaryPages};
}
module.exports={highlightPdf,clubRows};
if(require.main===module)(async()=>{const r=await highlightPdf(fs.readFileSync(process.argv[2]),process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):null);fs.writeFileSync(process.argv[3],r.buf);console.log(r.rows,'files marcades')})();
