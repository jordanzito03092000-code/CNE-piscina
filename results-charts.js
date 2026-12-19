'use strict';
// ——— Evolució de cada nedador (fitxa a Resultats) ———
// Versió simple (petició de Jordan, 19/12/2026): tres xifres de la temporada i un gràfic per prova
// amb el temps escrit damunt de cada punt. Sense eixos ni textos d'explicació.

function evoChart(list){
 const W=340,H=150,L=28,R=28,T=30,B=30,n=list.length;
 const xs=list.map((_,i)=>n===1?W/2:L+i*(W-L-R)/(n-1));
 const ys=list.map(m=>m.t);const lo=Math.min(...ys),hi=Math.max(...ys);
 const sy=t=>hi===lo?(T+H-B)/2:T+(t-lo)/(hi-lo)*(H-T-B); // més ràpid a dalt
 const yrs=new Set(list.map(m=>m.comp.date.slice(0,4))).size>1;
 const bi=ys.indexOf(lo),show=i=>n<=6||i===0||i===n-1||i===bi;
 const path=list.map((m,i)=>`${i?'L':'M'}${xs[i].toFixed(1)},${sy(m.t).toFixed(1)}`).join('');
 return `<svg class="evo-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolució dels temps">
  <path class="cline" d="${path}"/>
  ${list.map((m,i)=>`<circle class="${i===bi?'cb':'cd'}" cx="${xs[i].toFixed(1)}" cy="${sy(m.t).toFixed(1)}" r="${i===bi?7:5}"/>
   ${show(i)?`<text class="${i===bi?'cl best':'cl'}" x="${xs[i].toFixed(1)}" y="${(sy(m.t)-12).toFixed(1)}" text-anchor="middle">${fmtC(m.t)}</text>
   <text class="ct" x="${xs[i].toFixed(1)}" y="${H-8}" text-anchor="middle">${D(m.comp.date).getDate()} ${MON3[D(m.comp.date).getMonth()]}${yrs?' '+m.comp.date.slice(2,4):''}</text>`:''}`).join('')}
 </svg>`;
}
function evolutionHTML(id){
 const all=allMarks().filter(m=>m.sw.id===id);analyse(all);const ms=all.filter(m=>m.t);if(!ms.length)return '';
 const season=seasonEnd(),cur=ms.filter(m=>seasonEnd(m.comp.date)===season);
 const evs=new Map();ms.forEach(m=>{const k=`${m.pool}|${m.d}|${m.st}`;(evs.get(k)||evs.set(k,[]).get(k)).push(m)});
 const list=[...evs.entries()].filter(([,a])=>a.length>1).sort((a,b)=>b[1].length-a[1].length||STROKES.findIndex(x=>x[0]===a[1][0].st)-STROKES.findIndex(x=>x[0]===b[1][0].st)||a[1][0].d-b[1][0].d);
 return `<section class="evo" data-sw="${esc(id)}">
  <div class="tiles"><div><b>${new Set(cur.map(m=>m.comp.id)).size}</b><span>competicions</span></div><div><b>${cur.length}</b><span>marques</span></div><div><b>${cur.filter(m=>m.pb).length}</b><span>MMP</span></div></div>
  <p class="tiles-note">Temporada ${season-1}-${String(season).slice(2)}</p>
  ${list.length?`<div class="chips" id="evoEv">${list.map(([k,a],i)=>`<button class="chip" data-k="${esc(k)}" aria-pressed="${i===0}">${esc(evName(a[0].d,a[0].st))}</button>`).join('')}</div><div id="evoBox"></div>`:''}
 </section>`;
}
function bindEvolution(root){
 const box=root.querySelector('.evo'),chips=root.querySelector('#evoEv');if(!box||!chips)return;const id=box.dataset.sw;
 const draw=k=>{const a=allMarks().filter(m=>m.sw.id===id);analyse(a);
  const list=a.filter(m=>m.t&&`${m.pool}|${m.d}|${m.st}`===k).sort((x,y)=>x.comp.date.localeCompare(y.comp.date));if(!list.length)return;
  const first=list[0],best=list.reduce((b,m)=>m.t<b.t?m:b,first),gain=first.t-best.t;
  root.querySelector('#evoBox').innerHTML=`<div class="evo-head"><div><span>Millor marca</span><b>${fmtC(best.t)}</b></div>${gain>0?`<div class="gain"><b>−${fmtC(gain)} s</b><span>des de la primera</span></div>`:''}</div>${evoChart(list)}`};
 chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw(b.dataset.k)};
 draw(chips.querySelector('button').dataset.k);
}
