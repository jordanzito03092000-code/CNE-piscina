// Sincronització amb l'app dels nedadors (carpeta nedadors/, Supabase).
// L'entrenador entra amb el seu compte d'entrenador a Ajustos. A partir d'aquí, cada canvi de les fitxes
// es puja sol: per a cada nedador només el nom, l'any, les marques afegides a mà i les proves previstes
// de les properes competicions, i el calendari de competicions del seu grup. No es pugen ritmes de referència, sexe ni res dels altres nedadors.
let nsClient=null,nsTimer=null,nsLast='';
const NS_KEY='cne-nedadors-sync';
const nsState=()=>{try{return JSON.parse(localStorage.getItem(NS_KEY))||{}}catch{return{}}};
const nsSetState=o=>{try{localStorage.setItem(NS_KEY,JSON.stringify({...nsState(),...o}))}catch{}};
function nsLoadScript(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function nsGet(){if(nsClient)return nsClient;
 if(!window.CNE_SB)await nsLoadScript('nedadors/config.js');
 if(!window.supabase)await nsLoadScript('nedadors/lib/supabase.js');
 const c=window.CNE_SB||{};if(!c.url||!c.key)throw new Error('Sense configuració');
 nsClient=window.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'cne-entrenadors-auth'}});
 // Sessió caducada o tancada des del servidor: les dades queden tancades (no perdudes) fins que es torna a entrar.
 nsClient.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&BOVEDA.obert()&&!nsSortint){nsSetState({on:false});BOVEDA.recarrega()}});return nsClient}
let nsSortint=false

// Clau del nedador: id de la FAN si en té; si no, la mateixa que fan les marques a mà ('man-nom').
function nsKey(s){if(s.fanId)return s.fanId;if(String(s.id).startsWith('fan-'))return s.id.slice(4);if(String(s.id).startsWith('man-'))return s.id;return'man-'+fold(s.name).replace(/[^a-z0-9]+/g,'-')}
function nsPayload(){const today=todayISO();const rows=new Map();
 const row=(key,name,year)=>{let r=rows.get(key);if(!r){r={swimmer_key:key,name:String(name||'').slice(0,80),year:Number(year)||null,manual:[],plan:[]};rows.set(key,r)}if(!r.year&&year)r.year=Number(year)||null;return r};
 for(const s of S.swimmers||[])row(nsKey(s),s.name,s.year);
 for(const m of S.manual||[]){if(!m.t)continue;row(m.s,m.name,m.year).manual.push({comp:m.compTitle||'',date:m.date||'',pool:m.pool||'25 m',st:m.st,d:m.d,t:m.t})}
 // També les del calendari anual que encara no són al web de la FAN però ja tenen programa (Lliga Base).
 const evs=[...(typeof fanEvents==='function'?fanEvents():[]),...(FAN_SNAPSHOT.calendar?.rows||[]).filter(r=>r.program).map(r=>({id:r.id,title:r.t,start:r.d,end:r.e,city:r.place,program:r.program}))];
 for(const[evId,bySw]of Object.entries(S.plan||{})){const e=evs.find(x=>x.id===evId);if(!e||(e.end||e.start)<today)continue;
  for(const[swId,ns]of Object.entries(bySw||{})){const s=(S.swimmers||[]).find(x=>x.id===swId);if(!s||!ns?.length)continue;
   const names=ns.map(n=>(e.program?.events||[]).find(p=>p.n===n)).filter(Boolean).map(p=>({n:p.n,name:p.name}));
   if(names.length)row(nsKey(s),s.name,s.year).plan.push({ev:e.id,title:e.title,date:e.start,city:e.city||'',events:names})}}
 // Calendari de competicions del pla del grup (planificacio.js). Si ja hi té proves previstes, s'ajunten.
 if(window.compsNedadors)for(const[k,l]of compsNedadors()){const r=rows.get(k);if(!r)continue;for(const c of l){const x=r.plan.find(p=>p.ev===c.ev);if(x){const{events,title,city,...q}=c;Object.assign(x,q)}else r.plan.push(c)}}
 const gone=new Set((typeof RD!=='undefined'&&RD.gone)||[]);
 return[...rows.values()].filter(r=>r.name&&!gone.has(r.swimmer_key))}
// Competicions obertes i el seu programa, perquè el servidor sàpiga quines preferències són possibles. Només ho accepta de la coordinació: és el calendari oficial, no el pla del grup.
// Hi va el dia de la lectura de la federació: una app antiga no pot tornar a posar un programa obsolet.
async function nsCalendari(){if(PRIVAT.acces&&!PRIVAT.acces.tot)return;const r=CALPROVES.files(FAN_SNAPSHOT,todayISO()),at=calEst().consulta,sig=at+JSON.stringify(r);if(!r.length||nsState().cal===sig)return;
 try{const sb=await nsGet(),{error}=await sb.rpc('calendari_posa',{p_at:at,p_rows:r});if(!error||error.message==='NOMES_COORDINADOR')nsSetState({cal:sig})}catch(e){console.warn(e)}}
async function nsSync(force){const st=nsState();if(!st.on||!BOVEDA.obert())return;if(force)NUVOL.tot();const btn=document.getElementById('nsNow'),msg=document.getElementById('nsMsg');if(force&&btn){btn.disabled=true;btn.textContent='Enviant…'}
 // Primer es baixa el que han canviat els altres: un mòbil que ha estat dies apagat no pot tornar a publicar proves o marques antigues.
 if(NUVOL.estat!=='ok'&&NUVOL.estat!=='local'){await NUVOL.sincronitza();if(NUVOL.estat!=='ok'&&NUVOL.estat!=='local'){if(force)nsPaint('No s’ha pogut enviar. Revisa la connexió i torna-ho a provar.',true);else if(navigator.onLine)nsSoon();return}}
 await nsCalendari();
 const rows=nsPayload();const sig=JSON.stringify(rows);if(!force&&sig===nsLast)return;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session){nsPaint('La sessió ha caducat. Torna a entrar.',true);return}
  for(let i=0;i<rows.length;i+=200){const{error}=await sb.from('coach_sync').upsert(rows.slice(i,i+200).map(r=>({...r,updated_at:new Date().toISOString()})));if(error)throw error}
  nsLast=sig;nsSetState({at:Date.now(),n:rows.length});nsPaint(force?`✓ Enviades ${rows.length} fitxes ara mateix.`:'');if(force)toast(`Fitxes enviades a l'app dels nedadors (${rows.length}).`)}
 catch(e){console.warn(e);nsPaint(force?'No s’ha pogut enviar. Revisa la connexió i torna-ho a provar.':'',true)}}
function nsSoon(){clearTimeout(nsTimer);nsTimer=setTimeout(()=>nsSync(false),4000)}
// Cada vegada que l'app desa, es programa una sincronització.
if(typeof save==='function'){const _save=save;save=function(){const r=_save.apply(this,arguments);nsSoon();return r}}

// Mentre es demana què fer amb els canvis sense enviar, cap repintat de fons no pot treure la pregunta de la pantalla.
let nsPregunta=false;
function nsPaint(note,bad){const box=document.getElementById('nsBox');if(!box||nsPregunta)return;const st=nsState();
 if(st.on){box.innerHTML=`<h3 style="margin-top:20px">El teu compte</h3>${NUVOL.html()}<p class="muted small">Connectat com <strong>${esc(st.name||'entrenador')}</strong>. Les fitxes es pugen soles quan canvien${st.at?` · última: ${new Date(st.at).toLocaleString('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} (${st.n} nedadors)`:''}. Cada nedador només veu el seu nom, les seves marques, les proves que nedarà i el calendari de competicions. Els entrenaments no es comparteixen.</p>
  ${note?`<p id="nsMsg" class="small" role="status" style="font-weight:600;color:${bad?'#b42318':'var(--ok)'}">${esc(note)}</p>`:''}<div class="ns-bts"><button class="ghost" id="nsNow">Sincronitza ara</button><button class="ghost" id="nsPc">Resultats per al PC</button><button class="ghost" id="nsCopia">Desa una còpia</button><button class="ghost" id="nsOut">Desconnecta</button></div><p style="margin:10px 0 0"><label class="link" for="nsRec">Recupera una còpia</label><input type="file" id="nsRec" accept=".json,application/json" class="sr"></p>`;
  $('#nsPc').onclick=()=>{if(!RD.marks.length){toast('Encara no hi ha resultats en aquest mòbil.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(RD)],{type:'application/json'}));a.download='resultats-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
  $('#nsNow').onclick=()=>nsSync(true);
  $('#nsOut').onclick=nsSurt;NUVOL.lliga();if(window.ACCES)ACCES.pinta();$('#nsCopia').onclick=()=>nsCopia();$('#nsRec').onchange=nsRecupera;return}
 box.innerHTML=`<h3 style="margin-top:20px">El teu compte</h3><p class="muted small">Entra amb el teu compte d’entrenador (el mateix de l’app dels nedadors) per veure els nedadors, els resultats, l’assistència i la planificació. Sense compte pots fer servir els ritmes, el calendari i la biblioteca.</p>
  <form id="nsForm"><div class="field"><label for="nsEmail">Correu</label><input id="nsEmail" type="email" autocomplete="email" required></div>
  <div class="field"><label for="nsPass">Contrasenya</label><input id="nsPass" type="password" autocomplete="current-password" required></div>
  <button style="width:100%">Connecta</button></form>`;
 $('#nsForm').onsubmit=async e=>{e.preventDefault();try{const sb=await nsGet();
  const{data,error}=await sb.auth.signInWithPassword({email:$('#nsEmail').value.trim(),password:$('#nsPass').value});if(error)throw error;
  const{data:p,error:pe}=await sb.from('profiles').select('name,role').eq('id',data.user.id).maybeSingle();if(pe)throw pe;
  if(!p||p.role!=='entrenador'){nsSortint=true;await sb.auth.signOut({scope:'local'});nsSortint=false;toast('Aquest compte no és d’entrenador.');return}
  if(!BOVEDA.obre(data.user.id)){nsSortint=true;await sb.auth.signOut({scope:'local'});toast('No hi ha prou espai al mòbil per desar les dades.');return}
  nsSetState({on:true,name:p.name});BOVEDA.recarrega()}catch(err){toast(/Invalid login/i.test(err.message||'')?'Correu o contrasenya incorrectes.':'No s’ha pogut connectar.')}}}
// Sortir: primer s'envia tot. Si queda alguna cosa que només és en aquest mòbil, no es pot sortir sense desar-ne una còpia o dir-ho clarament.
async function nsSurt(){const b=$('#nsOut');b.disabled=true;b.textContent='Enviant el que falta…';
 const fi=Date.now()+12000,espera=ms=>new Promise(ok=>setTimeout(ok,Math.max(0,ms)));
 await Promise.race([Promise.allSettled([nsSync(true),NUVOL.tot()]),espera(12000)]);
 // Si ja hi havia un enviament en marxa, se l'espera: el que encara s'està enviant no és un canvi que es perdi.
 while(NUVOL.totalPendents()&&navigator.onLine&&Date.now()<fi){await espera(400);await Promise.race([NUVOL.tot(),espera(fi-Date.now())])}
 const n=NUVOL.totalPendents();if(!n){if(confirm('Tot està desat al compte. S’esborraran les dades dels nedadors d’aquest mòbil i les tornaràs a tenir quan entris. Vols sortir?'))await nsTanca();else nsPaint();return}
 const box=$('#nsBox');if(!box)return;nsPregunta=true;box.innerHTML=`<h3 style="margin-top:20px">Encara no pots sortir tranquil</h3><p>${n===1?'Hi ha <strong>1 canvi</strong> que només és':`Hi ha <strong>${n} canvis</strong> que només són`} en aquest mòbil. Si surts ara, es perden. Desa’n una còpia abans: la podràs recuperar des d’aquí mateix.</p><button id="nsC1" style="width:100%">1. Desa una còpia</button><button class="ghost" id="nsC2" disabled style="width:100%;margin-top:8px">2. Ja la tinc desada: surt i esborra</button><button class="ghost" id="nsC3" style="width:100%;margin-top:8px">Torna enrere</button>`;
 $('#nsC1').onclick=()=>{nsCopia();$('#nsC2').disabled=false};$('#nsC2').onclick=nsTanca;$('#nsC3').onclick=()=>{nsPregunta=false;nsPaint()}}
async function nsTanca(){nsSortint=true;try{await(await nsGet()).auth.signOut({scope:'local'})}catch{}try{localStorage.removeItem('cne-entrenadors-auth')}catch{}nsSetState({on:false,at:null,n:null,name:null});await BOVEDA.esborra();BOVEDA.recarrega()}
function nsCopia(){const dades={};for(const k of BOVEDA.CLAUS)if(!['cne-privat-v1','cne-piscina-vist','cne-conv-v1'].includes(k)){const v=BOVEDA.get(k);if(v)dades[k]=v}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'cne-copia',v:1,de:BOVEDA.compte(),at:new Date().toISOString(),dades})],{type:'application/json'}));a.download=`cne-copia-${todayISO()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function nsRecupera(e){const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch{}
 if(o?.type!=='cne-copia'||!o.dades)return toast('Aquest fitxer no és una còpia de l’app.');if(o.de!==BOVEDA.compte())return toast('Aquesta còpia és d’un altre compte.');
 if(!confirm(`Còpia del ${new Date(o.at).toLocaleString('ca')}. Substituirà les fitxes, les llistes i els plans d’aquest mòbil. Vols continuar?`))return;
 for(const[k,v]of Object.entries(o.dades))if(BOVEDA.CLAUS.includes(k)&&!BOVEDA.set(k,v))return toast('No hi ha prou espai al mòbil.');BOVEDA.recarrega()};rd.readAsText(f)}
function nsMount(){nsPregunta=false;nsPaint()}
{let t='';try{t=sessionStorage.getItem('cne-avis')||'';sessionStorage.removeItem('cne-avis')}catch{}if(t)setTimeout(()=>alert(t),300)}
if(nsState().on)setTimeout(()=>nsSync(false),3000);
if(typeof route==='function'&&['inici','competicions'].includes(route().tab))render();
