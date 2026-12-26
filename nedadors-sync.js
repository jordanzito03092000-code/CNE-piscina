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
 nsClient=window.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'cne-entrenadors-auth'}});return nsClient}

// Clau del nedador: id de la FAN si en té; si no, la mateixa que fan les marques a mà ('man-nom').
function nsKey(s){if(s.fanId)return s.fanId;if(String(s.id).startsWith('fan-'))return s.id.slice(4);if(String(s.id).startsWith('man-'))return s.id;return'man-'+fold(s.name).replace(/[^a-z0-9]+/g,'-')}
function nsPayload(){const today=todayISO();const rows=new Map();
 const row=(key,name,year)=>{let r=rows.get(key);if(!r){r={swimmer_key:key,name:String(name||'').slice(0,80),year:Number(year)||null,manual:[],plan:[]};rows.set(key,r)}if(!r.year&&year)r.year=Number(year)||null;return r};
 for(const s of S.swimmers||[])row(nsKey(s),s.name,s.year);
 for(const m of S.manual||[]){if(!m.t)continue;row(m.s,m.name,m.year).manual.push({comp:m.compTitle||'',date:m.date||'',pool:m.pool||'25 m',st:m.st,d:m.d,t:m.t})}
 const evs=typeof fanEvents==='function'?fanEvents():[];
 for(const[evId,bySw]of Object.entries(S.plan||{})){const e=evs.find(x=>x.id===evId);if(!e||(e.end||e.start)<today)continue;
  for(const[swId,ns]of Object.entries(bySw||{})){const s=(S.swimmers||[]).find(x=>x.id===swId);if(!s||!ns?.length)continue;
   const names=ns.map(n=>(e.program?.events||[]).find(p=>p.n===n)).filter(Boolean).map(p=>({n:p.n,name:p.name}));
   if(names.length)row(nsKey(s),s.name,s.year).plan.push({ev:e.id,title:e.title,date:e.start,city:e.city||'',events:names})}}
 // Calendari de competicions del pla del grup (planificacio.js). Si ja hi té proves previstes, s'ajunten.
 if(window.compsNedadors)for(const[k,l]of compsNedadors()){const r=rows.get(k);if(!r)continue;for(const c of l){const x=r.plan.find(p=>p.ev===c.ev);if(x){const{events,title,city,...q}=c;Object.assign(x,q)}else r.plan.push(c)}}
 const gone=new Set((typeof RD!=='undefined'&&RD.gone)||[]);
 return[...rows.values()].filter(r=>r.name&&!gone.has(r.swimmer_key))}
async function nsSync(force){const st=nsState();if(!st.on)return;const btn=document.getElementById('nsNow'),msg=document.getElementById('nsMsg');if(force&&btn){btn.disabled=true;btn.textContent='Enviant…'}
 const rows=nsPayload();const sig=JSON.stringify(rows);if(!force&&sig===nsLast)return;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session){nsSetState({on:false});nsPaint();return}
  for(let i=0;i<rows.length;i+=200){const{error}=await sb.from('coach_sync').upsert(rows.slice(i,i+200).map(r=>({...r,updated_at:new Date().toISOString()})));if(error)throw error}
  nsLast=sig;nsSetState({at:Date.now(),n:rows.length});nsPaint(force?`✓ Enviades ${rows.length} fitxes ara mateix.`:'');if(force)toast(`Fitxes enviades a l'app dels nedadors (${rows.length}).`)}
 catch(e){console.warn(e);nsPaint(force?'No s’ha pogut enviar. Revisa la connexió i torna-ho a provar.':'',true)}}
function nsSoon(){clearTimeout(nsTimer);nsTimer=setTimeout(()=>nsSync(false),4000)}
// Cada vegada que l'app desa, es programa una sincronització.
if(typeof save==='function'){const _save=save;save=function(){const r=_save.apply(this,arguments);nsSoon();return r}}

function nsPaint(note,bad){const box=document.getElementById('nsBox');if(!box)return;const st=nsState();
 if(st.on){box.innerHTML=`<h3 style="margin-top:20px">App dels nedadors</h3><p class="muted small">Connectat com <strong>${esc(st.name||'entrenador')}</strong>. Les fitxes es pugen soles quan canvien${st.at?` · última: ${new Date(st.at).toLocaleString('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} (${st.n} nedadors)`:''}. Cada nedador només veu el seu nom, les seves marques les proves que nedarà i el calendari de competicions. Els entrenaments no es comparteixen.</p>
  ${note?`<p id="nsMsg" class="small" role="status" style="font-weight:600;color:${bad?'#b42318':'var(--ok)'}">${esc(note)}</p>`:''}<div class="row"><button class="ghost" id="nsNow">Sincronitza ara</button><button class="ghost" id="nsPc">Resultats per al PC</button><button class="ghost" id="nsOut">Desconnecta</button></div>`;
  $('#nsPc').onclick=()=>{if(!RD.marks.length){toast('Encara no hi ha resultats en aquest mòbil.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(RD)],{type:'application/json'}));a.download='resultats-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
  $('#nsNow').onclick=()=>nsSync(true);
  $('#nsOut').onclick=async()=>{if(!confirm('Vols desconnectar aquest mòbil? S’esborraran els resultats que hi ha desats. Els pots recuperar tornant a entrar.'))return;try{await(await nsGet()).auth.signOut()}catch{}nsSetState({on:false,at:null});PRIVAT.oblida();aplicaPrivat();render();nsPaint()};return}
 box.innerHTML=`<h3 style="margin-top:20px">App dels nedadors</h3><p class="muted small">Entra amb el teu compte d'entrenador de l'app dels nedadors per veure els resultats del club, passar llista i enviar-hi les fitxes (marques a mà i proves previstes).</p>
  <form id="nsForm"><div class="field"><label for="nsEmail">Correu</label><input id="nsEmail" type="email" autocomplete="email" required></div>
  <div class="field"><label for="nsPass">Contrasenya</label><input id="nsPass" type="password" autocomplete="current-password" required></div>
  <button style="width:100%">Connecta</button></form>`;
 $('#nsForm').onsubmit=async e=>{e.preventDefault();try{const sb=await nsGet();
  const{data,error}=await sb.auth.signInWithPassword({email:$('#nsEmail').value.trim(),password:$('#nsPass').value});if(error)throw error;
  const{data:p}=await sb.from('profiles').select('name,role').eq('id',data.user.id).maybeSingle();
  if(!p||p.role!=='entrenador'){await sb.auth.signOut();toast('Aquest compte no és d’entrenador.');return}
  nsSetState({on:true,name:p.name});nsPaint();nsSync(true);refreshResults(true)}catch(err){toast(/Invalid login/i.test(err.message||'')?'Correu o contrasenya incorrectes.':'No s’ha pogut connectar.')}}}
function nsMount(){nsPaint()}
if(nsState().on)setTimeout(()=>nsSync(false),3000);
if(typeof route==='function'&&['inici','competicions'].includes(route().tab))render();
