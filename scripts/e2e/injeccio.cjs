// Cap text escrit per una persona o vingut d'un altre web no es pot convertir en codi a la pantalla. Es posa etiqueta HTML a tots els camps lliures
// i es passen les pantalles de les dues apps: si en surt una marca <i data-inj> de debò, algun camp no està protegit. Dades inventades.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000';
const X=`"'><i data-inj>`,N=n=>n+' '+X;
(async()=>{const srv=await engega(),b=await chromium.launch(),mal=new Set();let vistes=0,ambText=0;
 const mira=async(p,on)=>{const r=await p.evaluate(()=>({l:[...document.querySelectorAll('[data-inj]')].map(e=>(e.closest('[id]')?.id||'')+': '+(e.parentElement?.outerHTML||'').slice(0,160)),t:document.body.innerText.includes('<i data-inj>')}));vistes++;if(r.t)ambText++;for(const x of r.l)mal.add(`${on} · ${x}`)};
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador',N('Coordinadora'));await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador',N('Ona Fictícia'),'ona-f');
  const avui=await srv.sql(`select current_date`),dia=n=>srv.sql(`select current_date-${n}`),sw=[{id:'ona-f',name:N('Ona Fictícia'),year:2013,sex:'F'},{id:'biel-i',name:N('Biel Inventat'),year:2011,sex:'M'}],d10=await dia(10),d90=await dia(90);
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c1',title:N('Trofeu'),date:d10,city:N('Lloc')},{id:'c0',title:N('Copa'),date:d90,city:N('Lloc')}],swimmers:sw,marks:sw.flatMap((s,i)=>[{c:'c1',s:s.id,d:100,st:'Lliure',t:62+i*3},{c:'c0',s:s.id,d:100,st:'Lliure',t:64+i*3}]),ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}');
   insert into public.assist_groups(id,name,sched,members) values('g1',${srv.lit(N('Grup'))},${srv.lit([{from:'2026-09-01',slots:[0,1,2,3,4,5,6].map(d=>({d,t:'00:05',min:90}))}])},${srv.lit(sw.map(s=>({k:s.id,n:s.name})))});
   insert into public.coach_sync(swimmer_key,name,year,manual,plan) values('ona-f',${srv.lit(N('Ona Fictícia'))},2013,'[]',${srv.lit([{ev:N('Trofeu'),title:N('Trofeu'),date:avui}])}) on conflict do nothing;
   insert into public.feedback(user_id,day,energia,son,anim,rpe,pain,pain_since,pain_how,txt,words,why,fam_txt) values('${H}a1',current_date,2,2,2,8,${srv.lit(N('Genoll'))},${srv.lit(N('Ahir'))},${srv.lit(N('cop'))},${srv.lit(N('text'))},array[${srv.lit(N('cansat'))}],array[${srv.lit(N('escola'))}],${srv.lit(N('família'))});
   insert into public.feedback(user_id,day,kind,setmana,good,better,help) values('${H}a1',current_date,'setmana',3,${srv.lit(N('bé'))},${srv.lit(N('millor'))},${srv.lit(N('ajuda'))});
   insert into public.anon_notes(cat,txt) values(${srv.lit(N('Altres'))},${srv.lit(N('nota'))});
   insert into public.invites(code,role,name) values('PENDENT','nedador',${srv.lit(N('Convidat'))});
   insert into public.exercises(cat,title,steps,dose,water,caution) values('mobilitat',${['t','p','d','w','c'].map(x=>srv.lit(N(x))).join()});
   insert into public.tech_reviews(swimmer_key,items,published_at) values('ona-f',${srv.lit([{a:N('Àmbit'),t:N('què'),l:2,nx:N('següent')}])},now());
   insert into public.swimmer_awards(swimmer_key,title) values('ona-f',${srv.lit(N('Assoliment'))});
   insert into public.comp_focus(swimmer_key,ev,txt) values('ona-f','fan-10628',${srv.lit(N('objectiu'))})`);
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data,errs=[];
  const obre=async(url,k,s,w)=>{const c=await mobil(b,srv),p=await c.newPage();p.on('pageerror',e=>errs.push(url+': '+e.message));p.on('dialog',d=>d.dismiss());await p.goto(srv.url+'manifest.webmanifest');
   await p.evaluate(([k,s])=>{localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}')},[k,s]);
   // El calendari i les normatives vénen de webs externes: també s'hi posa etiqueta.
   await c.route('**/fan-data.js*',async r=>{const f=await r.fetch();await r.fulfill({response:f,body:await f.text()+`\n;(()=>{const X=${JSON.stringify(' '+X)};for(const e of FAN_SNAPSHOT.events){e.title+=X;e.place+=X;e.city+=X;e.info=(e.info||[]).map(i=>i+X);for(const l of e.links||[]){l.label+=X;l.kindName+=X}}for(const r of FAN_SNAPSHOT.calendar?.rows||[]){r.t+=X;r.place+=X}})()`})});
   await p.goto(srv.url+url);await w(p);await p.waitForTimeout(300);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));return p};
  const obreTot=p=>p.evaluate(()=>document.querySelectorAll('details:not([open])').forEach(d=>d.open=true));

  // CNE Piscina
  let p=await obre('','cne-entrenadors-auth',await ses('coord@example.com'),p=>p.waitForFunction(()=>typeof NUVOL!=='undefined'&&NUVOL.estat==='ok'&&allSwimmers().length>1&&assistGrups().length,null,{timeout:30000}));
  await p.evaluate(([N])=>{const ks=allSwimmers().map(s=>s.id),k=S.swimmers[0]?nsKey(S.swimmers[0]):'ona-f',avui=ASSIST.iso(new Date());S.fit=S.fit||{};S.swimmers.forEach(s=>s.group=N);
   S.own.unshift({id:'own-inj',name:N,type:N,style:N,text:N+'\n8x100 crol AEM @ 1:40\n4x50 '+N,cats:['Infantil']});
   for(const c of['ona-f','biel-i',k])S.fit[c]={tests:[{id:'t1',date:avui,c:{p:'max-6x100',r:6,d:100,st:'Lliure',pool:'25 m',cd:180,des:'paret'},ts:[70,71,72]}],obj:[{id:'o1',d:100,st:'Lliure',pool:'25 m',t:60}],deb:[{id:'d1',mk:{d:100,st:'Lliure',pool:'25 m',t:62,date:avui},date:avui,asp:{viratges:1},fet:0,estrat:N,fort:N,prio:N,accio:N}]};save();
   livePosa({id:'h1',name:N,date:avui,startedAt:Date.now()-36e5,endedAt:Date.now(),present:[],sets:[{label:N,reps:4,dist:100,zone:'AEM',kind:'nedar',stroke:'Lliure'}],logs:[],mot:{0:{m:'adaptat',t:N}},fet:{}})},[N('text')]);
  const evs=await p.evaluate(()=>fanEvents().slice(-3).map(e=>e.id)),pant=['inici','ritmes','competicions','resultats','entrenaments','entrenaments/own-inj','assistencia','assistencia/grups','assistencia/grup/g1','planificacio','tests','nereu',...evs.map(e=>'competicions/'+e)];
  const ves=async h=>{await p.evaluate(h=>{location.hash='#'+h},h);await p.waitForTimeout(120);await obreTot(p);await p.waitForTimeout(40);await mira(p,h)};
  for(const h of pant)await ves(h);
  await p.evaluate(()=>location.hash='#planificacio');await p.waitForTimeout(100);if(await p.$('[data-dos]'))await p.click('[data-dos]');if(await p.$('#plK')){await p.fill('#plK','20');if(await p.$('#plI'))await p.fill('#plI','90');await p.click('[data-crea]');await p.waitForTimeout(300)}
  for(const h of['planificacio','planificacio/set','planificacio/dia/'+avui,'planificacio/mes','planificacio/comps','planificacio/ajustos','tests','inici'])await ves(h);
  await ves('assistencia');const ll=await p.evaluate(()=>document.querySelector('a[href*="assistencia/llista/"]')?.getAttribute('href'));if(ll)await ves(ll.slice(1));
  for(const s of['general','nedadors','competicions','classificacions','relleus']){await p.evaluate(()=>location.hash='#resultats');await p.waitForTimeout(60);const n=await p.locator('#main .seg button, #main .chips button').count();for(let i=0;i<Math.min(n,12);i++){await p.locator('#main .seg button, #main .chips button').nth(i).click({timeout:800}).catch(()=>{});await obreTot(p);await mira(p,'resultats '+i)}break}
  await p.evaluate(()=>{location.hash='#resultats';swimmerSheet(allSwimmers()[0].id)});await p.waitForTimeout(150);await obreTot(p);await mira(p,'fitxa');await p.click('[data-db]').catch(()=>{});await p.waitForTimeout(80);await mira(p,'debriefing');await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  await p.evaluate(()=>location.hash='#nereu');for(const q of['Com va el grup?','Com va la Ona','Què s’ha fet del previst','Busca incoherències','Quina prioritat té la Ona','Quan toca fer un test?','Proposa’m 3 entrenaments d’AEM',X+' '+X]){if(!await p.$('#nrQ')){await p.evaluate(()=>location.hash='#nereu');await p.waitForSelector('#nrQ')}await p.fill('#nrQ',q);await p.click('#nrF button:has-text("Pregunta")');await p.waitForTimeout(80);await obreTot(p);await mira(p,'nereu: '+q.slice(0,30))}
  await p.evaluate(()=>{location.hash='#inici'});await p.click('#settingsBtn');await p.waitForTimeout(600);await obreTot(p);await mira(p,'ajustos');await p.context().close();const cne=ambText;

  // CNE Nedadors: el nedador i l'entrenador
  for(const[m,vs]of[['ona@example.com',['inici','perfil','marques','resultats','feedback','videos']],['coord@example.com',['cAvui','cNed','cNotes','cEx','cCodis']]]){p=await obre('nedadors/','sb-proves-auth-token',await ses(m),p=>p.waitForSelector('#appView:not([hidden])'));await p.waitForTimeout(700);
   for(const v of vs){await p.evaluate(v=>document.querySelector(`nav [data-v="${v}"]`)?.click(),v);if(v==='perfil')await p.click('#obreFitxa').catch(()=>{});await p.waitForTimeout(150);await obreTot(p);await mira(p,'nedadors '+v);
    if(v==='cNed')for(const e of await p.$$('#v-cNed button')){await e.click({timeout:500}).catch(()=>{});await p.waitForTimeout(60);await obreTot(p);await mira(p,'nedadors fitxa')}
    if(v==='cAvui')for(const e of await p.$$('#v-cAvui button')){await e.click({timeout:500}).catch(()=>{});await mira(p,'nedadors avui')}}await p.context().close()}
  assert.deepEqual([...mal],[],'camps sense protegir:\n'+[...mal].join('\n'));assert.deepEqual(errs,[]);assert(cne>12&&ambText-cne>5,`el text de prova només ha sortit a ${cne}+${ambText-cne} pantalles`);
  console.log(`injeccio: proves correctes (${vistes} vistes, el text de prova surt a ${ambText})`);
 }catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
