// CNE Nedadors, fase 1: navegació (Avui, Progrés, Competicions, Com estàs, Exercicis), pantalla Avui i nivells per categoria.
// Criteri contrastat amb Nereu el 29/12/2026. Nedadors i dades inventats.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000';
(async()=>{const srv=await engega(),b=await chromium.launch();const ok=t=>console.log('  ✓ '+t),errs=[];
 try{
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  await srv.usuari(H+'b1','MAR','mar@example.com','nedador','Mar Inventada','mar-i');
  const dia=n=>srv.sql(`select current_date-${n}`),d10=await dia(10),d40=await dia(40),avui=await dia(0);
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c0',title:'Copa Inventada',date:d40,city:'Lloc'},{id:'c1',title:'Trofeu Inventat',date:d10,city:'Lloc'}],
   swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'},{id:'mar-i',name:'Mar Inventada',year:2018,sex:'F'}],
   marks:[{c:'c0',s:'ona-f',d:100,st:'Lliure',t:69.5},{c:'c1',s:'ona-f',d:100,st:'Lliure',t:68.41},{c:'c1',s:'mar-i',d:25,st:'Lliure',t:27.16}],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  // Ona té feina de l'entrenador; la Mar, res: les targetes buides no han de sortir.
  await srv.sql(`insert into public.tech_reviews(swimmer_key,items,published_at) values('ona-f',${srv.lit([{a:'Viratges',t:'Tombarella sense mirar la paret',l:1,nx:'Comptar braçades des de la línia'},{a:'Sortides',t:'Fletxa 5 m',l:3,nx:''}])},now());
   insert into public.goals(user_id,event,time) values('${H}a1','100 lliures',66.5);
   insert into public.comp_focus(swimmer_key,ev,txt) values('ona-f','fan-10634','Sortir controlada i acabar fort')`);
  await srv.sql(`insert into public.comp_convocatories(swimmer_key,ev,title,date,end_date,estat) values('ona-f','fan-10634','Competició de prova',current_date+1,current_date+1,'confirmada')`);
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
  const obre=async(m,ample=390)=>{const c=await mobil(b,srv,{ample}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());await p.goto(srv.url+'manifest.webmanifest');
   await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},await ses(m));
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');
   // Amb tota la bateria alhora, les dades poden trigar: s'espera que la pantalla Avui estigui pintada.
   await p.waitForFunction(()=>!document.getElementById('calCard').hidden,null,{timeout:20000});await p.waitForTimeout(300);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));return p};
  const toca=async(p,s)=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(s=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector(s).click()},s);await p.waitForTimeout(300)};
  const vis=(p,s)=>p.locator(s).isVisible();

  for(const ample of [360,390,430]){
   const p=await obre('ona@example.com',ample);
   assert.deepEqual(await p.locator('#navSw button').allInnerTexts(),['Avui','Progrés','Competicions','Com estàs','Exercicis']);
   // Avui: focus de l'entrenador, objectiu propi, propera competició, un progrés i «Com estàs» voluntari, en aquest ordre.
   const ids=await p.$$eval('#v-inici > .card:not([hidden])',l=>l.map(e=>e.id));
   assert.deepEqual(ids.filter(x=>x!=='nouCard'),['focusCard','goalHome','nextCard','progCard','todayCard'],'ordre de les targetes: '+ids);
   const fo=await p.locator('#focusCard').innerText();assert(/Tombarella sense mirar la paret/.test(fo)&&/De l’entrenador/i.test(fo)&&!/Fletxa 5 m/.test(fo),'el focus és el que està en procés, i diu que ve de l\'entrenador');
   assert(/Te l’has posat tu/i.test(await p.locator('#goalHome').innerText()),'l\'objectiu propi diu que és seu');
   assert(/100 lliures: 1:08,41/.test(await p.locator('#progCard').innerText())&&/1,09 s menys/.test(await p.locator('#progCard').innerText()),'progrés descriptiu');
   assert(/Objectiu de l’entrenador:\s*Sortir controlada/.test(await p.locator('#nextCard').innerText()),'la propera competició porta l\'objectiu de l\'entrenador');
   assert(/Si vols/.test(await p.locator('#todayCard').innerText()),'«Com estàs» és voluntari');
   assert(!/curses|millors marques personals/.test(await p.locator('header').innerText()),'la capçalera no compta curses');
   const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert(!ov,'res surt de la pantalla a '+ample);
   if(ample===390)ok('Avui: només les targetes útils, en ordre');
   // Progrés i adreces antigues
   await toca(p,'nav [data-v="progres"]');assert(await p.evaluate(()=>document.querySelector('header').classList.contains('min')),'capçalera petita fora d\'Avui');
   assert(await vis(p,'#pg-marques')&&await vis(p,'#chart'));await toca(p,'[data-pg="tec"]');assert(await vis(p,'#pg-tec')&&!(await vis(p,'#pg-marques')));
   await p.evaluate(()=>document.querySelector('#focusCard [data-go]'));await toca(p,'nav [data-v="inici"]');await toca(p,'#focusCard [data-go]');assert(await vis(p,'#pg-tec'),'el focus porta a la tècnica');
   await p.evaluate(()=>{const b=document.createElement('button');b.dataset.go='perfil';b.id='vell';document.body.append(b)});await toca(p,'#vell');assert(await vis(p,'#v-progres'),'l\'adreça antiga de la fitxa porta a Progrés');
   if(ample===390)ok('Progrés amb apartats; els enllaços antics hi porten');
   await toca(p,'nav [data-v="competicions"]');assert(await vis(p,'#calCard')&&/Pròximes competicions/.test(await p.locator('#cmPrefs').innerText()));
   if(ample===390)ok('Competicions: calendari i preferències');
   await p.context().close()}

  // Nivell 1 (Prebenjamí): sense targetes buides, sense mínimes, amb la llista del que cal portar.
  const q=await obre('mar@example.com');
  const ids=await q.$$eval('#v-inici > .card:not([hidden])',l=>l.map(e=>e.id).filter(x=>x!=='nouCard'));assert.deepEqual(ids.filter(x=>x!=='nextCard'),['todayCard'],'sense feina de l\'entrenador, només surt el que té contingut: '+ids);
  assert.equal(await q.locator('#pgOfi').innerHTML(),'','nivell 1: sense mínimes ni classificacions');
  await toca(q,'nav [data-v="competicions"]');assert(/Encara no tens cap convocatòria/.test(await q.locator('#nextComp').innerText()));assert(/El dia de la competició/.test(await q.locator('#cmPrefs').innerText()));ok('Nivell 1: més senzill');
  assert.deepEqual(errs,[],'errors a la pàgina');
  console.log('Avui i navegació: tot correcte')}
 catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
