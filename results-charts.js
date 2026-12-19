'use strict';
// ——— Gràfics i estadístiques de cada nedador (fitxa a Resultats) ———
// Dos gràfics, un eix cadascun: «General» = punts World Aquatics de cada competició (comparables entre proves)
// i «Per prova» = temps de cada marca d'una prova (més ràpid a dalt). Toca o passa el dit pel gràfic per veure cada punt.

const seasonOf=iso=>{const e=seasonEnd(iso);return `${e-1}-${String(e).slice(2)}`};
// Punts World Aquatics: els del PDF si n'hi ha; si no (marques a mà), 1000 × (temps base / temps)³.
function waPts(m){if(m.pts)return m.pts;const sx=m.sw.sex==='F'?'Dona':m.sw.sex==='M'?'Home':'';const B=sx&&WA_BASE[m.pool]?.[sx]?.[`${m.d} ${m.st}`];return B&&m.t?Math.floor(1000*Math.pow(B/m.t,3)):null}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const nf=(n,d=0)=>n==null?'—':Number(n).toLocaleString('ca',{maximumFractionDigits:d,minimumFractionDigits:d});

// Gràfic de línia en SVG. pts: [{x:'AAAA-MM-DD', y:número, tip:html}]. invert: valors petits a dalt (temps).
function lineChartSVG(pts,{invert=false,fmtY=v=>v,best=null}={}){
 const W=340,H=190,L=46,R=12,T=14,B=28;
 if(!pts.length)return '<p class="empty">Sense dades per al gràfic.</p>';
 const xs=pts.map(p=>D(p.x).getTime()),ys=pts.map(p=>p.y);
 let x0=Math.min(...xs),x1=Math.max(...xs);if(x1-x0<20*864e5){x0-=15*864e5;x1+=15*864e5}
 let y0=Math.min(...ys),y1=Math.max(...ys);const pad=(y1-y0||Math.abs(y1)*.05||1)*.15;y0-=pad;y1+=pad;
 const sx=t=>L+(t-x0)/(x1-x0)*(W-L-R);
 const sy=v=>invert?T+(v-y0)/(y1-y0)*(H-T-B):H-B-(v-y0)/(y1-y0)*(H-T-B);
 // Línies de graella horitzontals (4) i separació de temporada (1 de setembre).
 const raw=(y1-y0)/4,mag=Math.pow(10,Math.floor(Math.log10(raw)));const stp=[1,2,2.5,5,10].map(k=>k*mag).find(k=>k>=raw)||10*mag;
 const ticks=[];for(let v=Math.ceil(y0/stp)*stp;v<=y1;v+=stp)ticks.push(+v.toFixed(6));
 let grid=ticks.map(v=>`<line class="cg" x1="${L}" x2="${W-R}" y1="${sy(v)}" y2="${sy(v)}"/><text class="ct" x="${L-6}" y="${sy(v)+4}" text-anchor="end">${esc(fmtY(v))}</text>`).join('');
 const ya=new Date(x0).getFullYear(),yb=new Date(x1).getFullYear();
 for(let y=ya;y<=yb;y++){const t=new Date(y,8,1).getTime();if(t>x0&&t<x1)grid+=`<line class="cs" x1="${sx(t)}" x2="${sx(t)}" y1="${T}" y2="${H-B}"/><text class="ct" x="${sx(t)+4}" y="${H-B-5}">${y}-${String(y+1).slice(2)}</text>`}
 // Etiquetes de mesos a l'eix X (com a màxim 5).
 const months=[];for(let d=new Date(new Date(x0).getFullYear(),new Date(x0).getMonth()+1,1);d.getTime()<=x1;d=new Date(d.getFullYear(),d.getMonth()+1,1))months.push(d.getTime());
 const step=Math.max(1,Math.ceil(months.length/5));
 const xl=months.filter((_,i)=>i%step===0).map(t=>{const d=new Date(t);return `<text class="ct" x="${sx(t)}" y="${H-8}" text-anchor="middle">${MON3[d.getMonth()]}${d.getMonth()===0?' '+String(d.getFullYear()).slice(2):''}</text>`}).join('');
 const line=pts.map((p,i)=>`${i?'L':'M'}${sx(xs[i]).toFixed(1)},${sy(p.y).toFixed(1)}`).join('');
 const dots=pts.map((p,i)=>`<circle class="cd${best!=null&&i===best?' cb':''}" cx="${sx(xs[i]).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="${best!=null&&i===best?6:4.5}"/>`).join('');
 const bl=best!=null?`<text class="cl" x="${Math.min(sx(xs[best]),W-R-4)}" y="${sy(pts[best].y)+(invert?-11:-11)}" text-anchor="${sx(xs[best])>W-60?'end':'middle'}">${esc(fmtY(pts[best].y))}</text>`:'';
 const data=esc(JSON.stringify(pts.map((p,i)=>({x:+sx(xs[i]).toFixed(1),y:+sy(p.y).toFixed(1),tip:p.tip}))));
 return `<div class="chart" data-pts="${data}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gràfic d'evolució">${grid}${xl}<line class="ca" x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}"/>
  <path class="cline" d="${line}"/>${dots}${bl}<line class="cx" x1="0" x2="0" y1="${T}" y2="${H-B}" hidden/><circle class="cr" r="7" hidden/><rect class="chit" x="${L}" y="0" width="${W-L-R+6}" height="${H}"/></svg><div class="ctip" aria-live="polite"></div></div>`;
}
// Interacció: el punt més proper en horitzontal (dit o ratolí) mostra el seu tooltip.
function bindCharts(root){
 root.querySelectorAll('.chart').forEach(ch=>{const pts=JSON.parse(ch.dataset.pts||'[]');const svg=ch.querySelector('svg'),tip=ch.querySelector('.ctip'),cx=ch.querySelector('.cx'),cr=ch.querySelector('.cr');
  const pick=k=>{const p=pts[k];if(!p)return;
   cx.setAttribute('x1',p.x);cx.setAttribute('x2',p.x);cx.hidden=false;cr.setAttribute('cx',p.x);cr.setAttribute('cy',p.y);cr.hidden=false;
   tip.innerHTML=p.tip};
  const show=e=>{const r=svg.getBoundingClientRect();const px=((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width*340;let k=0;pts.forEach((p,i)=>{if(Math.abs(p.x-px)<Math.abs(pts[k].x-px))k=i});pick(k)};
  const hit=ch.querySelector('.chit');hit.addEventListener('pointermove',show);hit.addEventListener('pointerdown',show);hit.addEventListener('touchmove',e=>{show(e)},{passive:true});
  pick(pts.length-1)});
}

// Estadístiques per temporada i per competició, i els dos gràfics.
function evolutionHTML(id){
 const all=allMarks().filter(m=>m.sw.id===id);analyse(all);
 if(!all.some(m=>m.t))return '';
 all.forEach(m=>m.wa=m.t?waPts(m):null);
 const comps=new Map();all.filter(m=>m.t).forEach(m=>{(comps.get(m.comp.id)||comps.set(m.comp.id,{c:m.comp,ms:[]}).get(m.comp.id)).ms.push(m)});
 const byComp=[...comps.values()].sort((a,b)=>a.c.date.localeCompare(b.c.date));
 const seasons=new Map();byComp.forEach(g=>{const s=seasonOf(g.c.date);(seasons.get(s)||seasons.set(s,[]).get(s)).push(g)});
 // Millora dins la temporada: per cada prova amb 2+ marques, primera vs millor (%).
 const improv=gs=>{const ev=new Map();gs.flatMap(g=>g.ms).sort((a,b)=>a.comp.date.localeCompare(b.comp.date)).forEach(m=>{const k=`${m.pool}|${m.d}|${m.st}`;(ev.get(k)||ev.set(k,[]).get(k)).push(m.t)});
  const v=[...ev.values()].filter(a=>a.length>1).map(a=>(a[0]-Math.min(...a))/a[0]*100);return v.length?avg(v):null};
 const seasonRows=[...seasons.entries()].reverse().map(([s,gs])=>{const ms=gs.flatMap(g=>g.ms),wa=ms.map(m=>m.wa).filter(Boolean);const top=ms.filter(m=>m.wa).sort((a,b)=>b.wa-a.wa)[0];const imp=improv(gs);
  return `<tr><th scope="row">${s}</th><td>${gs.length}</td><td>${ms.length}</td><td>${ms.filter(m=>m.pb).length}</td><td>${nf(avg(wa))}</td><td>${imp==null?'—':(imp>0?'−':'')+nf(Math.abs(imp),1)+'%'}</td></tr>
   ${top?`<tr class="sub"><td colspan="6">Millor actuació: ${esc(evName(top.d,top.st))} ${fmtC(top.t)} (${top.wa} pts) · ${esc(top.comp.title)}</td></tr>`:''}`}).join('');
 const compRows=[...byComp].reverse().map(g=>{const wa=g.ms.map(m=>m.wa).filter(Boolean);return `<tr><th scope="row">${esc(g.c.title)}<small>${dmyY(g.c.date)}</small></th><td>${g.ms.length}</td><td>${g.ms.filter(m=>m.pb).length}</td><td>${nf(avg(wa))}</td><td>${wa.length?Math.max(...wa):'—'}</td></tr>`}).join('');
 // Proves amb marques, ordenades per nombre de marques (la que en té més surt primer).
 const evs=new Map();all.filter(m=>m.t).forEach(m=>{const k=`${m.pool}|${m.d}|${m.st}`;(evs.get(k)||evs.set(k,[]).get(k)).push(m)});
 const evList=[...evs.entries()].sort((a,b)=>b[1].length-a[1].length||STROKES.findIndex(x=>x[0]===a[1][0].st)-STROKES.findIndex(x=>x[0]===b[1][0].st)||a[1][0].d-b[1][0].d);
 return `<section class="evo" data-sw="${esc(id)}">
  <h3>Evolució</h3>
  ${segHTML('evoMode',[['general','General (punts)'],['prova','Per prova']],'general')}
  <div class="field" id="evoEvWrap" hidden style="margin-top:10px"><select id="evoEv" aria-label="Prova">${evList.map(([k,ms])=>`<option value="${esc(k)}">${esc(evName(ms[0].d,ms[0].st))}${ms[0].pool!=='25 m'?' (P50)':''} · ${ms.length} ${ms.length===1?'marca':'marques'}</option>`).join('')}</select></div>
  <div id="evoChart"></div><p class="muted small" id="evoNote" style="margin:4px 2px 12px"></p>
  <h3>Per temporada</h3>
  <div class="tscroll"><table class="stats"><thead><tr><th>Temp.</th><th>Comp.</th><th>Marq.</th><th>MMP</th><th>Punts</th><th>Millora</th></tr></thead><tbody>${seasonRows}</tbody></table></div>
  <p class="muted small" style="margin:4px 2px 12px">Punts = mitjana de punts World Aquatics. Millora = mitjana, a les proves que ha nedat més d’un cop la temporada, de quant ha baixat de la primera marca a la millor.</p>
  <details class="prog"><summary>Per competició (${byComp.length})</summary><div class="tscroll"><table class="stats"><thead><tr><th>Competició</th><th>Marq.</th><th>MMP</th><th>Punts</th><th>Màx.</th></tr></thead><tbody>${compRows}</tbody></table></div></details>
 </section>`;
}
function bindEvolution(root){
 const box=root.querySelector('.evo');if(!box)return;const id=box.dataset.sw;
 const fresh=()=>{const a=allMarks().filter(m=>m.sw.id===id);analyse(a);return a.filter(m=>m.t)};
 const draw=mode=>{const ms=fresh();ms.forEach(m=>m.wa=waPts(m));
  if(mode==='general'){
   const comps=new Map();ms.forEach(m=>{if(!m.wa)return;(comps.get(m.comp.id)||comps.set(m.comp.id,{c:m.comp,ms:[]}).get(m.comp.id)).ms.push(m)});
   const gs=[...comps.values()].sort((a,b)=>a.c.date.localeCompare(b.c.date));
   const pts=gs.map(g=>{const v=avg(g.ms.map(m=>m.wa));const top=g.ms.sort((a,b)=>b.wa-a.wa)[0];return {x:g.c.date,y:v,tip:`<b>${esc(g.c.title)}</b><br>${dmyY(g.c.date)}<br>Mitjana: <b>${nf(v)} punts</b> · ${g.ms.length} ${g.ms.length===1?'prova':'proves'}<br>Millor: ${esc(evName(top.d,top.st))} ${fmtC(top.t)} (${top.wa})`}});
   let bi=0;pts.forEach((p,i)=>{if(p.y>pts[bi].y)bi=i});
   $('#evoChart').innerHTML=lineChartSVG(pts,{fmtY:v=>nf(v),best:pts.length?bi:null});
   $('#evoNote').textContent='Punts World Aquatics mitjans de cada competició: permeten comparar proves diferents. Més amunt = millor. Toca el gràfic per veure cada competició.';
  }else{
   const k=$('#evoEv').value;const list=ms.filter(m=>`${m.pool}|${m.d}|${m.st}`===k).sort((a,b)=>a.comp.date.localeCompare(b.comp.date));
   let prev=null;const pts=list.map(m=>{const dd=prev!=null?m.t-prev:null;prev=m.t;return {x:m.comp.date,y:m.t,tip:`<b>${esc(m.comp.title)}</b><br>${dmyY(m.comp.date)}<br><b>${fmtC(m.t)}</b>${m.wa?` · ${m.wa} pts`:''}${dd!=null?`<br>${dd<0?'Millora':'Empitjora'} ${fmtC(Math.abs(dd))} respecte a l’anterior`:''}${m.entry?`<br>Inscripció ${fmtC(m.entry)}`:''}${m.pb?'<br><b>MMP</b>':''}`}});
   let bi=0;pts.forEach((p,i)=>{if(p.y<pts[bi].y)bi=i});
   $('#evoChart').innerHTML=lineChartSVG(pts,{invert:true,fmtY:fmtC,best:pts.length?bi:null});
   const f=list[0],b=list[bi];$('#evoNote').textContent=list.length>1?`Més ràpid a dalt; toca el gràfic per veure cada marca. De ${fmtC(f.t)} (${dmyY(f.comp.date)}) a la millor, ${fmtC(b.t)}: ${b.t<f.t?'−'+fmtC(f.t-b.t)+` (${nf((f.t-b.t)/f.t*100,1)}%)`:'encara no ha millorat la primera marca'}.`:'Només té una marca en aquesta prova.';
  }
  bindCharts(root)};
 bindSeg('evoMode',v=>{root.querySelector('#evoEvWrap').hidden=v!=='prova';draw(v)});
 $('#evoEv').onchange=()=>draw('prova');
 draw('general');
}
