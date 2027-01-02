'use strict';
// ——— Sincronització entre entrenadors i mòbils ———
// Tot es desa primer al mòbil. El que falta per enviar no és una llista a part: és la diferència entre el que hi ha ara i
// l'última versió que el servidor va confirmar (base). Així res no es perd si l'app es tanca a mig enviar, i enviar-ho dues vegades no fa res.
// 'ned': una fitxa per nedador (ritmes, marques a mà, proves previstes, qui no ve), compartida entre els entrenadors que el porten.
// 'own' i 'live': entrenaments propis i sessions en directe, només del compte que els ha fet.
const NUVOL=(()=>{
 const K='cne-nuvol-v1',J=JUNTA,ESPERA=[5,15,30,60,120,300];
 let N={base:{},morts:{},des:null,conf:[],...BOVEDA.get(K)},timer=null,ocupat=false,altre=false,intents=0,estat=nsState().on?'':'local';
 const desaN=()=>BOVEDA.set(K,N);
 const resum=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length};
 const base=(kind,data)=>kind==='live'?resum(J.canon(data)):data;
 const mateix=(kind,b,data)=>b!==undefined&&(kind==='live'?b===resum(J.canon(data)):J.igual(b,data));
 const idNed=k=>k.startsWith('man-')?k:'fan-'+k;
 // Estat d'ara, en fitxes.
 function docs(){const o=new Map(),clau=new Map();
  const ned=k=>{let d=o.get('ned|'+k);if(!d)o.set('ned|'+k,d={});return d};
  for(const s of S.swimmers||[]){const k=nsKey(s);clau.set(s.id,k);Object.assign(ned(k),{fitxa:1,name:s.name,year:Number(s.year)||undefined,sex:s.sex||undefined,group:s.group||undefined,refs:s.refs&&Object.keys(s.refs).length?s.refs:undefined})}
  for(const m of S.manual||[]){const k=clau.get(m.s)||m.s;if(!k)continue;const d=ned(k),{s,...r}=m;d.name=d.name||m.name;d.year=d.year||Number(m.year)||undefined;(d.man=d.man||[]).push(r)}
  for(const[ev,by]of Object.entries(S.plan||{}))for(const[id,l]of Object.entries(by||{}))if(l?.length){const k=clau.get(id);if(k)(ned(k).plan??={})[ev]=[...l].sort((a,b)=>a-b)}
  for(const[ev,l]of Object.entries(S.relayOut||{}))for(const id of l||[]){const k=clau.get(id);if(k)(ned(k).out??=[]).push(ev)}
  // Tests de control, debriefings i objectius (seguiment.js).
  for(const[k,f]of Object.entries(S.fit||{}))if(o.has('ned|'+k))for(const c of['tests','deb','obj','cal'])if(f[c]?.length)ned(k)[c]=[...f[c]].sort((a,b)=>String(a.id).localeCompare(b.id));
  for(const[k,d]of o)if(k.startsWith('ned|')){d.man?.sort((a,b)=>String(a.id).localeCompare(b.id));d.out?.sort()}
  for(const w of S.own||[])o.set('own|'+w.id,w);
  for(const s of window.liveHist?.()||[])if(!s.discarded)o.set('live|'+s.id,s);
  return o}
 // Posa al mòbil una fitxa que ve del servidor (o ja ajuntada). null = esborrada.
 function posa(kind,id,d){
  if(kind==='own'){const i=S.own.findIndex(x=>x.id===id);if(!d){if(i>=0)S.own.splice(i,1)}else if(i>=0)S.own[i]=d;else S.own.push(d);return}
  if(kind==='live'){if(d)window.livePosa?.(d);return}
  let s=S.swimmers.find(x=>nsKey(x)===id);
  if((!d||!d.fitxa)&&s){S.swimmers=S.swimmers.filter(x=>x!==s);if(S.swimmer===s.id)S.swimmer='';s=null}
  if(!d&&!id.startsWith('man-'))S.fanSeen=[...new Set([...(S.fanSeen||[]),id])];
  if(d?.fitxa){if(!s){s={id:idNed(id),name:d.name,refs:{}};if(!id.startsWith('man-'))s.fanId=id;S.swimmers.push(s)}
   s.name=d.name;s.year=d.year||null;s.sex=d.sex||'';if(d.group)s.group=d.group;s.refs=structuredClone(d.refs||{})}
  S.manual=[...(S.manual||[]).filter(m=>m.s!==id&&m.s!==idNed(id)),...(d?.man||[]).map(m=>({...m,s:id}))];
  // Els calibratges només creixen: si un mòbil amb una versió antiga els envia sense, els d'aquí es conserven i es tornen a enviar.
  {const f={};for(const c of['tests','deb','obj'])if(d?.[c]?.length)f[c]=structuredClone(d[c]);const cal=d?CALIBRA.uneix(S.fit?.[id]?.cal,structuredClone(d.cal)):[];if(cal.length)f.cal=cal;S.fit=S.fit||{};if(Object.keys(f).length)S.fit[id]=f;else delete S.fit[id]}
  const lid=s?.id||idNed(id);S.plan=S.plan||{};S.relayOut=S.relayOut||{};
  for(const ev of new Set([...Object.keys(S.plan),...Object.keys(d?.plan||{})])){const l=s&&d?.plan?.[ev];if(l?.length)(S.plan[ev]??={})[lid]=[...l];else if(S.plan[ev])delete S.plan[ev][lid]}
  for(const ev of new Set([...Object.keys(S.relayOut),...(d?.out||[])])){const l=new Set(S.relayOut[ev]||[]);s&&d?.out?.includes(ev)?l.add(lid):l.delete(lid);if(l.size)S.relayOut[ev]=[...l];else delete S.relayOut[ev]}}
 // Deixa només els nedadors que aquest entrenador porta ara. Una fitxa feta a mà que encara no ha sortit mai d'aquest mòbil no es toca.
 function nomes(qui){const Q=new Set(qui),fora=[...docs().keys()].filter(k=>k.startsWith('ned|')).map(k=>k.slice(4)).filter(k=>!Q.has(k)&&(!k.startsWith('man-')||N.base['ned|'+k]?.v>0&&!N.base['ned|'+k].no));
  for(const k of fora){posa('ned',k,null);S.fanSeen=(S.fanSeen||[]).filter(x=>x!==k)}for(const k of Object.keys(N.base))if(k.startsWith('ned|')&&!Q.has(k.slice(4)))delete N.base[k];for(const k of fora)delete N.morts['ned|'+k];
  N.conf=N.conf.filter(c=>c.kind!=='ned'||Q.has(c.id));N.des=null;save();desaN();return fora.length}
 const pendents=()=>{let n=Object.keys(N.morts).length;for(const[k,d]of docs())if(!mateix(k.split('|')[0],N.base[k]?.b,d))n++;return n};
 // Altres mòduls amb cua pròpia: assistència i planificació.
 const cues=()=>(window.CUES||[]);
 // Un mòdul que no ha pogut enviar una cosa ho ha de dir aquí: a la capçalera i a Ajustos.
 const falla=()=>errors.length?`${errors.length===1?'1 fitxa no s’ha pogut enviar':errors.length+' fitxes no s’han pogut enviar'}: ${errors[0].t}`:cues().map(c=>c.error?.()).find(Boolean)||'';let errors=[];
 const totalPendents=()=>cues().reduce((n,c)=>n+c.pendents(),0)+pendents();
 function anota(kind,id,nom,conf){for(const c of conf)N.conf.unshift({kind,id,nom:nom||'',at:Date.now(),...c});N.conf.splice(60)}
 async function sincronitza(){
  if(!BOVEDA.obert()||!nsState().on)return;if(ocupat){altre=true;return}ocupat=true;let canvi=false;
  try{if(!navigator.onLine)throw Object.assign(new Error('offline'),{xarxa:1});
   const sb=await nsGet(),{data:{session}}=await sb.auth.getSession();if(!session)throw new Error('sense sessió');
   const crida=async(f,a)=>{const{data,error}=await sb.rpc(f,a);if(error)throw error;return data};
   // Fitxes que el servidor té i aquí falten sense que ningú les hagi esborrat (memòria del mòbil perduda): es tornen a baixar.
   {const ara=docs(),buit=![...ara.keys()].some(k=>k.startsWith('ned|'));for(const[k,b]of Object.entries(N.base)){if(b.x||b.no||b.b===undefined||k.startsWith('live|')||ara.has(k)||N.morts[k])continue;
     // Només tenia marques a mà i s'ha tret l'última: això sí que és esborrar.
     if(k.startsWith('ned|')&&!b.b.fitxa&&!buit)N.morts[k]={v:b.v,at:Date.now()};else{delete N.base[k];N.des=null}}}
   // 1. Rebre. Un marge de 5 minuts evita perdre un canvi que s'estava desant alhora.
   const p=await crida('sync_pull',{p_since:N.des?new Date(Date.parse(N.des)-3e5).toISOString():null}),ara=docs();
   for(const r of p.rows){const k=r.kind+'|'+r.id,b=N.base[k],l=ara.get(k);if(b?.v===r.v||N.morts[k])continue;
    if(r.deleted){if(l&&b&&!mateix(r.kind,b.b,l)){anota(r.kind,r.id,l.name,[{cami:'fitxa',queda:'la d’aquest mòbil',altra:'esborrada'}]);N.base[k]={v:r.v}}else if(!l||b){posa(r.kind,r.id,null);delete N.base[k];N.base[k]={v:r.v,x:1};canvi=true}else N.base[k]={v:r.v};continue}
    if(!l||(b&&mateix(r.kind,b.b,l))){posa(r.kind,r.id,r.data);canvi=true}
    else if(r.kind!=='live'){const j=J.junta(b?.b,l,r.data);anota(r.kind,r.id,l.name,j.conf);posa(r.kind,r.id,j.v);canvi=true}
    N.base[k]={v:r.v,b:base(r.kind,r.data)}}
   N.des=p.now;if(canvi)save();desaN();
   // 2. Enviar.
   for(const[k,m]of Object.entries(N.morts)){const[kind,id]=[k.slice(0,k.indexOf('|')),k.slice(k.indexOf('|')+1)];
    const r=await crida('sync_push',{p_kind:kind,p_id:id,p_data:null,p_base:m.v||0});
    if(r.result==='conflicte')m.v=r.v;// l'ha canviada un altre: qui esborra ho ha confirmat, es torna a provar amb la versió nova
    else{delete N.morts[k];N.base[k]={v:r.v,x:1}}desaN()}
   // S'envia i es dona per enviada una còpia: si l'entrenador canvia la fitxa mentre viatja, el canvi queda pendent i surt després.
   const mal=[];for(const[k,viu]of docs()){const d=JSON.parse(JSON.stringify(viu)),kind=k.slice(0,k.indexOf('|')),id=k.slice(k.indexOf('|')+1),b=N.base[k];if(mateix(kind,b?.b,d))continue;
    // Si el servidor en rebutja una, les altres s'envien igual i aquella es diu.
    let r;try{r=await crida('sync_push',{p_kind:kind,p_id:id,p_data:d,p_base:b?.v||0})}catch(e){if(DESAT.xarxa(e)||/PGRST/.test(e?.code||''))throw e;console.warn('Sincronització, '+kind,e?.message);mal.push({k,t:kind==='live'?`l’entrenament en directe «${d.name}» ${DESAT.motiu(e)}`:kind==='own'?`l’entrenament «${d.name}» ${DESAT.motiu(e)}`:`${d.name} ${DESAT.motiu(e)}`});continue}
    if(r.result==='ok')N.base[k]={v:r.v,b:base(kind,d)};
    else if(r.result==='conflicte'){altre=true;if(r.data&&kind!=='live'){const j=J.junta(b?.b,docs().get(k)||d,r.data);anota(kind,id,d.name,j.conf);posa(kind,id,j.v);save();canvi=true;N.base[k]={v:r.v,b:base(kind,r.data)}}else N.base[k]={v:r.v}}
    // 'prohibit': aquest entrenador no porta aquest nedador. Es queda al mòbil i no bloqueja la resta.
    else N.base[k]={v:0,b:base(kind,d),no:1};
    desaN()}
   errors=mal;estat='ok';if(!falla())intents=0;N.at=Date.now();desaN()}
  catch(e){const t=(e?.code||'')+' '+(e?.message||'');estat=/PGRST202|sync_pu/.test(t)?'local':e?.xarxa||/fetch|network|load failed/i.test(t)?'sense':'error';if(estat==='error')console.warn('Sincronització',t)}
  finally{ocupat=false;if(canvi&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,select,textarea'))render();pinta();
   if(altre&&estat==='ok'){altre=false;aviat(800)}else if(estat==='sense'||estat==='error'||falla())torna()}}
 // Reintents: cada cop més espaiats, i de seguida quan torna la connexió.
 function torna(){clearTimeout(timer);if(!navigator.onLine)return;timer=setTimeout(tot,ESPERA[Math.min(intents++,ESPERA.length-1)]*1000)}
 function aviat(ms=1500){if(!BOVEDA.obert())return;clearTimeout(timer);timer=setTimeout(sincronitza,ms);pinta()}
 async function tot(){await Promise.allSettled(cues().map(c=>c.sincronitza()));await sincronitza()}
 function treu(kind,id){const k=kind+'|'+id;if(N.base[k]||kind==='own')N.morts[k]={v:N.base[k]?.v||0,at:Date.now()};desaN();aviat()}
 // Indicador de la capçalera.
 function text(){if(!BOVEDA.obert())return null;const n=totalPendents(),c=cues().reduce((n,q)=>n+(q.conflictes?.()||0),0);
  if(!n&&!c&&document.readyState==='complete'&&!window.liveObert?.()&&!N.conf.length)BOVEDA.net();
  if(c)return['err','!',`${c===1?'1 canvi':c+' canvis'} de dos entrenadors per decidir`];
  {const f=falla();if(f&&(navigator.onLine||/no té espai/.test(f)))return['err','!',f]}
  if(!navigator.onLine)return['sense',n||'–',n?`Sense connexió. ${n===1?'1 canvi desat':n+' canvis desats'} al mòbil, per enviar`:'Sense connexió. Tot el que tens està desat'];
  if(estat==='error')return['err','!',`No s’ha pogut enviar. ${n===1?'1 canvi segueix desat':n+' canvis segueixen desats'} al mòbil. Es tornarà a provar sol`];
  if(estat==='local')return n?['pend',n,`${n===1?'1 fitxa només és':n+' fitxes només són'} en aquest mòbil`]:['ok','✓','Tot desat'];
  return n||ocupat?['pend',n||'…',`${n} per enviar`]:['ok','✓','Tot sincronitzat']}
 function pinta(){const b=document.getElementById('sync');if(!b)return;const t=text();b.hidden=!t;if(!t)return;b.dataset.e=t[0];b.textContent=t[1];b.setAttribute('aria-label','Sincronització: '+t[2]);b.title=t[2]}
 const curt=v=>v==null?'res':typeof v==='object'?(v.t?fmtC(v.t):JSON.stringify(v).slice(0,60)):String(v);
 // Resum per a Ajustos.
 function html(){const t=text();if(!t)return '';return `<p class="small" role="status">${esc(t[2])}.${N.at?` <span class="muted">Última: ${new Date(N.at).toLocaleString('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.</span>`:''}</p>${N.conf.length?`<details><summary>Canvis que han coincidit (${N.conf.length})</summary><p class="muted small">Dos entrenadors han canviat el mateix. Mira quin valor ha quedat i corregeix-lo si cal.</p>${N.conf.map(c=>`<div class="list-row"><div class="grow"><strong>${esc(c.nom||c.id)}</strong><div class="muted small">${esc(c.cami)}: ha quedat ${esc(curt(c.queda))}, l’altre deia ${esc(curt(c.altra))}</div></div></div>`).join('')}<button class="ghost" id="nvConf">Ja ho he revisat</button></details>`:''}`}
 function lliga(){const b=document.getElementById('nvConf');if(b)b.onclick=()=>{N.conf=[];desaN();nsPaint()}}
 if(BOVEDA.obert()){const _save=save;save=function(){const r=_save.apply(this,arguments);aviat();return r};
  addEventListener('online',()=>{intents=0;tot()});addEventListener('offline',pinta);document.addEventListener('visibilitychange',()=>{if(!document.hidden)aviat(300)});
  setTimeout(sincronitza,2000)}
 setTimeout(pinta,0);
 return{docs,nomes,pendents,totalPendents,sincronitza,tot,aviat,treu,pinta,html,reintenta:torna,lliga,get estat(){return estat}}})();
$('#sync').onclick=()=>$('#settingsBtn').click();
