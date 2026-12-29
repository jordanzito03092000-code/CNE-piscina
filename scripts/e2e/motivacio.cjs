// Motivació sana a CNE Nedadors (fase 0, contrastada per Nereu el 29/12/2026). Nedadors i dades inventats.
// El nedador no veu cap objectiu suggerit per l'app, ni faltes ni percentatge d'assistència, ni medalles automàtiques per marques;
// la mínima oficial va a part del gràfic, i «Com estàs» queda plegat si avui ja ha respost. L'entrenador ho continua veient tot.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000';
(async()=>{const srv=await engega(),b=await chromium.launch();const ok=t=>console.log('  ✓ '+t),errs=[];
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora Prova');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  const dia=n=>srv.sql(`select current_date-${n}`),d10=await dia(10),d40=await dia(40),avui=await dia(0);
  // Dues millors marques el mateix dia: abans en sortia una medalla automàtica.
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c1',title:'Trofeu Inventat',date:d10,city:'Lloc'},{id:'c0',title:'Copa Inventada',date:d40,city:'Lloc'}],
   swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'}],marks:[{c:'c0',s:'ona-f',d:100,st:'Lliure',t:69.5},{c:'c0',s:'ona-f',d:100,st:'Papallona',t:82.4},{c:'c1',s:'ona-f',d:100,st:'Lliure',t:68.41},{c:'c1',s:'ona-f',d:100,st:'Papallona',t:80.48}],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  await srv.sql(`insert into public.assist_groups(id,name,sched,members) values('g1','Grup Prova',${srv.lit([{from:'2026-09-01',slots:[0,1,2,3,4].map(d=>({d,t:'18:00',min:90}))}])},'[{"k":"ona-f","n":"Ona Fictícia"}]')`);
  for(let i=1;i<=12;i++){const d=await dia(i),id=d+'|g1|18:00';await srv.sql(`insert into public.assist_sessions(id,group_id,day,time,minutes) values(${srv.lit(id)},'g1',${srv.lit(d)},'18:00',90);insert into public.assist_marks values(${srv.lit(id)},'ona-f','Ona Fictícia',${srv.lit(i%4===0?'a':i%5===0?'j':'p')},false)`)}
  await srv.sql(`insert into public.swimmer_awards(swimmer_key,title) values('ona-f','Primer 200 estils sencer');
   insert into public.tech_reviews(swimmer_key,items,published_at) values('ona-f',${srv.lit([{a:'Sortides',t:'Fletxa sota l\'aigua 5 m',l:3,nx:'Arribar a 7 m'}])},now());
   insert into public.feedback(user_id,day,energia,musc,son,anim,ganes,calma,rpe) values('${H}a1',current_date,4,4,4,4,4,4,6)`);
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
  const obre=async m=>{const c=await mobil(b,srv),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());await p.goto(srv.url+'manifest.webmanifest');
   await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));for(const k of ['ona-f',''])localStorage.setItem('cne-ned-intro-'+k,'1')},await ses(m));
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');await p.waitForSelector('section.view.on',{state:'attached'});await p.waitForTimeout(600);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));return p};
  const ves=(p,v)=>toca(p,`nav [data-v="${v}"]`);
  const txt=(p,s)=>p.locator(s).innerText();
  // Amb tota la bateria en paral·lel, l'avís de novetats pot arribar tard: es tanca abans de cada toc.
  const toca=async(p,s,t='')=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(([s,t])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());[...document.querySelectorAll(s)].find(e=>e.textContent.includes(t)).click()},[s,t]);await p.waitForTimeout(300)};

  // Nedador
  const p=await obre('ona@example.com');
  await ves(p,'marques');const ph=await p.locator('#goalIn').getAttribute('placeholder');assert(!/\d/.test(ph),'Marques: l\'app no ha de suggerir cap temps objectiu ('+ph+')');ok('Marques sense objectiu suggerit');
  await toca(p,'#obreFitxa');await p.waitForTimeout(200);
  const fx=await txt(p,'#v-perfil');
  assert(!/\d/.test(await p.locator('#fxGoal').getAttribute('placeholder')),'Fitxa: cap temps suggerit');
  assert(!/millors marques en una competició/.test(fx),'cap medalla automàtica per nombre de marques');
  assert(/Primer 200 estils sencer/.test(fx)&&/Fletxa sota l'aigua 5 m/.test(fx),'els assoliments de l\'entrenador i la tècnica assolida es mantenen');ok('Assoliments: només els de l\'entrenador');
  assert(!/Falta|Justif\.|\d+ %/.test(await txt(p,'#v-perfil .fx-days')+await p.locator('#v-perfil .card',{has:p.locator('.fx-days')}).innerText()),'el nedador no veu faltes ni percentatge');
  assert.equal(await p.locator('#v-perfil .fx-days .a, #v-perfil .fx-days .j').count(),0);assert(/Has vingut a nedar/.test(fx));ok('Assistència en positiu');
  assert.equal(await p.locator('#fxCh line[stroke-dasharray]').count(),0,'sense objectiu, el gràfic personal no porta cap línia discontínua');
  const mn=p.locator('#v-perfil details.fx-min');if(await mn.count()){assert(!(await mn.evaluate(d=>d.open)),'la mínima surt plegada');assert(/criteri de la federació/.test(await mn.textContent()));ok('Mínima oficial a part i plegada')}else ok('Sense mínima a prop: no surt');
  await ves(p,'feedback');assert(await p.locator('#fbFet').isVisible()&&await p.locator('#dayForm').isHidden(),'Com estàs plegat si ja ha respost');
  await toca(p,'#fbCanvia');assert(await p.locator('#dayForm').isVisible()&&await p.locator('#fbFet').isHidden(),'pot tornar a respondre');
  await toca(p,'#fWeek');await toca(p,'#fDay');assert(await p.locator('#dayForm').isVisible(),'mentre torna a respondre, el formulari no es plega');ok('Com estàs plegat i reobrible');
  await ves(p,'videos');assert(!/Properament/.test(await txt(p,'#v-videos')),'cap anunci de vídeos');ok('Sense anuncis de coses descartades');

  // Entrenador: ho veu tot igual
  const q=await obre('coord@example.com');await ves(q,'cNed');await toca(q,'[data-sw]','Ona Fictícia');await q.waitForSelector('#swFitxa .fx-days');await q.waitForTimeout(300);
  const cf=await txt(q,'#swFitxa');assert(/Falta/.test(cf)&&/\d+ %/.test(cf),'l\'entrenador continua veient faltes i percentatge');ok('L\'entrenador ho veu tot');
  assert.deepEqual(errs,[],'errors a la pàgina');
  console.log('Motivació sana: tot correcte')}
 catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
