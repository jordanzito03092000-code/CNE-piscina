// CNE Nedadors, exercicis: sense signar no arriben al nedador; l'entrenador prescriu; el nedador segueix la rutina. Tot inventat.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',X=`"'><i data-inj>`;
(async()=>{const srv=await engega({fins:'exercicis'}),b=await chromium.launch(),errs=[];const ok=t=>console.log('  ✓ '+t);
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora Prova');await srv.sql(`insert into public.coach_access values('${H}f1',true) on conflict(user_id) do update set tot=true`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');await srv.usuari(H+'a2','PAU','pau@example.com','nedador','Pau Fictici','pau-f');
  const any=new Date().getFullYear();await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:any+'-01-01',pool:'25 m',comps:[],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:any-14,sex:'F'},{id:'pau-f',name:'Pau Fictici',year:any-8,sex:'M'}],marks:[],ranks:{season:'x',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  const obre=async(m,previa)=>{const ses=(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data,c=await mobil(b,srv,{ample:360}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   if(previa)await p.addInitScript(()=>{window.EX_PREVIA=true});await p.goto(srv.url+'manifest.webmanifest');await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},ses);
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');await p.waitForFunction(()=>document.querySelector('#exNed,#exCo')&&(document.getElementById('exNed').children.length||document.getElementById('exCo').children.length),null,{timeout:20000});await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));return p};
  const toca=async(p,s,t='')=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(([s,t])=>[...document.querySelectorAll(s)].find(e=>e.textContent.includes(t)).click(),[s,t]);await p.waitForTimeout(250)};
  const espera=async(q,v)=>{for(let i=0;i<80&&await srv.sql(q)!==v;i++)await new Promise(r=>setTimeout(r,100));assert.equal(await srv.sql(q),v)};
  const ample=async(p,s='body')=>assert(await p.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth<=e.clientWidth+1},s),'no surt de la pantalla');

  let p=await obre('ona@example.com');await toca(p,'nav [data-v="videos"]');assert.equal(await p.locator('#exNed [data-xex],#exNed [data-xrut]').count(),0);assert.match(await p.innerText('#exNed'),/els estan revisant/);ok('sense signar, el nedador no veu cap exercici');

  const q=await obre('coord@example.com');await toca(q,'nav [data-v="cEx"]');assert.match(await q.innerText('#exCo'),/esperen la revisió de Nereu/);assert.equal(await q.locator('#exCo [data-xex]').count(),46);await ample(q);
  await toca(q,'[data-xex="rotacio-externa"]');assert.match(await q.innerText('#exDlg'),/Proposta, pendent de Nereu/);assert.match(await q.innerText('#exDlg'),/Yoma/);await ample(q,'#exDlg');await toca(q,'#exDlg [data-xtanca]');
  await toca(q,'[data-xf="mat"][data-xv="barra"]');assert.equal(await q.locator('#exCo [data-xex]').count(),2);ok('l\'entrenador veu tot el catàleg, amb fonts, estat i filtres');
  await toca(q,'[data-xt="ned"]');await q.selectOption('#xNed','ona-f');await q.selectOption('#xNou','e:pectoral');await toca(q,'[data-xposa]');assert.equal(await srv.sql('select count(*) from public.exercise_plans'),'0');
  await q.check('#xVist');await toca(q,'[data-xposa]');assert.equal(await srv.sql('select count(*) from public.exercise_plans'),'0','prescriure demana la quantitat');
  await q.fill('#xDosi','1 × 20 s '+X);await toca(q,'[data-xposa]');await espera(`select count(*) from public.exercise_plans where swimmer_key='ona-f' and ref='pectoral'`,'1');await q.waitForSelector('[data-xtreu="ex:pectoral"]');
  await q.selectOption('#xNou','r:r-escapula');await q.check('#xVist');await toca(q,'[data-xposa]');await espera('select count(*) from public.exercise_plans','2');assert.equal(await q.locator('[data-inj]').count(),0);ok('prescriure demana haver-ho vist i una quantitat');

  p=await obre('ona@example.com',true);await toca(p,'nav [data-v="videos"]');await p.waitForSelector('#exNed [data-xex="pectoral"]');assert.match(await p.innerText('#exNed'),/Per a tu/);assert.equal(await p.locator('[data-inj]').count(),0);
  await toca(p,'[data-xb="for"]');assert.equal(await p.locator('#exNed [data-xex="salt-vertical"]').count(),0,'el que només es prescriu no surt');assert.equal(await p.locator('#exNed [data-xrut="r-potencia"]').count(),0);await ample(p);
  await toca(p,'[data-xrut="r-escapula"]');assert.match(await p.innerText('#exDlg'),/entrenador és aquí/);const n=await p.locator('.xseq li').count();for(let i=0;i<=n;i++){await toca(p,'[data-xpas="1"]');await ample(p,'#exDlg')}assert.match(await p.innerText('#exDlg'),/Ja està/);await toca(p,'#exDlg button.main');
  await toca(p,'[data-xb=""]');await toca(p,'[data-xb="est"]');await toca(p,'[data-xrut="r-suau"]');await toca(p,'[data-xpas="1"]');await toca(p,'[data-xtemps]');await p.waitForTimeout(1400);const t=await p.innerText('#xTemps');assert(/^0:2[34]$/.test(t),t);await toca(p,'[data-xtemps]');await p.waitForTimeout(1200);assert.equal(await p.innerText('#xTemps'),t,'en pausa no corre');ok('rutina guiada amb temporitzador opcional');
  assert.equal(await srv.sql('select count(*) from public.exercise_plans'),'2');
  const k=await obre('pau@example.com',true);await toca(k,'nav [data-v="videos"]');await toca(k,'[data-xb="for"]');assert.equal(await k.locator('#exNed .xa.presc').count(),0);assert.equal(await k.locator('#exNed [data-xrut="r-joc"]').count(),1);assert.equal(await k.locator('#exNed .xfil').count(),0);ok('els petits només veuen el que és per a ells');
  assert.deepEqual(errs,[]);console.log('exercicis: OK');
 }finally{await b.close();srv.para()}})().catch(e=>{console.error(e);process.exit(1)});
