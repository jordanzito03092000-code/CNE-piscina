// Planificació de temporada per grup: any, mes, setmana i dia; cicles, competicions prioritàries i afinament; pla i fet.
// Es desa sempre al mòbil i s'envia a Supabase quan hi ha connexió i s'ha entrat com a entrenador (Ajustos).
{
const P=PLAN,A=ASSIST,PKEY='cne-plan-v1',UKEY='cne-plan-ui';
const K={base:'Base',especific:'Específic',competicio:'Competició',tecnica:'Tècnica',transicio:'Descans'};
const Z=[['AEL','Lleuger'],['AEM','Mitjà'],['AEI','Intens'],['VO2','Molt intens'],['RP','Ritme de prova']],zn=z=>z==='VO2'?'VO₂':z;
const DN=['Dl','Dt','Dc','Dj','Dv','Ds','Dg'],DL=['Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte','Diumenge'];
const llegeix=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return d}};
let D={plans:{},...BOVEDA.get(PKEY)},U=llegeix(UKEY,{g:'',mon:'',d:''}),rpe={},timer=null,busy=false,again=false,nou={};
const desa=()=>{if(!BOVEDA.set(PKEY,D))toast('No s’ha pogut desar al mòbil.')};
const desaU=()=>{try{localStorage.setItem(UKEY,JSON.stringify(U))}catch{}};
const grups=()=>window.assistGrups?window.assistGrups():[];
const G=()=>{const l=grups();return l.find(g=>g.id===U.g)||l[0]||null};
const pla=g=>{const p=g&&D.plans[g.id];return p&&!p.deleted&&p.m?.length?p:null};
const curt=s=>+s.slice(8)+' '+MON3[+s.slice(5,7)-1],rang=(a,b)=>a===b?curt(a):a.slice(0,7)===b.slice(0,7)?+a.slice(8)+' a '+curt(b):curt(a)+' a '+curt(b);
const n1=x=>x.toLocaleString('ca',{maximumFractionDigits:1}),met=x=>x.toLocaleString('ca')+' m',sum=(a,f)=>a.reduce((s,x)=>s+(f(x)||0),0),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const href=(v,x)=>'#planificacio/'+v+(x?'/'+encodeURIComponent(x):'');
const lloc=()=>{const[,v,x]=location.hash.replace(/^#/,'').split('/');return[v==='dia'||v&&Object.hasOwn(V,v)?v:'any',x?decodeURIComponent(x):'']};

// ——— Dades ———
// Calendari FAN de l'app, campionats FCN i RFEN amb data oficial, i les que afegeix l'entrenador.
const titol=t=>t.replace(/^(\d+)ª\s*J\s+LLIGA\s+FCN.*$/i,'$1a jornada Lliga').replace(/^Ct\. /,'Campionat ');
const orgWeb=e=>{const c=(e.cats||[]).join(' ');return /FCN|de Catalunya/i.test(c)?'FCN':/Espanya/i.test(c)?'RFEN':'FAN'};
function comps(p){const o=[],fi=A.addDays(p.start,7*sum(p.m,m=>m.w)-1);
 for(const e of fanEvents())if(!(e.cats||[]).some(c=>/internacional/i.test(c)))o.push({id:e.id,d:e.start,e:e.end||e.start,t:titol(e.title),f:orgWeb(e),lloc:e.city||'',auto:1});
 // Calendari anual de la FAN: les que encara no són al calendari web. Les d'Andorra surten soles; les de fora, quan se'ls posa prioritat.
 const cal=FAN_SNAPSHOT.calendar?.rows||[],sets=minSets();
 for(const r of cal){if(r.org==='INT')continue;const ev=fanEvents().find(e=>calMateixa(r,e));
  if(ev){const x=o.find(c=>c.id===ev.id);if(x){if(p.pr[r.id]&&!p.pr[x.id])x.id=r.id;x.f+=' · '+r.place;x.lloc=x.lloc||r.place}continue}
  if(sets.some(s=>calCampionat(r,s)))continue;
  o.push({id:r.id,d:r.d,e:r.e,t:r.t,lloc:r.place||'',dubte:r.dubte?1:0,f:r.org+' · '+r.place+(r.dubte?' · per confirmar':''),auto:r.org==='FAN'&&P.diff(r.d,r.e)<7?1:0})}
 for(const s of minSets())if(s.date&&!o.some(c=>/^fan-/.test(c.id)&&c.d===s.date&&/catal|espa/i.test(c.t))){const r=cal.find(r=>calCampionat(r,s)&&r.e>=s.date);o.push({id:'min-'+s.id,d:s.date,e:r?r.e:s.date,t:s.name,lloc:r?.place||'',f:s.org+(r?' · '+r.place:''),ini:r?0:1})};
 for(const c of p.own||[])o.push({...c,f:'afegida',own:1,auto:1});
 // Si el calendari deixa de publicar una competició ja marcada, el pla la conserva.
 for(const[id,x]of Object.entries(p.pr))if(x[2]&&!o.some(c=>c.id===id))o.push({id,...x[2],f:'ja no és al calendari',auto:1});
 return o.filter(c=>c.e>=p.start&&c.d<=fi).sort((a,b)=>a.d.localeCompare(b.d))}
const pr=(p,c)=>p.pr[c.id]?.[0]||'';
const veu=(p,c)=>pr(p,c)?pr(p,c)!=='X':!!c.auto;
const quan=c=>c.ini?'comença el '+curt(c.d):rang(c.d,c.e);
const ctx=g=>({dies:d=>{const s=A.slotsOn(g,d);return s.length?[...new Set(s.map(x=>x.d))].sort():(A.current(g).length?[...new Set(A.current(g).map(x=>x.d))].sort():[0,1,2,3,4])},min:d=>{const s=(A.slotsOn(g,d).length?A.slotsOn(g,d):A.current(g)).filter(x=>x.d===A.wd(d));return s.length?sum(s,x=>Number(x.min)):null}});
function M(g=G()){const p=pla(g);if(!p)return null;const C=comps(p),W=P.weeks(p,C),x=ctx(g),F=window.assistFets(g.id),avui=todayISO();
 const now=Math.floor(P.diff(p.start,avui)/7);let i=W.findIndex(w=>w.mon===U.mon);if(i<0)i=cl(now,0,W.length-1);U.mon=W[i].mon;
 const dia=d=>P.day(p,W,C,d,x),dies=k=>[0,1,2,3,4,5,6].map(n=>dia(A.addDays(W[k].mon,n))).filter(Boolean);
 const fi=A.addDays(p.start,7*W.length-1);if(!(U.d>=p.start&&U.d<=fi))U.d=avui>=p.start&&avui<=fi?avui:W[i].mon;
 return{g,p,C,W,F,avui,now,i,dia,dies,fi,cs:(a,b)=>C.filter(c=>veu(p,c)&&c.e>=a&&c.d<=b)}}
// Per a l'assistència: què toca avui a aquest grup (metres repartits si hi ha dues sessions el mateix dia).
window.planDia=(gid,d)=>{const g=grups().find(x=>x.id===gid),p=pla(g);if(!p||d<p.start)return null;const C=comps(p),x=P.day(p,P.weeks(p,C),C,d,ctx(g));if(!x||x.off)return null;const n=A.slotsOn(g,d).filter(s=>s.d===A.wd(d)).length||1;return{t:x.t,z:p.days[d]?.ty==='FISIC'?'FÍSIC':p.days[d]?.ty?zn(p.days[d].ty):zn(x.z),dry:x.dry,m:Math.round(x.m/n/100)*100}};

function canvi(msg,fn){const g=G(),abans=JSON.stringify(D.plans[g.id]);fn(D.plans[g.id]);toca(g.id);pinta();
 avis(msg,()=>{const v=D.plans[g.id]?.v||0;D.plans[g.id]={...JSON.parse(abans),v};toca(g.id);pinta()})}
const toca=id=>{D.plans[id].dirty=Date.now();desa();if(typeof nsSoon==='function')nsSoon();clearTimeout(timer);timer=setTimeout(sincronitza,1500)};
function avis(t,u){toast(t);const el=$('#toast'),b=document.createElement('button');b.type='button';b.textContent='Desfés';b.onclick=()=>{el.classList.remove('show');u()};el.append(b);clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),6000)}

// ——— Proves de cada nedador i sessions per categoria (càlculs a shared/proves.js) ———
const T=window.PROVES;
// Les competicions futures del pla amb el que s'hi neda: programa de la normativa, o les mínimes si és un campionat FCN/RFEN amb prioritat.
function ambProves(m){const cal=FAN_SNAPSHOT.calendar?.rows||[],ev=new Map(fanEvents().map(e=>[e.id,e]));
 return m.C.map(c=>{let pg=ev.get(c.id)?.program;const r=cal.find(r=>r.id===c.id)||cal.find(r=>r.d===c.d&&r.t===c.t);if(!pg)pg=r?.program||(r&&fanEvents().find(e=>calMateixa(r,e))?.program);
  let prog=pg?.events;if(!prog&&c.id.startsWith('min-')&&['A','B'].includes(pr(m.p,c))){const s=minSets().find(x=>'min-'+x.id===c.id),T0=s?.times?.[s.pool]||Object.values(s?.times||{})[0]||{};
   prog=Object.entries(T0).flatMap(([k,l],n)=>{const[d,st]=k.split('|');return s.cols.map((q,i)=>l[i]?{n,name:d+' m '+st,dist:+d,stroke:st,sex:q.sex,years:q.ranges||[],relay:false,legs:1}:null).filter(Boolean)})}
  return{id:c.id,d:c.d,e:c.e,t:c.t,pr:pr(m.p,c),prog,font:pg?.source,url:pg?.sourceUrl}})}
function nedadors(m){const best=analyse(allMarks()),per={};for(const b of best.values())if(b.pool==='25 m')(per[b.sw.id]??={})[b.d+'|'+b.st]=b.mark?.t||b.entry;
 const dins=new Map(m.g.members.map(x=>[x.k,x])),tots=!dins.size;
 return{tots,l:S.swimmers.filter(s=>tots||dins.has(nsKey(s))).map(s=>{const k=nsKey(s);return{k,sw:s,name:s.name,year:s.year,sex:s.sex,days:dins.get(k)?.days||null,marques:per[k]||per[s.id]||{},prefs:id=>PRIVAT.prefs(id,k),previst:id=>S.plan?.[id]?.[s.id]||[]}})}}
function focusSetmana(m,i){const ds=m.dies(i),N=nedadors(m),C=ambProves(m),tria={};for(const x of ds)if(m.p.days[x.d]?.fo)tria[x.d]=m.p.days[x.d].fo;return{ds,N,C,W:T.setmana(ds,N.l,C,tria)}}
const rati=ct=>(st,a,b)=>distRatio('25 m',st,b,a,catOfGroup(ct)||'Absolut'),curtNom=s=>{const[n,...r]=s.name.split(' '),alt=S.swimmers.some(x=>x!==s.sw&&x.name.split(' ')[0]===n);return alt&&r[0]?n+' '+r[0][0]+'.':n};
const nivellGran=c=>T.CATS.indexOf(c)>=2;
function focusCard(m){const{ds,W,C}=focusSetmana(m,m.i);if(!ds.some(x=>W[x.d]?.some(g=>g.o)))return'';const cs=T.CATS.filter(c=>ds.some(x=>W[x.d]?.some(g=>g.cat===c&&g.o)));
 return`<section class="card"><h3>Què prepara cada categoria</h3>${cs.map(c=>`<div class="pv-w"><strong>${c}</strong>${ds.map(x=>{const l=(W[x.d]||[]).filter(g=>g.cat===c&&g.o);return l.length?`<a href="${href('dia',x.d)}"><span>${DN[x.n]}</span>${l.map(g=>esc(g.o.f.nom)).join(' / ')}</a>`:''}).join('')}</div>`).join('')}<a class="btn ghost" style="margin-top:12px" href="${href('proves')}">Proves de cada nedador</a></section>`}

// ——— Peces ———
const pill=(p,c)=>`<span class="pl-pr ${pr(p,c)}">${pr(p,c)||'?'}</span>`;
const step=(k,v,l,u='')=>`<div class="pl-step"><button type="button" class="ghost" data-st="${k},-1" aria-label="Menys ${l}">−</button><b>${v}${u}</b><button type="button" class="ghost" data-st="${k},1" aria-label="Més ${l}">+</button></div>`;
const tria=(at,ops,v,l)=>`<div class="seg pl-seg" role="group" aria-label="${l}">${ops.map(([k,n])=>`<button type="button" data-${at}="${k}" aria-pressed="${String(k)===String(v)}">${n}</button>`).join('')}</div>`;
const xips=(at,ops,v,l)=>`<div class="chips wrap" role="group" aria-label="${l}">${ops.map(([k,n])=>`<button type="button" class="chip" data-${at}="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
const zbar=z=>{const T=sum(z,x=>x)||1;return `<div class="pl-zb" aria-hidden="true">${z.map((x,i)=>x?`<i class="z${i}" style="flex:${x/T}"></i>`:'').join('')}</div><dl class="pl-zl">${z.map((x,i)=>`<div><dt><i class="z${i}"></i>${zn(Z[i][0])}<span>${Z[i][1]}</span></dt><dd>${n1(x/1000)} km<span>${Math.round(x/T*100)} %</span></dd></div>`).join('')}</dl>`};
const cmp=(l,a,b,u)=>{const x=Math.max(a,b)||1;return `<div class="pl-cmp"><div><b>${l}</b><b>${a?Math.round(b/a*100)+' %':''}</b></div><div class="r"><span>Pla</span><div><i class="p" style="width:${a/x*100}%"></i></div><em>${u(a)}</em></div><div class="r"><span>Fet</span><div><i class="f" style="width:${b/x*100}%"></i></div><em>${u(b)}</em></div></div>`};
// Càrrega = minuts × duresa. La duresa feta és la mitjana de «Com estàs», només si han respost 3 nedadors o més.
function carrega(m,ds){const R=rpe[m.g.id]?.d||{},ok=ds.filter(x=>x.d<m.avui&&R[x.d]&&!m.F[x.d]?.no&&!x.off&&m.F[x.d]);if(!ok.length)return'';
 return cmp('Càrrega',sum(ok,x=>x.min*x.r),Math.round(sum(ok,x=>x.min*R[x.d])),x=>x>=10000?n1(Math.round(x/100)/10)+' mil':x.toLocaleString('ca'))+`<p class="muted small">Minuts per duresa. ${ok.length===1?'1 dia':ok.length+' dies'} amb 3 respostes o més a «Com estàs».</p>`}
// Els dies d'abans de la primera llista no compten com a pendents.
function realitat(m,ds,buit){const ini=Object.keys(m.F).sort()[0];if(!ini)return ds.some(x=>x.d<m.avui)?`<section class="card"><h3>Pla i fet</h3><p class="muted small" style="margin:0">${buit}</p></section>`:'';ds=ds.filter(x=>x.d>=ini);const c=P.compare(ds,m.F,m.avui);if(!c.n&&!c.falten)return'';
 return `<section class="card"><h3>Pla i fet</h3>${c.n?cmp('Metres',c.pm,c.fm,x=>x>=10000?n1(Math.round(x/100)/10)+' km':met(x)):`<p class="muted small">${buit}</p>`}${c.falten?`<p class="muted small">${c.falten===1?'1 dia passat encara no té':c.falten+' dies passats encara no tenen'} els metres apuntats. Queden fora del càlcul.</p>`:''}${carrega(m,ds)}</section>`}
function setmana(m,i){const{p,W}=m,w=W[i],ds=m.dies(i),end=A.addDays(w.mon,6),c=P.compare(ds,m.F,m.avui);
 return `<div class="pl-nav"><button type="button" class="ghost" data-w="-1" aria-label="Setmana anterior"${i?'':' disabled'}>‹</button><div><strong>${rang(w.mon,end)}</strong><span class="muted small"><i class="k ${w.m.k}"></i>${esc(w.m.name)}, setmana ${w.j+1} de ${w.m.w}</span></div><button type="button" class="ghost" data-w="1" aria-label="Setmana següent"${i<W.length-1?'':' disabled'}>›</button></div>
 <div class="pl-sum"><span><b>${n1(sum(ds,x=>x.m)/1000)}</b> km previstos</span>${c.n?`<span><b>${n1(c.fm/1000)}</b> km fets</span>`:''}${i===m.now?'<span class="pill">Aquesta setmana</span>':''}</div>${w.t<1?`<p class="pl-note">Afinament per a ${esc(w.a.t)}: ${Math.round((1-w.t)*100)} % menys de metres, mateixa intensitat.</p>`:''}${m.cs(w.mon,end).map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}, ${quan(c)}</span></p>`).join('')}`}
const filaC=(p,c)=>`<div class="list-row"><div class="grow"><strong>${esc(c.t)}</strong><div class="muted small">${quan(c)} · ${esc(c.f)}</div></div>${pill(p,c)}</div>`;
const camp=(id,l,at)=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" ${at}></div>`;

// Estat de cada dia: pendent, a mitges (falten categories), assignat, realitzat o no fet.
const EST={pendent:['○','Pendent'],mig:['◐','A mitges'],posat:['●','Assignat'],fet:['✓','Realitzat'],no:['✕','No es va fer'],desc:['','Descans']};
function estat(m,x,L){if(!x||x.off)return['desc',''];const f=m.F[x.d];if(f?.no)return['no',''];if(f&&x.d<=m.avui)return['fet',''];if(sesNom(m.p,x)==='FISIC')return['posat',''];const k=L.filter(g=>m.p.days[x.d]?.ses?.[g.id]).length;return k&&k>=L.length?['posat','']:k?['mig',k+'/'+L.length]:['pendent','']}
function diaHTML(m){const{p}=m,x=m.dia(U.d),cs=m.cs(U.d,U.d),f=m.F[U.d],l=x?.lib&&library().find(q=>q.id===x.lib),fis=x&&sesNom(p,x)==='FISIC',n=A.wd(U.d);
 return`<div class="ses-col" id="gwDia"><div><section class="card"><div class="gw-h"><h3>${DL[n]} ${curt(U.d)}</h3>${x&&!x.off?`<span>${fis?esc(x.dry):`${met(x.m)} · ${x.min} min`}</span>`:''}</div>${cs.map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}</span></p>`).join('')}${window.testDia?.(p,U.d)||''}
  ${!x?(cs.length?'':'<p style="margin:0">Dia de descans: el grup no té entrenament.</p>'):`${sesTipus(m,x)}${x.off?'<p class="muted" style="margin:0">Marcat com a descans. Toca un tipus per tornar-hi a posar entrenament.</p>':`<p class="gw-p"><strong>${esc(x.t)}</strong>${x.dry&&!fis?`<span>Físic: ${esc(x.dry)}</span>`:''}</p>
  <details class="ses-c" data-edia${U.ed?' open':''}><summary>Metres, durada, físic i material</summary>${camp('plT','Sessió',`data-f="t" maxlength="80" value="${esc(x.t)}"`)}${fis?'':`<div class="field"><span class="lbl">Metres</span>${step('dm',met(x.m),'metres')}</div>`}
  <div class="as-two field"><div><span class="lbl">Durada</span>${step('min',x.min,'minuts',' min')}</div><div><span class="lbl">Duresa</span>${step('r',x.r,'duresa',' / 10')}</div></div>${camp('plD','Treball físic',`data-f="dry" maxlength="80" placeholder="Sense treball físic" value="${esc(x.dry)}"`)}${sesMat(m)}
  ${l?`<a class="btn ghost" style="margin-bottom:8px" href="#entrenaments/${encodeURIComponent(l.id)}">Obre «${esc(l.name)}»</a>`:''}${x.ed?'<button type="button" class="ghost as-w" data-dauto>Torna al pla del cicle</button>':''}</details>`}`}</section>
  ${x&&!x.off&&f&&x.d<=m.avui?`<section class="card"><h3>Què es va fer</h3>${f.no?'<p>Aquesta sessió no es va fer.</p>':f.m==null?'<p class="muted">Llista passada, sense metres apuntats.</p>':cmp('Metres',x.m,f.m,met)}${carrega(m,[x])}</section>`:''}</div><div>${x&&!x.off&&!fis?sesHTML(m,x):''}</div></div>`}

// ——— Pantalles ———
const V={
 any(m){const{p,W}=m,mx=Math.max(...W.map(w=>w.km),1),tots=W.map(w=>m.dies(w.i)),fet=tots.map(ds=>P.compare(ds,m.F,m.avui));
  let ml='',lm='';W.forEach((w,i)=>{const k=A.addDays(w.mon,3).slice(5,7);if(k!==lm){if(i||A.addDays(w.mon,17).slice(5,7)===k)ml+=`<span style="left:${i/W.length*100}%">${MON3[+k-1].slice(0,3)}</span>`;lm=k}});
  const ks=[...new Set(p.m.map(x=>x.k))],nx=m.cs(m.avui,'9').filter(c=>c.d>=m.avui).slice(0,3),adj=P.adjust(p,W,m.now,P.compare(tots.slice(Math.max(0,m.now-4),Math.max(0,m.now)).flat(),m.F,m.avui)),w=W[m.i];
  const ad=adj&&U['nr'+m.g.id]!==W[m.now].mon?`<section class="card alert"><h3>Proposta d’ajust</h3><p style="margin:0 0 6px">Les últimes setmanes s’ha fet el ${adj.q} % dels metres previstos. Proposo començar «${esc(adj.m.name)}» amb ${adj.km} km per setmana en lloc de ${adj.m.km}.</p><p class="muted small">Val més partir del que realment s’ha nedat que d’un pla que no s’ha complert. Càlcul de l’app, encara sense Nereu.</p>${senseValidar('pla')}<div class="as-two"><button type="button" data-aj="${esc(adj.m.id)},${adj.km}">Aplica-ho</button><button type="button" class="ghost" data-aj="0">Ara no</button></div></section>`:'';
  return ['Planificació',`<section class="card"><h3>Quilòmetres per setmana</h3>
  <div class="pl-yr" id="plYr" role="slider" tabindex="0" aria-label="Setmana" aria-valuemin="1" aria-valuemax="${W.length}" aria-valuenow="${m.i+1}" aria-valuetext="${rang(w.mon,A.addDays(w.mon,6))}, ${n1(w.km)} km">${W.map(w=>{const c=m.cs(w.mon,A.addDays(w.mon,6)).map(c=>pr(p,c)||'Z').sort()[0],f=fet[w.i];return `<div class="${w.i===m.i?'on':''}">${c?`<u class="${c}">${c==='A'?'A':''}</u>`:''}<i class="k ${w.m.k}${w.t<1?' tp':''}" style="height:${w.km/mx*100}%"></i>${f.n&&w.i<=m.now?`<s style="bottom:${Math.min(100,f.fm/1000/mx*100)}%"></s>`:''}</div>`}).join('')}</div><div class="pl-ym" aria-hidden="true">${ml}</div>
  <div class="pl-lg">${ks.map(k=>`<span><i class="k ${k}"></i>${K[k]}</span>`).join('')}${fet.some(f=>f.n)?'<span><i class="ln"></i>Fet</span>':''}${m.C.some(c=>pr(p,c)==='A')?'<span><i class="mk">A</i>Prioritària</span>':''}<span><i class="dt"></i>Altres</span></div></section>
  <section class="card" id="plSel">${setmana(m,m.i)}<a class="btn" href="${href('set')}">Obre la setmana</a></section>${ad}
  ${realitat(m,tots.slice(0,Math.max(0,m.now+1)).flat(),'Quan passis llista i apuntis els metres, aquí veuràs què s’ha fet del pla.')}
  <section class="card"><h3>Cicles</h3>${p.macs.map((n,mi)=>{const l=p.m.filter(x=>x.mac===mi);return l.length?`<p class="pl-mac">${esc(n)}</p>${l.map(x=>{const ws=W.filter(w=>w.m===x);return `<a class="list-row as-link" href="${href('cicle',x.id)}"><i class="k ${x.k} pl-big"></i><div class="grow"><strong>${esc(x.name)}</strong><div class="muted small">${rang(ws[0].mon,A.addDays(ws.at(-1).mon,6))} · ${x.w} ${x.w===1?'setmana':'setmanes'} · ${Math.round(sum(ws,w=>w.km))} km</div></div><span class="pill">Edita</span></a>`}).join('')}`:''}).join('')}<button type="button" class="ghost as-w" data-addm="" style="margin-top:12px">Afegeix un cicle al final</button></section>
  <section class="card"><h3>Pròximes competicions</h3>${nx.map(c=>filaC(p,c)).join('')||'<p class="muted small">Cap competició al calendari.</p>'}<a class="btn ghost" style="margin-top:12px" href="${href('comps')}">Prioritats i afinament</a></section>
  <a class="btn ghost" href="${href('ajustos')}">Dates i volum del pla</a>`]},
 mes(m){const{p}=m,[y,mm]=U.d.split('-').map(Number),pre=`${y}-${String(mm).padStart(2,'0')}-`,nd=new Date(y,mm,0).getDate(),ds=[];let h='<i></i>'.repeat(A.wd(pre+'01'));
  for(let k=1;k<=nd;k++){const d=pre+String(k).padStart(2,'0'),x=m.dia(d),c=m.cs(d,d).sort((a,b)=>(pr(p,a)||'Z').localeCompare(pr(p,b)||'Z'))[0];if(x)ds.push(x);h+=`<button type="button" class="ghost${d===m.avui?' av':''}" data-d="${d}" aria-label="${k} de ${MONTHS[mm-1]}${x&&!x.off?', '+met(x.m):''}${c?', '+esc(c.t):''}"><b>${k}</b>${c?pill(p,c):x?x.off?'<em class="muted">–</em>':`<em>${n1(x.m/1000)}</em>`:''}${x?`<i class="k ${x.w.m.k}"></i>`:''}</button>`}
  const c=P.compare(ds,m.F,m.avui),cs=m.cs(pre+'01',pre+nd),nom=MONTHS[mm-1];
  return ['Planificació',`<section class="card"><div class="pl-nav"><button type="button" class="ghost" data-mm="-1" aria-label="Mes anterior">‹</button><div><strong>${nom[0].toUpperCase()+nom.slice(1)} ${y}</strong><span class="muted small">${Math.round(sum(ds,x=>x.m)/1000)} km previstos${c.n?`, ${Math.round(c.fm/1000)} km fets`:''}</span></div><button type="button" class="ghost" data-mm="1" aria-label="Mes següent">›</button></div>
  <div class="pl-cal">${DN.map(x=>`<u>${x}</u>`).join('')}${h}</div><p class="muted small" style="margin:10px 0 0">Els números són els quilòmetres de cada dia.</p></section>${cs.length?`<section class="card"><h3>Competicions del mes</h3>${cs.map(c=>filaC(p,c)).join('')}<a class="btn ghost" style="margin-top:12px" href="${href('comps')}">Prioritats i afinament</a></section>`:''}`]},
 // La setmana sencera i, a sota, el dia triat amb els seus entrenaments: de la graella a posar-ne un sense canviar de pantalla.
 set(m){const{p,W,i}=m,w=W[i],ds=m.dies(i),a=sum(ds,x=>x.m),end=A.addDays(w.mon,6),cats=[...new Set([...m.g.members.map(x=>S.swimmers.find(s=>nsKey(s)===x.k)?.group).filter(Boolean)])].sort((a,b)=>CATS.indexOf(a)-CATS.indexOf(b));
  const F=focusSetmana(m,i),D7=[0,1,2,3,4,5,6].map(n=>{const d=A.addDays(w.mon,n),x=ds.find(q=>q.d===d)||null;return{d,n,x,t:sesNom(p,x),e:estat(m,x,F.W[d]||[]),c:m.cs(d,d).sort((a,b)=>(pr(p,a)||'Z').localeCompare(pr(p,b)||'Z'))[0]}}),c=P.compare(ds,m.F,m.avui),pend=D7.filter(q=>['pendent','mig'].includes(q.e[0])&&q.d>=m.avui).length,fins=sum(ds.filter(x=>x.d<=U.d),x=>x.m);
  const per=['AEL','TEC','AEM','AEI','MRP','VO2','RP','VEL'].map(z=>[z,sum(D7.filter(q=>q.t===z),q=>q.x.m)]).filter(q=>q[1]);
  return ['Planificació',`<section class="card gw"><div class="pl-nav"><button type="button" class="ghost" data-w="-1" aria-label="Setmana anterior"${i?'':' disabled'}>‹</button><div><strong>${rang(w.mon,end)}</strong><span class="muted small"><i class="k ${w.m.k}"></i>${esc(w.m.name)}, setmana ${w.j+1} de ${w.m.w}</span></div><button type="button" class="ghost" data-w="1" aria-label="Setmana següent"${i<W.length-1?'':' disabled'}>›</button></div>
  <div class="gw-g" role="group" aria-label="Dies de la setmana">${D7.map(q=>{const nt=sesNT(q.t),m0=q.x&&!q.x.off&&q.x.m;return `<button type="button" class="gz-${q.t}${q.d===U.d?' on':''}${q.d===m.avui?' av':''}" data-gd="${q.d}" aria-pressed="${q.d===U.d}" aria-label="${DL[q.n]} ${curt(q.d)}: ${nt}${m0?', '+met(q.x.m):''}, ${EST[q.e[0]][1]}${q.e[1]?' '+q.e[1]:''}${q.x?.dry&&q.t!=='FISIC'&&m0?', amb treball físic':''}${q.c?', '+esc(q.c.t):''}"><span class="gw-n">${DN[q.n]}<b>${+q.d.slice(8)}</b></span><span class="gw-z">${nt}</span><span class="gw-m">${m0?`${n1(q.x.m/1000)}<small> km</small>`:'–'}</span><span class="gw-e ${q.e[0]}"><i>${EST[q.e[0]][0]}</i><em>${EST[q.e[0]][1]}${q.e[1]?` ${q.e[1]}`:''}</em></span><span class="gw-x">${q.c?pill(p,q.c):q.x?.dry&&q.t!=='FISIC'&&m0?'<small>+ físic</small>':''}</span></button>`}).join('')}</div>
  <p class="gw-l" aria-hidden="true">${['pendent','mig','posat','fet','no'].filter(k=>D7.some(q=>q.e[0]===k)).map(k=>`<span class="${k}"><i>${EST[k][0]}</i>${EST[k][1]}</span>`).join('')}</p>
  <div class="gw-t"><span><b>${n1(a/1000)}</b> km previstos</span><span><b>${n1(fins/1000)}</b> km fins ${DL[A.wd(U.d)].toLowerCase()}</span>${c.n?`<span><b>${n1(c.fm/1000)}</b> km fets</span>`:''}${pend?`<button type="button" class="link" data-pend><b>${pend}</b> per preparar</button>`:D7.some(q=>q.d>=m.avui&&q.e[0]==='posat')?'<span class="ses-ok">✓ Tot preparat</span>':''}</div>
  ${per.length?`<div class="gw-b" aria-hidden="true">${per.map(([z,v])=>`<i class="gz-${z}" style="flex:${v}"></i>`).join('')}</div><p class="gw-k">${per.map(([z,v])=>`<span class="gz-${z}"><i></i>${sesNT(z)} ${n1(v/1000)} km</span>`).join('')}</p>`:''}
  ${w.t<1?`<p class="pl-note">Afinament per a ${esc(w.a.t)}: ${Math.round((1-w.t)*100)} % menys de metres, mateixa intensitat.</p>`:''}${m.cs(w.mon,end).map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}, ${quan(c)}</span></p>`).join('')}</section>
  ${diaHTML(m)}
  <details class="card gw-mes" data-gmes${U.gm?' open':''}><summary>Volum, zones i categories</summary><span class="lbl">Volum de la setmana</span>${step('wk',n1(w.km),'quilòmetres',' km')}${p.over[w.mon]!=null?`<button type="button" class="ghost as-w" data-auto style="margin-top:8px">Torna als ${n1(w.auto)} km del cicle</button>`:''}
  <h3>Zones d’intensitat</h3>${zbar(P.zones(ds))}
  <h3>Per categoria</h3>${cats.length?`<p class="muted small">Mateix entrenament, amb menys metres per als més joves si cal.</p>${cats.map(n=>{const f=p.cats?.[n]??100;return `<div class="pl-ct"><div><strong>${esc(n)}</strong><div class="muted small">${n1(a*f/1e5)} km</div></div>${step('cat:'+esc(n),f,'percentatge de '+esc(n),' %')}</div>`}).join('')}`:`<p class="muted small">Quan el grup tingui nedadors, aquí podràs ajustar els metres de cada categoria.</p><a class="btn ghost" href="#assistencia/grup/${encodeURIComponent(m.g.id)}">Afegeix nedadors</a>`}</details>
  ${realitat(m,ds,'Encara no hi ha metres apuntats aquesta setmana.')}${focusCard(m)}${window.prioritatsHTML?.(m.g.members.map(x=>x.k))||''}`]},
 comps(m){const{p,C}=m,nA=C.some(c=>pr(p,c)==='A');
  return ['Competicions del pla',`<section class="card"><p style="margin:0"><b>A</b>: s’hi arriba afinat. <b>B</b>: important, sense afinar. <b>C</b>: s’hi va entrenant.</p><p class="muted small" style="margin:8px 0 0">A CNE Nedadors, les A i les B surten com a «Important». La lletra no es veu, i els entrenaments tampoc.</p>${FAN_SNAPSHOT.calendar?.date?`<p class="muted small" style="margin:8px 0 0">Dates del calendari provisional de la FAN (${dmy(FAN_SNAPSHOT.calendar.date)}) i de les normatives de la FCN i la RFEN.</p>`:''}${p.kind==='tec'?'<p class="pl-note">En un grup que està aprenent recomano no posar cap A. Els més joves milloren més amb tècnica i constància que buscant pics de forma.</p>':''}</section>
  <section class="card">${C.map(c=>{const x=p.pr[c.id]||['',0];return `<div class="pl-cp"><strong>${esc(c.t)}</strong><div class="muted small">${quan(c)} · ${esc(c.f)}</div>${tria('pr',[['A','A'],['B','B'],['C','C'],['X','No hi va']].map(([q,n])=>[esc(c.id)+','+q,n]),c.id+','+x[0],'Prioritat')}${x[0]==='A'?`<span class="lbl" style="margin-top:10px">Setmanes d’afinament</span>${tria('tp',[0,1,2,3].map(n=>[esc(c.id)+','+n,n||'Cap']),c.id+','+x[1],'Setmanes d’afinament')}<p class="muted small" style="margin:8px 0 0">${x[1]?P.FT[x[1]].map((f,i)=>`Setmana ${i+1}: ${Math.round((1-f)*100)} % menys`).join('. ')+'.':'Sense baixar el volum.'}</p>`:''}${c.own?`<button type="button" class="link" data-delc="${esc(c.id)}">Treu-la</button>`:''}</div>`}).join('')||'<p class="muted">No hi ha competicions dins d’aquestes dates.</p>'}</section>
  <section class="card"><h3>Afegeix una competició</h3>${camp('plCn','Nom','maxlength="60" autocomplete="off"')}<div class="as-two"><div><label for="plC1">Primer dia</label><input id="plC1" type="date" min="${p.start}" max="${m.fi}"></div><div><label for="plC2">Últim dia</label><input id="plC2" type="date" min="${p.start}" max="${m.fi}"></div></div><button type="button" class="ghost as-w" data-addc style="margin-top:12px">Afegeix-la</button></section>
  <section class="card"><h3>Refés els cicles</h3><p class="muted small">${nA?'Torna a repartir base, específic i competició perquè el grup arribi afinat a les A.':'Reparteix els cicles de nou, sense pics de forma. Si marques una A, els cicles s’hi orienten.'} Els canvis que hagis fet als cicles i als volums de setmana es perden, i ho pots desfer.</p><button type="button" class="as-w" data-refes>Refés els cicles</button></section>
  <section class="card"><h3>Per què s’afina així</h3><p style="margin:0">Es baixen els metres i es manté la intensitat. El cos es recupera del cansament acumulat i no perd el ritme de prova. Dues setmanes són el punt de partida habitual, però cada nedador respon diferent.</p></section>`]},
 proves(m){const N=nedadors(m),C=ambProves(m).filter(c=>c.d>=m.avui&&c.pr!=='X'),A0=C.filter(c=>c.prog?.length),vs=A0.slice(0,U.pvn||3),falta=C.filter(c=>!c.prog?.length&&c.pr),sense=N.l.filter(s=>!s.year);
  return['Proves de cada nedador',`${N.tots?`<section class="card"><p class="muted small" style="margin:0">El grup encara no té nedadors: hi surten tots els de l’app.</p></section>`:''}${vs.map(c=>{const per=T.CATS.map(ct=>[ct,N.l.filter(s=>s.year&&T.cat(s.year,c.d)===ct).map(s=>({s,l:[...new Map(c.prog.filter(e=>T.pot(e,s)).map(e=>[T.focus(e),e]).filter(([f])=>f).map(([f,e])=>[f.k,{f,e}])).values()]})).filter(x=>x.l.length)]).filter(([,l])=>l.length);
   return`<section class="card"><h3>${esc(c.t)}</h3><p class="muted small">${curt(c.d)}${c.pr?' · prioritat '+c.pr:''}${c.font?` · <a href="${esc(c.url)}" target="_blank" rel="noopener">normativa</a>`:''}</p>${per.map(([ct,l])=>`<details class="pv"><summary><strong>${ct}</strong><span class="muted small">${l.length===1?'1 nedador':l.length+' nedadors'}</span></summary>${l.map(({s,l})=>{const pf=PRIVAT.prefs(c.id,s.k),pla=s.previst(c.id);return`<div class="pv-s"><strong>${esc(s.name)}</strong><div>${l.filter(x=>!x.f.rel).map(({f,e})=>`<span class="tag${pla.includes(e.n)?' on':''}">${pf[e.dist+'|'+(e.stroke||e.name)]==='v'?'★ ':''}${esc(f.nom)}${s.marques[f.k]?` <b>${fmt(s.marques[f.k])}</b>`:''}</span>`).join('')}</div>${l.some(x=>x.f.rel)?`<small class="muted">Relleus: ${esc(l.filter(x=>x.f.rel).map(x=>x.f.nom).join(', '))}</small>`:''}</div>`}).join('')}</details>`).join('')||'<p class="muted">Cap nedador del grup hi té proves.</p>'}</section>`}).join('')||'<section class="card"><p style="margin:0">Encara no hi ha cap normativa amb proves per a les competicions que venen.</p></section>'}
  ${A0.length>vs.length?`<button type="button" class="ghost as-w" data-mespv>Ensenya’n més</button>`:''}${falta.length?`<section class="card"><h3>Sense programa encara</h3><p style="margin:0">${esc(falta.map(c=>c.t).join(', '))}. Quan la federació publiqui la normativa, hi sortiran les proves.</p></section>`:''}${sense.length?`<section class="card"><p style="margin:0">Falta l’any de naixement de ${esc(sense.map(s=>s.name).join(', '))}.</p></section>`:''}`]},
 cicle(m,id){const{p,W}=m,x=p.m.find(q=>q.id===id);if(!x)return V.any(m);const ws=W.filter(w=>w.m===x),i=p.m.indexOf(x),mx=Math.max(...ws.map(w=>w.km),1);
  return ['Edita el cicle',`<section class="card">${camp('plN','Nom',`data-f="name" maxlength="50" value="${esc(x.name)}"`)}<div class="field"><span class="lbl">Tipus</span>${xips('k',Object.entries(K),x.k,'Tipus')}</div>${camp('plG','Objectiu',`data-f="goal" maxlength="120" value="${esc(x.goal)}"`)}</section>
  <section class="card"><h3>${rang(ws[0].mon,A.addDays(ws.at(-1).mon,6))}</h3><div class="pl-mb">${ws.map(w=>`<div><em>${n1(w.km)}</em><i class="k ${x.k}${w.t<1?' tp':''}" style="height:${Math.max(3,w.km/mx*90)}px"></i><span>S${w.j+1}</span></div>`).join('')}</div><div class="as-two field"><div><span class="lbl">Setmanes</span>${step('mw',x.w,'setmanes')}</div><div><span class="lbl">Km per setmana</span>${step('mk',x.km,'quilòmetres')}</div></div><span class="lbl">Com es reparteix</span>${xips('pt',Object.entries(P.PT).map(([k,n])=>[k,n[0]]),x.pt,'Com es reparteix')}${ws.some(w=>w.t<1)?'<p class="pl-note">Les barres ratllades són l’afinament.</p>':''}</section>
  <section class="card"><div class="field"><label for="plM">Macrocicle</label><select id="plM" data-f="mac">${p.macs.map((n,k)=>`<option value="${k}"${k===x.mac?' selected':''}>${esc(n)}</option>`).join('')}<option value="+">Crea’n un de nou</option></select></div>${camp('plR','Nom del macrocicle',`data-f="macn" maxlength="40" value="${esc(p.macs[x.mac])}"`)}</section>
  <div class="as-two"><button type="button" class="ghost" data-mv="-1"${i?'':' disabled'}>Mou abans</button><button type="button" class="ghost" data-mv="1"${i<p.m.length-1?'':' disabled'}>Mou després</button><button type="button" class="ghost" data-addm="${esc(x.id)}">Afegeix-ne un després</button><button type="button" class="ghost" data-delm${p.m.length>1?'':' disabled'}>Esborra</button></div>`]},
 ajustos(m){const p=m.p;return ['Dates i volum',`<section class="card"><div class="field"><label for="plS">Primera setmana</label><input id="plS" type="date" data-f="start" value="${p.start}"></div><p class="muted small">Si la canvies, tots els cicles es mouen. Ara el pla acaba el ${curt(m.fi)}.</p>${A.current(m.g).length?`<p class="muted small">Els dies i els minuts surten de l’horari del grup.</p>`:`<div class="field"><span class="lbl">Minuts per sessió</span>${step('pmin',p.min||90,'minuts',' min')}</div><p class="muted small">El grup encara no té horari. De moment compto de dilluns a divendres.</p>`}<a class="btn ghost" href="#assistencia/grup/${encodeURIComponent(m.g.id)}">Obre l’horari del grup</a></section><button type="button" class="ghost as-w" data-delp>Esborra aquest pla</button>`]}
};
function crea(g){const t=todayISO(),ho=A.current(g).length,q=nou.g===g.id?nou:nou={g:g.id,kind:/tecn|escola|benj/i.test(g.name)?'tec':'comp',start:P.monday(t),end:(+t.slice(5,7)>=8?+t.slice(0,4)+1:t.slice(0,4))+'-07-31',km:'',min:U['pm'+g.id]||''};
 return `<section class="card"><h3>Crea el pla de ${esc(g.name)}</h3><p class="muted small">Et proposo uns cicles i després ho pots canviar tot.</p>
 <div class="field"><span class="lbl">Què busca aquest grup</span>${tria('kind',[['comp','Competir'],['tec','Aprendre']],q.kind,'Què busca aquest grup')}<div class="hint">${q.kind==='comp'?'Base, específic i competició, amb afinament per a les competicions A.':'Blocs de tècnica, sense pics de forma.'}</div></div>
 <div class="as-two field"><div><label for="plS">Comença</label><input id="plS" type="date" data-n="start" value="${q.start}"></div><div><label for="plE">Acaba</label><input id="plE" type="date" data-n="end" value="${q.end}"></div></div><p class="hint">El pla va per setmanes i comença el dilluns.</p>
 ${camp('plK','Quilòmetres en una setmana normal',`data-n="km" inputmode="decimal" autocomplete="off" value="${esc(q.km)}"`)}${ho?'':camp('plI','Minuts per sessió',`data-n="min" inputmode="numeric" autocomplete="off" value="${esc(q.min)}"`)}
 ${senseValidar('pla')}<button type="button" class="as-w" data-crea>Crea el pla</button></section>`}
const cap=()=>`<nav class="seg big pl-top" aria-label="Entrenaments"><a href="#entrenaments"${route().tab==='entrenaments'?' aria-current="page"':''}>Biblioteca</a><a href="#planificacio"${route().tab==='planificacio'?' aria-current="page"':''}>Planificació</a></nav>`;
window.planCap=cap;
window.drawPlan=()=>{const gs=grups(),g=G();let[v,x]=lloc();let t='Planificació',h;
 if(!g)h=`<section class="card"><h3>Primer, els grups</h3><p>Cada grup té el seu pla. Són els mateixos grups que fas servir per passar llista.</p><button type="button" class="as-w" data-dos>Crea Competició i Tecnificació 1</button><a class="btn ghost" style="margin-top:10px" href="#assistencia/grups">Crea’ls jo mateix</a></section>`;
 else{const p=D.plans[g.id];if(p?.srv)h=`<section class="card alert"><h3>Canvis de dos entrenadors</h3><p>Un altre entrenador ha canviat el pla de ${esc(g.name)} mentre tu també el canviaves. Quina versió és la bona?</p><div class="as-two"><button type="button" class="ghost" data-cf="meva">La teva</button><button type="button" class="ghost" data-cf="seva">La seva</button></div></section>`;
  else{if(v==='dia'){if(/^\d{4}-\d\d-\d\d$/.test(x)){U.d=x;U.mon=P.monday(x);triaCat()}v='set';try{history.replaceState(null,'',href('set'))}catch{return location.replace(href('set'))}}const m=M();if(!m)h=crea(g);else{[t,h]=V[v](m,x);duresa(m)}}}
 desaU();$('#title').textContent=t;const alt=['any','mes','set'].includes(v)||!pla(g);
 $('#main').innerHTML=`<div class="pl">${alt?cap():`<div class="as-top"><a class="as-back" href="${href('any')}">‹ Planificació</a></div>`}${gs.length>1?`<div class="chips" style="margin-bottom:12px">${gs.map(q=>`<button type="button" class="chip" data-g="${esc(q.id)}" aria-pressed="${q===g}">${esc(q.name)}</button>`).join('')}</div>`:''}${pla(g)&&alt&&!D.plans[g.id].srv?tria('v',[['any','Any'],['mes','Mes'],['set','Setmana']],v,'Vista'):''}${h}</div>`};
// Per a CNE Nedadors: el calendari de cada nedador segons el pla del seu grup, amb les A i les B com a importants.
// Mai hi van ni l'entrenament, ni el tipus de sessió, ni la lletra de la prioritat.
window.compsNedadors=()=>{const o=new Map(),guarda={mon:U.mon,d:U.d};try{for(const g of grups()){const m=pla(g)&&M(g);if(!m)continue;const C=ambProves(m),N=nedadors(m);if(N.tots)continue;
  for(const c of m.C){if(c.e<m.avui||!veu(m.p,c))continue;const q=C.find(x=>x.id===c.id),imp=['A','B'].includes(pr(m.p,c));
   for(const s of N.l){if(q?.prog?.length&&!q.prog.some(e=>T.pot(e,s)))continue;const l=o.get(s.k)||o.set(s.k,new Map()).get(s.k),ja=l.get(c.id);if(ja){if(imp)ja.imp=1;continue}
    l.set(c.id,{ev:c.id,cal:1,title:c.t.slice(0,120),date:c.d,...(c.e>c.d?{end:c.e}:{}),city:c.lloc||'',events:[],...(imp?{imp:1}:{}),...(c.dubte?{dub:1}:{}),...(c.ini?{ini:1}:{})})}}}}finally{Object.assign(U,guarda)}
 return new Map([...o].map(([k,l])=>[k,[...l.values()]]))};
const pinta=()=>{if(route().tab==='planificacio')drawPlan()};
const vesA=(v,x)=>{const h=href(v,x);if(location.hash===h)pinta();else location.hash=h};

// Mitjana de la duresa que els nedadors del grup marquen a «Com estàs». Només es llegeix i no es desa al mòbil.
async function duresa(m){const id=m.g.id;if(rpe[id]&&Date.now()-rpe[id].at<6e5||!nsState().on||m.p.start>m.avui)return;rpe[id]={at:Date.now(),d:rpe[id]?.d||{}};
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session)return;const ks=new Set(m.g.members.map(x=>x.k)),{data:pf}=await sb.from('profiles').select('id,swimmer_id').eq('role','nedador'),ids=(pf||[]).filter(x=>ks.has(x.swimmer_id)).map(x=>x.id);if(ids.length<3)return;
  const per={};for(let k=0;k<10;k++){const{data,error}=await sb.from('feedback').select('day,rpe').in('user_id',ids).eq('kind','dia').not('rpe','is',null).gte('day',m.p.start).order('id').range(k*1000,k*1000+999);if(error)throw error;for(const f of data)(per[f.day]??=[]).push(f.rpe);if(data.length<1000)break}
  const d={};for(const[k,l]of Object.entries(per))if(l.length>=3)d[k]=sum(l,x=>x)/l.length;rpe[id].d=d;if(Object.keys(d).length&&!document.activeElement?.matches('input,select'))pinta()}catch(e){console.warn(e)}}

// ——— Accions ———
const main=document.getElementById('main'),edD=(p,k,v)=>{p.days[U.d]={...p.days[U.d],[k]:v}};
const setW=(m,i)=>{U.mon=m.W[cl(i,0,m.W.length-1)].mon;U.d=m.now===m.W.findIndex(w=>w.mon===U.mon)?m.avui:U.mon;pinta()};
// Obre un dia sense sortir de la setmana. Al mòbil baixa fins als entrenaments; a l'iPad ja es veuen.
function veDia(d){U.d=d;U.mon=P.monday(d);triaCat();pinta();main.querySelector(`[data-gd="${d}"]`)?.focus({preventScroll:true});const q=$('#gwDia'),c=q?.getBoundingClientRect();if(c&&c.top>innerHeight*.45)scrollTo({top:c.top+scrollY-(innerWidth>=760?innerHeight*.4:76),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
// En obrir un dia, si la categoria triada ja té entrenament, es passa a la primera que encara no en té.
function triaCat(){const m=M(),ses=m?.p.days[U.d]?.ses;if(!ses?.[U.sc])return;const q=(focusSetmana(m,m.i).W[U.d]||[]).find(g=>!ses[g.id]);if(q)U.sc=q.id}
const diaPendent=(m,des)=>{const W=focusSetmana(m,m.i).W;return m.dies(m.i).find(x=>x.d>=des&&['pendent','mig'].includes(estat(m,x,W[x.d]||[])[0]))?.d||''};
main.addEventListener('click',e=>{if(route().tab!=='planificacio')return;const y=e.target.closest('#plYr');
 if(y){const r=y.getBoundingClientRect(),m=M();setW(m,Math.floor((e.clientX-r.left)/r.width*m.W.length));$('#plYr')?.focus({preventScroll:true});return}
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,g=G();
 if(d.g){U.g=d.g;U.mon='';if(['cicle'].includes(lloc()[0]))return vesA('any');return pinta()}
 if('dos'in d){for(const[n,min]of[['Competició',105],['Tecnificació 1',75]])U['pm'+window.assistNouGrup(n)]=min;U.g=grups()[0].id;pinta();toast('Grups creats. Hi pots posar l’horari i els nedadors quan vulguis.');return}
 if(d.kind){nou.kind=d.kind;return pinta()}
 if(d.cf){const p=D.plans[g.id],o=p.srv;if(d.cf==='seva')D.plans[g.id]=o;else{p.v=o.v;delete p.srv;p.dirty=Date.now()}desa();sincronitza();return pinta()}
 if('crea'in d){const n=x=>Number(String(x).replace(',','.')),km=n(nou.km),ho=A.current(g).length,min=ho?null:n(nou.min);
  if(!(nou.start&&nou.end>nou.start))return toast('La data final ha de ser després de la d’inici.');if(P.diff(nou.start,nou.end)>420)return toast('El pla pot durar com a màxim 60 setmanes.');if(!(km>=1&&km<=80))return toast('Escriu els quilòmetres d’una setmana normal, entre 1 i 80.');if(!ho&&!(min>=15&&min<=240))return toast('Escriu els minuts per sessió, entre 15 i 240.');
  const p={id:g.id,start:P.monday(nou.start),end:nou.end,km,min,kind:nou.kind,pr:{},own:[],over:{},days:{},cats:{},deleted:false,v:D.plans[g.id]?.v||0};Object.assign(p,P.propose(p,[],uid));D.plans[g.id]=p;U.mon='';toca(g.id);toast('Pla creat. Ara marca les competicions importants.');return vesA('comps')}
 const m=M();if(!m)return;const p=m.p,me=p.m.find(x=>x.id===lloc()[1]);
 if(d.v){if(d.v==='set'&&lloc()[0]==='mes')U.mon=P.monday(U.d);vesA(d.v)}
 else if(d.w){setW(m,m.i+ +d.w);main.querySelector(`[data-w="${d.w}"]`)?.focus({preventScroll:true})}
 else if(d.mm){const[a,c]=U.d.split('-').map(Number),t=A.iso(new Date(a,c-1+ +d.mm,1,12));if(A.addDays(t,31)<p.start||t.slice(0,7)<p.start.slice(0,7)||t>m.fi)return toast('És fora del pla.');U.d=t<p.start?p.start:t;pinta()}
 else if(d.gd)veDia(d.gd)
 else if('pend'in d){const t=diaPendent(m,m.avui);if(t)veDia(t)}
 else if(d.d){if(d.d<p.start||d.d>m.fi)return toast('És fora del pla.');U.mon=P.monday(d.d);vesA('dia',d.d)}
 else if(d.st){const j=d.st.lastIndexOf(','),k=d.st.slice(0,j),n=+d.st.slice(j+1),x=lloc()[0]==='set'?m.dia(U.d):null,w=m.W[m.i];
  canvi('Canvi desat',p=>{if(k==='wk')p.over[w.mon]=cl(w.km+n,0,100);else if(k==='dm')edD(p,'m',cl(x.m+n*100,0,15000));else if(k==='min')edD(p,'min',cl(x.min+n*5,0,300));else if(k==='r')edD(p,'r',cl(x.r+n,1,10));else if(k==='mw')me.w=cl(me.w+n,1,16);else if(k==='mk')me.km=cl(me.km+n,0,100);else if(k==='pmin')p.min=cl((p.min||90)+n*5,15,240);else if(k.startsWith('cat:')){const c=k.slice(4);(p.cats??={})[c]=cl((p.cats[c]??100)+n*5,30,130)}});
  main.querySelector(`[data-st="${CSS.escape(d.st)}"]`)?.focus({preventScroll:true})}
 else if('mespv'in d){U.pvn=(U.pvn||3)+3;pinta()}
 else if('auto'in d)canvi('Volum del cicle recuperat',p=>delete p.over[m.W[m.i].mon])
 else if('dauto'in d)canvi('Dia recuperat',p=>delete p.days[U.d])
 else if(d.off)canvi(d.off==='1'?'Dia sense entrenament':'Entrenament recuperat',p=>{edD(p,'off',1);if(d.off==='0'){delete p.days[U.d].off;if(!Object.keys(p.days[U.d]).length)delete p.days[U.d]}})
 else if(d.z)canvi('Tipus canviat',p=>{edD(p,'z',d.z);delete p.days[U.d].r;delete p.days[U.d].lib})
 else if(d.k)canvi('Tipus canviat',()=>me.k=d.k)
 else if(d.pt)canvi('Repartiment canviat',()=>me.pt=d.pt)
 else if(d.pr){const j=d.pr.lastIndexOf(','),c=d.pr.slice(0,j),q=d.pr.slice(j+1),o=m.C.find(x=>x.id===c),ja=p.pr[c]?.[0]===q;canvi(ja?'Prioritat treta':'Prioritat canviada',p=>{if(ja)delete p.pr[c];else p.pr[c]=[q,q==='A'?(p.kind==='tec'?0:2):0,{t:o.t,d:o.d,e:o.e}]})}
 else if(d.tp){const j=d.tp.lastIndexOf(',');canvi('Afinament canviat',p=>p.pr[d.tp.slice(0,j)][1]=+d.tp.slice(j+1))}
 else if('refes'in d)canvi('Cicles refets',p=>{const f=A.addDays(m.fi,0);p.end=f;Object.assign(p,P.propose(p,m.C,uid));p.over={}})
 else if('addc'in d){const t=$('#plCn').value.trim(),a=$('#plC1').value,z=$('#plC2').value||a;if(!t||!a)return toast('Escriu el nom i el primer dia.');if(z<a||a<p.start||z>m.fi)return toast('Revisa les dates: han de ser dins del pla.');canvi('Competició afegida',p=>(p.own??=[]).push({id:'own-'+uid(),t,d:a,e:z}))}
 else if(d.delc)canvi('Competició treta',p=>{p.own=p.own.filter(c=>c.id!==d.delc);delete p.pr[d.delc]})
 else if('addm'in d){const i=d.addm?p.m.findIndex(x=>x.id===d.addm):p.m.length-1,n={id:uid(),mac:p.m[i].mac,k:p.kind==='tec'?'tecnica':'base',name:'Cicle nou',w:3,km:p.m[i].km,pt:'estable',goal:''};canvi('Cicle afegit',p=>p.m.splice(i+1,0,n));vesA('cicle',n.id)}
 else if('delm'in d){canvi('Cicle esborrat',p=>{p.m=p.m.filter(x=>x!==me)});location.replace(href('any'))}
 else if(d.mv)canvi('Cicle mogut',p=>{const i=p.m.indexOf(me);p.m.splice(i,1);p.m.splice(i+ +d.mv,0,me)})
 else if(d.aj){if(d.aj==='0'){U['nr'+g.id]=m.W[m.now].mon;pinta()}else{const j=d.aj.lastIndexOf(',');canvi('Pla ajustat',p=>p.m.find(x=>x.id===d.aj.slice(0,j)).km=+d.aj.slice(j+1))}}
 else if('delp'in d){if(!confirm('Vols esborrar aquest pla?'))return;canvi('Pla esborrat',p=>p.deleted=true);vesA('any')}
});
main.addEventListener('keydown',e=>{if(e.target.id!=='plYr')return;const k={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];if(k){e.preventDefault();const m=M();setW(m,m.i+k);$('#plYr').focus({preventScroll:true})}});
main.addEventListener('input',e=>{const n=e.target.dataset?.n;if(n&&route().tab==='planificacio')nou[n]=e.target.value});
main.addEventListener('toggle',e=>{if(e.target.dataset?.edia!=null){U.ed=e.target.open?1:0;desaU()}if(e.target.dataset?.gmes!=null){U.gm=e.target.open?1:0;desaU()}const k=e.target.dataset?.pv;if(k&&e.target.open){U.pv=U.d+k;desaU()}},true);
main.addEventListener('change',e=>{if(route().tab!=='planificacio')return;const fo=e.target.dataset?.fo;if(fo){const v=e.target.value;U.pv=U.d+fo;canvi('Prova canviada',p=>edD(p,'fo',{...p.days[U.d]?.fo,[fo]:v}));return}const f=e.target.dataset?.f;if(!f)return;const v=e.target.value.trim(),me=pla(G())?.m.find(x=>x.id===lloc()[1]);
 if(f==='t'||f==='dry')canvi('Canvi desat',p=>edD(p,f,v||(f==='t'?'Sessió':'')));
 else if(f==='lib'){const l=library().find(x=>x.id===v);canvi(l?'Entrenament posat al dia':'Entrenament tret',p=>{if(!l){delete p.days[U.d].lib;return}edD(p,'lib',l.id);edD(p,'t',l.name.slice(0,80));const k=metres(parseTraining(l.text));if(k)edD(p,'m',k)})}
 else if(f==='name'||f==='goal')canvi('Canvi desat',()=>me[f]=v||(f==='name'?'Cicle':''));
 else if(f==='mac')canvi('Macrocicle canviat',p=>{if(v==='+'){p.macs.push('Macrocicle '+(p.macs.length+1));me.mac=p.macs.length-1}else me.mac=+v});
 else if(f==='macn')canvi('Canvi desat',p=>p.macs[me.mac]=v||'Macrocicle');
 else if(f==='start'&&v)canvi('Dates canviades',p=>{p.start=P.monday(v);U.mon=''})});

// ——— Sincronització ———
// Llicències FCN i RFEN de cada nedador: {nedador:{FCN:{v:'s'|'n'|'',at}}}. Van en una fila pròpia de train_plans, marcada com a esborrada
// perquè cap pantalla la prengui per un pla. Si dos entrenadors en marquen alhora, no es pregunta: val l'última de cada nedador.
const LIC='cne-llicencies',licJunta=(a={},b={})=>{const o=structuredClone(a);for(const[k,x]of Object.entries(b||{}))for(const[g,y]of Object.entries(x))if(!(o[k]?.[g]?.at>=y.at))(o[k]??={})[g]=y;return o};
const licFila=()=>D.plans[LIC]??={id:LIC,deleted:true,lic:{},v:0};
const lic={get:(k,g)=>D.plans[LIC]?.lic?.[k]?.[g]?.v||'',posa(k,g,v){const p=licFila();(p.lic[k]??={})[g]={v,at:Date.now()};toca(LIC)}};
// Les que s'havien marcat abans només eren en aquest mòbil.
if(S.lic){for(const[k,x]of Object.entries(S.lic))for(const[g,v]of Object.entries(x))if(v&&!lic.get(clClau(k),g)){const p=licFila();(p.lic[clClau(k)]??={})[g]={v,at:1};p.dirty=Date.now()}delete S.lic;desa();save()}
const net=({dirty,srv,v,...x})=>x;
async function sincronitza(){if(typeof nsState!=='function'||!nsState().on)return;if(busy){again=true;return}busy=true;let nou=false;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session)return;
  for(const x of Object.values(D.plans)){if(!x.dirty||x.srv)continue;const marca=x.dirty,{data,error}=await sb.rpc('plan_push',{p_id:x.id,p_plan:net(x),p_base:x.v||0});if(error)throw error;const y=D.plans[x.id];
   if(data.result==='conflicte'&&x.id===LIC){y.lic=licJunta(y.lic,data.plan.lic);y.v=data.v;y.dirty=Date.now();again=true}else if(data.result==='conflicte'){y.srv={...data.plan,v:data.v};nou=true}else{y.v=data.v;if(y.dirty===marca)delete y.dirty;else again=true}desa()}
  const{data,error}=await sb.rpc('plan_pull');if(error)throw error;
  for(const r of data){const l=D.plans[r.id];if(l&&(l.dirty||l.srv||l.v===r.v))continue;D.plans[r.id]={...r.plan,v:r.v};nou=true}desa()}
 catch(e){if(!/PGRST202|plan_pu/.test((e&&(e.code+' '+e.message))||''))console.warn('Planificació: no s’ha pogut sincronitzar',e)}
 finally{busy=false;if(nou&&!document.activeElement?.matches('input,select'))pinta();if(again){again=false;clearTimeout(timer);timer=setTimeout(sincronitza,1500)}}}
window.PLA={U,M,G,pla,canvi,edD,pinta,focusSetmana,curtNom,curt,met,href,DL,veDia,diaPendent,plans:()=>D.plans,lic};
(window.CUES??=[]).push({nom:'Planificació',pendents:()=>Object.values(D.plans).filter(p=>p.dirty).length,conflictes:()=>Object.values(D.plans).filter(p=>p.srv).length,sincronitza});
addEventListener('online',sincronitza);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronitza()});setTimeout(sincronitza,3500);
if(route().tab==='entrenaments')render();
}
