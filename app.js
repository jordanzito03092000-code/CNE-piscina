'use strict';
// CNE Natació · app mòbil: Ritmes, Competicions (FAN), Resultats i Entrenaments.
const KEY='cne-app-v2';
const ICS_URL='webcal://jordanzito03092000-code.github.io/CNE-piscina/inscripcions.ics';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fold=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

// ——— Ritmes ———
// Temps de sèrie = temps de referència × R(distància de sèrie ÷ distància de referència) ÷ factor de zona.
// R no és proporcional: surt de la corba de temps base de World Aquatics (rècords del món, 2026) de cada estil i piscina.
// Entre dues distàncies oficials s'interpola en escala logarítmica (un exponent de Riegel propi de cada tram);
// fora del rang de l'estil es continua amb la corba del crol; per sota de 50 m, proporcional. Així funciona per a qualsevol distància (25, 75, 150, 300...).
const WA_BASE={
 '25 m':{Home:{'50 Lliure':19.90,'100 Lliure':44.84,'200 Lliure':98.61,'400 Lliure':212.25,'800 Lliure':440.46,'1500 Lliure':846.88,'50 Esquena':22.11,'100 Esquena':48.16,'200 Esquena':105.12,'50 Braça':24.95,'100 Braça':55.28,'200 Braça':119.52,'50 Papallona':21.32,'100 Papallona':47.68,'200 Papallona':106.85,'100 Estils':49.28,'200 Estils':108.88,'400 Estils':234.81},
  Dona:{'50 Lliure':22.83,'100 Lliure':49.93,'200 Lliure':109.36,'400 Lliure':230.25,'800 Lliure':474.00,'1500 Lliure':908.24,'50 Esquena':25.23,'100 Esquena':54.02,'200 Esquena':117.33,'50 Braça':28.37,'100 Braça':62.36,'200 Braça':132.50,'50 Papallona':23.72,'100 Papallona':52.71,'200 Papallona':119.32,'100 Estils':55.11,'200 Estils':121.63,'400 Estils':255.48}},
 '50 m':{Home:{'50 Lliure':20.91,'100 Lliure':46.40,'200 Lliure':102.00,'400 Lliure':219.96,'800 Lliure':452.12,'1500 Lliure':870.67,'50 Esquena':23.55,'100 Esquena':51.60,'200 Esquena':111.92,'50 Braça':25.95,'100 Braça':56.88,'200 Braça':125.48,'50 Papallona':22.27,'100 Papallona':49.45,'200 Papallona':110.34,'200 Estils':112.69,'400 Estils':242.50},
  Dona:{'50 Lliure':23.61,'100 Lliure':51.71,'200 Lliure':112.23,'400 Lliure':234.18,'800 Lliure':484.12,'1500 Lliure':920.48,'50 Esquena':26.86,'100 Esquena':57.13,'200 Esquena':123.14,'50 Braça':29.16,'100 Braça':64.13,'200 Braça':137.55,'50 Papallona':24.43,'100 Papallona':54.60,'200 Papallona':121.81,'200 Estils':125.70,'400 Estils':263.65}}
};
const WA_CURVES={};
function waCurve(pool,stroke){const k=pool+'|'+stroke;if(WA_CURVES[k])return WA_CURVES[k];const B=WA_BASE[pool]||WA_BASE['25 m'];
 const pts=Object.keys(B.Home).filter(e=>e.endsWith(' '+stroke)&&B.Dona[e]).map(e=>{const d=Number(e.split(' ')[0]);return [Math.log(d),(Math.log(B.Home[e])+Math.log(B.Dona[e]))/2]}).sort((a,b)=>a[0]-b[0]);
 // Per sota de 50 m el rècord porta l'avantatge de la sortida de blocs: hi fem servir proporció directa (25 = 50 ÷ 2).
 if(stroke==='Lliure'&&pts.length)pts.unshift([Math.log(10),pts[0][1]-Math.log(5)]);
 return WA_CURVES[k]=pts}
function interp(pts,x){const n=pts.length;let i=0;if(x<=pts[0][0])i=0;else if(x>=pts[n-1][0])i=n-2;else while(pts[i+1][0]<x)i++;const [x0,y0]=pts[i],[x1,y1]=pts[i+1];return y0+(y1-y0)*(x-x0)/(x1-x0)}
function logTime(pool,stroke,d){const x=Math.log(d),free=waCurve(pool,'Lliure'),pts=waCurve(pool,stroke);if(stroke==='Lliure'||pts.length<2)return interp(free,x);
 const lo=pts[0][0],hi=pts[pts.length-1][0];if(x>=lo&&x<=hi)return interp(pts,x);const e=x<lo?lo:hi;return interp(pts,e)+interp(free,x)-interp(free,e)}
// Exponent k de cada tram per categoria i estil (T2 = T1 × (D2/D1)^k), calculat amb el rànquing per edats de la
// Federació Catalana de Natació, piscina de 25 m, temporada 2022/23 (competicions.natacio.cat): mediana del k individual de cada
// nedador que té marca a les dues distàncies del tram. Clau = distància curta del tram (50 = 50-100, 100 = 100-200... 800 = 800-1500).
// Només hi ha trams amb 30 nedadors o més. Si falta un tram: k del crol de la mateixa categoria; si tampoc n'hi ha, el de World Aquatics.
const FCN_K={"Absolut":{"Braça":{"50":1.1084,"100":1.1186},"Esquena":{"50":1.0774,"100":1.1132},"Estils":{"100":1.1139,"200":1.0916},"Lliure":{"50":1.1142,"100":1.1178,"200":1.081,"400":1.0511,"800":1.0238},"Papallona":{"50":1.1521,"100":1.1528}},"Aleví":{"Braça":{"50":1.1023,"100":1.0744},"Esquena":{"50":1.0759,"100":1.0678},"Estils":{"100":1.1026,"200":1.0744},"Lliure":{"50":1.1352,"100":1.1136,"200":1.0771,"400":1.0451,"800":1.0118},"Papallona":{"50":1.1925,"100":1.1307}},"Benjamí":{"Braça":{"50":1.1004,"100":1.0638},"Esquena":{"50":1.0813,"100":1.1166},"Estils":{"100":1.1046,"200":1.058},"Lliure":{"50":1.1879,"100":1.0891,"200":1.0853,"400":1.0262},"Papallona":{"50":1.1752,"100":1.1195}},"Infantil":{"Braça":{"50":1.114,"100":1.1027},"Esquena":{"50":1.0812,"100":1.1013},"Estils":{"100":1.1048,"200":1.0983},"Lliure":{"50":1.1311,"100":1.1327,"200":1.0908,"400":1.0609,"800":1.0159},"Papallona":{"50":1.1868,"100":1.1773}},"Júnior":{"Braça":{"50":1.1123,"100":1.1226},"Esquena":{"50":1.0824,"100":1.115},"Estils":{"100":1.113,"200":1.1064},"Lliure":{"50":1.1214,"100":1.1312,"200":1.0878,"400":1.0549,"800":1.019},"Papallona":{"50":1.1628,"100":1.1731}}};
const PACE_CATS=[['Benjamí','Benjamí'],['Aleví','Aleví'],['Infantil','Infantil'],['Júnior','Júnior'],['Absolut','Absolut']];
const catOfGroup=g=>/prebenj|benj/i.test(g||'')?'Benjamí':/alev/i.test(g||'')?'Aleví':/infan/i.test(g||'')?'Infantil':/j[uú]nior/i.test(g||'')?'Júnior':/absol|m[aà]ster/i.test(g||'')?'Absolut':'';
const SEG=[50,100,200,400,800,1500];
const waK=(pool,stroke,a,b)=>(logTime(pool,stroke,b)-logTime(pool,stroke,a))/Math.log(b/a);
function segK(pool,stroke,cat,i){const a=SEG[i],t=FCN_K[cat]||{};return t[stroke]?.[a]??t.Lliure?.[a]??waK(pool,stroke,a,SEG[i+1])}
// Logaritme del temps relatiu al 50: per sota de 50 m, proporcional (k = 1); per sobre de 1500, es continua amb el k de 800-1500.
function catLogT(pool,stroke,cat,d){const x=Math.log(d),L=SEG.map(Math.log);if(x<=L[0])return x-L[0];let y=0;
 for(let i=0;i<SEG.length-1;i++){const lo=L[i],hi=i===SEG.length-2?Infinity:L[i+1];if(x<=lo)break;y+=segK(pool,stroke,cat,i)*(Math.min(x,hi)-lo)}return y}
const distRatio=(pool,stroke,d,dref,cat='Absolut')=>Math.exp(catLogT(pool,stroke,cat,d)-catLogT(pool,stroke,cat,dref));
// Exponent equivalent (per explicar-ho): T2 = T1 × (D2/D1)^k
const localExp=(pool,stroke,d1,d2)=>(logTime(pool,stroke,d2)-logTime(pool,stroke,d1))/Math.log(d2/d1);
const ZF=CRITERIS.v('zones.factors'),ZONES=[['AEL','AEL',ZF.AEL,'Aeròbic lleuger'],['AEM','AEM',ZF.AEM,'Aeròbic mitjà'],['AEI','AEI',ZF.AEI,'Aeròbic intens'],['VO2','VO₂',ZF.VO2,'VO₂max'],['RP','RP',ZF.RP,'Ritme de prova']];
const zoneF=z=>(ZONES.find(x=>x[0]===z)||[])[2]||0;
const zoneName=z=>z==='VO2'?'VO₂max':z==='TEC'?'Tècnica':z==='VEL'?'Velocitat':z==='REC'?'Recuperació':z;
const pct=f=>String(Math.round(f*1000)/10).replace('.',',')+'%';
const STROKES=[['Lliure','Crol'],['Esquena','Esquena'],['Braça','Braça'],['Papallona','Papallona'],['Estils','Estils']];
const strokeName=s=>(STROKES.find(x=>x[0]===s)||[s,s])[1];
const EVENT_DIST={Lliure:[25,50,100,200,400,800,1500],Esquena:[25,50,100,200],Braça:[25,50,100,200],Papallona:[25,50,100,200],Estils:[100,200,400]};
const eventDists=(stroke,pool)=>EVENT_DIST[stroke].filter(d=>!(stroke==='Estils'&&d===100&&pool==='50 m'));
const TABLE_DIST=[25,50,100,150,200,300,400,800];
const SET_DIST=[25,50,75,100,150,200,300,400,500,800,1000];
const RESTS=[0,10,15,20,30,45,60,90,120,180];
function parseTime(v){v=String(v||'').trim().replace(/\s/g,'').replace(/[’'′]/g,':').replace(/["”″]/g,'');if(!v)return NaN;
 if(!v.includes(':')&&(v.match(/[.,]/g)||[]).length===2)v=v.replace(/[.,]/,':');
 v=v.replace(',','.');const p=v.split(':');if(p.length>2||p.some(x=>x===''||isNaN(Number(x))))return NaN;
 const s=p.length===2?Number(p[0])*60+Number(p[1]):Number(p[0]);return s>=5&&s<=7200&&(p.length<2||Number(p[1])<60)?s:NaN}
function fmt(s){if(!Number.isFinite(s))return '—';if(s>=600){const r=Math.round(s);return `${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`}
 const t=Math.round(s*10),m=Math.floor(t/600),sec=Math.floor(t%600/10),d=t%10;return m?`${m}:${String(sec).padStart(2,'0')},${d}`:`${sec},${d}`}
// Al mòbil només cal escriure números: els dos punts i la coma es posen sols (10530 → 1:05,30; 3850 → 38,50).
const TIME_HINT='Escriu només els números: 10530 = 1:05,30 · 3850 = 38,50';
function digitsToTime(v){const d=String(v||'').replace(/\D/g,'').replace(/^0+(?=\d{3})/,'').slice(0,6);if(d.length<3)return d;
 const cc=d.slice(-2),rest=d.slice(0,-2);if(rest.length<=2)return `${rest},${cc}`;return `${rest.slice(0,-2)}:${rest.slice(-2)},${cc}`}
const mmss=s=>{s=Math.round(s);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const roundUp5=s=>Math.ceil(s/5)*5;
const paceAt=(ref,dist,z,pool=S.pool,stroke=S.stroke,cat=S.paceCat)=>{const D=RITMES.marcaDe(z,dist);return ref&&zoneF(z)?RITMES.zona(ref.t*distRatio(pool,stroke,D,ref.d,cat),D,dist,zoneF(z)):NaN};
// Ritme d'una sèrie de la biblioteca. «RP R200» és el ritme d'un tram del 200, no el temps d'una cursa de la distància de la sèrie.
const refDe=t=>Number((String(t||'').match(/\bR(\d{2,4})\b/)||[])[1])||0;
function paceSet(ref,i,pool,stroke,cat){const D=i.ref||refDe(i.desc);if(!ref||i.zone!=='RP'||!D)return paceAt(ref,i.dist,i.zone,pool,stroke,cat);
 return RITMES.prova({t:ref.t*distRatio(pool,stroke,D,ref.d,cat),d:D},i.dist,RITMES.desDe((i.desc||'')+' '+(i.note||'')))?.t??NaN}
// Ritme calibrat d'un nedador (shared/calibra.js) per a exactament aquesta repetició, o null. o: {z,ref,d,st,pool,txt}.
const calDe=(id,o)=>CALIBRA.aplica(S.fit?.[clClau(id)]?.cal,o);
const restLabel=r=>r?(r<60?r+'"':r%60?`${Math.floor(r/60)}'${r%60}"`:`${r/60}'`):'sense descans';

// ——— Estat ———
// Dues parts: les preferències de l'app (públiques) i les dades dels nedadors i els entrenaments propis (boveda.js, amb compte).
const PKEY_APP='cne-app-priv-v1',PRIV=['swimmers','manual','plan','relayOut','fanSeen','lic','swimmer','rSw','wkRef','fit','own','club'];
let S;try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{S={}}
// Fins a la versió 52 tot anava junt: se separa una sola vegada, i no s'esborra res fins que la còpia nova és desada.
if(S.swimmers){const p={};for(const k of PRIV)if(S[k]!==undefined)p[k]=S[k];
 try{if(!localStorage.getItem(PKEY_APP))localStorage.setItem(PKEY_APP,JSON.stringify(p));for(const k of PRIV)delete S[k];S.time='';if(!BOVEDA.obert()){S.own=p.own||[];S.club=p.club||[]}localStorage.setItem(KEY,JSON.stringify(S))}catch(e){console.warn(e)}}
{const p=BOVEDA.get(PKEY_APP),own=S.own||[],club=S.club||[];for(const k of PRIV)if(!['own','club'].includes(k))delete S[k];
 if(p){Object.assign(S,p);// Els entrenaments fets sense compte passen al compte.
  S.own=[...own.filter(x=>!(p.own||[]).some(y=>y.id===x.id)),...(p.own||[])];S.club=(p.club||[]).length?p.club:club}}
S={paceCat:'Absolut',pool:'25 m',stroke:'Lliure',dist:100,time:'',mode:'taula',zone:'AEI',reps:8,sdist:100,rest:20,swimmer:'',swimmers:[],own:[],club:[],manual:[],libType:'',libCat:'',past:false,fan:null,...S};
migrateOld();if(S.paceCat==='InfJun')S.paceCat='Infantil';
function save(){const pub={...S},pri={};for(const k of PRIV){pri[k]=S[k];if(BOVEDA.obert()||!['own','club'].includes(k))delete pub[k]}
 // Primer les privades: si no hi caben, els entrenaments propis no es treuen de la part pública.
 if(BOVEDA.obert()){if(S.swimmer){pri.time=S.time;pub.time=''}if(!BOVEDA.set(PKEY_APP,pri)){toast('No s’ha pogut desar al mòbil.');return}}
 try{localStorage.setItem(KEY,JSON.stringify(pub))}catch{toast('No s’ha pogut desar al mòbil.')}}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2600)}
// L'app anterior (mode piscina) guardava nedadors i biblioteca del PC: es recuperen una sola vegada.
function migrateOld(){if(!BOVEDA.obert()||localStorage.getItem('cne-piscina-v1')==null)return;try{const old=JSON.parse(localStorage.getItem('cne-piscina-v1')||'null');if(!S.migrated&&old&&old.pkg&&!old.pkg.demo)importPackage(old.pkg,true);S.migrated=true;localStorage.removeItem('cne-piscina-v1')}catch(e){console.warn(e)}}
function importPackage(p,silent){
 if(!p||p.type!=='cne-piscina-paquet'||!Array.isArray(p.swimmers)){if(!silent)toast('No és un fitxer del PC (CNE Manager).');return}
 if(!BOVEDA.obert()){if(!silent)toast('Entra primer amb el teu compte: el fitxer porta dades de nedadors.');return}
 let n=0;p.swimmers.forEach(s=>{const refs=p.refs?.[s.id]||{};const ex=S.swimmers.find(x=>x.id===s.id||x.name===s.name);const yr=Number(s.year)||null,sx=sexCode(s.sex);if(ex){ex.refs={...ex.refs,...refs};ex.group=s.group||ex.group;if(yr)ex.year=yr;if(sx)ex.sex=sx}else{S.swimmers.push({id:s.id||uid(),name:s.name,group:s.group||'',year:yr,sex:sx,refs});n++}});
 if(Array.isArray(p.library))S.club=p.library.filter(l=>l&&l.text&&!String(l.id||'').startsWith('base-')).map(l=>({id:'club-'+(l.id||uid()),name:l.name,type:l.type,style:l.style,text:l.text,cats:l.cats||(l.group?[l.group]:null)}));
 save();if(!silent){toast(`Importat: ${n} nedadors nous${S.club.length?`, ${S.club.length} entrenaments del club`:''}.`);render()}
}
const refOf=(sw,pool,stroke)=>sw?.refs?.[pool]?.[stroke]||null;
const swimmerById=id=>S.swimmers.find(s=>s.id===id);
const sexCode=v=>{const f=String(v||'').trim().toLowerCase();return /^(f|dona|fem|noia)/.test(f)?'F':/^(m|h|home|masc|noi)/.test(f)?'M':''};
function currentRef(){const t=parseTime(S.time);return Number.isFinite(t)?{t,d:Number(S.dist)}:null}

// Al costat de cada recomanació: diu que és una proposta mentre algun dels seus criteris no estigui validat (shared/criteris.js).
const senseValidar=us=>{const t=CRITERIS.avis(us);return t?`<p class="muted small" data-criteri="${us}">${t}</p>`:''};

// ——— Navegació ———
const TITLES={inici:'Inici',ritmes:'Ritmes',competicions:'Competicions',resultats:'Resultats',entrenaments:'Entrenaments',assistencia:'Assistència',planificacio:'Planificació',tests:'Tests de control',nereu:'Nereu'};
function route(){const h=location.hash.replace(/^#/,'')||'inici';const [tab,arg]=h.split('/');return {tab:TITLES[tab]?tab:'inici',arg:arg?decodeURIComponent(arg):''}}
function render(){const r=route();$('#title').textContent=r.arg&&r.tab==='entrenaments'?'Entrenament':TITLES[r.tab];
 $$('#tabs a').forEach(a=>{if(a.dataset.tab===(r.tab==='assistencia'?'inici':['planificacio','tests','nereu'].includes(r.tab)?'entrenaments':r.tab))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 paintTabBadge();
 if(!BOVEDA.obert()&&['assistencia','planificacio','tests','nereu'].includes(r.tab)){$('#title').textContent=TITLES[r.tab];$('#main').innerHTML=entraHTML({assistencia:'l’assistència',planificacio:'la planificació',tests:'els tests de control',nereu:'Nereu'}[r.tab]);return}
 if(r.tab==='inici'&&typeof drawInici==='function')drawInici();else if(r.tab==='assistencia'){if(typeof drawAssist==='function')drawAssist()}else if(r.tab==='planificacio'){if(typeof drawPlan==='function')drawPlan()}else if(r.tab==='tests')drawTests();else if(r.tab==='nereu')drawNereu(r.arg);else if(r.tab==='ritmes')drawRitmes();else if(r.tab==='competicions')r.arg&&typeof drawTria==='function'?drawTria(r.arg):drawComps();else if(r.tab==='resultats')drawResults();else if(r.arg)drawWorkout(r.arg);else drawLibrary();
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
$('#tabs').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&location.hash==='#'+a.dataset.tab){render();window.scrollTo({top:0,behavior:'smooth'})}});

// ——— Pestanya Ritmes ———
function segHTML(id,opts,val){return `<div class="seg" id="${id}" role="group">${opts.map(([v,l])=>`<button type="button" data-v="${esc(v)}" aria-pressed="${String(v)===String(val)}">${esc(l)}</button>`).join('')}</div>`}
function bindSeg(id,fn){$('#'+id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$$(`#${id} button`).forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.v)}}
function drawRitmes(){
 const sw=swimmerById(S.swimmer);
 $('#main').innerHTML=`
 ${segHTML('mode',[['taula','Temps objectiu'],['serie','Tipus d’entrenament']],S.mode).replace('class="seg"','class="seg big"')}
 <section class="card" aria-label="Referència">
  ${BOVEDA.obert()?`<div class="field"><label for="swSel">Nedador</label><div class="row" style="align-items:center"><select id="swSel"><option value="">Cap nedador</option>${S.swimmers.map(s=>`<option value="${esc(s.id)}"${s.id===S.swimmer?' selected':''}>${esc(s.name)}${s.group?' · '+esc(s.group):''}</option>`).join('')}</select><button class="ghost" id="swManage" style="flex:0 0 auto">Nedadors</button></div></div>`:''}
  <div class="field"><span class="lbl">Categoria</span>${segHTML('pcat',PACE_CATS.map(([v,l])=>[v,{Benjamí:'Benj.',Aleví:'Alev.',Infantil:'Inf.',Júnior:'Jún.',Absolut:'Abs.'}[l]||l]),S.paceCat)}</div>
  <div class="field"><span class="lbl">Piscina</span>${segHTML('pool',[['25 m','25 m'],['50 m','50 m']],S.pool)}</div>
  <div class="field"><span class="lbl">Estil</span><div class="chips" id="strokes">${STROKES.map(([v,l])=>`<button class="chip" data-v="${v}" aria-pressed="${v===S.stroke}">${l}</button>`).join('')}</div></div>
  <div class="row field"><div style="flex:0 0 38%"><label for="dist">Prova</label><select id="dist">${eventDists(S.stroke,S.pool).map(d=>`<option value="${d}"${d==S.dist?' selected':''}>${d} m</option>`).join('')}</select></div>
   <div><label for="time">${S.mode==='taula'?'Temps objectiu':'Marca o objectiu'}</label><input id="time" class="time-in" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" placeholder="1:05,30" value="${esc(S.time)}"></div></div>
  <div class="hint" id="timeHint">${TIME_HINT}</div>
  <div id="saveRef"></div>
 </section>
 ${S.mode==='serie'?`<section class="card" aria-label="Sèrie">
  <div class="field"><span class="lbl">Tipus d’entrenament</span><div class="chips wrap" id="zones">${ZONES.map(([z,l,f,n])=>`<button class="chip zchip z-${z}" data-v="${z}" aria-pressed="${z===S.zone}" title="${n}">${l}</button>`).join('')}</div><div class="hint" id="zoneHint"></div></div>
  <div class="row field"><div><span class="lbl">Repeticions</span><div class="stepper"><button type="button" id="repM" aria-label="Menys repeticions">−</button><output id="reps">${S.reps}</output><button type="button" id="repP" aria-label="Més repeticions">+</button></div></div>
   <div><label for="sdist">Distància</label><select id="sdist">${SET_DIST.map(d=>`<option value="${d}"${d==S.sdist?' selected':''}>${d} m</option>`).join('')}</select></div></div>
  <div class="field"><label for="rest">Descans</label><select id="rest">${RESTS.map(r=>`<option value="${r}"${r==S.rest?' selected':''}>${restLabel(r)}</option>`).join('')}</select></div>
 </section>`:''}
 <section class="card" id="out" aria-live="polite"></section>`;
 bindSeg('mode',v=>{S.mode=v;save();drawRitmes()});
 bindSeg('pcat',v=>{S.paceCat=v;save();paintOut()});
 bindSeg('pool',v=>{S.pool=v;if(!eventDists(S.stroke,v).includes(Number(S.dist)))S.dist=100;fillFromSwimmer();save();drawRitmes()});
 $('#strokes').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.stroke=b.dataset.v;if(!eventDists(S.stroke,S.pool).includes(Number(S.dist)))S.dist=S.stroke==='Estils'?200:100;fillFromSwimmer();save();drawRitmes()};
 if($('#swSel'))$('#swSel').onchange=e=>{S.swimmer=e.target.value;const c=catOfGroup(swimmerById(S.swimmer)?.group);if(c)S.paceCat=c;fillFromSwimmer(true);save();drawRitmes()};
 if($('#swManage'))$('#swManage').onclick=swimmersSheet;
 $('#dist').onchange=e=>{S.dist=Number(e.target.value);save();paintOut()};
 $('#time').oninput=e=>{const el=e.target;el.value=digitsToTime(el.value);try{el.setSelectionRange(el.value.length,el.value.length)}catch{}S.time=el.value;save();paintOut()};
 $('#time').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 if(S.mode==='serie'){
  $('#zones').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.zone=b.dataset.v;$$('#zones button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();paintOut()};
  const step=d=>{S.reps=Math.min(40,Math.max(1,S.reps+d));$('#reps').textContent=S.reps;save();paintOut()};
  $('#repM').onclick=()=>step(-1);$('#repP').onclick=()=>step(1);
  $('#sdist').onchange=e=>{S.sdist=Number(e.target.value);save();paintOut()};
  $('#rest').onchange=e=>{S.rest=Number(e.target.value);save();paintOut()};
 }
 paintOut();
}
// En triar un nedador, s'omple la prova i el temps amb la seva referència desada.
function fillFromSwimmer(force){const r=refOf(swimmerById(S.swimmer),S.pool,S.stroke);if(r){S.dist=r.d;S.time=fmtInput(r.t)}else if(force||S.swimmer)S.time=''}
const fmtInput=t=>{const c=Math.round(t*100),m=Math.floor(c/6000),s=Math.floor(c%6000/100),cc=String(c%100).padStart(2,'0');return m?`${m}:${String(s).padStart(2,'0')},${cc}`:`${s},${cc}`};
function paintOut(){
 const ref=currentRef(),out=$('#out'),sw=swimmerById(S.swimmer);
 $('#timeHint').className=S.time&&!ref?'err':'hint';$('#timeHint').textContent=S.time&&!ref?'Temps no vàlid: els segons han de ser menys de 60. Ex.: 10530 = 1:05,30':TIME_HINT;
 const saved=refOf(sw,S.pool,S.stroke);
 $('#saveRef').innerHTML=sw&&ref&&!(saved&&saved.d===ref.d&&Math.abs(saved.t-ref.t)<.005)?`<button class="link" id="saveRefBtn">Desa ${fmt(ref.t)} com a referència de ${esc(sw.name)}</button>`:'';
 if($('#saveRefBtn'))$('#saveRefBtn').onclick=()=>{sw.refs=sw.refs||{};sw.refs[S.pool]={...(sw.refs[S.pool]||{}),[S.stroke]:{t:ref.t,d:ref.d}};save();paintOut();toast('Referència desada.')};
 if(S.mode==='serie'){const z=ZONES.find(x=>x[0]===S.zone);$('#zoneHint').textContent=`${z[3]} · ${pct(z[2])} de la velocitat de referència${RITMES.marcaDe(S.zone,S.sdist)>Math.max(50,S.sdist)?', al ritme del 200':''}`}
 if(!ref&&!(S.mode==='serie'&&groupRows().length)){out.innerHTML=`<p class="empty">Escriu un temps per veure els ritmes.</p>`;return}
 const who=sw?sw.name:'Referència',refTxt=ref?`${ref.d} m ${strokeName(S.stroke).toLowerCase()} en ${fmt(ref.t)} · piscina de ${S.pool} · ${(PACE_CATS.find(x=>x[0]===S.paceCat)||[])[1]||''}`:'';
 if(S.mode==='taula'){
  const rows=TABLE_DIST.filter(d=>d<=Math.max(800,ref.d)).concat(ref.d>800&&!TABLE_DIST.includes(ref.d)?[ref.d]:[]);
  out.innerHTML=`<h2>${esc(who)}</h2><p class="muted" style="margin-top:-6px">${esc(refTxt)}</p>
  <table class="ptable"><thead><tr><th scope="col">Dist.</th>${ZONES.map(([z,l,f])=>`<th scope="col" class="zc-${z}">${l}<small>${pct(f)}</small></th>`).join('')}</tr></thead>
  <tbody>${rows.map(d=>`<tr${d===ref.d?' class="ref"':''}><td>${d}</td>${ZONES.map(([z])=>`<td>${fmt(paceAt(ref,d,z))}</td>`).join('')}</tr>`).join('')}</tbody></table>
  ${provaHTML(ref)}
  <p class="muted small">Temps de nedar sense descans. La columna RP és el temps equivalent en una cursa de cada distància. Les distàncies no són proporcionals: exponents de cada categoria i estil calculats amb el rànquing per edats de la Federació Catalana de Natació (com més llarga, més lent el ritme). Després es divideix pel percentatge de la zona. En AEL, AEM i AEI, per sota de 200 m es fa servir el ritme del 200: amb la marca de 50 o de 100 sortirien massa ràpids.</p>
  <div class="actions"><button class="ghost" id="share">Comparteix la taula</button></div>`;
  $('#share').onclick=()=>share(`Ritmes ${who} · ${refTxt}\n`+rows.map(d=>`${d} m: `+ZONES.map(([z,l])=>`${l} ${fmt(paceAt(ref,d,z))}`).join(' · ')).join('\n'));
  return;
 }
 // Mode sèrie
 const z=S.zone,per=ref?paceAt(ref,S.sdist,z):NaN,send=roundUp5(per+S.rest),setName=`${S.reps>1?S.reps+'×':''}${S.sdist} ${zoneName(z)}${S.rest?' r'+restLabel(S.rest):''}`;
 const grp=groupRows();
 let h=`<h2>${esc(setName)}</h2>`;
 if(ref)h+=`<p class="muted" style="margin-top:-6px">${esc(who)} · ${esc(refTxt)}</p>
  <div class="big-out"><div><span>Cada ${S.sdist} m</span><b class="zc-${z}">${fmt(per)}</b></div><div><span>Sortida cada</span><b>${mmss(send)}</b></div>
  <div class="wide"><span>Total ${S.reps*S.sdist} m</span><b>≈ ${mmss(send*S.reps)}</b></div></div>`;
 if(grp.length)h+=`<h3 style="margin-top:16px">Tot el grup · ${strokeName(S.stroke)} ${S.pool}</h3>
  <table class="ptable"><thead><tr><th scope="col">Nedador</th><th scope="col">Cada ${S.sdist}</th><th scope="col">Sortida</th></tr></thead><tbody>${grp.map(g=>`<tr${g.sw.id===S.swimmer?' class="ref"':''}><td style="white-space:normal">${esc(g.sw.name)}</td><td class="zc-${z}"><b>${fmt(g.per)}</b>${g.cal?'<small>calibrat</small>':''}</td><td>${mmss(roundUp5(g.per+S.rest))}</td></tr>`).join('')}</tbody></table>
  <p class="muted small">Sortida comuna (el més lent + descans): <b>${mmss(roundUp5(Math.max(...grp.map(g=>g.per))+S.rest))}</b></p>`;
 else if(S.swimmers.length)h+=`<p class="muted small">Cap nedador té referència de ${strokeName(S.stroke).toLowerCase()} en piscina de ${S.pool}. Desa-la des del camp de temps.</p>`;
 h+=`<p class="muted small">Sortida = temps de nedar + descans, arrodonida a 5 segons.</p><div class="actions"><button class="ghost" id="share">Comparteix</button></div>`;
 out.innerHTML=h;
 $('#share').onclick=()=>share(`${setName} (${strokeName(S.stroke)}, ${S.pool})\n`+(grp.length?grp.map(g=>`${g.sw.name}: ${fmt(g.per)} · sortida ${mmss(roundUp5(g.per+S.rest))}`).join('\n'):`${who}: ${fmt(per)} · sortida ${mmss(send)}`));
}
// Com es neda aquest temps: el primer 50 surt del podi i els altres, de paret.
function provaHTML(ref){const a=RITMES.repartiment(ref);if(!a)return'';const q=d=>fmt(RITMES.prova(ref,d).t);return`<h3 style="margin-top:16px">Ritme de la prova</h3><table class="ptable"><tbody><tr><td style="white-space:normal">Primer 50, des del podi</td><td><b>${fmt(a[0])}</b></td></tr><tr><td style="white-space:normal">Cada 50, des de paret</td><td><b>${fmt(a[1])}</b></td></tr><tr><td style="white-space:normal">Cada 25, des de paret</td><td><b>${q(25)}</b></td></tr></tbody></table><p class="muted small">Per entrenar el ritme de ${ref.d} es fan servir els temps de paret. Són una estimació: si tens els parcials del nedador, manen ells.</p>`}
function groupRows(){return S.swimmers.map(sw=>{const r=refOf(sw,S.pool,S.stroke),v=window.sesResol?.(sw,{z:S.zone,d:S.sdist,st:S.stroke},S.pool);return r||v?{sw,cal:v?.font==='calibrat'?v.cal:null,per:v?.t??paceAt(r,S.sdist,S.zone,S.pool,S.stroke,catOfGroup(sw.group)||S.paceCat)}:null}).filter(x=>x&&Number.isFinite(x.per)).sort((a,b)=>a.per-b.per)}
async function share(text){try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);toast('Copiat. Ja ho pots enganxar al WhatsApp.')}catch{toast('No s’ha pogut compartir.')}}

// ——— Fulls (diàlegs a la part de baix) ———
function sheet(html,bind){const d=$('#sheet');$('#sheetBody').innerHTML=html;d.showModal();bind&&bind(d);d.onclick=e=>{if(e.target===d)d.close()};$$('#sheet [data-close]').forEach(b=>b.onclick=()=>d.close())}
const sheetHead=t=>`<div class="sheet-head"><h2>${t}</h2><button class="link" data-close>Fet</button></div>`;
function swimmersSheet(){
 if(!BOVEDA.obert())return demanaCompte();
 const yearOpts=v=>{const y=new Date().getFullYear();let o='<option value="">Any</option>';for(let k=y-4;k>=y-80;k--)o+=`<option${k===v?' selected':''}>${k}</option>`;return o};
 const sexOpts=v=>[['','Sexe'],['F','Noia'],['M','Noi']].map(([k,l])=>`<option value="${k}"${k===(v||'')?' selected':''}>${l}</option>`).join('');
 const draw=()=>{$('#swList').innerHTML=S.swimmers.length?S.swimmers.map(s=>{const refs=Object.entries(s.refs||{}).flatMap(([p,o])=>Object.entries(o||{}).map(([st,r])=>`${r.d} ${strokeName(st).toLowerCase()} ${fmt(r.t)} (${p})`));return `<div class="list-row sw-row"><div class="grow"><strong>${esc(s.name)}</strong>${typeof officialCat==='function'&&officialCat(s.year)?` <span class="tag">${esc(officialCat(s.year))}</span>`:''}<div class="muted small">${refs.length?esc(refs.join(' · ')):'Sense referències'}</div><div class="row sw-data"><select data-year="${esc(s.id)}" aria-label="Any de naixement de ${esc(s.name)}">${yearOpts(s.year)}</select><select data-sex="${esc(s.id)}" aria-label="Sexe de ${esc(s.name)}">${sexOpts(s.sex)}</select></div></div><button class="ghost" data-del="${esc(s.id)}" aria-label="Esborra ${esc(s.name)}">Esborra</button></div>`}).join(''):'<p class="muted">Encara no hi ha nedadors. Afegeix-ne un o importa’ls del PC a Ajustos.</p>';
  $$('#swList [data-del]').forEach(b=>b.onclick=()=>{const s=swimmerById(b.dataset.del);if(!confirm(`Vols esborrar la fitxa de ${s.name}? També s’esborrarà als mòbils dels altres entrenadors.`))return;if(typeof NUVOL!=='undefined')NUVOL.treu('ned',nsKey(s));S.swimmers=S.swimmers.filter(x=>x!==s);if(S.swimmer===s.id)S.swimmer='';save();draw()});
  $$('#swList [data-year]').forEach(el=>el.onchange=()=>{const s=swimmerById(el.dataset.year);s.year=Number(el.value)||null;if(typeof officialCat==='function'&&officialCat(s.year))s.group=officialCat(s.year);save();draw()});
  $$('#swList [data-sex]').forEach(el=>el.onchange=()=>{swimmerById(el.dataset.sex).sex=el.value;save()})};
 sheet(`${sheetHead('Nedadors')}<form id="swAdd" style="margin-bottom:8px"><div class="row"><div><label for="swName">Nom</label><input id="swName" autocomplete="off" required></div><button style="flex:0 0 auto">Afegeix</button></div><div class="row sw-data"><select id="swYear" aria-label="Any de naixement">${yearOpts(null)}</select><select id="swSex" aria-label="Sexe">${sexOpts('')}</select></div></form><div id="swList"></div><p class="muted small" style="margin-top:12px">L’any de naixement i el sexe serveixen per saber quines proves pot nedar cada nedador a les competicions. Les referències es desen des de la pestanya Ritmes: tria el nedador, escriu el temps i toca «Desa».</p>`,d=>{
  draw();$('#swAdd').onsubmit=e=>{e.preventDefault();const n=$('#swName').value.trim();if(!n)return;const s={id:uid(),name:n,year:Number($('#swYear').value)||null,sex:$('#swSex').value,refs:{}};if(typeof officialCat==='function'&&officialCat(s.year))s.group=officialCat(s.year);S.swimmers.push(s);S.swimmer=s.id;S.time='';save();$('#swName').value='';$('#swYear').value='';$('#swSex').value='';draw();toast(`${n} afegit.`)};
  d.onclose=()=>{const r=route().tab;if(r==='ritmes')drawRitmes();else if(r==='competicions')render()};
 });
}

// ——— Pestanya Competicions ———
const MONTHS=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
const MON3=['gen','febr','març','abr','maig','juny','jul','ag','set','oct','nov','des'];
const WD=['dg.','dl.','dt.','dc.','dj.','dv.','ds.'];
const D=s=>new Date(s+'T12:00:00');
const daysTo=s=>Math.round((D(s)-D(todayISO()))/864e5);
const dmy=s=>{const d=D(s);return `${WD[d.getDay()]} ${d.getDate()} ${MON3[d.getMonth()]}`};
let fanLoading=false;
function fanEvents(){
 const snap=FAN_SNAPSHOT.events||[],base=S.fan&&S.fan.events?.length?S.fan.events:snap;
 // Els terminis d'inscripció i la normativa vigent vénen de la còpia diària (normatives llegides cada dia).
 const byId=new Map(snap.map(e=>[e.id,e]));
 return base.map(e=>{const s=byId.get(e.id);if(!s||!s.deadline)return s&&s.program?{...e,program:s.program}:e;const links=e.links.filter(l=>l.kind!=='normativa'||l.url===s.deadline.sourceUrl);if(!links.some(l=>l.url===s.deadline.sourceUrl))links.unshift({label:s.deadline.source,url:s.deadline.sourceUrl,kind:'normativa',kindName:'Normativa'});return {...e,deadline:s.deadline,program:s.program,links}});
}
const upcomingDeadlines=()=>fanEvents().filter(e=>e.deadline&&daysTo(e.deadline.close)>=0&&daysTo(e.deadline.close)<=7).sort((a,b)=>a.deadline.close.localeCompare(b.deadline.close));
function paintTabBadge(){const urgent=fanEvents().some(e=>e.deadline&&daysTo(e.deadline.close)>=0&&daysTo(e.deadline.close)<=3);const a=$('#tabs a[data-tab="competicions"] span');a.innerHTML=urgent?'Competicions <i class="dot" aria-label="(inscripcions a punt de tancar)"></i>':'Competicions'}
async function refreshFan(force){
 if(fanLoading)return;const age=S.fan?Date.now()-S.fan.at:Infinity;if(!force&&age<3*3600e3)return;
 fanLoading=true;paintStatus();
 try{const ev=await fanFetchAll();if(ev.length>=Math.ceil((FAN_SNAPSHOT.events||[]).length*.6)){S.fan={at:Date.now(),events:ev};save()}if(force)toast('Calendari actualitzat.')}
 catch{if(force)toast('Sense connexió amb la FAN. Es mostra la darrera còpia.')}
 fanLoading=false;if(route().tab==='competicions')render();paintTabBadge();
}
function paintStatus(){const el=$('#fanStatus');if(!el)return;const when=S.fan?new Date(S.fan.at):D(FAN_SNAPSHOT.checked);
 if(typeof calEstatPinta==='function')calEstatPinta();
 el.textContent=fanLoading?'Actualitzant des de fan.ad…':`Dades de fan.ad · ${S.fan?'actualitzat '+when.toLocaleString('ca',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'còpia del '+when.toLocaleDateString('ca')}`}
function deadlineLine(e){const d=e.deadline;if(!d)return '';const n=daysTo(d.close),plat=esc(d.platform.split(' ')[0]);
 if(n<0)return `<p class="muted small" style="margin:6px 0 0">Inscripcions ${plat} tancades el ${dmy(d.close)}</p>`;
 const open=d.open&&daysTo(d.open)>0;
 return `<p class="dl${n<=3?' urgent':''}">${open?`Inscripcions ${plat}: del ${dmy(d.open)} al ${dmy(d.close)}`:`Inscripcions ${plat}: tanquen ${n===0?'<b>avui</b>':n===1?'<b>demà</b>':`el ${dmy(d.close)} (<b>${n} dies</b>)`}`}</p>`}
// Proves que pot nedar cada nedador segons el programa de la normativa (any de naixement i sexe).
const canSwim=(ev,sw)=>(ev.sex==='X'||!sw.sex||ev.sex===sw.sex)&&ev.years.some(([a,b])=>(a==null||sw.year>=a)&&sw.year<=b);
const evLabel=ev=>`${ev.relay?ev.legs+'x'+ev.dist:ev.dist} ${ev.stroke?strokeName(ev.stroke).toLowerCase():ev.name.replace(/^\d+\s*m\s*/,'')}`;
// El que ha triat el nedador a la seva app. És una preferència: la inscripció la decideix l'entrenador.
const PREF_T={v:' ★ la vol',i:' · li és igual',n:' · prefereix no'};
function programHTML(e){const p=e.program;if(!p||!p.events?.length)return '';const planN=Object.values(S.plan?.[e.id]||{}).reduce((a,l)=>a+l.length,0);
 const withYear=S.swimmers.filter(s=>s.year),missing=S.swimmers.filter(s=>!s.year);
 let rows='',prefN=0;
 for(const sw of withYear){const ind=p.events.filter(ev=>!ev.relay&&canSwim(ev,sw)),rel=p.events.filter(ev=>ev.relay&&canSwim(ev,sw));
  const pf=typeof nsKey==='function'?PRIVAT.prefs(e.id,nsKey(sw)):{},pn=Object.keys(pf).length,pend=pn?PRIVAT.pendents(e.id,nsKey(sw)).length:0;if(pn)prefN++;
  rows+=`<div class="list-row"><div class="grow"><strong>${esc(sw.name)}</strong> <span class="muted small">${sw.year}${sw.sex?' · '+(sw.sex==='F'?'noia':'noi'):''}${pn?' · ha triat proves':''}</span>${pend?`<div class="small">El programa ha canviat i encara no ${pend===1?'ha repassat 1 prova':`ha repassat ${pend} proves`}.</div>`:''}<div class="small">${ind.length?ind.map(ev=>`<button type="button" class="tag plan ghost${PREF_T[pf[prefKey(ev)]]?' pf-'+pf[prefKey(ev)]:''}" data-plan="${esc(e.id)}|${esc(sw.id)}|${ev.n}" aria-pressed="${isPlanned(e.id,sw.id,ev.n)}">${esc(evLabel(ev))}${PREF_T[pf[prefKey(ev)]]||''}</button>`).join(' '):'<span class="muted">Cap prova individual</span>'}</div>${rel.length?`<div class="muted small">Relleus: ${esc(rel.map(evLabel).join(', '))}</div>`:''}</div></div>`}
 const lim=(p.limits||[]).map(l=>`<li>${esc(l)}</li>`).join('');
 const note=!S.swimmers.length?'Afegeix els nedadors (amb any de naixement i sexe) per veure quines proves pot nedar cadascú.':missing.length?`Falta l’any de naixement de: ${esc(missing.map(s=>s.name).join(', '))}.`:'';
 const sexless=withYear.filter(s=>!s.sex).length;
 return `<details class="prog" data-k="prog-${esc(e.id)}"><summary>Proves que pot nedar${withYear.length?` <span class="muted small">(${withYear.length} nedadors${planN?` · ${planN} previstes`:''})</span>`:''}</summary>${withYear.length?`<p class="muted small" style="margin:0 0 4px">Toca les proves on l’has inscrit (queden marcades) i l’app comprovarà que surten a les sèries.</p>`:''}
 ${prefN?`<p class="small" style="margin:0 0 6px">${prefN===1?'1 nedador ha triat':prefN+' nedadors han triat'} proves. Ho veus al costat de cada prova. És una preferència, no una inscripció.</p>`:''}${lim?`<ul class="limits">${lim}</ul>`:''}${rows}${note?`<p class="muted small">${note} <button class="link" data-swimmers>Nedadors</button></p>`:''}${sexless?`<p class="muted small">Als que no tenen sexe hi surten les proves de noies i de nois.</p>`:''}
 <p class="muted small">Segons el programa de proves de la ${esc(p.source.replace(/^NORMATIVA/i,'normativa'))}. Comprova-ho a la normativa abans d’inscriure.</p></details>`}
function evCard(e,next){const d=D(e.start),multi=e.end&&e.end!==e.start,n=daysTo(e.start),ongoing=n<=0&&daysTo(e.end||e.start)>=0;
 const when=ongoing?'<span class="badge gold">Avui</span>':next&&n>0?`<span class="badge gold">D’aquí a ${n===1?'1 dia':n+' dies'}</span>`:'';
 return `<article class="card ev${next?' next':''}"><div class="date"><b>${d.getDate()}</b><span>${MON3[d.getMonth()]}</span>${multi?`<small>al ${D(e.end).getDate()} ${MON3[D(e.end).getMonth()]}</small>`:''}</div>
 <div class="ev-body">${when}<h3>${esc(e.title)}</h3><div class="place">${esc([e.place,e.city].filter(Boolean).join(' · ')||'Lloc pendent')}</div>
 ${e.info.length?`<ul>${e.info.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}${deadlineLine(e)}${!S.past&&e.program?.events?.length&&S.swimmers.length&&typeof trHref==='function'&&daysTo(e.start)>=0?`<a class="btn tr-go" href="${trHref(e.id)}">Proposta de proves ›</a>`:''}${!S.past&&daysTo(e.end||e.start)>=0?`<button type="button" class="ghost" data-cv-ev="${esc(e.id)}">Convocatòria i informació</button>${window.CONV?.resum(e)||''}`:''}${programHTML(e)}${typeof relaysHTML==='function'?relaysHTML(e):''}${typeof seriesHTML==='function'?seriesHTML(e):''}
 <div class="links">${e.links.map(l=>`<a class="k-${l.kind}" href="${esc(l.url)}" target="_blank" rel="noopener" title="${esc(l.label)}">${esc(l.kindName)}</a>`).join('')}<a class="fan" href="${esc(e.url)}" target="_blank" rel="noopener">Fitxa FAN ›</a></div></div></article>`}
function drawComps(){
 // Manté obertes les seccions desplegades quan es torna a pintar (p. ex. en marcar una prova prevista).
 const wasOpen=new Map($$('#main details[data-k]').map(d=>[d.dataset.k,d.open]));
 const all=fanEvents(),t=todayISO();
 const list=S.past?all.filter(e=>(e.end||e.start)<t).reverse():all.filter(e=>(e.end||e.start)>=t);
 const dls=upcomingDeadlines();
 let h=`${segHTML('when',[['0','Properes'],['1','Passades']],S.past?'1':'0').replace('class="seg"','class="seg big"')}
 ${typeof calEstatHTML==='function'?calEstatHTML():''}${!S.past&&dls.length?`<section class="card alert" aria-label="Inscripcions"><h3>Inscripcions a punt de tancar</h3>${dls.map(e=>{const n=daysTo(e.deadline.close);return `<div class="list-row"><div class="grow"><strong>${esc(e.title)}</strong><div class="muted small">${esc(e.deadline.platform.split(' ')[0])} · tanca ${dmy(e.deadline.close)}</div></div><span class="pill${n<=3?' urgent':''}">${n===0?'Avui':n===1?'Demà':n+' dies'}</span></div>`}).join('')}</section>`:''}${!S.past&&typeof seriesAlertHTML==='function'?seriesAlertHTML(all):''}`;
 if(!list.length)h+=`<p class="empty">${S.past?'Encara no hi ha competicions passades aquesta temporada.':'No hi ha competicions properes publicades.'}</p>`;
 let month='';list.forEach((e,i)=>{const m=D(e.start);const key=MONTHS[m.getMonth()]+' '+m.getFullYear();if(key!==month){month=key;h+=`<div class="month">${key}</div>`}h+=evCard(e,!S.past&&i===0)});
 if(!S.past)h+=window.CONV?.altresHTML(all)||'';
 h+=`<div id="calEstat"></div><div class="status"><span class="muted small" id="fanStatus"></span><button class="link" id="fanRefresh">Actualitza</button></div>
 <section class="card"><h3>Avisos d’inscripció a l’iPhone</h3><p class="muted small" style="margin:0 0 10px">Subscriu-te una vegada al calendari d’inscripcions i l’iPhone t’avisarà 3 dies abans que tanqui cada inscripció. Les dates surten de les normatives de la FAN i s’actualitzen soles cada dia.</p><a class="btn" href="${ICS_URL}">Activa els avisos al Calendari</a><p class="muted small" style="margin:10px 0 0">En subscriure’t, desactiva l’opció «Eliminar alertes» perquè sonin els avisos.</p></section>`;
 $('#main').innerHTML=h;paintStatus();
 $$('#main details[data-k]').forEach(d=>{if(wasOpen.has(d.dataset.k))d.open=wasOpen.get(d.dataset.k)});
 if(typeof bindSeries==='function')bindSeries(drawComps);
 if(typeof bindRelays==='function')bindRelays(drawComps);
 bindSeg('when',v=>{S.past=v==='1';save();drawComps()});
 $('#fanRefresh').onclick=()=>refreshFan(true);
 $$('#main [data-cv-ev]').forEach(b=>b.onclick=()=>{const e=all.find(x=>x.id===b.dataset.cvEv);if(e)window.obrirConvocatoria?.(e)});window.CONV?.lliga(all);
 $$('#main [data-swimmers]').forEach(b=>b.onclick=swimmersSheet);
}

// ——— Pestanya Entrenaments ———
const LIB_TYPES=[['','Tots'],['AEL','AEL'],['AEM','AEM'],['AEI','AEI'],['VO2','VO₂'],['RP','RP'],['MRP','MRP'],['TEC','Tècnica'],['VEL','Velocitat'],['REC','Recuperació']];
const CATS=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut','Màster'];
// Entrenaments nous amb font: queden «per validar» fins que un entrenador els accepta. La decisió es desa amb els plans i arriba a tots els entrenadors.
const libVal=id=>{const v=[S.val?.[id],...Object.values(window.PLA?.plans?.()||{}).map(p=>p.val?.[id])].filter(Boolean).sort((a,b)=>b.at-a.at)[0];return v?.t!=null?v:null};
const libMRP=l=>/\bMRP\b/.test(l.text),libTipus=(l,t)=>!t||(t==='MRP'?libMRP(l):l.type===t);
const library=()=>[...S.own.map(l=>({...l,source:'own'})),...(typeof CLUB_LIBRARY!=='undefined'?CLUB_LIBRARY:[]).map(l=>({...l,source:'club'})),...S.club.map(l=>({...l,source:'club'})),...(typeof NEW_LIBRARY!=='undefined'?NEW_LIBRARY:[]).map(l=>({...l,source:'nou',val:libVal(l.id)})),...BASE_LIBRARY.map(l=>({...l,source:'base'}))];
function parseTraining(text){const blocks=[];let cur=null;
 for(const raw of String(text||'').split(/\r?\n/)){let line=raw.trim();if(!line)continue;const cn=globalThis.CONDICIONS?.llegeix(line);if(cn?.cnd)line=cn.text;
  if(line.startsWith('#')){cur={name:line.replace(/^#+\s*/,'')||'Bloc',items:[]};blocks.push(cur);continue}
  if(!cur){cur={name:'Sessió',items:[]};blocks.push(cur)}
  const [body,...np]=line.split('|');const note=np.join('|').trim();const m=body.trim().match(/^(?:(\d+)\s*[x×]\s*)?(\d+)\s*(?:m\b)?\s*(.*)$/i);
  if(!m){cur.items.push({reps:0,dist:0,text:line,note:''});continue}
  let rest='',words=m[3];const r=words.match(/\br\s*([\d,.]*['":][\d'":,.]*)/i)||words.match(/\br\s*(\d+)\b/);if(r){rest=r[1];words=words.replace(r[0],'')}
  // Sortida cada: «cd/1:40» o, si hi ha diversos carrers, «cd/1:25·1:40·1:55».
  let cd='';const c=words.match(/\bcd\/\s*([\d:'"·]+)/i);if(c){cd=c[1];words=words.replace(c[0],'')}
  const zm=words.match(/\b(REC|AEL|AEM|AEI|VO2(?:MAX)?|VO₂(?:MAX)?|RP|TEC|VEL)\b/i);let zone=null;if(zm){zone=zm[1].toUpperCase().replace('VO₂','VO2').replace('MAX','');words=words.replace(zm[0],'')}
  const low=words.toLowerCase(),kind=/peus|cames|kick/.test(low)?'peus':/pull/.test(low)?'pull':/tècnica|tecnica|exercici/.test(low)?'tècnica':/suau|calma|recup/.test(low)?'suau':'nedar';
  cur.items.push({reps:Number(m[1]||1),dist:Number(m[2]),zone,kind,rest,...(cd?{cd}:{}),desc:words.replace(/\s+/g,' ').trim(),note,...(cn?.cnd?{cnd:cn.cnd}:{})})}
 return blocks}
const metres=blocks=>blocks.reduce((n,b)=>n+b.items.reduce((k,i)=>k+i.reps*i.dist,0),0);
const forCat=(l,c)=>!c||!l.cats||!l.cats.length||l.cats.includes(c);
function drawLibrary(){if(window.fisLib?.())return;
 const q=fold(S.libQ||'');
 $('#main').innerHTML=`${typeof planCap==='function'?planCap():''}${window.fisSeg?.()||''}<input type="search" class="search" id="libQ" placeholder="Cerca: 100, braça, viratges…" value="${esc(S.libQ||'')}" aria-label="Cerca entrenaments">
 <div class="chips" id="libTypes" style="margin-bottom:10px">${LIB_TYPES.map(([v,l])=>`<button class="chip" data-v="${v}" aria-pressed="${v===S.libType}">${l}</button>`).join('')}</div>
 <div class="field"><select id="libCat" aria-label="Categoria"><option value="">Totes les categories</option>${CATS.map(c=>`<option${c===S.libCat?' selected':''}>${c}</option>`).join('')}</select></div>
 <div class="as-two field"><a class="btn ghost" href="#tests">Tests de control</a><a class="btn ghost" href="#nereu">Pregunta a Nereu</a></div>
 <div id="libPend" class="field"></div><div id="libList"></div><button class="fab" id="libNew">＋ Nou</button>`;
 const paint=()=>{const q=fold(S.libQ||'');const tots=library(),pend=tots.filter(l=>l.source==='nou'&&!l.val),items=tots.filter(l=>libTipus(l,S.libType)&&(!S.libPend||pend.includes(l))&&forCat(l,S.libCat)&&(!q||q.split(/\s+/).every(w=>fold(`${l.name} ${l.style} ${l.type} ${l.text} ${(l.cats||[]).join(' ')}`).includes(w))));
  $('#libPend').innerHTML=pend.length||S.libPend?`<button type="button" class="chip" aria-pressed="${!!S.libPend}">Per validar <b>${pend.length}</b></button>`:'';$('#libPend').onclick=e=>{if(!e.target.closest('button'))return;S.libPend=S.libPend?0:1;if(S.libPend){S.libType=S.libCat='';S.libQ=''}save();drawLibrary()};
  $('#libList').innerHTML=items.length?`<p class="muted small" style="margin:0 4px 8px">${items.length} entrenaments</p>`+items.map(l=>`<button class="lib-item" data-id="${esc(l.id)}"><span class="tag zc-${esc(l.type)}">${esc(l.type==='VO2'?'VO₂':l.type)}</span><span><strong>${esc(l.name)}</strong><span class="meta">${metres(parseTraining(l.text))} m · ${esc(strokeName(l.style)||'')}${l.cats?' · '+esc(l.cats.join(', ')):''}${l.source==='own'?' · Meu':l.source==='club'?' · Club':''}</span>${l.source==='nou'?`<span class="lib-v ${l.val?l.val.t?'ok':'no':''}">${l.val?l.val.t?'✓ Validat':'Descartat':'Per validar'}</span>`:''}</span><span class="chev" aria-hidden="true">›</span></button>`).join(''):'<p class="empty">Cap entrenament amb aquests filtres.</p>';
  $$('#libList [data-id]').forEach(b=>b.onclick=()=>{location.hash='#entrenaments/'+encodeURIComponent(b.dataset.id)})};
 $('#libQ').oninput=e=>{S.libQ=e.target.value;save();paint()};
 $('#libTypes').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.libType=b.dataset.v;$$('#libTypes button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();paint()};
 $('#libCat').onchange=e=>{S.libCat=e.target.value;save();paint()};
 $('#libNew').onclick=()=>editWorkout();
 paint();
}
const strokeOf=(txt,def)=>{const t=fold(txt);return /esquena/.test(t)?'Esquena':/braca|braza/.test(t)?'Braça':/papallona|dofi/.test(t)?'Papallona':/estils/.test(t)?'Estils':/crol|lliure/.test(t)?'Lliure':def};
function drawWorkout(id){
 const l=library().find(x=>x.id===id);if(!l){location.hash='#entrenaments';return}
 const blocks=parseTraining(l.text),hasZones=blocks.some(b=>b.items.some(i=>zoneF(i.zone)));
 const ref=currentRef();const opts=[['','Sense ritmes'],...(ref?[['ref',`Ritmes: ${ref.d} ${strokeName(S.stroke).toLowerCase()} ${fmt(ref.t)}`]]:[]),...S.swimmers.filter(s=>Object.keys(s.refs||{}).length).map(s=>[s.id,s.name])];
 const want=S.wkRef??(ref?'ref':''),pick=opts.some(o=>o[0]===want)?want:'';
 const paceFor=i=>{if(/\bep\b|estil propi/i.test(i.desc||''))return null;if(!pick||!zoneF(i.zone)||!i.dist||['peus','pull','tècnica'].includes(i.kind))return null;const st=strokeOf(i.desc,l.style==='Estils'?'Estils':l.style)||'Lliure';
  let r;if(pick==='ref'){if(st!==S.stroke&&!(st===l.style&&S.stroke===l.style))return null;r={...ref,pool:S.pool}}else{const sw=swimmerById(pick);return window.sesResol?.(sw,{z:i.zone,ref:i.ref||refDe(i.desc)||0,d:i.dist,st,t:i.desc||'',nota:i.note||'',cnd:i.cnd},S.pool)?.t??null}
  return r?paceSet(r,i,S.pool,st,pick==='ref'?S.paceCat:(catOfGroup(swimmerById(pick)?.group)||S.paceCat)):null};
 $('#main').innerHTML=`<button class="link back" id="back">‹ Biblioteca</button>
 <section class="card"><span class="badge zc-${esc(l.type)}">${esc(zoneName(l.type))}</span><h2>${esc(l.name)}</h2><p class="muted" style="margin:0">${metres(blocks)} m · ${esc(strokeName(l.style)||'')}${l.cats?' · '+esc(l.cats.join(', ')):''}</p>
 ${hasZones&&opts.length>1?`<div class="field" style="margin-top:12px"><label for="wkRef">Mostra els ritmes de</label><select id="wkRef">${opts.map(([v,t])=>`<option value="${esc(v)}"${v===pick?' selected':''}>${esc(t)}</option>`).join('')}</select><div class="hint">Piscina de ${S.pool} (es canvia a Ritmes).</div></div>`:hasZones?`<p class="hint">Per veure els ritmes de cada sèrie, escriu un temps a la pestanya Ritmes o afegeix nedadors.</p>`:''}
 ${blocks.map(b=>`<div class="block"><h3>${esc(b.name)}</h3>${b.items.map(i=>{const p=paceFor(i);return `<div class="set"><div class="what">${i.dist?`<b>${i.reps>1?i.reps+'×':''}${i.dist}</b> ${i.zone?`<b class="zc-${i.zone}">${esc(zoneName(i.zone))}</b> `:''}${esc(i.desc)}${i.rest?` <span class="muted">· r${esc(i.rest)}</span>`:''}${i.cd?` <span class="muted">· cd/${esc(i.cd.replace(/·/g,' · '))}</span>`:''}`:esc(i.text)}${i.note?`<span class="note">${esc(i.note)}</span>`:''}${i.cnd?`<span class="note">${CONDICIONS.llista(i.cnd).join(' · ')}</span>`:''}</div>${p?`<div class="pace zc-${i.zone}">${fmt(p)}<small>cada ${i.dist}</small></div>`:''}</div>`}).join('')}</div>`).join('')}
 </section>${window.libFitxa?libFitxa(l):''}
 <div class="actions">${l.source==='own'?`<button class="ghost" id="wkEdit">Edita</button><button class="ghost" id="wkDel">Esborra</button>`:`<button class="ghost" id="wkDup">Copia per editar</button>`}<button class="ghost" id="wkShare">Comparteix</button></div>`;
 $('#back').onclick=()=>{location.hash='#entrenaments'};
 if($('#wkRef'))$('#wkRef').onchange=e=>{S.wkRef=e.target.value;save();drawWorkout(id)};
 if($('#wkEdit'))$('#wkEdit').onclick=()=>editWorkout(l);
 if($('#wkDel'))$('#wkDel').onclick=()=>{if(!confirm('Vols esborrar aquest entrenament?'))return;if(typeof NUVOL!=='undefined')NUVOL.treu('own',l.id);S.own=S.own.filter(x=>x.id!==l.id);save();location.hash='#entrenaments'};
 if($('#wkDup'))$('#wkDup').onclick=()=>editWorkout({...l,id:null,name:l.name+' (meu)'});
 $('#wkShare').onclick=()=>share(`${l.name} · ${metres(blocks)} m\n\n${l.text}`);
}
function editWorkout(l={}){
 sheet(`${sheetHead(l.id?'Edita l’entrenament':'Nou entrenament')}<form id="wkForm">
 <div class="field"><label for="wName">Nom</label><input id="wName" required value="${esc(l.name||'')}"></div>
 <div class="row field"><div><label for="wType">Tipus</label><select id="wType">${LIB_TYPES.slice(1).filter(x=>x[0]!=='MRP').map(([v,t])=>`<option value="${v}"${v===(l.type||'AEL')?' selected':''}>${t}</option>`).join('')}</select></div><div><label for="wStyle">Estil</label><select id="wStyle">${STROKES.map(([v,t])=>`<option value="${v}"${v===(l.style||'Lliure')?' selected':''}>${t}</option>`).join('')}</select></div></div>
 <div class="field"><label for="wText">Sèries (una per línia)</label><textarea id="wText" required spellcheck="false" placeholder="# Escalfament&#10;400 suau&#10;# Principal&#10;8x100 AEI r20&quot; | nota">${esc(l.text||'')}</textarea><div class="hint">Blocs amb <b># Nom</b>. Sèrie: <b>8x100 AEI r20"</b>. Nota després de <b>|</b>. Tipus: AEL, AEM, AEI, VO2, RP. Condicions, si vols: <b>{material: aletes; sortida: podi; execució: constant}</b>.</div></div>
 <button style="width:100%">Desa</button></form>`,d=>{
  $('#wkForm').onsubmit=e=>{e.preventDefault();const item={id:l.id&&l.source==='own'?l.id:'own-'+uid(),name:$('#wName').value.trim(),type:$('#wType').value,style:$('#wStyle').value,text:$('#wText').value.trim(),cats:l.cats||null};
   const er=window.revisaEntrenament?.(item).errors||[];if(er.length&&!confirm(`Revisa-ho abans de desar:\n\n${er.map(x=>'· '+x.t).join('\n')}\n\nEl vols desar igualment?`))return;
   const i=S.own.findIndex(x=>x.id===item.id);if(i>=0)S.own[i]=item;else S.own.unshift(item);save();d.close();toast('Entrenament desat.');location.hash='#entrenaments/'+encodeURIComponent(item.id);render()}});
}

// ——— Ajustos ———
function demanaCompte(){$('#settingsBtn').click();setTimeout(()=>{$('#nsEmail')?.scrollIntoView({block:'center'});$('#nsEmail')?.focus()},80)}
document.addEventListener('click',e=>{if(e.target.closest('[data-entra]'))demanaCompte()});
$('#settingsBtn').onclick=()=>sheet(`${sheetHead('Ajustos')}
 <h3>Importa del PC</h3><p class="muted small">Fitxer «cne-piscina-paquet» de CNE Manager (Resum → Mode piscina). Afegeix els nedadors amb les seves marques i la biblioteca del club.</p>
 <label class="btn ghost" for="pkgFile" style="text-transform:none;letter-spacing:0;font-size:16px">Tria el fitxer…</label><input type="file" id="pkgFile" accept=".json,application/json" class="sr">
 <h3 style="margin-top:20px">Factors de ritme del club</h3><p class="muted small">${ZONES.map(([z,l,f,n])=>`${l} ${pct(f)} (${n})`).join(' · ')}.<br>Temps de sèrie = temps de referència convertit a la distància de la sèrie ÷ factor. La conversió fa servir un exponent per tram (Riegel) de cada categoria i estil, calculat amb el rànquing per edats de la FCN; World Aquatics només omple els trams sense dades.</p>
 <div id="nsBox"></div>
 <div id="accBox"></div>
 <h3 style="margin-top:20px">Dades</h3><p class="muted small">Les fitxes i els entrenaments es desen en aquest mòbil. Els resultats, l’assistència i la planificació també són, en privat, al compte del club. ${BOVEDA.obert()?S.swimmers.length+' nedadors · ':''}${S.own.length} entrenaments propis · ${S.club.length} del club.</p>`,()=>{
 $('#pkgFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{importPackage(JSON.parse(rd.result))}catch{toast('Aquest fitxer no es pot llegir.')}$('#sheet').close()};rd.readAsText(f)};if(typeof nsMount==='function')nsMount()});

try{if(typeof syncFanSwimmers==='function')syncFanSwimmers()}catch(e){console.warn(e)}
render();
refreshFan(false);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshFan(false);paintTabBadge();if(typeof refreshResults==='function')refreshResults(false)}});
if(typeof refreshResults==='function')refreshResults(false);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
