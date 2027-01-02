'use strict';
// CNE Piscina · Entrenament en directe (fase A): qui hi és, crono de grup amb sortides escalonades, teclat ràpid i resum de sèrie.
// Reaprofita d'app.js: parseTraining, paceAt, refOf, digitsToTime, fmt, catOfGroup, strokeOf. Estadístiques: serie.js (CNE_SERIE).
// Cada toc es desa al moment al mòbil (clau pròpia). Es guarda l'hora real del toc, així el temps és correcte encara que l'app es tanqui.
{ // Bloc propi: cap nom d'aquí xoca amb app.js.
const LKEY='cne-live-v1';
let L=BOVEDA.get(LKEY)||{};
L={cur:null,history:[],lastPresent:{},stagger:5,...L};
window.liveRitme=(sw,set,pool)=>targetFor(sw,set,pool);window.liveHist=()=>L.history;window.liveObert=()=>!!L.cur;window.liveComenca=l=>{if(!BOVEDA.obert())return demanaCompte();if(L.cur&&!confirm(`Hi ha una sessió a mig fer (${L.cur.name}). Vols descartar-la i començar-ne una de nova?`))return openLive();if(L.cur){L.cur=null;lsave()}presenceScreen(l)};
// Una sessió posada a la planificació: d ve de sessions.js (dia, grup, categoria, qui, carrils). No passa per la biblioteca.
window.liveDelPla=d=>{if(!BOVEDA.obert())return demanaCompte();if(L.cur&&!confirm(`Hi ha una sessió a mig fer (${L.cur.name}). Vols descartar-la i començar-ne una de nova?`))return openLive();if(L.cur){L.cur=null;lsave()}presenceScreen({id:'pla',name:`${d.nom} · ${d.pla.ct}`,d})};
window.liveCur=()=>L.cur;window.liveObre=()=>L.cur&&openLive();
// Per a la llista d'un grup i un dia: qui hi era i els metres que l'entrenador ha confirmat. Dels altres no se'n diu res.
window.liveLlista=(g,d)=>[...L.history].reverse().concat(L.cur?[L.cur]:[]).filter(c=>c.pla?.g===g&&c.date===d&&!c.discarded).map(c=>({at:c.startedAt,ct:c.pla.ct,viu:c===L.cur,abs:c.pla.abs||[],qui:c.present.map(id=>swimmerById(id)).filter(Boolean).map(s=>({k:nsKey(s),n:s.name,m:c.met?.ok?c.met.v?.[s.id]??null:null}))}));
window.livePosa=c=>{const i=L.history.findIndex(x=>x.id===c.id);if(i>=0)L.history[i]=c;else{L.history.push(c);L.history.sort((a,b)=>b.startedAt-a.startedAt);L.history.splice(30)}BOVEDA.set(LKEY,L)};
const lsave=()=>{if(!BOVEDA.set(LKEY,L))toast('No s’ha pogut desar al mòbil.');else if(typeof NUVOL!=='undefined')NUVOL.aviat()};
const SER=self.CNE_SERIE;
const now=()=>Date.now();
const clk=s=>{const t=Math.max(0,Math.floor(s*10));return `${Math.floor(t/600)}:${String(Math.floor(t%600/10)).padStart(2,'0')},${t%10}`};
const firstName=n=>{const p=String(n||'').trim().split(/\s+/);return p.length>1?`${p[0]} ${p[1][0]}.`:p[0]||'?'};
const pctTxt=(x,d=1)=>Number.isFinite(x)?(x*100).toFixed(d).replace('.',',')+'%':'—';
const signTxt=s=>Number.isFinite(s)?(s>0?'+':s<0?'−':'±')+Math.abs(s).toFixed(1).replace('.',','):'';
const parseClock=v=>{const m=String(v||'').match(/(\d+)\s*[:'’]\s*(\d{1,2})/);return m?Number(m[1])*60+Number(m[2]):NaN};

// ——— Sèries de l'entrenament ———
function liveSets(l){
 const out=[];parseTraining(l.text).forEach(b=>b.items.forEach(i=>{if(!i.dist)return;
  const raw=`${i.desc||''} ${i.note||''}`;const so=raw.match(/(?:@|sortida\s*)(\d+\s*[:'’]\s*\d{2})/i);
  const st=strokeOf(i.desc,l.style==='Estils'?'Estils':l.style)||'Lliure';
  const timed=!!(i.zone&&zoneF(i.zone)||SESSIONS.ritDe(i.desc)||i.zone==='VEL'&&VELOCITAT.tipus({d:i.dist,t:i.desc||'',nota:i.note||''})==='fatiga')&&!['peus','pull','tècnica'].includes(i.kind)&&!/\bep\b|estil propi/i.test(i.desc||'');
  const rest=parseClock(i.rest)||Number(String(i.rest||'').replace(/\D/g,''))||0;
  const dsc=(i.desc||'').replace(/(?:@|sortida\s*)\d+\s*[:'’]\s*\d{2}/i,'').trim();
  out.push({block:b.name,label:`${i.reps>1?i.reps+'×':''}${i.dist}${i.zone?' '+i.zone.replace('VO2','VO₂'):''}${dsc?' '+dsc:''}`.trim(),reps:i.reps||1,dist:i.dist,zone:i.zone||null,stroke:st,kind:i.kind,ref:refDe(i.desc),desc:i.desc||'',timed,rest,sendOff:i.cd?parseClock(i.cd.split('·')[0])||parseInt(i.cd)||0:so?parseClock(so[1]):0,note:i.note||'',...(i.cnd?{cnd:i.cnd}:{})})}));
 return out}
function targetFor(sw,set,pool){if(!set.timed||!sw)return NaN;
 // En un test, l'objectiu és la mitjana de l'últim test idèntic. Si no n'hi ha cap, no hi ha objectiu.
 if(C()?.test||set.test)return window.testObjectiu?.(sw.id,set.test||C().test)??NaN;return ritmeSet(sw,set,pool,realDe(set))?.t??NaN}
// El ritme surt del mateix lloc que a la planificació (sessions.js, resolRitme): escrit a la sèrie, calibrat o teòric.
const CD=CONDICIONS,itSet=(set,cnd=set.cnd)=>({z:set.zone,d:set.dist,st:set.stroke,ref:+set.ref||0,t:set.desc||'',nota:set.note||'',k:set.kind||'nedar',mat:CD.delText({txt:set.desc||''}).mat?.[0]||'',...(cnd&&!CD.buida(cnd)?{cnd}:{})});
// Condicions reals de la sèrie que s'està fent. El previst (set.cnd) no es toca mai: el que passa a la piscina va a c.cnd[sèrie].
const realDe=set=>{const c=C(),i=c?c.sets.indexOf(set):-1;return i<0?null:c.cnd?.[i]};
const ritmeSet=(sw,set,pool,real=realDe(set))=>sw?window.sesResol?.(sw,itSet(set,CD.registrat(set,real,sw.id)),pool)||null:null;
const mmpAt=(sw,set,pool)=>sw?window.sesMmp?.(sw,set.dist,set.stroke,pool)??NaN:NaN;
// Velocitat: els metres al màxim i el tipus surten de shared/velocitat.js. El temps de l'esprint és el del parcial si la repetició acaba suau.
const soFet=(c,si,id)=>c.fet?.[si]?.sos?.[COMPLIMENT.carril(c.sets[si],id)]??c.fet?.[si]?.so;
const velSet=set=>set.zone==='VEL'&&!set.test?{e:VELOCITAT.esprint(itSet(set)),tip:VELOCITAT.tipus(itSet(set))}:null,velReps=(c,si,id)=>c.logs.filter(x=>x.si===si&&x.sw===id).sort((a,b)=>a.rep-b.rep).map(l=>VELOCITAT.rep(l,itSet(c.sets[si]),soFet(c,si,id)));
const velClau=(c,si,id)=>{const n=CD.nedat(c.sets[si],c.cnd?.[si],id);return VELOCITAT.clau({...itSet(c.sets[si]),d:n.d},{st:n.st+'|'+n.k,pool:c.pool})},velFitxa=(c,si,id)=>{const l=c.logs.filter(x=>x.si===si&&x.sw===id);return{cnd:CD.registrat(c.sets[si],c.cnd?.[si],id),falten:CD.falten(c.sets[si],c.cnd?.[si],id),reps:repsDe(c.sets[si],id),fetes:l.length,so:soFet(c,si,id),met:[...new Set(l.map(x=>x.entry))].sort().join()}},
 // L'última vegada comparable; si no n'hi ha cap, la més recent i per què no ho és.
 velAbans=(c,si,id)=>{const k=velClau(c,si,id),ara=velFitxa(c,si,id);let no=null;for(const h of L.history){if(h.id===c.id||h.discarded||h.test||h.startedAt>=c.startedAt)continue;for(let j=0;j<h.sets.length;j++)if(h.sets[j].zone==='VEL'&&velClau(h,j,id)===k){const v=velReps(h,j,id).map(x=>x.esprint).filter(Number.isFinite);if(v.length){const f=velFitxa(h,j,id),per=VELOCITAT.compara(ara,f);if(!per.length)return{ts:v,date:h.date,met:f.met!==ara.met,res:VELOCITAT.reserva(ara,f)};no??={no:per,date:h.date}}}}return no};
// Sortida per defecte: la que diu l'entrenament (@1:40); si no, el més lent + descans, arrodonit a 5 s.
function defaultSendOff(c,set){if(set.sendOff)return set.sendOff;if(set.reps===1&&c.test)return 900;const ts=c.present.map(id=>targetFor(swimmerById(id),set,c.pool)).filter(Number.isFinite);
 return roundUp5((ts.length?Math.max(...ts):set.dist*0.9)+(set.rest||0))}

// ——— Sessió ———
const C=()=>L.cur;const curSet=()=>C().sets[C().si];
let blocat=false;
function startSession(l,present){let pla=null;
 // De la planificació: les sèries surten del mateix text que la biblioteca, i cadascuna porta els carrils previstos per als que hi són.
 if(l.d){const r=l.d.prepara(present),q=r.carrils.flat();present=[...q,...present.filter(id=>!q.includes(id))];l={...l,id:'pla-'+[l.d.pla.d,l.d.pla.cat].join('-'),style:l.d.style,text:r.text};
  // Qui no té cap marca va a l'últim carril, amb les sortides més llargues, i sense ritme.
  const carr=r.carr.map(c=>c?.length?c.map((f,n)=>({...f,qui:n===c.length-1?[...f.qui,...r.sense]:f.qui})):null);
  pla={v:{...l.d.pla,abs:l.d.qui.filter(q=>!present.includes(q.id)).map(q=>q.k),...(r.sense.length&&r.carrils.length?{sense:r.sense}:{})},st:r.st,carr}}
 const c={id:uid(),date:todayISO(),startedAt:now(),workoutId:l.id,name:l.name,pool:S.pool||'25 m',present,sets:liveSets(l).map(s=>l.test?{...s,timed:true,test:l.test,...(['maxim','unic'].includes(CONTROL.PROTOCOLS.find(p=>p.id===l.test.p)?.tipus)?{max:1}:{})}:s),si:0,run:null,logs:[],undo:[],done:[],...(l.test?{test:l.test}:{}),...(pla?{pla:pla.v}:{})};
 if(pla)c.sets.forEach((s,i)=>{s.stroke=pla.st[i]||s.stroke;if(pla.carr[i])s.carr=pla.carr[i]});
 c.si=Math.max(0,c.sets.findIndex(s=>s.timed));L.cur=c;lsave();openLive()}
// L'objectiu de cada nedador queda desat amb la sèrie: si després canvia una marca o un calibratge, el que ja s'ha nedat no canvia de nota.
function congela(c,n=c.si){if(c.obj?.[n])return;const set=c.sets[n];(c.obj??={})[n]=Object.fromEntries(c.present.map(id=>{const sw=swimmerById(id),t=targetFor(sw,set,c.pool),r=set.timed&&!set.test?ritmeSet(sw,set,c.pool):null;return[id,{...(Number.isFinite(t)?{t}:{}),...(r?{font:r.font,...(r.teo?{teo:r.teo}:{}),...(r.est?{est:1}:{}),...(r.font==='calibrat'?{cal:1,...(r.cal?.id?{cid:r.cal.id}:{})}:{})}:{})}]}))}
// Una sèrie ja nedada no es torna a calcular mai: ni amb una marca nova, ni amb un calibratge, ni amb un canvi d'ordre. Si no es va desar cap objectiu, no n'hi ha.
const senseObj=(c,i)=>!!c.endedAt&&!c.obj?.[i],objDe=(c,i,id)=>altraCosa(c,i,id)?NaN:c.obj?.[i]?c.obj[i][id]?.t??NaN:senseObj(c,i)?NaN:targetFor(swimmerById(id),c.sets[i],c.pool);
// Temps de sortida de la rep k (0..) del nedador en posició i.
// Amb carrils, cada carril té la seva sortida i les seves repeticions, i els nedadors surten escalonats dins del carril.
const carrilDe=(set,id)=>COMPLIMENT.carril(set,id),repsDe=(set,id)=>{const n=carrilDe(set,id);return n<0?set.reps:set.carr[n].r},posDe=(set,id)=>{const c=C(),n=carrilDe(set,id);return(n<0?c.present.filter(x=>carrilDe(set,x)<0):set.carr[n].qui.filter(x=>c.present.includes(x))).indexOf(id)},soDe=(run,set,id)=>run.sos?.[carrilDe(set,id)]??run.sendOff;
const sosDe=(set,so)=>set.carr?.length>1?set.carr.map(f=>Math.max(5,f.cd+so-set.carr[0].cd)):null;
const repStart=(run,id,k)=>run.t0+(k*soDe(run,curSet(),id)+posDe(curSet(),id)*run.stagger)*1000;
function logOf(id,k){const c=C();return c.logs.find(x=>x.si===c.si&&x.sw===id&&x.rep===k+1)}
// La rep que toca registrar ara per a un nedador: la més antiga sense temps que ja ha sortit (com a molt una per darrere de l'actual).
function repFor(id){const c=C(),r=c.run;if(!r)return -1;const set=curSet(),so=soDe(r,set,id),n=repsDe(set,id);const t=now();
 let k=Math.floor((t-repStart(r,id,0))/1000/(so||1e9));if(k<0)return -1;k=Math.min(k,n-1);
 for(let j=Math.max(0,k-1);j<=k;j++)if(!logOf(id,j)&&(j===k||(t-repStart(r,id,j))/1000<so*1.6))return j;return -2}
// Un temps més ràpid que això és un toc sense voler (ni el rècord del món hi arriba).
const MINIM=d=>d*.38;
function tapArrive(id){const c=C(),r=c.run;if(!r||blocat)return;const k=repFor(id);if(k===-1){toast('Encara no ha sortit.');return}if(k===-2){toast('Ja té el temps d’aquesta rep.');return}
 const t=(now()-repStart(r,id,k))/1000;if(t<MINIM(curSet().dist)){toast('Massa aviat: no s’ha apuntat.');return}
 const sp=(r.splits[id]||[]).filter(x=>x.k===k).map(x=>({d:x.d,t:x.t}));
 const lg={id:uid(),si:c.si,sw:id,rep:k+1,t:Math.round(t*100)/100,splits:sp.length?sp:null,entry:'crono',at:now()};
 c.logs.push(lg);c.undo.push({type:'log',id:lg.id});if(r.splits[id])r.splits[id]=r.splits[id].filter(x=>x.k!==k);lsave();beep(880,.06);
 if(setComplete())finishSet();else paintLive()}
function tapSplit(id){const c=C(),r=c.run;if(!r||blocat)return;const k=repFor(id);if(k<0)return;const set=curSet(),ve=velSet(set);
 r.splits[id]=r.splits[id]||[];const n=r.splits[id].filter(x=>x.k===k).length;const step=set.dist>=100?50:25;const d=ve&&ve.e<set.dist?n?set.dist:ve.e:step*(n+1);if(d>=set.dist){toast('Ja té tots els parcials.');return}
 const t=Math.round((now()-repStart(r,id,k))/10)/100;r.splits[id].push({k,d,t});c.undo.push({type:'split',sw:id,k,d});lsave();paintLive()}
function undo(){const c=C(),u=c.undo.pop();if(!u){toast('Res a desfer.');return}
 if(u.type==='log')c.logs=c.logs.filter(x=>x.id!==u.id);else if(u.type==='split'&&c.run)c.run.splits[u.sw]=(c.run.splits[u.sw]||[]).filter(x=>!(x.k===u.k&&x.d===u.d));
 lsave();toast('Desfet.');paintLive()}
const setComplete=()=>{const c=C(),set=curSet();return c.present.every(id=>c.logs.filter(x=>x.si===c.si&&x.sw===id).length>=repsDe(set,id))};
function startRun(){const c=C(),set=curSet();const so=c.pendingSendOff??defaultSendOff(c,set);if(!so){toast('Posa la sortida (+5).');return}
 const sos=sosDe(set,so);c.run={t0:now()+5000,sendOff:so,...(sos?{sos}:{}),stagger:L.stagger,splits:{}};c.pendingSendOff=null;c.undo=[];congela(c);lsave();wake();paintLive()}
function finishSet(){const c=C();congela(c);if(c.run)(c.fet??={})[c.si]={so:c.run.sendOff,...(c.run.sos?{sos:c.run.sos}:{}),dur:Math.max(0,Math.round((now()-c.run.t0)/1000))};blocat=false;c.run=null;if(!c.done.includes(c.si))c.done.push(c.si);c.view='resum';lsave();paintLive()}
function nextSet(){const c=C();let j=c.si+1;while(j<c.sets.length&&!c.sets[j].timed)j++;
 if(j>=c.sets.length){c.view='final';lsave();paintLive();return}c.si=j;c.view=null;lsave();paintLive()}
function endSession(){const c=C();c.endedAt=c.endedAt||now();if(c.test)window.desaTest?.(c);L.history=[c,...L.history].slice(0,30);L.cur=null;lsave();closeLive();const ll=c.pla&&window.assistDesDirecte?.(c);toast(c.test?'Test desat a la fitxa de cada nedador.':ll?'Sessió desada. Revisa la llista i desa-la.':'Sessió desada.');if(ll){if(location.hash===ll)render();else location.hash=ll}else if(c.pla)window.PLA?.pinta()}

// ——— So i pantalla encesa ———
let AC;function beep(f=880,d=.15){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=.25;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch{}}
let WL=null;async function wake(){try{if('wakeLock' in navigator&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&$('#live'))wake()});

// ——— Pantalles ———
let tick=null,lastBeep='';
function host(){let el=$('#live');if(!el){el=document.createElement('div');el.id='live';el.setAttribute('role','dialog');el.setAttribute('aria-label','Entrenament en directe');document.body.appendChild(el)}return el}
function openLive(){host();document.body.classList.add('live-on');wake();paintLive();clearInterval(tick);tick=setInterval(tickLive,100)}
function closeLive(){clearInterval(tick);tick=null;$('#live')?.remove();document.body.classList.remove('live-on');try{WL?.release()}catch{}WL=null}

function presenceScreen(l){
 const groups=[...new Set(S.swimmers.map(s=>s.group).filter(Boolean))].sort((a,b)=>(OFF_ORDER.indexOf(a)-OFF_ORDER.indexOf(b)));
 // Del pla: surten marcats els que toca avui o, si ja s'ha passat llista, els que hi són. La resta de nedadors queden a sota.
 const D=l.d,seus=D&&new Set(D.qui.map(q=>q.id)),inicial=D?D.qui.filter(q=>swimmerById(q.id)&&(D.llista?D.llista.has(q.k):!D.abs.includes(q.k))).map(q=>q.id):(L.lastPresent[l.id]||[]).filter(id=>swimmerById(id));
 let sel=new Set(inicial),order=[...sel];let grp=!D&&L.lastGroup&&groups.includes(L.lastGroup)?L.lastGroup:'',mes=false;
 const el=host();document.body.classList.add('live-on');
 const boto=s=>{const n=D?-1:order.indexOf(s.id);return `<button data-id="${esc(s.id)}" aria-pressed="${sel.has(s.id)}">${n>=0?`<i>${n+1}</i>`:D&&sel.has(s.id)?'<i>✓</i>':''}${esc(firstName(s.name))}</button>`};
 const paint=()=>{const list=S.swimmers.filter(s=>D?seus.has(s.id):!grp||s.group===grp).sort((a,b)=>a.name.localeCompare(b.name,'ca'));
  el.innerHTML=`<div class="lv lv-pres"><div class="lv-top"><button class="lv-link" id="lvX">‹ Torna</button><span class="lv-mut">${esc(l.name)}</span></div>
  <h1 class="lv-h1">Qui hi és?</h1>
  ${!D&&groups.length>1?`<div class="lv-chips" id="lvG"><button data-g="" aria-pressed="${!grp}">Tots</button>${groups.map(g=>`<button data-g="${esc(g)}" aria-pressed="${g===grp}">${esc(g)}</button>`).join('')}</div>`:''}
  <div class="lv-row"><span><b class="lv-big">${sel.size}</b> presents</span><span><button class="lv-link" id="lvAll">Tots</button> · <button class="lv-link" id="lvNone">Cap</button></span></div>
  <p class="lv-mut lv-small">${D?`${D.llista?'Marcats els que hi són segons la llista.':'Marcats els que toca avui. Toca qui no hi sigui.'} Els carrils i les sortides es calculen amb els presents.`:'L’ordre en què els toques és l’ordre de sortida.'}</p>
  <div class="lv-names">${list.map(boto).join('')||'<p class="lv-mut">No hi ha nedadors. Afegeix-los a Ritmes.</p>'}</div>${D?(a=>a.length?`<details class="lv-mes"${mes?' open':''}><summary>Algú d’un altre grup o categoria</summary><div class="lv-names">${a.map(boto).join('')}</div></details>`:'')(S.swimmers.filter(s=>!seus.has(s.id)).sort((a,b)=>a.name.localeCompare(b.name,'ca'))):''}
  <div class="lv-grow"></div>
  <button class="lv-go" id="lvGo"${sel.size?'':' disabled'}>Comença amb ${sel.size} nedador${sel.size===1?'':'s'}</button></div>`;
  $('#lvX').onclick=closeLive;
  $('#lvG')&&($('#lvG').onclick=e=>{const b=e.target.closest('button');if(!b)return;grp=b.dataset.g;L.lastGroup=grp;lsave();paint()});
  $('#lvAll').onclick=()=>{list.forEach(s=>{if(!sel.has(s.id)){sel.add(s.id);order.push(s.id)}});paint()};
  $('#lvNone').onclick=()=>{sel.clear();order=[];paint()};
  el.querySelector('.lv-mes>summary')?.addEventListener('click',()=>{mes=!mes});
  el.querySelectorAll('.lv-names').forEach(q=>q.onclick=e=>{const b=e.target.closest('button[data-id]');if(!b)return;const id=b.dataset.id;if(sel.has(id)){sel.delete(id);order=order.filter(x=>x!==id)}else{sel.add(id);order.push(id)}paint()});
  $('#lvGo').onclick=()=>{if(!D){L.lastPresent[l.id]=order;lsave()}startSession(l,order)}};
 paint()}
const OFF_ORDER=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut','Màster'];

// Connexió: el rellotge i els temps no en depenen. Tot es desa primer al mòbil.
const lvXarxa=()=>`<span class="lv-net${navigator.onLine?'':' off'}">${navigator.onLine?'En línia':'Sense xarxa · es desa aquí'}</span>`;
addEventListener('online',()=>{const x=$('.lv-net');if(x)x.outerHTML=lvXarxa()});addEventListener('offline',()=>{const x=$('.lv-net');if(x)x.outerHTML=lvXarxa()});
const veins=c=>{const t=c.sets.map((s,i)=>s.timed?i:-1).filter(i=>i>=0),k=t.indexOf(c.si);return[t[k-1],t[k+1]]};
function setHead(c,set){const timedIdx=c.sets.map((s,i)=>s.timed?i:-1).filter(i=>i>=0);
 return `<div class="lv-top"><span class="lv-mut">${esc(set.block)} · sèrie ${timedIdx.indexOf(c.si)+1} de ${timedIdx.length}</span><span class="lv-tr">${lvXarxa()}<button class="lv-btn" id="lvMenu">Sèries</button></span></div>
 <div class="lv-title"><h1 class="lv-h1">${esc(set.label)}</h1>${c.run?`<span class="lv-rep" id="lvRep"></span>`:''}</div>`}
function rowHTML(c,id,i){const sw=swimmerById(id),set=curSet(),tg=objDe(c,c.si,id),ap=!set.test&&(c.obj?.[c.si]?c.obj[c.si][id]?.est:ritmeSet(sw,set,c.pool)?.est),ve=velSet(set),curt=ve&&ve.e<set.dist;
 return `<div class="lv-sw" data-id="${esc(id)}"><button class="lv-hit" data-arr="${esc(id)}"><span class="lv-off">+${posDe(set,id)*(c.run?c.run.stagger:L.stagger)}"</span><span class="lv-nm"><b>${esc(firstName(sw?.name))}</b><small>${Number.isFinite(tg)?'obj. '+(ap?'≈ ':'')+fmt(tg):'sense objectiu'}<span class="lv-sp"></span></small></span><span class="lv-t"></span><span class="lv-d"></span></button>${set.dist>50||curt?`<button class="lv-split" data-sp="${esc(id)}" aria-label="${curt?'Final de l’esprint':'Parcial'} de ${esc(firstName(sw?.name))}">${curt?String(ve.e).replace('.',',')+' m':'Parc.'}</button>`:''}</div>`}
// Les files, per carrils si la sèrie en té. Cada carril diu les seves repeticions i la seva sortida.
function filesHTML(c,set,so){if(!(set.carr?.length>1))return c.present.map((id,i)=>rowHTML(c,id,i)).join('');const sos=c.run?.sos||sosDe(set,so);
 return set.carr.map((f,n)=>{const q=f.qui.filter(id=>c.present.includes(id));return q.length?`<h2 class="lv-carr" data-carr="${n}"><span>Carril ${n+1}<small>${f.r}×${set.dist} · cada ${mmss(sos[n])}${f.r<set.reps?' · menys repeticions, previst':''}</small></span><em></em></h2>${q.map(id=>rowHTML(c,id,0)).join('')}`:''}).join('')+c.present.filter(id=>carrilDe(set,id)<0).map(id=>rowHTML(c,id,0)).join('')}
function liveScreen(){const c=C(),set=curSet();
 if(!c.run){const so=c.pendingSendOff??defaultSendOff(c,set);
  return `<div class="lv">${setHead(c,set)}
  <div class="lv-clock"><div class="lv-ready">Preparats</div></div>
  <div class="lv-cfg"><div><span class="lv-mut">${set.carr?.length>1?'Sortida, carril 1':'Sortida cada'}</span><div class="lv-step"><button id="soM" aria-label="5 segons menys">−5</button><output>${so?mmss(so):'—'}</output><button id="soP" aria-label="5 segons més">+5</button></div></div>
   <div><span class="lv-mut">Entre nedadors</span><div class="lv-step"><button id="stM" aria-label="Menys separació">−</button><output>${L.stagger}"</output><button id="stP" aria-label="Més separació">+</button></div></div></div>
  ${set.note?`<p class="lv-note">${esc(set.note)}</p>`:''}
  ${cndHTML(c)}
  <div class="lv-list">${filesHTML(c,set,so)}</div>
  <div class="lv-grow"></div>
  <div class="lv-nav">${[['‹ Anterior',veins(c)[0]],['Següent ›',veins(c)[1]]].map(([t,i])=>`<button class="lv-btn2" data-ves="${i??''}"${i==null?' disabled':''}>${t}<small>${i==null?'':esc(c.sets[i].label)}</small></button>`).join('')}</div>
  <div class="lv-bar2"><button class="lv-btn2" id="lvSkip">Salta-la</button><button class="lv-go" id="lvStart">Comença</button></div></div>`}
 return `<div class="lv">${setHead(c,set)}
 <div class="lv-clock" id="lvClock"><div class="lv-time" id="lvTime">0:00,0</div><div class="lv-sub"><span class="lv-mut">${c.run.sos?'Carril 1, cada':'Sortida cada'} ${mmss(c.run.sendOff)}</span><span class="lv-next" id="lvNext"></span></div></div>
 <div class="lv-row lv-small lv-mut"><span>Nedador · objectiu</span><span>Toca la fila en arribar</span></div>
 <div class="lv-list" id="lvList">${filesHTML(c,set)}</div>
 <div class="lv-grow"></div>
 ${blocat?`<button class="lv-lock" id="lvLock">Pantalla bloquejada<small>Mantén premut per desbloquejar</small></button>`:`<div class="lv-bar"><button class="lv-btn2" id="lvUndo">Desfés</button><button class="lv-btn2" id="lvKeys">Teclat</button><button class="lv-btn2" id="lvLock">Bloqueja</button><button class="lv-btn2" id="lvEnd">Acaba</button></div>`}</div>`}
// Condicions de la sèrie: què hi havia previst i què s'ha fet. Un toc per confirmar; el que no es diu queda «no registrat».
const minT=t=>t.charAt(0).toLowerCase()+t.slice(1),dmyA=t=>dmyY(ASSIST.iso(new Date(t)));
const cndLinia=(set,real,sw)=>{const e=CD.estat(set,real,sw),zc=k=>e[k].de==='zona'&&!CD.perConfirmar(set,real),n=CD.nedat(set,real,sw),q=[...CD.CAMPS,...CD.EXTRES].filter(k=>e[k].v!==null&&!zc(k)).map(k=>CD.nom(k,e[k].v)+(e[k].de==='text'?' (del text)':'')),f=CD.CAMPS.filter(k=>e[k].v===null||zc(k)).map(k=>k==='rit'?'distribució':CD.NOMS[k].toLowerCase()),res=!n.canvi&&Object.values(e).every(x=>!x.de||x.de==='zona');
 for(const d of CD.diferencies(set,real,sw))if(['st','d','k'].includes(d.k))q.push(CD.nom(d.k,d.real));return res?'Condicions no registrades':q.join(' · ')+(f.length?`. No registrat: ${f.join(', ')}`:'')};
const difT=(set,real)=>{const l=CD.diferencies(set,real);return l.length?'Previst: '+l.map(x=>minT(CD.nom(x.k,x.previst))).join(', '):''},nPer=real=>Object.keys(real?.per||{}).length;
const difer=(set,re)=>{const n=Object.keys(re?.per||{}).filter(id=>CD.CAMPS.concat(CD.EXTRES,'st','d','k').some(k=>CD.te(re.per[id],k)&&!CD.igual(re.per[id],re.v,k))).length;return n?re.v&&!CD.buida(re.v)?`${n===1?'1 nedador diferent':n+' nedadors diferents'}`:`${n===1?'1 nedador registrat':n+' nedadors registrats'}`:''};
const postT=re=>{const p=re?.post?.at(-1);return p?`Confirmat després, el ${dmyA(p.at)}${p.per?` per ${p.per}`:''}`:''};
const cndEst=(set,re)=>{const d=difT(set,re),pc=CD.perConfirmar(set,re),reg=!CD.buida(re?.v);return[d&&'Canviat. '+d,pc?'Previst, sense confirmar':!d&&reg?'Registrat':'',!reg&&CD.buida(set.cnd)&&!nPer(re)?'Cap dada de la planificació':'',difer(set,re),postT(re)].filter(Boolean).join('. ')};
// El botó diu tot el que desa, també la consigna.
const habT=set=>{const z=CD.consigna(set);return`Sense material, de paret, ${z==='maxim'?'esforç màxim':z?'ritme constant i prescrit':'ritme constant'}`};
// Si el que s'ha nedat no és el que hi havia previst (estil, metres, material…), l'objectiu ja no serveix per valorar-ho.
const altraCosa=(c,i,id)=>{const re=c.cnd?.[i];return!!re&&CD.diferencies(c.sets[i],re,id).some(x=>['st','d','k','mat','par'].includes(x.k))||!!re&&!CD.te(c.sets[i].cnd,'mat')&&!!(re.per?.[id]?.mat||re.v?.mat)?.length};
// Abans de nedar es pot canviar; confirmar, només quan la sèrie ja s'ha fet.
function cndHTML(c,fet,si=c.si){const set=c.sets[si],re=c.cnd?.[si];if(c.test)return'';const pc=CD.perConfirmar(set,re),reg=!CD.buida(re?.v);
 const ok=!fet?'':pc?`<button class="lv-ck" data-cndok="p|${si}">✓ Com previst</button>`:reg||nPer(re)||!CD.buida(set.cnd)||CD.CAMPS.some(k=>CD.estat(set)[k].de==='text')?'':set.timed?`<button class="lv-ck" data-cndok="h|${si}">${habT(set)}</button>`:'';
 return`<div class="lv-cnd"><button class="lv-co" data-cndobre="${si}"><b>${esc(cndLinia(set,re))}</b><small>${esc(cndEst(set,re))} · canvia</small></button>${ok}</div>`}
// Una sessió ja tancada també es pot confirmar, si l'entrenador se'n recorda. Queda escrit quan i qui ho ha fet, i mai no s'omple sol.
function cndPosa(c,si,r,sw,obert){if(r&&c!==C())r=CD.despres(r,{at:now(),per:nsState().name||'',sw,obert});if(r)(c.cnd??={})[si]=r;else if(c.cnd)delete c.cnd[si];lsave()}
const DISTS=[15,25,50,75,100,150,200,300,400,800];let cndMes=false;
function cndSheet(si,{c=C(),qui='',fi=()=>{if(C())paintLive()}}={}){const set=c.sets[si],obert=uid(),post=c!==C(),fet=post||c.done.includes(si)||!!c.manual?.[si]||c.view==='final',posa=(k,v)=>{cndPosa(c,si,CD.canvia(c.cnd?.[si],k,v,now(),qui||undefined),qui,obert);paint()};
 const paint=()=>{const re=c.cnd?.[si],e=CD.estat(set,re,qui),n=CD.nedat(set,re,qui),b0=$('#sheetBody'),y=b0?.scrollTop||0,on=(k,v)=>e[k].de==='real'&&(k==='mat'?v?e.mat.v.includes(v):!e.mat.v.length:e[k].v===v),prev=(k,v)=>e[k].de!=='real'&&e[k].v!==null&&(k==='mat'?v?e.mat.v.includes(v):!e.mat.v.length:e[k].v===v),x=(k,v,t)=>`<button data-cv="${k}:${v}" aria-pressed="${on(k,v)}"${prev(k,v)?' class="prev"':''}>${t}</button>`,y1=(k,v,t)=>`<button data-cn="${k}:${esc(v)}" aria-pressed="${n[k]===v}">${esc(t)}</button>`;
  const grup=(k,O)=>`<h3>${k==='sor'?'Com se surt':CD.NOMS[k]}<small>${{'':'no registrat',real:'',previst:'previst, sense confirmar',text:'ho diu el text',zona:'per la zona, sense confirmar'}[e[k].de]}</small></h3><div class="lv-chips wrap">${Object.entries(O).map(([v,t])=>x(k,v,k==='ini'?t.replace('Crono d','D'):t)).join('')}</div>`,fl=CD.falten(set,re,qui),tx=CD.CAMPS.some(k=>e[k].de==='text'),pv=!CD.buida(set.cnd),sw=qui||(c.present.length===1?c.present[0]:'');
  const pre=[...CD.llista(set.cnd),...(CD.te(set.cnd,'con')||!CD.consigna(set)?[]:[CD.nom('con',CD.consigna(set))])].map(minT).join(', ');
  b0.innerHTML=`<div class="lv-kp lv-cs2"><div class="sheet-head"><h2>Com s’ha fet</h2><button class="icon-btn" data-close aria-label="Tanca">✕</button></div><p class="lv-mut">${post?`${esc(c.name)}, ${dmyY(c.date)}. `:''}${esc(set.label)}. ${pv?'Previst: '+esc(pre)+'.':'No hi havia condicions previstes.'}${post?' Posa només el que recordis segur.':''}</p>
  ${c.present.length>1?`<div class="lv-chips"><button data-cq="" aria-pressed="${!qui}">Tothom</button>${c.present.map(id=>`<button data-cq="${esc(id)}" aria-pressed="${qui===id}">${esc(firstName(swimmerById(id)?.name))}${re?.per?.[id]?' •':''}</button>`).join('')}</div>`:''}
  ${fet&&fl.length&&!tx?`<button class="lv-ck" data-cf="${pv?'p':'h'}">${pv?'✓ Com previst':'✓ '+habT(set)}</button>`:''}
  ${grup('mat',{'':'Sense material',...CD.MAT})}${grup('sor',CD.SOR)}${e.sor.v==='llancada'?grup('ini',CD.INI):''}${grup('rit',CD.RIT)}${grup('con',CD.CON)}
  <details class="lv-mes"${cndMes?' open':''}><summary>Què s’ha nedat <small>${esc([CD.nom('st',n.st)||n.st,n.d+' m',minT(CD.nom('k',n.k)||'')].join(' · '))}${n.canvi?' · canviat':''}</small></summary><h3>Estil</h3><div class="lv-chips wrap">${Object.entries(CD.EST).map(([v,t])=>y1('st',v,t)).join('')}</div><h3>Metres de cada repetició</h3><div class="lv-chips wrap">${[...new Set([...DISTS.filter(d=>d<=set.dist*2),set.dist,n.d])].sort((a,b)=>a-b).map(d=>y1('d',d,d+' m')).join('')}</div><h3>Manera de nedar</h3><div class="lv-chips wrap">${Object.entries(CD.NAT).map(([v,t])=>y1('k',v,t)).join('')}</div><h3>Estructura<small>${CD.estructura(set,{par:e.par.v})==='continua'?'contínua':'fraccionada'}, ${set.reps}×${n.d}</small></h3><div class="lv-chips wrap"><button data-cpar aria-pressed="${!!e.par.v}">Amb parades dins de la repetició</button></div></details>
  ${fet&&!post&&sw?`<h3>Esforç segons el nedador, de 0 a 10<small>voluntari</small></h3><p class="lv-mut lv-small">El número que diu qui ha nedat, no el que et sembla a tu.</p><div class="lv-chips wrap lv-rpe">${Array.from({length:11},(_,i)=>`<button data-rpe="${i}" aria-pressed="${c.rpe?.[si]?.[sw]===i}">${i}</button>`).join('')}</div>`:fet&&!post?'<p class="lv-mut lv-small">Si un nedador et diu com li ha costat, tria’l a dalt i apunta-ho. És voluntari.</p>':''}
  <button class="lv-go" data-close>Fet</button></div>`;b0.scrollTop=y;
  $('.lv-mes>summary').onclick=()=>{cndMes=!$('.lv-mes').open};$$('#sheet [data-close]').forEach(b=>b.onclick=()=>$('#sheet').close());$$('#sheet [data-cq]').forEach(b=>b.onclick=()=>{qui=b.dataset.cq;paint()});
  const cf=$('#sheet [data-cf]');if(cf)cf.onclick=()=>{cndPosa(c,si,(cf.dataset.cf==='p'?CD.confirma:CD.confirmaHabitual)(set,now(),re,qui||undefined),qui,obert);paint()};
  $('#sheet [data-cpar]').onclick=()=>posa('par',e.par.v?set.cnd?.par||e.par.de==='text'||re?.v?.par&&qui?0:undefined:1);
  $$('#sheet [data-cn]').forEach(b=>b.onclick=()=>{const[k,w]=b.dataset.cn.split(':'),v=k==='d'?+w:w,o=CD.nedat(set,null);posa(k,o[k]===v&&!(qui&&CD.te(re?.v,k))?undefined:v)});
  $$('#sheet [data-rpe]').forEach(b=>b.onclick=()=>{const v=+b.dataset.rpe,m=(c.rpe??={})[si]??={};if(m[sw]===v)delete m[sw];else m[sw]=v;lsave();paint()});
  $$('#sheet [data-cv]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.cv.split(':'),re=e[k].de==='real',a=e[k].v||[];
   if(k!=='mat')return posa(k,re&&a===v?undefined:v);if(!v)return posa(k,re&&!a.length?undefined:[]);const n=!re&&a.includes(v)?a:a.includes(v)?a.filter(m=>m!==v):[...a,v];posa(k,n.length?n:undefined)})};
 const s=$('#sheet');if(!s.open)s.showModal();paint();$('#sheetBody').scrollTop=0;s.onclick=e=>{if(e.target===s)s.close()};s.addEventListener('close',()=>fi(),{once:true})}
// Des de la fitxa del nedador: confirmar una sèrie d'una sessió tancada, o veure la sessió sencera.
window.liveConfirma=(sid,si,sw,fi)=>{const c=L.history.find(h=>h.id===sid);if(c?.sets[si])cndSheet(si,{c,qui:c.present.length>1?sw:'',fi})};
window.liveVeu=(sid,fi)=>{const c=L.history.find(h=>h.id===sid);if(!c)return;sheet(`<div class="lv-kp"><div class="sheet-head"><h2>${esc(c.name)}</h2><button class="icon-btn" data-close aria-label="Tanca">✕</button></div><p class="lv-mut">${dmyY(c.date)}. Toca una sèrie per dir en quines condicions es va fer.</p>${complHTML(c,false)}</div>`,d=>{let si=-1;$$('#sheet [data-cndobre]').forEach(b=>b.onclick=()=>{si=+b.dataset.cndobre;d.close()});d.addEventListener('close',()=>si<0?fi?.():cndSheet(si,{c,fi:()=>liveVeu(sid,fi)}),{once:true})})};
// Les tres recuperacions, cadascuna pel seu nom. La que no consta, no surt.
function recDe(c,si,id){const set=c.sets[si],ve=velSet(set),x=ve?velReps(c,si,id):[];return CD.recuperacio(set.carr?{...set,sendOff:COMPLIMENT.delCarril(c,si,id).cd||set.sendOff,reps:repsDe(set,id)}:set,{so:soFet(c,si,id),ts:c.logs.filter(l=>l.si===si&&l.sw===id).map(l=>l.t),actius:x.map(q=>q.actiu),metresActius:ve?set.dist-ve.e:0})}
const recProg=(c,si)=>{const set=c.sets[si],p=CD.recuperacio(set).prog,so=c.fet?.[si]?.so;if(set.reps<2)return'';return`Programat: ${p?p.tipus==='sortida'?`sortida cada ${mmss(p.s)}`:`${p.s}" de descans`:'no consta'}${so&&(p?.tipus!=='sortida'||p.s!==so)?` · feta cada ${mmss(so)}`:''}`};
const recT=(c,si,id)=>{const r=recDe(c,si,id),o=[];if(r.calc)o.push(`Descans calculat ${Math.round(r.calc.s)}"`);if(r.actiu)o.push(r.actiu.s?`suau ${String(r.actiu.m).replace('.',',')} m en ${Math.round(r.actiu.s)}"`:`suau ${String(r.actiu.m).replace('.',',')} m, temps no registrat`);return o.length?`<small class="lv-mut lv-tres">${o.join(' · ')}</small>`:''};
// Els tres ritmes, cadascun amb el seu nom, i quantes repeticions han quedat dins del marge de la zona prescrita.
function tresRitmes(c,set,r){if(altraCosa(c,c.si,r.id))return'<small class="lv-mut lv-tres">Nedat diferent del previst: el ritme no es valora</small>';const o=c.obj?.[c.si]?.[r.id],m=COMPLIMENT.dinsMarge(r.ts,o?.t,{...set,reps:repsDe(set,r.id)});if(!m)return'';return`<small class="lv-mut lv-tres">${[set.test?`Test anterior ${fmt(o.t)}`:Number.isFinite(o.teo)?`Teòric ${o.est?'≈ ':''}${fmt(o.teo)}`:'',o.cal?`Calibrat ${fmt(o.t)}`:o.font==='manual'?`Posat a la sèrie ${fmt(o.t)}`:'',`Fet ${fmt(r.st.mean)}`,`${m.dins} de ${m.prog} dins del marge`].filter(Boolean).join(' · ')}</small>`}
// Velocitat pura i sota fatiga no es llegeixen igual. Sota fatiga es descriu la caiguda i es compara amb l'última vegada idèntica; no hi ha nota, perquè no hi ha cap llindar aprovat.
function velLinia(c,set,r){const ve=velSet(set);if(!ve)return'';const x=r.reps,pc=v=>(v>=0?'+':'')+pctTxt(v),out=[],sg=v=>fmt(v).replace(/^0:/,'');
 if(ve.e<set.dist){const f=x.filter(q=>q.esprint==null).length;if(f)out.push(`Falta marcar els ${String(ve.e).replace('.',',')} m en ${f===1?'1 repetició':f+' repeticions'}`)}
 if(ve.tip==='fatiga'){const q=velAbans(c,c.si,r.id),ab=q?.ts?q:null,a=VELOCITAT.avalua(r.ts,repsDe(set,r.id),ab?.ts);out.unshift(a.prou?`Millor ${sg(a.millor)} · mitjana ${pc(a.caiguda)} respecte de la millor · ${a.n} de ${a.prog} fetes${a.abans?` · última vegada ${pc(a.abans.caiguda)}, millor ${sg(a.abans.millor)}${ab.met?', cronometrada d’una altra manera':''}`:''}`:'Calen 3 esprints cronometrats per descriure la caiguda');if(a.prou&&ab?.res)out.push(`Comparació orientativa: ${ab.res}`);if(a.prou&&q?.no)out.push(`No es compara amb el ${dmyY(q.date)}: ${q.no.join('; ')}`)}
 return out.map(t=>`<small class="lv-mut lv-tres">${t}</small>`).join('')}
function resumScreen(){const c=C(),set=curSet(),ve=velSet(set);
 const rows=c.present.map(id=>{const sw=swimmerById(id);const ts=[];for(let k=1;k<=repsDe(set,id);k++)ts.push(c.logs.find(x=>x.si===c.si&&x.sw===id&&x.rep===k)?.t);
  if(ve){const reps=velReps(c,c.si,id),v=reps.map(x=>x.esprint);return{id,sw,ts:v,reps,st:SER.stats(v,ve.e===set.dist&&!altraCosa(c,c.si,id)?mmpAt(sw,set,c.pool):NaN)}}
  return {id,sw,ts,st:SER.stats(ts,altraCosa(c,c.si,id)?NaN:mmpAt(sw,set,c.pool))}});
 const bars=ts=>{const v=ts.filter(Number.isFinite);if(!v.length)return '';const lo=Math.min(...v),hi=Math.max(...v),r=hi-lo||1;return ts.map(t=>Number.isFinite(t)?`<span style="height:${Math.round(25+75*(t-lo)/r)}%"></span>`:'<span class="lv-gap"></span>').join('')};
 const nxt=c.sets.slice(c.si+1).find(s=>s.timed);
 return `<div class="lv"><div class="lv-top"><span class="lv-mut">Sèrie acabada · desat al mòbil</span><button class="lv-btn" id="lvMenu">Menú</button></div>
 <h1 class="lv-h1">${esc(set.label)}</h1>
 ${cndHTML(c,true)}${recProg(c,c.si)?`<p class="lv-mut lv-small lv-pr">${recProg(c,c.si)}</p>`:''}
 <div class="lv-sum"><div class="lv-sumh"><span>Nedador</span><span>Mitjana</span><span>Variab.</span><span>% MMP</span><span>Pèrdua</span></div>
 ${rows.map(r=>{const md=ve?.tip==='fatiga'?Infinity:SER.maxDrop(set.zone),cvM=ve?Infinity:SER.FLAGS.cv,warn=r.st.cv>cvM||r.st.drop>md;return `<button class="lv-sumr${warn?' warn':''}" data-fix="${esc(r.id)}"><span class="lv-sumg"><b>${esc(firstName(r.sw?.name))}</b><b>${fmt(r.st.mean)}</b><span class="${r.st.cv>cvM?'o':'g'}">${pctTxt(r.st.cv)}</span><span>${pctTxt(r.st.pct,0)}</span><span class="${r.st.drop>md?'o':'g'}">${Number.isFinite(r.st.drop)?(r.st.drop>=0?'+':'')+pctTxt(r.st.drop):'—'}</span></span><span class="lv-bars" aria-hidden="true">${bars(r.ts)}</span>${c.cnd?.[c.si]?.per?.[r.id]?`<small class="lv-tres">${esc(cndLinia(set,c.cnd[c.si],r.id))}</small>`:''}${c.rpe?.[c.si]?.[r.id]!=null?`<small class="lv-mut lv-tres">Esforç segons el nedador: ${c.rpe[c.si][r.id]} de 10</small>`:''}${velLinia(c,set,r)}${recT(c,c.si,r.id)}${tresRitmes(c,set,r)}${r.st.n<repsDe(set,r.id)?`<small class="lv-mut">${r.st.n} de ${repsDe(set,r.id)} temps · toca per afegir-ne</small>`:''}</button>`}).join('')}</div>
 <details class="lv-help"><summary>Què vol dir cada xifra</summary><p><b>Variabilitat:</b> com d’iguals són les reps. En aeròbic, menys del 2% és bo.</p><p><b>% MMP:</b> velocitat respecte a la millor marca portada a aquesta distància. AEL 75 · AEM 82,5 · AEI 85 · VO₂ 95.</p><p><b>Pèrdua:</b> 2 últimes reps contra les 2 primeres. Més d’un 3% (un 2% a ritme de prova) pot voler dir fatiga o una sortida massa ràpida, però no ho demostra.</p><p><b>Dins del marge:</b> repeticions a menys del 3% de l’objectiu (2% a ritme de prova). És una orientació, no una nota.</p>${ve?`<p><b>Velocitat ${ve.tip==='fatiga'?'sota fatiga:</b> que la velocitat caigui és el que es busca. El club encara no té cap límit: compara’l amb l’última vegada.':'pura:</b> si es perd més d’un 3%, cal més descans o acabar el bloc.'} El temps parat i el temps nedant suau es compten a part.</p>`:''}</details>
 <div class="lv-grow"></div>
 <div class="lv-bar2"><button class="lv-btn2" id="lvAgain">Torna-la a fer</button><button class="lv-go" id="lvNextSet">${nxt?'Següent: '+esc(nxt.label):'Acaba l’entrenament'}</button></div></div>`}
// Compliment: previst i fet, bloc a bloc. L'entrenador pot dir que un canvi era una adaptació; llavors no compta com a incompliment.
const EST={complert:['✓','Com estava previst'],adaptat:['~','Adaptat'],incident:['!','Incidència'],desviat:['≠','Diferent del previst'],sense:['·','Sense dades']};
const compliment=c=>{const r=COMPLIMENT.sessio(c,{objectiu:(id,set,i)=>{const v=velSet(set);return v&&v.e<set.dist?NaN:objDe(c,i,id)}});if(!c.test)for(const s of r.series)if(s.reps!=null){if(senseObj(c,s.i))s.notes.push('Sense objectiu desat: el ritme no es valora');else if(c.present.some(id=>altraCosa(c,s.i,id)))s.notes.push('Nedat diferent del previst: el ritme no es valora per a qui ha canviat')};return r};
// Sèries de velocitat sota fatiga ja cronometrades d'un nedador, per a l'anàlisi individual. Només llegeix.
window.liveFatiga=id=>L.history.filter(h=>!h.discarded&&!h.test&&h.present.includes(id)).flatMap(h=>h.sets.flatMap((s,j)=>{if(velSet(s)?.tip!=='fatiga')return[];const ts=velReps(h,j,id).map(x=>x.esprint).filter(Number.isFinite),n=CD.nedat(s,h.cnd?.[j],id);return ts.length?[{date:h.date,nom:s.label,st:n.st,pool:h.pool,ts,prog:repsDe(s,id)}]:[]}));
window.liveCompliment=compliment;window.liveAbans=velAbans;
function complHTML(c,edit=true){const r=compliment(c),mt=v=>v.toLocaleString('ca')+' m';
 return `<div class="lv-cp"><div class="lv-tiles"><div><b>${r.pct==null?'—':r.pct+' %'}</b><span>dels metres amb dada</span></div><div><b>${mt(r.fet)}</b><span>de ${mt(r.prev)} previstos</span></div>${r.dur!=null?`<div><b>${r.dur} min</b><span>de durada</span></div>`:''}</div>
 ${r.cobert<100?`<p class="lv-mut lv-small">Hi ha dada del ${r.cobert} % de la sessió. La resta no es dona per feta ni per perduda.</p>`:''}
 ${r.blocs.map(b=>`<section><h2>${esc(b.n)}<span>${b.pct==null?'':b.pct+' %'}</span></h2>${b.series.map(s=>`<div class="lv-cs ${s.estat}"><div class="lv-cl"><i aria-hidden="true">${EST[s.estat][0]}</i><span><b>${esc(s.set.label)}</b><small>${s.adapt&&s.estat==='complert'?'Com estava previst, amb menys repeticions als carrils lents':EST[s.estat][1]}${s.fet!=null&&s.pct!==100?` · ${mt(s.fet)}`:''}${s.mot?.t?' · '+esc(s.mot.t):''}</small>${s.notes.map(n=>`<small>${esc(n)}</small>`).join('')}</span></div>${cndHTML(c,edit&&s.fet>0,s.i)}
 ${edit&&!(s.set.timed&&s.reps!=null)?`<div class="lv-mini" role="group" aria-label="${esc(s.set.label)}">${[['fet','Feta'],['mig','A mitges'],['no','No feta']].map(([v,t])=>`<button data-man="${s.i}|${v}" aria-pressed="${c.manual?.[s.i]===v}">${t}</button>`).join('')}</div>`:''}
 ${edit&&['desviat','adaptat','incident'].includes(s.estat)?`<div class="lv-mini" role="group" aria-label="Motiu">${[['adaptat','Ho he adaptat jo'],['incident','Ha passat alguna cosa']].map(([v,t])=>`<button data-mot="${s.i}|${v}" aria-pressed="${s.mot?.m===v}">${t}</button>`).join('')}</div>${s.mot?`<input class="lv-in" data-mott="${s.i}" maxlength="140" placeholder="Per què? (opcional)" aria-label="Per què s’ha canviat" value="${esc(s.mot.t||'')}">`:''}`:''}</div>`).join('')}</section>`).join('')}</div>`}
function bindFinal(c){const re=()=>{const y=$('#live').scrollTop;lsave();paintLive();$('#live').scrollTop=y};
 $$('#live [data-man]').forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.man.split('|');const m=c.manual??={};if(m[i]===v)delete m[i];else m[i]=v;re()});
 $$('#live [data-mot]').forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.mot.split('|');const m=c.mot??={};if(m[i]?.m===v)delete m[i];else m[i]={m:v,t:m[i]?.t||''};re()});
 $$('#live [data-mott]').forEach(b=>b.onchange=()=>{const m=c.mot?.[b.dataset.mott];if(m){m.t=b.value.trim();lsave()}});
 $$('#live [data-pq]').forEach(b=>b.onclick=()=>{protQui=b.dataset.pq;re()});if($('.lv-prot')){const q=()=>c.present.includes(protQui)?protQui:'';protBind($('.lv-prot'),()=>q()&&c.prot?.per?.[q()]||c.prot?.v||null,(v,callat)=>{const p={...(c.prot||{})};if(q()){p.per={...(p.per||{})};if(v)p.per[q()]=v;else delete p.per[q()];if(!Object.keys(p.per).length)delete p.per}else if(v)p.v=v;else delete p.v;if(p.v||p.per)c.prot=p;else delete c.prot;callat?lsave():re()})}
 const q=$('#lvCndT');if(q)q.onclick=()=>{for(const i of pendCnd(c))cndPosa(c,i,CD.confirma(c.sets[i],now(),c.cnd?.[i]));re()};
 const t=$('#lvTotes');if(t)t.onclick=()=>{const m=c.manual??={};c.sets.forEach((s,i)=>{if(!m[i]&&!c.logs.some(l=>l.si===i))m[i]='fet'});re()};
 $$('#live [data-met]').forEach(b=>b.onclick=()=>{const j=b.dataset.met.lastIndexOf('|'),id=b.dataset.met.slice(0,j),m=c.metM??={};m[id]=Math.min(15000,Math.max(0,metDe(c,id)+ +b.dataset.met.slice(j+1)));re();document.querySelector(`#live [data-met="${CSS.escape(b.dataset.met)}"]`)?.focus({preventScroll:true})});
 const mk=$('#lvMetOk');if(mk)mk.onclick=()=>{c.met={v:Object.fromEntries(c.present.map(id=>[id,metDe(c,id)])),ok:1,at:now()};re()}}
// Metres de cada nedador: el que està registrat i el que has dit que s'ha fet. Es proposa i ho confirma l'entrenador; el que no se sap no se suma.
const metDe=(c,id)=>c.metM?.[id]??COMPLIMENT.nedador(c,id).prop;
function metHTML(c){if(!c.pla)return'';
 // Si després de confirmar canvia una dada, la confirmació ja no val.
 if(c.met&&c.present.some(id=>c.met.v[id]!==metDe(c,id)))delete c.met;const mt=v=>v.toLocaleString('ca')+' m',ok=c.met?.ok,R=c.present.map(id=>({id,x:COMPLIMENT.nedador(c,id)})),falta=R.some(r=>r.x.desc>0&&c.metM?.[r.id]==null);
 return`<section class="lv-met"><h2>Metres de cada nedador<span>${ok?'✓ Confirmats':'Proposta'}</span></h2><p class="lv-mut lv-small">Haver vingut no vol dir haver-ho fet tot.${falta?' Falten dades: digues a dalt què s’ha fet de cada sèrie, o corregeix el número.':''}</p>${R.map(({id,x})=>{const v=metDe(c,id),mà=c.metM?.[id]!=null&&c.metM[id]!==x.prop,b=(q,t)=>`<button data-met="${esc(id)}|${q}" aria-label="${q<0?'100 metres menys':'100 metres més'} per a ${esc(firstName(swimmerById(id)?.name))}">${t}</button>`;return`<div class="lv-mr"><span><b>${esc(firstName(swimmerById(id)?.name))}</b><small>${[`previst ${mt(x.prev)}`,x.reg?`${mt(x.reg)} amb temps`:'',x.dit?`${mt(x.dit)} dits per tu`:'',x.desc&&!mà?`${mt(x.desc)} sense dades`:'',mà?'corregit a mà':''].filter(Boolean).join(' · ')}</small></span><div class="lv-ms">${b(-100,'−')}<b>${v||!x.desc||mà?mt(v):'—'}</b>${b(100,'+')}</div></div>`}).join('')}${ok?'':`<button class="lv-btn2" id="lvMetOk">Confirma els metres</button>`}</section>`}
// Sèries fetes, cronometrades o no, amb condicions previstes que ningú ha confirmat.
const pendCnd=c=>c.test?[]:compliment(c).series.filter(s=>s.fet>0&&CD.perConfirmar(s.set,c.cnd?.[s.i])).map(s=>s.i);
// Test: en acabar es diu si s'ha complert el protocol. Les condicions ja hi són; només s'hi afegeix el que ha estat diferent. Si no es diu res, queda sense confirmar.
const protHTML=p=>`<div class="lv-mini" role="group" aria-label="Protocol">${[[1,'✓ S’ha complert'],[0,'Hi ha hagut canvis']].map(([v,t])=>`<button data-pok="${v}" aria-pressed="${p?.ok===v}">${t}</button>`).join('')}</div>${p&&!p.ok?`<div class="lv-chips wrap lv-pd">${Object.entries(CONTROL.DESV).map(([v,t])=>`<button data-pd="${v}" aria-pressed="${!!p.des?.includes(v)}">${t}</button>`).join('')}</div><input class="lv-in" data-pn maxlength="140" placeholder="Què ha passat? (opcional)" aria-label="Què ha passat" value="${esc(p.nota||'')}">`:''}`;
const protBind=(arrel,get,set)=>{arrel.querySelectorAll('[data-pok]').forEach(b=>b.onclick=()=>{const v=+b.dataset.pok,p=get();set(p?.ok===v?null:v?{ok:1}:{ok:0,des:[]})});arrel.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{const p=get(),d=p.des||[],v=b.dataset.pd;set({...p,des:d.includes(v)?d.filter(x=>x!==v):[...d,v]})});const n=arrel.querySelector('[data-pn]');if(n)n.oninput=()=>{const{nota,...p}=get(),v=n.value.trim();set({...p,...(v?{nota:v}:{})},1)}};
let protQui='';
function protFinal(c){const p=c.prot||{},q=c.present.includes(protQui)?protQui:'';return`<section class="lv-prot"><h2>S’ha complert el protocol?</h2><p class="lv-mut lv-small">${esc(testCond(c.test))}.</p>${c.present.length>1?`<div class="lv-chips"><button data-pq="" aria-pressed="${!q}">Tothom</button>${c.present.map(id=>`<button data-pq="${esc(id)}" aria-pressed="${q===id}">${esc(firstName(swimmerById(id)?.name))}${p.per?.[id]?' •':''}</button>`).join('')}</div>`:''}${protHTML(q&&p.per?.[q]||p.v)}<p class="lv-mut lv-small">${p.v||p.per?c.present.length>1?'Pots dir que a un nedador li ha anat diferent.':'':'Si no ho dius, el test queda sense confirmar. Ho pots fer després, a la seva fitxa.'}</p></section>`}
// Des de la fitxa. fi rep el que s'ha dit, o null si no s'ha tocat res.
window.liveProt=({nom,cond,p,fi})=>{let x=p?{ok:p.ok,...(p.des?{des:p.des}:{}),...(p.nota?{nota:p.nota}:{})}:null;const s=$('#sheet'),paint=()=>{$('#sheetBody').innerHTML=`<div class="lv-kp"><div class="sheet-head"><h2>S’ha complert el protocol?</h2><button class="icon-btn" data-close aria-label="Tanca">✕</button></div><p class="lv-mut">${esc(nom)}. ${esc(cond)}. Digues només el que recordis segur.</p>${protHTML(x)}<button class="lv-go" data-close>Fet</button></div>`;$$('#sheet [data-close]').forEach(b=>b.onclick=()=>s.close());protBind($('#sheetBody'),()=>x,(v,callat)=>{x=v;if(!callat)paint()})};if(!s.open)s.showModal();paint();$('#sheetBody').scrollTop=0;s.onclick=e=>{if(e.target===s)s.close()};s.addEventListener('close',()=>fi(x),{once:true})};
function finalScreen(){const c=C();c.sets.forEach((s,i)=>{if(s.timed&&c.logs.some(l=>l.si===i))congela(c,i)});c.endedAt=c.endedAt||now();const falta=c.sets.some((s,i)=>!c.manual?.[i]&&!c.logs.some(l=>l.si===i));
 return `<div class="lv"><div class="lv-top"><span class="lv-mut">${esc(c.name)}</span></div><h1 class="lv-h1">${c.test?'Test acabat':'Què s’ha fet'}</h1>
 ${c.test?protFinal(c):''}${complHTML(c)}${falta&&!c.test?'<button class="lv-btn2" id="lvTotes">La resta s’ha fet com estava previst</button>':''}${metHTML(c)}${pendCnd(c).length>1?`<button class="lv-btn2" id="lvCndT">✓ Condicions com previst a ${pendCnd(c).length} sèries</button>`:''}
 <div class="lv-grow"></div><button class="lv-go" id="lvClose">${c.pla&&window.assistSessio?.(c.pla.g,c.date,c.startedAt)?'Desa i passa a la llista':'Tanca i desa'}</button></div>`}

function paintLive(){const c=C(),el=host();if(!c){closeLive();return}
 el.innerHTML=c.view==='resum'?resumScreen():c.view==='final'?finalScreen():liveScreen();bindLive();tickLive()}
function bindLive(){const c=C(),on=(id,f)=>{const b=$('#'+id);if(b)b.onclick=f};
 $('#live')?.classList.toggle('blocat',!!(blocat&&c.run));
 $$('#live [data-ves]').forEach(b=>b.onclick=()=>{if(b.dataset.ves==='')return;c.si=+b.dataset.ves;c.view=c.done.includes(c.si)?'resum':null;c.pendingSendOff=null;lsave();paintLive()});
 {const k=$('#lvLock');if(k&&!blocat)k.onclick=()=>{blocat=true;paintLive()};else if(k){let t=0;const fi=()=>{clearTimeout(t);k.classList.remove('va')};k.onpointerdown=()=>{k.classList.add('va');t=setTimeout(()=>{blocat=false;paintLive()},900)};k.onpointerup=k.onpointerleave=k.onpointercancel=fi;k.oncontextmenu=e=>e.preventDefault();k.onkeydown=e=>{if(e.key==='Enter'){blocat=false;paintLive()}}}}
 bindFinal(c);
 $$('#live [data-cndobre]').forEach(b=>b.onclick=()=>cndSheet(+b.dataset.cndobre));$$('#live [data-cndok]').forEach(b=>b.onclick=()=>{const[m,i]=b.dataset.cndok.split('|'),y=$('#live').scrollTop;cndPosa(c,+i,(m==='p'?CD.confirma:CD.confirmaHabitual)(c.sets[i],now(),c.cnd?.[i]));paintLive();$('#live').scrollTop=y});
 on('lvMenu',menuSheet);on('lvStart',startRun);on('lvSkip',nextSet);on('lvUndo',undo);on('lvKeys',()=>keypad());on('lvEnd',()=>{if(confirm('Vols acabar aquesta sèrie ara?'))finishSet()});
 on('lvNextSet',nextSet);on('lvAgain',()=>{c.logs=c.logs.filter(x=>x.si!==c.si);c.done=c.done.filter(i=>i!==c.si);if(c.obj)delete c.obj[c.si];if(c.cnd)delete c.cnd[c.si];if(c.rpe)delete c.rpe[c.si];delete c.prot;c.view=null;lsave();paintLive()});on('lvClose',endSession);
 const adj=(k,d)=>{if(k==='so'){const set=curSet();c.pendingSendOff=Math.max(5,(c.pendingSendOff??defaultSendOff(c,set))+d)}else L.stagger=Math.max(0,Math.min(30,L.stagger+d));lsave();paintLive()};
 on('soM',()=>adj('so',-5));on('soP',()=>adj('so',5));on('stM',()=>adj('st',-5));on('stP',()=>adj('st',5));
 const list=$('#lvList');if(list)list.onclick=e=>{const a=e.target.closest('[data-arr]'),s=e.target.closest('[data-sp]');if(s)tapSplit(s.dataset.sp);else if(a)tapArrive(a.dataset.arr)};
 $$('#live [data-fix]').forEach(b=>b.onclick=()=>keypad(b.dataset.fix))}
function tickLive(){const c=C();if(!c||!c.run||c.view)return;const r=c.run,t=now(),set=curSet();
 const lead=(t-r.t0)/1000;const el=$('#lvTime');if(!el)return;
 if(lead<0){el.textContent='−'+Math.ceil(-lead);$('#lvNext').textContent='Surten en '+Math.ceil(-lead);$('#lvClock').className='lv-clock warn';$('#lvRep').innerHTML=`1<small>/${set.reps}</small>`;
  const key='pre'+Math.ceil(-lead);if(lastBeep!==key&&Math.ceil(-lead)<=3){lastBeep=key;beep(660,.1)}}
 else{const k=Math.floor(lead/r.sendOff),into=lead-k*r.sendOff,left=r.sendOff-into;
  el.textContent=clk(into);
  const r0=r.sos?set.carr[0].r:set.reps,lastRep=k>=r0-1;$('#lvRep').innerHTML=`${Math.min(k+1,r0)}<small>/${r0}</small>`;
  const nx=$('#lvNext');if(lastRep){nx.textContent='Última rep';$('#lvClock').className='lv-clock'}
  else{nx.textContent='Següent en '+mmss(Math.ceil(left));$('#lvClock').className='lv-clock'+(left<=5?' warn':into<2?' go':'');
   const key=`${k}-${Math.ceil(left)}`;if(left<=5&&lastBeep!==key){lastBeep=key;beep(left<=1?1200:660,left<=1?.3:.08)}}}
 if(r.sos)set.carr.forEach((f,n)=>{const e=document.querySelector(`#lvList .lv-carr[data-carr="${n}"] em`);if(!e)return;const so=r.sos[n],k=Math.floor(lead/so);e.textContent=lead<0?'':k>=f.r-1?`${f.r}/${f.r} · última`:`${k+1}/${f.r} · següent en ${mmss(Math.ceil(so-(lead-k*so)))}`});
 c.present.forEach((id,i)=>{const row=document.querySelector(`#lvList .lv-sw[data-id="${CSS.escape(id)}"]`);if(!row)return;
  const tg=objDe(c,c.si,id),k=repFor(id),last=c.logs.filter(x=>x.si===c.si&&x.sw===id).sort((a,b)=>b.rep-a.rep)[0];
  const T=row.querySelector('.lv-t'),D=row.querySelector('.lv-d'),SP=row.querySelector('.lv-sp');let cls='lv-sw';
  const sps=(r.splits[id]||[]).filter(x=>x.k===k);SP.textContent=sps.length?` · ${sps.map(x=>x.d+': '+fmt(x.t)).join(' · ')}`:'';
  if(k===-1){const w=(repStart(r,id,0)-t)/1000;T.textContent=w>0?'surt en '+Math.ceil(w):'';T.className='lv-t small';D.textContent='';cls+=' wait'}
  else if(k>=0){T.textContent=clk((t-repStart(r,id,k))/1000);T.className='lv-t';D.textContent=`rep ${k+1}`;cls+=' swim'}
  else if(last){const d=last.t-tg;T.textContent=fmt(last.t);T.className='lv-t';D.textContent=Number.isFinite(d)?signTxt(d):`rep ${last.rep}`;cls+=Number.isFinite(d)&&d>1?' slow':' ok'}
  row.className=cls})}

function menuSheet(){const c=C();sheet(`<div class="sheet-head"><h2>Totes les sèries</h2><button class="icon-btn" data-close aria-label="Tanca">✕</button></div>
 <div class="lv-menu">${c.sets.map((s,i)=>`<button data-si="${i}"${s.timed?'':' class="dim"'}>${c.done.includes(i)?'✓ ':i===c.si?'▶ ':''}${esc(s.label)}</button>`).join('')}</div>
 <p class="hint">Les sèries sense zona (escalfament, tècnica, peus) no es cronometren, però també les pots triar.</p>
 <div class="actions"><button class="ghost" id="lvPause">Surt (es desa i podràs continuar)</button><button class="ghost" id="lvFinish">Acaba l’entrenament</button></div>`,d=>{
 $$('#sheet [data-si]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.si);if(c.run&&i!==c.si&&!confirm('La sèrie en marxa es pararà. Continuar?'))return;c.run=null;c.si=i;c.sets[i].timed=true;c.view=c.done.includes(i)?'resum':null;lsave();d.close();paintLive()});
 $('#lvPause').onclick=()=>{d.close();closeLive()};$('#lvFinish').onclick=()=>{d.close();c.run=null;c.view='final';lsave();paintLive()}})}

// Teclat: corregir o escriure un temps (només números: 11320 = 1:13,20).
function keypad(forId){const c=C(),set=curSet();let id=forId||c.present.find(x=>c.logs.filter(l=>l.si===c.si&&l.sw===x).length<repsDe(set,x))||c.present[0];
 let rep=(()=>{for(let k=0;k<repsDe(set,id);k++)if(!logOf(id,k))return k+1;return repsDe(set,id)})(),digits='';
 const paint=()=>{const sw=swimmerById(id),tg=objDe(c,c.si,id),ex=logOf(id,rep-1),v=parseTime(digitsToTime(digits)),d=v-tg;
  $('#sheetBody').innerHTML=`<div class="lv-kp"><div class="sheet-head"><h2>Escriu el temps</h2><button class="icon-btn" data-close aria-label="Tanca">✕</button></div>
  <div class="lv-chips wrap">${c.present.map(x=>`<button data-sw="${esc(x)}" aria-pressed="${x===id}">${esc(firstName(swimmerById(x)?.name))}${c.logs.filter(l=>l.si===c.si&&l.sw===x).length>=repsDe(set,x)?' ✓':''}</button>`).join('')}</div>
  <div class="lv-step lv-repstep"><button id="kpM" aria-label="Rep anterior">−</button><output>Rep ${rep} de ${repsDe(set,id)}</output><button id="kpP" aria-label="Rep següent">+</button></div>
  <div class="lv-kd"><div class="lv-mut">${esc(firstName(sw?.name))} · ${Number.isFinite(tg)?'objectiu '+fmt(tg):'sense objectiu'}${ex?' · ara '+fmt(ex.t):''}</div><div class="lv-kv">${digits?esc(digitsToTime(digits)):'—'}</div>
  <div class="${d>1?'o':'g'}">${digits&&Number.isFinite(d)?signTxt(d)+' s sobre l’objectiu':' '}</div><div class="lv-mut lv-small">Només números: 11320 = 1:13,20</div></div>
  <div class="lv-keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button data-k="del" aria-label="Esborra">⌫</button><button data-k="0">0</button><button data-k="clr">Buida</button></div>
  <button class="lv-go" id="kpSave"${Number.isFinite(v)?'':' disabled'}>Desa</button></div>`;
  $('#sheetBody .lv-chips').onclick=e=>{const b=e.target.closest('[data-sw]');if(b){id=b.dataset.sw;rep=Math.min(rep,repsDe(set,id));digits='';paint()}};
  $('#kpM').onclick=()=>{rep=Math.max(1,rep-1);digits='';paint()};$('#kpP').onclick=()=>{rep=Math.min(repsDe(set,id),rep+1);digits='';paint()};
  $('#sheetBody .lv-keys').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;digits=k==='del'?digits.slice(0,-1):k==='clr'?'':(digits+k).slice(0,6);paint()};
  $('#kpSave').onclick=()=>{const t=parseTime(digitsToTime(digits));if(!Number.isFinite(t))return;const ex=logOf(id,rep-1);
   if(ex){ex.t=t;ex.entry='teclat';ex.at=now()}else{const lg={id:uid(),si:c.si,sw:id,rep,t,splits:null,entry:'teclat',at:now()};c.logs.push(lg);c.undo.push({type:'log',id:lg.id})}
   lsave();toast(`${firstName(swimmerById(id)?.name)} · rep ${rep}: ${fmt(t)}`);
   let nx=null;digits='';for(let k=0;k<set.reps&&!nx;k++){const x=c.present.find(y=>k<repsDe(set,y)&&!logOf(y,k));if(x)nx=[x,k+1]}
   if(nx){[id,rep]=nx;digits='';paint();paintLive()}else{$('#sheet').close();if(!c.view&&setComplete())finishSet();else paintLive()}};
  $$('#sheet [data-close]').forEach(b=>b.onclick=()=>$('#sheet').close())};
 $('#sheet').showModal();paint();$('#sheet').onclick=e=>{if(e.target===$('#sheet'))$('#sheet').close()}}

// ——— Entrada: botó a cada entrenament i recuperació d'una sessió a mig fer ———
const _drawWorkout=drawWorkout;
drawWorkout=function(id){_drawWorkout(id);const l=library().find(x=>x.id===id);if(!l)return;
 const card=$('#main .card');if(!card||$('#lvOpen'))return;const b=document.createElement('button');b.id='lvOpen';b.className='lv-open';b.innerHTML='▶ Entrenament en directe';
 b.onclick=()=>{if(!BOVEDA.obert())return demanaCompte();if(L.cur&&!confirm(`Hi ha una sessió a mig fer (${L.cur.name}). Vols descartar-la i començar-ne una de nova?`)){openLive();return}if(L.cur){L.cur=null;lsave()}presenceScreen(l)};card.prepend(b)};
function offerResume(){const c=L.cur;if(!c)return;const el=host();document.body.classList.add('live-on');
 const d=new Date(c.startedAt),hh=`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;const timed=c.sets.map((s,i)=>s.timed?i:-1).filter(i=>i>=0);
 el.innerHTML=`<div class="lv lv-resume"><h1 class="lv-h1">Sessió a mig fer</h1><p>${esc(c.name)} · ${c.date===todayISO()?'avui':esc(c.date)} a les ${hh} · sèrie ${timed.indexOf(c.si)+1} de ${timed.length}. Tens ${c.logs.length} temps desats.</p>
 <button class="lv-go" id="lvCont">Continua</button><button class="lv-btn2" id="lvDrop">Descarta</button></div>`;
 $('#lvCont').onclick=openLive;$('#lvDrop').onclick=()=>{if(!confirm('Segur? Es perdran els temps d’aquesta sessió.'))return;L.history=[{...c,discarded:true},...L.history].slice(0,30);L.cur=null;lsave();closeLive()}}
if(route().arg&&route().tab==='entrenaments')render();
offerResume();
}
