// App dels nedadors del C.N. Escaldes.
// Comptes i dades a Supabase (vegeu supabase.sql); marques de resultats-data.js (FAN, públic).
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

const R=typeof RESULTS_DATA!=='undefined'?RESULTS_DATA:{comps:[],swimmers:[],marks:[]};
const COMP=Object.fromEntries(R.comps.map(c=>[c.id,c]));
const SWIM=Object.fromEntries(R.swimmers.map(s=>[s.id,s]));
const CATS=[['Prebenjamí',8,9],['Benjamí',10,11],['Aleví',12,13],['Infantil',14,15],['Júnior',16,18]];
function category(year){if(!year)return'';const end=+SEASON_START.slice(0,4)+1,age=end-year;const c=CATS.find(([,a,b])=>age>=a&&age<=b);return c?c[0]:age>18?'Absolut':''}
// Marques de la FAN + marques afegides a mà a l'app d'entrenadors (FCN, piscina de 50 m...). Les de 50 m són proves a part.
function marksOf(sid,sync){const fan=R.marks.filter(m=>m.s===sid&&m.t!=null&&!m.status).map(m=>{const c=COMP[m.c]||{};return{d:c.date||'',comp:c.title||'',city:c.city||'',ev:evName(m.d,m.st),dist:m.d,t:m.t,rank:m.rank,pts:m.pts}});
 const man=(sync?.manual||[]).filter(m=>m.t&&m.date&&m.d&&m.st).map(m=>({d:m.date,comp:m.comp||'Competició',city:m.pool==='50 m'?'Piscina de 50 m':'',ev:evName(m.d,m.st)+(m.pool==='50 m'?' (P50)':''),dist:m.d,t:+m.t,rank:null,pts:null,manual:true}))
  .filter(m=>!fan.some(f=>f.d===m.d&&f.ev===m.ev&&Math.abs(f.t-m.t)<.005));
 return fan.concat(man).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
const SER=typeof SERIES_DATA!=='undefined'?SERIES_DATA:{docs:[]};

// ── Supabase ──
const CFG=window.CNE_SB||{};
const sb=CFG.url&&CFG.key&&window.supabase?window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true}}):null;
const S={me:null,view:null,marks:[],ev:null,range:'all',fb:[],goals:{},coach:{}};

function show(id){$('authView').hidden=id!=='auth';$('appView').hidden=id!=='app'}
function errMsg(e){const m=(e&&(e.message||e.error_description))||String(e);
 if(/Invalid login/i.test(m))return'Correu o contrasenya incorrectes.';
 if(/already registered|already exists/i.test(m))return'Aquest correu ja té un compte. Entra amb ell o fes servir un altre correu.';
 if(/Database error saving new user|CODI_NO_VALID/i.test(m))return'El codi no és vàlid o ja s\'ha fet servir.';
 if(/Password should|at least/i.test(m))return'La contrasenya ha de tenir com a mínim 8 caràcters.';
 if(/Email not confirmed/i.test(m))return'Cal confirmar el correu (l\'entrenador ha de desactivar «Confirm email» a Supabase).';
 if(/Failed to fetch|NetworkError/i.test(m))return'No hi ha connexió. Torna-ho a provar.';
 return m}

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
$('logout').onclick=async()=>{await sb.auth.signOut();S.me=null;show('auth')};

// ── Navegació ──
function go(v){S.view=v;document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 scrollTo(0,0);if(v==='marques')drawChart(true);if(v==='feedback')drawFb($('fbChart'),S.fb,$('fbTip'));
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
 const{data:{session}}=await sb.auth.getSession();if(!session){show('auth');return}
 const{data:p,error}=await sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle();
 if(error||!p){toast(error?errMsg(error):'Aquest compte no té perfil.');await sb.auth.signOut();show('auth');return}
 S.me=p;show('app');
 if(p.role==='entrenador'){$('introAgain').hidden=true;$('navSw').hidden=true;$('navCo').hidden=false;$('cat').textContent='Entrenador';$('hi').textContent='Hola, '+p.name+'!';await loadCoach();go('cAvui')}
 else{$('navSw').hidden=false;$('navCo').hidden=true;await loadSwimmer();go('inici');maybeIntro()}
}

// ══ NEDADOR ══
async function loadSwimmer(){const p=S.me;
 const{data:sync}=p.swimmer_id?await sb.from('coach_sync').select('name,year,manual,plan').eq('swimmer_key',p.swimmer_id).maybeSingle():{data:null};S.sync=sync||null;
 const year=SWIM[p.swimmer_id]?.year||sync?.year||null;
 S.marks=p.swimmer_id?marksOf(p.swimmer_id,sync):[];S.ev=evs()[0]||null;
 S.kids=['Prebenjamí','Benjamí'].includes(category(year));buildScales();seg(true);
 loadExercises().then(x=>{EX=x;renderExercises()});
 if(S.kids){$('wGoodL').textContent='Què has après aquesta setmana?';$('wBetterL').textContent='Què t\'ha costat més?';$('wHelpL').textContent='Què t\'agradaria aprendre?'}
 $('cat').textContent=[category(year),year].filter(Boolean).join(' · ');
 $('hi').textContent='Hola, '+p.name.split(' ')[0]+'!';
 $('hiSub').textContent=S.marks.length?`${S.marks.length} curses · ${S.marks.filter(isPB).length} millors marques personals`:'';
 const[f,g]=await Promise.all([sb.from('feedback').select('*').eq('user_id',p.id).gte('day',daysAgo(60)).order('day'),sb.from('goals').select('*').eq('user_id',p.id)]);
 S.fb=f.data||[];S.goals=Object.fromEntries((g.data||[]).map(x=>[x.event,+x.time]));
 renderSwimmer()}
function renderSwimmer(){renderNext();renderInici();renderMarques();renderResultats();drawFb($('fbChart'),S.fb,$('fbTip'));renderMyWords()}
function topWords(fb,n){const c={};fb.forEach(f=>(f.words||[]).forEach(w=>c[w]=(c[w]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,n)}
function renderMyWords(){const el=$('fbWords');if(!el)return;const t=topWords(S.fb.filter(f=>f.day>=daysAgo(21)),5);
 el.innerHTML=t.length?`<h3 style="margin:14px 0 4px">Les paraules que més has fet servir</h3><div class="chips wrap">${t.map(([w,n])=>`<span class="chip wtag${WNEG.has(w)?' neg':''}">${esc(w)} · ${n}</span>`).join('')}</div><p class="sub">Si una paraula es repeteix molts dies, parla-ho amb l'entrenador.</p>`:''}
const isPB=m=>!S.marks.some(o=>o.ev===m.ev&&o.d<m.d&&o.t<=m.t);
const bestOf=ev=>S.marks.reduce((b,m)=>m.ev===ev&&(!b||m.t<b.t)?m:b,null);
function evs(){const seen=new Map();S.marks.forEach(m=>seen.set(m.ev,(seen.get(m.ev)||0)+1));return[...seen.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}

// Properes competicions: proves previstes per l'entrenador + sèrie i carril quan la FAN publica les sèries.
function renderNext(){const td=iso(new Date()),sid=S.me.swimmer_id,comps=new Map();
 for(const pl of S.sync?.plan||[])if(pl.date>=td)comps.set(pl.ev,{title:pl.title,date:pl.date,city:pl.city,planned:pl.events.map(e=>e.name),rows:[]});
 for(const doc of SER.docs||[]){if(doc.date<td||!sid)continue;const rows=(doc.club||[]).filter(r=>r.sid===sid&&!r.relay);if(!rows.length)continue;
  const c=comps.get(doc.ev)||{title:doc.title,date:doc.date,city:doc.city||'',planned:[],rows:[]};c.rows=rows.map(r=>({name:(doc.events.find(e=>e.n===r.n)||{}).name||'Prova '+r.n,heat:r.heat,lane:r.lane,entry:r.entry}));comps.set(doc.ev,c)}
 const list=[...comps.values()].sort((a,b)=>a.date<b.date?-1:1);$('nextCard').hidden=!list.length;
 $('nextComp').innerHTML=list.map(c=>`<div class="comp" style="padding:8px 0;border-top:1px solid var(--line)"><h3>${esc(c.title)}</h3><p class="meta">${dLabel(c.date)}${c.city?' · '+esc(c.city):''}</p>${c.rows.length?c.rows.map(r=>`<div class="res"><span>${esc(r.name)}</span><span class="pill">Sèrie ${esc(r.heat)} · Carril ${esc(r.lane)}</span><span class="t">${esc(r.entry||'')}</span></div>`).join(''):c.planned.map(n=>`<div class="res"><span>${esc(n)}</span><span></span><span class="sub">Sèries pendents</span></div>`).join('')}</div>`).join('')}
function renderInici(){const done=S.fb.some(f=>f.day===iso(new Date())&&f.kind==='dia');
 $('todayCard').innerHTML=done?`<h2>Gràcies per avui ✓</h2><p class="sub">Els entrenadors ja tenen el teu feedback.</p>`:`<h2>Com estàs avui?</h2><p class="sub">Trigues 20 segons i ens ajuda a ajustar els entrenaments.</p><div class="row" style="margin-top:10px"><button class="btn main" data-go="feedback">Respon ara</button></div>`;
 const lastD=S.marks.reduce((a,m)=>m.d>a?m.d:a,'');const last=S.marks.filter(m=>m.d===lastD);
 $('lastComp').innerHTML=last.length?`<p class="sub">${esc(last[0].comp)} · ${dLabel(lastD)}</p>`+last.map(m=>`<div class="res"><span>${esc(m.ev)}${m.rank?` <span class="sub">· ${m.rank}a</span>`:''}</span>${isPB(m)?'<span class="pill gold">MMP</span>':'<span></span>'}<span class="t">${fmt(m.t)}</span></div>`).join(''):'<p class="empty">Encara no hi ha resultats.</p>';
 let near=null;for(const ev of evs()){const g=S.goals[ev];if(!g)continue;const gap=bestOf(ev).t-g;if(gap>0&&(!near||gap/g<near.gap/near.g))near={ev,g,gap}}
 $('nearGoal').innerHTML=near?`<p><strong>${esc(near.ev)}</strong>: et falten <strong>${fmt(near.gap)} s</strong> per arribar a ${fmt(near.g)}.</p>${progBar(near.ev)}`:S.marks.length?`<p class="sub">Encara no t'has marcat cap objectiu.</p><div class="row" style="margin-top:10px"><button class="btn goldb" data-go="marques">Marca't un objectiu</button></div>`:'<p class="empty">Quan tinguis marques podràs marcar-te objectius.</p>'}

function progBar(ev){const g=S.goals[ev];if(!g)return'';const ms=S.marks.filter(m=>m.ev===ev);const first=ms[0].t,b=bestOf(ev).t;
 if(b<=g)return`<p class="ok">Objectiu aconseguit! Ja pots marcar-te'n un de nou.</p>`;
 const p=first>g?Math.max(0,Math.min(1,(first-b)/(first-g))):0;return`<div class="bar"><i style="width:${(p*100).toFixed(0)}%"></i></div><p class="sub">${Math.round(p*100)}% del camí des de la teva primera marca (${fmt(first)})</p>`}

function renderMarques(){const E=evs();$('noMarks').hidden=!!E.length;$('marksBox').hidden=!E.length;if(!E.length)return;
 if(!E.includes(S.ev))S.ev=E[0];
 $('evChips').innerHTML=E.map(e=>`<button class="chip" data-ev="${esc(e)}" aria-pressed="${e===S.ev}">${esc(e)}</button>`).join('');
 const ms=S.marks.filter(m=>m.ev===S.ev);const b=bestOf(S.ev);
 $('bestT').textContent=fmt(b.t);$('bestWhere').textContent=b.comp+' · '+dLabel(b.d);
 const gain=ms[0].t-b.t;$('gain').textContent=gain>0?'−'+fmt(gain)+' s des de la primera':'';$('gain').hidden=!(gain>0);
 const g=S.goals[S.ev];$('goalIn').value=g?fmt(g).replace(/\D/g,''):'';$('goalIn').placeholder='Suggeriment: '+fmt(Math.round(b.t*0.98*100)/100);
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
 if(error){toast(errMsg(error));return}S.goals[S.ev]=t;renderSwimmer();toast('Objectiu desat: '+fmt(t))};

function renderResultats(){const by={};S.marks.forEach(m=>(by[m.d+'|'+m.comp]??=[]).push(m));const ks=Object.keys(by).sort().reverse();
 $('compList').innerHTML=ks.length?ks.map(k=>{const ms=by[k];const pb=ms.filter(isPB).length;return`<div class="card comp"><h3>${esc(ms[0].comp)}</h3><p class="meta">${dLabel(ms[0].d)} · ${esc(ms[0].city)}${pb?` · <strong>${pb} MMP</strong>`:''}</p>${ms.map(m=>`<div class="res"><span>${esc(m.ev)}${m.rank?` <span class="sub">· ${m.rank}a</span>`:''}</span>${isPB(m)?'<span class="pill gold">MMP</span>':'<span></span>'}<span class="t">${fmt(m.t)}</span></div>`).join('')}</div>`}).join(''):'<div class="card"><p class="empty">Encara no hi ha resultats.</p></div>'}

// feedback
// Escales: [text] numerades 1-5, o [emoji, text, valor] per al mode dels petits.
const F5=(a)=>a.map((l,i)=>[null,l,i+1]);
const NS=a=>a.concat([[null,'No ho sé',0]]);// la família pot no saber-ho: millor «no ho sé» que una resposta inventada
const FACES={energia:F5(['Molt baixa','Baixa','Normal','Bona','A tope']),son:F5(['Molt malament','Malament','Normal','Bé','Molt bé']),anim:F5(['Molt baix','Baix','Normal','Bo','Molt bo']),setmana:F5(['Molt dura','Dura','Normal','Bé','Genial']),
 k_ganes:[['😞','Gens',1],['😕','Poques',2],['😐','Normal',3],['🙂','Moltes',4],['😄','Un munt',5]],
 k_cos:[['😴','Molt cansat',1],['🥱','Cansat',2],['🙂','Bé',4],['⚡','Ple d\'energia',5]],
 k_son:[['😣','Malament',1],['😐','Regular',3],['😊','Molt bé',5]],
 k_dur:[['🙂','Fàcil',3],['😐','Normal',5],['😅','Difícil',7],['🥵','Molt difícil',9]],
 k_setmana:[['😞','Malament',1],['😕','No gaire',2],['😐','Normal',3],['🙂','Bé',4],['😄','Genial',5]],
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
$('rpe').oninput=e=>$('rpeV').textContent=e.target.value;
function seg(day){$('fDay').setAttribute('aria-pressed',day);$('fWeek').setAttribute('aria-pressed',!day);$('dayForm').hidden=!day||!!S.kids;$('kidForm').hidden=!day||!S.kids;$('weekForm').hidden=day}
$('fDay').onclick=()=>seg(true);$('fWeek').onclick=()=>seg(false);
function resetForm(f){f.reset();f.querySelectorAll('.scale button').forEach(b=>b.setAttribute('aria-pressed',false));f.querySelectorAll('.scale').forEach(s=>delete pick[s.dataset.k]);$('rpeV').textContent=5;f.querySelectorAll('.words').forEach(g=>{wpick[g.dataset.w]=new Set();g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));const p=document.querySelector(`[data-wdef="${g.dataset.w}"]`);if(p&&g.dataset.w!=='cos'&&g.dataset.w!=='kcos')p.textContent=''});painReset();f.querySelectorAll('details').forEach(d=>d.open=false)}
async function sendFb(rec,form,msg){const btn=form.querySelector('[type=submit]');btn.disabled=true;
 const{data,error}=await sb.from('feedback').upsert({user_id:S.me.id,day:iso(new Date()),...rec},{onConflict:'user_id,day,kind'}).select().single();btn.disabled=false;
 if(error){toast(errMsg(error));return}S.fb=S.fb.filter(f=>!(f.day===data.day&&f.kind===data.kind)).concat(data).sort((a,b)=>a.day<b.day?-1:1);resetForm(form);renderSwimmer();toast(msg)}
$('dayForm').onsubmit=e=>{e.preventDefault();if(!pick.energia||!pick.son||!pick.anim){toast('Tria energia, son i ànim');return}
 sendFb({kind:'dia',energia:pick.energia,son:pick.son,anim:pick.anim,rpe:+$('rpe').value,...painOf('p',$('pain')),txt:$('dayTxt').value.trim()||null,words:wordsOf('cos','cap'),why:wordsOf('why')},e.target,'Enviat als entrenadors. Gràcies!')};
$('kidForm').onsubmit=e=>{e.preventDefault();if(!pick.k_ganes||!pick.k_cos||!pick.k_son||!pick.k_dur){toast('Respon les 4 preguntes de les cares');return}
 const like=$('kLike').value.trim(),hard=$('kHard').value.trim();const txt=[like&&'M\'ha agradat: '+like,hard&&'Moment difícil: '+hard].filter(Boolean).join('\n')||null;
 sendFb({kind:'dia',kids:true,anim:pick.k_ganes,energia:pick.k_cos,son:pick.k_son,rpe:pick.k_dur,...painOf('k',$('kPain')),txt,words:wordsOf('kcos','kcap'),
  fam_energia:pick.f_energia||null,fam_son:pick.f_son||null,fam_anim:pick.f_anim||null,fam_nosap:['f_energia','f_son','f_anim'].filter(k=>pick[k]===0).map(k=>k.slice(2)),fam_txt:$('fTxt').value.trim()||null},e.target,'Enviat! Moltes gràcies 😊')};
$('weekForm').onsubmit=e=>{e.preventDefault();if(!pick.setmana){toast('Digues com ha anat la setmana');return}
 sendFb({kind:'setmana',setmana:pick.setmana,good:$('wGood').value.trim()||null,better:$('wBetter').value.trim()||null,help:$('wHelp').value.trim()||null},e.target,'Resum setmanal enviat. Gràcies!')};
$('anonForm').onsubmit=async e=>{e.preventDefault();const txt=$('anonTxt').value.trim();if(!txt)return;
 const{error}=await sb.from('anon_notes').insert({cat:$('anonCat').value,txt});
 if(error){toast(errMsg(error));return}e.target.reset();toast('Nota enviada sense el teu nom')};

function drawFb(svg,fbAll,tip){if(!svg.clientWidth)return;const W=svg.clientWidth,H=180,P={l:30,r:12,t:12,b:26};svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const days=[];for(let i=20;i>=0;i--)days.push(daysAgo(i));const fb=fbAll.filter(f=>f.kind==='dia');
 const X=i=>P.l+i/(days.length-1)*(W-P.l-P.r),Y=v=>P.t+(5-v)/4*(H-P.t-P.b);
 let o='';for(let v=1;v<=5;v++)o+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
 [0,7,14,20].forEach(i=>o+=`<text x="${X(i)}" y="${H-6}" text-anchor="${i===20?'end':i===0?'start':'middle'}">${dShort(days[i])}</text>`);
 const pts=[];[['energia','var(--s1)'],['anim','var(--s2)']].forEach(([k,c])=>{let path='',prev=false;days.forEach((d,i)=>{const f=fb.find(x=>x.day===d);if(f&&f[k]){path+=(prev?'L':'M')+X(i)+','+Y(f[k]);prev=true}else prev=false});
  o+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;days.forEach((d,i)=>{const f=fb.find(x=>x.day===d);if(f&&f[k])o+=`<circle cx="${X(i)}" cy="${Y(f[k])}" r="3.5" fill="${c}" stroke="var(--card)" stroke-width="1.5"/>`})});
 days.forEach((d,i)=>{const f=fb.find(x=>x.day===d);if(f)pts.push({x:X(i),f})});
 if(!fb.length)o+=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Encara no hi ha respostes</text>`;
 svg.innerHTML=o;
 svg.onpointermove=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;let b=null;pts.forEach(p=>{if(!b||Math.abs(p.x-x)<Math.abs(b.x-x))b=p});if(!b)return;
  const sc=svg.clientWidth/W;tip.innerHTML=`<b>${dLabel(b.f.day)}</b><br>Energia ${b.f.energia} · Ànim ${b.f.anim} · Son ${b.f.son}<br>Duresa ${b.f.rpe}/10${b.f.pain?' · '+esc(b.f.pain):''}`;tip.style.left=Math.max(100,Math.min(svg.clientWidth-100,b.x*sc))+'px';tip.style.top='40px';tip.style.opacity=1};
 svg.onpointerdown=svg.onpointermove;svg.onpointerleave=()=>tip.style.opacity=0}
const fbRO=new ResizeObserver(()=>{if(S.view==='feedback')drawFb($('fbChart'),S.fb,$('fbTip'))});fbRO.observe($('fbChart'));

// ══ ENTRENADOR ══
async function loadCoach(){const since=daysAgo(30);
 const[p,f,g,n,i,y]=await Promise.all([sb.from('profiles').select('*').order('name'),sb.from('feedback').select('*').gte('day',since).order('day'),sb.from('goals').select('*'),sb.from('anon_notes').select('*').order('id',{ascending:false}).limit(200),sb.from('invites').select('*').is('used_by',null).order('created_at',{ascending:false}),sb.from('coach_sync').select('swimmer_key,name,year,manual')]);
 const err=[p,f,g,n,i].find(x=>x.error);if(err)toast(errMsg(err.error));
 EX=await loadExercises();if(!EX.length)await seedExercises();renderCoachEx();
 S.coach={profiles:p.data||[],fb:f.data||[],goals:g.data||[],notes:n.data||[],invites:i.data||[],sync:y.data||[]};
 renderCoach()}
const swimmersC=()=>S.coach.profiles.filter(p=>p.role==='nedador');
function renderCoach(){const C=S.coach,td=iso(new Date()),sws=swimmersC();const today=C.fb.filter(f=>f.day===td&&f.kind==='dia');
 const avg=k=>today.length?(today.reduce((a,f)=>a+(f[k]||0),0)/today.length).toFixed(1).replace('.',','):'—';
 $('hiSub').textContent=sws.length===1?'1 nedador amb compte':`${sws.length} nedadors amb compte`;
 $('teamStat').innerHTML=`<div><b>${today.length}/${sws.length}</b><span>han respost</span></div><div><b>${avg('energia')}</b><span>energia mitjana</span></div><div><b>${avg('rpe')}</b><span>duresa mitjana</span></div>`;
 const name=id=>esc((C.profiles.find(p=>p.id===id)||{}).name||'?');const wk=daysAgo(7);const al=[];
 sws.forEach(p=>{const mine=C.fb.filter(f=>f.user_id===p.id&&f.day>=wk);const days=mine.filter(f=>f.kind==='dia');const last3=days.slice(-3);
  days.filter(f=>f.pain).slice(-1).forEach(f=>al.push([f.day,'var(--bad)',`<strong>${name(p.id)}</strong> té molèsties a: ${esc(f.pain)}${f.pain_since?' ('+esc(f.pain_since.toLowerCase())+')':''}${f.pain_how?`<br>«${esc(f.pain_how)}»`:''}`]));
  mine.filter(flagged).forEach(f=>al.push([f.day,'var(--bad)',`<strong>⚠ Revisa-ho amb calma: ${name(p.id)}</strong> ha escrit alguna cosa que parla d'un cop o d'una situació que potser no és normal.<br>«${esc(FLAGF(f).join(' · '))}»<br><span class="sub">No en parlis davant del grup. Escolta'l sense insistir ni fer preguntes que suggereixin la resposta, anota exactament el que digui i segueix el protocol de protecció d'infants del club.</span>`,1]));
  if(last3.length>=2&&last3.every(f=>f.energia<=2))al.push([last3.at(-1).day,'var(--warn)',`<strong>${name(p.id)}</strong> porta ${last3.length} respostes seguides amb energia baixa`]);
  {const rep=topWords(days,20).filter(([w,n])=>WNEG.has(w)&&n>=3);if(rep.length){const wy={};days.forEach(f=>(f.why||[]).forEach(w=>wy[w]=(wy[w]||0)+1));const why=Object.entries(wy).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
   al.push([days.at(-1).day,'var(--warn)',`<strong>${name(p.id)}</strong> repeteix aquesta setmana: ${rep.map(([w,n])=>`«${esc(w)}» ${n} dies`).join(', ')}${why.length?`<br><span class="sub">Motiu que indica: ${esc(why.join(', '))}</span>`:''}`])}}
  days.filter(f=>f.txt).forEach(f=>al.push([f.day,'var(--s1)',`<strong>${name(p.id)}</strong>: «${esc(f.txt)}»`]));
  days.filter(f=>f.fam_txt).forEach(f=>al.push([f.day,'var(--s1)',`<strong>${name(p.id)}</strong> · família: «${esc(f.fam_txt)}»`]));
  mine.filter(f=>f.kind==='setmana').forEach(f=>al.push([f.day,'var(--s1)',`<strong>${name(p.id)}</strong> · setmana ${f.setmana}/5${f.good?`<br>Bé: «${esc(f.good)}»`:''}${f.better?`<br>Costa: «${esc(f.better)}»`:''}${f.help?`<br>Vol treballar: «${esc(f.help)}»`:''}`]))});
 al.sort((a,b)=>(b[3]||0)-(a[3]||0)||(a[0]<b[0]?1:-1));
 $('alerts').innerHTML=al.length?al.map(([d,c,t])=>`<div class="alert"><span class="dot" style="background:${c}"></span><span><span class="sub">${dShort(d)}</span><br>${t}</span></div>`).join(''):'<p class="empty">Res a revisar aquesta setmana.</p>';
 // nedadors
 $('swList').innerHTML=sws.length?sws.map(p=>{const last=C.fb.filter(f=>f.user_id===p.id&&f.kind==='dia').at(-1);return`<li data-sw="${p.id}"><span><strong>${esc(p.name)}</strong><br><span class="sub">${last?'Última resposta: '+dShort(last.day)+` · energia ${last.energia}/5`:'Sense respostes'}</span></span><span class="sub">›</span></li>`}).join(''):'<li class="empty">Encara no hi ha cap nedador amb compte. Crea un codi a «Codis».</li>';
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
 const notes=fb.filter(f=>f.txt||(f.words||[]).length||(f.why||[]).length||f.pain||f.kind==='setmana'||f.fam_txt||f.fam_energia||(f.fam_nosap||[]).length).slice(-10).reverse();
 $('swDetail').innerHTML=`<div class="card"><button class="linkb" data-swback>‹ Tots els nedadors</button><h2>${esc(p.name)}</h2><p class="sub">${sw&&sw.year?esc(category(sw.year)+' · '+sw.year):'Sense any de naixement'} · consentiment: ${esc(p.consent_by||'—')}${p.consent_at?' ('+dLabel(p.consent_at.slice(0,10))+')':''}</p>
  <div class="chart"><svg id="cFb" style="height:180px" role="img" aria-label="Energia i ànim"></svg><div class="tip" id="cFbTip"></div></div>
  <div class="legend"><span><i style="background:var(--s1)"></i>Energia</span><span><i style="background:var(--s2)"></i>Ànim</span></div></div>
  ${(()=>{const t=topWords(fb.filter(f=>f.day>=daysAgo(21)),8);return t.length?`<div class="card"><h2>Com diu que se sent</h2><p class="sub">Paraules de les últimes 3 setmanes.</p><div class="chips wrap">${t.map(([w,n])=>`<span class="chip wtag${WNEG.has(w)?' neg':''}">${esc(w)} · ${n}</span>`).join('')}</div></div>`:''})()}
  <div class="card"><h2>Comentaris</h2>${notes.length?notes.map(f=>`<div class="alert"><span class="dot" style="background:${f.pain?'var(--bad)':'var(--s1)'}"></span><span><span class="sub">${dShort(f.day)}${f.kind==='setmana'?' · setmana '+f.setmana+'/5':''}</span><br>${f.pain?'Molèstia: '+esc(f.pain)+(f.pain_since?' · '+esc(f.pain_since.toLowerCase()):'')+'<br>'+(f.pain_how?'«'+esc(f.pain_how)+'»<br>':''):''}${flagged(f)?'<strong style="color:var(--bad)">⚠ Revisa-ho amb calma</strong><br>':''}${(f.words||[]).length?`<span class="wl">${f.words.map(w=>`<span class="chip wtag${WNEG.has(w)?' neg':''}">${esc(w)}</span>`).join('')}</span>`:''}${(f.why||[]).length?`<span class="sub">Per què: ${esc(f.why.join(', '))}</span><br>`:''}${f.fam_energia||f.fam_son||f.fam_anim||f.fam_txt||(f.fam_nosap||[]).length?`<span class="sub">Família: energia ${f.fam_energia||((f.fam_nosap||[]).includes('energia')?'no ho sap':'—')} · son ${f.fam_son||((f.fam_nosap||[]).includes('son')?'no ho sap':'—')} · ànim ${f.fam_anim||((f.fam_nosap||[]).includes('anim')?'no ho sap':'—')}</span>${f.fam_txt?' «'+esc(f.fam_txt)+'»':''}<br>`:''}${esc(f.txt||'')}${f.good?'Bé: «'+esc(f.good)+'» ':''}${f.better?'Costa: «'+esc(f.better)+'» ':''}${f.help?'Vol treballar: «'+esc(f.help)+'»':''}</span></div>`).join(''):'<p class="empty">Cap comentari.</p>'}</div>
  <div class="card"><h2>Millors marques i objectius</h2>${Object.keys(best).length?`<table><thead><tr><th>Prova</th><th class="n">Millor</th><th class="n">Objectiu</th></tr></thead><tbody>${Object.values(best).map(m=>{const g=goals.find(x=>x.event===m.ev);return`<tr><td>${esc(m.ev)}</td><td class="n">${fmt(m.t)}</td><td class="n">${g?fmt(g.time):'—'}</td></tr>`}).join('')}</tbody></table>`:'<p class="empty">Sense marques.</p>'}</div>
  <div class="card"><h2>Compte</h2><div class="row"><button class="btn" data-reset="${p.id}">Canvia la contrasenya</button><button class="btn" data-deluser="${p.id}" style="color:var(--bad)">Esborra el compte</button></div></div>`;
 $('swDetail').hidden=false;$('swListCard').hidden=true;scrollTo(0,0);requestAnimationFrame(()=>drawFb($('cFb'),fb,$('cFbTip')))}


// ── Guia de benvinguda (només nedadors; surt la primera vegada i es pot tornar a obrir) ──
const IC={hi:'<path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z"/><circle class="g" cx="12" cy="10" r="2.5"/>',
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
 st.push(['mark','Les teves marques',`<p>Després de cada competició, les teves marques surten soles a <strong>Marques</strong>.</p><ol><li>Tria una prova a dalt.</li><li>Toca el gràfic per veure cada cursa, o <strong>«Reprodueix l'evolució»</strong>.</li><li>Escriu un <strong>objectiu</strong> i mira quant et falta.</li></ol>`],
 ['fb','Com estàs?',S.kids?`<p>Després d'entrenar, a <strong>Com estàs</strong> hi ha 4 preguntes amb cares: si tenies ganes de venir, com tenies el cos, com has dormit i com de difícil ha estat.</p><p>A baix, la família pot afegir com l'ha vist (és opcional).</p><p class="sub">Només ho llegeixen els entrenadors i ens ajuda a ajustar els entrenaments.</p>`:`<p>Cada dia, després d'entrenar, respon <strong>Com estàs</strong>: energia, son, ànim i com de dur ha estat. Són 20 segons.</p><p>Un cop per setmana pots explicar com ha anat la setmana.</p><p class="sub">Només ho llegeixen els teus entrenadors i ens ajuda a ajustar els entrenaments.</p>`],
 ['anon','Nota anònima',`<p>A <strong>Com estàs</strong>, a baix de tot, hi ha la <strong>nota anònima</strong>: si vols dir-nos alguna cosa sense dir qui ets.</p><p class="sub">No es guarda el teu nom. Si et passa alguna cosa greu, parla-ho també amb un adult de confiança.</p>`],
 ['comp','Competicions i resultats',`<p>A <strong>Inici</strong> veuràs les teves properes competicions amb les proves que nedaràs i, quan surtin, la <strong>sèrie i el carril</strong>.</p><p>A <strong>Resultats</strong> tens totes les teves curses.</p><p><strong>Som-hi!</strong></p>`]);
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


// ══ EXERCICIS ══
const EX_CATS=[['','Tots'],['mobilitat','Mobilitat'],['estiraments','Estiraments'],['forca','Força']];
const EX_IC={mobilitat:'MOB',estiraments:'EST',forca:'FOR'};
let EX=[],exCat='';const exUrls=new Map();
async function loadExercises(){const{data,error}=await sb.from('exercises').select('*').order('cat').order('sort').order('id');if(error){toast(errMsg(error));return[]}return data||[]}
const ytId=u=>{const m=String(u||'').match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);return m?m[1]:null};
const ytSec=v=>{v=String(v||'').trim();if(!v)return null;if(/^\d+$/.test(v))return v.length>2?(+v.slice(0,-2))*60+(+v.slice(-2)):+v;const m=v.match(/^(\d+)[:.,'](\d{1,2})$/);return m?(+m[1])*60+(+m[2]):null};
const ytRange=u=>{let a=null,b=null;try{const x=new URL(u);a=x.searchParams.get('t')||x.searchParams.get('start');b=x.searchParams.get('end')}catch(e){}return [a?parseInt(a):null,b?parseInt(b):null]};
const mmss=s=>s==null?'':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const isImg=p=>/\.(jpe?g|png|webp|gif|heic)$/i.test(p||'');
function exVisible(e){if(S.me?.role==='entrenador')return true;return e.level==='tots'||(S.kids?e.level==='petits':e.level==='grans')}
function exCard(e,coach){const steps=(e.steps||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const lvl=e.level==='petits'?' · Petits':e.level==='grans'?' · Grans':'';
 return `<details class="card ex" data-ex="${e.id}"><summary><span class="ic ${esc(e.cat)}">${EX_IC[e.cat]||''}</span><span><h3>${esc(e.title)}</h3><span class="sub">${esc(e.dose||'')}${coach?esc(lvl):''}</span></span><span class="sub">${e.video_path?(isImg(e.video_path)?'🖼':'▶'):(e.video_url||(typeof EXANIM!=='undefined'&&EXANIM.get(e.title)))?'▶':''}</span></summary>
  <div class="body">${!e.video_path&&!ytId(e.video_url)&&typeof EXANIM!=='undefined'&&EXANIM.get(e.title)?`<div class="anim" data-anim="${esc(e.title)}" data-cat="${esc(e.cat)}"><svg viewBox="0 -45 360 245" role="img" aria-label="Dibuix animat: ${esc(e.title)}"></svg><div class="cap"></div></div>`:''}${!e.video_path&&ytId(e.video_url)?`<div class="yt"><iframe data-yt="${ytId(e.video_url)}" data-ys="${ytRange(e.video_url)[0]??''}" data-ye="${ytRange(e.video_url)[1]??''}" title="Vídeo: ${esc(e.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:''}${e.video_path?(isImg(e.video_path)?`<img alt="${esc(e.title)}" data-vp="${esc(e.video_path)}">`:`<video controls playsinline preload="none" data-vp="${esc(e.video_path)}"></video>`):''}
  ${EX_TAG[e.cat]?`<p class="when ${esc(e.cat)}">${EX_TAG[e.cat]}</p>`:''}
  ${e.cat==='forca'?`<div class="warn safe">${EX_SAFE}</div>`:''}
  ${steps.length?`<ol>${steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
  ${e.water?`<div class="water"><strong>A l'aigua:</strong> ${esc(e.water)}</div>`:''}
  ${e.caution?`<div class="warn"><strong>Compte:</strong> ${esc(e.caution)}</div>`:''}
  <p class="sub" style="margin:8px 2px 0">Si et fa mal, para i explica-ho a l'entrenador.</p>
  ${e.video_url&&!ytId(e.video_url)&&/^https:\/\//.test(e.video_url)?`<p style="margin:10px 0 0"><a class="btn" href="${esc(e.video_url)}" target="_blank" rel="noopener">▶ Mira el vídeo</a></p>`:''}
  ${coach?`<div class="row" style="margin-top:10px"><button class="btn" data-exedit="${e.id}">Edita</button></div>`:''}</div></details>`}
const EX_WHEN={'':'Mobilitat ABANS d\'entrenar, estiraments DESPRÉS d\'entrenar i força només amb supervisió.',mobilitat:'ABANS d\'entrenar o d\'entrar a l\'aigua: 5-8 minuts per despertar el cos.',estiraments:'DESPRÉS d\'entrenar, suaus i sense rebotar. Abans de nedar no: llavors toca mobilitat.',forca:'2-3 dies a la setmana, no seguits. Poques repeticions però ben fetes. Sempre amb supervisió.'};
const EX_TAG={mobilitat:'⏱ Abans d\'entrenar',estiraments:'⏱ Després d\'entrenar',forca:'⏱ 2-3 dies a la setmana, no seguits'};
const EX_SAFE='<strong>Només amb supervisió.</strong> Fes-ho amb l\'entrenador o amb un adult que et vigili, mai sol. I en bones condicions: espai lliure i terra que no rellisqui, roba còmoda i calçat esportiu (o descalç a sobre d\'una estora), havent fet abans la mobilitat, i sense dolor, malaltia ni cansament excessiu.';
function renderExercises(){if($('exWhen'))$('exWhen').textContent=EX_WHEN[exCat||'']||'';$('exChips').innerHTML=EX_CATS.map(([v,l])=>`<button class="chip" data-excat="${v}" aria-pressed="${v===exCat}">${l}</button>`).join('');
 const list=EX.filter(exVisible).filter(e=>!exCat||e.cat===exCat);
 $('exList').innerHTML=list.length?list.map(e=>exCard(e,false)).join(''):'<div class="card"><p class="empty">Encara no hi ha exercicis.</p></div>'}
function renderCoachEx(){$('exCoachList').innerHTML=EX_CATS.slice(1).map(([v,l])=>{const xs=EX.filter(e=>e.cat===v);return xs.length?`<h3 style="margin:18px 4px 0">${l}</h3>`+xs.map(e=>exCard(e,true)).join(''):''}).join('')||'<div class="card"><p class="empty">Encara no hi ha exercicis.</p></div>'}
// Vídeos privats: enllaç temporal en obrir l'exercici.
document.addEventListener('toggle',async e=>{const d=e.target;if(!d.matches?.('details.ex'))return;const an=d.querySelector('.anim');if(an){if(d.open)ExAnimPlayer.start(an);else ExAnimPlayer.stop(an)}const yf=d.querySelector('iframe[data-yt]');
 if(yf){if(d.open)yf.src=`https://www.youtube-nocookie.com/embed/${yf.dataset.yt}?rel=0&playsinline=1&modestbranding=1${yf.dataset.ys?'&start='+yf.dataset.ys:''}${yf.dataset.ye?'&end='+yf.dataset.ye:''}`;else yf.removeAttribute('src')}
 if(!d.open)return;const v=d.querySelector('[data-vp]');if(!v||v.src)return;
 const p=v.dataset.vp;let u=exUrls.get(p);if(!u){const{data}=await sb.storage.from('exercicis').createSignedUrl(p,3600);u=data?.signedUrl;if(u)exUrls.set(p,u)}if(u)v.src=u},true);
document.addEventListener('click',e=>{const c=e.target.closest('[data-excat]');if(c){exCat=c.dataset.excat;renderExercises()}
 const ed=e.target.closest('[data-exedit]');if(ed)openExForm(EX.find(x=>x.id===+ed.dataset.exedit))});
let exEditing=null;
function openExForm(e){exEditing=e||null;$('exFormT').textContent=e?'Edita l\'exercici':'Nou exercici';
 $('exTitle').value=e?.title||'';$('exCat').value=e?.cat||'forca';$('exLevel').value=e?.level||'tots';$('exDose').value=e?.dose||'';$('exSteps').value=e?.steps||'';$('exWater').value=e?.water||'';$('exCaution').value=e?.caution||'';{const u=e?.video_url||'',id=ytId(u),[a,b]=ytRange(u);$('exUrl').value=id?'https://youtu.be/'+id:u;$('exFrom').value=mmss(a);$('exTo').value=mmss(b)}$('exVideo').value='';
 $('exVidNow').textContent=e?.video_path?(isImg(e.video_path)?'Ja té una imatge.':'Ja té un vídeo.')+' Si en tries un altre fitxer, el substituirà.':'';$('exForm').hidden=false;$('exForm').scrollIntoView({behavior:'smooth'})}
$('exNew').onclick=()=>openExForm(null);$('exCancel').onclick=()=>{$('exForm').hidden=true};
$('exForm').onsubmit=async ev=>{ev.preventDefault();const btn=ev.target.querySelector('[type=submit]');btn.disabled=true;btn.textContent='Desant…';
 try{const rec={title:$('exTitle').value.trim(),cat:$('exCat').value,level:$('exLevel').value,dose:$('exDose').value.trim()||null,steps:$('exSteps').value.trim(),water:$('exWater').value.trim()||null,caution:$('exCaution').value.trim()||null,video_url:(()=>{const u=$('exUrl').value.trim();const id=ytId(u);if(!id)return u||null;const a=ytSec($('exFrom').value),b=ytSec($('exTo').value);if(b!=null&&a!=null&&b<=a)throw new Error('El minut final ha de ser després de l\'inicial.');return 'https://www.youtube.com/watch?v='+id+(a!=null?'&t='+a:'')+(b!=null?'&end='+b:'')})()};
  const f=$('exVideo').files[0];if(f){if(f.size>50*1024*1024)throw new Error('El fitxer passa de 50 MB. Retalla\'l o grava\'l més curt.');
   const path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${(f.name.split('.').pop()||'mp4').toLowerCase()}`;btn.textContent='Pujant…';
   const{error:ue}=await sb.storage.from('exercicis').upload(path,f,{contentType:f.type||'video/mp4'});if(ue)throw ue;rec.video_path=path}
  const q=exEditing?sb.from('exercises').update(rec).eq('id',exEditing.id):sb.from('exercises').insert(rec);const{error}=await q;if(error)throw error;
  EX=await loadExercises();renderCoachEx();$('exForm').hidden=true;toast('Exercici desat')}
 catch(err){toast(errMsg(err))}finally{btn.disabled=false;btn.textContent='Desa'}};
// Primera vegada: carrega la biblioteca base.
async function seedExercises(){if(EX.length||typeof EXERCICIS_BASE==='undefined')return;const{error}=await sb.from('exercises').insert(EXERCICIS_BASE.map((e,i)=>({...e,sort:i})));if(!error)EX=await loadExercises()}

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(sb)sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'){S.me=null;show('auth')}});
start();
}
