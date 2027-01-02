// La incidència: l'entrenador confirma un objectiu mentre la nedadora hi diu la seva des d'un altre mòbil. No se'n pot perdre cap.
// També: dos entrenadors alhora, objectius que no s'amaguen i objectius de proves encara no nedades. Nedadors inventats.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000';
(async()=>{const srv=await engega({fins:process.env.FINS||'concurrencia'}),b=await chromium.launch();const ok=t=>console.log('  ✓ '+t),errs=[];
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora Prova');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'c2','DOS','dos@example.com','entrenador','Entrenador Dos');await srv.sql(`insert into public.coach_access(user_id,tot) values('${H}c2',true) on conflict(user_id) do update set tot=true`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  const d10=await srv.sql(`select current_date-10`),avui=await srv.sql(`select current_date`);
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c1',title:'Trofeu Inventat',date:d10,city:'Lloc'}],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'}],marks:[{c:'c1',s:'ona-f',d:100,st:'Lliure',t:68.41}],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}');
   insert into public.swimmer_goals(swimmer_key,kind,title,steps) select 'ona-f','proces',t,'[{"t":"A l''escalfament"},{"t":"A les sèries"}]' from unnest(array['Primer','Segon','Tercer','Quart']) t`);
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
  const obre=async m=>{const c=await mobil(b,srv),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(srv.url+'manifest.webmanifest');
   await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},await ses(m));
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');
   await p.waitForFunction(()=>!document.getElementById('navCo').hidden&&document.getElementById('swList')?.children.length||!document.getElementById('calCard').hidden,null,{timeout:20000});await p.waitForTimeout(300);return p};
  const toca=async(p,s,t='')=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(([s,t])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());[...document.querySelectorAll(s)].find(e=>e.textContent.includes(t)).click()},[s,t]);await p.waitForTimeout(400)};
  const espera=async(q,v,m)=>{for(let i=0;i<60&&await srv.sql(q)!==v;i++)await new Promise(r=>setTimeout(r,100));assert.equal(await srv.sql(q),v,m)};
  const fitxa=async q=>{await toca(q,'nav [data-v="cNed"]');await toca(q,'[data-sw]','Ona Fictícia');await q.waitForSelector('#fxDv')};
  const id=await srv.sql(`select id from public.swimmer_goals where title='Primer'`),pas=`select coalesce(steps->0->>'n','-')||','||coalesce(steps->0->>'e','-') from public.swimmer_goals where id=${id}`;

  // L'entrenadora obre la fitxa. Després la nedadora respon. Després l'entrenadora, amb la pantalla vella, confirma.
  const q=await obre('coord@example.com');await fitxa(q);
  const p=await obre('ona@example.com');await toca(p,`[data-gp="${id},0,si"]`);await espera(pas,'si,-');
  await toca(q,`[data-dvconf="${id},0"]`);await espera(pas,'si,true','la resposta de la nedadora s\'ha perdut');
  assert(/Des del seu compte: Sí/.test(await q.locator('#fxDv').innerText()),'la pantalla de l\'entrenadora ja porta la resposta');
  // I al revés: la nedadora, amb la pantalla vella, canvia la resposta. La confirmació es queda.
  await toca(p,`[data-gp="${id},0,mig"]`);await espera(pas,'mig,true','la confirmació de l\'entrenadora s\'ha perdut');
  // Les dues alhora, en passos diferents.
  const id2=await srv.sql(`select id from public.swimmer_goals where title='Segon'`);await Promise.all([toca(p,`[data-gp="${id2},0,si"]`),toca(q,`[data-dvconf="${id2},1"]`)]);
  await espera(`select (steps->0->>'n')||(steps->1->>'e') from public.swimmer_goals where id=${id2}`,'sitrue');ok('confirmar i respondre alhora: no es perd res');

  // Dos entrenadors: el segon veu que ja ha canviat, i no trepitja.
  const r=await obre('dos@example.com');await fitxa(r);await toca(q,`[data-dvst="${id2},assolit"]`);await espera(`select status from public.swimmer_goals where id=${id2}`,'assolit');
  await toca(r,`[data-dvst="${id2},arxivat"]`);await r.waitForFunction(()=>/altre entrenador/.test(document.querySelector('#toast')?.innerText||''),null,{timeout:15000}).catch(()=>{});assert.equal(await srv.sql(`select status from public.swimmer_goals where id=${id2}`),'assolit');assert(/altre entrenador/.test(await r.locator('#toast').innerText()),'no ho diu');
  await Promise.all([q.selectOption('#dvNiv','4'),r.selectOption('#dvMin','0')]);await espera(`select nivell||','||minimes from public.swimmer_settings where swimmer_key='ona-f'`,'4,false','un ajust ha trepitjat l\'altre');
  assert.equal(await srv.sql(`select string_agg(que,',' order by id) from public.swimmer_goal_log where goal_id=${id}`),'creat,percepcio,confirmacio,percepcio');ok('dos entrenadors alhora, i l\'històric ho conserva tot');

  // Cap objectiu actiu amagat, i objectiu en una prova que encara no ha nedat.
  await p.reload();await p.waitForFunction(()=>!document.getElementById('calCard').hidden);await p.waitForTimeout(300);
  const g=await p.locator('#goalHome').innerText();for(const t of ['Primer','Tercer','Quart'])assert(g.includes(t),`no es veu «${t}»: ${g}`);
  await toca(p,'nav [data-v="progres"]');await p.waitForSelector('#fxFu',{state:'attached'});await p.evaluate(()=>{document.querySelector('#fxFu details').open=true});
  await p.selectOption('#fuEv','200 estils');await p.fill('#fuT','0:20,00');await toca(p,'#fxFu [data-fxfut=""]');assert(/Repassa/.test(await p.textContent('#fuM')),'un temps impossible no es desa');
  await p.fill('#fuT','2:50,00');await toca(p,'#fxFu [data-fxfut=""]');await espera(`select event||' '||time from public.goals`,'200 estils 170.00');
  assert(/encara sense marca/.test(await p.locator('#fxFu').innerText()));if(process.env.FOTO)await p.locator('#fxFu').screenshot({path:process.env.FOTO+'/futur.png'});
  await toca(p,'nav [data-v="inici"]');assert(/Encara sense marca:.*200 estils/.test(await p.locator('#goalHome').innerText()));
  for(const w of [360,390,430]){await p.setViewportSize({width:w,height:800});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'surt de la pantalla a '+w)}
  if(process.env.FOTO)await p.locator('#goalHome').screenshot({path:process.env.FOTO+'/objectius.png'});
  ok('tots els objectius actius a la vista, i objectiu sense marca inventada');
  // Preferències: el servidor només accepta competicions i proves que existeixen, i quaranta tocs alhora des de dos mòbils no se'n trepitgen cap.
  const F=new Function(require('fs').readFileSync(require('path').join(__dirname,'../../fan-data.js'),'utf8')+';return FAN_SNAPSHOT')(),E=require('../../shared/calendari-proves.js').files(F,avui),AT=await srv.sql(`select now()-interval '1 hour'`),rpc=(ses,rpc,a)=>srv.atén(JSON.stringify({ses,rpc,a}));
  const nena=(await ses('ona@example.com')).access_token,casa=(await ses('ona@example.com')).access_token,coord=(await ses('coord@example.com')).access_token;
  if(E.length){const x=E.sort((a,b)=>b.proves.length-a.proves.length)[0];assert.match((await rpc(nena,'pref_posa',{p_ev:x.ev,p_prova:x.proves[0],p_val:'v',p_rev:0,p_cal:1})).error.message,/COMPETICIO/);
   assert.equal((await rpc(coord,'calendari_posa',{p_at:AT,p_rows:E})).data,E.length);assert.equal((await rpc(coord,'calendari_posa',{p_at:AT,p_rows:E})).data,0);
   const l=x.proves.slice(0,20),r2=await Promise.all(l.map((v,i)=>rpc(i%2?nena:casa,'pref_posa',{p_ev:x.ev,p_prova:v,p_val:'v',p_rev:0,p_cal:1})));assert(r2.every(r=>!r.error),JSON.stringify(r2.find(r=>r.error)));
   assert.equal(await srv.sql(`select count(*) from public.event_prefs,jsonb_object_keys(prefs) where ev=${srv.lit(x.ev)}`),String(l.length));ok('preferències des de dos mòbils alhora: hi són totes')}
  // Dos mòbils de la família: el segon, amb la pantalla vella, toca. No trepitja, ho diu i ensenya com ha quedat. Tres tocs seguits acaben en l'últim.
  const p2=await obre('ona@example.com'),id3=await srv.sql(`select id from public.swimmer_goals where title='Tercer'`),n3=`select coalesce(steps->0->>'n','-')||','||(steps->0->>'nr') from public.swimmer_goals where id=${id3}`;
  await p.evaluate(s=>{for(const v of ['si','mig','no'])document.querySelector(`[data-gp="${s},0,${v}"]`).click()},id3);await espera(n3,'no,3','tres tocs seguits');
  await toca(p2,`[data-gp="${id3},0,mig"]`);await p2.waitForFunction(()=>/altre mòbil/.test(document.querySelector('#toast')?.innerText||''),null,{timeout:8000});assert.equal(await srv.sql(n3),'no,3');assert.equal(await p2.getAttribute(`[data-gp="${id3},0,no"]`,'aria-pressed'),'true');
  // Sense connexió: no es desa, es diu, i la pantalla torna al que hi havia.
  srv.talla=true;await toca(p2,`[data-gp="${id3},0,si"]`);await p2.waitForFunction(()=>/no s’ha desat/.test(document.querySelector('#toast')?.innerText||''),null,{timeout:8000});srv.talla=false;assert.equal(await p2.getAttribute(`[data-gp="${id3},0,no"]`,'aria-pressed'),'true');ok('mòbil endarrerit i sense connexió: es diu i no es trepitja');
  // Canvia el programa: la preferència es conserva i es demana de repassar-la. Ajornada: es diu i no se'n poden marcar.
  {const ev='fan-nova',F2={id:ev,title:'Trofeu Nou',start:avui.slice(0,4)+'-12-30',city:'Lloc',program:{events:[['100','Lliure'],['50','Esquena']].map(([d,s],i)=>({n:i+1,name:d+' '+s,dist:+d,stroke:s,sex:'X',years:[[null,2030]]}))}};
   await srv.sql(`insert into public.comp_calendari(ev,fins,proves,font_at) values('${ev}',current_date+20,'{100|Lliure,50|Esquena}',now()-interval '2 days')`);for(const v of ['100|Lliure','50|Esquena'])assert.equal((await rpc(nena,'pref_posa',{p_ev:ev,p_prova:v,p_val:'v',p_rev:0,p_cal:1})).data.result,'ok');
   await srv.sql(`update public.comp_calendari set proves='{100|Lliure,200|Estils}' where ev='${ev}'`);
   await p2.route('**/fan-data.js*',async r=>{const x=await r.fetch();r.fulfill({response:x,body:await x.text()+`;FAN_SNAPSHOT.events.splice(0,1e4,${JSON.stringify(F2)})`})});
   const veu=async()=>{await p2.reload();await p2.waitForFunction(()=>!document.getElementById('calCard').hidden);await toca(p2,'nav [data-v="competicions"]');await p2.waitForSelector('#fxComp .fx-dr',{state:'attached'});return p2.locator('#fxComp').innerText()};
   let t=await veu();assert(/El programa ha canviat/.test(t)&&/Hi ha proves noves/.test(t)&&/Ja no surt al programa/.test(t)&&/Ho mantinc/.test(t),t);for(const w of [360,390,430]){await p2.setViewportSize({width:w,height:800});assert(await p2.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
   if(process.env.FOTO){await p2.setViewportSize({width:360,height:800});await p2.locator('#fxComp').screenshot({path:process.env.FOTO+'/programa.png'})}
   // El programa torna a canviar amb la pantalla oberta: tocar «Ho mantinc» o una prova no val per al programa que no s'ha vist. Es diu, s'ensenya el nou, i aleshores sí.
   const R=`select (revs->'100|Lliure'->>'r')||','||(revs->'100|Lliure'->>'v')||(prefs->>'100|Lliure') from public.event_prefs where ev='${ev}'`,avis=()=>p2.waitForFunction(()=>/El programa ha canviat i això no s’ha desat/.test(document.querySelector('#toast')?.innerText||''),null,{timeout:8000});
   await srv.sql(`update public.comp_calendari set proves='{100|Lliure,400|Lliure}' where ev='${ev}'`);await toca(p2,'[data-fxpm]');await avis();assert.equal(await srv.sql(R),'1,1v','ha acceptat un programa que no s\'havia vist');await p2.waitForSelector('#fxComp [data-cal="3"]');
   await srv.sql(`update public.comp_calendari set proves='{100|Lliure,800|Lliure}' where ev='${ev}'`);await p2.evaluate(()=>{document.querySelector('#toast').innerText=''});await toca(p2,'#fxComp .fx-p3 [data-fxp$="100|Lliure~n"]');await avis();assert.equal(await srv.sql(R),'1,1v');await p2.waitForSelector('#fxComp [data-cal="4"]');assert.equal(await p2.getAttribute('#fxComp .fx-p3 [data-fxp$="100|Lliure~v"]','aria-pressed'),'true','la pantalla no torna al que hi ha desat');
   assert.deepEqual((await rpc(nena,'prefs_meves',{})).data[ev].canvis,{'100|Lliure':'canviada','50|Esquena':'fora'});
   // L'entrenadora ho veu a CNE Piscina, abans de comptar-hi.
   {const c=await mobil(b,srv),e=await c.newPage();e.on('pageerror',x=>errs.push(x.message));await e.goto(srv.url+'manifest.webmanifest');await e.evaluate(s=>{localStorage.setItem('cne-entrenadors-auth',JSON.stringify(s));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}')},await ses('coord@example.com'));await e.goto(srv.url);
    await e.waitForFunction(()=>typeof PRIVAT!=='undefined'&&PRIVAT.preferencies.length>0,null,{timeout:20000});assert.deepEqual((await e.evaluate(v=>PRIVAT.pendents(v,'ona-f'),ev)).sort(),['100|Lliure','50|Esquena']);await c.close()}
   await toca(p2,'[data-fxpm]');await espera(`select revs->'100|Lliure'->>'v' from public.event_prefs where ev='${ev}'`,'4');await p2.waitForFunction(()=>!document.querySelector('[data-fxpm]'));await toca(p2,'#fxComp .fx-dr [data-fxp]');await espera(`select prefs::text from public.event_prefs where ev='${ev}'`,'{"100|Lliure": "v"}');await p2.waitForFunction(()=>!document.querySelector('#fxComp .fx-dr'));
   await srv.sql(`update public.comp_calendari set estat='ajornada' where ev='${ev}'`);t=await veu();assert(/ajornada/.test(t));assert(await p2.locator('#fxComp [data-fxp]').evaluateAll(l=>l.length&&l.every(x=>x.disabled)));if(process.env.FOTO)await p2.locator('#fxComp').screenshot({path:process.env.FOTO+'/ajornada.png'});ok('programa canviat i competició ajornada: es diu, i la preferència no es reinterpreta')}
  assert.deepEqual(errs,[],'errors a la pàgina');console.log('Concurrència: tot correcte')}
 catch(e){console.error('HA FALLAT',e,errs);process.exitCode=1}finally{await b.close();srv.para()}})();
