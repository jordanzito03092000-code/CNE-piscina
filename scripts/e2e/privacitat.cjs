// Privacitat de punta a punta: sense compte, sortida, canvi de compte, accés retirat, sessió caducada, grups. Nedadors inventats.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs');
const NOMS=['Ona Fictícia','Biel Inventat','Carla Exemple'],H='00000000-0000-0000-0000-0000000000';
(async()=>{const srv=await engega({fins:'concurrencia'}),b=await chromium.launch();let pas='';const ok=t=>console.log('  ✓ '+t);
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'c2','DOS','dos@example.com','entrenador','Entrenador Dos');await srv.usuari(H+'a1','ONA','ona@example.com','nedador',NOMS[0],'ona-f');await srv.usuari(H+'b1','BIEL','biel@example.com','nedador',NOMS[1],'biel-i');
  const sw=[['ona-f',NOMS[0],2013,'F'],['biel-i',NOMS[1],2011,'M'],['carla-e',NOMS[2],2009,'F']].map(([id,name,year,sex])=>({id,name,year,sex}));
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:'2026-12-28',pool:'25 m',comps:[{id:'c1',title:'Trofeu Fictici',date:'2026-12-10',city:'Andorra'}],swimmers:sw,marks:sw.map((s,i)=>({c:'c1',s:s.id,d:100,st:'Lliure',t:62+i*3})),ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}');
   insert into public.assist_groups(id,name,sched,members) values('g1','Grup U','[]','[{"k":"ona-f","n":"${NOMS[0]}"}]'),('g2','Grup Dos','[]','[{"k":"biel-i","n":"${NOMS[1]}"},{"k":"carla-e","n":"${NOMS[2]}"}]')`);
  const obre=async(o)=>{const c=await mobil(b,srv,o),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.addInitScript(l=>{if(!localStorage.getItem('cne-novetats-piscina'))localStorage.setItem('cne-novetats-piscina',JSON.stringify(l))},require('../../shared/novetats.js').LLISTA.map(x=>x.id));await p.goto(srv.url);await p.waitForTimeout(400);return p};
  const PANT=['inici','ritmes','competicions','resultats','entrenaments','entrenaments/base-1','assistencia','assistencia/grups','planificacio','planificacio/set'];
  const text=async p=>{let t='';for(const h of PANT){await p.evaluate(h=>{location.hash='#'+h},h);await p.waitForTimeout(90);t+=await p.evaluate(()=>document.documentElement.outerHTML)}return t};
  const magatzem=p=>p.evaluate(()=>JSON.stringify(localStorage)+JSON.stringify(sessionStorage));
  const net=(t,q)=>{for(const n of NOMS)assert(!t.includes(n),`${q}: hi surt «${n}»`);for(const k of ['ona-f','biel-i','carla-e'])assert(!t.includes(k),`${q}: hi surt la clau ${k}`)};
  // Espera que arribi una dada al mòbil: en un ordinador lent, un temps fix no n'hi ha prou.
  // En tornar la connexió, l'app es pot recarregar sola just quan ho fa la prova: val la que arribi.
  const recarrega=p=>p.reload().catch(e=>{if(!/ERR_ABORTED/.test(e.message))throw e;return p.waitForLoadState('load')});
  const arriba=(p,k)=>p.waitForFunction(k=>(localStorage.getItem('cne-privat-v1')||'').includes(k)&&NUVOL.estat==='ok',k,{timeout:30000}).then(()=>p.waitForTimeout(300));
  const entra=async(p,m)=>{await p.evaluate(()=>{location.hash='#inici'});await p.click('#settingsBtn');await p.fill('#nsEmail',m);await p.fill('#nsPass','contrasenya1');await Promise.all([p.waitForNavigation(),p.click('#nsForm button')]);await p.waitForFunction(()=>typeof NUVOL!=='undefined');await p.waitForTimeout(3600)};
  // 1
  let p=await obre();net(await text(p)+await magatzem(p),'sense compte');
  await p.evaluate(()=>{location.hash='#ritmes'});await p.fill('#time','10530');assert.match(await p.textContent('#out'),/AEL/);assert.equal(await p.locator('#swSel').count(),0);
  await p.click('#mode [data-v=serie]');assert.match(await p.textContent('#out'),/Sortida cada/);assert.deepEqual(p.errs,[]);ok('sense compte: cap nom, i la calculadora funciona');
  // 2
  await entra(p,'coord@example.com');await arriba(p,'carla-e');let t=await text(p);for(const n of NOMS)assert(t.includes(n),'la coordinadora no veu '+n);assert.deepEqual(p.errs,[]);
  await p.context().setOffline(true);t=await text(p);assert(t.includes(NOMS[0]),'sense connexió no veu les fitxes');await p.context().setOffline(false);ok('amb compte: ho veu tot, també sense connexió');
  // 2b dies sense comprovar el compte: el que és de consulta s'elimina, el de peu de piscina es bloqueja, i només s'elimina si ja és al servidor
  const CL=['cne-app-priv-v1','cne-assist-v1','cne-plan-v1','cne-live-v1','cne-nuvol-v1'],CO=['cne-privat-v1','cne-conv-v1','cne-piscina-vist'];
  const fa=async(dies,brut)=>{await p.evaluate(([d,b])=>{const m=JSON.parse(localStorage.getItem('cne-boveda'));m.ok=Date.now()-d*864e5;if(b)m.brut=1;else delete m.brut;BOVEDA.set=()=>true;BOVEDA.net=()=>{};BOVEDA.confirma=()=>{};localStorage.setItem('cne-boveda',JSON.stringify(m))},[dies,brut]);await p.reload();await p.waitForTimeout(900)},hi=l=>p.evaluate(l=>l.filter(k=>localStorage.getItem(k)!=null),l);
  await p.waitForFunction(()=>!BOVEDA.brut,null,{timeout:20000});
  srv.talla=true;
  await fa(1.5,false);assert((await hi(CO)).includes('cne-privat-v1'));assert((await text(p)).includes(NOMS[0]));
  await fa(2.5,false);assert.deepEqual(await hi(CO),[],'consulta: s\'havia d\'eliminar');assert((await text(p)).includes(NOMS[0]),'les fitxes encara calen');assert(/S’hi han esborrat els resultats/.test(await text(p)));
  await fa(3.5,true);assert((await hi(CL)).length,'hi havia canvis per enviar: no es poden eliminar');net(await text(p),'bloquejat');assert(/bloquejat/.test(await text(p)));
  await fa(3.5,false);assert.deepEqual(await hi([...CL,...CO]),[],'tot era al servidor: s\'havia d\'eliminar');net(await text(p)+await magatzem(p),'eliminat');
  srv.talla=false;await p.evaluate(()=>dispatchEvent(new Event('online')));await arriba(p,'carla-e');assert((await text(p)).includes(NOMS[2]));ok('dies sense connexió: consulta eliminada, peu de piscina bloquejat, i en tornar s\'obre sol');
  // 3 sortir ho esborra tot
  await p.evaluate(()=>{location.hash='#inici'});await p.waitForTimeout(2500);await p.click('#settingsBtn');
  // Una baixada que acaba just mentre s'esborra: no pot tornar a deixar dades al mòbil.
  await p.evaluate(n=>{window.abans=1;const treu=caches.delete.bind(caches);caches.delete=async k=>{for(const c of BOVEDA.CLAUS)BOVEDA.set(c,[{name:n}]);return treu(k)}},NOMS[0]);
  await p.click('#nsOut');await p.waitForFunction(()=>!window.abans&&typeof BOVEDA!=='undefined'&&document.readyState==='complete',null,{timeout:40000});await p.waitForTimeout(500);
  net(await text(p)+await magatzem(p),'després de sortir');assert.equal(await p.evaluate(()=>caches.has('cne-privat-pdf')),false);ok('en sortir no queda res, ni a la pantalla ni al mòbil');
  // 4 un altre compte al mateix mòbil
  await entra(p,'dos@example.com');net(await text(p),'entrenador sense grup');
  await srv.sql(`update public.coach_access set grups='{g1}' where user_id='${H}c2'`);if(!+await srv.sql(`select count(*) from public.coach_access where user_id='${H}c2'`))await srv.sql(`insert into public.coach_access(user_id,grups) values('${H}c2','{g1}')`);
  await srv.sql(`update public.club_data set updated_at=now()`);await recarrega(p);await p.waitForTimeout(4200);await arriba(p,'ona-f');t=await text(p)+await magatzem(p);assert(t.includes(NOMS[0]));assert(!t.includes(NOMS[1])&&!t.includes(NOMS[2]),'veu nedadors d’un altre grup');ok('entrenador de grup: només els seus');
  // 4b se li treu un grup dels dos: del mòbil marxen les dades d'aquell grup, també sense connexió, i les de l'altre es queden
  await srv.sql(`insert into public.train_plans(id,plan) values('g1','{}'),('g2','{"nota":"PLA-G2"}') on conflict(id) do nothing;insert into public.assist_sessions(id,group_id,day,time,minutes,done) values('s2','g2',current_date,'18:00',90,true);insert into public.assist_marks(session_id,swimmer_key,name,status,extra) values('s2','biel-i','${NOMS[1]}','a',false);update public.coach_access set grups='{g1,g2}' where user_id='${H}c2'`);
  await recarrega(p);await arriba(p,'carla-e');await p.waitForFunction(()=>(localStorage.getItem('cne-plan-v1')||'').includes('PLA-G2')&&(localStorage.getItem('cne-assist-v1')||'').includes('biel-i'),null,{timeout:20000});assert((await text(p)).includes(NOMS[1]),'amb dos grups els veu tots dos');
  await srv.sql(`update public.coach_access set grups='{g1}' where user_id='${H}c2'`);await recarrega(p);await p.waitForFunction(()=>!/biel-i|carla-e/.test(JSON.stringify(localStorage))&&NUVOL.estat==='ok',null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(600);
  await p.context().setOffline(true);t=await text(p)+await magatzem(p);for(const x of [NOMS[1],NOMS[2],'biel-i','carla-e','PLA-G2'])assert(!t.includes(x),'grup retirat: encara hi ha '+x+' a '+await p.evaluate(x=>Object.keys(localStorage).filter(k=>localStorage[k].includes(x)).join(),x));
  assert(t.includes(NOMS[0]),'ha tret el grup que encara porta');await p.context().setOffline(false);assert.equal(await srv.sql(`select count(*) from public.assist_marks where swimmer_key='biel-i'`),'1','al servidor no s\'esborra res');assert.deepEqual(p.errs,[]);ok('grup retirat: les seves dades marxen del mòbil, i les de l\'altre grup es queden');
  // 5 sessió tancada des del servidor: tancat però no perdut
  await srv.sql(`delete from auth.sessions`);await recarrega(p);await p.waitForTimeout(3500);net(await text(p),'sessió caducada');assert((await magatzem(p)).includes('ona-f'));ok('sessió caducada: dades tancades, no perdudes');
  // 6 un altre compte amb dades de l'anterior pendents
  await entra(p,'coord@example.com');const pr=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('cne-apart|')));assert(pr.length>0&&pr.every(k=>k.includes('c2')));ok('canvi de compte: les de l’altre queden apartades');
  // 7 accés retirat
  await srv.sql(`update public.profiles set role='nedador' where id='${H}f1'`);await recarrega(p);await p.waitForTimeout(4000);const m=JSON.parse((await magatzem(p)).split('}{')[0]+(((await magatzem(p)).includes('}{'))?'}':''));
  net(await text(p),'accés retirat');assert(!Object.keys(m).some(k=>['cne-app-priv-v1','cne-privat-v1','cne-assist-v1','cne-plan-v1','cne-live-v1','cne-nuvol-v1'].includes(k)),'queden dades: '+Object.keys(m));ok('accés retirat: esborrat del mòbil');
  await srv.sql(`update public.profiles set role='entrenador' where id='${H}f1'`);await p.context().close();
  // 8 mòbil que venia de la versió 52, amb i sense sessió
  for(const conn of [true,false]){const c=await mobil(b,srv),q=await c.newPage();q.on('dialog',d=>d.accept());const ses=await srv.atén(JSON.stringify({login:{email:'coord@example.com',password:'contrasenya1'}}));
   await q.goto(srv.url+'manifest.webmanifest');await q.evaluate(([conn,ses])=>{localStorage.setItem('cne-app-v2',JSON.stringify({pool:'50 m',swimmers:[{id:'x1',name:'Ona Fictícia',year:2013,refs:{'25 m':{Lliure:{t:66,d:100}}}}],manual:[{id:'m1',s:'man-carla-exemple',name:'Carla Exemple',d:50,st:'Lliure',pool:'50 m',t:30,date:'2026-11-01'}],own:[{id:'own-1',name:'Meu',type:'AEL',style:'Lliure',text:'400 AEL'}],swimmer:'x1',time:'1:06,00',plan:{},migrated:true}));if(conn){localStorage.setItem('cne-entrenadors-auth',JSON.stringify(ses));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}')}},[conn,ses.data]);
   await q.goto(srv.url);await q.waitForTimeout(conn?4500:600);const e=await q.evaluate(()=>({n:S.swimmers.length,man:S.manual?.length||0,own:S.own.map(x=>x.id),pub:localStorage.getItem('cne-app-v2'),pri:localStorage.getItem('cne-app-priv-v1'),pool:S.pool,time:S.time}));
   assert(!e.pub.includes('Fictícia')&&!e.pub.includes('Exemple')&&!e.pub.includes('1:06'),'la part pública encara porta noms');assert(e.pri.includes('Ona Fictícia')&&e.pri.includes('Carla Exemple'));assert.deepEqual(e.own,['own-1']);assert.equal(e.pool,'50 m');assert.equal(conn?e.n>0&&e.man===1:e.n===0&&e.man===0,true);
   if(!conn){net(await text(q),'versió antiga sense compte');await entra(q,'coord@example.com');assert(await q.evaluate(()=>S.manual.length===1&&S.swimmers.some(s=>s.name==='Ona Fictícia')&&S.own.length===1),'en entrar no recupera les dades')}await c.close()}
  ok('mòbils de la versió anterior: no es perd res i els noms deixen de ser a la part pública');
  // 9 CNE Nedadors: canvi de compte
  const c=await mobil(b,srv),n=await c.newPage();const er=[];n.on('pageerror',e=>er.push(e.message));n.on('dialog',d=>d.accept());await n.goto(srv.url+'nedadors/');
  const login=async m=>{await n.fill('#lEmail',m);await n.fill('#lPass','contrasenya1');await n.click('#loginForm button');await n.waitForSelector('#appView:not([hidden])');await n.waitForTimeout(700)},surt=async x=>{await n.waitForFunction(x=>(document.documentElement.outerHTML+JSON.stringify(localStorage)).includes(x),x,{timeout:15000});return html()},html=()=>n.evaluate(()=>document.documentElement.outerHTML+JSON.stringify(localStorage));
  await login('ona@example.com');t=await surt('Ona');assert(t.includes('Ona')&&!t.includes('Biel')&&!t.includes('biel-i')&&!t.includes('carla-e'));
  for(let i=0;i<4&&await n.locator('dialog[open]').count();i++)await n.keyboard.press('Escape');
  await Promise.all([n.waitForNavigation(),n.evaluate(()=>document.getElementById('logout').click())]);t=await html();assert(!t.includes('Ona')&&!t.includes('ona-f'),'en sortir queda la nedadora');
  await login('coord@example.com');t=await surt('Biel');for(let i=0;i<4&&await n.locator('dialog[open]').count();i++)await n.keyboard.press('Escape');await Promise.all([n.waitForNavigation(),n.evaluate(()=>document.getElementById('logout').click())]);
  await login('biel@example.com');t=await surt('Biel');assert(t.includes('Biel')&&!t.includes('Ona')&&!t.includes('ona-f')&&!t.includes('Carla'),'veu dades del compte anterior');
  await c.setOffline(true);await n.evaluate(()=>localStorage.setItem('cne-ned-fitxa',JSON.stringify({at:Date.now(),me:{id:'altre',role:'nedador',name:'Ona Fictícia'}})));assert.equal(await n.evaluate(()=>{const k=[...Array(localStorage.length)].map((_,i)=>localStorage.key(i));return k.includes('cne-ned-fitxa')}),true);
  assert.deepEqual(er,[]);ok('CNE Nedadors: canvi de compte net');
  console.log('privacitat: proves correctes');
 }catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
