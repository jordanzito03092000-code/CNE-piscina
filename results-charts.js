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
// Punts World Aquatics: els del PDF; si no n'hi ha (marques a mà), 1000 × (temps base / temps)³.
function waPts(m){if(m.pts)return m.pts;const sx=m.sw.sex==='F'?'Dona':m.sw.sex==='M'?'Home':'';const B=sx&&WA_BASE[m.pool]?.[sx]?.[`${m.d} ${m.st}`];return B&&m.t?Math.floor(1000*Math.pow(B/m.t,3)):null}
const pctTxt=v=>String(Math.round(v*10)/10).replace('.',',')+'%';
// Desplegables amb més dades (tancats per defecte, perquè la fitxa continuï sent senzilla).
function moreHTML(id,ms,cur){
 const ev=m=>`${m.pool}|${m.d}|${m.st}`,name=m=>evName(m.d,m.st)+(m.pool!=='25 m'?' (P50)':'');
 const byEv=a=>{const g=new Map();a.forEach(m=>{(g.get(ev(m))||g.set(ev(m),[]).get(ev(m))).push(m)});return [...g.values()].map(x=>x.sort((p,q)=>p.comp.date.localeCompare(q.comp.date)))};
 const row=(l,r,sub='')=>`<div class="mrow"><span>${l}${sub?`<small>${sub}</small>`:''}</span><b>${r}</b></div>`;
 const out=[];
 // Progrés: primera marca de la temporada → millor.
 const prog=byEv(cur).filter(a=>a.length>1).map(a=>{const f=a[0],b=a.reduce((x,m)=>m.t<x.t?m:x,f);return {m:f,g:f.t-b.t,p:(f.t-b.t)/f.t*100,b}}).sort((x,y)=>y.p-x.p);
 if(prog.length)out.push(['Progrés de la temporada',prog.map(x=>row(esc(name(x.m)),x.g>0?`<span class="up">−${fmtC(x.g)} s · ${pctTxt(x.p)}</span>`:'<span class="muted">=</span>',`${fmtC(x.m.t)} → ${fmtC(x.b.t)}`)).join('')]);
 // Punts WA: millor marca de cada prova; la primera és la seva millor prova.
 const pts=byEv(ms).map(a=>{const b=a.reduce((x,m)=>m.t<x.t?m:x,a[0]);return {m:b,p:waPts(b)}}).filter(x=>x.p).sort((x,y)=>y.p-x.p).slice(0,6);
 if(pts.length)out.push(['Punts World Aquatics',`<p class="mnote">La seva millor prova és <b>${esc(name(pts[0].m))}</b>.</p>`+pts.map(x=>row(esc(name(x.m)),x.p+' pts',fmtC(x.m.t))).join('')]);
 // Mínimes (fil de mínimes: minimes-data.js, si hi és).
 if(typeof minimaFor==='function'){try{const sw=allSwimmers().find(x=>x.id===id);const rows=[];byEv(ms).forEach(a=>{const b=a.reduce((x,m)=>m.t<x.t?m:x,a[0]);(minimaFor(sw,b.d,b.st,b.pool)||[]).forEach(mi=>rows.push({b,mi}))});
  if(rows.length)out.push(['Mínimes',rows.sort((x,y)=>x.mi.diff-y.mi.diff).slice(0,5).map(({b,mi})=>row(esc(name(b)),mi.diff<=0?'<span class="up">Feta ✓</span>':`a ${fmtC(mi.diff)}${mi.diff<60?' s':''}`,`${esc(mi.name)} · ${fmtC(mi.t)}`)).join('')])}catch(e){console.warn(e)}}
 // Rànquing: a la FAN (temporada) i dins del club, a la seva categoria.
 const rk=(RD.ranks?.list||[]).filter(r=>r.s===id);
 if(rk.length){const club=r=>{const sw=allSwimmers();const cat=r.cat;const bestOf=new Map();allMarks().forEach(m=>{if(m.t&&m.d===r.d&&m.st===r.st&&m.pool==='25 m'&&seasonEnd(m.comp.date)===seasonEnd()&&officialCat(m.sw.year)===cat&&m.sw.sex===(sw.find(x=>x.id===id)||{}).sex){const v=bestOf.get(m.sw.id);if(v==null||m.t<v)bestOf.set(m.sw.id,m.t)}});const me=bestOf.get(id);return me==null?'':`${1+[...bestOf.values()].filter(v=>v<me).length}/${bestOf.size} club`};
  out.push([`Rànquing ${esc(RD.ranks.season)}`,`<p class="mnote">Posició a la seva categoria (${esc(rk[0].cat)}) a les competicions de la FAN.</p>`+rk.sort((a,b)=>a.pos/a.n-b.pos/b.n).map(r=>row(esc(evName(r.d,r.st)),`${r.pos}a de ${r.n}`,club(r))).join('')])}
 // Parcials: última marca amb parcials de cada prova.
 const sp=byEv(ms.filter(m=>m.sp&&m.sp.length===m.d/50)).map(a=>a[a.length-1]);
 if(sp.length)out.push(['Parcials',sp.map(m=>{const laps=m.sp.map((v,i)=>v-(i?m.sp[i-1]:0));const w=Math.max(...laps);const dl=laps[laps.length-1]-laps[0];
  return `<div class="mrow col"><span>${esc(name(m))} · ${fmtC(m.t)}<small>${esc(m.comp.title)}</small></span><div class="laps">${laps.map(v=>`<i style="width:${(v/w*100).toFixed(0)}%"><em>${fmtC(v)}</em></i>`).join('')}</div><small class="${dl>4?'down':''}">${dl>4?'Baixa molt el ritme al final':dl>2.5?'Baixa una mica el ritme':'Ritme regular'} (+${fmtC(Math.max(0,dl))} s l’últim tram)</small></div>`}).join('')]);
 // Constància: de les marques de la temporada, quantes són MMP i quantes per sobre de la seva millor anterior.
 const cmp=cur.filter(m=>m.t&&!m.first);const worse=cmp.filter(m=>!m.pb).length;
 if(cur.length)out.push(['Constància',`<div class="tiles"><div><b>${cur.filter(m=>m.pb).length}</b><span>MMP</span></div><div><b>${worse}</b><span>sense rebaixar</span></div><div><b>${cur.filter(m=>m.first).length}</b><span>1a vegada</span></div></div>`]);
 return out.map(([t,h])=>`<details class="more"><summary>${t}</summary><div class="more-body">${h}</div></details>`).join('');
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
  ${moreHTML(id,ms,cur)}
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
