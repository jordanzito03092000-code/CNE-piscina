'use strict';
// Vigència del calendari federatiu: avís si pot estar desactualitzat, canvis per revisar i versió publicada.
const calViu=()=>S.fan?.events?.length?S.fan.at:null;
const calEst=()=>typeof FAN_ESTAT!=='undefined'?FAN_ESTAT:{consulta:FAN_SNAPSHOT.checked+'T06:00:00Z',canvi:null,falla:[],canvis:[]};
const calPendents=()=>{const vist=new Set(S.calVist||[]);return(calEst().canvis||[]).filter(x=>!vist.has(VIGENCIA.clau(x)))};
const calDia=(iso)=>iso?new Date(iso).toLocaleString('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'no se sap';
// Targeta: només surt si hi ha alguna cosa a dir.
function calEstatHTML(){const v=VIGENCIA.vigencia(calEst(),calViu(),Date.now()),p=calPendents();if(v.n==='ok'&&!p.length)return '';
 return `<section class="card alert" aria-label="Estat del calendari">${v.n!=='ok'?`<h3>${v.n==='vell'?'Calendari per confirmar':'Terminis per confirmar'}</h3><p style="margin:0 0 8px">${esc(v.t)}</p><a class="btn ghost" href="https://fan.ad/calendari/" target="_blank" rel="noopener">Obre fan.ad</a>`:''}${p.length?`<h3${v.n!=='ok'?' style="margin-top:14px"':''}>La FAN ha canviat el calendari</h3>${p.slice(0,6).map(x=>`<div class="list-row"><div class="grow"><strong>${esc(x.t)}</strong><div class="muted small">${esc(VIGENCIA.frase(x))}</div></div></div>`).join('')}${p.length>6?`<p class="muted small">I ${p.length-6} més.</p>`:''}<button class="btn ghost" data-calvist style="width:100%;margin-top:10px">Ja ho he revisat</button>`:''}</section>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-calvist]')){S.calVist=[...new Set([...(S.calVist||[]),...(calEst().canvis||[]).map(VIGENCIA.clau)])].slice(-80);save();render()}if(e.target.closest('[data-calver]'))calVersio()});
// Detall al peu de Competicions.
let calVer=null;
function calEstatPinta(){const el=$('#calEstat');if(!el)return;const e=calEst(),v=VIGENCIA.vigencia(e,calViu(),Date.now()),rev=Object.values(typeof MINIMES_ESTAT!=='undefined'?MINIMES_ESTAT.sets:{}).filter(x=>x.rev).length,dub=(FAN_SNAPSHOT.calendar?.rows||[]).filter(r=>r.dubte&&r.d>=todayISO()).length;
 const f=(a,b)=>`<div class="list-row"><div class="grow">${a}</div><span class="muted small" style="text-align:right">${b}</span></div>`;const ob=el.querySelector('details')?.open;
 el.innerHTML=`<details class="card"${ob?' open':''}><summary>Estat del calendari: ${{ok:'al dia',dubte:'terminis per confirmar',vell:'per confirmar'}[v.n]}</summary>${f('Última consulta completa a la FAN',calDia(e.consulta))}${f('Última lectura des d’aquest mòbil',calViu()?calDia(calViu()):'encara cap')}${f('Últim canvi a les dades',calDia(e.canvi))}${e.falla?.length?f('No s’ha pogut llegir',esc(e.falla.join(', '))):''}${dub?f('Dates que la FAN dona per confirmar',dub):''}${rev?f('Normatives FCN o RFEN per revisar',rev):''}<div id="calVer">${calVer||'<button class="link" data-calver>Mira la versió publicada</button>'}</div></details>`}
// Últim desplegament i commit. Es demana només si l'entrenador ho vol veure; no s'hi envia cap dada.
async function calVersio(){const el=$('#calVer');if(!el)return;el.innerHTML='<p class="muted small">Mirant…</p>';const API='https://api.github.com/repos/jordanzito03092000-code/CNE-piscina/';
 try{let v=null;try{const r=await fetch('versio.json',{cache:'no-store'});if(r.ok)v=await r.json()}catch{}
  if(!v?.commit){const l=await(await fetch(API+'deployments?environment=github-pages&per_page=5')).json();for(const d of l){const s=await(await fetch(API+`deployments/${d.id}/statuses?per_page=1`)).json();if(s[0]?.state==='success'){v={commit:d.sha,at:s[0].created_at};break}}}
  if(!v)throw 0;calVer=`<div class="list-row"><div class="grow">Última publicació correcta</div><span class="muted small">${calDia(v.at)}</span></div><div class="list-row"><div class="grow">Versió</div><a class="small" href="https://github.com/jordanzito03092000-code/CNE-piscina/commit/${esc(v.commit)}" target="_blank" rel="noopener">${esc(v.commit.slice(0,7))}</a></div>`}
 catch{calVer='';el.innerHTML='<p class="muted small">Ara no es pot consultar. Torna-ho a provar amb connexió.</p>';return}el.innerHTML=calVer}
