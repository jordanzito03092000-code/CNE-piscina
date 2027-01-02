// CNE Nedadors, fase 2: l'entrenador acorda objectius, publica comentaris i tria com es veu l'app; el nedador diu com veu cada pas.
// Criteri contrastat amb Nereu el 29/12/2026. Nedadors i dades inventats. Els textos porten una etiqueta HTML per comprovar que no s'executa.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',X=`"'><i data-inj>`;
(async()=>{const srv=await engega({fins:'concurrencia'}),b=await chromium.launch();const ok=t=>console.log('  ✓ '+t),errs=[];
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora Prova');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  const d10=await srv.sql(`select current_date-10`),avui=await srv.sql(`select current_date`);
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c1',title:'Trofeu Inventat',date:d10,city:'Lloc'}],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'}],marks:[{c:'c1',s:'ona-f',d:100,st:'Lliure',t:68.41}],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  await srv.sql(`insert into public.comp_convocatories(swimmer_key,ev,title,date,end_date,estat) values('ona-f','comp-prova','Competició de prova',current_date+1,current_date+1,'prevista')`);
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
  const obre=async m=>{const c=await mobil(b,srv),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(srv.url+'manifest.webmanifest');
   await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},await ses(m));
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');
   await p.waitForFunction(()=>!document.getElementById('navCo').hidden&&document.getElementById('swList')?.children.length||!document.getElementById('calCard').hidden,null,{timeout:20000});await p.waitForTimeout(300);return p};
  const toca=async(p,s,t='')=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(([s,t])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());[...document.querySelectorAll(s)].find(e=>e.textContent.includes(t)).click()},[s,t]);await p.waitForTimeout(400)};
  // Amb tota la bateria en marxa el servidor va lent: s'espera fins que la base de dades diu el que toca.
  const espera=async(q,v,m)=>{for(let i=0;i<80&&await srv.sql(q)!==v;i++)await new Promise(r=>setTimeout(r,100));assert.equal(await srv.sql(q),v,m)},text=async(p,s,re)=>{await p.waitForFunction(([s,r])=>new RegExp(r).test(document.querySelector(s)?.innerText||''),[s,re.source],{timeout:10000}).catch(()=>{})};
  const inj=async p=>assert.equal(await p.locator('[data-inj]').count(),0,'un text s\'ha convertit en codi');
  const fitxa=async q=>{await toca(q,'nav [data-v="cNed"]');await toca(q,'[data-sw]','Ona Fictícia');await q.waitForSelector('#fxDv')};

  // Entrenadora: nivell, mínimes, dos objectius i dos comentaris (un sense publicar).
  const q=await obre('coord@example.com');await fitxa(q);
  await q.selectOption('#dvNiv','4');await q.waitForTimeout(300);await q.selectOption('#dvMin','0');await q.waitForTimeout(400);
  await espera(`select nivell||','||minimes from public.swimmer_settings where swimmer_key='ona-f'`,'4,false');
  await q.evaluate(()=>document.querySelector('.dv-nou').open=true);
  await q.fill('#dvTi','Respiració bilateral '+X);await q.fill('#dvPa','A l’escalfament\nA les sèries llargues '+X);await q.fill('#dvRv','2027-01-15');await toca(q,'[data-dvadd]');await espera(`select count(*) from public.swimmer_goals where swimmer_key='ona-f' and status='actiu'`,'1');await text(q,'#fxDv',/Respiració/);
  await q.evaluate(()=>document.querySelector('.dv-nou').open=true);await toca(q,'[data-dvk="resultat"]');await q.fill('#dvTi','Baixar el 100');await q.fill('#dvTe','1:06,50');await toca(q,'[data-dvadd]');await text(q,'#fxDv',/Baixar el 100/);
  await espera(`select count(*) from public.swimmer_goals where swimmer_key='ona-f' and status='actiu'`,'2');
  await espera(`select ev||' '||target from public.swimmer_goals where kind='resultat'`,'100 lliures 66.50');
  await q.fill('#dvNo','Molt bé els viratges '+X);await toca(q,'[data-dvnote="pub"]');await text(q,'#fxDv',/Publicat el/);await q.fill('#dvNo','Esborrany intern');await toca(q,'[data-dvnote="esb"]');await text(q,'#fxDv',/Esborrany: no el veu/);
  {await text(q,'#fxDv',/Mesurat/);const t=await q.locator('#fxDv').innerText();assert(/Mesurat: la seva millor és 1:08,41/.test(t),t)}await inj(q);ok('L\'entrenadora acorda objectius, publica comentaris i tria el nivell');

  // Nedadora: ho veu a Avui; diu com veu un pas; no veu l'esborrany; nivell i mínimes de l'entrenadora.
  const p=await obre('ona@example.com');
  await text(p,'#goalHome',/Baixar el 100/);await text(p,'#noteCard',/viratges/);const g=await p.locator('#goalHome').innerText();
  assert(/Acordat amb l’entrenador/i.test(g)&&/Respiració bilateral/.test(g)&&/Baixar el 100/.test(g)&&/Mesurat: la teva millor és 1:08,41/.test(g)&&/15 de gener/.test(g),'objectius a Avui: '+g);
  const n=await p.locator('#noteCard').innerText();assert(/Molt bé els viratges/.test(n)&&!/Esborrany intern/.test(await p.locator('body').innerText()),'només el comentari publicat');
  assert(await p.evaluate(()=>{const ids=[...document.querySelectorAll('#v-inici > .card:not([hidden])')].map(e=>e.id);return ids.filter(x=>x!=='nouCard')[0]==='nextCard'&&ids.indexOf('noteCard')===ids.indexOf('goalHome')+1}),'amb convocatòria, la competició és la primera; el comentari va després dels objectius');
  await toca(p,'#goalHome [data-gp$=",0,mig"]');
  await espera(`select steps->0->>'n' from public.swimmer_goals where kind='proces'`,'mig');assert.equal(await p.locator('#goalHome [data-gp$=",0,mig"]').getAttribute('aria-pressed'),'true');
  await toca(p,'#goalHome [data-gp$=",0,mig"]');await espera(`select coalesce(steps->0->>'n','buit') from public.swimmer_goals where kind='proces'`,'buit','tornar-hi a tocar ho treu');
  await toca(p,'#goalHome [data-gp$=",0,si"]');
  assert.equal(await p.locator('#pgOfi').innerHTML(),'','l\'entrenadora ha amagat les mínimes');await inj(p);ok('La nedadora diu com veu cada pas; veu només el publicat');

  // L'entrenadora veu el que diu ella i ho confirma a part; després el dona per assolit.
  await q.reload();await q.waitForFunction(()=>document.getElementById('swList')?.children.length);await fitxa(q);
  await text(q,'#fxDv',/Des del seu compte: Sí/);assert(/Des del seu compte: Sí/.test(await q.locator('#fxDv').innerText()));await toca(q,'[data-dvconf$=",0"]');
  await espera(`select (steps->0->>'n')||(steps->0->>'e') from public.swimmer_goals where kind='proces'`,'sitrue','percepció i confirmació, per separat');
  const id=await srv.sql(`select id from public.swimmer_goals where kind='proces'`);await toca(q,`[data-dvst="${id},assolit"]`);
  await p.reload();await p.waitForFunction(()=>!document.getElementById('calCard').hidden);await p.waitForTimeout(300);
  assert(!/Respiració bilateral/.test(await p.locator('#goalHome').innerText()),'l\'assolit ja no és a Avui');
  assert(/Objectiu: Respiració bilateral/.test(await p.locator('#pg-ass').textContent()),'surt als assoliments');ok('Confirmat per l\'entrenadora i assolit');
  assert.deepEqual(errs,[],'errors a la pàgina');
  console.log('Desenvolupament: tot correcte')}
 catch(e){console.error('HA FALLAT',e,errs);process.exitCode=1}finally{await b.close();srv.para()}})();
