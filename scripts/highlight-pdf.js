// Marca en groc (com un retolador) les files del club dins un PDF de sèries / llistat de sortida.
// Posicions de les paraules: pdftotext -bbox-layout (poppler). Dibuix: pdf-lib (scripts/vendor, llicència MIT).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {PDFDocument,rgb,BlendMode}=require('./vendor/pdf-lib.min.js');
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
async function highlightPdf(buf){
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'hl-')),'in.pdf');fs.writeFileSync(f,buf);
  const rows=clubRows(f);if(!rows.length)return {buf,rows:0};
  const doc=await PDFDocument.load(buf);const pages=doc.getPages();
  for(const r of rows){const p=pages[r.page];if(!p)continue;const {height}=p.getSize();
    p.drawRectangle({x:r.x0-3,y:height-r.y1-1.5,width:r.x1-r.x0+6,height:r.y1-r.y0+3,color:rgb(1,0.86,0.2),opacity:0.55,blendMode:BlendMode.Multiply})}
  return {buf:Buffer.from(await doc.save()),rows:rows.length};
}
module.exports={highlightPdf,clubRows};
if(require.main===module)(async()=>{const r=await highlightPdf(fs.readFileSync(process.argv[2]));fs.writeFileSync(process.argv[3],r.buf);console.log(r.rows,'files marcades')})();
