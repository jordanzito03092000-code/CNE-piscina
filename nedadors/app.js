// App dels nedadors del C.N. Escaldes.
// Comptes i dades a Supabase (vegeu supabase.sql i perfil.sql). Cada nedador només rep les seves dades (my_profile).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>{if(t==null)return'—';t=+t;const m=Math.floor(t/60),s=t-m*60;const ss=s.toFixed(2).replace('.',',');return m?m+':'+(s<10?'0':'')+ss:ss};
const parseT=v=>{v=String(v).replace(/\D/g,'');if(v.length<3)return null;const c=+v.slice(-2),s=+v.slice(-4,-2),m=+(v.slice(0,-4)||0);if(s>59)return null;return m*60+s+c/100};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const dLabel=d=>new Date(d+'T12:00').toLocaleDateString('ca',{day:'numeric',month:'short',year:'2-digit'});
const dShort=d=>new Date(d+'T12:00').toLocaleDateString('ca',{day:'numeric',month:'short'});
const evName=(d,st)=>`${d} ${({Lliure:'lliures',Esquena:'esquena','Braça':'braça',Papallona:'papallona',Estils:'estils'})[st]||st}`;
const SEASON_START=(()=>{const d=new Date();const y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return y+'-09-01'})();
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}

let R,COMP,SWIM;
function posaResultats(d){R={comps:[],swimmers:[],marks:[],...(d||{})};COMP=Object.fromEntries(R.comps.map(c=>[c.id,c]));SWIM=Object.fromEntries(R.swimmers.map(s=>[s.id,s]))}
posaResultats();
const CATS=[['Prebenjamí',8,9],['Benjamí',10,11],['Aleví',12,13],['Infantil',14,15],['Júnior',16,18]];
function category(year){if(!year)return'';const end=+SEASON_START.slice(0,4)+1,age=end-year;const c=CATS.find(([,a,b])=>age>=a&&age<=b);return c?c[0]:age>18?'Absolut':''}
// Marques de la FAN + marques afegides a mà a l'app d'entrenadors (FCN, piscina de 50 m...). Les de 50 m són proves a part.
function marksOf(sid,sync){const fan=R.marks.filter(m=>m.s===sid&&m.t!=null&&!m.status).map(m=>{const c=COMP[m.c]||{};return{d:c.date||'',comp:c.title||'',city:c.city||'',ev:evName(m.d,m.st),dist:m.d,st:m.st,t:m.t,rank:m.rank,pts:m.pts}});
 const man=(sync?.manual||[]).filter(m=>m.t&&m.date&&m.d&&m.st).map(m=>({d:m.date,comp:m.comp||'Competició',city:m.pool==='50 m'?'Piscina de 50 m':'',ev:evName(m.d,m.st)+(m.pool==='50 m'?' (P50)':''),dist:m.d,st:m.st,p50:m.pool==='50 m',t:+m.t,rank:null,pts:null,manual:true}))
  .filter(m=>!fan.some(f=>f.d===m.d&&f.ev===m.ev&&Math.abs(f.t-m.t)<.005));
 return fan.concat(man).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}

// ── Supabase ──
const CFG=window.CNE_SB||{};
const sb=CFG.url&&CFG.key&&window.supabase?window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true}}):null;
// Nivells de l'app: configuren quanta informació es veu, no classifiquen el nedador (criteri contrastat amb Nereu, 29/12/2026).
// 1 Descobreix, 2 Hàbits, 3 Progrés, 4 Rendiment, 5 Avançat. Per defecte, segons la categoria.
const NIVELLS={'Prebenjamí':1,'Benjamí':1,'Aleví':2,'Infantil':3,'Júnior':4,'Absolut':5};
const S={me:null,view:null,marks:[],ev:null,range:'all',fb:[],goals:{},coach:{}};

function show(id){$('authView').hidden=id!=='auth';$('appView').hidden=id!=='app'}
function errMsg(e){const m=(e&&(e.message||e.error_description))||String(e);
 if(/Invalid login/i.test(m))return'Correu o contrasenya incorrectes.';
 if(/already registered|already exists/i.test(m))return'Aquest correu ja té un compte. Entra amb ell o fes servir un altre correu.';
 if(/Database error saving new user|CODI_NO_VALID/i.test(m))return'El codi no és vàlid o ja s\'ha fet servir.';
 if(/Password should|at least/i.test(m))return'La contrasenya ha de tenir com a mínim 8 caràcters.';
 if(/Email not confirmed/i.test(m))return'Cal confirmar el correu (l\'entrenador ha de desactivar «Confirm email» a Supabase).';
 if(/Failed to fetch|NetworkError/i.test(m))return'No hi ha connexió. Torna-ho a provar.';
 if(/^(AJORNADA|CANCELLADA)$/.test(m))return m==='AJORNADA'?'La competició està ajornada: ara no s’hi poden triar proves.':'La competició s’ha cancel·lat.';
 if(/^(PAS|ESTAT|TRANSICIO|CONFLICTE|NO_TROBAT|ARXIVAT)$/.test(m))return'Això ha canviat des que ho has obert, o ja no hi tens accés. Torna a obrir la pantalla.';
 if(/^REF_USADA$/.test(m))return'No s’ha desat. Torna-ho a provar.';
 if(/^(COMPETICIO|PROVA)$/.test(m))return'Aquesta competició encara no està a punt per triar proves. Torna-ho a provar demà.';
 if(/^TANCADA$/.test(m))return'El termini ja ha passat. Parla-ho amb l’entrenador.';
 return m}

// Tocs seguits, l'un darrere l'altre. Si un falla, o el servidor diu que allò ja ha canviat, els tocs del mateix lloc que esperaven no s'envien:
// es van fer sobre una pantalla que ja no val. Si mentrestant ha entrat un altre compte, tampoc.
const CUA={p:Promise.resolve(),pend:{},tall:{},n:0};
function enCua(clau,crida,fi){const n=++CUA.n,me=S.me;CUA.pend[clau]=(CUA.pend[clau]||0)+1;
 return CUA.p=CUA.p.then(async()=>{if(n<=(CUA.tall[clau]||0)||S.me!==me)return;let r;try{r=await crida()}catch(e){r={error:e}}if(S.me!==me)return;
  if(r.error||/^(conflicte|programa)$/.test(r.data?.result||'')){CUA.tall[clau]=CUA.n;CUA.pend[clau]=0}else CUA.pend[clau]--;fi(r.error,r.data)}).catch(e=>console.warn(e))}
const nouRef=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
// El que ha tocat i encara no ha confirmat el servidor: {competició:{prova:valor o null}}. No es desa a la còpia.
const PFT={};
// Preferències que s'han de tornar a mirar: la prova ja no hi és, o el programa (pc, el que diu el servidor) ha canviat des que es va marcar. No es reinterpreta res.
const pfCanvis=(pf,f,pc)=>!pc?[]:Object.keys(f).filter(k=>f[k]).map(k=>[k,!pc.proves.includes(k)?'fora':(pf?.revs?.[k]?.v??1)<pc.versio?'canviada':'']).filter(x=>x[1]);
const pfDe=(P,ev)=>Object.fromEntries(Object.entries({...P.prefs?.[ev],...(P===S.prof?PFT[ev]:null)}).filter(([,v])=>v));

// ── Accés ──
$('toSignup').onclick=()=>{$('loginForm').hidden=true;$('signupForm').hidden=false};
$('toLogin').onclick=()=>{$('loginForm').hidden=false;$('signupForm').hidden=true};
$('loginForm').onsubmit=async e=>{e.preventDefault();$('lErr').hidden=true;if(!sb)return;
 const{error}=await sb.auth.signInWithPassword({email:$('lEmail').value.trim(),password:$('lPass').value});
 if(error){$('lErr').textContent=errMsg(error);$('lErr').hidden=false;return}
 $('lPass').value='';start()};
let invite=null;
$('sCheck').onclick=async()=>{$('sErr').hidden=true;if(!sb)return;const code=$('sCode').value.trim().toUpperCase();
 const{data,error}=await sb.rpc('check_invite',{p_code:code});
 if(error||!data||!data.length){invite=null;$('sRest').hidden=true;$('sErr').textContent=error?errMsg(error):'El codi no és vàlid o ja s\'ha fet servir.';$('sErr').hidden=false;return}
 invite={code,...data[0]};$('sWho').innerHTML=`Compte de <strong>${esc(invite.name)}</strong>${invite.role==='entrenador'?' (entrenador)':''}.`;$('sRest').hidden=false;$('sEmail').focus()};
$('signupForm').onsubmit=async e=>{e.preventDefault();$('sErr').hidden=true;if(!invite){$('sCheck').click();return}
 const fail=m=>{$('sErr').textContent=m;$('sErr').hidden=false};
 if(!$('sConsent').checked)return fail('Cal acceptar el consentiment.');
 if(!$('sTutor').value.trim())return fail('Escriu el nom de qui dona el consentiment.');
 if($('sPass').value.length<8)return fail('La contrasenya ha de tenir com a mínim 8 caràcters.');
 const{data,error}=await sb.auth.signUp({email:$('sEmail').value.trim(),password:$('sPass').value,options:{data:{code:invite.code,consent_by:$('sTutor').value.trim()}}});
 if(error)return fail(errMsg(error));
 if(!data.session)return fail('Compte creat, però cal confirmar el correu abans d\'entrar.');
 $('sPass').value='';toast('Compte creat. Benvingut!');start()};
// En sortir (o si la sessió es tanca des del servidor) es torna a carregar l'app: així no queda a la pantalla ni a la memòria res del compte anterior.
let sortint=false;
function neteja(){copia(null);for(const k in PFT)delete PFT[k];try{for(const k of [COF,'cne-ned-min'])localStorage.removeItem(k)}catch(e){}}
$('logout').onclick=async()=>{sortint=true;neteja();try{await sb.auth.signOut({scope:'local'})}catch(e){}location.reload()};
// Còpia de la fitxa en aquest mòbil per consultar-la sense connexió. S'esborra en sortir. No hi va res de «Com estàs».
const COPIA='cne-ned-fitxa',COPIA_DIES=30;
// La còpia només s'obre si és del compte que té la sessió en aquest mòbil i no és massa vella.
function compteLocal(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k))return JSON.parse(localStorage.getItem(k))?.user?.id||null}}catch(e){}return null}
function copiaBona(){const c=copia();if(!c)return null;if(c.me?.id!==compteLocal()||Date.now()-(c.at||Date.now())>COPIA_DIES*864e5){copia(null);return null}return c}
function copia(o){try{if(o===undefined)return JSON.parse(localStorage.getItem(COPIA));o?localStorage.setItem(COPIA,JSON.stringify(o)):localStorage.removeItem(COPIA)}catch(e){return null}}
const senseXarxa=e=>!!e&&(!navigator.onLine||/Failed to fetch|NetworkError|Load failed|fetch/i.test(e.message||'')||e.name==='AuthRetryableFetchError');

// Una lectura que es perd pel camí es torna a demanar abans de rendir-se, només si no hi ha cap còpia per ensenyar mentrestant. Mai per escriure.
async function insisteix(llegeix,copia){let r;for(const t of copia?[0]:[0,600,1500,3000]){if(t)await new Promise(f=>setTimeout(f,t));r=await llegeix();if(!senseXarxa(r.error)||!navigator.onLine)break}return r}

// ── Navegació ──
// Les adreces antigues (novetats, avisos) porten on és ara cada cosa. «progres:tec» obre un apartat de Progrés.
const ALIES={perfil:'progres',marques:'progres',resultats:'progres'};
function go(v){let[w,sub]=String(v).split(':');w=ALIES[w]||w;if(w==='progres'&&sub)S.pg=sub;v=w;S.view=v;document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 scrollTo(0,0);if(S.me?.role==='nedador'){document.querySelector('header').classList.toggle('min',v!=='inici');if(v==='progres')pgMostra();if(v==='competicions')actualitzaConvocatories()}if(v==='feedback')drawFb($('fbChart'),S.fb,$('fbTip'));
 if(v==='cNotes')markNotesSeen()}
document.querySelectorAll('nav').forEach(n=>n.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)}));
let back='inici';
document.addEventListener('click',e=>{if(e.target.closest('[data-priv]')){if($('authView').hidden){back=S.view;go('priv')}else{show('app');go('priv');$('privBack').dataset.auth=1}}
 const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);
 const ev=e.target.closest('[data-ev]');if(ev){S.ev=ev.dataset.ev;hideTip();renderMarques();if(ev.classList.contains('li'))scrollTo({top:0,behavior:'smooth'})}});
$('privBack').onclick=()=>{if($('privBack').dataset.auth){delete $('privBack').dataset.auth;show('auth')}else go(back)};

// ── Inici de sessió ──
async function start(){
 if(!sb){show('auth');$('notConfigured').hidden=false;$('loginForm').hidden=true;return}
 const cp=copiaBona();if(!navigator.onLine&&cp)return obreCopia(cp);
 const{data:{session},error:se}=await sb.auth.getSession();
 if(!session){if(senseXarxa(se)&&cp)return obreCopia(cp);show('auth');return}
 const{data:p,error}=await insisteix(()=>sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle(),cp?.me?.id===session.user.id);
 if(error&&senseXarxa(error)){if(cp&&cp.me.id===session.user.id)return obreCopia(cp);show('auth');S.torna=true;toast('No hi ha connexió. Entraràs sol quan en tinguis.');return}
 if(error||!p){toast(error?errMsg(error):'Aquest compte no té perfil.');neteja();sortint=true;await sb.auth.signOut({scope:'local'});sortint=false;show('auth');return}
 S.me=p;show('app');
 if(p.role==='entrenador'){$('introAgain').hidden=true;$('navSw').hidden=true;$('navCo').hidden=false;$('cat').textContent='Entrenador';$('hi').textContent='Hola, '+p.name+'!';await loadCoach();go('cAvui');avisa()}
 else{$('navSw').hidden=false;$('navCo').hidden=true;await loadSwimmer();go('inici');let vista=false;try{vista=!!localStorage.getItem('cne-ned-intro-'+p.id)}catch(e){}maybeIntro();avisa(!vista)}
}

function obreCopia(c){S.me=c.me;S.sense=true;show('app');$('navSw').hidden=false;$('navCo').hidden=true;S.conv=c.conv||[];S.cinfo=c.cinfo||{};S.convError=!Array.isArray(c.conv);posaNedador(c.sync,c.prof);S.goals=c.goals||{};S.fb=[];Aprendre.nedador({petits:S.petits,nivell:S.nivell});Exercicis.nedador({petits:S.petits});renderSwimmer();go('inici');toast('Sense connexió: veus l\'última còpia de la teva fitxa.')}
addEventListener('online',()=>{if(S.sense||S.torna&&!S.me){S.sense=S.torna=false;start()}});

// ══ NEDADOR ══
// Si la taula encara no existeix al servidor, és com no tenir-ne cap: no és cap error de connexió.
const cvFalta=e=>/^(PGRST205|42P01)$/.test(e?.code||'');
// Horaris, lloc i documents de les competicions on està convocat (comp_info). Si no arriben, null: val la còpia. Si la taula encara no hi és, no n'hi ha cap.
async function cvInfo(p){if(!p.swimmer_id)return{};const{data,error}=await sb.from('comp_info').select('*');return error?cvFalta(error)?{}:null:Object.fromEntries((data||[]).map(x=>[x.ev,x.info||{}]))}
async function loadSwimmer(){const p=S.me;
 const[sy,pr,cv,ci,pm,cl]=await Promise.all([p.swimmer_id?sb.from('coach_sync').select('name,year,manual,plan').eq('swimmer_key',p.swimmer_id).maybeSingle():{data:null},insisteix(()=>sb.rpc('my_profile'),copia()?.me?.id===p.id),p.swimmer_id?sb.from('comp_convocatories').select('*').eq('swimmer_key',p.swimmer_id):{data:[]},cvInfo(p),p.swimmer_id?sb.rpc('prefs_meves'):{data:null},p.swimmer_id?sb.rpc('calendari_veu'):{data:null}]);
 if(pr.data&&pm.data){pr.data.pf=pm.data;pr.data.prefs=Object.fromEntries(Object.entries(pm.data).map(([ev,x])=>[ev,x.prefs]))}
 if(pr.data&&cl.data)pr.data.cal=cl.data;
 if(pr.error)toast('Ara no es poden carregar les teves marques. Torna-ho a provar d\'aquí a una estona.');
 const cp=copia();// Si una crida no arriba, val l'última còpia d'aquest mateix compte: sense any de naixement no se sap quins exercicis són per a la seva edat.
 const meva=cp?.me?.id===p.id?cp:null,sync=sy.error?meva?.sync:sy.data,prof=pr.error?meva?.prof:pr.data;S.profErr=!!pr.error;S.convError=!!cv.error&&!cvFalta(cv.error);S.conv=S.convError?(cp?.me?.id===p.id?cp.conv||[]:[]):cv.data||[];S.cinfo=ci||(cp?.me?.id===p.id?cp.cinfo:null)||{};
 posaNedador(sync,prof);
 // L'exercici assignat necessita preparacio.sql, que encara no és a producció: sense CNE_PREP no es demana.
 const prep=window.CNE_PREP?await sb.rpc('my_prep'):null;
 Aprendre.nedador({petits:S.petits,nivell:S.nivell,pla:prep?.data});Exercicis.nedador({petits:S.petits});
 const[f,g]=await Promise.all([sb.from('feedback').select('*').eq('user_id',p.id).gte('day',daysAgo(60)).order('day'),sb.from('goals').select('*').eq('user_id',p.id)]);
 S.fb=f.data||[];S.goals=Object.fromEntries((g.data||[]).map(x=>[x.event,+x.time]));
 desaCopia(!pr.error&&!sy.error&&!g.error);renderSwimmer()}
let cvBusy=false;
async function actualitzaConvocatories(){
 const p=S.me;if(cvBusy||p?.role!=='nedador'||!p.swimmer_id||!S.prof||!navigator.onLine)return;
 cvBusy=true;try{const[r,ci,cl]=await Promise.all([sb.from('comp_convocatories').select('*').eq('swimmer_key',p.swimmer_id),cvInfo(p),sb.rpc('calendari_veu')]);if(S.me!==p)return;if(ci)S.cinfo=ci;if(cl.data)S.prof.cal=cl.data;
 S.convError=!!r.error&&!cvFalta(r.error);if(!S.convError){S.conv=r.data||[];desaCopia(!S.profErr);renderNou()}
 renderNext();if(FX&&!FX.coach)fxPinta();renderInici();
 }catch(e){if(S.me===p){S.convError=true;renderNext()}}finally{cvBusy=false}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)actualitzaConvocatories()});
function desaCopia(ok=true){if(ok&&!S.convError&&S.me?.role==='nedador')copia({at:Date.now(),me:S.me,sync:S.sync,prof:S.prof,goals:S.goals,conv:S.conv,cinfo:S.cinfo})}
function posaNedador(sync,prof){const p=S.me;S.sync=sync||null;S.prof=prof||{};S.prof.objectius=(S.prof.objectius||[]).map(dvObj);posaResultats(S.prof.resultats);
 const year=SWIM[p.swimmer_id]?.year||sync?.year||null;
 S.marks=p.swimmer_id?marksOf(p.swimmer_id,sync):[];S.ev=evs()[0]||null;
 S.kids=['Prebenjamí','Benjamí'].includes(category(year));S.petits=S.kids||!year;S.nivell=S.prof.vista?.nivell||NIVELLS[category(year)]||3;S.minimes=S.prof.vista?.minimes??S.nivell>=3;buildScales();seg(true);
 if(S.kids){$('wGoodL').textContent='Què has après aquesta setmana?';$('wBetterL').textContent='Què t\'ha costat més?';$('wHelpL').textContent='Què t\'agradaria aprendre?'}
 $('cat').textContent=[category(year),year].filter(Boolean).join(' · ');
 $('hi').textContent='Hola, '+p.name.split(' ')[0]+'!';
 $('hiSub').textContent='';}
function renderSwimmer(){if($('fDay').getAttribute('aria-pressed')==='true')seg(true);renderFitxa();renderNext();renderInici();renderMarques();renderResultats();drawFb($('fbChart'),S.fb,$('fbTip'));renderMyWords();renderMyBal();$('fbGrid').innerHTML=gridHTML(S.fb,S.kids,'gtMe')}
function topWords(fb,n){const c={};fb.forEach(f=>(f.words||[]).forEach(w=>c[w]=(c[w]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,n)}
function renderMyWords(){const el=$('fbWords');if(!el)return;const t=topWords(S.fb.filter(f=>f.day>=daysAgo(21)),5);
 el.innerHTML=t.length?`<h3 style="margin:14px 0 4px">Les paraules que més has fet servir</h3><div class="chips wrap">${t.map(([w,n])=>`<span class="chip wtag${WNEG.has(w)?' neg':''}">${esc(w)} · ${n}</span>`).join('')}</div><p class="sub">Si una paraula es repeteix molts dies, parla-ho amb l'entrenador.</p>`:''}
const isPB=m=>!S.marks.some(o=>o.ev===m.ev&&o.d<m.d&&o.t<=m.t);
const bestOf=ev=>S.marks.reduce((b,m)=>m.ev===ev&&(!b||m.t<b.t)?m:b,null);
function evs(){const seen=new Map();S.marks.forEach(m=>seen.set(m.ev,(seen.get(m.ev)||0)+1));return[...seen.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}

// Dues llistes: les competicions on l'ha convocat l'entrenador i, a part, el calendari general. Els entrenaments no s'ensenyen mai als nedadors.
const cvClau=id=>CONVOCATORIES.clau(id,FAN_SNAPSHOT,calMateixa);
const convocades=()=>CONVOCATORIES.calendari(S.conv,S.sync?.plan,S.prof?.series,iso(new Date()),cvClau);
// Calendari general: el del pla del seu grup (les importants, amb estrella), les proves previstes i, quan surten, sèrie i carril. Si el grup encara no té pla, el de la FAN.
function general(){const td=iso(new Date()),comps=new Map(),posa=(k,o)=>comps.set(k,{id:k,planned:[],rows:[],...comps.get(k),...o});
 for(const p of S.sync?.plan||[])if(!p.ses&&(p.end||p.date)>=td)posa(p.ev,{title:p.title,date:p.date,end:p.end||p.date,city:p.city||'',imp:p.imp,dub:p.dub,ini:p.ini,planned:(p.events||[]).map(e=>e.name)});
 for(const d of S.prof.series||[])if(d.date>=td)posa(d.ev,{title:comps.get(d.ev)?.title||d.title,date:d.date,end:comps.get(d.ev)?.end||d.date,city:comps.get(d.ev)?.city||d.city||'',rows:d.rows.map(r=>({name:r.name||'Prova '+r.n,heat:r.heat,lane:r.lane,entry:r.entry}))});
 if(!(S.sync?.plan||[]).some(p=>p.cal))for(const r of (typeof FAN_SNAPSHOT!=='undefined'&&FAN_SNAPSHOT.calendar?.rows)||[]){if(r.org!=='FAN'||r.e<td||[...comps.values()].some(c=>c.date===r.d)||r.program?.events?.length&&FX?.any&&!fxPot(FX,r).length)continue;posa(r.id,{title:r.t,date:r.d,end:r.e,city:r.place||'',dub:r.dubte})}
 return CONVOCATORIES.general([...comps.values()].sort((a,b)=>a.date<b.date?-1:1),S.conv,cvClau)}
const estatComp=c=>c.estat==='confirmada'?'Confirmada':c.estat==='descartada'?'Descartada':'Prevista';
const MESC=['gen','febr','març','abr','maig','juny','jul','ag','set','oct','nov','des'];
function renderNext(){renderSetmana();const td=iso(new Date()),C=convocades(),L=general(),el=$('nextComp');$('calCard').hidden=false;
 const av=S.convError||S.sense?'<p class="sub">Ara no es poden actualitzar les convocatòries. Veus l’última còpia, si n’hi ha.</p>':'';
 const baixes=(S.conv||[]).filter(c=>c.estat==='descartada'&&c.end_date>=td);
 const cancel=baixes.length?`<details class="cal-m"><summary>${baixes.length===1?'Una convocatòria descartada':baixes.length+' convocatòries descartades'}</summary>${baixes.map(c=>`<p class="sub">${esc(c.title)} · ${dLlarg(c.date)}</p>`).join('')}</details>`:'';
 const dies=d=>Math.round((new Date(d+'T12:00')-new Date(td+'T12:00'))/864e5),falten=d=>{const n=dies(d);return n<=0?'Ara':n===1?'Demà':n<14?`D’aquí a ${n} dies`:`D’aquí a ${Math.round(n/7)} setmanes`};
 const fila=(c,n)=>{const f=c.end>c.date&&!c.ini,m1=+c.date.slice(5,7)-1,m2=+c.end.slice(5,7)-1;return`<div class="cal-c${c.imp?' imp':''}"><div class="cal-d"><b>${+c.date.slice(8)}${f&&m1===m2?'-'+ +c.end.slice(8):''}</b>${MESC[m1]}</div><div class="cal-t"><h3>${esc(c.title)}</h3><p class="sub">${[c.city&&esc(c.city),f&&m1!==m2?'fins al '+(+c.end.slice(8))+' '+MESC[m2]:'',c.dub?'data per confirmar':'',n===0||c.imp?falten(c.date):''].filter(Boolean).join(' · ')}</p>${c.imp?'<span class="pill gold">★ Important</span>':''}${c.estat?`<span class="pill${c.estat==='confirmada'?' ok':''}">${estatComp(c)}</span>`:''}${c.estat?'':`${c.hora?`<p class="sub"><b>Trobada:</b> ${esc(c.hora)}</p>`:''}${c.notes?`<p class="sub">${esc(c.notes)}</p>`:''}${c.rows.length?c.rows.map(r=>`<div class="res"><span>${esc(r.name)}</span><span class="pill">Sèrie ${esc(r.heat)} · Carril ${esc(r.lane)}</span><span class="t">${esc(r.entry||'')}</span></div>`).join(''):c.planned.length?`<p class="sub">Proves previstes: ${esc(c.planned.join(', '))}</p>`:''}`}</div></div>`};
 // Les primeres quatre i totes les importants a la vista; la resta de la temporada, amb un toc.
 const oberts=Object.fromEntries([...el.querySelectorAll('[data-cp]')].map(d=>[d.dataset.cp,d.open])),obert=el.querySelector('[data-mes]')?.open,a=L.filter((c,n)=>n<4||c.imp),b=L.filter((c,n)=>!(n<4||c.imp));
 el.innerHTML=av+(C.length?C.map((c,n)=>`<article class="cp">${fila(c,0)}<details data-cp="${esc(c.id)}"${oberts[c.id]??n===0?' open':''}><summary>Tota la informació</summary>${cpFitxa(c)}</details></article>`).join('')+'<p class="sub" style="margin-top:10px">Prevista: encara pot canviar. Confirmada: hi vas, però la inscripció a la federació va a part.</p>':'<p class="sub">Encara no tens cap convocatòria.</p>')+cancel
  +(L.length?`<h2 style="margin-top:22px">Calendari de competicions</h2><p class="sub">Que surti aquí no vol dir que hi estiguis convocat ni inscrit.</p>`+a.map(c=>fila(c,C.length?9:L.indexOf(c))).join('')+(b.length?`<details class="cal-m" data-mes${obert?' open':''}><summary>${b.length===1?'Una competició més':b.length+' competicions més'}</summary>${b.map(c=>fila(c,9)).join('')}</details>`:''):'')}
// ——— Una competició, explicada per a qui no n'ha vist mai cap ———
const DIA_=['diumenge','dilluns','dimarts','dimecres','dijous','divendres','dissabte'],diaSet=d=>DIA_[new Date(d+'T12:00').getDay()];
const CPE={ok:['Confirmat','ok'],ori:['Orientatiu','ori'],pend:['Pendent de confirmar','pend']},cpTag=e=>`<span class="cp-e ${CPE[e][1]}">${CPE[e][0]}</span>`,PEND='<span class="cp-e pend">Pendent de confirmar</span>';
function cpDades(c){const k=cvClau(c.id),row=(S.conv||[]).find(r=>r.ev===c.id)||{},info=S.cinfo?.[c.id]||{},fan=FAN.find(e=>cvClau(e.id)===k)||null,lloc=info.lloc||c.city||'',prog=(fan||FAN_SNAPSHOT.calendar?.rows?.find(r=>r.id===k))?.program?.events||[];
 return{row,info,fan,lloc:CONVOCATORIES.perDir(lloc)?'':lloc,mapa:CONVOCATORIES.mapa(info,lloc),dies:CONVOCATORIES.dies(c.date,c.end),
  // Si el programa ja hi és i no porta cap relleu, no hi ha res pendent.
  rel:prog.length&&!prog.some(v=>v.relay)&&!(row.relleus||[]).length?'no':CONVOCATORIES.estatRelleu(row)}}
const cpLloc=D=>`<p class="cp-l">${D.lloc?esc(D.lloc):PEND}</p>${D.mapa?`<a class="btn cp-map" href="${esc(D.mapa)}" target="_blank" rel="noopener">Com arribar-hi</a>`:''}`;
const cpLlargs=n=>{const m=/^(\d+)\s*m/.exec(n||''),l=m?m[1]/25:0;return l>=1&&l%1===0?`${l===1?'1 llarg':l+' llargs'} en piscina de 25 m`:''};
const cpProves=c=>c.rows.length?c.rows.map(r=>({t:r.name,s:`Inscrit · Sèrie ${r.heat??'—'} · Carril ${r.lane??'—'}`})):c.proves.map(p=>({t:p.name,s:[p.n?'Prova '+p.n+' del programa':'',cpLlargs(p.name)].filter(Boolean).join(' · ')}));
// L'entrenament habitual d'aquells dies que no li toca perquè competeix. Mai què s'hi fa.
const cpEntrenos=(from,to)=>{const k=S.me?.swimmer_id;return!k||!S.prof?.grups?.length?[]:fxSessions({k,prof:S.prof},from,to).filter(s=>s.g.sched.length&&ASSIST.due(s.g,s.d).length&&s.r?.done!==false).map(s=>({...s,comp:CONVOCATORIES.competeix(S.conv,S.cinfo,k,s)}))};
function cpFitxa(c){const D=cpDades(c),i=D.info,P=cpProves(c),sec=(t,h,x='')=>`<section class="cp-s"${x}><h4>${t}</h4>${h}</section>`,rl=D.row.relleus||[],
  E=cpEntrenos(c.date,c.end),no=E.filter(s=>s.comp?.ev===c.id),si=E.filter(s=>!s.comp),
  docs=[...(i.docs||[]).map(d=>({t:d.t,u:CONVOCATORIES.url(d.u)})),...(D.fan?.links||[]).filter(l=>l.kind!=='resultats').map(l=>({t:{horaris:'Programa i horaris',normativa:'Normativa',series:'Sèries i carrils',sortida:'Llista de sortida',convocatoria:'Convocatòria oficial'}[l.kind]||l.label,u:CONVOCATORIES.url(l.url)}))].filter(d=>d.u);
 return`${(i.avisos||[]).length?sec('Avisos',i.avisos.map(a=>`<div class="note"><b>${dLlarg(a.d)}:</b> ${esc(a.t)}</div>`).join('')):''}
 ${sec('On és',cpLloc(D))}
 ${sec('A quina hora',`${c.hora?`<div class="note"><b>Per a ${esc((S.me?.name||'').split(' ')[0])}:</b> ${esc(c.hora)}</div>`:''}${D.dies.map(d=>`${D.dies.length>1?`<h5>${diaSet(d)} ${+d.slice(8)}</h5>`:''}<ol class="cp-h">${CONVOCATORIES.hores(i,d,D.fan).map(h=>`<li class="${h.estat}"><b>${h.h||'—'}</b><span><strong>${h.t}</strong><small>${h.que}</small>${cpTag(h.estat)}</span></li>`).join('')}</ol>`).join('')}${D.dies.some(d=>CONVOCATORIES.hores(i,d,D.fan).some(h=>h.estat==='ori'))?'<p class="sub">Orientatiu vol dir que l’hora encara pot canviar.</p>':''}`)}
 ${sec('Què neda',P.length?`<ul class="cp-p">${P.map(p=>`<li><strong>${esc(p.t)}</strong><small>${esc(p.s)}</small></li>`).join('')}</ul>${c.rows.length?'<p class="sub">A la piscina, busca el número de la sèrie i el carril: així sabràs quan neda i on mirar.</p>':'<p class="sub">Proves que ha assignat l’entrenador. La sèrie i el carril surten quan la federació els publica.</p>'}`:PEND)}
 ${sec('Relleus',`<span class="cp-e ${{confirmat:'ok',pendent:'pend',no:''}[D.rel]}">${CONVOCATORIES.RELLEU[D.rel]}</span>${rl.length?`<ul class="cp-p">${rl.map(x=>`<li><strong>${esc(x.name)}</strong><small>Equip ${esc(x.e)} · Neda en posició ${+x.p+1}${rl.length>1?' · '+(x.ok?'Confirmat':'Pendent de confirmar'):''}</small></li>`).join('')}</ul>`:''}<p class="sub cp-n">${CONVOCATORIES.NOTA_RELLEUS}</p>`)}
 ${sec('Què cal portar',(i.material||[]).length?`<ul class="cp-m">${i.material.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:PEND)}
 ${i.obs||c.notes?sec('L’entrenador diu',[c.notes,i.obs].filter(Boolean).map(t=>`<p class="cp-o">${esc(t)}</p>`).join('')):''}
 ${sec('Programa oficial i documents',docs.length?`<div class="cp-dc">${docs.map(d=>`<a class="btn" href="${esc(d.u)}" target="_blank" rel="noopener">${esc(d.t)}</a>`).join('')}</div>`:PEND)}
 ${no.length||si.length?sec('L’entrenament d’aquests dies',`<p class="sub">${no.length?`No cal venir a l’entrenament ${no.map(s=>`de ${diaSet(s.d)} ${+s.d.slice(8)}, ${s.t}`).join(' ni al ')}: competeix, i no compta com a falta.`:''}${si.length?` ${no.length?'Sí que hi ha':'Es manté l’'}entrenament ${si.map(s=>`de ${diaSet(s.d)} ${+s.d.slice(8)}, ${s.t}`).join(' i ')}.`:''}</p>`):''}`}
// El que li toca cada dia: entrenament habitual o competició. Res més: ni què s'hi fa ni quin tipus de sessió és.
function renderSetmana(){const el=$('setCard'),td=iso(new Date()),fi=ASSIST.addDays(td,13),by=new Map(),posa=(d,x)=>by.set(d,[...(by.get(d)||[]),x]);
 for(const c of convocades()){const D=cpDades(c);for(const d of D.dies)if(d>=td&&d<=fi){const h=CONVOCATORIES.hores(D.info,d,D.fan).find(h=>h.k==='conv'&&h.h);posa(d,{c:1,t:c.title,h:h?.h||'',e:c.estat})}}
 for(const s of cpEntrenos(td,fi))if(!s.comp)posa(s.d,{t:'Entrenament habitual',h:s.t});
 const L=[...by].sort((a,b)=>a[0]<b[0]?-1:1),f=([d,x])=>`<div class="st-d${x.some(q=>q.c)?' c':''}"><div><b>${+d.slice(8)}</b>${d===td?'avui':['dg','dl','dt','dc','dj','dv','ds'][new Date(d+'T12:00').getDay()]}</div><div>${x.map(q=>`<p><strong>${q.c?'Competició: ':''}${esc(q.t)}</strong>${q.h?` <span>${esc(q.h)}</span>`:''}${q.c&&q.e==='prevista'?' <span class="cp-e pend">Prevista</span>':''}</p>`).join('')}</div></div>`,p=ASSIST.addDays(td,6),a=L.filter(x=>x[0]<=p),b=L.filter(x=>x[0]>p);
 el.hidden=!L.length;if(L.length)el.innerHTML=`<h2>${S.kids?'Què et toca':'El que et toca'}</h2><p class="sub">L’horari habitual del teu grup i les teves competicions. Si competeixes, aquell entrenament no surt.</p>${a.map(f).join('')||'<p class="sub" style="margin-top:8px">Res els pròxims set dies.</p>'}${b.length?`<details class="cal-m"><summary>La setmana següent</summary>${b.map(f).join('')}</details>`:''}`}
// La pròxima competició amb convocatòria, a dalt de tot d'Avui.
function cpAvui(c,n){const D=cpDades(c),H=CONVOCATORIES.hores(D.info,c.date,D.fan),h0=H[0],P=cpProves(c),av=(D.info.avisos||[])[0];
 return`<div class="cp-top"><p class="eye"><span>Pròxima competició</span><span>${n<=0?'Ara':n===1?'Demà':`D’aquí a ${n} dies`}</span></p><h2>${esc(c.title)}</h2><p>${diaSet(c.date)} ${dLlarg(c.date)}${c.end>c.date?` fins ${diaSet(c.end)} ${dLlarg(c.end)}`:''}</p><span class="pill ${c.estat==='confirmada'?'gold':''}">${c.estat==='confirmada'?'Convocatòria confirmada':'Convocatòria prevista, encara pot canviar'}</span></div>
 ${av?`<div class="note"><b>Avís:</b> ${esc(av.t)}</div>`:''}
 <dl class="cp-r"><div><dt>Quan</dt><dd>${h0.h?`<b>${h0.h}</b> ${cpTag(h0.estat)}<small>Hora de ser a la piscina</small>`:PEND}${c.hora?`<small><strong>${esc(c.hora)}</strong></small>`:''}<small>${H.slice(1,3).map(h=>h.h?`${h.k==='ini'?'Comença':'Escalfament'} ${h.h}${h.estat==='ori'?' (orientatiu)':''}`:'').filter(Boolean).join(' · ')}</small></dd></div>
 <div><dt>On</dt><dd>${cpLloc(D)}</dd></div>
 <div><dt>Què neda</dt><dd>${P.length?P.map(p=>`<strong>${esc(p.t)}</strong>${c.rows.length?`<small>${esc(p.s)}</small>`:''}`).join(''):PEND}</dd></div>
 <div><dt>Relleus</dt><dd>${CONVOCATORIES.RELLEU[D.rel]}</dd></div></dl>`}
// Avui: el que ajuda ara, en aquest ordre (criteri contrastat amb Nereu). Una targeta sense res a dir no surt.
function renderInici(){renderNou();const td=iso(new Date()),P=S.prof||{},k=S.kids,dt=d=>d?` · ${dLlarg(d)}`:'';
 // Focus: el que l'entrenador ha validat que treballa ara (tècnica en procés o començant).
 const tec=P.tecnica,fo=(tec?.items||[]).filter(x=>x.l<3).slice(0,2);$('focusCard').hidden=!fo.length;
 if(fo.length)$('focusCard').innerHTML=`<p class="eye"><span>${k?'Ara practiques':'El que treballes ara'}</span><span class="de">De l’entrenador${dt(tec.day)}</span></p>${fo.map(x=>`<h3>${esc(x.a)}: ${esc(x.t)}</h3>${x.nx?`<p class="sub" style="margin:2px 0 8px">${k?'':'Següent pas: '}${esc(x.nx)}</p>`:''}`).join('')}<div class="row"><button class="btn" data-go="progres:tec">${k?'Què saps fer':'Tota la tècnica'}</button></div>`;
 // Objectius: els acordats amb l'entrenador primer; després, el que s'ha posat ell (és seu, no de l'entrenador).
 // Tots els actius hi són: els dos primers oberts i la resta amb el títol a la vista.
 const oa=(P.objectius||[]).filter(o=>o.status==='actiu'),sense=Object.keys(S.goals).filter(ev=>!bestOf(ev));
 let near=null;for(const ev of evs()){const g=S.goals[ev];if(!g)continue;const gap=bestOf(ev).t-g;if(gap>0&&(!near||gap/g<near.gap/near.g))near={ev,g,gap}}
 const futur=sense.length?`<p class="sub">Encara sense marca: ${sense.map(ev=>`<strong>${esc(ev)} en ${fmt(S.goals[ev])}</strong>`).join(', ')}.</p>`:'';
 const propi=(near?`<h3>${esc(near.ev)} en ${fmt(near.g)}</h3><p class="sub">Et falten ${fmt(near.gap)} s.</p>${progBar(near.ev)}`:'')+futur;
 $('goalHome').hidden=!oa.length&&!propi;
 if(oa.length)$('goalHome').innerHTML=`<p class="eye"><span>${oa.length>1?'Els teus objectius':'El teu objectiu'}</span><span class="de">Acordat amb l’entrenador</span></p>${oa.slice(0,2).map(o=>dvTarja(FX,o)).join('')}${oa.slice(2).map(o=>`<details class="dv-mes"><summary>${esc(o.title)}</summary>${dvTarja(FX,o)}</details>`).join('')}${propi?`<div class="dv-propi"><p class="eye"><span>I el que t’has posat tu</span></p>${propi}</div>`:''}`;
 else if(propi)$('goalHome').innerHTML=`<p class="eye"><span>El teu objectiu</span><span class="de">Te l’has posat tu</span></p>${propi}`;
 // Propera competició, amb l'objectiu de l'entrenador si n'hi ha i, si cal, la tria de proves.
 const c=convocades()[0]||general()[0];$('nextCard').hidden=!c;
 if(c){const n=Math.round((new Date(c.date+'T12:00')-new Date(td+'T12:00'))/864e5),ev=String(c.id).startsWith('fan-')?c.id:(FAN.find(e=>cvClau(e.id)===cvClau(c.id))||FAN.find(e=>e.start<=c.date&&(e.end||e.start)>=c.date&&e.program?.events?.length))?.id||null,ob=ev&&P.focus?.[ev],
   tria=FX&&!FX.coach?fxProximes(FX).find(({e})=>e.id===ev&&(!e.deadline?.close||e.deadline.close>=td)&&!Object.keys(pfDe(P,e.id)).length):null,m1=+c.date.slice(5,7)-1;
  // Amb convocatòria publicada, la primera; si no, al seu lloc de sempre.
  const conv=!!c.estat;$(conv?'nouCard':'goalHome').after($('nextCard'));$('nextCard').classList.toggle('cp-av',conv);
  $('nextCard').innerHTML=conv?`${cpAvui(c,n)}${ob?`<div class="note"><b>Objectiu de l’entrenador:</b> ${esc(ob)}</div>`:''}<div class="row" style="margin-top:12px"><button class="btn main" data-go="competicions" style="flex:1">Tota la informació</button>${tria?'<button class="btn goldb" data-go="competicions">Tria les proves</button>':''}</div>`:`<p class="eye"><span>Propera competició</span>${c.imp?'<span class="de">★ Important</span>':''}</p><div class="cal-c" style="border:0;padding:0"><div class="cal-d"><b>${+c.date.slice(8)}</b>${MESC[m1]}</div><div class="cal-t"><h3>${esc(c.title)}</h3>${c.estat?`<span class="pill${c.estat==='confirmada'?' ok':''}">${estatComp(c)}</span>`:''}<p class="sub">${[c.city&&esc(c.city),n<=0?'Ara':n===1?'Demà':`D’aquí a ${n} dies`].filter(Boolean).join(' · ')}</p></div></div>
  ${ob?`<div class="note" style="margin-top:8px"><b>Objectiu de l’entrenador:</b> ${esc(ob)}</div>`:''}<div class="row" style="margin-top:10px">${tria?'<button class="btn goldb" data-go="competicions">Tria les proves</button>':''}<button class="btn" data-go="competicions">Calendari</button></div>`}
 // Comentari de l'entrenador: l'últim que ha publicat.
 const nt=(P.notes||[])[0];$('noteCard').hidden=!nt;if(nt)$('noteCard').innerHTML=`<p class="eye"><span>${k?'L’entrenador et diu':'Comentari de l’entrenador'}</span><span class="de">${dLlarg(nt.d)}</span></p><p class="dv-q">${esc(nt.t)}</p>`;
 // Un sol progrés: l'última millora d'una marca anterior, o l'última tècnica assolida. Descriptiu, sense medalles.
 const mi=S.marks.filter(m=>m.d>=SEASON_START&&S.marks.some(o=>o.ev===m.ev&&o.d<m.d)&&S.marks.filter(o=>o.ev===m.ev&&o.d<m.d).every(o=>m.t<o.t)).sort((x,y)=>x.d<y.d?1:-1)[0],
  ass=(tec?.items||[]).find(x=>x.l===3);let pr='';
 if(mi){const ab=Math.min(...S.marks.filter(o=>o.ev===mi.ev&&o.d<mi.d).map(o=>o.t));pr=`<h3>${esc(mi.ev)}: ${fmt(mi.t)}</h3><p class="sub">${k?'Has nedat més ràpid que mai':`Millor marca, ${fmt(ab-mi.t)} s menys que l’anterior`} · ${esc(mi.comp)}, ${dLabel(mi.d)}</p>`}
 else if(ass)pr=`<h3>${k?'Ja saps fer':'Assolit'}: ${esc(ass.t)}</h3><p class="sub">${esc(ass.a)} · ho ha validat l’entrenador${dt(tec.day)}</p>`;
 $('progCard').hidden=!pr;if(pr)$('progCard').innerHTML=`<p class="eye"><span>Un progrés teu</span></p>${pr}`;
 // Com estàs: a l'abast, però voluntari.
 const done=S.fb.some(f=>f.day===td&&f.kind==='dia');
 $('todayCard').innerHTML=done?`<p style="margin:0"><b>✓ Avui ja ens has dit com estàs.</b> Gràcies!</p>`:`<h2>Com estàs?</h2><p class="sub">Si vols, explica’ns com t’ha anat. Només ho veuen els teus entrenadors.</p><div class="row" style="margin-top:10px"><button class="btn" data-go="feedback">Respon</button></div>`}

function progBar(ev){const g=S.goals[ev];if(!g)return'';const ms=S.marks.filter(m=>m.ev===ev);const first=ms[0].t,b=bestOf(ev).t;
 if(b<=g)return`<p class="ok">Objectiu aconseguit! Ja pots marcar-te'n un de nou.</p>`;
 const p=first>g?Math.max(0,Math.min(1,(first-b)/(first-g))):0;return`<div class="bar"><i style="width:${(p*100).toFixed(0)}%"></i></div><p class="sub">${Math.round(p*100)}% del camí des de la teva primera marca (${fmt(first)})</p>`}

function renderMarques(){const E=evs();$('noMarks').hidden=!!E.length;$('marksBox').hidden=!E.length;if(!E.length)return;
 if(!E.includes(S.ev))S.ev=E[0];
 $('evChips').innerHTML=E.map(e=>`<button class="chip" data-ev="${esc(e)}" aria-pressed="${e===S.ev}">${esc(e)}</button>`).join('');
 const ms=S.marks.filter(m=>m.ev===S.ev);const b=bestOf(S.ev);
 $('bestT').textContent=fmt(b.t);pgOfi();$('bestWhere').textContent=b.comp+' · '+dLabel(b.d);
 const gain=ms[0].t-b.t;$('gain').textContent=gain>0?'−'+fmt(gain)+' s des de la primera':'';$('gain').hidden=!(gain>0);
 const g=S.goals[S.ev];$('goalIn').value=g?fmt(g).replace(/\D/g,''):'';$('goalIn').placeholder='El temps que vols fer';
 $('goalProg').innerHTML=g?`<p style="margin:10px 0 0">Objectiu <strong>${fmt(g)}</strong> · ${b.t>g?`et falten <strong>${fmt(b.t-g)} s</strong>`:'aconseguit'}</p>`+progBar(S.ev):'';
 $('bestList').innerHTML=E.map(e=>{const bb=bestOf(e);return`<li><button class="li" data-ev="${esc(e)}"><span><strong>${esc(e)}</strong><br><span class="sub">${dLabel(bb.d)}${S.goals[e]?' · objectiu '+fmt(S.goals[e]):''}</span></span><span>${spark(e)}<span class="t">${fmt(bb.t)}</span></span></button></li>`}).join('');
 $('markTable').innerHTML=`<table><thead><tr><th>Data</th><th>Competició</th><th class="n">Temps</th></tr></thead><tbody>${ms.map(m=>`<tr><td>${dLabel(m.d)}</td><td>${esc(m.comp)}</td><td class="n">${fmt(m.t)}${isPB(m)?' ★':''}</td></tr>`).join('')}</tbody></table>`;
 if(S.view==='marques')drawChart(false)}

function spark(ev){const ms=S.marks.filter(m=>m.ev===ev);if(ms.length<2)return'';const lo=Math.min(...ms.map(m=>m.t)),hi=Math.max(...ms.map(m=>m.t));
 const pts=ms.map((m,i)=>(i/(ms.length-1)*80+2).toFixed(1)+','+(2+(m.t-lo)/((hi-lo)||1)*22).toFixed(1)).join(' ');return`<svg class="spark" viewBox="0 0 84 26" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round"/></svg>`}

// gràfic de la prova (més ràpid a dalt)
const CH={pts:[]};
function drawChart(animate){const svg=$('chart');if(!S.ev||!svg.clientWidth)return;const W=svg.clientWidth,H=260,P={l:52,r:14,t:28,b:30};
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 let ms=S.marks.filter(m=>m.ev===S.ev);if(S.range==='season')ms=ms.filter(m=>m.d>=SEASON_START);
 if(!ms.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Encara no hi ha marques aquesta temporada</text>`;CH.pts=[];return}
 const g=S.goals[S.ev];const ts=ms.map(m=>m.t).concat(g?[g]:[]);let lo=Math.min(...ts),hi=Math.max(...ts);const pad=(hi-lo)*.12||1;lo-=pad;hi+=pad;
 const x0=new Date(ms[0].d).getTime(),x1=new Date(ms.at(-1).d).getTime();
 const X=d=>ms.length===1||x1===x0?(P.l+W-P.r)/2:P.l+(new Date(d).getTime()-x0)/(x1-x0)*(W-P.l-P.r);
 const Y=t=>P.t+(t-lo)/(hi-lo)*(H-P.t-P.b);
 let o='';for(let i=0;i<=4;i++){const t=lo+(hi-lo)*i/4,y=Y(t);o+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${P.l-8}" y="${y+4}" text-anchor="end">${fmt(t)}</text>`}
 const months=[],seen=new Set();ms.forEach(m=>{const k=m.d.slice(0,7);if(!seen.has(k)){seen.add(k);months.push(m.d)}});
 const step=Math.ceil(months.length/Math.max(2,Math.floor((W-P.l)/70)));months.filter((_,i)=>i%step===0).forEach(d=>{o+=`<text x="${X(d)}" y="${H-8}" text-anchor="middle">${new Date(d+'T12:00').toLocaleDateString('ca',{month:'short',year:'2-digit'})}</text>`});
 o+=`<text x="6" y="12" style="font-size:11px">↑ més ràpid</text>`;
 if(g){const y=Y(g);o+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}" stroke="var(--gold)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-P.r}" y="${y-6}" text-anchor="end" style="fill:var(--gold-ink);font-weight:600">Objectiu ${fmt(g)}</text>`}
 let best=Infinity,sp='';ms.forEach(m=>{best=Math.min(best,m.t);sp+=(sp?'L':'M')+X(m.d)+','+Y(best)});
 o+=`<path id="bestLine" d="${sp}" fill="none" stroke="var(--s1)" stroke-opacity=".25" stroke-width="6" stroke-linejoin="round"/>`;
 o+=`<path id="mainLine" d="${ms.map((m,i)=>(i?'L':'M')+X(m.d)+','+Y(m.t)).join('')}" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round"/>`;
 CH.pts=ms.map(m=>({m,x:X(m.d),y:Y(m.t),pb:isPB(m)}));
 o+=CH.pts.map(p=>p.pb?`<g class="pt"><circle cx="${p.x}" cy="${p.y}" r="7" fill="var(--gold)" stroke="var(--card)" stroke-width="2"/></g>`:`<g class="pt"><circle cx="${p.x}" cy="${p.y}" r="4.5" fill="var(--card)" stroke="var(--s1)" stroke-width="2"/></g>`).join('');
 const lb=CH.pts.reduce((a,p)=>p.m.t<a.m.t?p:a);o+=`<text x="${Math.max(P.l+30,Math.min(lb.x,W-60))}" y="${lb.y-12}" text-anchor="middle" style="fill:var(--ink);font-weight:700">★ ${fmt(lb.m.t)}</text>`;
 o+=`<line id="cross" y1="${P.t}" y2="${H-P.b}" stroke="var(--muted)" stroke-dasharray="3 3" opacity="0"/>`;
 svg.innerHTML=o;if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)animateIn(svg,false)}
function animateIn(svg,slow){const lines=[svg.querySelector('#mainLine'),svg.querySelector('#bestLine')];if(!lines[0])return;const dur=slow?CH.pts.length*450:900;
 for(const e of lines){const l=e.getTotalLength();e.style.transition='none';e.style.strokeDasharray=l;e.style.strokeDashoffset=l;e.getBoundingClientRect();e.style.transition=`stroke-dashoffset ${dur}ms ${slow?'linear':'ease-out'}`;e.style.strokeDashoffset=0}
 const span=(CH.pts.at(-1).x-CH.pts[0].x)||1;
 svg.querySelectorAll('.pt').forEach((g,i)=>{g.style.opacity=0;g.style.transition='opacity .3s';setTimeout(()=>{g.style.opacity=1;if(slow){showTip(i);const p=CH.pts[i];if(p.pb&&i)toast(p.m.comp+': millor marca '+fmt(p.m.t))}},dur*(CH.pts[i].x-CH.pts[0].x)/span)})}
function showTip(i){const p=CH.pts[i],tip=$('tip'),svg=$('chart');if(!p)return;const sc=svg.clientWidth/svg.viewBox.baseVal.width;
 const prev=CH.pts.slice(0,i);const pb=prev.length?Math.min(...prev.map(q=>q.m.t)):null;
 tip.innerHTML=`<b>${fmt(p.m.t)}</b>${p.pb?' ★ MMP':''}<br>${esc(p.m.comp)}<br>${dLabel(p.m.d)}${pb!=null?` · ${p.m.t<pb?'−'+fmt(pb-p.m.t):'+'+fmt(p.m.t-pb)} vs millor`:''}`;
 tip.style.left=Math.max(90,Math.min(svg.clientWidth-90,p.x*sc))+'px';tip.style.top=(p.y*sc)+'px';tip.style.opacity=1;
 const c=svg.querySelector('#cross');if(c){c.setAttribute('x1',p.x);c.setAttribute('x2',p.x);c.setAttribute('opacity',1)}}
function hideTip(){$('tip').style.opacity=0;const c=$('chart').querySelector('#cross');if(c)c.setAttribute('opacity',0)}
function nearest(e){const svg=$('chart'),r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*svg.viewBox.baseVal.width;let bi=0,bd=1e9;CH.pts.forEach((p,i)=>{const d=Math.abs(p.x-x);if(d<bd){bd=d;bi=i}});return bi}
$('chart').addEventListener('pointermove',e=>{if(CH.pts.length)showTip(nearest(e))});
$('chart').addEventListener('pointerdown',e=>{if(CH.pts.length)showTip(nearest(e))});
$('chart').addEventListener('pointerleave',hideTip);
$('play').onclick=()=>{hideTip();drawChart(false);animateIn($('chart'),true)};
const chartRO=new ResizeObserver(()=>{if(S.view==='marques')drawChart(false)});chartRO.observe($('chart'));
function setRange(r){S.range=r;$('rAll').setAttribute('aria-pressed',r==='all');$('rSeason').setAttribute('aria-pressed',r==='season');hideTip();drawChart(true)}
$('rAll').onclick=()=>setRange('all');$('rSeason').onclick=()=>setRange('season');
$('goalSave').onclick=async()=>{const t=parseT($('goalIn').value);if(!t){toast('Escriu el temps amb números, per exemple 3250');return}
 const{error}=await sb.from('goals').upsert({user_id:S.me.id,event:S.ev,time:t,updated_at:new Date().toISOString()});
 if(error){toast(errMsg(error));return}S.goals[S.ev]=t;desaCopia();renderSwimmer();toast('Objectiu desat: '+fmt(t))};

function renderResultats(){const by={};S.marks.forEach(m=>(by[m.d+'|'+m.comp]??=[]).push(m));const ks=Object.keys(by).sort().reverse();
 $('compList').innerHTML=ks.length?ks.map(k=>{const ms=by[k];const pb=ms.filter(isPB).length;return`<div class="card comp"><h3>${esc(ms[0].comp)}</h3><p class="meta">${dLabel(ms[0].d)} · ${esc(ms[0].city)}${pb?` · <strong>${pb} MMP</strong>`:''}</p>${ms.map(m=>`<div class="res"><span>${esc(m.ev)}${m.rank?` <span class="sub">· ${m.rank}a</span>`:''}</span>${isPB(m)?'<span class="pill gold">MMP</span>':'<span></span>'}<span class="t">${fmt(m.t)}</span></div>`).join('')}</div>`}).join(''):'<div class="card"><p class="empty">Encara no hi ha resultats.</p></div>'}

// feedback
// Escales: [text] numerades 1-5, o [emoji, text, valor] per al mode dels petits.
const F5=(a)=>a.map((l,i)=>[null,l,i+1]);
const NS=a=>a.concat([[null,'No ho sé',0]]);// la família pot no saber-ho: millor «no ho sé» que una resposta inventada
const FACES={energia:F5(['Molt baixa','Baixa','Normal','Bona','A tope']),son:F5(['Molt mal','Mal','Normal','Bé','Molt bé']),anim:F5(['Molt baix','Baix','Normal','Bo','Molt bo']),setmana:F5(['Molt dura','Dura','Normal','Bé','Genial']),
 k_ganes:[['😞','Gens',1],['😕','Poques',2],['😐','Normal',3],['🙂','Moltes',4],['😄','Un munt',5]],
 k_cos:[['😴','Molt cansat',1],['🥱','Cansat',2],['🙂','Bé',4],['⚡','Ple d\'energia',5]],
 k_son:[['😣','Malament',1],['😐','Regular',3],['😊','Molt bé',5]],
 k_dur:[['🙂','Fàcil',3],['😐','Normal',5],['😅','Difícil',7],['🥵','Molt difícil',9]],
 k_setmana:[['😞','Malament',1],['😕','No gaire',2],['😐','Normal',3],['🙂','Bé',4],['😄','Genial',5]],
 musc:F5(['Molt durs','Durs','Normal','Bé','Frescos']),ganes:F5(['Cap','Poques','Normal','Moltes','A tope']),calma:F5(['Molt estressat','Estressat','Normal','Tranquil','Molt tranquil']),
 k_pre:[['😟','Molt',1],['🤔','Una mica',3],['😌','No',5]],
 f_energia:NS(F5(['Molt baixa','Baixa','Normal','Bona','Molt bona'])),f_son:NS(F5(['Molt mal','Mal','Normal','Bé','Molt bé'])),f_anim:NS(F5(['Molt baix','Baix','Normal','Bo','Molt bo']))};
// Paraules per aprendre a descriure com et sents: [emoji, paraula, què vol dir, cal vigilar-la]
const WORDS={
 cos:[[null,'Lleuger','El cos et respon fàcil: et mous sense esforç.'],[null,'Amb força','Notes que pots empènyer l\'aigua fort.'],[null,'Normal','Ni bé ni malament, com sempre.'],
  [null,'Cames pesades','Et costa moure les cames, com si pesessin més.',1],[null,'Braços carregats','Notes els braços cansats o durs des del principi.',1],
  [null,'Agulletes','Et fan mal els músculs en tocar-los o estirar-los, per l\'esforç d\'un altre dia.',1],[null,'Encarcarat','Et notes rígid: et costa estirar-te i moure\'t.',1],
  [null,'Em falta l\'aire','T\'ofegues abans del normal.',1],[null,'Mal de cap','',1],[null,'Mal de panxa','',1]],
 cap:[[null,'Concentrat','Tens el cap a l\'entrenament i no et distreus.'],[null,'Motivat','Tens ganes de fer-ho bé i de millorar.'],[null,'Content','Estàs de bon humor.'],[null,'Tranquil','Estàs calmat, sense pressa ni nervis.'],
  [null,'Nerviós','Tens el cor accelerat o la panxa encongida pensant en alguna cosa.',1],[null,'Estressat','Tens massa coses a fer i no saps com arribar a tot.',1],
  [null,'Preocupat','Hi ha alguna cosa que no et pots treure del cap.',1],[null,'Frustrat','Volies que sortís bé i no ha sortit.',1],
  [null,'Trist','Tens ganes de plorar o res no et fa gràcia.',1],[null,'Enfadat','Alguna cosa t\'ha molestat i encara hi penses.',1],[null,'Avorrit','No et ve de gust res del que fas.',1]],
 why:[[null,'Escola o exàmens',''],[null,'He dormit poc',''],[null,'He menjat poc o malament',''],[null,'Estic o he estat malalt',''],[null,'Molts entrenaments seguits',''],[null,'Competició a prop',''],[null,'Coses de casa o d\'amics',''],[null,'No ho sé','També és una resposta vàlida: amb els dies ho aniràs veient.']],
 kcos:[['🪶','Lleuger','Et mous fàcil, sense pes.'],['💪','Fort','Tens força per nedar ràpid.'],['🧱','Cames pesades','Les cames costen de moure.',1],['😮‍💨','Em falta l\'aire','Et canses de respirar molt aviat.',1],['🤕','Em fa mal alguna cosa','Explica-ho també a l\'entrenador.',1]],
 kcap:[['😊','Content','Estàs de bon humor.'],['🤩','Amb ganes','Tens moltes ganes de nedar.'],['😬','Nerviós','Tens la panxa encongida o el cor ràpid.',1],['😢','Trist','Tens ganes de plorar.',1],['😠','Enfadat','Alguna cosa t\'ha molestat.',1],['🥱','Avorrit','No et ve de gust res.',1]]};
const WNEG=new Set(Object.values(WORDS).flat().filter(x=>x[3]).map(x=>x[1]));
const wpick={};
function buildWords(){document.querySelectorAll('.words').forEach(g=>{const k=g.dataset.w;wpick[k]=new Set();
 g.innerHTML=WORDS[k].map(([ic,l])=>`<button type="button" class="chip" aria-pressed="false" data-word="${esc(l)}">${ic?ic+' ':''}${esc(l)}</button>`).join('');
 g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=b.dataset.word,on=!wpick[k].has(l);on?wpick[k].add(l):wpick[k].delete(l);b.setAttribute('aria-pressed',on);
  const d=WORDS[k].find(x=>x[1]===l),p=document.querySelector(`[data-wdef="${k}"]`);if(p&&on&&d[2])p.innerHTML=`<strong>${esc(l)}:</strong> ${esc(d[2])}`}})}
buildWords();
// Molèsties: quina part, des de quan i com s'ho ha fet
document.querySelectorAll('select[data-pain]').forEach(sel=>{const p=sel.dataset.pain;sel.onchange=()=>{document.querySelector(`[data-pm="${p}"]`).hidden=!sel.value;document.querySelector(`[data-po="${p}"]`).hidden=sel.value!=='Una altra'}});
document.querySelectorAll('[data-ps]').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b&&on))});
function painOf(p,sel){const v=sel.value;if(!v)return{pain:null};const o=document.querySelector(`[data-po="${p}"]`).value.trim();
 const since=document.querySelector(`[data-ps="${p}"] [aria-pressed=true]`)?.textContent||null;const how=document.querySelector(`[data-ph="${p}"]`).value.trim()||null;
 return{pain:v==='Una altra'?(o?'Una altra: '+o:'Una altra'):v,pain_since:since,pain_how:how}}
function painReset(){document.querySelectorAll('[data-pm]').forEach(m=>{m.hidden=true;m.querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed',false))});document.querySelectorAll('[data-po]').forEach(i=>i.hidden=true)}
// Paraules que poden indicar un cop, una agressió o una situació que no és normal: només avisen l'entrenador perquè ho revisi.
const FLAG=/(^|[^a-zà-úñ])(cops?|pega|pegar|pegat|pegada|peguen|pegava|pegaven|bufetad\w*|empenta|empentes|empentat|puntades?|maltract\w*|m'han fet mal|m'ha fet mal|em toca|em toquen|m'ha tocat|m'han tocat|amenaç\w*|em crida|em criden|m'insult\w*|insults?|bullying|assetj\w*|por de (casa|tornar|anar)|golpes?|me pega\w*|me han pegado|pegado|me ha pegado|maltrat\w*|miedo de (casa|volver|ir))(?![a-zà-úñ])/i;
const FLAGF=f=>[f.pain_how,f.txt,f.fam_txt,f.good,f.better,f.help].filter(t=>t&&FLAG.test(t));
const flagged=f=>FLAGF(f).length>0;
const wordsOf=(...ks)=>ks.flatMap(k=>[...(wpick[k]||[])]);
const pick={};
function buildScales(){document.querySelectorAll('.scale').forEach(s=>{const k=s.dataset.k==='setmana'&&S.kids?'k_setmana':s.dataset.k;const items=FACES[k];
 s.style.gridTemplateColumns=`repeat(${items.length},minmax(0,1fr))`;
 s.innerHTML=items.map(([ic,l,v])=>`<button type="button" class="${ic?'emo':''}" data-n="${v}" aria-pressed="false"><span>${ic||(v===0?'?':v)}</span>${l}</button>`).join('');
 s.onclick=e=>{const b=e.target.closest('button');if(!b)return;pick[s.dataset.k]=+b.dataset.n;s.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}})}
buildScales();
// Opcions d'una sola resposta (hores de son, durada)
document.querySelectorAll('.chips.one').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));pick[g.dataset.one]=on?+b.dataset.v:undefined;if(g.dataset.one==='minuts'&&on)try{localStorage.setItem('cne-ned-min',b.dataset.v)}catch(x){}});
function presetMin(){let m=null;try{m=localStorage.getItem('cne-ned-min')}catch(x){}if(!m)return;const b=document.querySelector(`[data-one=minuts] [data-v="${m}"]`);if(b){document.querySelectorAll('[data-one=minuts] button').forEach(x=>x.setAttribute('aria-pressed',x===b));pick.minuts=+m}}
presetMin();
const RPE_T=['','Molt fàcil','Fàcil','Moderat','Una mica dur','Dur','Dur','Molt dur','Molt dur','Gairebé al màxim','Màxim'];
$('rpe').oninput=e=>{$('rpeV').textContent=e.target.value;$('rpeT').textContent=RPE_T[e.target.value]};
// Si avui ja ha respost, el formulari queda plegat i el balanç puja. Pot tornar a respondre: la resposta nova substitueix la d'avui.
function seg(day){const fet=day&&!S.fbEdit&&S.fb.some(f=>f.day===iso(new Date())&&f.kind==='dia');$('fDay').setAttribute('aria-pressed',day);$('fWeek').setAttribute('aria-pressed',!day);$('fbFet').hidden=!fet;$('dayForm').hidden=!day||!!S.kids||fet;$('kidForm').hidden=!day||!S.kids||fet;$('weekForm').hidden=day}
$('fDay').onclick=()=>seg(true);$('fWeek').onclick=()=>seg(false);$('fbCanvia').onclick=()=>{S.fbEdit=true;seg(true)};
function resetForm(f){f.reset();f.querySelectorAll('.scale button').forEach(b=>b.setAttribute('aria-pressed',false));f.querySelectorAll('.scale').forEach(s=>delete pick[s.dataset.k]);$('rpeV').textContent=5;$('rpeT').textContent=RPE_T[5];f.querySelectorAll('.words').forEach(g=>{wpick[g.dataset.w]=new Set();g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));const p=document.querySelector(`[data-wdef="${g.dataset.w}"]`);if(p&&g.dataset.w!=='cos'&&g.dataset.w!=='kcos')p.textContent=''});f.querySelectorAll('.chips.one').forEach(g=>{g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));delete pick[g.dataset.one]});presetMin();painReset();f.querySelectorAll('details').forEach(d=>d.open=false)}
async function sendFb(rec,form,msg){const btn=form.querySelector('[type=submit]');btn.disabled=true;
 const{data,error}=await sb.from('feedback').upsert({user_id:S.me.id,day:iso(new Date()),...rec},{onConflict:'user_id,day,kind'}).select().single();btn.disabled=false;
 if(error){toast(errMsg(error));return}S.fb=S.fb.filter(f=>!(f.day===data.day&&f.kind===data.kind)).concat(data).sort((a,b)=>a.day<b.day?-1:1);resetForm(form);S.fbEdit=false;renderSwimmer();toast(msg)}
$('dayForm').onsubmit=e=>{e.preventDefault();if(!pick.energia||!pick.son||!pick.anim||!pick.musc||!pick.ganes||!pick.calma){toast('Falten respostes: toca un número a cada escala de l\'1 al 5');return}
 sendFb({kind:'dia',energia:pick.energia,son:pick.son,anim:pick.anim,musc:pick.musc,ganes:pick.ganes,calma:pick.calma,son_h:pick.son_h||null,minuts:pick.minuts||null,rpe:+$('rpe').value,...painOf('p',$('pain')),txt:$('dayTxt').value.trim()||null,words:wordsOf('cos','cap'),why:wordsOf('why')},e.target,'Enviat als entrenadors. Gràcies!')};
$('kidForm').onsubmit=e=>{e.preventDefault();if(!pick.k_ganes||!pick.k_cos||!pick.k_son||!pick.k_dur){toast('Respon les 4 preguntes de les cares');return}
 const like=$('kLike').value.trim(),hard=$('kHard').value.trim();const txt=[like&&'M\'ha agradat: '+like,hard&&'Moment difícil: '+hard].filter(Boolean).join('\n')||null;
 sendFb({kind:'dia',kids:true,anim:pick.k_ganes,energia:pick.k_cos,son:pick.k_son,calma:pick.k_pre||null,rpe:pick.k_dur,...painOf('k',$('kPain')),txt,words:wordsOf('kcos','kcap'),
  fam_energia:pick.f_energia||null,fam_son:pick.f_son||null,fam_anim:pick.f_anim||null,fam_nosap:['f_energia','f_son','f_anim'].filter(k=>pick[k]===0).map(k=>k.slice(2)),fam_txt:$('fTxt').value.trim()||null},e.target,'Enviat! Moltes gràcies 😊')};
$('weekForm').onsubmit=e=>{e.preventDefault();if(!pick.setmana){toast('Digues com ha anat la setmana');return}
 sendFb({kind:'setmana',setmana:pick.setmana,good:$('wGood').value.trim()||null,better:$('wBetter').value.trim()||null,help:$('wHelp').value.trim()||null},e.target,'Resum setmanal enviat. Gràcies!')};
$('anonForm').onsubmit=async e=>{e.preventDefault();const txt=$('anonTxt').value.trim();if(!txt)return;
 const{error}=await sb.from('anon_notes').insert({cat:$('anonCat').value,txt});
 if(error){toast(errMsg(error));return}e.target.reset();toast('Nota enviada sense el teu nom')};

function drawFb(svg,fbAll,tip){if(!svg||!svg.clientWidth)return;const W=svg.clientWidth,H=180,P={l:30,r:12,t:12,b:26};svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const days=[];for(let i=20;i>=0;i--)days.push(daysAgo(i));const fb=fbAll.filter(f=>f.kind==='dia');
 const X=i=>P.l+i/(days.length-1)*(W-P.l-P.r),Y=v=>P.t+(100-v)/100*(H-P.t-P.b);const BI={};fb.forEach(f=>BI[f.day]=balOf(f));
 let o='';for(const v of [0,25,50,75,100])o+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
 [0,7,14,20].forEach(i=>o+=`<text x="${X(i)}" y="${H-6}" text-anchor="${i===20?'end':i===0?'start':'middle'}">${dShort(days[i])}</text>`);
 const pts=[];[['fis','var(--s1)'],['psi','var(--s2)']].forEach(([k,c])=>{let path='',prev=false;days.forEach((d,i)=>{const v=BI[d]&&BI[d][k];if(v!=null){path+=(prev?'L':'M')+X(i)+','+Y(v);prev=true}else prev=false});
  o+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;days.forEach((d,i)=>{const v=BI[d]&&BI[d][k];if(v!=null)o+=`<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${c}" stroke="var(--card)" stroke-width="1.5"/>`})});
 days.forEach((d,i)=>{const f=fb.find(x=>x.day===d);if(f)pts.push({x:X(i),f})});
 if(!fb.length)o+=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Encara no hi ha respostes</text>`;
 svg.innerHTML=o;
 svg.onpointermove=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;let b=null;pts.forEach(p=>{if(!b||Math.abs(p.x-x)<Math.abs(b.x-x))b=p});if(!b)return;
  const sc=svg.clientWidth/W;const bi=balOf(b.f);tip.innerHTML=`<b>${dLabel(b.f.day)}</b><br>Físic ${bi.fis!=null?Math.round(bi.fis):'—'} · Psicològic ${bi.psi!=null?Math.round(bi.psi):'—'}<br>Duresa ${b.f.rpe}/10${b.f.minuts?' · '+b.f.minuts+' min':''}${b.f.pain?' · '+esc(b.f.pain):''}`;tip.style.left=Math.max(100,Math.min(svg.clientWidth-100,b.x*sc))+'px';tip.style.top='40px';tip.style.opacity=1};
 svg.onpointerdown=svg.onpointermove;svg.onpointerleave=()=>tip.style.opacity=0}
const fbRO=new ResizeObserver(()=>{if(S.view==='feedback')drawFb($('fbChart'),S.fb,$('fbTip'))});if($('fbChart'))fbRO.observe($('fbChart'));

// ══ ENTRENADOR ══
async function loadCoach(){const since=daysAgo(30);
 const[p,f,g,n,i,y,cd]=await Promise.all([sb.from('profiles').select('*').order('name'),sb.from('feedback').select('*').gte('day',since).order('day'),sb.from('goals').select('*'),sb.from('anon_notes').select('*').order('id',{ascending:false}).limit(200),sb.from('invites').select('*').is('used_by',null).order('created_at',{ascending:false}),sb.from('coach_sync').select('swimmer_key,name,year,manual'),sb.from('club_data').select('data').eq('id','resultats').maybeSingle()]);
 posaResultats(cd.data?.data);
 const err=[p,f,g,n,i,cd].find(x=>x.error);if(err)toast(errMsg(err.error));
 S.coach={profiles:p.data||[],fb:f.data||[],goals:g.data||[],notes:n.data||[],invites:i.data||[],sync:y.data||[]};
 Exercicis.entrenador();
 renderCoach()}
const swimmersC=()=>S.coach.profiles.filter(p=>p.role==='nedador');
// ── Lectura ràpida de «Com estàs»: qui necessita que hi parlis (3), qui cal vigilar (2) i qui està bé (1) ──
const coU={dia:null,vista:'dia',oberts:new Set()},COF='cne-co-fet',DS=['dl','dt','dc','dj','dv','ds','dg'];
const coFets=()=>{try{return JSON.parse(localStorage.getItem(COF))||{}}catch(e){return{}}};
const coMou=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const coNomDia=d=>d===iso(new Date())?'Avui':d===daysAgo(1)?'Ahir':new Date(d+'T12:00').toLocaleDateString('ca',{weekday:'long',day:'numeric',month:'short'});
const NIV={3:['low','!','Parla-hi'],2:['mid','~','Vigila'],1:['ok','✓','Bé'],0:['none','·','Sense resposta']};
const cGc=n=>`<span class="gc ${NIV[n][0]}" aria-label="${NIV[n][2]}">${NIV[n][1]}</span>`;
// Què diu una resposta, en poques paraules. Primer el més important.
function coEstat(id,day){const mine=S.coach.fb.filter(f=>f.user_id===id&&f.day<=day),dies=mine.filter(f=>f.kind==='dia'),f=dies.find(x=>x.day===day)||null,set=mine.find(x=>x.kind==='setmana'&&x.day===day)||null,R=[];let n=f?1:0;
 const posa=(k,ic,tx)=>{n=Math.max(n,k);R.push([k,ic,tx])};
 const flag=[f,set].filter(x=>x&&flagged(x));if(flag.length)posa(3,'⚠','Revisa-ho amb calma');
 if(f){if(f.pain)posa(3,'🤕',esc(f.pain)+(f.pain_since&&f.pain_since!=='Avui'?', '+esc(f.pain_since.toLowerCase()):''));
  const b=balOf(f),ant=dies.filter(x=>x.day<day).at(-1),dos=ant&&ant.day>=coMou(day,-7)?[balance(dies,ant.day),balance(dies,day)]:null;
  if(ant&&dos&&f.energia<=2&&ant.energia<=2)posa(3,'⚡','Energia baixa 2 respostes seguides');
  [['fis','💪','El cos'],['psi','🧠','El cap']].forEach(([k,ic,nm])=>{if(dos&&dos.every(B=>B&&B.norm&&B.b[k]!=null&&B.norm[k]!=null&&B.b[k]<B.norm[k]-15))posa(3,ic,nm+', per sota del seu normal 2 respostes seguides');else if(b[k]!=null&&b[k]<30)posa(3,ic,nm+', molt baix')});
  const neg=c=>(f.words||[]).filter(w=>WNEG.has(w)&&wcat(w)===c).map(esc).join(', '),baix=(FACES.energia[f.energia-1]?.[1]||'').toLowerCase();
  const T={energia:['⚡',f.kids?'Cos: '+BAL_PARTS[0][4](f).toLowerCase():'Energia '+baix],musc:['💪','Músculs '+(FACES.musc[f.musc-1]?.[1]||'').toLowerCase()],son:['😴',(f.son===1&&!f.kids?'Ha dormit molt malament':'Ha dormit malament')+(f.son_h&&f.son_h<7?', menys de 7 h':'')],son_h:['😴','Menys de 7 h de son'],wfis:['💪',neg('fis')],anim:['🙂','Ànim '+(FACES.anim[f.anim-1]?.[1]||'').toLowerCase()],ganes:['🔥',(f.kids?f.anim:f.ganes)===1?'Cap gana d’entrenar':'Poques ganes d’entrenar'],calma:['💭',f.kids?'Molt preocupat':FACES.calma[f.calma-1]?.[1]],wpsi:['🧠',neg('psi')]};
  const P={son:f=>s5(f.son)??100};BAL_PARTS.map(([k,,,fn])=>[k,fn(f)]).filter(([k,v])=>T[k]&&v!=null&&v<=30).sort((a,b)=>a[1]-b[1]).forEach(([k])=>{if(k==='energia'&&R.some(x=>x[1]==='⚡')||k==='son_h'&&P.son(f)<=30)return;if(T[k][1])posa(2,...T[k])});
  const rep=topWords(dies.filter(x=>x.day>=coMou(day,-7)),20).filter(([w,q])=>WNEG.has(w)&&q>=3);if(rep.length)posa(2,'🔁',rep.map(([w,q])=>`«${esc(w)}» ${q} dies`).join(', '))}
 return{id,day,f,set,n,R:R.sort((a,b)=>b[0]-a[0]),nota:!!(f&&(f.txt||f.fam_txt||f.pain_how)||set)}}
// Una resposta sencera: cada pregunta amb la seva icona, el color i la paraula.
const coCela=(ic,nm,v,tx)=>{const g=GLV(v);return`<div class="co-q ${g?g[0]:''}"><span aria-hidden="true">${ic}</span><b>${tx||'—'}</b><small>${nm}</small></div>`};
const coDiu=(t,q)=>t?`<p class="co-diu"><small>${q}</small>«${esc(t)}»</p>`:'';
function coDetall(x){const f=x.f,w=x.set,P=Object.fromEntries(BAL_PARTS.map(p=>[p[0],p]));let o='';
 if([f,w].some(y=>y&&flagged(y)))o+=`<div class="note co-av"><b>⚠ Revisa-ho amb calma.</b> Ha escrit alguna cosa que parla d’un cop o d’una situació que potser no és normal.<br>«${esc([f,w].filter(Boolean).flatMap(FLAGF).join(' · '))}»<br><span class="sub">No en parlis davant del grup. Escolta’l sense insistir ni fer preguntes que suggereixin la resposta, anota exactament el que digui i segueix el protocol de protecció d’infants del club.</span></div>`;
 if(f){const c=(k,ic,nm)=>P[k][3](f)==null?'':coCela(ic,nm,P[k][3](f),P[k][4](f));
  o+=`<div class="co-qs">${c('energia','⚡',f.kids?'Cos':'Energia')}${c('musc','💪','Músculs')}${c('son','😴','Son')}${c('son_h','⏰','Hores de son')}${c('anim','🙂','Ànim')}${c('ganes','🔥','Ganes')}${c('calma','💭','Calma')}${f.rpe?`<div class="co-q"><span aria-hidden="true">🏊</span><b>${RPE_T[f.rpe]}</b><small>Duresa ${f.rpe}/10${f.minuts?', '+f.minuts+' min':''}</small></div>`:''}</div>`;
  if(f.pain)o+=`<p class="co-diu"><small>🤕 Molèstia</small><b>${esc(f.pain)}</b>${f.pain_since?', '+esc(f.pain_since.toLowerCase()):''}${f.pain_how?`<br>«${esc(f.pain_how)}»`:''}</p>`;
  if((f.words||[]).length)o+=`<div class="wl">${f.words.map(q=>`<span class="chip wtag${WNEG.has(q)?' neg':''}">${esc(q)}</span>`).join('')}</div>`;
  if((f.why||[]).length)o+=`<p class="sub">Per què: ${esc(f.why.join(', '))}</p>`;
  o+=coDiu(f.txt,'Diu');const ns=f.fam_nosap||[],fm=(k,ic,F)=>f['fam_'+k]?ic+' '+(FACES[F][f['fam_'+k]-1]?.[1]||''):ns.includes(k)?ic+' No ho sap':'',l=[fm('energia','⚡','f_energia'),fm('son','😴','f_son'),fm('anim','🙂','f_anim')].filter(Boolean);
  if(l.length||f.fam_txt)o+=`<p class="co-diu"><small>La família</small>${l.join(' · ')}${f.fam_txt?`${l.length?'<br>':''}«${esc(f.fam_txt)}»`:''}</p>`}
 if(w)o+=`<p class="co-diu"><small>La setmana</small><b>${FACES.setmana[w.setmana-1]?.[1]||''}</b></p>`+coDiu(w.good,'Ha anat bé')+coDiu(w.better,'Li ha costat')+coDiu(w.help,'Vol treballar');
 return o||'<p class="empty">No va respondre aquest dia.</p>'}
const coTira=(id,fi)=>`<div class="co-tira" aria-label="Últims 7 dies">${[6,5,4,3,2,1,0].map(i=>{const d=coMou(fi,-i);return`<span><small>${DS[(new Date(d+'T12:00').getDay()+6)%7]}</small>${cGc(coEstat(id,d).n)}</span>`}).join('')}</div>`;
const coClau=x=>x.id+'|'+x.day;
const coPersona=(x,fet,altre,ara)=>{const p=S.coach.profiles.find(q=>q.id===x.id),k=coClau(x);return`<details class="co-p n${x.n}${fet?' fet':''}" data-cok="${k}"${coU.oberts.has(k)?' open':''}><summary>${cGc(x.n)}<span class="co-n"><strong>${esc(p?.name||'?')}</strong>${altre?`<small class="co-d">${coNomDia(x.day)}</small>`:''}${x.R.length?x.R.slice(0,3).map(q=>`<span>${q[1]} ${q[2]}</span>`).join(''):''}${ara?`<small>${ara}</small>`:''}</span>${x.nota?'<span class="co-c" aria-label="Té un comentari">💬</span>':''}</summary><div class="co-b">${coDetall(x)}${coTira(x.id,x.day)}<div class="row">${x.n>1?`<button class="btn${fet?'':' main'}" data-cofet="${k}">${fet?'Torna-ho a posar pendent':'✓ Ja està parlat'}</button>`:''}<button class="btn" data-cosw="${x.id}">Tota la fitxa</button></div></div></details>`};
// El grup d'un cop d'ull: quantes persones hi ha a cada color, i el que es repeteix.
function coGrup(L){const fs=L.map(x=>x.f).filter(Boolean),N=fs.length;if(N<2)return'';const P=Object.fromEntries(BAL_PARTS.map(p=>[p[0],p])),mira=[['⚡','Energia',P.energia[3],'amb poca energia'],['😴','Son',f=>{const a=[P.son[3](f),P.son_h[3](f)].filter(v=>v!=null);return a.length?Math.min(...a):null},'han dormit malament o poc'],['🔥','Ganes',P.ganes[3],'amb poques ganes'],['💭','Calma',P.calma[3],'preocupats o estressats']];
 const pes=[];const h=mira.map(([ic,nm,fn,q])=>{const c={ok:0,mid:0,low:0};let T=0;fs.forEach(f=>{const g=GLV(fn(f));if(g){c[g[0]]++;T++}});if(!T)return'';if(c.low>=2&&c.low>=T/3)pes.push(`${ic} <b>${c.low} de ${T}</b> ${q}`);
  return`<div class="co-g"><span>${ic} ${nm}</span><div>${['low','mid','ok'].map(k=>c[k]?`<i class="gc ${k}" style="flex:${c[k]}">${c[k]}</i>`:'').join('')}</div></div>`}).join('');
 const du=avgOf(fs.map(f=>f.rpe||null));return`<div class="card"><h2>El grup</h2>${pes.length?`<div class="note co-pes">${pes.map(x=>`<div>${x}</div>`).join('')}</div>`:''}${h}${du?`<p class="sub" style="margin-top:10px">🏊 L’entrenament els ha semblat <b>${RPE_T[Math.round(du)].toLowerCase()}</b> (${Math.round(du)} de 10).</p>`:''}<div class="glegend"><span><i class="gc low">!</i>Baix</span><span><i class="gc mid">~</i>Regular</span><span><i class="gc ok">✓</i>Bé</span></div></div>`}
function coAvui(){const C=S.coach,td=iso(new Date()),sws=swimmersC(),el=$('coAvui'),min=daysAgo(29),ds=C.fb.filter(f=>f.day<=td&&f.day>=min).map(f=>f.day).sort();
 // Si avui encara no ha respost ningú, obre l'últim dia amb respostes.
 const ini=ds.includes(td)?td:ds.at(-1)||td,dia=coU.dia||ini,fets=coFets(),un=C.notes.filter(n=>!n.seen).length;
 el.dataset.dia=dia;if(!sws.length){el.innerHTML='<div class="card"><p class="empty">Encara no hi ha cap nedador amb compte. Crea un codi a «Codis».</p></div>';return}
 const cap=`<div class="seg" role="group" aria-label="Vista"><button data-cov="dia" aria-pressed="${coU.vista==='dia'}">Dia</button><button data-cov="set" aria-pressed="${coU.vista==='set'}">Setmana</button></div>`,nota=un?`<button class="btn co-nt" data-go="cNotes">✉ ${un===1?'1 nota anònima nova':un+' notes anònimes noves'} ›</button>`:'';
 const gravetat=(a,b)=>b.n-a.n||(b.R[0]?.[1]==='⚠')-(a.R[0]?.[1]==='⚠')||b.R.length-a.R.length;
 if(coU.vista==='set'){const dd=[6,5,4,3,2,1,0].map(i=>coMou(td,-i)),F=sws.map(p=>({p,l:dd.map(d=>coEstat(p.id,d))})).map(x=>({...x,s:x.l.reduce((a,e)=>a+(e.n===3?10:e.n===2?3:0),0),r:x.l.filter(e=>e.n).length})).sort((a,b)=>b.s-a.s||b.r-a.r);
  const cm=F.flatMap(({p,l})=>l.filter(e=>e.nota).map(e=>({p,e}))).sort((a,b)=>a.e.day<b.e.day?1:-1);
  el.innerHTML=cap+nota+`<div class="card"><h2>Últims 7 dies</h2><div class="gridw"><table class="fgrid co-s"><tr><th></th>${dd.map(d=>`<th>${DS[(new Date(d+'T12:00').getDay()+6)%7]}<br>${+d.slice(8)}</th>`).join('')}</tr>${F.map(({p,l})=>`<tr><td><button class="linkb" data-cosw="${p.id}">${esc(coCurt(p))}</button></td>${l.map(e=>`<td>${e.n?`<button class="gc ${NIV[e.n][0]}" data-codia="${e.id}|${e.day}" aria-label="${esc(p.name)}, ${coNomDia(e.day)}: ${NIV[e.n][2]}">${NIV[e.n][1]}</button>`:'<span class="gc none">·</span>'}</td>`).join('')}</tr>`).join('')}</table></div><p class="sub" style="margin-top:6px">Toca una casella per llegir aquell dia.</p><div class="glegend">${[3,2,1].map(n=>`<span>${cGc(n)}${NIV[n][2]}</span>`).join('')}</div></div>
  <div class="card"><h2>Què han escrit</h2>${cm.length?cm.map(({p,e})=>coEscrit(p,e,1)).join(''):'<p class="empty">Cap comentari aquesta setmana.</p>'}</div>`;return}
 const L=sws.map(p=>coEstat(p.id,dia)),G=n=>L.filter(x=>x.n===n),pend=x=>x.n<2||!fets[coClau(x)];
 // Les molèsties i els avisos dels últims 7 dies no desapareixen fins que algú els marca com a parlats.
 const vells=dia===ini?sws.flatMap(p=>{for(let i=1;i<=7;i++){const x=coEstat(p.id,coMou(dia,-i)),greu=x.R[0]?.[1]==='⚠';if(x.n===3&&(greu||x.f?.pain)&&!fets[coClau(x)]){const ara=L.find(y=>y.id===p.id);if(greu||!(ara.n===3||fets[coClau(ara)]))return[x]}}return[]}):[];
 const par=G(3).filter(pend).concat(vells).sort(gravetat),vig=G(2).filter(x=>pend(x)&&!vells.some(v=>v.id===x.id)).sort(gravetat),be=G(1).filter(x=>!vells.some(v=>v.id===x.id)),no=G(0).filter(x=>!x.set),fet=L.filter(x=>!pend(x)),resp=L.filter(x=>x.f).length;
 const ara=x=>{const y=x.day!==dia&&L.find(q=>q.id===x.id);return y&&y.n?`${coNomDia(dia)}: ${NIV[y.n][2].toLowerCase()}`:''},bloc=(n,l,buit)=>l.length||buit?`<div class="card co-l"><h2>${cGc(n)}${NIV[n][2]}<span class="co-k">${l.length}</span></h2>${l.length?l.map(x=>coPersona(x,false,x.day!==dia,ara(x))).join(''):`<p class="empty">${buit}</p>`}</div>`:'';
 el.innerHTML=cap+`<div class="co-nav"><button class="btn" data-comou="-1" aria-label="Dia anterior"${dia<=min?' disabled':''}>‹</button><div><strong>${coNomDia(dia)}</strong><small>${resp} de ${sws.length} ${resp===1?'ha':'han'} respost</small></div><button class="btn" data-comou="1" aria-label="Dia següent"${dia>=td?' disabled':''}>›</button></div>${nota}
 <div class="co-3">${[[3,par],[2,vig],[1,be]].map(([n,l])=>`<div class="gc ${NIV[n][0]}"><b>${l.length}</b><span>${NIV[n][1]} ${NIV[n][2]}</span></div>`).join('')}</div>
 ${resp||par.length||L.some(x=>x.set)?bloc(3,par,resp?'Ningú. Bona notícia.':'')+bloc(2,vig,''):'<div class="card"><p class="empty">Encara no ha respost ningú aquest dia.</p></div>'}
 ${be.length?`<div class="card co-l"><h2>${cGc(1)}Bé<span class="co-k">${be.length}</span></h2><div class="chips wrap">${be.map(x=>`<button class="chip" data-cobe="${coClau(x)}" aria-pressed="${coU.oberts.has(coClau(x))}">${esc(coCurt(S.coach.profiles.find(p=>p.id===x.id)))}${x.nota?' 💬':''}</button>`).join('')}</div>${be.filter(x=>coU.oberts.has(coClau(x))).map(x=>coPersona(x)).join('')}</div>`:''}
 ${coGrup(L)}
 ${L.some(x=>x.nota)?`<div class="card"><h2>Què han escrit</h2>${L.filter(x=>x.nota).map(x=>coEscrit(S.coach.profiles.find(p=>p.id===x.id),x)).join('')}</div>`:''}
 ${fet.length?`<div class="card co-l"><h2>✓ Ja parlat<span class="co-k">${fet.length}</span></h2>${fet.map(x=>coPersona(x,true)).join('')}</div>`:''}
 ${no.length?`<p class="sub co-no"><b>Sense resposta (${no.length}):</b> ${no.map(x=>esc(coCurt(S.coach.profiles.find(p=>p.id===x.id)))).join(', ')}</p>`:''}`}
const coCurt=p=>{const[n,...r]=(p?.name||'?').split(' ');return swimmersC().some(q=>q.id!==p?.id&&q.name.split(' ')[0]===n)&&r[0]?n+' '+r[0][0]+'.':n};
const coEscrit=(p,x,dia)=>`<div class="co-e"><strong>${esc(coCurt(p))}</strong>${dia?` <small>${coNomDia(x.day)}</small>`:''}${x.f?coDiu(x.f.txt,'')+(x.f.pain_how?coDiu(x.f.pain_how,'🤕 '+esc(x.f.pain)):'')+coDiu(x.f.fam_txt,'La família'):''}${x.set?`<p class="co-diu"><small>La setmana</small>${FACES.setmana[x.set.setmana-1]?.[1]||''}</p>`+coDiu(x.set.good,'Ha anat bé')+coDiu(x.set.better,'Li ha costat')+coDiu(x.set.help,'Vol treballar'):''}</div>`;
document.addEventListener('toggle',e=>{const k=e.target.dataset?.cok;if(k)e.target.open?coU.oberts.add(k):coU.oberts.delete(k)},true);
$('coAvui').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cov){coU.vista=d.cov;coAvui()}
 if(d.comou){const ara=coU.dia||$('coAvui').dataset.dia;coU.dia=coMou(ara,+d.comou);coAvui()}
 if(d.cobe){coU.oberts.has(d.cobe)?coU.oberts.delete(d.cobe):coU.oberts.add(d.cobe);coAvui()}
 if(d.codia){const[id,dia]=d.codia.split('|');coU.vista='dia';coU.dia=dia;coU.oberts.add(d.codia);coAvui();const x=[...document.querySelectorAll('#coAvui [data-cok]')].find(q=>q.dataset.cok===d.codia);if(x){x.open=true;x.scrollIntoView({block:'center'})}}
 if(d.cofet){const F=coFets(),k=d.cofet,ja=F[k];if(ja)delete F[k];else F[k]=Date.now();for(const q in F)if(q.split('|')[1]<daysAgo(40))delete F[q];try{localStorage.setItem(COF,JSON.stringify(F))}catch(x){}coU.oberts.delete(k);coAvui();toast(ja?'Torna a estar pendent':'Fet. El trobaràs a «Ja parlat»')}
 if(d.cosw){go('cNed');openSwimmer(d.cosw)}});
// L'iPhone deixa l'app oberta: en tornar-hi, es llegeixen les respostes noves.
let coUlt=Date.now();document.addEventListener('visibilitychange',async()=>{if(document.hidden||S.me?.role!=='entrenador'||S.view!=='cAvui'||Date.now()-coUlt<6e4)return;coUlt=Date.now();
 const[f,n]=await Promise.all([sb.from('feedback').select('*').gte('day',daysAgo(30)).order('day'),sb.from('anon_notes').select('*').order('id',{ascending:false}).limit(200)]);if(f.error||n.error||!S.coach)return;S.coach.fb=f.data||[];S.coach.notes=n.data||[];renderCoach()});

function renderCoach(){const C=S.coach,sws=swimmersC();
 $('hiSub').textContent=sws.length===1?'1 nedador amb compte':`${sws.length} nedadors amb compte`;
 coAvui();
 // nedadors
 $('swList').innerHTML=sws.length?sws.map(p=>{const last=C.fb.filter(f=>f.user_id===p.id&&f.kind==='dia').at(-1);return`<li data-sw="${p.id}"><span><strong>${esc(p.name)}</strong><br><span class="sub">${last?'Última resposta: '+coNomDia(last.day).toLowerCase():'Sense respostes'}</span></span><span class="co-u">${last?cGc(coEstat(p.id,last.day).n):''}<span class="sub">›</span></span></li>`}).join(''):'<li class="empty">Encara no hi ha cap nedador amb compte. Crea un codi a «Codis».</li>';
 // notes
 const un=C.notes.filter(n=>!n.seen).length;$('unread').textContent=un;$('unread').hidden=!un;
 $('anonList').innerHTML=C.notes.length?C.notes.map(n=>`<div class="alert"><span class="dot" style="background:${n.seen?'var(--line)':'var(--gold)'}"></span><span style="flex:1"><span class="sub">${dLabel(n.day)} · ${esc(n.cat)}</span><br>${esc(n.txt)}</span><button class="linkb" data-delnote="${n.id}">Esborra</button></div>`).join(''):'<p class="empty">No hi ha notes.</p>';
 // codis
 const linked=new Set(S.coach.profiles.map(p=>p.swimmer_id).concat(C.invites.map(i=>i.swimmer_id)).filter(Boolean));
 $('iSw').innerHTML='<option value="">Cap (no surt a la FAN)</option>'+R.swimmers.map(s=>({id:s.id,name:s.name,year:s.year})).concat((C.sync||[]).filter(x=>!SWIM[x.swimmer_key]).map(x=>({id:x.swimmer_key,name:x.name,year:x.year}))).filter(s=>!linked.has(s.id)).sort((a,b)=>a.name.localeCompare(b.name,'ca')).map(s=>`<option value="${esc(s.id)}">${esc(s.name)}${s.year?' · '+s.year:''}</option>`).join('');
 $('iList').innerHTML=C.invites.length?C.invites.map(i=>`<li style="display:block"><span style="display:block"><span class="code">${esc(i.code)}</span><br><span class="sub">${esc(i.name)}${i.role==='entrenador'?' · entrenador':''}</span></span><span class="row" style="margin-top:8px"><button class="btn" data-copy="${esc(i.code)}">Copia el missatge</button><button class="linkb" data-delinv="${esc(i.code)}">Esborra</button></span></li>`).join(''):'<li class="empty">No hi ha codis pendents.</li>'}

$('iSw').onchange=()=>{const v=$('iSw').value,s=SWIM[v]||(S.coach.sync||[]).find(x=>x.swimmer_key===v);if(s)$('iName').value=s.name};
$('iMake').onclick=async()=>{const name=$('iName').value.trim();if(!name){toast('Escriu el nom');return}
 const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));const code=[...r].map(x=>A[x%A.length]).join('');
 const{error}=await sb.from('invites').insert({code,name,role:$('iRole').value,swimmer_id:$('iSw').value||null});
 if(error){toast(errMsg(error));return}$('iName').value='';$('iSw').value='';await loadCoach();toast('Codi creat: '+code)};
async function markNotesSeen(){const ids=S.coach.notes?.filter(n=>!n.seen).map(n=>n.id);if(!ids?.length)return;
 await sb.from('anon_notes').update({seen:true}).in('id',ids);setTimeout(()=>{S.coach.notes.forEach(n=>n.seen=true);renderCoach()},4000)}
document.addEventListener('click',async e=>{
 const cp=e.target.closest('[data-copy]');if(cp){const url=new URL('./',location.href).href;const txt=`Hola! Aquest és el codi per crear el compte a l'app dels nedadors del Club Natació Escaldes: ${cp.dataset.copy}\n1. Obre ${url} (a l'iPhone, amb Safari).\n2. Toca «Tinc un codi del club», escriu el codi i crea el compte. Si el nedador és menor, l'ha de crear el pare, la mare o el tutor.\n3. L'app t'ensenyarà com funciona i com posar-la a la pantalla d'inici.`;
  try{if(navigator.share)await navigator.share({text:txt});else{await navigator.clipboard.writeText(txt);toast('Missatge copiat')}}catch(err){}return}
 const di=e.target.closest('[data-delinv]');if(di){if(!confirm('Esborrar el codi '+di.dataset.delinv+'?'))return;const{error}=await sb.from('invites').delete().eq('code',di.dataset.delinv);if(error)toast(errMsg(error));await loadCoach();return}
 const dn=e.target.closest('[data-delnote]');if(dn){if(!confirm('Esborrar aquesta nota?'))return;const{error}=await sb.from('anon_notes').delete().eq('id',+dn.dataset.delnote);if(error)toast(errMsg(error));await loadCoach();return}
 const sw=e.target.closest('[data-sw]');if(sw){openSwimmer(sw.dataset.sw);return}
 if(e.target.closest('[data-swback]')){$('swDetail').hidden=true;$('swListCard').hidden=false;return}
 const rp=e.target.closest('[data-reset]');if(rp){const pw=prompt('Nova contrasenya per a aquest compte (mínim 8 caràcters):');if(!pw)return;const{error}=await sb.rpc('coach_reset_password',{p_user:rp.dataset.reset,p_password:pw});toast(error?errMsg(error):'Contrasenya canviada. Dona-la a la família.');return}
 const dl=e.target.closest('[data-deluser]');if(dl){if(!confirm('Esborrar el compte i TOTES les seves dades? No es pot desfer.'))return;const{error}=await sb.rpc('coach_delete_user',{p_user:dl.dataset.deluser});if(error){toast(errMsg(error));return}toast('Compte esborrat');$('swDetail').hidden=true;$('swListCard').hidden=false;await loadCoach()}});

function openSwimmer(id){const C=S.coach,p=C.profiles.find(x=>x.id===id);if(!p)return;const fb=C.fb.filter(f=>f.user_id===id);const sy=(C.sync||[]).find(x=>x.swimmer_key===p.swimmer_id);const sw=SWIM[p.swimmer_id]||(sy&&{year:sy.year});
 const marks=p.swimmer_id?marksOf(p.swimmer_id,sy):[];const best={};marks.forEach(m=>{if(!best[m.ev]||m.t<best[m.ev].t)best[m.ev]=m});
 const goals=C.goals.filter(g=>g.user_id===id);
 const ult=fb.filter(f=>f.kind==='dia').at(-1),E=ult&&coEstat(id,ult.day),esc7=[...new Set(fb.map(f=>f.day))].reverse().map(d=>coEstat(id,d)).filter(e=>e.nota).slice(0,8);
 $('swDetail').innerHTML=`<div class="card"><button class="linkb" data-swback>‹ Tots els nedadors</button><h2>${esc(p.name)}</h2><p class="sub">${sw&&sw.year?esc(category(sw.year)+' · '+sw.year):'Sense any de naixement'} · consentiment: ${esc(p.consent_by||'—')}${p.consent_at?' ('+dLabel(p.consent_at.slice(0,10))+')':''}</p>
  </div>
  ${E?`<div class="card"><h2>${cGc(E.n)} ${coNomDia(E.day)}: ${NIV[E.n][2].toLowerCase()}</h2>${E.R.length?`<p class="co-n">${E.R.map(q=>`<span>${q[1]} ${q[2]}</span>`).join('')}</p>`:''}${coDetall(E)}</div>`:''}
  <div class="card"><h2>Últimes respostes</h2>${gridHTML(fb,false,'gtC')}</div>
  ${esc7.length?`<div class="card"><h2>Què ha escrit</h2>${esc7.map(e=>coEscrit(p,e,1)).join('')}</div>`:''}
  ${(()=>{const t=topWords(fb.filter(f=>f.day>=daysAgo(21)),8);return t.length?`<div class="card"><h2>Com diu que se sent</h2><p class="sub">Paraules de les últimes 3 setmanes.</p><div class="chips wrap">${t.map(([w,n])=>`<span class="chip wtag${WNEG.has(w)?' neg':''}">${esc(w)} · ${n}</span>`).join('')}</div></div>`:''})()}
  ${loadWeeks(fb).some(w=>w.n)?`<div class="card"><h2>Càrrega d'entrenament</h2>${loadHTML(fb)}</div>`:''}
  <h2 class="fx-tit" style="margin:22px 4px 0">La fitxa de ${esc(p.name.split(' ')[0])}</h2><div id="swFitxa"></div>
  <div class="card"><h2>Millors marques i objectius</h2>${Object.keys(best).length?`<table><thead><tr><th>Prova</th><th class="n">Millor</th><th class="n">Objectiu</th></tr></thead><tbody>${Object.values(best).map(m=>{const g=goals.find(x=>x.event===m.ev);return`<tr><td>${esc(m.ev)}</td><td class="n">${fmt(m.t)}</td><td class="n">${g?fmt(g.time):'—'}</td></tr>`}).join('')}</tbody></table>`:'<p class="empty">Sense marques.</p>'}</div>
  <div class="card"><h2>Compte</h2><div class="row"><button class="btn" data-reset="${p.id}">Canvia la contrasenya</button><button class="btn" data-deluser="${p.id}" style="color:var(--bad)">Esborra el compte</button></div></div>`;
 $('swDetail').hidden=false;$('swListCard').hidden=true;scrollTo(0,0);fxObreCoach(p,sy,marks,Object.fromEntries(goals.map(g=>[g.event,+g.time])))}


// ── Guia de benvinguda (només nedadors; surt la primera vegada i es pot tornar a obrir) ──
const IC={avui:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',hi:'<path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z"/><circle class="g" cx="12" cy="10" r="2.5"/>',
 inst:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path class="g" d="M12 7v7M9 11l3 3 3-3"/>',
 mark:'<path d="M3 20h18"/><path class="g" d="M5 16l4-5 4 3 6-8"/>',
 fb:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path class="g" d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
 anon:'<rect x="5" y="11" width="14" height="10" rx="2"/><path class="g" d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 comp:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path class="g" d="M8 15h3"/>'};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function introSteps(){const n=(S.me?.name||'').split(' ')[0];const st=[
 ['hi',`Benvingut/da, ${esc(n)}!`,`<p>Aquesta és l'app dels nedadors del Club Natació Escaldes. En un minut et fem un tomb ràpid.</p><p class="sub">Aquí només veus les teves dades. Ningú més del grup les pot veure.</p>`]];
 if(!standalone())st.push(['inst','Posa-la a la pantalla d\'inici',isIOS()?`<ol><li>Obre aquesta pàgina amb <strong>Safari</strong>.</li><li>Toca el botó <strong>Comparteix</strong> (el quadrat amb la fletxa cap amunt).</li><li>Tria <strong>«Afegeix a la pantalla d'inici»</strong> i després <strong>Afegeix</strong>.</li></ol><p class="sub">Així l'obriràs com una app, amb la icona del club.</p>`:`<ol><li>Obre aquesta pàgina amb <strong>Chrome</strong>.</li><li>Toca el menú <strong>⋮</strong> de dalt a la dreta.</li><li>Tria <strong>«Instal·la l'aplicació»</strong> o <strong>«Afegeix a la pantalla d'inici»</strong>.</li></ol>`]);
 st.push(['avui','Avui',`<p>A <strong>Avui</strong> tens el que treballes ara, el teu objectiu, la propera competició i un progrés teu. Només surt el que té alguna cosa a dir.</p>`],
 ['mark','El teu progrés',`<p>A <strong>Progrés</strong> tens les marques, la tècnica que t'ha validat l'entrenador, els assoliments i els dies que has vingut a nedar.</p><ol><li>Tria una prova a dalt.</li><li>Toca el gràfic per veure cada cursa, o <strong>«Reprodueix l'evolució»</strong>.</li><li>Si vols, escriu un <strong>objectiu</strong> i mira quant et falta.</li></ol><p class="sub">Només et comparem amb tu.</p>`],
 ['fb','Com estàs?',S.kids?`<p>Després d'entrenar, a <strong>Com estàs</strong> hi ha unes preguntes amb cares: si tenies ganes de venir, com tenies el cos, si estaves preocupat, com has dormit i com de difícil ha estat. Si no trobes com dir-ho, toca <strong>🌊 Nereu</strong> i t'ajudarà.</p><p>A baix, la família pot afegir com l'ha vist (és opcional).</p><p class="sub">Només ho llegeixen els entrenadors i ens ajuda a ajustar els entrenaments.</p>`:`<p>Després d'entrenar, si vols, respon <strong>Com estàs</strong>: com tens el cos, com tens el cap i com de dur ha estat. És un minut. Si no trobes les paraules, toca <strong>🌊 Nereu</strong>.</p><p>A sota veuràs el teu balanç i una graella de colors dels últims dies.</p><p>Un cop per setmana pots explicar com ha anat la setmana.</p><p class="sub">Només ho llegeixen els teus entrenadors i ens ajuda a ajustar els entrenaments.</p>`],
 ['anon','Nota anònima',`<p>A <strong>Com estàs</strong>, a baix de tot, hi ha la <strong>nota anònima</strong>: si vols dir-nos alguna cosa sense dir qui ets.</p><p class="sub">No es guarda el teu nom. Si et passa alguna cosa greu, parla-ho també amb un adult de confiança.</p>`],
 ['comp','Competicions',`<p>A <strong>Competicions</strong> veuràs el calendari, amb les importants marcades amb una estrella, les proves que nedaràs i, quan surtin, la <strong>sèrie i el carril</strong>. També hi pots dir quines proves t'agradaria nedar.</p><p>Els resultats de cada cursa són a <strong>Progrés</strong>.</p><p><strong>Som-hi!</strong></p>`]);
 return st}
let inI=0,inS=[];
function openIntro(){inS=introSteps();inI=0;paintIntro();const d=$('intro');if(!d.open)d.showModal()}
function paintIntro(){const[ic,t,b]=inS[inI];$('inBody').innerHTML=`<div class="in-art"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg></div><h2 id="inTitle">${t}</h2>${b}`;
 $('inDots').innerHTML=inS.map((_,i)=>`<i class="${i===inI?'on':''}"></i>`).join('');$('inPrev').style.visibility=inI?'visible':'hidden';
 $('inNext').textContent=inI===inS.length-1?'Comença':'Següent';$('inSkip').hidden=inI===inS.length-1}
function closeIntro(){$('intro').close();try{localStorage.setItem('cne-ned-intro-'+S.me.id,'1')}catch(e){}}
$('inNext').onclick=()=>{if(inI<inS.length-1){inI++;paintIntro()}else closeIntro()};
$('inPrev').onclick=()=>{if(inI){inI--;paintIntro()}};
$('inSkip').onclick=closeIntro;$('intro').addEventListener('cancel',e=>{e.preventDefault();closeIntro()});
$('introAgain').onclick=openIntro;
function maybeIntro(){$('introAgain').hidden=false;let seen=false;try{seen=!!localStorage.getItem('cne-ned-intro-'+S.me.id)}catch(e){}if(!seen)openIntro()}


if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(sb)sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&!sortint){const hiEra=!!S.me;neteja();if(hiEra)location.reload();else show('auth')}});
// Balanç físic i psicològic a partir de «Com estàs».
// Cada resposta es converteix en dos índexs de 0 a 100 (com més alt, millor) i es compara
// amb el normal del mateix nedador (mitjana dels 21 dies anteriors): el que importa és el canvi, no el número.
const s5=v=>v?(v-1)/4*100:null, inv5=v=>v?(5-v)/4*100:null;
const SON_H={6.5:30,7.5:60,8.5:85,9.5:100,10.5:100};
const W_POS=new Set(['Lleuger','Amb força','Fort','Concentrat','Motivat','Content','Tranquil','Amb ganes']);
let W_CAT_=null;const wcat=w=>{if(!W_CAT_){W_CAT_={};Object.entries(WORDS).forEach(([k,xs])=>xs.forEach(x=>W_CAT_[x[1]]=/cos/.test(k)?'fis':/cap/.test(k)?'psi':null))}return W_CAT_[w]};
function wordScore(f,cat){const ws=(f.words||[]).filter(w=>wcat(w)===cat);if(!ws.length)return null;
 const sc=ws.map(w=>W_POS.has(w)?100:WNEG.has(w)?0:60);return sc.reduce((a,b)=>a+b,0)/sc.length}
const LV5=['','Molt baix','Baix','Normal','Bo','Molt bo'],LVI=['','Gens','Poc','Una mica','Bastant','Molt'];
// [clau, nom, índex, valor 0-100, text del valor]
const BAL_PARTS=[
 ['energia','Energia','fis',f=>s5(f.energia),f=>f.kids?(FACES.k_cos.find(x=>x[2]===f.energia)||[])[1]:FACES.energia[f.energia-1]?.[1]],
 ['musc','Músculs','fis',f=>s5(f.musc),f=>FACES.musc[f.musc-1]?.[1]],
 ['son','Qualitat del son','fis',f=>s5(f.son),f=>f.kids?(FACES.k_son.find(x=>x[2]===f.son)||[])[1]:FACES.son[f.son-1]?.[1]],
 ['son_h','Hores de son','fis',f=>f.son_h?SON_H[f.son_h]??(f.son_h>=9?100:f.son_h>=8?85:f.son_h>=7?60:30):null,f=>f.son_h?(f.son_h<7?'menys de 7 h':f.son_h>10?'més de 10 h':Math.floor(f.son_h)+'-'+Math.ceil(f.son_h)+' h'):''],
 ['pain','Molèsties','fis',f=>f.pain?25:100,f=>f.pain?esc(f.pain):'cap'],
 ['wfis','Com nota el cos','fis',f=>wordScore(f,'fis'),f=>esc((f.words||[]).filter(w=>wcat(w)==='fis').join(', '))],
 ['anim','Ànim','psi',f=>f.kids?null:s5(f.anim),f=>FACES.anim[f.anim-1]?.[1]],
 ['ganes','Ganes d\'entrenar','psi',f=>s5(f.kids?f.anim:f.ganes),f=>f.kids?(FACES.k_ganes.find(x=>x[2]===f.anim)||[])[1]:['','Cap','Poques','Normal','Moltes','A tope'][f.ganes]],
 ['calma','Calma','psi',f=>s5(f.calma),f=>f.kids?({1:'Molt preocupat',3:'Una mica preocupat',5:'Gens preocupat'})[f.calma]:FACES.calma[f.calma-1]?.[1]],
 ['wpsi','Com està el cap','psi',f=>wordScore(f,'psi'),f=>esc((f.words||[]).filter(w=>wcat(w)==='psi').join(', '))]];
const avgOf=a=>{a=a.filter(v=>v!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
function balOf(f){const o={fis:[],psi:[]};BAL_PARTS.forEach(([k,,c,fn])=>{const v=fn(f);if(v!=null)o[c].push(v)});return{fis:avgOf(o.fis),psi:avgOf(o.psi)}}
// Resposta d'un dia i el normal del nedador (21 dies anteriors, mínim 3 respostes)
function balance(fbAll,day){const fb=fbAll.filter(f=>f.kind==='dia').sort((a,b)=>a.day<b.day?-1:1);const f=day?fb.find(x=>x.day===day):fb.at(-1);if(!f)return null;
 const from=new Date(f.day+'T12:00');from.setDate(from.getDate()-21);const fromS=iso(from);
 const prev=fb.filter(x=>x.day<f.day&&x.day>=fromS);const b=balOf(f);
 const norm=prev.length>=3?{fis:avgOf(prev.map(x=>balOf(x).fis)),psi:avgOf(prev.map(x=>balOf(x).psi))}:null;
 const parts=BAL_PARTS.map(([k,n,c,fn,tx])=>{const v=fn(f);if(v==null)return null;const nv=prev.length>=3?avgOf(prev.map(fn)):null;return{k,n,c,v,nv,txt:tx(f)}}).filter(Boolean);
 return{f,b,norm,parts,n:prev.length}}
const trendTxt=(v,n)=>{if(n==null)return'<span class="sub">encara no hi ha prou dies per saber el teu normal</span>';const d=Math.round(v-n);
 return Math.abs(d)<8?'<span class="tr eq">● com el normal</span>':d>0?`<span class="tr up">▲ ${d} per sobre del normal</span>`:`<span class="tr dn">▼ ${-d} per sota del normal</span>`};
function tile(lbl,v,n){const g=GLV(v);const d=n==null?null:Math.round(v-n);return`<div class="bm t-${g[0]}"><b>${lbl}</b><div class="tl"><span class="gc ${g[0]}">${g[1]}</span>${g[2]}</div><span class="sub">${d==null?'Encara no sabem el teu normal':Math.abs(d)<8?'Com de costum':d>0?'Millor que de costum':'Més baix que de costum'}</span></div>`}
function meter(lbl,v,n,col){return`<div class="bm"><div class="bm-h"><b>${lbl}</b><span class="bm-v">${Math.round(v)}</span></div><div class="bm-bar"><i style="width:${v}%;background:${col}"></i>${n!=null?`<s style="left:${n}%" title="El teu normal"></s>`:''}</div>${trendTxt(v,n)}</div>`}
// Què ha pesat més: parts per sota del normal o baixes
function influences(B){return B.parts.map(p=>({...p,d:p.nv!=null?p.v-p.nv:p.v-60})).filter(p=>p.d<=-15||p.v<=35).sort((a,b)=>a.d-b.d).slice(0,3)}
function balHTML(B,who){if(!B)return'';const me=who==='me';const fis=B.b.fis,psi=B.b.psi;
 if(me&&S.kids){const face=v=>v==null?'':v>=70?'😄':v>=50?'🙂':v>=35?'😐':'😕';const how=(v,n,a,b,c)=>v==null?'':n==null?'':v<n-15?a:v>n+8?b:c;
  return`<div class="bal kid"><h2>Com estàs ${B.f.day===iso(new Date())?'avui':'el '+dShort(B.f.day)}</h2><div class="bal-g">
   ${fis!=null?`<div class="bm"><div class="kf">${face(fis)}</div><b>El cos</b><p class="sub">${how(fis,B.norm&&B.norm.fis,'Més cansat que de costum','Millor que de costum','Com sempre')}</p></div>`:''}
   ${psi!=null?`<div class="bm"><div class="kf">${face(psi)}</div><b>Per dins</b><p class="sub">${how(psi,B.norm&&B.norm.psi,'Una mica més trist o preocupat que de costum','Més content que de costum','Com sempre')}</p></div>`:''}</div>
   ${psi!=null&&B.norm&&psi<B.norm.psi-15?'<p class="sub" style="margin:8px 0 0">Si alguna cosa et preocupa, explica-ho a l\'entrenador o a casa. 💙</p>':''}</div>`}
 const inf=influences(B);const lowPsi=psi!=null&&(psi<40||(B.norm&&psi<B.norm.psi-15));
 return`<div class="bal"><h2>${me?'El teu balanç':'Balanç'} · ${B.f.day===iso(new Date())?'avui':dShort(B.f.day)}</h2>
  <div class="bal-g">${fis!=null?tile('💪 Físic',fis,B.norm&&B.norm.fis):''}${psi!=null?tile('🧠 Psicològic',psi,B.norm&&B.norm.psi):''}</div>
  ${inf.length?`<p class="sub" style="margin:8px 0 0"><b>Què hi ha pesat:</b> ${inf.map(p=>`${p.n.toLowerCase()} (${p.txt||'—'})`).join(' · ')}</p>`:B.norm?'<p class="sub" style="margin:8px 0 0">Res fora del normal.</p>':''}
  ${me&&lowPsi?'<p class="sub" style="margin:6px 0 0">Si et ve de gust, parla-ho amb l\'entrenador o amb algú de confiança.</p>':''}
</div>`}
function renderMyBal(){const el=$('myBal');if(el)el.innerHTML=balHTML(balance(S.fb),'me')}
// Càrrega de l'entrenament (duresa × minuts, mètode sRPE de Foster) per setmanes
function loadWeeks(fbAll,n=6){const out=[];const now=new Date();const dow=(now.getDay()+6)%7;const mon=new Date(now);mon.setDate(now.getDate()-dow);
 for(let i=n-1;i>=0;i--){const a=new Date(mon);a.setDate(mon.getDate()-7*i);const b=new Date(a);b.setDate(a.getDate()+7);const A=iso(a),Bd=iso(b);
  const fs=fbAll.filter(f=>f.kind==='dia'&&f.day>=A&&f.day<Bd&&f.rpe&&f.minuts);out.push({w:A,load:fs.reduce((s,f)=>s+f.rpe*f.minuts,0),n:fs.length})}return out}
function loadHTML(fbAll){const ws=loadWeeks(fbAll);if(!ws.some(w=>w.n))return'<p class="sub">Encara no hi ha dades de durada per calcular la càrrega.</p>';
 const mx=Math.max(...ws.map(w=>w.load),1);const cur=ws.at(-1),prev=ws.slice(-4,-1).filter(w=>w.n);const base=prev.length?prev.reduce((s,w)=>s+w.load,0)/prev.length:null;const r=base?cur.load/base:null;
 return`<div class="loadb">${ws.map(w=>`<div><i style="height:${w.load/mx*100}%"></i><span>${dShort(w.w)}</span><b>${w.load||''}</b></div>`).join('')}</div>
  <p class="sub">Càrrega = duresa (1-10) × minuts, sumada per setmana.${r?` Aquesta setmana va a <b>×${r.toFixed(2).replace('.',',')}</b> respecte a la mitjana de les 3 anteriors${r>1.5?' <b style="color:var(--warn)">(pujada brusca: vigila la fatiga i les molèsties)</b>':r<0.6&&cur.n>=2?' (setmana més suau)':''}.`:''}</p>`}

// Graella de colors: una fila per pregunta, una columna per dia. Verd = bé, groc = regular, vermell = a vigilar.
const GLV=v=>v==null?null:v>=70?['ok','✓','Bé']:v>=45?['mid','~','Regular']:['low','!','A vigilar'];
const kEmo=(k,v)=>(FACES[k].find(x=>x[2]===v)||[])[0]||'';
function gridHTML(fbAll,kids,id){const fb=fbAll.filter(f=>f.kind==='dia').sort((a,b)=>a.day<b.day?-1:1).slice(-8);
 if(!fb.length)return'<p class="empty">Encara no hi ha respostes.</p>';const P=Object.fromEntries(BAL_PARTS.map(p=>[p[0],p]));
 const rows=kids?[['g','💪 El cos'],['energia','Cos',f=>kEmo('k_cos',f.energia)],['son','Son',f=>kEmo('k_son',f.son)],['pain','Molèsties',f=>f.pain?'🤕':''],['fis','Resum'],
   ['g','🧠 Per dins'],['ganes','Ganes',f=>kEmo('k_ganes',f.anim)],['calma','Preocupat',f=>f.calma?kEmo('k_pre',f.calma):''],['psi','Resum']]
  :[['g','💪 El cos'],['energia','Energia'],['musc','Músculs'],['son','Son'],['son_h','Hores son'],['pain','Molèsties'],['fis','Resum'],
   ['g','🧠 El cap'],['anim','Ànim'],['ganes','Ganes'],['calma','Calma'],['psi','Resum'],['g','🏊 Entrenament'],['rpe','Duresa']];
 const head=`<tr><th></th>${fb.map(f=>{const d=new Date(f.day+'T12:00');return`<th>${['dl','dt','dc','dj','dv','ds','dg'][(d.getDay()+6)%7]}<br>${d.getDate()}</th>`}).join('')}</tr>`;
 const body=rows.map(r=>{if(r[0]==='g')return`<tr class="gh"><td colspan="${fb.length+1}">${r[1]}</td></tr>`;
  const sum=r[0]==='fis'||r[0]==='psi';
  return`<tr class="${sum?'gs':''}"><td>${r[1]}</td>${fb.map(f=>{let v,txt,cls,ans;
   if(r[0]==='rpe'){v=f.rpe;return`<td><span class="gc rpe" style="--a:${(v||0)/10}" data-t="${dShort(f.day)} · Duresa: ${v||'—'}/10${f.minuts?' · '+f.minuts+' min':''}">${v||''}</span></td>`}
   if(sum){v=balOf(f)[r[0]];ans=v==null?'':GLV(v)[2]}else{const p=P[r[0]];v=p[3](f);ans=p[4](f)||''}
   const g=GLV(v);if(!g)return'<td><span class="gc none">·</span></td>';
   txt=r[2]?r[2](f):g[1];if(r[0]==='pain'&&!f.pain)txt=kids?'':'✓';
   return`<td><span class="gc ${g[0]}" data-t="${dShort(f.day)} · ${esc(r[1])}: ${ans||g[2]}">${txt}</span></td>`}).join('')}</tr>`}).join('');
 return`<div class="gridw"><table class="fgrid">${head}${body}</table></div><p class="gtip sub" id="${id}">Toca una casella per veure la resposta.</p>
  <div class="glegend"><span><i class="gc ok">✓</i>Bé</span><span><i class="gc mid">~</i>Regular</span><span><i class="gc low">!</i>A vigilar</span></div>`}
document.addEventListener('click',e=>{const c=e.target.closest('.fgrid [data-t]');if(!c)return;const t=c.closest('.gridw').nextElementSibling;if(t)t.textContent=c.dataset.t});

// Nereu dins «Com estàs»: preguntes curtes que proposen paraules. No envia res enlloc i no tria per ningú: el nedador decideix.
const NF={
 g:[{q:'Amb què vols que t\'ajudi?',o:[['💪','Com tinc el cos',0,'cos'],['🧠','Com tinc el cap',0,'cap'],['🔄','Amb tot',0,'tot']]}],
 cos:[{q:'Com notaves les cames a l\'aigua?',o:[['🪶','Lleugeres i ràpides',[['cos','Lleuger']]],['💪','Amb força per empènyer',[['cos','Amb força']]],['🙂','Normals',[['cos','Normal']]],['🧱','Pesades, costava moure-les',[['cos','Cames pesades']]]]},
  {q:'I els braços?',o:[['🙂','Bé',[]],['🪨','Durs o cansats des del principi',[['cos','Braços carregats']]],['⏱','Cansats només al final',[],'És normal després d\'una sèrie dura.']]},
  {q:'Si et toques les cuixes o les espatlles, fa mal?',o:[['🙂','No',[]],['😣','Sí, com si fos d\'un entrenament d\'abans',[['cos','Agulletes']]]]},
  {q:'Et costava respirar o estirar-te?',o:[['🙂','No',[]],['😮‍💨','M\'ofegava abans del normal',[['cos','Em falta l\'aire']]],['🧊','Em sentia rígid',[['cos','Encarcarat']]]]}],
 cap:[{q:'Durant l\'entrenament, on tenies el cap?',o:[['🎯','En el que fèiem',[['cap','Concentrat']]],['💭','En una cosa que em preocupa',[['cap','Preocupat']]],['🏁','En una competició que s\'acosta',[['cap','Nerviós']]],['😶','Enlloc, no em venia de gust',[['cap','Avorrit']]]]},
  {q:'Quan alguna cosa no sortia bé, què senties?',o:[['😌','Calma, ja sortirà',[['cap','Tranquil']]],['😤','Ràbia amb mi mateix',[['cap','Frustrat']]],['😠','Enfadat amb algú',[['cap','Enfadat']]],['🙌','Tot ha sortit bé',[['cap','Content']]]]},
  {q:'I ara mateix, com estàs?',o:[['😊','Content',[['cap','Content']]],['🚀','Amb ganes de millorar',[['cap','Motivat']]],['😢','Trist',[['cap','Trist']]],['🌀','Amb massa coses al cap',[['cap','Estressat']]]]},
  {q:'Si alguna cosa t\'ha pesat, saps d\'on ve?',neg:1,o:[['📚','Escola o exàmens',[['why','Escola o exàmens']]],['😴','He dormit poc',[['why','He dormit poc']]],['🏊','Molts entrenaments seguits',[['why','Molts entrenaments seguits']]],['🏠','Coses de casa o d\'amics',[['why','Coses de casa o d\'amics']]],['🤷','No ho sé',[['why','No ho sé']]]]}],
 kid:[{q:'Com anaven les cames a l\'aigua?',o:[['🪶','Lleugeres',[['kcos','Lleuger']]],['💪','Fortes',[['kcos','Fort']]],['🧱','Pesades',[['kcos','Cames pesades']]]]},
  {q:'Et cansaves de respirar?',o:[['🙂','No',[]],['😮‍💨','Sí, molt aviat',[['kcos','Em falta l\'aire']]]]},
  {q:'Et fa mal alguna part del cos?',o:[['🙂','No',[]],['🤕','Sí',[['kcos','Em fa mal alguna cosa']],'A sota pots dir on.']]},
  {q:'I per dins, com estaves?',o:[['😊','Content',[['kcap','Content']]],['🤩','Amb moltes ganes',[['kcap','Amb ganes']]],['😬','Nerviós',[['kcap','Nerviós']]],['😢','Trist',[['kcap','Trist']]],['😠','Enfadat',[['kcap','Enfadat']]],['🥱','Avorrit',[['kcap','Avorrit']]]]}]};
let NV={steps:[],i:0,picked:[],note:''};
function nereuOpen(){NV={steps:S.kids?NF.kid.slice():NF.g.slice(),i:0,picked:[],hist:[]};nereuPaint();const d=$('nereu');if(!d.open)d.showModal()}
function nereuPaint(){const st=NV.steps[NV.i];const b=$('nrBody');
 if(!st){const ws=[...new Map(NV.picked.map(x=>[x.join('|'),x])).values()];
  b.innerHTML=`<div class="nr-say">${ws.length?'Potser aquestes paraules expliquen com estàs. <b>Toca només les que siguin certes</b>:':'D\'acord! Si vols, tria les paraules tu mateix al qüestionari.'}</div>
   <div class="chips wrap">${ws.map(([k,w])=>{const d=(WORDS[k].find(x=>x[1]===w)||[]);return`<button type="button" class="chip" aria-pressed="false" data-nk="${k}" data-nw="${esc(w)}">${d[0]?d[0]+' ':''}${esc(w)}</button>`}).join('')}</div>
   <p class="sub" id="nrDef"></p>
   <div class="row" style="margin-top:10px">${ws.length?'<button class="btn main" id="nrOk">Posa-les al qüestionari</button>':''}<button class="btn" id="nrClose">${ws.length?'Cap d\'aquestes':'Tanca'}</button></div>`;
  $('nrDots').innerHTML='';return}
 $('nrDots').innerHTML=NV.steps.map((_,j)=>`<i class="${j<NV.i?'d':j===NV.i?'c':''}"></i>`).join('');
 b.innerHTML=`<div class="nr-say">${esc(st.q)}</div><div class="nr-opts">${st.o.map((o,j)=>`<button type="button" class="nr-o" data-no="${j}"><span>${o[0]}</span>${esc(o[1])}</button>`).join('')}<button type="button" class="nr-o skip" data-no="-1"><span>⏭</span>No ho sé / salta</button></div>
  ${NV.i?'<button class="linkb" id="nrBack">‹ Enrere</button>':''}`}
document.addEventListener('click',e=>{if(!$('nereu')||!$('nereu').open&&!e.target.closest('[data-nereu]'))return;
 if(e.target.closest('[data-nereu]')){nereuOpen();return}
 const o=e.target.closest('.nr-o');if(o){const st=NV.steps[NV.i],j=+o.dataset.no;NV.hist.push(NV.picked.length);
  if(j>=0){const op=st.o[j];if(op[3]){NV.steps=op[3]==='tot'?NF.cos.concat(NF.cap):NF[op[3]].slice();NV.i=0;NV.hist=[];nereuPaint();return}NV.picked.push(...op[2])}
  NV.i++;// la pregunta del «per què» només surt si ha triat alguna paraula que cal vigilar
  while(NV.steps[NV.i]&&NV.steps[NV.i].neg&&!NV.picked.some(([k,w])=>WNEG.has(w)))NV.i++;nereuPaint();return}
 if(e.target.id==='nrBack'){NV.i--;while(NV.i>0&&NV.steps[NV.i].neg&&!NV.picked.some(([k,w])=>WNEG.has(w)))NV.i--;NV.picked.length=NV.hist.pop()||0;nereuPaint();return}
 const c=e.target.closest('[data-nw]');if(c){const on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',on);const d=(WORDS[c.dataset.nk].find(x=>x[1]===c.dataset.nw)||[]);$('nrDef').innerHTML=on&&d[2]?`<b>${esc(d[1])}:</b> ${esc(d[2])}`:'';return}
 if(e.target.id==='nrOk'){let n=0;document.querySelectorAll('#nrBody [data-nw][aria-pressed=true]').forEach(c=>{const btn=document.querySelector(`.words[data-w="${c.dataset.nk}"] [data-word="${CSS.escape(c.dataset.nw)}"]`);if(btn&&btn.getAttribute('aria-pressed')!=='true'){btn.click();n++}});
  $('nereu').close();toast(n?`${n} ${n===1?'paraula afegida':'paraules afegides'}. Revisa-les abans d'enviar.`:'Cap paraula afegida');return}
 if(e.target.id==='nrClose'||e.target.id==='nrX'){$('nereu').close()}});

// ══ LA FITXA (perfil) ══
// La mateixa fitxa per al nedador (llegeix my_profile) i per a l'entrenador (n'edita la tècnica, els objectius i els assoliments).
const DIES=['Dl','Dt','Dc','Dj','Dv','Ds','Dg'],MES_=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
const dLlarg=d=>`${+d.slice(8)} ${/^[ao]/.test(MES_[+d.slice(5,7)-1])?'d’':'de '}${MES_[+d.slice(5,7)-1]}`,dAny=d=>dLlarg(d)+' '+d.slice(0,4);
const NIVELL=['Començant','En procés','Assolit'],AMBITS=['Crol','Esquena','Braça','Papallona','Estils','Viratges','Sortida','Subaquàtic','Respiració'];
const JUST_COMPTA=true;// igual que a CNE Piscina: les justificades compten en el percentatge
const FAN=typeof FAN_SNAPSHOT!=='undefined'?FAN_SNAPSHOT.events||[]:[];
let FX=null;const fxObert={};
// F: {k, nom, any, sexe, gran, coach, marks, goals, prof, plan, dt (esborrany de tècnica)}
const fxPrimer=F=>esc(F.nom.split(' ')[0]);
const fxEvs=F=>{const n=new Map();F.marks.forEach(m=>n.set(m.ev,(n.get(m.ev)||0)+1));return[...n].sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
// Totes les proves, primer les que ja ha nedat. Un objectiu es pot posar en una prova futura: no cal cap marca, i no se n'inventa cap.
const TOTES_PROVES=['Lliure','Esquena','Braça','Papallona','Estils'].flatMap(st=>({Lliure:[50,100,200,400,800,1500],Estils:[100,200,400]}[st]||[50,100,200]).map(d=>evName(d,st)));
const fxTotes=F=>{const a=fxEvs(F);return[...a,...TOTES_PROVES.filter(x=>!a.includes(x))]};
const fxBest=(F,ev)=>F.marks.filter(m=>m.ev===ev).reduce((b,m)=>!b||m.t<b.t?m:b,null);
// Millora: baixa una marca anterior de la mateixa prova (la primera vegada que neda una prova no compta).
const fxMillores=F=>F.marks.filter(m=>{const a=F.marks.filter(o=>o.ev===m.ev&&o.d<m.d);return a.length&&a.every(o=>m.t<o.t)});
function renderFitxa(){const p=S.me,sw=SWIM[p.swimmer_id];
 FX={k:p.swimmer_id,nom:p.name,any:sw?.year||S.sync?.year||null,sexe:sw?.sex||'',gran:!S.kids,coach:false,marks:S.marks,goals:S.goals,prof:S.prof||{},plan:S.sync?.plan||[],ev:FX&&!FX.coach?FX.ev:null};fxPinta()}
// El nedador ja no té una fitxa a part: cada peça va a la seva pestanya (Progrés i Competicions). L'entrenador la veu sencera com abans.
function fxPinta(){const F=FX;if(!F)return;if(!fxEvs(F).includes(F.ev))F.ev=fxEvs(F)[0]||null;
 if(!F.coach){$('pgFut').innerHTML=fxFutur(F);$('pg-tec').innerHTML=fxTecnica(F);$('pg-ass').innerHTML=fxAssolits(F);$('pg-ent').innerHTML=fxEntrenos(F);$('cmPrefs').innerHTML=fxCompes(F)+(S.nivell<2?fxMaleta():'');pgOfi();return}
 const el=$('swFitxa');if(!el)return;
 const parts=F.coach?[...(F.prof.dv?[fxDesenv]:[]),fxMarques,fxClassif,fxEntrenos,fxTecnica,fxCompes,fxAssolits]:F.gran?[fxMarques,fxClassif,fxEntrenos,fxTecnica,fxCompes,fxAssolits]:[fxAssolits,fxTecnica,fxMarques,fxCompes,fxEntrenos];
 el.innerHTML=parts.map(f=>f(F)).join('');fxChart()}
// Mínimes oficials i classificacions: a part de les marques personals, plegades, i des del nivell 3 (Progrés).
function pgOfi(){const el=$('pgOfi');if(!el)return;const F=FX;if(!F||F.coach||!S.minimes||!S.ev){el.innerHTML='';return}
 const b=fxBest(F,S.ev),mn=b&&fxMinima(F,b),cl=fxClassif(F);
 el.innerHTML=(mn?`<div class="card"><details class="fx-min"><summary>Mínima oficial · ${esc(S.ev)}</summary><p class="sub">${esc(mn.nom)}${mn.date!=='9'?` (${dAny(mn.date)})`:''}: <strong>${fmt(mn.t)}</strong>.${mn.prev?` La temporada passada, a la mateixa edat, era ${fmt(mn.prev)} (orientativa).`:''}</p><p class="sub">És un criteri de la federació per entrar al campionat, no el teu objectiu.</p></details></div>`:'')+(cl?`<details class="card fx-ofi"><summary><b>Classificacions</b> <span class="sub">· campionats</span></summary>${cl.replace(/^<section class="card" id="fxCl">/,'<div>').replace(/<\/section>$/,'</div>')}</details>`:'')}
// Nivell 1: per competir, el que cal portar. Les proves les tria l'entrenador amb la família.
const fxMaleta=()=>`<section class="card"><h2>El dia de la competició</h2><ul class="list"><li><span>🩱 Banyador, casquet i ulleres (i unes de recanvi)</span></li><li><span>🩴 Xancletes, tovallola i barnús</span></li><li><span>💧 Aigua i alguna cosa per menjar</span></li><li><span>🙋 Escolta l’entrenador i passa-t’ho bé!</span></li></ul></section>`;

// Mínima de la pròxima competició catalana o espanyola de la seva categoria, si no és massa lluny de la seva marca.
function fxMinima(F,m){if(!F.gran||!F.any||!F.sexe||typeof MINIMES_DATA!=='object'||!m?.st)return null;const td=iso(new Date()),c=category(F.any),t=[];
 for(const s of MINIMES_DATA.sets){if(s.cat!==c||s.date&&s.date<td)continue;const r=s.times[m.p50?'50':'25']?.[m.dist+'|'+m.st];if(!r)continue;
  const v=s.cols.map((q,i)=>q.sex===F.sexe&&q.ranges.some(([a,b])=>F.any>=a&&F.any<=b)?r[i]:null).filter(x=>x!=null);const pr=s.prev?.times[m.p50?'50':'25']?.[m.dist+'|'+m.st];if(v.length){const M=Math.max(...v);t.push({t:M,prev:pr?.[r.indexOf(M)]??null,nom:s.name,date:s.date||'9'})}}
 return t.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:b.t-a.t).find(x=>x.t>=m.t*.85)||null}
// Objectius que el nedador s'ha posat en proves que encara no ha nedat.
function fxFutur(F){if(!F.gran)return'';const l=Object.keys(F.goals).filter(ev=>!fxBest(F,ev)),q=TOTES_PROVES.filter(x=>!fxBest(F,x)&&!F.goals[x]);if(F.coach&&!l.length)return'';
 return`<section class="card" id="fxFu"><h2>Proves futures</h2>${l.length?`<ul class="list">${l.map(ev=>`<li><span><strong>${esc(ev)}</strong><br><span class="sub">Objectiu ${fmt(F.goals[ev])} · encara sense marca</span></span>${F.coach?'':`<button class="btn" data-fxfut="${esc(ev)}">Treu-lo</button>`}</li>`).join('')}</ul>`:''}${F.coach||!q.length?'':`<details${l.length?'':' open'}><summary>Posa’t un objectiu en una prova nova</summary><label class="q" for="fuEv">Prova</label><select class="f" id="fuEv">${q.map(x=>`<option>${esc(x)}</option>`).join('')}</select><label class="q" for="fuT">Temps</label><div class="goal" style="margin-top:0"><input type="text" id="fuT" autocomplete="off" placeholder="El temps que vols fer"><button class="btn goldb" data-fxfut="">Desa</button></div><p class="sub" id="fuM" role="status">No cal que l’hagis nedat mai. Quan hi facis una marca, la veuràs aquí.</p></details>`}</section>`}
function fxMarques(F){const E=fxEvs(F);if(!E.length)return '<section class="card"><h2>Marques</h2><p class="sub">Encara no hi ha marques. Quan nedi una competició de la FAN, sortiran aquí soles.</p></section>'.replace('nedi',F.coach?'nedi':'nedis')+fxFutur(F);
 const ms=F.marks.filter(m=>m.ev===F.ev),b=fxBest(F,F.ev),d=ms[0].t-b.t,g=F.goals[F.ev],mn=fxMinima(F,b);F.mn=mn;
 return `<section class="card"><h2>Marques</h2><div class="chips" role="group" aria-label="Prova">${E.map(x=>`<button class="chip" data-fxev="${esc(x)}" aria-pressed="${x===F.ev}">${esc(x)}</button>`).join('')}</div>
 <div class="big"><b>${fmt(b.t)}</b><span class="pill gold">★ Millor marca</span></div><p class="sub">${dAny(b.d)}, ${esc(b.comp)}</p>${d>0?`<p style="margin:8px 0 0">${F.coach?`Ha baixat ${fmt(d)} segons des de la primera marca.`:F.gran?`Has baixat ${fmt(d)} segons des de la primera marca.`:`Ja nedes ${fmt(d)} segons més ràpid que el primer dia.`}</p>`:''}
 <div class="chart"><svg id="fxCh" role="img" aria-label="Evolució de ${esc(F.ev)}: de ${fmt(ms[0].t)} a ${fmt(b.t)}"></svg><div class="tip" id="fxTip"></div></div>
 <div class="legend"><span><i style="background:var(--s1)"></i>${F.coach?'Marques':'Les teves marques'}</span>${g&&F.gran?'<span><i class="d"></i>Objectiu</span>':''}</div>
 ${F.gran?F.coach?`<p style="margin:10px 0 0">${g?`Objectiu del nedador: <strong>${fmt(g)}</strong>${b.t>g?`, li falten ${fmt(b.t-g)} segons`:', aconseguit'}.`:'Encara no s’ha posat cap objectiu en aquesta prova.'}</p>`
  :`<label class="q" for="fxGoal">El teu objectiu en ${esc(F.ev)}</label><div class="goal" style="margin-top:0"><input type="text" id="fxGoal" autocomplete="off" placeholder="El temps que vols fer" value="${g?fmt(g):''}"><button class="btn goldb" data-fxgoal>Desa</button></div><p class="sub" id="fxGoalM" role="status">${g?(b.t<=g?'Objectiu aconseguit! Ja en pots posar un de nou.':`Et falten ${fmt(b.t-g)} segons.`):'Encara no n’has posat cap.'}</p>`:''}
 ${mn?`<details class="fx-min"><summary>Mínima oficial</summary><p class="sub">${esc(mn.nom)}${mn.date!=='9'?` (${dAny(mn.date)})`:''}: <strong>${fmt(mn.t)}</strong>.${mn.prev?` La temporada passada, a la mateixa edat, era ${fmt(mn.prev)} (orientativa).`:''}</p><p class="sub">És un criteri de la federació per entrar al campionat, no ${F.coach?'l’objectiu del nedador':'el teu objectiu'}.</p></details>`:''}
 <details><summary>Totes les marques</summary><table><thead><tr><th>Dia</th><th>Competició</th><th class="n">Temps</th></tr></thead><tbody>${ms.slice().reverse().map(m=>`<tr><td>${dLabel(m.d)}</td><td>${esc(m.comp)}</td><td class="n">${fmt(m.t)}${m===b?' ★':''}</td></tr>`).join('')}</tbody></table></details></section>${fxFutur(F)}`}
// Classificacions: els pròxims campionats de la seva categoria. El nedador només veu les proves on té el temps o és a menys d'un 5 %.
function fxClassif(F){if(!F.gran||!F.any||!F.sexe||typeof MINIMES_DATA!=='object')return'';const td=iso(new Date()),c=category(F.any),ms=F.marks.filter(m=>m.st).map(m=>({d:m.dist,st:m.st,pool:m.p50?'50':'25',t:m.t,date:m.d})),et=F.coach?'li':'et',Et=F.coach?'Li':'Et';
 const L=MINIMES_DATA.sets.filter(s=>s.cat===c&&CLASSIF.fase(s,td)==='obert').sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:1).map(s=>({s,f:(CLASSIF.mira(s,{year:F.any,sex:F.sexe},ms)?.files||[]).filter(x=>x.estat==='ok'||x.estat==='data'||x.r<=1.05)})).filter(x=>x.f.length);
 if(!L.length)return'';const E={ok:['ok','✓ '+(F.coach?'Té':'Tens')+' el temps'],data:['data','↻ Cal repetir-la'],prop:['prop','~ A prop'],lluny:['','Hi treballem']};
 return`<section class="card" id="fxCl"><h2>Classificacions</h2><p class="sub">Campionats on ${F.coach?'té':'tens'} el temps o hi ${F.coach?'és':'ets'} a prop.</p>${L.map(({s,f})=>{const q=CLASSIF.dies(td,s.to);return`<div class="fx-cm"><h3>${esc(s.name)}</h3><p class="sub">${s.date?dAny(s.date)+'. ':''}${q===0?'Avui és l’últim dia':q===1?'Queda 1 dia':`Queden ${q} dies`} per fer la marca.</p>${f.slice(0,4).map(x=>`<div class="fx-cl"><div><strong>${esc(evName(x.d,x.st)+(x.pool==='50'?' (P50)':''))}</strong><span class="fx-e ${E[x.estat][0]}">${E[x.estat][1]}</span></div><p class="sub">${F.coach?'La seva':'La teva'} marca ${fmt(x.t)}, mínima ${fmt(x.min)}. ${x.estat==='ok'?'Aquesta marca compta.':x.estat==='data'?`És del ${dAny(x.date)}, fora de les dates que compten.`:`${Et} falten ${fmt(x.falta)} s.`}</p></div>`).join('')}</div>`}).join('')}<p class="sub" style="margin-top:10px">Tenir el temps no és estar inscrit: també cal la llicència. ${F.coach?'La pots marcar a CNE Piscina.':'Parla-ho amb l’entrenador.'}</p></section>`}
function fxChart(){const s=$('fxCh');if(!s||!s.clientWidth)return;const F=FX,ms=F.marks.filter(m=>m.ev===F.ev),b=fxBest(F,F.ev),g=F.gran?F.goals[F.ev]:null,W=s.clientWidth,H=250,L=54,R=16,A=18,B=30,T=d=>Date.parse(d+'T12:00');
 const ts=ms.map(m=>m.t).concat(g||[]);let lo=Math.min(...ts),hi=Math.max(...ts);const pd=(hi-lo)*.12||1;lo-=pd;hi+=pd;
 const a=T(ms[0].d),z=T(ms.at(-1).d),X=d=>L+(z>a?(T(d)-a)/(z-a):.5)*(W-L-R),Y=t=>A+(t-lo)/(hi-lo)*(H-A-B),pt=ms.map(m=>[X(m.d),Y(m.t),m]);// més ràpid a dalt, com a la pestanya Marques
 const curt=hi-lo<4?fmt:t=>fmt(t).split(',')[0],ln=[[g,'var(--gold-ink)','8 5']].filter(x=>x[0]);// la mínima oficial va a part, mai dins el gràfic personal
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 s.innerHTML=[0,1,2,3].map(i=>lo+(hi-lo)*(i+.5)/4).map(t=>`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/>${ln.some(q=>Math.abs(Y(q[0])-Y(t))<15)?'':`<text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${curt(t)}</text>`}`).join('')
 +ln.map(([t,c,d],i)=>`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="${c}" stroke-width="2.5" stroke-dasharray="${d}"/>${ln.slice(0,i).some(q=>Math.abs(Y(q[0])-Y(t))<15)?'':`<text x="${L-6}" y="${Y(t)+4}" text-anchor="end" style="fill:var(--ink);font-weight:700">${curt(t)}</text>`}`).join('')
 +`<polyline points="${pt.map(q=>q[0]+','+q[1]).join(' ')}" fill="none" stroke="var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>`+pt.map(([x,y,m])=>`<circle cx="${x}" cy="${y}" r="${m===b?7:5}" fill="${m===b?'var(--gold)':'var(--s1)'}" stroke="var(--card)" stroke-width="2"/>`).join('')
 +(ms.length>1?`<text x="${L}" y="${H-8}">${dLabel(ms[0].d)}</text>`:'')+`<text x="${ms.length>1?W-R:pt[0][0]}" y="${H-8}" text-anchor="${ms.length>1?'end':'middle'}">${dLabel(ms.at(-1).d)}</text>`;
 const veu=e=>{const x=e.clientX-s.getBoundingClientRect().left,q=pt.reduce((u,v)=>Math.abs(v[0]-x)<Math.abs(u[0]-x)?v:u),t=$('fxTip');t.innerHTML=`<b>${fmt(q[2].t)}</b><br>${dAny(q[2].d)}<br>${esc(q[2].comp)}`;t.style.opacity=1;t.style.transform='none';t.style.left=Math.max(0,Math.min(W-t.offsetWidth,q[0]-t.offsetWidth/2))+'px';t.style.top=(q[1]>110?q[1]-86:q[1]+16)+'px'};
 s.onpointermove=s.onpointerdown=veu;s.onpointerleave=()=>$('fxTip').style.opacity=0}
new ResizeObserver(()=>{if(FX&&$('fxCh'))fxChart()}).observe(document.querySelector('main'));

// Entrenaments: els calculs són els mateixos que fa CNE Piscina (shared/assist.js).
function fxSessions(F,from,to){const me=F.k,gs=(F.prof.grups||[]).map(g=>({id:g.id,name:g.name,sched:g.sched,members:[{k:me,...(g.days?{days:g.days}:{})}]})),recs={};
 for(const x of F.prof.sessions||[]){if(x.d<from||x.d>to)continue;if(!gs.some(g=>g.id===x.g))gs.push({id:x.g,name:'',sched:[],members:[]});recs[x.id]={...x,l:x.s?{[me]:{s:x.s,x:x.x}}:{}}}
 return ASSIST.sessions(gs,recs,from,to)}
const fxKm=F=>(F.prof.sessions||[]).filter(x=>x.done&&x.s==='p'&&x.m).reduce((a,x)=>a+x.m,0)/1000;
function fxDia(F,ss,now){let c='-';for(const s of ss){const m=s.r?.l[F.k];const q=!s.r?(ASSIST.due(s.g,s.d).length&&ASSIST.started(s,now)?'q':'-'):!s.r.done||!m?'-':m.s==='p'?(m.x?'x':'p'):m.s;if('pxajq-'.indexOf(q)<'pxajq-'.indexOf(c))c=q}return c}
function fxEntrenos(F){const now=new Date(),td=iso(now),dl=ASSIST.addDays(td,-ASSIST.wd(td)-21),ss=fxSessions(F,dl,td),by={};ss.forEach(s=>(by[s.d]=by[s.d]||[]).push(s));
 const tit=`<section class="card"><h2>Entrenaments</h2>`;if(!(F.prof.sessions||[]).length)return tit+`<p class="sub">Encara no s’ha passat cap llista. ${F.coach?'':'Quan els entrenadors la passin, '}${F.coach?'':'aquí veuràs els dies que has entrenat.'}</p></section>`;
 const cap=ss.some(s=>ASSIST.wd(s.d)>4)?7:5,ds=[];for(let d=dl;d<=ASSIST.addDays(dl,27);d=ASSIST.addDays(d,1))if(ASSIST.wd(d)<cap){const q=d>td?'f':fxDia(F,by[d]||[],now);ds.push([d,!F.coach&&'-aqj'.includes(q)&&(by[d]||[]).some(s=>CONVOCATORIES.competeix(S.conv,S.cinfo,F.k,s))?'c':q])}
 const n=c=>ds.filter(x=>x[1]===c).length,pr=n('p'),to=pr+n('a')+(JUST_COMPTA?n('j'):0),x=n('x'),L={p:'✓',a:'Falta',j:'Justif.',x:'Extra',q:'Pendent',c:'Comp.','-':'',f:''},gran=F.coach;// el nedador, sense percentatge ni faltes
 return tit+`<p class="sub">Les últimes quatre setmanes</p>${gran?`<div class="stat"><div><b>${to?Math.round(pr/to*100)+' %':'—'}</b><span>dels dies que ${F.coach?'li':'et'} toquen</span></div><div><b>${pr}</b><span>${pr===1?'dia entrenat':'dies entrenats'}</span></div><div><b>${x}</b><span>${x===1?'dia extra':'dies extra'}</span></div></div>`:`<p style="margin:6px 0 0">Has vingut a nedar <strong>${pr+x} ${pr+x===1?'dia':'dies'}</strong> les últimes quatre setmanes.</p>`}
 <div class="fx-days" style="grid-template-columns:repeat(${cap},minmax(0,1fr))">${DIES.slice(0,cap).map(d=>`<u>${d}</u>`).join('')}${ds.map(([d,c])=>{const m=!gran&&(c==='a'||c==='j')?'-':c;return `<div class="${'-f'.includes(m)?'':m}"><b>${+d.slice(8)}</b>${L[m]}</div>`}).join('')}</div>${n('q')?'<p class="sub" style="margin-top:10px">Pendent vol dir que encara no s’ha passat llista. No compta com a falta.</p>':''}</section>`}

function fxTecnica(F){const t=F.prof.tecnica,c=F.coach,it=c?F.dt||t?.items||[]:t?.items||[];
 const by=t?`Validat per l’entrenador el ${dAny(t.day)}`:'';if(!c&&!it.length)return `<section class="card"><h2>${F.gran?'Tècnica':'Què estàs aprenent'}</h2><p class="sub">Quan l’entrenador valori la teva tècnica, la veuràs aquí.</p></section>`;
 return `<section class="card"><h2>${F.gran||c?'Tècnica':'Què estàs aprenent'}</h2>${c&&F.dt?'<div class="fx-dr"><strong>Esborrany.</strong> El nedador i la família no el veuen fins que el validis.</div>':by?`<p class="sub">${by}</p>`:'<p class="sub">Encara no hi ha cap valoració. Afegeix-hi dues o tres coses que estigui treballant ara, no més.</p>'}
 ${it.map((x,i)=>`<div class="fx-sk"><div><strong>${esc(x.a)}</strong>${c?`<button class="linkb" data-fxdel="${i}" aria-label="Treu ${esc(x.a)}: ${esc(x.t)}">Treu</button>`:`<span class="${x.l===3?'ok':'sub'}">${x.l===3?'✓ ':''}${NIVELL[x.l-1]}</span>`}</div><div>${esc(x.t)}</div>${c?`<div class="seg" role="group" aria-label="Nivell de ${esc(x.a)}">${NIVELL.map((n,k)=>`<button data-fxlv="${i},${k+1}" aria-pressed="${x.l===k+1}">${n}</button>`).join('')}</div><label class="q" for="fxNx${i}">Següent pas</label><input type="text" id="fxNx${i}" data-fxnx="${i}" maxlength="120" value="${esc(x.nx)}">`:`<div class="fx-lv${x.l===3?' t':''}" aria-hidden="true">${[1,2,3].map(k=>`<i class="${k<=x.l?'on':''}"></i>`).join('')}</div>${x.nx?`<p class="sub">Següent pas: ${esc(x.nx)}</p>`:''}`}</div>`).join('')}
 ${c?`<div class="fx-sk"><label class="q" for="fxA">Afegeix una cosa a treballar</label><select class="f" id="fxA">${AMBITS.map(a=>`<option>${a}</option>`).join('')}</select><div class="goal"><input type="text" id="fxT" maxlength="90" placeholder="Per exemple: colze alt a l’agafada" aria-label="Què treballa"><button class="btn" data-fxadd>Afegeix</button></div></div><button class="btn main fx-w" data-fxval${F.dt?'':' disabled'}>Valida i comparteix</button>`:''}</section>`}

const PF_={v:['La vull','★ '],i:['Igual',''],n:['No','']},fxKey=v=>v.dist+'|'+(v.stroke||v.name),fxProva=v=>v.stroke?evName(v.dist,v.stroke):v.name;
const fxPot=(F,e)=>(e.program?.events||[]).filter(v=>!v.relay&&(v.sex==='X'||!F.sexe||v.sex===F.sexe)&&v.years.some(([a,b])=>(a==null||F.any>=a)&&F.any<=b)).filter((v,i,l)=>l.findIndex(w=>fxKey(w)===fxKey(v))===i);
// Límit de proves de la normativa per a la seva categoria. Si la norma diu a quines jornades s'aplica i no és una d'elles, no se'n diu cap.
function fxLimit(F,e){const f=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),c=f(category(F.any)),j=(e.title.match(/^(\d+)\s*ª/)||[])[1];
 for(const l of e.program?.limits||[]){const[cap,...r]=l.split(':'),t=f(r.join(':'));if(!c||f(cap).slice(0,5)!==c.slice(0,5))continue;const m=t.match(/maxim de (\d+) proves/);if(!m)continue;const js=t.match(/jornad(?:a|es) ([\d, i]+)/);if(js&&!(js[1].match(/\d+/g)||[]).includes(j))continue;return{n:+m[1],sessio:/per sessio/.test(t)}}return null}
const fxProximes=F=>{const td=iso(new Date());return F.any?FAN.filter(e=>(e.end||e.start)>=td&&(F.coach||!(S.conv||[]).some(c=>c.estat==='descartada'&&cvClau(c.ev)===cvClau(e.id)))).map(e=>({e,ev:fxPot(F,e)})).filter(x=>x.ev.length).sort((a,b)=>a.e.start<b.e.start?-1:1).slice(0,4):[]};
function fxCompes(F){const c=F.coach,L=fxProximes(F),td=iso(new Date());if(!L.length)return `<section class="card" id="fxComp"><h2>Pròximes competicions</h2><p class="sub">${F.any?'Quan surti el programa de proves de la pròxima competició, aquí veuràs les que '+(c?'pot':'pots')+' nedar.':'Falta l’any de naixement per saber quines proves pot nedar.'}</p></section>`;
 return `<section class="card" id="fxComp"><h2>Pròximes competicions</h2><p class="sub">${c?`Les preferències que ha marcat ${fxPrimer(F)}.`:F.gran?'Tria què t’agradaria nedar. Pots deixar-ne sense marcar.':'Quines proves t’agradaria nedar? Només marca les que vulguis.'}</p>${c?'':'<p class="sub" style="margin-top:6px"><b>La vull</b>: per sobre de tot. <b>Igual</b>: no et fa res nedar-la. <b>No</b>: prefereixes no nedar-la.</p>'}
 ${L.map(({e,ev},i)=>{const f=pfDe(F.prof,e.id),pf=c?null:F.prof.pf?.[e.id],pc=c?null:F.prof.cal?.[e.id],atur=pc&&pc.estat!=='oberta',cv=pfCanvis(pf,f,pc),n=ev.filter(v=>f[fxKey(v)]).length,lim=fxLimit(F,e),tanca=pc?.fins||e.deadline?.close,tard=tanca?tanca<td:e.start<=td,fo=(F.prof.focus||{})[e.id],pl=F.plan.find(x=>x.ev===e.id&&x.events?.length),dis=tard||atur||S.sense||!c&&!pc?' disabled':'',fora=k=>pc&&!pc.proves.includes(k),noves=pc?pc.proves.filter(k=>!e.program.events.some(v=>fxKey(v)===k)):[];
  return `<div class="fx-cm"${pc?` data-cal="${+pc.versio}"`:''}><h3>${esc(e.title)}</h3><p class="sub">${dLlarg(e.start)}${e.city?', '+esc(e.city):''}</p>${c?`<label class="q" for="fxFo${i}">Objectiu per a aquesta competició</label><input type="text" id="fxFo${i}" data-fxfo="${esc(e.id)}" maxlength="200" placeholder="Per exemple: sortir de cada paret amb cinc batecs" value="${esc(fo||'')}">`:fo?`<div class="note" style="margin-top:6px"><b>El teu objectiu:</b> ${esc(fo)}</div>`:''}${pl?`<p class="sub" style="margin-top:6px">${c?'Previstes':'L’entrenador t’hi ha previst'}: ${esc(pl.events.map(x=>x.name).join(', '))}</p>`:''}
 ${atur?`<p class="fx-dr" role="status">${pc.estat==='ajornada'?'Aquesta competició està <b>ajornada</b>. El que havies marcat es conserva.':'Aquesta competició s’ha <b>cancel·lat</b>.'}</p>`:''}${!atur&&cv.length?`<div class="fx-dr" role="status"><p style="margin:0 0 6px"><b>El programa ha canviat</b> des que ho vas marcar. Repassa-ho:</p>${cv.map(([k,q])=>{const[dist,st]=k.split('|'),t=esc(fxProva(ev.find(v=>fxKey(v)===k)||{dist,stroke:st,name:st}));return`<div class="fx-pv"><div><strong>${t}</strong><small>${q==='fora'?'Ja no surt al programa':'Havies dit: '+PF_[f[k]][0]}</small></div>${q==='fora'?`<button class="btn" data-fxp="${esc(e.id)}~${esc(k)}~${f[k]}"${dis}>Treu-la</button>`:`<button class="btn" data-fxpm="${esc(e.id)}~${esc(k)}"${dis}>Ho mantinc</button>`}</div>`}).join('')}</div>`:''}
 ${c?`<div class="fx-rs">${n?[['v','La vol nedar per sobre de tot'],['i','Li és igual'],['n','Prefereix no nedar-la'],['','Sense marcar']].map(([q,l])=>{const x=ev.filter(v=>(f[fxKey(v)]||'')===q);return x.length?`<div><strong>${l}</strong>${x.map(v=>`<span class="fx-ct ${q}">${q==='v'?'★ ':''}${esc(fxProva(v))}</span>`).join('')}</div>`:''}).join(''):'<p class="sub">Encara no ha marcat res.</p>'}</div>`
 :`<details data-fxo="${esc(e.id)}"${fxObert[e.id]??i===0?' open':''}><summary>Proves que pots nedar: ${ev.length}<span class="pill" style="margin-left:auto">${n?`${n} ${n===1?'marcada':'marcades'}`:tard?'Tancat':'Tria-les'}</span></summary>
 ${ev.map(v=>{const k=fxKey(v),m=fxBest(F,evName(v.dist,v.stroke));return `<div class="fx-pv"><div><strong>${esc(fxProva(v))}</strong><small>${fora(k)?'Ara no surt al programa':m?'Marca '+fmt(m.t):'Sense marca'}</small></div><div class="fx-p3" role="group" aria-label="${esc(fxProva(v))}">${Object.entries(PF_).map(([q,[l,s]])=>`<button class="${q}" data-fxp="${esc(e.id)}~${esc(k)}~${q}" aria-pressed="${f[k]===q}"${fora(k)&&f[k]!==q?' disabled':dis}>${s}${l}</button>`).join('')}</div></div>`}).join('')}
 ${lim&&Object.values(f).filter(q=>q==='v').length>lim.n?`<p class="fx-dr">Has marcat més de ${lim.n} proves amb «La vull». El reglament en permet ${lim.n}${lim.sessio?' per sessió':''}. Quines t’il·lusionen més?</p>`:''}<p class="sub">${lim?`Màxim ${lim.n} proves${lim.sessio?' per sessió':''}. `:''}${noves.length?'Hi ha proves noves al programa. Tanca l’app i torna-la a obrir per veure-les. ':''}${!c&&!pc&&!tard?'Encara no s’hi poden marcar proves: falta que l’entrenador confirmi el programa.':tard?`Les inscripcions ja són tancades.`:tanca?`Ho pots canviar fins ${/^(11|0?1)$/.test(String(+tanca.slice(8)))?'a l’':'al '}${dLlarg(tanca)}${e.deadline?.close===tanca?', quan tanquen les inscripcions':''}.`:'Ho pots canviar fins al dia abans.'}</p></details>`}</div>`}).join('')}
 <p class="sub" style="margin-top:10px">${c?'És una preferència, no una inscripció. També la veus a CNE Piscina, al costat de cada prova.':'Això no t’inscriu: ho decidiu amb l’entrenador, i els relleus també.'}</p></section>`}

const fxMedalla='<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M18 2h12l6 22-10 6zM46 2H34l-6 22 10 6z" fill="var(--s1)" opacity=".9"/><circle cx="32" cy="46" r="21" fill="var(--gold)" stroke="#b98c00" stroke-width="3"/><path d="M19 43c4-4 8-4 13 0s9 4 13 0M19 51c4-4 8-4 13 0s9 4 13 0" fill="none" stroke="#0b2a5b" stroke-width="3.5" stroke-linecap="round"/></svg>';
// Els que dona l'entrenador i la tècnica que ell ha validat com a assolida. Cap medalla automàtica per resultats ni per assistència:
// les millors marques ja surten, descrites, a Marques i Resultats.
function fxLlistaAss(F){const a=(F.prof.assoliments||[]).map(x=>({...x})),t=F.prof.tecnica;(F.prof.objectius||[]).filter(o=>o.status==='assolit').forEach(o=>a.push({t:'Objectiu: '+o.title,d:o.upd||o.agreed}));(t?.items||[]).filter(x=>x.l===3).forEach(x=>a.push({t:x.a+': '+x.t,d:t.day}));
 return a.sort((x,y)=>x.d<y.d?1:-1)}
function fxAssolits(F){const a=fxLlistaAss(F);return `<section class="card"><h2>Assoliments</h2>${a.length?`<div class="fx-md">${a.slice(0,12).map(x=>`<div>${fxMedalla}${esc(x.t)}<small>${dAny(x.d)}</small>${F.coach&&x.id?`<button class="linkb" data-fxadel="${x.id}">Treu</button>`:''}</div>`).join('')}</div>`:`<p class="sub">${F.coach?'Encara no en té cap.':'Aquí sortiran les fites que et reconegui l’entrenador: una tècnica assolida, un hàbit nou, un esforç…'}</p>`}${F.coach?`<label class="q" for="fxAw">Afegeix un assoliment</label><div class="goal" style="margin-top:0"><input type="text" id="fxAw" maxlength="60" placeholder="Per exemple, primer 100 estils"><button class="btn" data-fxaw>Afegeix</button></div>`:''}</section>`}

// ══ FASE 2: objectius acordats, comentaris i com es veu l'app ══
// Cada pas d'un objectiu guarda per separat el que diu el nedador (n) i el que confirma l'entrenador (e). El resultat mesurat surt de les marques.
const dvObj=o=>({id:o.id,kind:o.kind,title:o.title,ev:o.ev,target:o.target==null?null:+o.target,steps:(o.steps||[]).map(({v,...x})=>x),status:o.status,erev:o.estat_rev??o.erev??0,agreed:o.agreed_on||o.agreed,review:o.review_on??o.review??null,upd:(o.updated_at||o.upd||'').slice(0,10)||null});
// n: el que té el servidor. v: el que s'acaba de tocar i encara no ha confirmat.
const dvN=x=>(x.v!==undefined?x.v:x.n)??null;
const PERCEP={si:'Sí',mig:'A vegades',no:'Encara no'},NIV_NOM=['Descobreix','Hàbits','Progrés','Rendiment','Avançat'];
function dvMesura(F,o){if(o.kind!=='resultat')return'';const b=fxBest(F,o.ev);return b?`<p class="sub">Mesurat: ${F.coach?'la seva':'la teva'} millor és <strong>${fmt(b.t)}</strong> (${esc(b.comp)}, ${dLabel(b.d)})${b.t<=o.target?' · <strong>aconseguit</strong>':`, falten ${fmt(b.t-o.target)} s`}.</p>`:`<p class="sub">Encara no hi ha cap marca ${F.coach?'seva':'teva'} en aquesta prova.</p>`}
// Vista del nedador: un objectiu acordat, amb «com ho veus tu» a cada pas.
function dvTarja(F,o){const k=S.kids,ro=S.sense?' disabled':'';
 return `<div class="dv-o"><h3>${esc(o.title)}</h3>${o.kind==='resultat'?`<p style="margin:2px 0 0"><strong>${esc(o.ev)} en ${fmt(o.target)}</strong></p>${dvMesura(F,o)}`:''}
 ${o.steps.length?`<ul class="dv-st">${o.steps.map((x,i)=>`<li><div class="dv-t">${x.e?'<span class="dv-ok" title="Confirmat per l’entrenador">✓</span>':''}${esc(x.t)}</div>${x.e?`<p class="sub">Confirmat per l’entrenador${x.ed?' el '+dLlarg(x.ed):''}</p>`:''}
  <div class="dv-p" role="group" aria-label="${k?'Ho fas?':'Com ho veus tu?'} ${esc(x.t)}"><span class="sub">${k?'Ho fas?':'Com ho veus tu?'}</span>${Object.entries(PERCEP).map(([v,l])=>`<button type="button" data-gp="${o.id},${i},${v}" aria-pressed="${dvN(x)===v}"${ro}>${l}</button>`).join('')}</div></li>`).join('')}</ul>`:''}
 <p class="sub" style="margin-top:6px">Acordat amb l’entrenador el ${dLlarg(o.agreed)}${o.review?` · ho revisareu el ${dLlarg(o.review)}`:''}</p></div>`}
$('v-inici').addEventListener('click',async e=>{const b=e.target.closest('[data-gp]');if(!b||b.disabled)return;const[id,i,v]=b.dataset.gp.split(','),o=(S.prof.objectius||[]).find(x=>x.id===+id);if(!o)return;
 const pas=o.steps[i].id,clau=id+'|'+pas,X=()=>o.steps.find(x=>x.id===pas),nou=dvN(X())===v?null:v;X().v=nou;renderInici();
 enCua(clau,()=>sb.rpc('goal_percep',{p_id:+id,p_pas:pas,p_val:nou,p_rev:X().nr??0}),(error,data)=>{
  if(error)delete X().v;else{const esp=Object.fromEntries(o.steps.map(x=>[x.id,x.v]));o.steps=data.steps.map(x=>CUA.pend[id+'|'+x.id]>0&&esp[x.id]!==undefined?{...x,v:esp[x.id]}:x)}
  renderInici();if(error)return toast(senseXarxa(error)?'Sense connexió: no s’ha desat.':errMsg(error));desaCopia();if(data.result==='conflicte')toast('Això ja s’havia canviat des d’un altre mòbil. Et mostro com ha quedat.')})});
const DV_CANVI='Un altre entrenador l’acabava de canviar. Et mostro com ha quedat.';
// Fitxa de l'entrenador: nivell de l'app, objectius i comentaris.
function fxDesenv(F){const v=F.prof.vista||{},cat=category(F.any),def=NIVELLS[cat]||3,obs=(F.prof.objectius||[]).filter(o=>o.status!=='arxivat'),nt=F.prof.notesAll||[],E=fxTotes(F);
 return `<section class="card" id="fxDv"><h2>Desenvolupament</h2>
 <label class="q" for="dvNiv">Com veu l’app</label><select class="f" id="dvNiv" data-dvniv>${[`<option value=""${v.nivell?'':' selected'}>Segons la categoria: ${def}. ${NIV_NOM[def-1]}</option>`].concat(NIV_NOM.map((n,i)=>`<option value="${i+1}"${v.nivell===i+1?' selected':''}>${i+1}. ${n}</option>`)).join('')}</select>
 <label class="q" for="dvMin">Mínimes oficials</label><select class="f" id="dvMin" data-dvmin><option value=""${v.minimes==null?' selected':''}>Segons el nivell</option><option value="1"${v.minimes===true?' selected':''}>Les veu</option><option value="0"${v.minimes===false?' selected':''}>No les veu</option></select>
 <p class="sub" style="margin-top:6px">La categoria només és un punt de partida: no diu què sap fer. Canvia el nivell segons el que entén i el que li serveix.</p>
 <h3 style="margin-top:16px">Objectius acordats</h3>${obs.length?obs.map(o=>`<div class="dv-o${o.status==='assolit'?' fet':''}"><div class="dv-cap"><strong>${esc(o.title)}</strong><span class="pill">${o.kind==='proces'?'Procés':'Resultat'}${o.status==='assolit'?' · assolit':''}</span></div>
  ${o.kind==='resultat'?`<p style="margin:2px 0 0">${esc(o.ev)} en ${fmt(o.target)}</p>${dvMesura(F,o)}`:''}
  ${o.steps.map((x,i)=>`<div class="dv-ce"><div><div>${esc(x.t)}</div><p class="sub">${x.n?`Des del seu compte: <strong>${PERCEP[x.n]}</strong>${x.nd?' ('+dLlarg(x.nd)+')':''}`:'Encara no ha dit res'}</p></div><button class="btn${x.e?' ok':''}" data-dvconf="${o.id},${i}" aria-pressed="${!!x.e}">${x.e?'✓ Confirmat':'Confirma'}</button></div>`).join('')}
  <p class="sub">Acordat el ${dLlarg(o.agreed)}${o.review?` · revisar el ${dLlarg(o.review)}`:''}</p>
  <div class="row" style="margin-top:6px">${o.status==='actiu'?`<button class="btn" data-dvst="${o.id},assolit">Assolit</button>`:`<button class="btn" data-dvst="${o.id},actiu">Torna a actiu</button>`}<button class="btn" data-dvst="${o.id},arxivat">Arxiva</button></div></div>`).join(''):'<p class="sub">Encara no n’hi ha cap. Un o dos alhora, acordats amb el nedador.</p>'}
 <details class="dv-nou"><summary>Afegeix un objectiu</summary>
  <label class="q" for="dvK">Tipus</label><div class="seg" role="group" aria-label="Tipus"><button type="button" data-dvk="proces" aria-pressed="true">De procés</button><button type="button" data-dvk="resultat" aria-pressed="false">De resultat</button></div>
  <label class="q" for="dvTi">Què vol aconseguir</label><input class="f" id="dvTi" maxlength="140" placeholder="Per exemple: respiració bilateral a les sèries llargues">
  <div id="dvRes" hidden><label class="q" for="dvEv">Prova</label><select class="f" id="dvEv">${E.map(x=>`<option>${esc(x)}</option>`).join('')}</select><label class="q" for="dvTe">Temps</label><input class="f" id="dvTe" inputmode="decimal" placeholder="1:06,50"></div>
  <label class="q" for="dvPa">Passos (un per línia, fins a 6, opcional)</label><textarea id="dvPa" rows="3" maxlength="600" placeholder="A l’escalfament&#10;A les sèries llargues&#10;En competició"></textarea>
  <label class="q" for="dvRv">Quan ho revisareu (opcional)</label><input class="f" id="dvRv" type="date">
  <button class="btn main fx-w" data-dvadd>Desa l’objectiu</button></details>
 <h3 style="margin-top:16px">Comentaris per a ${fxPrimer(F)}</h3><p class="sub">Només ho veu quan el publiques. El compte el comparteix amb la família.</p>
 <textarea id="dvNo" rows="3" maxlength="400" placeholder="Per exemple: molt bé els viratges d’avui. La setmana que ve, la sortida."></textarea>
 <div class="row" style="margin-top:8px"><button class="btn main" data-dvnote="pub">Publica</button><button class="btn" data-dvnote="esb">Desa sense publicar</button></div>
 ${nt.length?`<ul class="list dv-nl">${nt.map(n=>`<li><span>${esc(n.txt)}<br><span class="sub">${n.published_at?'Publicat el '+dLlarg(n.published_at.slice(0,10)):'Esborrany: no el veu'}</span></span><button class="btn" data-dvnp="${n.id},${n.published_at?0:1}">${n.published_at?'Retira':'Publica'}</button></li>`).join('')}</ul>`:''}</section>`}
const dvTemps=v=>{v=String(v||'').trim().replace('.',',');if(/^\d{3,}$/.test(v))return parseT(v);const q=v.match(/^(?:(\d{1,2}):)?(\d{1,2})(?:,(\d{1,2}))?$/);return q&&!(q[1]&&+q[2]>59)?(+q[1]||0)*60+ +q[2]+(q[3]?+q[3].padEnd(2,'0')/100:0):null};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled||!FX?.coach)return;const d=b.dataset,F=FX,P=F.prof,O=id=>P.objectius.find(o=>o.id===+id);
 if(d.dvk){b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('dvRes').hidden=d.dvk!=='resultat';return}
 if('dvadd' in d){const kind=$('fxDv').querySelector('[data-dvk][aria-pressed=true]').dataset.dvk,title=$('dvTi').value.trim(),steps=$('dvPa').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6).map(t=>t.slice(0,120)),rec={p_key:F.k,p_kind:kind,p_title:title,p_ev:null,p_target:null,p_passos:steps,p_revisio:$('dvRv').value||null};
  if(!title)return $('dvTi').focus();if(kind==='resultat'){rec.p_ev=$('dvEv').value;rec.p_target=dvTemps($('dvTe').value);if(!rec.p_ev||!rec.p_target)return toast('Tria la prova i escriu el temps, com 1:06,50.')}
  // Si la resposta es perd i es torna a tocar, la mateixa referència fa que no se'n creïn dos.
  const sig=JSON.stringify(rec);if(F.ref?.sig!==sig)F.ref={sig,id:nouRef()};
  b.disabled=true;const{data,error}=await sb.rpc('goal_crea',{...rec,p_ref:F.ref.id});b.disabled=false;if(error){if(/REF_USADA/.test(error.message))F.ref=null;return toast(errMsg(error))}F.ref=null;if(!O(data.goal.id))P.objectius.push(dvObj(data.goal));fxPinta();toast('Objectiu desat');return}
 if(d.dvconf){const[id,i]=d.dvconf.split(','),o=O(id),p=o.steps[+i];b.disabled=true;
  // Només viatja el que ha tocat l'entrenador. El que ha dit el nedador el posa el servidor, i la resposta ja porta l'últim.
  const{data,error}=await sb.rpc('goal_confirma',{p_id:o.id,p_pas:p.id,p_val:!p.e,p_rev:p.er??0});b.disabled=false;if(error)return toast(errMsg(error));Object.assign(o,dvObj(data.goal));fxPinta();if(data.result==='conflicte')toast(DV_CANVI);return}
 if(d.dvst){const[id,st]=d.dvst.split(','),o=O(id);if(st==='arxivat'&&!confirm('Arxivar l’objectiu? El nedador ja no el veurà.'))return;
  const{data,error}=await sb.rpc('goal_estat',{p_id:o.id,p_a:st,p_rev:o.erev});if(error)return toast(errMsg(error));Object.assign(o,dvObj(data.goal));fxPinta();if(data.result==='conflicte')toast(DV_CANVI);return}
 if(d.dvnote){const txt=$('dvNo').value.trim();if(!txt)return $('dvNo').focus();b.disabled=true;const{data,error}=await sb.from('coach_notes').insert({swimmer_key:F.k,txt,published_at:d.dvnote==='pub'?new Date().toISOString():null}).select('id,txt,published_at,created_at').single();b.disabled=false;
  if(error)return toast(errMsg(error));P.notesAll.unshift(data);fxPinta();toast(d.dvnote==='pub'?'Publicat: ja el pot llegir':'Desat sense publicar');return}
 if(d.dvnp){const[id,pub]=d.dvnp.split(','),n=P.notesAll.find(x=>x.id===+id),v=pub==='1'?new Date().toISOString():null;const{error}=await sb.from('coach_notes').update({published_at:v}).eq('id',n.id);if(error)return toast(errMsg(error));n.published_at=v;fxPinta()}});
document.addEventListener('change',async e=>{if(!FX?.coach)return;const t=e.target,F=FX;if(!('dvniv' in t.dataset)&&!('dvmin' in t.dataset))return;
 const camp='dvniv' in t.dataset?{nivell:+t.value||null}:{minimes:t.value===''?null:t.value==='1'};
 const{error}=await sb.from('swimmer_settings').upsert({swimmer_key:F.k,...camp,updated_at:new Date().toISOString()});if(error)return toast(errMsg(error));F.prof.vista={...F.prof.vista,...camp};toast('Desat')});

// Entrenador: carrega la fitxa d'un nedador.
async function fxObreCoach(p,sy,marks,goals){const k=p.swimmer_id,el=$('swFitxa');if(!k){el.innerHTML='<div class="card"><p class="sub">Aquest compte no està enllaçat amb cap nedador i no té fitxa.</p></div>';return}
 el.innerHTML='<div class="card"><p class="sub">Carregant la fitxa…</p></div>';
 const q=await Promise.all([sb.from('assist_groups').select('id,name,sched,members,deleted'),sb.from('assist_marks').select('session_id,status,extra').eq('swimmer_key',k),sb.from('tech_reviews').select('id,items,published_at,updated_at').eq('swimmer_key',k).order('published_at',{ascending:false,nullsFirst:true}).limit(2),sb.from('swimmer_awards').select('id,title,day').eq('swimmer_key',k),sb.from('comp_focus').select('ev,txt').eq('swimmer_key',k),sb.from('event_prefs').select('ev,prefs').eq('swimmer_key',k),sb.from('coach_sync').select('plan').eq('swimmer_key',k).maybeSingle(),sb.from('swimmer_goals').select('*').eq('swimmer_key',k).order('id'),sb.from('coach_notes').select('id,txt,published_at,created_at').eq('swimmer_key',k).order('id',{ascending:false}).limit(10),sb.from('swimmer_settings').select('nivell,minimes').eq('swimmer_key',k).maybeSingle()]);
 // Objectius, comentaris i vista (fase 2): si les taules encara no hi són, la fitxa surt igual, sense aquesta part.
 const er=q.slice(0,7).find(x=>x.error);if(er){el.innerHTML='<div class="card"><p class="sub">No s’ha pogut carregar la fitxa. Torna-ho a provar.</p></div>';toast(errMsg(er.error));return}
 const dv=!q.slice(7).some(x=>x.error);
 const[g,m,t,a,f,pr,pl,ob,nt,vi]=q.map(x=>x.error?null:x.data),gs=g.filter(x=>!x.deleted&&x.members.some(y=>y.k===k)).map(x=>({id:x.id,name:x.name,sched:x.sched,days:x.members.find(y=>y.k===k).days})),mk=Object.fromEntries(m.map(x=>[x.session_id,x]));
 const ids=[...new Set([...gs.map(x=>x.id),...m.map(x=>x.session_id.split('|')[1])])];
 const s=ids.length?await sb.from('assist_sessions').select('id,group_id,day,time,minutes,done,done_m').in('group_id',ids).gte('day',SEASON_START):{data:[]};
 if($('swFitxa')!==el)return;const pub=t.find(x=>x.published_at),dr=t.find(x=>!x.published_at),sw=SWIM[k],any=sw?.year||sy?.year||null;
 FX={k,nom:p.name,any,sexe:sw?.sex||'',gran:!['Prebenjamí','Benjamí'].includes(category(any)),coach:true,marks,goals,plan:pl?.plan||[],dt:dr?.items||null,dtv:dr?.updated_at||null,ev:null,
  prof:{grups:gs,sessions:(s.data||[]).filter(x=>mk[x.id]||gs.some(y=>y.id===x.group_id)).map(x=>({id:x.id,g:x.group_id,d:x.day,t:x.time,min:x.minutes,done:x.done,m:x.done_m,s:mk[x.id]?.status||null,x:mk[x.id]?.extra||false})),
   tecnica:pub?{items:pub.items,day:iso(new Date(pub.published_at))}:null,assoliments:a.map(x=>({id:x.id,t:x.title,d:x.day})),focus:Object.fromEntries(f.map(x=>[x.ev,x.txt])),prefs:Object.fromEntries(pr.map(x=>[x.ev,x.prefs])),objectius:(ob||[]).map(dvObj),notesAll:nt||[],vista:vi||null,dv}};
 fxPinta()}
// L'esborrany es desa sol, un enviament darrere l'altre perquè l'últim canvi sigui el que queda.
let fxCua=Promise.resolve();
function fxDesaEsb(F){fxCua=fxCua.then(async()=>{const row={items:F.dt,updated_at:new Date().toISOString()},T=()=>sb.from('tech_reviews');
 // Només es desa sobre la versió que aquest mòbil tenia. Si un altre entrenador l'ha canviat, no es trepitja: es diu i queda el seu.
 if(F.dtv){const u=await T().update(row).eq('swimmer_key',F.k).is('published_at',null).eq('updated_at',F.dtv).select('updated_at');if(u.error)throw u.error;if(u.data.length){F.dtv=u.data[0].updated_at;F.pend=false;return}}
 const q=await T().select('items,updated_at').eq('swimmer_key',F.k).is('published_at',null).limit(1);if(q.error)throw q.error;
 if(q.data.length){F.dt=q.data[0].items;F.dtv=q.data[0].updated_at;F.pend=false;if(FX===F)fxPinta();return toast('Un altre entrenador ha canviat aquest esborrany. Et mostro el seu: torna a marcar el que calgui.')}
 const n=await T().insert({swimmer_key:F.k,...row}).select('updated_at').single();if(n.error)throw n.error;F.dtv=n.data.updated_at;F.pend=false}).catch(e=>{F.pend=true;toast('No s’ha pogut desar l’esborrany. '+errMsg(e))});return fxCua}
const fxEsb=F=>{F.dt=F.dt||structuredClone(F.prof.tecnica?.items||[])};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled||!FX)return;const d=b.dataset,F=FX;
 if(d.fxev){F.ev=d.fxev;fxPinta();return}
 if('fxfut' in d){let ev=d.fxfut;if(ev){const{error}=await sb.from('goals').delete().eq('user_id',S.me.id).eq('event',ev);if(error)return toast(errMsg(error));delete S.goals[ev];desaCopia();renderSwimmer();toast('Objectiu tret');return}
  ev=$('fuEv').value;const t=dvTemps($('fuT').value),m=parseInt(ev);if(!t||t<m*.35||t>m*6){$('fuM').textContent=t?`Has escrit ${fmt(t)}? Repassa-ho.`:'Escriu el temps així: 1:01,50 o 32,40.';return}
  const{error}=await sb.from('goals').upsert({user_id:S.me.id,event:ev,time:t,updated_at:new Date().toISOString()});if(error)return toast(errMsg(error));S.goals[ev]=t;desaCopia();renderSwimmer();toast('Objectiu desat: '+fmt(t));return}
 if('fxgoal' in d){const v=$('fxGoal').value.trim(),q=v.replace('.',',').match(/^(?:(\d{1,2}):)?(\d{1,2})(?:,(\d{1,2}))?$/),t=/^\d{3,}$/.test(v)?parseT(v):q&&!(q[1]&&+q[2]>59)?(+q[1]||0)*60+ +q[2]+(q[3]?+q[3].padEnd(2,'0')/100:0):null,best=fxBest(F,F.ev).t,m=$('fxGoalM');
  if(!v){const{error}=await sb.from('goals').delete().eq('user_id',S.me.id).eq('event',F.ev);if(error)return toast(errMsg(error));delete S.goals[F.ev];desaCopia();renderSwimmer();toast('Objectiu tret');return}
  if(!t){m.textContent='Escriu el temps així: 1:01,50 o 32,40.';return}if(t>best*1.05||t<best*.7){m.textContent=`Has escrit ${fmt(t)}? Repassa-ho: la teva millor marca és ${fmt(best)}.`;return}
  const{error}=await sb.from('goals').upsert({user_id:S.me.id,event:F.ev,time:t,updated_at:new Date().toISOString()});if(error)return toast(errMsg(error));S.goals[F.ev]=t;desaCopia();renderSwimmer();toast('Objectiu desat: '+fmt(t));return}
 if(d.fxp||d.fxpm){const[ev,k,q]=(d.fxp||d.fxpm).split('~'),P=F.prof,T=PFT[ev]=PFT[ev]||{},ara=pfDe(P,ev)[k],cal=+b.closest('[data-cal]')?.dataset.cal||null,/* el programa que hi havia a la pantalla quan s'ha tocat */val=d.fxpm?ara:ara===q?null:q;T[k]=val;fxPinta();[...document.querySelectorAll('[data-fxp]')].find(x=>x.dataset.fxp===d.fxp)?.focus({preventScroll:true});
  enCua(ev+'~'+k,()=>sb.rpc(d.fxpm?'pref_mante':'pref_posa',{p_ev:ev,p_prova:k,p_val:val,p_rev:P.pf?.[ev]?.revs?.[k]?.r??0,p_cal:cal}),(error,data)=>{if(!CUA.pend[ev+'~'+k])delete T[k];
   if(!error){const x=(P.pf=P.pf||{})[ev]=P.pf[ev]||{};(P.prefs=P.prefs||{})[ev]=x.prefs=data.prefs;x.revs=data.revs;if(data.cal)(P.cal=P.cal||{})[ev]=data.cal;desaCopia()}else if(!senseXarxa(error))actualitzaConvocatories();// ajornada, tancada…: es torna a demanar el programa vigent
   if(FX===F)fxPinta();if(error)toast(senseXarxa(error)?'Sense connexió: no s’ha desat. Torna-ho a provar.':errMsg(error));else if(data.result==='conflicte')toast('Això ja s’havia canviat des d’un altre mòbil. Et mostro com ha quedat.');else if(data.result==='programa')toast('El programa ha canviat i això no s’ha desat. Mira’l i torna-ho a marcar.')});return}
 if(d.fxlv){const[i,l]=d.fxlv.split(',');fxEsb(F);F.dt[i].l=+l;fxPinta();fxDesaEsb(F);return}
 if(d.fxdel){fxEsb(F);F.dt.splice(+d.fxdel,1);fxPinta();fxDesaEsb(F);return}
 if('fxadd' in d){const t=$('fxT').value.trim();if(!t)return $('fxT').focus();fxEsb(F);if(F.dt.length>=8)return toast('Vuit coses alhora ja són moltes. Treu-ne alguna abans.');F.dt.push({a:$('fxA').value,t,l:1,nx:''});fxPinta();fxDesaEsb(F);return}
 if('fxval' in d){b.disabled=true;if(F.pend)fxDesaEsb(F);await fxCua;if(F.pend){b.disabled=false;return}const{data,error}=await sb.rpc('tech_publish',{p_key:F.k});if(error){b.disabled=false;return toast(errMsg(error))}F.prof.tecnica={items:data.items,day:iso(new Date())};F.dt=null;F.dtv=null;if(FX===F)fxPinta();toast(`Compartit amb ${F.nom.split(' ')[0]} i la seva família`);return}
 if('fxaw' in d){const v=$('fxAw').value.trim();if(!v)return $('fxAw').focus();b.disabled=true;const{data,error}=await sb.from('swimmer_awards').insert({swimmer_key:F.k,title:v,day:iso(new Date())}).select('id,title,day').single();if(error){b.disabled=false;return toast(errMsg(error))}F.prof.assoliments.push({id:data.id,t:data.title,d:data.day});if(FX===F)fxPinta();toast('Assoliment afegit');return}
 if(d.fxadel){if(!confirm('Vols treure aquest assoliment?'))return;const{error}=await sb.from('swimmer_awards').delete().eq('id',+d.fxadel);if(error)return toast(errMsg(error));F.prof.assoliments=F.prof.assoliments.filter(x=>x.id!==+d.fxadel);if(FX===F)fxPinta()}});
document.addEventListener('change',async e=>{const F=FX,d=e.target.dataset||{};if(!F)return;
 if(d.fxnx!=null){fxEsb(F);F.dt[+d.fxnx].nx=e.target.value.trim();document.querySelector('[data-fxval]').disabled=false;fxDesaEsb(F)}
 if(d.fxfo){const txt=e.target.value.trim(),{error}=await(txt?sb.from('comp_focus').upsert({swimmer_key:F.k,ev:d.fxfo,txt,updated_at:new Date().toISOString()}):sb.from('comp_focus').delete().eq('swimmer_key',F.k).eq('ev',d.fxfo));if(error)return toast(errMsg(error));F.prof.focus[d.fxfo]=txt;toast('Objectiu desat')}});
document.addEventListener('toggle',e=>{const o=e.target.dataset?.fxo;if(o)fxObert[o]=e.target.open},true);
$('pgChips').onclick=e=>{const b=e.target.closest('[data-pg]');if(b){S.pg=b.dataset.pg;pgMostra()}};
// Progrés: un apartat a la vista. El gràfic es dibuixa quan es veu (necessita l'amplada).
function pgMostra(){const k=S.pg||'marques';document.querySelectorAll('#pgChips [data-pg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pg===k));document.querySelectorAll('#v-progres .pg').forEach(d=>d.hidden=d.id!=='pg-'+k);if(k==='marques')drawChart(true)}

// ══ NOVETATS ══
const nvQui=()=>S.me?.role==='entrenador'?'coach':S.kids?'petit':'gran';
function avisa(estrena){NOVETATS.comprova({qui:nvQui(),clau:'ned-'+S.me.id,estrena,vesA:go})}
$('camp').onclick=()=>{if(S.me)NOVETATS.obre(NOVETATS.per(nvQui()),{vesA:go})};
NOVETATS.versio();
// «Nou per a tu»: què ha canviat a la seva fitxa des de l'última vegada que ho va veure en aquest mòbil.
// Al mòbil només es guarda una empremta (un número), no el text.
const petja=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return String(h)};
function nouEstat(){const P=S.prof||{},o={};if(P.tecnica)o.tec=petja(JSON.stringify(P.tecnica));
 for(const a of P.assoliments||[])o['ass|'+petja(a.t+a.d)]='1';for(const[e,t]of Object.entries(P.focus||{}))o['fo|'+e]=petja(t);
 for(const m of P.resultats?.marks||[])o['res|'+m.c]=String(+(o['res|'+m.c]||0)+1);for(const d of P.series||[])o['ser|'+d.ev]=petja(JSON.stringify(d.rows));for(const c of S.conv||[]){o['cv|'+c.ev]=petja([c.estat,c.date,c.end_date,c.title].join('|'));o['ci|'+c.ev]=petja(JSON.stringify([c.hora,c.notes,c.relleus||[],c.relleu||'',S.cinfo?.[c.ev]||{}]))}
 // Sense resposta del servidor, les convocatòries ja vistes es conserven: no han de tornar a sortir com a noves.
 if(S.convError)for(const[k,v]of Object.entries(NOVETATS.llegeix(nouClau())||{}))if(/^c[vi]\|/.test(k)&&!o[k])o[k]=v;
 return o}
const nouClau=()=>'cne-ned-vist-'+S.me.id;
function renderNou(){const el=$('nouCard');if(!S.me||S.me.role!=='nedador'||!S.prof||S.profErr){el.hidden=true;return}const ara=nouEstat(),abans=NOVETATS.llegeix(nouClau());if(!abans){NOVETATS.desa(nouClau(),ara);el.hidden=true;return}
 const td=iso(new Date()),nom=e=>FAN.find(x=>x.id===e)?.title||S.prof.series?.find(x=>x.ev===e)?.title||'una competició',c=NOVETATS.canvis(abans,ara),L=[];
 for(const k of c){const[t,v]=k.split('|');if(t==='res')L.push(['resultats',`Ja hi ha els teus resultats: ${COMP[v]?.title||'última competició'}`]);
  else if(t==='ser'){const d=S.prof.series.find(x=>x.ev===v);if(d&&d.date>=td)L.push(['inici',`Ja saps la teva sèrie i el carril: ${nom(v)}`])}
  else if(t==='cv'){const cv=(S.conv||[]).find(x=>x.ev===v);if(cv&&cv.end_date>=td)L.push(['competicions',estatComp(cv)+': '+cv.title])}
  else if(t==='ci'){const cv=(S.conv||[]).find(x=>x.ev===v);if(cv&&cv.estat!=='descartada'&&cv.end_date>=td&&!c.includes('cv|'+v))L.push(['competicions','Informació actualitzada: '+cv.title])}
  else if(t==='tec')L.push(['progres:tec',S.kids?'L’entrenador t’ha explicat què has de practicar ara':'L’entrenador ha valorat la teva tècnica']);
  else if(t==='fo')L.push(['competicions',`Tens un objectiu nou: ${nom(v)}`])}
 const na=c.filter(k=>k.startsWith('ass|')).length;if(na)L.unshift(['progres:ass',na===1?'Tens un assoliment nou!':`Tens ${na} assoliments nous!`]);
 el.hidden=!L.length;if(!L.length){NOVETATS.desa(nouClau(),ara);return}
 el.innerHTML=`<h2>Nou per a tu</h2><ul class="list">${L.slice(0,6).map(([v,t])=>`<li><span>${esc(t)}</span>${v==='inici'?'':`<button class="btn" data-go="${v}">Mira-ho</button>`}</li>`).join('')}</ul><button class="btn goldb" id="nouOk" style="width:100%;margin-top:8px">D’acord, ja ho he vist</button>`;
 $('nouOk').onclick=()=>{NOVETATS.desa(nouClau(),nouEstat());el.hidden=true}}

start();
}
