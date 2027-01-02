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
  assert(/Diu: Sí/.test(await q.locator('#fxDv').innerText()),'la pantalla de l\'entrenadora ja porta la resposta');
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
  const F=new Function(require('fs').readFileSync(require('path').join(__dirname,'../../fan-data.js'),'utf8')+';return FAN_SNAPSHOT')(),E=require('../../shared/calendari-proves.js').files(F,avui),rpc=(ses,rpc,a)=>srv.atén(JSON.stringify({ses,rpc,a}));
  const nena=(await ses('ona@example.com')).access_token,casa=(await ses('ona@example.com')).access_token,coord=(await ses('coord@example.com')).access_token;
  if(E.length){const x=E.sort((a,b)=>b.proves.length-a.proves.length)[0];assert.match((await rpc(nena,'pref_posa',{p_ev:x.ev,p_prova:x.proves[0],p_val:'v'})).error.message,/COMPETICIO/);
   assert.equal((await rpc(coord,'calendari_posa',{p_rows:E})).data,E.length);assert.equal((await rpc(coord,'calendari_posa',{p_rows:E})).data,0);
   const l=x.proves.slice(0,20),r2=await Promise.all(l.map((v,i)=>rpc(i%2?nena:casa,'pref_posa',{p_ev:x.ev,p_prova:v,p_val:'v'})));assert(r2.every(r=>!r.error),JSON.stringify(r2.find(r=>r.error)));
   assert.equal(await srv.sql(`select count(*) from public.event_prefs,jsonb_object_keys(prefs) where ev=${srv.lit(x.ev)}`),String(l.length));ok('preferències des de dos mòbils alhora: hi són totes')}
  assert.deepEqual(errs,[],'errors a la pàgina');console.log('Concurrència: tot correcte')}
 catch(e){console.error('HA FALLAT',e,errs);process.exitCode=1}finally{await b.close();srv.para()}})();
