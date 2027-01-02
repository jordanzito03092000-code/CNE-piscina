// Planificació de temporada per grup: any, mes, setmana i dia; cicles, competicions prioritàries i afinament; pla i fet.
// Es desa sempre al mòbil i s'envia a Supabase quan hi ha connexió i s'ha entrat com a entrenador (Ajustos).
{
const P=PLAN,A=ASSIST,DS=DESAT,PKEY='cne-plan-v1',UKEY='cne-plan-ui';
const K={base:'Base',especific:'Específic',competicio:'Competició',tecnica:'Tècnica',transicio:'Descans'};
const Z=[['AEL','Lleuger'],['AEM','Mitjà'],['AEI','Intens'],['VO2','Molt intens'],['RP','Ritme de prova']],zn=z=>z==='VO2'?'VO₂':z;
const DN=['Dl','Dt','Dc','Dj','Dv','Ds','Dg'],DL=['Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte','Diumenge'];
const llegeix=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return d}};
let D={plans:{},set:{},err:{},...BOVEDA.get(PKEY)},U=llegeix(UKEY,{g:'',mon:'',d:''}),rpe={},timer=null,busy=false,again=false,nou={};
// Si el mòbil no té espai, primer es treuen les setmanes que ja són al servidor. Si tot i així no hi cap, es diu i queda dit fins que es pugui desar.
let sensePlaca=false;
const desa=()=>{let ok=BOVEDA.set(PKEY,D);if(!ok&&BOVEDA.obert()){lleuger([1,3]);ok=BOVEDA.set(PKEY,D)}sensePlaca=!ok&&BOVEDA.obert();if(!ok)toast('No s’ha pogut desar al mòbil.');return ok};
const desaU=()=>{try{localStorage.setItem(UKEY,JSON.stringify(U))}catch{}};
const grups=()=>window.assistGrups?window.assistGrups():[];
const G=()=>{const l=grups();return l.find(g=>g.id===U.g)||l[0]||null};
const pla=g=>{const p=g&&D.plans[g.id];return p&&!p.deleted&&p.m?.length?p:null};
const curt=s=>+s.slice(8)+' '+MON3[+s.slice(5,7)-1],rang=(a,b)=>a===b?curt(a):a.slice(0,7)===b.slice(0,7)?+a.slice(8)+' a '+curt(b):curt(a)+' a '+curt(b);
const n1=x=>x.toLocaleString('ca',{maximumFractionDigits:1}),met=x=>x.toLocaleString('ca')+' m',sum=(a,f)=>a.reduce((s,x)=>s+(f(x)||0),0),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const href=(v,x)=>'#planificacio/'+v+(x?'/'+encodeURIComponent(x):'');
const lloc=()=>{const[,v,x]=location.hash.replace(/^#/,'').split('/');return[v==='dia'||v&&Object.hasOwn(V,v)?v:'set',x?decodeURIComponent(x):'']};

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
// Resum d'un entrenament posat: metres, zones i estils. Un sol càlcul per a tot (shared/sessions.js, classifica).
const cacheRes=new WeakMap(),resSes=s=>{let r=cacheRes.get(s);if(!r){const c=SESSIONS.classifica(s);cacheRes.set(s,r={m:c.m,z:c.zones,st:c.estils})}return r};
// Els entrenaments d'un dia, per categoria. D'una setmana que no és sencera al mòbil en queda el resum.
const sesDe=(p,gid,d)=>{const o={};for(const[c,s]of Object.entries(p.days[d]?.ses||{}))if(!FISIC.esFis(c))o[c]=resSes(s);const st=D.set[DS.idS(gid,DS.monday(d))];if(st?.fora)for(const[k,x]of Object.entries(st.res||{})){const[q,c]=DS.parteix(k);if(q===d&&!o[c]&&!FISIC.esFis(c))o[c]=x}return o};
// Més d'una sessió el mateix dia. La primera és la del cicle; les altres les afegeix l'entrenador i són a days[d].jor. U.ss diu quina es mira, només per al dia U.ssd.
const jorns=(p,d)=>[1,...Object.keys(p.days[d]?.jor||{}).map(Number).filter(n=>n>1).sort()],ssDe=(p,d)=>U.ssd===d&&jorns(p,d).includes(+U.ss)?+U.ss:1;
// El dia vist des d'una sessió: durada, hora, metres i objectius seus.
const diaS=(m,x,n)=>{if(!x||x.off)return x;const p=m.p,J=jorns(p,x.d);n??=ssDe(p,x.d);const o=p.days[x.d]?.jor?.[n]||{},fr=A.slotsOn(m.g,x.d).filter(s=>s.d===A.wd(x.d)).sort((a,b)=>(a.t||'')<(b.t||'')?-1:1);
 if(n<2)return{...x,ss:1,jor:o,h:o.h||fr[0]?.t||'',min:J.length>1&&fr.length>1&&p.days[x.d]?.min==null?Number(fr[0].min):x.min};
 return{...x,ss:n,jor:o,ed:false,t:o.n||'',h:o.h||fr[n-1]?.t||'',min:o.min??(fr[n-1]?Number(fr[n-1].min):p.min||60),m0:o.m??null,m:0,parts:[],font:'cicle',z:'AEL',dry:o.tp==='aigua'?'':'Treball físic',lib:null}};
// Totes les sessions d'un dia, per hora si se sap i, si no, en l'ordre en què s'han afegit.
const sessionsDia=(m,x)=>x&&!x.off?jorns(m.p,x.d).map(n=>diaS(m,x,n)).sort((a,b)=>a.h&&b.h?a.h<b.h?-1:a.h>b.h?1:a.ss-b.ss:a.ss-b.ss):[];
const esFora=(gid,mon)=>!!D.set[DS.idS(gid,mon)]?.fora;
// El pla d'un grup, sense tocar què es mira. «cru» és el dia segons el cicle; «dia» hi posa els metres dels entrenaments que ja té.
function nucli(g){const p=pla(g);if(!p)return null;const C=comps(p),W=P.weeks(p,C),x=ctx(g),m={g,p,C,W,F:window.assistFets(g.id),avui:todayISO(),fi:A.addDays(p.start,7*W.length-1),_w:{}},cd=new Map();
 m.cru=d=>P.day(p,W,C,d,x);m.ses=d=>sesDe(p,g.id,d);
 m.dia=d=>{if(cd.has(d))return cd.get(d);let y=m.cru(d);if(y){const ST=y.off?{}:m.ses(d),S0=p.days[d]?.ty==='FISIC'?{}:Object.fromEntries(Object.entries(ST).filter(([k])=>FISIC.nSes(k)<2)),ks=Object.keys(S0);let parts=[];
   if(ks.length){const L=focusSetmana(m,Math.floor(P.diff(p.start,d)/7)).W[d]||[];parts=L.map(q=>({id:q.id,cat:q.cat,n:q.qui.length,pct:p.cats?.[q.cat],ses:S0[q.id]||null}));if(!parts.some(q=>q.ses))parts=ks.map(k=>({id:k,cat:k.replace(/\d$/,''),n:1,ses:S0[k]}))}
   y=P.real(y,parts);
   for(let n=2;n<=FISIC.MAXS;n++){const kn=Object.keys(ST).filter(k=>FISIC.nSes(k)===n);if(!kn.length)continue;const L=focusSetmana(m,Math.floor(P.diff(p.start,d)/7)).W[d]||[];let q=L.map(q=>({id:q.id,cat:q.cat,n:q.qui.length,ses:ST[FISIC.clauS(q.id,n)]||null}));if(!q.some(q=>q.ses))q=kn.map(k=>({id:FISIC.cat(k),cat:FISIC.cat(k).replace(/\d$/,''),n:1,ses:ST[k]}));y=P.afegeix(y,q)}}cd.set(d,y);return y};
 m.dies=k=>[0,1,2,3,4,5,6].map(n=>m.dia(A.addDays(W[k].mon,n))).filter(Boolean);m.cs=(a,b)=>C.filter(c=>veu(p,c)&&c.e>=a&&c.d<=b);return m}
function M(g=G()){const m=nucli(g);if(!m)return null;const{p,W,avui,fi}=m;
 const now=Math.floor(P.diff(p.start,avui)/7);let i=W.findIndex(w=>w.mon===U.mon);if(i<0)i=cl(now,0,W.length-1);U.mon=W[i].mon;
 if(!(U.d>=p.start&&U.d<=fi))U.d=avui>=p.start&&avui<=fi?avui:W[i].mon;
 return Object.assign(m,{now,i})}
// Per a l'assistència: què toca avui a aquest grup (metres repartits si hi ha dues sessions el mateix dia).
window.planDia=(gid,d)=>{const g=grups().find(x=>x.id===gid),p=pla(g);if(!p||d<p.start)return null;const x=nucli(g).dia(d);if(!x||x.off)return null;const n=A.slotsOn(g,d).filter(s=>s.d===A.wd(d)).length||1;return{t:x.t,z:p.days[d]?.ty==='FISIC'?'FÍSIC':p.days[d]?.ty?zn(p.days[d].ty):zn(x.z),dry:x.dry,font:x.font,parts:x.parts,m:x.font==='cicle'?Math.round(x.m/n/100)*100:Math.round(x.m/n)}};

function canvi(msg,fn){const g=G(),abans=JSON.stringify(D.plans[g.id]);fn(D.plans[g.id]);toca(g.id);pinta();
 avis(msg,()=>{const{v=0,h}=D.plans[g.id]||{};D.plans[g.id]={...JSON.parse(abans),v,...(h?{h}:{})};toca(g.id);pinta()})}
const toca=id=>{D.plans[id].dirty=Date.now();delete D.err[id];desa();if(typeof nsSoon==='function')nsSoon();clearTimeout(timer);timer=setTimeout(sincronitza,1500)};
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
 return{tots,l:S.swimmers.filter(s=>tots||dins.has(nsKey(s))).map(s=>{const k=nsKey(s);return{k,sw:s,name:s.name,year:s.year,sex:s.sex,days:dins.get(k)?.days||null,prior:id=>m.p.ind?.[k]?.c?.[id]?.p,marques:per[k]||per[s.id]||{},prefs:id=>PRIVAT.prefs(id,k),previst:id=>S.plan?.[id]?.[s.id]||[]}})}}
function focusSetmana(m,i){if(m._w[i])return m._w[i];if(!m.W[i])return{ds:[],N:{l:[]},C:[],W:{}};const ds=[0,1,2,3,4,5,6].map(n=>m.cru(A.addDays(m.W[i].mon,n))).filter(Boolean),N=m._n??=nedadors(m),C=m._c??=ambProves(m),tria={};for(const x of ds)if(m.p.days[x.d]?.fo)tria[x.d]=m.p.days[x.d].fo;return m._w[i]={ds,N,C,W:T.setmana(ds,N.l,C,tria)}}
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
// Zones amb el nom i l'ordre de la fitxa de l'entrenament. Les estimades se sumen a les seves.
const ZO=['Suau','REC','TEC','Cames','AEL','AEM','AEI','VO2','RP','VEL'],nomZ=z=>z==='Suau'||z==='Cames'?z:sesNT(z),zonesTot=s=>{const o={...s.ses};s.est.forEach((v,i)=>{if(v)o[Z[i][0]]=(o[Z[i][0]]||0)+v});return ZO.map(z=>[z,o[z]||0]).filter(q=>q[1]>=50)};
const zonaBar=(o,T)=>`<div class="gw-b" aria-hidden="true">${ZO.filter(z=>o[z]).map(z=>`<i class="gz-${z}" style="flex:${o[z]}"></i>`).join('')}</div><p class="gw-k">${ZO.filter(z=>o[z]).map(z=>`<span class="gz-${z}"><i></i>${nomZ(z)} ${n1(o[z]/1000)} km · ${Math.round(o[z]/T*100)} %</span>`).join('')}</p>`;
const origenHTML=s=>s.mse&&s.mes?`<p class="muted small gw-o">${n1(s.mse/1000)} km d’entrenaments posats i ${n1(s.mes/1000)} km estimats pel cicle.</p>`:s.mes?'<p class="muted small gw-o">Tot estimat pel cicle: encara no hi ha cap entrenament posat.</p>':'';
const partsHTML=x=>x.parts.length?`<p class="muted small gw-pa">${x.parts.length===1&&x.parts[0].ses?'Metres de l’entrenament posat.':x.parts.map(q=>`<span style="white-space:nowrap">${esc(q.cat)} ${q.ses?'':'≈ '}${met(q.m)}</span>`).join(' · ')}${x.mes?'. El que porta ≈ encara no té entrenament i s’estima pel cicle.':''}</p>`:'<p class="muted small gw-pa">Metres estimats pel cicle.</p>';
const cmp=(l,a,b,u)=>{const x=Math.max(a,b)||1;return `<div class="pl-cmp"><div><b>${l}</b><b>${a&&b!=null?(b===a?'igual':(b>a?'+':'−')+u(Math.abs(b-a))):''}</b></div><div class="r"><span>Pla</span><div><i class="p" style="width:${a/x*100}%"></i></div><em>${u(a)}</em></div><div class="r"><span>Fet</span><div><i class="f" style="width:${b/x*100}%"></i></div><em>${u(b)}</em></div></div>`};
// Càrrega = minuts × duresa. La duresa feta és la mitjana de «Com estàs», només si han respost 3 nedadors o més.
function carrega(m,ds){const R=rpe[m.g.id]?.d||{},ok=ds.filter(x=>x.d<m.avui&&R[x.d]&&!m.F[x.d]?.no&&!x.off&&m.F[x.d]);if(!ok.length)return'';
 return cmp('Càrrega',sum(ok,x=>x.min*x.r),Math.round(sum(ok,x=>x.min*R[x.d])),x=>x>=10000?n1(Math.round(x/100)/10)+' mil':x.toLocaleString('ca'))+`<p class="muted small">Minuts per duresa. ${ok.length===1?'1 dia':ok.length+' dies'} amb 3 respostes o més a «Com estàs».</p>`}
// Els dies d'abans de la primera llista no compten com a pendents.
function realitat(m,ds,buit){const ini=Object.keys(m.F).sort()[0];if(!ini)return ds.some(x=>x.d<m.avui)?`<section class="card"><h3>Pla i fet</h3><p class="muted small" style="margin:0">${buit}</p></section>`:'';ds=ds.filter(x=>x.d>=ini);const c=P.compare(ds,m.F,m.avui);if(!c.n&&!c.falten)return'';
 return `<section class="card"><h3>Pla i fet</h3>${c.n?cmp('Metres',c.pm,c.fm,x=>x>=10000?n1(Math.round(x/100)/10)+' km':met(x)):`<p class="muted small">${buit}</p>`}${c.falten?`<p class="muted small">${c.falten===1?'1 dia passat no té':c.falten+' dies passats no tenen'} els metres apuntats: no se sap què s’hi va fer i queden fora d’aquesta comparació.</p>`:''}${carrega(m,ds)}</section>`}
function setmana(m,i){const{p,W}=m,w=W[i],ds=m.dies(i),end=A.addDays(w.mon,6),c=P.compare(ds,m.F,m.avui);
 return `<div class="pl-nav"><button type="button" class="ghost" data-w="-1" aria-label="Setmana anterior"${i?'':' disabled'}>‹</button><div><strong>${rang(w.mon,end)}</strong><span class="muted small"><i class="k ${w.m.k}"></i>${esc(w.m.name)}, setmana ${w.j+1} de ${w.m.w}</span></div><button type="button" class="ghost" data-w="1" aria-label="Setmana següent"${i<W.length-1?'':' disabled'}>›</button></div>
 <div class="pl-sum"><span><b>${n1(sum(ds,x=>x.m)/1000)}</b> km previstos</span>${c.n?`<span><b>${n1(c.fm/1000)}</b> km fets</span>`:''}${i===m.now?'<span class="pill">Aquesta setmana</span>':''}</div>${w.t<1?`<p class="pl-note">Afinament per a ${esc(w.a.t)}: ${Math.round((1-w.t)*100)} % menys de metres, ${AFINAMENT.de(p,w.a.id)?.heretat?'posat per l’app en un pla antic. Falta que el revisis.':'com has decidit tu.'}</p>`:''}${m.cs(w.mon,end).map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}, ${quan(c)}</span></p>`).join('')}`}
const filaC=(p,c)=>`<div class="list-row"><div class="grow"><strong>${esc(c.t)}</strong><div class="muted small">${quan(c)} · ${esc(c.f)}</div></div>${pill(p,c)}</div>`;
const camp=(id,l,at)=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" ${at}></div>`;

// Estat de cada dia: pendent, a mitges (falten categories), assignat, realitzat o no fet.
const EST={pendent:['○','Pendent'],mig:['◐','A mitges'],posat:['●','Assignat'],fet:['✓','Realitzat'],no:['✕','No es va fer'],desc:['','Descans']};
function estat(m,x,L){if(!x||x.off)return['desc',''];const f=m.F[x.d];if(f?.no)return['no',''];if(f&&x.d<=m.avui)return['fet',''];if(sesNom(m.p,x)==='FISIC')return['posat',''];const S1=m.ses(x.d),k=L.filter(g=>S1[g.id]).length;return k&&k>=L.length?['posat','']:k?['mig',k+'/'+L.length]:['pendent','']}
function diaHTML(m){const{p}=m,x0=m.dia(U.d),x=diaS(m,x0),s2=x?.ss>1,nj=x&&!x.off?jorns(p,U.d).length:1,cs=m.cs(U.d,U.d),f=m.F[U.d],l=x?.lib&&library().find(q=>q.id===x.lib),fis=x&&(s2?fisTipusS(p,x)==='fisic':sesNom(p,x)==='FISIC'),n=A.wd(U.d),teSes=Object.keys(m.ses(U.d)).some(k=>FISIC.nSes(k)===(x?.ss||1));
 return`<div class="ses-col" id="gwDia"><div><section class="card"><div class="gw-h"><h3>${DL[n]} ${curt(U.d)}</h3>${x&&!x.off?`<span>${fis&&nj<2?'':`${x0.font==='mixt'?'≈ '+met(Math.round(x0.m/50)*50):met(x0.m)}${x0.parts.length>1?' de mitjana':''} · `}${sum(sessionsDia(m,x0),q=>q.min)} min</span>`:''}</div>${cs.map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}</span></p>`).join('')}${window.testDia?.(p,U.d)||''}
  ${!x?(cs.length?'':'<p style="margin:0">Dia de descans: el grup no té entrenament.</p>'):`${x.off?'':jorHTML(m,x0,x)+fisTria(m,x)}${x.off||!teSes&&!fis&&(!s2||x.jor.tp)?sesTipus(m,x):''}${x.off?'<p class="muted" style="margin:0">Marcat com a descans. Toca un tipus per tornar-hi a posar entrenament.</p>':`<p class="gw-p">${teSes&&!fis||s2?'':`<strong>${esc(x.t)}</strong>`}${x.dry&&!fis&&!s2&&!fisDia(p,x.d)?`<span>Físic: ${esc(x.dry)}</span>`:''}</p>
  ${jorObj(m,x)}${s2?jorEdita(m,x,step,met):`<details class="ses-c" data-edia${U.ed?' open':''}><summary>Canvia el dia</summary>${nj>1?jorCamps(x):''}${teSes?`<span class="lbl">Tipus d’entrenament</span>${sesTipus(m,x)}`:''}${fis?'':partsHTML(x)}${camp('plT','Sessió',`data-f="t" maxlength="80" value="${esc(x.t)}"`)}${fis?'':`<div class="field"><span class="lbl">${x.font==='cicle'?'Metres':'Objectiu de metres'}</span>${step('dm',met(x.m0),'metres')}${x.font==='cicle'?'':'<div class="hint">És l’objectiu per a les propostes. Els metres del dia són els dels entrenaments posats.</div>'}</div>`}
  <div class="as-two field"><div><span class="lbl">Durada</span>${step('min',x0.min,'minuts',' min')}</div><div><span class="lbl">Duresa</span>${step('r',x.r,'duresa',' / 10')}</div></div>${camp('plD','Treball físic',`data-f="dry" maxlength="80" placeholder="Sense treball físic" value="${esc(x.dry)}"`)}${sesMat(m)}
  ${l?`<a class="btn ghost" style="margin-bottom:8px" href="#entrenaments/${encodeURIComponent(l.id)}">Obre «${esc(l.name)}»</a>`:''}${x.ed?'<button type="button" class="ghost as-w" data-dauto>Torna al pla del cicle</button>':''}</details>`}`}`}</section>${x&&!x.off?jorResum(m,x0)+(window.dirAvui?.(m,x0,x)||''):''}
  ${x&&!x.off&&f&&x.d<=m.avui?`<section class="card"><h3>Què es va fer</h3>${f.no?'<p>Aquesta sessió no es va fer.</p>':f.m==null?'<p class="muted">Llista passada, sense metres apuntats.</p>':cmp('Metres',x.m,f.m,met)}${carrega(m,[x])}</section>`:''}</div><div>${x&&!x.off?fisJunts(m,x)+fisHTML(m,x):''}${x&&!x.off&&!fis?sesHTML(m,x):''}${x&&!x.off?'<button type="button" class="ghost as-w" data-metod="aigua|con">Del problema tècnic a la tasca</button>':''}</div></div>`}

// Quants dies de cada tipus té cada setmana. Es llegeix de baix a dalt: aigua, combinada i físic.
function tipusAny(m,tots){const T=['aigua','combinada','fisic'],r=tots.map(ds=>fisSetmana(m,ds)),mx=Math.max(1,...r.map(x=>T.reduce((s,k)=>s+x.n[k],0)));if(!r.some(x=>x.n.fisic||x.n.combinada))return'';const tot=k=>sum(r,x=>x.n[k]);return`<section class="card"><h3>Dies de cada tipus</h3><div class="ft-y" role="img" aria-label="${T.map(k=>`${tot(k)} ${{aigua:'només d’aigua',combinada:'combinats',fisic:'només de físic'}[k]}`).join(', ')} en tota la temporada">${r.map((x,i)=>`<div class="${i===m.i?'on':''}">${[...T].reverse().map(k=>x.n[k]?`<i class="fc-${k}" style="height:${x.n[k]/mx*100}%"></i>`:'').join('')}</div>`).join('')}</div><p class="ft-l">${T.map(k=>`<span><i class="fc-${k}"></i>${FISIC.TIPUS[k]} <b>${tot(k)}</b></span>`).join('')}</p><p class="ses-n">Inclou el treball físic previst pel cicle, encara que els blocs no estiguin escrits.</p></section>`}
// ——— Pantalles ———
// ——— Afinament: el decideix l'entrenador a cada competició (shared/afinament.js) ———
const afiDe=(p,id)=>{p.af??={};const{heretat,...a}=AFINAMENT.de(p,id)||{f:[],r:[],m:[],v:[]};if(heretat)a.h=1;if(p.pr[id])p.pr[id][1]=0;return p.af[id]=structuredClone(a)};
// Reduccions que va posar l'app i que l'entrenador encara no ha revisat.
const heretats=m=>m.C.filter(c=>c.d>=m.avui&&AFINAMENT.de(m.p,c.id)?.heretat);
function afiHTML(p,c){const a=AFINAMENT.de(p,c.id),id=esc(c.id),x=(q,L,l,t)=>`<span class="lbl">${t}</span><div class="chips wrap" role="group" aria-label="${t}">${L.map((n,i)=>`<button type="button" class="chip" data-af="${q}~${i}~${id}" aria-pressed="${!!a?.[q].includes(n)}">${n}</button>`).join('')}</div>`,e=AFINAMENT.ESTRAT.find(q=>q.id===a?.e);
 return`<details class="pl-afi"${U.afi===c.id?' open':''} data-afi="${id}"><summary>Afinament<span class="muted small">${a?.heretat?'posat per l’app, per revisar':a?[e?.n,a.f.some(f=>f<1)?a.f.map(f=>Math.round(f*100)+' %').join(', ')+' dels metres':'sense baixar metres'].filter(Boolean).join(' · '):'sense decidir'}</span></summary>
 ${a?.heretat?`<p class="pl-note">Quan vas marcar aquesta A, l’app hi va posar sola una reducció de metres. Ja no ho fa. La d’aquest pla continua igual, però no és cap criteri: revisa-la abans de fer-la servir per planificar.</p><div class="chips wrap"><button type="button" class="chip" data-af="ok~~${id}">Revisada, la mantinc</button><button type="button" class="chip" data-af="x~~${id}">Treu-la</button></div>`:''}
 <p class="muted small">Quatre maneres d’arribar-hi. Tocar-ne una apunta què es redueix i què es manté, però no canvia cap metre.</p>
 ${AFINAMENT.ESTRAT.map(s=>`<button type="button" class="ghost as-w pl-est" data-af="e~${s.id}~${id}" aria-pressed="${a?.e===s.id}"><b>${s.n}</b><span>${s.quan}</span></button>`).join('')}${e?`<p class="muted small"><b>A vigilar:</b> ${e.ull}</p>`:''}
 ${x('r',AFINAMENT.REDUIR,0,'Què reduiràs')}${x('m',AFINAMENT.MANTENIR,0,'Què mantindràs')}${x('v',AFINAMENT.VALORAR,0,'Com valoraràs la resposta')}
 <span class="lbl">Setmanes amb menys metres</span>${tria('af',[0,1,2,3].map(n=>[`n~${n}~${id}`,n||'Cap']),`n~${a?.f.length||0}~${id}`,'Setmanes amb menys metres')}
 ${(a?.f||[]).map((f,i)=>`<div class="pl-ct"><div><strong>${i===a.f.length-1?'Setmana de la competició':`${a.f.length-1-i===1?'1 setmana':a.f.length-1-i+' setmanes'} abans`}</strong><div class="muted small">dels metres del cicle</div></div>${step(`af:${i}:${id}`,Math.round(f*100),'metres',' %')}</div>`).join('')}
 <button type="button" class="chip" style="margin-top:12px" data-af="u~~${id}" aria-pressed="${!!a?.u}">Els dos últims dies, suaus</button><p class="muted small">Dos dies abans, recuperació i tècnica. El dia abans, activació curta i sortides. Canvia el tipus de sessió i prou: els metres, tu.${a?.w?' En aquest pla antic, aquests dos dies també tenen menys metres.':''}</p>
 <div class="field"><label for="afj-${id}">Per què ho fas així</label><input id="afj-${id}" data-afj="${id}" maxlength="160" autocomplete="off" value="${esc(a?.j||'')}" placeholder="Per exemple: com van arribar l’última vegada"></div>
 <p class="muted small">${a?.heretat?'Aquests percentatges els va posar l’app. Si en canvies un, passen a ser teus.':'Els percentatges són teus: l’app no en proposa cap.'}</p>${a&&!a.heretat?`<button type="button" class="link" data-af="x~~${id}">Esborra aquest afinament</button>`:''}</details>`}
// ——— Referències del grup (shared/referencies.js) ———
// Categoria més habitual del grup, per a les estimacions d'horari.
const nvGrup=m=>{const n=m.g.members.map(x=>PROVES.CATS.indexOf(S.swimmers.filter(s=>nsKey(s)===x.k&&s.year).map(s=>PROVES.cat(s.year,m.avui))[0])).filter(x=>x>=0).sort((a,b)=>a-b);return n.length?n[n.length>>1]:3};
function refHTML(m){const p=m.p,r=p.rf||{},nv=nvGrup(m),R=REFERENCIES,w=m.W[m.i],ds=m.dies(m.i).filter(x=>!x.off),min=p.min||Math.round(ds.length?sum(ds,x=>x.min)/ds.length:90),pri=m.C.filter(c=>c.d>=m.avui&&pr(p,c)==='A').slice(0,2).map(c=>esc(c.t)).join(' i ');
 const ob=window.assistRitme?.(m.g.id),num=(id,f,v,t)=>`<input id="${id}" data-f="${f}" type="number" inputmode="numeric" value="${v||''}" placeholder="Cap"${t?` aria-label="${t}"`:''}>`;
 return`<section class="card" id="plRef"><h3>Què hi cap</h3><p class="muted small">Límit d’horari. Només diu quants metres caben en una sessió, no si convenen.</p><div class="field"><label for="plMpm">Metres per minut, amb descansos</label>${num('plMpm','mpm',r.mpm)}</div>
 <p class="muted small">${ob?`<b>El que heu fet:</b> ${ob.n===1?`${ob.mig} metres per minut en l’única sessió`:`entre ${ob.min} i ${ob.max} metres per minut, ${ob.mig} al mig, en les últimes ${ob.n} sessions`} amb metres apuntats.`:'Quan apuntis els metres a les llistes, aquí veuràs els metres per minut reals del grup.'}</p>
 <p class="muted small">${r.mpm?`El número és teu. En ${min} minuts hi caben uns ${met(Math.round(min*r.mpm/50)*50)}.`:`Sense número teu, l’app calcula amb ${R.mpm({nv,rf:r})}, una estimació per categoria que no està validada.`}</p></section>
 <section class="card"><h3>Fins on vols arribar</h3><p class="muted small">Recomanació teva per a aquest grup: metres de feina intensa per sessió. Sense número no hi ha cap límit. Si un entrenament hi passa, l’app avisa i tu decideixes.</p>
 <p class="muted small" style="margin:8px 0">Ara: ${ds.length} ${ds.length===1?'dia':'dies'} d’uns ${min} minuts, ${K[w.m.k].toLowerCase()}${pri?`, preparant ${pri}`:''}.</p>
 ${Object.entries(R.CAMPS).map(([k,[t,o]])=>`<span class="lbl">${t}</span>${tria('rf',Object.entries(o).map(([v,n])=>[k+'~'+v,n]),k+'~'+r[k],t)}`).join('')}
 ${R.Z.map(z=>`<div class="pl-ct"><div><strong>${zn(z)}</strong><div class="muted small">${r.top?.[z]?'metres per sessió':'sense referència'}</div></div>${num('rf'+z,'rf:'+z,r.top?.[z],'Metres de '+z+' per sessió')}</div>`).join('')}
 <button type="button" class="chip" style="margin-top:12px" data-rf="pales~" aria-pressed="${!!r.pales}">Ja poden treballar amb pales</button>
 <p class="muted small" style="margin-top:12px">L’app no proposa cap número. Mira què heu fet, com ho han tolerat i decideix.</p>
 <div class="field" style="margin-top:12px"><label for="plRf">Per què aquests números</label><input id="plRf" data-f="rfper" maxlength="200" value="${esc(r.per||'')}" placeholder="Per exemple: tres dies d’aigua i segon any entrenant"></div>${r.at?`<p class="muted small">Revisat el ${curt(r.at)}. Torna-hi quan canviï el cicle.</p>`:''}</section>`}
const V={
 material(m){return fisMaterial(m)},
 marc(m,k){return dirNivell(m,k)},
 prioritat(m,id){return tmPrio(m,id)},nedador(m,k){return tmNed(m,k)},replanifica(m){return tmRep(m)},
 vista(m){return peVista(m)},dimensions(m){return peDim(m)},fisicpla(m,k){return peFis(m,k)},competicio(m,k){return peComp(m,k)},
 motor(m,k){return moTreballa(m,k)},models(m,k){return moModels(m,k)},
 any(m){const{p,W}=m,mx=Math.max(...W.map(w=>w.km),1),tots=W.map(w=>m.dies(w.i)),fet=tots.map(ds=>P.compare(ds,m.F,m.avui));
  let ml='',lm='';W.forEach((w,i)=>{const k=A.addDays(w.mon,3).slice(5,7);if(k!==lm){if(i||A.addDays(w.mon,17).slice(5,7)===k)ml+=`<span style="left:${i/W.length*100}%">${MON3[+k-1].slice(0,3)}</span>`;lm=k}});
  const ks=[...new Set(p.m.map(x=>x.k))],nx=m.cs(m.avui,'9').filter(c=>c.d>=m.avui).slice(0,3),w=W[m.i];
  return ['Planificació',`<section class="card"><h3>Quilòmetres per setmana</h3>
  <div class="pl-yr" id="plYr" role="slider" tabindex="0" aria-label="Setmana" aria-valuemin="1" aria-valuemax="${W.length}" aria-valuenow="${m.i+1}" aria-valuetext="${rang(w.mon,A.addDays(w.mon,6))}, ${n1(w.km)} km">${W.map(w=>{const c=m.cs(w.mon,A.addDays(w.mon,6)).map(c=>pr(p,c)||'Z').sort()[0],f=fet[w.i];return `<div class="${w.i===m.i?'on':''}">${c?`<u class="${c}">${c==='A'?'A':''}</u>`:''}<i class="k ${w.m.k}${w.t<1?' tp':''}" style="height:${w.km/mx*100}%"></i>${f.n&&w.i<=m.now?`<s style="bottom:${Math.min(100,f.fm/1000/mx*100)}%"></s>`:''}</div>`}).join('')}</div><div class="pl-ym" aria-hidden="true">${ml}</div>
  <div class="pl-lg">${ks.map(k=>`<span><i class="k ${k}"></i>${K[k]}</span>`).join('')}${fet.some(f=>f.n)?'<span><i class="ln"></i>Fet</span>':''}${m.C.some(c=>pr(p,c)==='A')?'<span><i class="mk">A</i>Prioritària</span>':''}<span><i class="dt"></i>Altres</span></div></section>
  ${tipusAny(m,tots)}<section class="card" id="plSel">${setmana(m,m.i)}<a class="btn" href="${href('set')}">Obre la setmana</a></section>
  <section class="card"><h3>Pròximes competicions</h3>${nx.map(c=>filaC(p,c)).join('')||'<p class="muted small">Cap competició al calendari.</p>'}${(n=>n?`<p class="pl-note">${n===1?'Un afinament d’aquest pla el va posar l’app':n+' afinaments d’aquest pla els va posar l’app'}. Falta que ${n===1?'el':'els'} revisis.</p>`:'')(heretats(m).length)}<a class="btn ghost" style="margin-top:12px" href="${href('comps')}">Prioritats i afinament</a></section>
  ${window.dirTemporada?.(m)||''}<details class="card gw-mes" data-gcic${U.gc?' open':''}><summary>Cicles i dates del pla</summary>${p.macs.map((n,mi)=>{const l=p.m.filter(x=>x.mac===mi);return l.length?`<p class="pl-mac">${esc(n)}</p>${l.map(x=>{const ws=W.filter(w=>w.m===x);return `<a class="list-row as-link" href="${href('cicle',x.id)}"><i class="k ${x.k} pl-big"></i><div class="grow"><strong>${esc(x.name)}</strong><div class="muted small">${rang(ws[0].mon,A.addDays(ws.at(-1).mon,6))} · ${x.w} ${x.w===1?'setmana':'setmanes'} · ${Math.round(sum(ws,w=>w.km))} km</div></div><span class="pill">Edita</span></a>`}).join('')}`:''}).join('')}<button type="button" class="ghost as-w" data-addm="" style="margin:12px 0">Afegeix un cicle al final</button><a class="btn ghost" href="${href('ajustos')}">Dates i volum del pla</a></details>
  ${realitat(m,tots.slice(0,Math.max(0,m.now+1)).flat(),'Quan passis llista i apuntis els metres, aquí veuràs què s’ha fet del pla.')}`]},
 mes(m){const{p}=m,[y,mm]=U.d.split('-').map(Number),pre=`${y}-${String(mm).padStart(2,'0')}-`,nd=new Date(y,mm,0).getDate(),ds=[];let h='<i></i>'.repeat(A.wd(pre+'01'));
  for(let k=1;k<=nd;k++){const d=pre+String(k).padStart(2,'0'),x=m.dia(d),c=m.cs(d,d).sort((a,b)=>(pr(p,a)||'Z').localeCompare(pr(p,b)||'Z'))[0];if(x)ds.push(x);h+=`<button type="button" class="ghost${d===m.avui?' av':''}" data-d="${d}" aria-label="${k} de ${MONTHS[mm-1]}${x&&!x.off?', '+(fisTipus(p,x)==='fisic'?'físic':met(x.m)+(fisTipus(p,x)==='combinada'?' i físic':'')):''}${c?', '+esc(c.t):''}"><b>${k}</b>${c?pill(p,c):x?x.off?'<em class="muted">–</em>':fisTipus(p,x)==='fisic'?'<em class="muted">·</em>':`<em>${n1(x.m/1000)}</em>`:''}${x&&!x.off?fisIcona(fisTipus(p,x)):''}${x?`<i class="k ${x.w.m.k}"></i>`:''}</button>`}
  const c=P.compare(ds,m.F,m.avui),cs=m.cs(pre+'01',pre+nd),nom=MONTHS[mm-1];
  return ['Planificació',`<section class="card"><div class="pl-nav"><button type="button" class="ghost" data-mm="-1" aria-label="Mes anterior">‹</button><div><strong>${nom[0].toUpperCase()+nom.slice(1)} ${y}</strong><span class="muted small">${Math.round(sum(ds,x=>x.m)/1000)} km previstos${c.n?`, ${Math.round(c.fm/1000)} km fets`:''}</span></div><button type="button" class="ghost" data-mm="1" aria-label="Mes següent">›</button></div>
  <div class="pl-cal">${DN.map(x=>`<u>${x}</u>`).join('')}${h}</div><p class="muted small" style="margin:10px 0 0">Els números són els quilòmetres de cada dia.</p>${fisLlegenda()}${fisResum(m,ds)}</section>${cs.length?`<section class="card"><h3>Competicions del mes</h3>${cs.map(c=>filaC(p,c)).join('')}<a class="btn ghost" style="margin-top:12px" href="${href('comps')}">Prioritats i afinament</a></section>`:''}`]},
 // La setmana sencera i, a sota, el dia triat amb els seus entrenaments: de la graella a posar-ne un sense canviar de pantalla.
 set(m){const{p,W,i}=m,w=W[i],ds=m.dies(i),a=sum(ds,x=>x.m),end=A.addDays(w.mon,6),cats=[...new Set([...m.g.members.map(x=>S.swimmers.find(s=>nsKey(s)===x.k)?.group).filter(Boolean)])].sort((a,b)=>CATS.indexOf(a)-CATS.indexOf(b));
  const F=focusSetmana(m,i),D7=[0,1,2,3,4,5,6].map(n=>{const d=A.addDays(w.mon,n),x=ds.find(q=>q.d===d)||null;return{d,n,x,t:sesNom(p,x),e:estat(m,x,F.W[d]||[]),c:m.cs(d,d).sort((a,b)=>(pr(p,a)||'Z').localeCompare(pr(p,b)||'Z'))[0]}}),c=P.compare(ds,m.F,m.avui),pend=D7.filter(q=>['pendent','mig'].includes(q.e[0])&&q.d>=m.avui).length,fins=sum(ds.filter(x=>x.d<=U.d),x=>x.m);
  const ZS=P.zones(ds),per=zonesTot(ZS),FS=fisSetmana(m,ds);
  return ['Planificació',`<section class="card gw"><div class="pl-nav"><button type="button" class="ghost" data-w="-1" aria-label="Setmana anterior"${i?'':' disabled'}>‹</button><div><strong>${rang(w.mon,end)}</strong><span class="muted small"><i class="k ${w.m.k}"></i>${esc(w.m.name)}, setmana ${w.j+1} de ${w.m.w}</span></div><button type="button" class="ghost" data-w="1" aria-label="Setmana següent"${i<W.length-1?'':' disabled'}>›</button></div>
  <div class="gw-g" role="group" aria-label="Dies de la setmana">${D7.map(q=>{const nt=sesNT(q.t),m0=q.x&&!q.x.off&&q.x.m;return `<button type="button" class="gz-${q.t}${q.d===U.d?' on':''}${q.d===m.avui?' av':''}" data-gd="${q.d}" aria-pressed="${q.d===U.d}" aria-label="${DL[q.n]} ${curt(q.d)}: ${nt}${m0?', '+met(q.x.m):''}, ${EST[q.e[0]][1]}${q.e[1]?' '+q.e[1]:''}${fisTipus(p,q.x)?', sessió '+{aigua:'d’aigua',fisic:'de físic',combinada:'combinada'}[fisTipus(p,q.x)]:''}${q.x&&!q.x.off&&jorns(p,q.d).length>1?`, ${jorns(p,q.d).length} sessions`:''}${q.c?', '+esc(q.c.t):''}"><span class="gw-n">${DN[q.n]}<b>${+q.d.slice(8)}</b></span><span class="gw-z">${nt}</span><span class="gw-m">${m0?`${n1(q.x.m/1000)}<small> km</small>`:'–'}</span><span class="gw-e ${q.e[0]}"><i>${EST[q.e[0]][0]}</i><em>${EST[q.e[0]][1]}${q.e[1]?` ${q.e[1]}`:''}</em></span><span class="gw-x">${fisIcona(fisTipus(p,q.x))}${q.x&&!q.x.off&&jorns(p,q.d).length>1?`<b class="jo-x">×${jorns(p,q.d).length}</b>`:''}${q.c?pill(p,q.c):''}</span></button>`}).join('')}</div>
  ${fisLlegenda()}<div class="gw-t"><span><b>${ZS.mes?'≈ ':''}${n1(a/1000)}</b> km previstos</span>${FS.min?`<span><b>${FS.est?'≈ ':''}${FS.min}</b> min de físic</span>`:''}${c.n?`<span><b>${n1(c.fm/1000)}</b> km fets</span>`:''}${pend?'':D7.some(q=>q.d>=m.avui&&q.e[0]==='posat')?'<span class="ses-ok">✓ Tot preparat</span>':''}</div>
  ${pend&&!window.sesPreparant?.(m)?`<button type="button" class="ghost as-w" data-ses="prep|">Prepara ${pend===1?'el dia que falta':`els ${pend} dies que falten`}</button>`:''}
  ${w.t<1?`<p class="pl-note">Afinament per a ${esc(w.a.t)}: ${Math.round((1-w.t)*100)} % menys de metres, ${AFINAMENT.de(p,w.a.id)?.heretat?'posat per l’app en un pla antic. Falta que el revisis.':'com has decidit tu.'}</p>`:''}${m.cs(w.mon,end).map(c=>`<p class="pl-cl">${pill(p,c)}<span>${esc(c.t)}, ${quan(c)}</span></p>`).join('')}</section>
  ${window.dirSetmana?.(m)||''}${window.sesPreparant?.(m)?sesPrepara(m):diaHTML(m)}
  <details class="card gw-mes" data-gmes${U.gm?' open':''}><summary>Resum de la setmana</summary><p class="gw-l" aria-hidden="true">${['pendent','mig','posat','fet','no'].filter(k=>D7.some(q=>q.e[0]===k)).map(k=>`<span class="${k}"><i>${EST[k][0]}</i>${EST[k][1]}</span>`).join('')}</p><p style="margin:10px 0"><b>${n1(fins/1000)} km</b> fins ${DL[A.wd(U.d)].toLowerCase()}, de ${n1(a/1000)} previstos.</p>
  ${per.length?`<div class="gw-b" aria-hidden="true">${per.map(([z,v])=>`<i class="gz-${z}" style="flex:${v}"></i>`).join('')}</div><p class="gw-k">${per.map(([z,v])=>`<span class="gz-${z}"><i></i>${nomZ(z)} ${n1(v/1000)} km</span>`).join('')}</p>`:''}${origenHTML(ZS)}
  <span class="lbl">Volum de la setmana</span>${step('wk',n1(w.km),'quilòmetres',' km')}${p.over[w.mon]!=null?`<button type="button" class="ghost as-w" data-auto style="margin-top:8px">Torna als ${n1(w.auto)} km del cicle</button>`:''}
  <h3>Zones d’intensitat</h3><p class="muted small">Són la intensitat que has prescrit. No diuen com hi ha respost cada nedador.</p>${ZS.mse?`<span class="lbl">Entrenaments posats</span>${zonaBar(ZS.ses,ZS.mse)}`:''}${ZS.mes?`<span class="lbl">Estimat pel tipus de dia, encara sense entrenament</span>${zbar(ZS.est)}`:''}${ZS.mse?`<h3>Estils dels entrenaments posats</h3><p style="margin:0">${Object.entries(ZS.st).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${SESSIONS.NOM[k]||esc(k)} ${Math.round(v/ZS.mse*100)} %`).join(', ')}</p>`:''}
  ${fisResum(m,ds)}<h3>Per categoria</h3>${cats.length?`<p class="muted small">Mateix entrenament, amb menys metres per als més joves si cal.</p>${cats.map(n=>{const f=p.cats?.[n]??100;return `<div class="pl-ct"><div><strong>${esc(n)}</strong><div class="muted small">${n1(sum(ds,x=>{const q=x.parts.filter(q=>q.cat===n);return q.length?sum(q,y=>y.m*(y.n||1))/sum(q,y=>y.n||1):x.m0*f/100})/1000)} km</div></div>${step('cat:'+esc(n),f,'percentatge de '+esc(n),' %')}</div>`}).join('')}`:`<p class="muted small">Quan el grup tingui nedadors, aquí podràs ajustar els metres de cada categoria.</p><a class="btn ghost" href="#assistencia/grup/${encodeURIComponent(m.g.id)}">Afegeix nedadors</a>`}<div class="pl-dins">${realitat(m,ds,'Encara no hi ha metres apuntats aquesta setmana.')}${focusCard(m)}</div></details>
  ${window.prioritatsHTML?.(m.g.members.map(x=>x.k))||''}`]},
 comps(m){const{p,C}=m,nA=C.some(c=>pr(p,c)==='A');
  return ['Competicions del pla',`<section class="card"><p style="margin:0"><b>A</b>: prioritària. <b>B</b>: secundària o de preparació. <b>C</b>: aprenentatge, control o experiència. La lletra no canvia cap metre: si vols afinar, ho dius tu a cada competició.</p><p class="muted small" style="margin:8px 0 0">A CNE Nedadors, les A i les B surten com a «Important». La lletra no es veu, i els entrenaments tampoc. La prioritat no convoca ningú: per a això hi ha la convocatòria individual.</p>${FAN_SNAPSHOT.calendar?.date?`<p class="muted small" style="margin:8px 0 0">Dates del calendari provisional de la FAN (${dmy(FAN_SNAPSHOT.calendar.date)}) i de les normatives de la FCN i la RFEN.</p>`:''}${p.kind==='tec'?'<p class="pl-note">En un grup que està aprenent recomano no posar cap A. Els més joves milloren més amb tècnica i constància que buscant pics de forma.</p>':''}</section>
  <section class="card">${C.map(c=>{const x=p.pr[c.id]||['',0];return `<div class="pl-cp"><strong>${esc(c.t)}</strong><div class="muted small">${quan(c)} · ${esc(c.f)}</div>${tria('pr',[['A','A'],['B','B'],['C','C'],['X','No hi va']].map(([q,n])=>[esc(c.id)+','+q,n]),c.id+','+x[0],'Prioritat')}${'ABC'.includes(x[0]||'-')?afiHTML(p,c):''}${c.e>=m.avui?window.tmComp?.(m,c)||'':''}<a class="btn ghost" style="margin:8px 0" href="${href('competicio',c.id)}">${c.e<m.avui?'Anàlisi':'Què hi busquem'}</a>${c.e>=m.avui?`<button type="button" class="ghost" data-cv-plan="${esc(c.id)}">Convocatòria individual</button>`:''}${c.own?`<button type="button" class="link" data-delc="${esc(c.id)}">Treu-la</button>`:''}</div>`}).join('')||'<p class="muted">No hi ha competicions dins d’aquestes dates.</p>'}</section>
  <section class="card"><h3>Afegeix una competició</h3>${camp('plCn','Nom','maxlength="60" autocomplete="off"')}<div class="as-two"><div><label for="plC1">Primer dia</label><input id="plC1" type="date" min="${p.start}" max="${m.fi}"></div><div><label for="plC2">Últim dia</label><input id="plC2" type="date" min="${p.start}" max="${m.fi}"></div></div><button type="button" class="ghost as-w" data-addc style="margin-top:12px">Afegeix-la</button></section>
  <section class="card"><h3>Refés els cicles</h3><p class="muted small">${nA?'Torna a repartir base, específic i competició amb les A com a final de cada macrocicle.':'Reparteix els cicles de nou, sense pics de forma. Si marques una A, els cicles s’hi orienten.'} Els canvis que hagis fet als cicles i als volums de setmana es perden, i ho pots desfer.</p><button type="button" class="as-w" data-refes>Refés els cicles</button></section>
  <section class="card"><h3>Per què s’afina</h3><p style="margin:0">Es redueix una part de la feina perquè el cos es recuperi del cansament acumulat sense perdre el ritme de prova. No hi ha cap durada ni cap percentatge que serveixi per a tothom: depèn de la feina feta, de l’edat, de la prova i de com respon cadascú. Apunta què has reduït i com ha anat, i la propera vegada tindràs una pista pròpia.</p></section>`]},
 proves(m){const N=nedadors(m),C=ambProves(m).filter(c=>c.d>=m.avui&&c.pr!=='X'),A0=C.filter(c=>c.prog?.length),vs=A0.slice(0,U.pvn||3),falta=C.filter(c=>!c.prog?.length&&c.pr),sense=N.l.filter(s=>!s.year);
  return['Proves de cada nedador',`${N.tots?`<section class="card"><p class="muted small" style="margin:0">El grup encara no té nedadors: hi surten tots els de l’app.</p></section>`:''}${vs.map(c=>{const per=T.CATS.map(ct=>[ct,N.l.filter(s=>s.year&&T.cat(s.year,c.d)===ct).map(s=>({s,l:[...new Map(c.prog.filter(e=>T.pot(e,s)).map(e=>[T.focus(e),e]).filter(([f])=>f).map(([f,e])=>[f.k,{f,e}])).values()]})).filter(x=>x.l.length)]).filter(([,l])=>l.length);
   return`<section class="card"><h3>${esc(c.t)}</h3><p class="muted small">${curt(c.d)}${c.pr?' · prioritat '+c.pr:''}${c.font?` · <a href="${esc(c.url)}" target="_blank" rel="noopener">normativa</a>`:''}</p>${per.map(([ct,l])=>`<details class="pv"><summary><strong>${ct}</strong><span class="muted small">${l.length===1?'1 nedador':l.length+' nedadors'}</span></summary>${l.map(({s,l})=>{const pf=PRIVAT.prefs(c.id,s.k),pla=s.previst(c.id);return`<div class="pv-s"><strong>${esc(s.name)}</strong><div>${l.filter(x=>!x.f.rel).map(({f,e})=>`<span class="tag${pla.includes(e.n)?' on':''}">${pf[e.dist+'|'+(e.stroke||e.name)]==='v'?'★ ':''}${esc(f.nom)}${s.marques[f.k]?` <b>${fmt(s.marques[f.k])}</b>`:''}</span>`).join('')}</div>${l.some(x=>x.f.rel)?`<small class="muted">Relleus: ${esc(l.filter(x=>x.f.rel).map(x=>x.f.nom).join(', '))}</small>`:''}</div>`}).join('')}</details>`).join('')||'<p class="muted">Cap nedador del grup hi té proves.</p>'}</section>`}).join('')||'<section class="card"><p style="margin:0">Encara no hi ha cap normativa amb proves per a les competicions que venen.</p></section>'}
  ${A0.length>vs.length?`<button type="button" class="ghost as-w" data-mespv>Ensenya’n més</button>`:''}${falta.length?`<section class="card"><h3>Sense programa encara</h3><p style="margin:0">${esc(falta.map(c=>c.t).join(', '))}. Quan la federació publiqui la normativa, hi sortiran les proves.</p></section>`:''}${sense.length?`<section class="card"><p style="margin:0">Falta l’any de naixement de ${esc(sense.map(s=>s.name).join(', '))}.</p></section>`:''}`]},
 cicle(m,id){const{p,W}=m,x=p.m.find(q=>q.id===id);if(!x)return V.any(m);const ws=W.filter(w=>w.m===x),i=p.m.indexOf(x),mx=Math.max(...ws.map(w=>w.km),1);
  return ['Edita el cicle',`<section class="card">${camp('plN','Nom',`data-f="name" maxlength="50" value="${esc(x.name)}"`)}<div class="field"><span class="lbl">Tipus</span>${xips('k',Object.entries(K),x.k,'Tipus')}</div>${camp('plG','Objectiu',`data-f="goal" maxlength="120" value="${esc(x.goal)}"`)}</section>
  <section class="card"><h3>${rang(ws[0].mon,A.addDays(ws.at(-1).mon,6))}</h3><div class="pl-mb">${ws.map(w=>`<div><em>${n1(w.km)}</em><i class="k ${x.k}${w.t<1?' tp':''}" style="height:${Math.max(3,w.km/mx*90)}px"></i><span>S${w.j+1}</span></div>`).join('')}</div><div class="as-two field"><div><span class="lbl">Setmanes</span>${step('mw',x.w,'setmanes')}</div><div><span class="lbl">Km per setmana</span>${step('mk',x.km,'quilòmetres')}</div></div><span class="lbl">Com es reparteix</span>${xips('pt',Object.entries(P.PT).map(([k,n])=>[k,n[0]]),x.pt,'Com es reparteix')}${ws.some(w=>w.t<1)?'<p class="pl-note">Les barres ratllades són l’afinament.</p>':''}</section>
  <section class="card"><a class="btn ghost" href="${href('marc','c:'+x.id)}">Capacitats, tècnica, físic i revisió</a></section>
  <section class="card"><div class="field"><label for="plM">Macrocicle</label><select id="plM" data-f="mac">${p.macs.map((n,k)=>`<option value="${k}"${k===x.mac?' selected':''}>${esc(n)}</option>`).join('')}<option value="+">Crea’n un de nou</option></select></div>${camp('plR','Nom del macrocicle',`data-f="macn" maxlength="40" value="${esc(p.macs[x.mac])}"`)}</section>
  <div class="as-two"><button type="button" class="ghost" data-mv="-1"${i?'':' disabled'}>Mou abans</button><button type="button" class="ghost" data-mv="1"${i<p.m.length-1?'':' disabled'}>Mou després</button><button type="button" class="ghost" data-addm="${esc(x.id)}">Afegeix-ne un després</button><button type="button" class="ghost" data-delm${p.m.length>1?'':' disabled'}>Esborra</button></div>`]},
 ajustos(m){const p=m.p;return ['Dates i volum',`<section class="card"><div class="field"><label for="plS">Primera setmana</label><input id="plS" type="date" data-f="start" value="${p.start}"></div><p class="muted small">Si la canvies, tots els cicles es mouen. Ara el pla acaba el ${curt(m.fi)}.</p>${A.current(m.g).length?`<p class="muted small">Els dies i els minuts surten de l’horari del grup.</p>`:`<div class="field"><span class="lbl">Minuts per sessió</span>${step('pmin',p.min||90,'minuts',' min')}</div><p class="muted small">El grup encara no té horari. De moment compto de dilluns a divendres.</p>`}<a class="btn ghost" href="#assistencia/grup/${encodeURIComponent(m.g.id)}">Obre l’horari del grup</a></section>${refHTML(m)}<section class="card"><div class="field"><label for="plV">Quants dies enrere et dic quan vas fer la mateixa sèrie</label><select id="plV" data-f="vrt">${[7,14,21,28,42].map(n=>`<option value="${n}"${n===(p.vrt||CRITERIS.v('sessio.enrere'))?' selected':''}>${n} dies</option>`).join('')}</select></div><p class="muted small" style="margin:0">Només informa. Repetir una sessió pot ser el que cal per progressar.</p></section><button type="button" class="ghost as-w" data-delp>Esborra aquest pla</button>`]}
};
function crea(g){const t=todayISO(),ho=A.current(g).length,q=nou.g===g.id?nou:nou={g:g.id,kind:/tecn|escola|benj/i.test(g.name)?'tec':'comp',start:P.monday(t),end:(+t.slice(5,7)>=8?+t.slice(0,4)+1:t.slice(0,4))+'-07-31',km:'',min:U['pm'+g.id]||''};
 return `<section class="card"><h3>Crea el pla de ${esc(g.name)}</h3><p class="muted small">Et proposo uns cicles i després ho pots canviar tot.</p>
 <div class="field"><span class="lbl">Què busca aquest grup</span>${tria('kind',[['comp','Competir'],['tec','Aprendre']],q.kind,'Què busca aquest grup')}<div class="hint">${q.kind==='comp'?'Base, específic i competició, amb les competicions A com a referència.':'Blocs de tècnica, sense pics de forma.'}</div></div>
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
 $('#main').innerHTML=`<div class="pl">${alt?cap():`<div class="as-top"><a class="as-back" href="${href('any')}">‹ Planificació</a></div>`}${gs.length>1?`<div class="chips" style="margin-bottom:12px">${gs.map(q=>`<button type="button" class="chip" data-g="${esc(q.id)}" aria-pressed="${q===g}">${esc(q.name)}</button>`).join('')}</div>`:''}${avisosHTML(g)}${pla(g)&&alt&&!D.plans[g.id].srv?tria('v',[['set','Setmana'],['mes','Mes'],['any','Temporada']],v,'Vista'):''}${h}</div>`};
// Per a CNE Nedadors: el calendari de cada nedador segons el pla del seu grup, amb les A i les B com a importants.
// Mai hi van ni l'entrenament, ni el tipus de sessió, ni la lletra de la prioritat.
window.compsNedadors=()=>{const o=new Map(),guarda={mon:U.mon,d:U.d};try{for(const g of grups()){const m=pla(g)&&M(g);if(!m)continue;const C=ambProves(m),N=nedadors(m);if(N.tots)continue;
  for(const c of m.C){if(c.e<m.avui||!veu(m.p,c))continue;const q=C.find(x=>x.id===c.id),impG=['A','B'].includes(pr(m.p,c));
   for(const s of N.l){if(q?.prog?.length&&!q.prog.some(e=>T.pot(e,s)))continue;const l=o.get(s.k)||o.set(s.k,new Map()).get(s.k),ja=l.get(c.id),seu=TEMPORADA.prior(m.p,c.id,s.k),imp=seu.de==='n'?['A','B'].includes(seu.v):impG;if(ja){if(imp)ja.imp=1;continue}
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
function triaCat(){const m=M(),ses=m?.p.days[U.d]?.ses;if(!ses?.[U.sc]&&!ses?.[FISIC.clau(U.sc)])return;const q=(focusSetmana(m,m.i).W[U.d]||[]).find(g=>!ses[g.id]);if(q)U.sc=q.id}
const diaPendent=(m,des)=>{const W=focusSetmana(m,m.i).W;return m.dies(m.i).find(x=>x.d>=des&&['pendent','mig'].includes(estat(m,x,W[x.d]||[])[0]))?.d||''};
main.addEventListener('click',e=>{if(route().tab!=='planificacio')return;const y=e.target.closest('#plYr');
 if(y){const r=y.getBoundingClientRect(),m=M();setW(m,Math.floor((e.clientX-r.left)/r.width*m.W.length));$('#plYr')?.focus({preventScroll:true});return}
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,g=G();
 if(d.g){U.g=d.g;U.mon='';if(['cicle'].includes(lloc()[0]))return vesA('any');return pinta()}
 if('dos'in d){for(const[n,min]of[['Competició',105],['Tecnificació 1',75]])U['pm'+window.assistNouGrup(n)]=min;U.g=grups()[0].id;pinta();toast('Grups creats. Hi pots posar l’horari i els nedadors quan vulguis.');return}
 if(d.kind){nou.kind=d.kind;return pinta()}
 if(d.cs){const[w,id]=[d.cs.slice(0,4),d.cs.slice(5)],s=D.set[id],p=D.plans[DS.llegeixId(id)?.g];if(s?.srv&&p){if(w==='seva')for(const[k,x]of Object.entries(s.srv))DS.posa(p,k,x);delete s.srv;desa();sincronitza()}return pinta()}
 if('torna'in d){b.disabled=true;b.textContent='Enviant…';return NUVOL.tot().then(pinta)}
 if(d.cf){const p=D.plans[g.id],o=p.srv;if(d.cf==='seva')D.plans[g.id]=rep(o.cos,o.v,DS.separa(p).ses);else{p.v=o.v;delete p.srv;p.dirty=Date.now()}desa();sincronitza();return pinta()}
 if('crea'in d){const n=x=>Number(String(x).replace(',','.')),km=n(nou.km),ho=A.current(g).length,min=ho?null:n(nou.min);
  if(!(nou.start&&nou.end>nou.start))return toast('La data final ha de ser després de la d’inici.');if(P.diff(nou.start,nou.end)>420)return toast('El pla pot durar com a màxim 60 setmanes.');if(!(km>=1&&km<=80))return toast('Escriu els quilòmetres d’una setmana normal, entre 1 i 80.');if(!ho&&!(min>=15&&min<=240))return toast('Escriu els minuts per sessió, entre 15 i 240.');
  const p={id:g.id,start:P.monday(nou.start),end:nou.end,km,min,kind:nou.kind,pr:{},own:[],over:{},days:{},cats:{},deleted:false,v:D.plans[g.id]?.v||0};Object.assign(p,P.propose(p,[],uid));{const h=D.plans[g.id]?.h;if(h)p.h=h;for(const c of['rf','inv','tfis','dec','ind'])if(D.plans[g.id]?.[c])p[c]=D.plans[g.id][c]}D.plans[g.id]=p;for(const[k,s]of Object.entries(D.set))if(DS.llegeixId(k)?.g===g.id){delete s.fora;delete s.res}U.mon='';toca(g.id);toast('Pla creat. Ara marca les competicions importants.');return vesA('comps')}
 const m=M();if(!m)return;const p=m.p,me=p.m.find(x=>x.id===lloc()[1]);
 if(d.cvPlan){const c=m.C.find(x=>x.id===d.cvPlan);if(c){const r=FAN_SNAPSHOT.calendar?.rows?.find(r=>r.id===c.id),l=r?fanEvents().filter(e=>calMateixa(r,e)):[];window.obrirConvocatoria?.(fanEvents().find(x=>x.id===c.id)||(l.length===1?l[0]:c),m.g.members);}return}
 if(d.v){if(d.v==='set'&&lloc()[0]==='mes')U.mon=P.monday(U.d);vesA(d.v)}
 else if(d.w){setW(m,m.i+ +d.w);main.querySelector(`[data-w="${d.w}"]`)?.focus({preventScroll:true})}
 else if(d.mm){const[a,c]=U.d.split('-').map(Number),t=A.iso(new Date(a,c-1+ +d.mm,1,12));if(A.addDays(t,31)<p.start||t.slice(0,7)<p.start.slice(0,7)||t>m.fi)return toast('És fora del pla.');U.d=t<p.start?p.start:t;pinta()}
 else if(d.gd)veDia(d.gd)
 else if(d.d){if(d.d<p.start||d.d>m.fi)return toast('És fora del pla.');U.mon=P.monday(d.d);vesA('dia',d.d)}
 else if(d.st){const j=d.st.lastIndexOf(','),k=d.st.slice(0,j),n=+d.st.slice(j+1),x=lloc()[0]==='set'?m.dia(U.d):null,w=m.W[m.i];
  canvi('Canvi desat',p=>{if(k==='jmin'||k==='jm'){const y=diaS(m,x),o=p.days[U.d]={...p.days[U.d]};o.jor={...o.jor,[y.ss]:{...o.jor?.[y.ss],...(k==='jmin'?{min:cl(y.min+n*5,5,300)}:{m:cl((y.m0??window.sesMetres?.(m,y)??1000)+n*100,0,15000)})}}}else if(k==='wk')p.over[w.mon]=cl(w.km+n,0,100);else if(k==='dm')edD(p,'m',cl(x.m0+n*100,0,15000));else if(k==='min')edD(p,'min',cl(x.min+n*5,0,300));else if(k==='r')edD(p,'r',cl(x.r+n,1,10));else if(k==='mw')me.w=cl(me.w+n,1,16);else if(k==='mk')me.km=cl(me.km+n,0,100);else if(k.startsWith('af:')){const[,i,...q]=k.split(':'),a=afiDe(p,q.join(':'));delete a.h;a.f[+i]=cl(Math.round(a.f[+i]*100)+n*5,20,100)/100}else if(k==='pmin')p.min=cl((p.min||90)+n*5,15,240);else if(k.startsWith('cat:')){const c=k.slice(4);(p.cats??={})[c]=cl((p.cats[c]??100)+n*5,30,130)}});
  main.querySelector(`[data-st="${CSS.escape(d.st)}"]`)?.focus({preventScroll:true})}
 else if('mespv'in d){U.pvn=(U.pvn||3)+3;pinta()}
 else if('auto'in d)canvi('Volum del cicle recuperat',p=>delete p.over[m.W[m.i].mon])
 else if('dauto'in d)canvi('Dia recuperat',p=>{const o=p.days[U.d]||{};if(o.ses||o.jor)p.days[U.d]={...(o.ses?{ses:o.ses}:{}),...(o.fo?{fo:o.fo}:{}),...(o.jor?{jor:o.jor}:{})};else delete p.days[U.d]})
 else if(d.off)canvi(d.off==='1'?'Dia sense entrenament':'Entrenament recuperat',p=>{edD(p,'off',1);if(d.off==='0'){delete p.days[U.d].off;if(!Object.keys(p.days[U.d]).length)delete p.days[U.d]}})
 else if(d.z)canvi('Tipus canviat',p=>{edD(p,'z',d.z);delete p.days[U.d].r;delete p.days[U.d].lib})
 else if(d.k)canvi('Tipus canviat',()=>me.k=d.k)
 else if(d.pt)canvi('Repartiment canviat',()=>me.pt=d.pt)
 else if(d.pr){const j=d.pr.lastIndexOf(','),c=d.pr.slice(0,j),q=d.pr.slice(j+1),o=m.C.find(x=>x.id===c),ja=p.pr[c]?.[0]===q;canvi(ja?'Prioritat treta':'Prioritat canviada',p=>{if(ja)delete p.pr[c];else p.pr[c]=[q,0,{t:o.t,d:o.d,e:o.e}]})}
 else if(d.af){const[q,v,...r]=d.af.split('~'),id=r.join('~');canvi('Afinament canviat',p=>{const a=afiDe(p,id);
  if(q==='n'){const n=+v;delete a.h;a.f=n>a.f.length?[...Array(n-a.f.length).fill(1),...a.f]:a.f.slice(a.f.length-n)}
  else if(q==='e'){const e=AFINAMENT.ESTRAT.find(x=>x.id===v);a.e=v;a.r=[...e.r];a.m=[...e.m];a.v=[...e.v]}
  else if(q==='u'){if(a.u){delete a.u;delete a.w}else a.u=1}
  else if(q==='ok')delete a.h
  else if(q==='x'){delete p.af[id];return}
  else if(['r','m','v'].includes(q)){const t=AFINAMENT[{r:'REDUIR',m:'MANTENIR',v:'VALORAR'}[q]][v];a[q]=a[q].includes(t)?a[q].filter(x=>x!==t):[...a[q],t]}})}
 else if(d.rf){const[q,v]=d.rf.split('~');canvi('Referències canviades',p=>{const r=p.rf??={};r.at=todayISO();if(q==='pales')r.pales=!r.pales;else if(r[q]===+v)delete r[q];else r[q]=+v})}
 else if('refes'in d)canvi(heretats(m).length?'Cicles refets, sense els afinaments que va posar l’app':'Cicles refets',p=>{const f=A.addDays(m.fi,0),abans=p.macs;p.end=f;for(const c of heretats(m)){p.pr[c.id][1]=0;delete p.af?.[c.id]}Object.assign(p,P.propose(p,m.C,uid));p.over={};DIRECCIO.refets(p,abans)})
 else if('addc'in d){const t=$('#plCn').value.trim(),a=$('#plC1').value,z=$('#plC2').value||a;if(!t||!a)return toast('Escriu el nom i el primer dia.');if(z<a||a<p.start||z>m.fi)return toast('Revisa les dates: han de ser dins del pla.');canvi('Competició afegida',p=>(p.own??=[]).push({id:'own-'+uid(),t,d:a,e:z}))}
 else if(d.delc)canvi('Competició treta',p=>{p.own=p.own.filter(c=>c.id!==d.delc);delete p.pr[d.delc]})
 else if('addm'in d){const i=d.addm?p.m.findIndex(x=>x.id===d.addm):p.m.length-1,n={id:uid(),mac:p.m[i].mac,k:p.kind==='tec'?'tecnica':'base',name:'Cicle nou',w:3,km:p.m[i].km,pt:'estable',goal:''};canvi('Cicle afegit',p=>p.m.splice(i+1,0,n));vesA('cicle',n.id)}
 else if('delm'in d){canvi('Cicle esborrat',p=>{p.m=p.m.filter(x=>x!==me)});location.replace(href('any'))}
 else if(d.mv)canvi('Cicle mogut',p=>{const i=p.m.indexOf(me);p.m.splice(i,1);p.m.splice(i+ +d.mv,0,me)})
 else if('delp'in d){if(!confirm('Vols esborrar aquest pla?'))return;canvi('Pla esborrat',p=>p.deleted=true);vesA('any')}
});
main.addEventListener('keydown',e=>{if(e.target.id!=='plYr')return;const k={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];if(k){e.preventDefault();const m=M();setW(m,m.i+k);$('#plYr').focus({preventScroll:true})}});
main.addEventListener('input',e=>{const n=e.target.dataset?.n;if(n&&route().tab==='planificacio')nou[n]=e.target.value});
main.addEventListener('toggle',e=>{if(e.target.dataset?.edia!=null){U.ed=e.target.open?1:0;desaU()}if(e.target.dataset?.gcic!=null){U.gc=e.target.open?1:0;desaU()}if(e.target.dataset?.afi!=null){if(e.target.open)U.afi=e.target.dataset.afi;else if(U.afi===e.target.dataset.afi)U.afi='';desaU()}if(e.target.dataset?.gmes!=null){U.gm=e.target.open?1:0;desaU()}const k=e.target.dataset?.pv;if(k&&e.target.open){U.pv=U.d+k;desaU()}},true);
main.addEventListener('change',e=>{if(route().tab!=='planificacio')return;const aj=e.target.dataset?.afj;if(aj){const t=e.target.value.trim().slice(0,160);U.afi=aj;canvi('Motiu desat',p=>{const a=afiDe(p,aj);if(t)a.j=t;else delete a.j});return}const fo=e.target.dataset?.fo&&FISIC.cat(e.target.dataset.fo);if(fo){const v=e.target.value;U.pv=U.d+fo;canvi('Prova canviada',p=>edD(p,'fo',{...p.days[U.d]?.fo,[fo]:v}));return}const f=e.target.dataset?.f;if(!f)return;const v=e.target.value.trim(),me=pla(G())?.m.find(x=>x.id===lloc()[1]);
 if(f==='rfper'){canvi('Canvi desat',p=>{const r=p.rf??={};r.at=todayISO();r.per=v});return}
 // Un número de referència l'escriu l'entrenador. Buit vol dir que no n'hi ha.
 if(f==='mpm'||f.startsWith('rf:')){const z=f.slice(3),n=Number(v.replace(',','.')),[a,b]=f==='mpm'?[8,60]:[50,4000];if(v&&!(n>=a&&n<=b)){toast(`Escriu un número entre ${a} i ${b}, o deixa-ho buit.`);pinta();return}
  canvi('Referències canviades',p=>{const r=p.rf??={},q=f==='mpm'?r:r.top??={},k=f==='mpm'?f:z;r.at=todayISO();if(v)q[k]=Math.round(n);else delete q[k]});return}
 if(f==='t'||f==='dry')canvi('Canvi desat',p=>edD(p,f,v||(f==='t'?'Sessió':'')));
 else if(f==='lib'){const l=library().find(x=>x.id===v);canvi(l?'Entrenament posat al dia':'Entrenament tret',p=>{if(!l){delete p.days[U.d].lib;return}edD(p,'lib',l.id);edD(p,'t',l.name.slice(0,80));const k=metres(parseTraining(l.text));if(k)edD(p,'m',k)})}
 else if(f==='name'||f==='goal')canvi('Canvi desat',()=>me[f]=v||(f==='name'?'Cicle':''));
 else if(f==='mac')canvi('Macrocicle canviat',p=>{if(v==='+'){p.macs.push('Macrocicle '+(p.macs.length+1));me.mac=p.macs.length-1}else me.mac=+v});
 else if(f==='macn')canvi('Canvi desat',p=>p.macs[me.mac]=v||'Macrocicle');
 else if(f==='vrt')canvi('Desat',p=>{if(+v===CRITERIS.v('sessio.enrere'))delete p.vrt;else p.vrt=+v});
 else if(f==='start'&&v)canvi('Dates canviades',p=>{p.start=P.monday(v);U.mon=''})});

// ——— Sincronització ———
// Llicències FCN i RFEN de cada nedador: {nedador:{FCN:{v:'s'|'n'|'',at}}}. Van en una fila pròpia de train_plans, marcada com a esborrada
// perquè cap pantalla la prengui per un pla. Si dos entrenadors en marquen alhora, no es pregunta: val l'última de cada nedador.
const LIC='cne-llicencies',licJunta=(a={},b={})=>{const o=structuredClone(a);for(const[k,x]of Object.entries(b||{}))for(const[g,y]of Object.entries(x))if(!(o[k]?.[g]?.at>=y.at))(o[k]??={})[g]=y;return o};
const licFila=()=>D.plans[LIC]??={id:LIC,deleted:true,lic:{},v:0};
const lic={get:(k,g)=>D.plans[LIC]?.lic?.[k]?.[g]?.v||'',posa(k,g,v){const p=licFila();(p.lic[k]??={})[g]={v,at:Date.now()};toca(LIC)}};
// Les que s'havien marcat abans només eren en aquest mòbil.
if(S.lic){for(const[k,x]of Object.entries(S.lic))for(const[g,v]of Object.entries(x))if(v&&!lic.get(clClau(k),g)){const p=licFila();(p.lic[clClau(k)]??={})[g]={v,at:1};p.dirty=Date.now()}delete S.lic;desa();save()}
const cosDe=p=>DS.separa(p).cos,hc=p=>DS.empremta(cosDe(p)),rep=(cos,v,ses)=>({...DS.ajunta(cos,ses),v,h:DS.empremta(cos)});
// D.set[grup~dilluns] = {v: versió del servidor, h: empremta de cada entrenament confirmat, srv: el que diu un altre entrenador, fora: només el resum, res}.
// El que falta per enviar no s'apunta enlloc: és la diferència amb l'última versió confirmada. Així no es pot perdre.
const estS=id=>D.set[id]??={v:0,h:{}},vistes=new Set();
const setPend=(p,mon)=>{const s=D.set[DS.idS(p.id,mon)];return!s?.fora&&!DS.iguals(DS.empremtes(DS.deSetmana(p,mon)),s?.h)};
const monsDe=p=>[...new Set([...DS.setmanes(p),...Object.keys(D.set).map(DS.llegeixId).filter(x=>x?.g===p.id).map(x=>x.mon)])];
const cosPend=p=>!!p.dirty&&hc(p)!==p.h||!!p.vell;
const perEnviar=()=>{const l=[];for(const p of Object.values(D.plans)){if(p.srv||cosPend(p))l.push(p.id);if(p.id!==LIC)for(const mon of monsDe(p))if(setPend(p,mon))l.push(DS.idS(p.id,mon))}return l};
// El que hi havia d'abans: tot dins del pla. Les setmanes surten soles com a pendents i el pla es torna a desar sense elles.
{for(const[k,x]of Object.entries(D.plans))if(DS.llegeixId(k))delete D.plans[k];else if(k!==LIC&&!x.h&&!x.srv){const s=DS.separa(x);if(Object.keys(s.ses).length&&x.v)x.vell=1;if(!x.dirty&&!x.vell&&x.v)x.h=DS.empremta(s.cos)}else if(x.srv&&!x.srv.cos)x.srv={cos:cosDe(x.srv),v:x.srv.v}}
// Treu del mòbil les setmanes lluny d'avui que ja són al servidor. En queda el resum, per als metres i les zones de l'any.
function lleuger(f){let n=0;const avui=todayISO();for(const p of Object.values(D.plans)){if(p.id===LIC||p.srv)continue;for(const mon of DS.setmanes(p)){const id=DS.idS(p.id,mon),s=D.set[id];if(!s?.v||s.srv||vistes.has(id)||DS.dins(mon,avui,f)||setPend(p,mon))continue;const e=DS.deSetmana(p,mon);s.res=Object.fromEntries(Object.entries(e).map(([k,x])=>[k,resSes(x)]));for(const k in e)DS.posa(p,k,null);s.fora=1;n++}}return n}
// Una fila de setmana que arriba del servidor.
function rebSetmana(id,fila,v){const q=DS.llegeixId(id),p=q&&D.plans[q.g];if(!p)return false;const s=estS(id),serv=DS.deFila(fila);
 if(s.fora){s.v=v;s.h=DS.empremtes(serv);s.res=Object.fromEntries(Object.entries(serv).map(([k,x])=>[k,resSes(x)]));if(vistes.has(id)){for(const k in serv)DS.posa(p,k,serv[k]);delete s.fora;delete s.res}return true}
 const j=DS.fusiona(DS.deSetmana(p,q.mon),s.h,serv);for(const k of new Set([...Object.keys(DS.deSetmana(p,q.mon)),...Object.keys(j.v)]))DS.posa(p,k,j.v[k]);
 s.v=v;s.h=DS.empremtes(serv);if(Object.keys(j.conf).length)s.srv={...s.srv,...j.conf};return true}
// El pla que arriba del servidor. Si encara porta entrenaments dins (versió anterior de l'app), s'agafen els que aquí falten.
function rebPla(id,plan,v){const{cos,ses}=DS.separa(plan),l=D.plans[id],meu=l?DS.separa(l).ses:{},n=rep(cos,v,meu);D.plans[id]=n;if(id===LIC)return;
 if(Object.keys(ses).length){n.vell=1;adopta(n,ses)}}
function adopta(p,ses){for(const[k,x]of Object.entries(ses)){const[d,c]=DS.parteix(k),sid=DS.idS(p.id,DS.monday(d)),s=estS(sid),ara=p.days?.[d]?.ses?.[c];if(s.fora){if(!s.h[k]){delete s.fora;delete s.res;DS.posa(p,k,x)}}else if(!ara&&!s.h[k])DS.posa(p,k,x);else if(ara&&DS.empremta(ara)!==DS.empremta(x)&&s.h[k]!==DS.empremta(x))(s.srv??={})[k]=x}}
const anotaErr=(id,e)=>{D.err[id]={t:DS.motiu(e),at:Date.now()};console.warn('Planificació, '+id,e?.message||e)};
let falla='';
// Accés retirat (privat.js): fora els plans dels grups que ja no porta.
window.planNomes=ids=>{const G=new Set([...ids,LIC]);for(const[k,p]of Object.entries(D.plans))if(p.v>0&&!G.has(k)){delete D.plans[k];delete D.err[k];for(const id of Object.keys(D.set))if(DS.llegeixId(id)?.g===k)delete D.set[id]}desa()};
async function sincronitza(){if(typeof nsState!=='function'||!nsState().on||!BOVEDA.obert())return;if(busy){again=true;return}busy=true;let nou=false;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session)return;
  // 1. Què ha canviat: només les versions, no tots els plans cada vegada.
  const idx=new Map();for(let ult='';;){const{data,error}=await sb.from('train_plans').select('id,version').gt('id',ult).order('id').limit(500);if(error)throw error;for(const r of data)idx.set(r.id,r.version);if(data.length<500)break;ult=data.at(-1).id}
  const baixa=async ids=>{const o=[];for(let i=0;i<ids.length;i+=8){const{data,error}=await sb.from('train_plans').select('id,plan,version').in('id',ids.slice(i,i+8));if(error)throw error;o.push(...data)}return o};
  const vol=[...idx].filter(([id,v])=>{const q=DS.llegeixId(id);if(q)return D.set[id]?.v!==v;const l=D.plans[id];return!l||!(l.dirty||l.srv||l.vell||l.v===v)}).map(([id])=>id).sort((a,b)=>!!DS.llegeixId(a)-!!DS.llegeixId(b));
  for(let i=0;i<vol.length;i+=8){for(const r of await baixa(vol.slice(i,i+8)))if(DS.llegeixId(r.id))nou=rebSetmana(r.id,r.plan,r.version)||nou;else if(!D.plans[r.id]?.dirty){rebPla(r.id,r.plan,r.version);nou=true}desa()}
  // 2. Enviar. Cada fila va sola: si el servidor en rebutja una, les altres arriben igual i aquella queda apuntada.
  const envia=async(id,cos,v)=>{const{data,error}=await sb.rpc('plan_push',{p_id:id,p_plan:cos,p_base:v||0});if(error){if(DS.xarxa(error)||/PGRST/.test(error.code||''))throw error;anotaErr(id,error);return null}delete D.err[id];return data};
  for(const p of Object.values(D.plans)){if(p.id===LIC||p.srv)continue;let be=true;
   for(const mon of monsDe(p)){const id=DS.idS(p.id,mon),s=D.set[id];if(s?.srv){be=false;continue}if(!setPend(p,mon))continue;const e=DS.deSetmana(p,mon),h=DS.empremtes(e),r=await envia(id,DS.fila(p.id,mon,e),s?.v);
    if(!r)be=false;else if(r.result==='conflicte'){rebSetmana(id,r.plan,r.v);nou=true;again=true;be=false}else{const y=estS(id);y.v=r.v;y.h=h}desa()}
   // El pla sense els entrenaments només s'envia quan totes les seves setmanes ja són al servidor.
   const y=D.plans[p.id];if(y.vell&&!be)continue;if(!cosPend(y)){if(y.dirty){delete y.dirty;desa()}continue}
   const marca=y.dirty,cos=cosDe(y),r=await envia(y.id,cos,y.v),z=D.plans[y.id];if(!r)continue;
   if(r.result==='conflicte'){const o=DS.separa(r.plan);if(Object.keys(o.ses).length)adopta(z,o.ses);if(DS.empremta(o.cos)===z.h||DS.empremta(o.cos)===hc(z)){z.v=r.v;again=true}else{z.srv={cos:o.cos,v:r.v};nou=true}}
   else{z.v=r.v;z.h=DS.empremta(cos);delete z.vell;if(z.dirty===marca)delete z.dirty;else again=true}desa()}
  {const y=D.plans[LIC];if(y?.dirty){const marca=y.dirty,r=await envia(LIC,cosDe(y),y.v);if(r){if(r.result==='conflicte'){y.lic=licJunta(y.lic,r.plan.lic);y.dirty=Date.now();again=true}else{y.h=DS.empremta(cosDe(y));if(y.dirty===marca)delete y.dirty;else{delete y.h;again=true}}y.v=r.v;desa()}}}
  for(const id of Object.keys(D.err)){const q=DS.llegeixId(id);if(q?!D.plans[q.g]||!setPend(D.plans[q.g],q.mon):!cosPend(D.plans[id]||{}))delete D.err[id]}
  if(lleuger())nou=true;desa();falla=''}
 catch(e){const t=(e?.code||'')+' '+(e?.message||'');falla=/PGRST202|PGRST205|42P01/.test(t)?'':DS.xarxa(e)||!navigator.onLine?'xarxa':'servidor';if(falla)console.warn('Planificació: no s’ha pogut sincronitzar',t)}
 finally{busy=false;if(typeof NUVOL!=='undefined'){NUVOL.pinta();if(falla||Object.keys(D.err).length)NUVOL.reintenta()}if(nou&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,select'))pinta();if(again){again=false;clearTimeout(timer);timer=setTimeout(sincronitza,1500)}}}
// Una setmana que no és sencera al mòbil es baixa quan s'obre.
const cercant={};
async function porta(gid,mon){const id=DS.idS(gid,mon);if(!esFora(gid,mon)||cercant[id]===1)return;cercant[id]=1;
 try{const sb=await nsGet(),{data,error}=await sb.from('train_plans').select('id,plan,version').in('id',[id]);if(error||!data?.length)throw error||new Error('no hi és');vistes.add(id);rebSetmana(id,data[0].plan,data[0].version);desa();delete cercant[id]}
 catch(e){console.warn('Setmana '+id,e?.message);cercant[id]=2}pinta()}
const nomFila=id=>{const q=DS.llegeixId(id);return q?`setmana del ${curt(q.mon)}`:id===LIC?'llicències':'pla'};
const textErr=()=>sensePlaca?'Planificació: el mòbil no té espai. L’últim canvi només és a la pantalla, no tanquis l’app':(l=>l.length?`Planificació: ${l.length===1?`${nomFila(l[0])} no s’ha pogut enviar, ${D.err[l[0]].t}`:`${l.length} canvis no s’han pogut enviar`}`:falla==='servidor'?'Planificació: no s’ha pogut enviar':'')(Object.keys(D.err));
// A la planificació: què no ha arribat al servidor, i els entrenaments que dos entrenadors han canviat alhora.
function avisosHTML(g){const e=textErr(),L=Object.entries(D.set).filter(([k,s])=>s.srv&&DS.llegeixId(k)?.g===g?.id);
 return(e?`<section class="card alert" role="alert"><h3>Hi ha canvis sense enviar</h3><p>${esc(e)}.</p>${Object.keys(D.err).length>1?`<ul class="small">${Object.entries(D.err).map(([k,x])=>`<li>${esc(nomFila(k))}: ${esc(x.t)}</li>`).join('')}</ul>`:''}<p class="muted small">${sensePlaca?'Quan hi hagi connexió, torna-ho a provar.':'Són desats en aquest mòbil. Els altres entrenadors encara no els veuen.'}</p><button type="button" class="ghost as-w" data-torna>Torna-ho a provar</button></section>`:'')
 +L.map(([id,s])=>`<section class="card alert"><h3>Dos entrenadors han canviat el mateix</h3><ul class="small">${Object.entries(s.srv).map(([k,x])=>{const[d,c]=DS.parteix(k),y=D.plans[g.id].days?.[d]?.ses?.[c],fi=FISIC.esFis(c),n=q=>q?fi?`${q.blocs?.length||0} blocs, ${(q.blocs||[]).reduce((s,b)=>s+b.items.length,0)} exercicis`:`${esc(q.n)}, ${met(resSes(q).m)}`:'tret del dia';return`<li>${DL[A.wd(d)]} ${curt(d)}, ${fi?'físic de ':''}${esc(FISIC.cat(c).replace(/\d$/,''))}${FISIC.nSes(c)>1?`, sessió ${FISIC.nSes(c)}`:''}. La teva: ${n(y)}. La seva: ${n(x)}.</li>`}).join('')}</ul><div class="as-two"><button type="button" class="ghost" data-cs="meva:${esc(id)}">Les teves</button><button type="button" class="ghost" data-cs="seva:${esc(id)}">Les seves</button></div></section>`).join('')}
window.PLA={jorns,ssDe,diaS,sessionsDia,estat,esFora,fisFora:(gid,d)=>Object.keys(D.set[DS.idS(gid,DS.monday(d))]?.res||{}).some(k=>{const[q,c]=DS.parteix(k);return q===d&&FISIC.esFis(c)}),porta,cercant:(g,mon)=>cercant[DS.idS(g,mon)]||0,U,M,G,pla,canvi,edD,pinta,focusSetmana,curtNom,curt,met,href,DL,veDia,diaPendent,plans:()=>D.plans,lic};
(window.CUES??=[]).push({nom:'Planificació',pendents:()=>perEnviar().length,conflictes:()=>Object.values(D.plans).filter(p=>p.srv).length+Object.values(D.set).filter(s=>s.srv).length,error:textErr,sincronitza});
addEventListener('online',sincronitza);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronitza()});setTimeout(sincronitza,3500);
if(route().tab==='entrenaments')render();
}
