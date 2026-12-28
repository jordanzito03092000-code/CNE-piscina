'use strict';
// Novetats a CNE Piscina: les de l'app (shared/novetats.js) i, a Inici, els resultats i les preferències que han arribat.
const NOU_K='cne-piscina-vist';
function nouEstat(){const o={};for(const m of PRIVAT.resultats?.marks||[])o['res|'+m.c]=String(+(o['res|'+m.c]||0)+1);
 for(const p of PRIVAT.preferencies){const t=JSON.stringify(Object.entries(p.prefs).sort());if(t!=='[]')o[`pf|${p.ev}|${p.swimmer_key}`]=t}return o}
function nouHTML(){if(!PRIVAT.resultats||!PRIVAT.connectat()||typeof NOVETATS==='undefined'||typeof nsKey!=='function')return '';const ara=nouEstat(),abans=BOVEDA.get(NOU_K);if(!abans){BOVEDA.set(NOU_K,ara);return ''}
 const L=[],pf={},evs=fanEvents(),t=todayISO();
 for(const k of NOVETATS.canvis(abans,ara)){const[q,ev,sw]=k.split('|');
  if(q==='res'){const c=RD.comps.find(x=>x.id===ev);if(c)L.push(['#resultats',`Resultats: ${c.title}`,`${ara[k]} curses del club`])}
  else{const n=S.swimmers.find(s=>nsKey(s)===sw)?.name;if(n)(pf[ev]=pf[ev]||[]).push(n.split(' ')[0])}}
 for(const[ev,ns]of Object.entries(pf)){const e=evs.find(x=>x.id===ev);if(e&&e.start>=t)L.push(['#competicions',`Han triat proves: ${e.title}`,ns.length>4?`${ns.slice(0,3).join(', ')} i ${ns.length-3} més`:ns.join(', ')])}
 if(!L.length){BOVEDA.set(NOU_K,ara);return ''}
 return `<section class="card" aria-label="Novetats"><h3>Nou des de l’última vegada</h3>${L.slice(0,5).map(([h,a,b])=>`<a class="list-row" href="${h}" style="color:inherit;text-decoration:none"><div class="grow"><strong>${esc(a)}</strong><div class="muted small">${esc(b)}</div></div><span aria-hidden="true">›</span></a>`).join('')}<button class="btn ghost" data-nouok style="width:100%;margin-top:10px">D’acord, ja ho he vist</button></section>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-nouok]')){BOVEDA.set(NOU_K,nouEstat());render()}});
{const vesA=h=>{location.hash=h};$('#camp').onclick=()=>NOVETATS.obre(NOVETATS.per('piscina'),{vesA});
 NOVETATS.versio();setTimeout(()=>NOVETATS.comprova({qui:'piscina',clau:'piscina',estrena:!BOVEDA.obert()||!S.swimmers.length,vesA}),600)}
if(route().tab==='inici')render();
