// Els mateixos permisos, però contra l'API de veritat (PostgREST, el servidor que fa servir Supabase) i amb testimonis signats, no amb el traductor de les proves.
// No forma part de la suite perquè cal el programa: PGRST=/camí/postgrest node scripts/prova-api.cjs. Comptes i nedadors inventats, Postgres temporal.
const assert=require('assert'),{execFileSync,spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),C=require('crypto');
const PG=process.env.PGRST;if(!PG){console.error('Falta PGRST=/camí/postgrest');process.exit(2)}
const ARREL=path.join(__dirname,'..'),D=fs.mkdtempSync(path.join(os.tmpdir(),'api-')),BIN='/usr/lib/postgresql/'+fs.readdirSync('/usr/lib/postgresql').sort((a,b)=>a-b).pop()+'/bin/',root=process.getuid()===0,CLAU=C.randomBytes(32).toString('hex'),P=54990,A=54989;
const pg=(b,a)=>root?execFileSync('runuser',['-u','postgres','--',BIN+b,...a],{stdio:'ignore'}):execFileSync(BIN+b,a,{stdio:'ignore'}),arg=['-h',D,'-p',P,'-U','postgres','-v','ON_ERROR_STOP=1','-qAt'];
const sql=q=>execFileSync('psql',arg,{input:q,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim(),fitxer=f=>execFileSync('psql',[...arg,'-f',path.join(ARREL,f)],{stdio:['ignore','ignore','pipe']});
const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),jwt=(sub,role='authenticated',fi=3600,clau=CLAU)=>{const t=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub,role,exp:Math.floor(Date.now()/1e3)+fi});return t+'.'+C.createHmac('sha256',clau).update(t).digest('base64url')};
const U=n=>'00000000-0000-0000-0000-0000000000'+n;let srv;
const crida=async(tok,cami,o={})=>{const r=await fetch(`http://127.0.0.1:${A}/${cami}`,{method:o.m||'POST',headers:{'content-type':'application/json',Prefer:'return=representation',...(tok?{authorization:'Bearer '+tok}:{})},body:o.b===undefined?undefined:JSON.stringify(o.b)});const t=await r.text();let j=null;try{j=JSON.parse(t)}catch{}return{s:r.status,j}};
const rpc=(tok,f,b)=>crida(tok,'rpc/'+f,{b}),ok=t=>console.log('  ✓ '+t);
(async()=>{try{
 if(root)execFileSync('chown',['postgres',D]);pg('initdb',['-D',D+'/db','-U','postgres','-A','trust']);pg('pg_ctl',['-D',D+'/db','-o',`-p ${P} -k ${D} -c listen_addresses='' -c fsync=off`,'-w','start']);
 for(const f of['scripts/sql/stub-supabase.sql','nedadors/supabase.sql','scripts/sql/exercicis-prod.sql','nedadors/assistencia.sql','nedadors/planificacio.sql','nedadors/perfil.sql','nedadors/acces.sql','nedadors/nuvol.sql','nedadors/desenvolupament.sql','nedadors/convocatories.sql','nedadors/competicions.sql','nedadors/concurrencia.sql'])fitxer(f);
 // Com a Supabase: l'API hi entra amb authenticator, que no té cap permís propi i es converteix en el rol del testimoni.
 sql(`create role authenticator login noinherit;grant anon,authenticated,service_role to authenticator;
  insert into public.invites(code,role,name,swimmer_id) values('F','entrenador','Cap',null),('C','entrenador','Grup U',null),('D','entrenador','Sense grup',null),('A','nedador','Ona Fictícia','ona-f'),('B','nedador','Biel Inventat','biel-i');
  ${[['f1','F'],['c1','C'],['c2','D'],['a1','A'],['b1','B']].map(([n,c])=>`insert into auth.users(id,email,raw_user_meta_data) values('${U(n)}','${n}@example.com','{"code":"${c}"}');`).join('')}
  insert into public.assist_groups(id,name,sched,members) values('g1','U','[]','[{"k":"ona-f","n":"Ona"}]');insert into public.coach_access(user_id,tot) values('${U('f1')}',true) on conflict(user_id) do update set tot=true;insert into public.coach_access(user_id,grups) values('${U('c1')}','{g1}') on conflict(user_id) do update set grups='{g1}';`);
 srv=spawn(PG,[],{env:{...process.env,PGRST_DB_URI:`postgres://authenticator@/postgres?host=${D}&port=${P}`,PGRST_DB_SCHEMAS:'public',PGRST_DB_ANON_ROLE:'anon',PGRST_JWT_SECRET:CLAU,PGRST_SERVER_PORT:String(A),PGRST_SERVER_HOST:'127.0.0.1'},stdio:'ignore'});
 for(let i=0;i<60;i++){try{if((await fetch(`http://127.0.0.1:${A}/`)).status<500)break}catch{}await new Promise(r=>setTimeout(r,200))}
 const cap=jwt(U('f1')),grup=jwt(U('c1')),sense=jwt(U('c2')),ona=jwt(U('a1')),biel=jwt(U('b1')),mort=jwt(U('99'));
 // Crear, confirmar i respondre
 const nou={p_ref:C.randomUUID(),p_key:'ona-f',p_kind:'proces',p_title:'Viratges',p_ev:null,p_target:null,p_passos:['U','Dos'],p_revisio:null};
 let r=await rpc(grup,'goal_crea',nou);assert.equal(r.s,200,JSON.stringify(r));const g=r.j.goal,pas=g.steps[0].id;assert.equal((await rpc(grup,'goal_crea',nou)).j.goal.id,g.id);
 for(const[t,q]of[[sense,'sense grup'],[ona,'nedadora'],[biel,'un altre'],[mort,'compte que no existeix']])assert.equal((await rpc(t,'goal_crea',{...nou,p_ref:C.randomUUID()})).s,403,q);
 const perc=(t,v,rev)=>rpc(t,'goal_percep',{p_id:g.id,p_pas:pas,p_val:v,p_rev:rev}),conf=(t,v,rev)=>rpc(t,'goal_confirma',{p_id:g.id,p_pas:pas,p_val:v,p_rev:rev});
 const l=await Promise.all([perc(ona,'si',0),conf(grup,true,0),perc(ona,'mig',0),conf(cap,true,0)]);assert(l.every(x=>x.s===200),JSON.stringify(l));assert.equal(l.filter(x=>x.j.result==='conflicte').length,1,'de dues respostes alhora, una és conflicte');
 assert.equal((await conf(cap,false,0)).j.result,'conflicte');assert.equal((await conf(cap,false,1)).j.result,'ok');
 for(const t of[sense,biel,mort])for(const f of[perc,conf]){const x=await f(t,f===perc?'no':true,1);assert.equal(x.s,403)}ok('funcions: qui pot i qui no, i conflictes, per l\'API');
 // Taules directes, com farien les apps antigues
 for(const t of[cap,grup,ona])for(const x of[['swimmer_goals?id=eq.'+g.id,{m:'PATCH',b:{title:'x'}}],['swimmer_goals',{b:{swimmer_key:'ona-f',kind:'proces',title:'x'}}],['swimmer_goals?id=eq.'+g.id,{m:'DELETE'}],['event_prefs',{b:{swimmer_key:'ona-f',ev:'e',prefs:{}}}],['swimmer_goal_log',{b:{goal_id:1,swimmer_key:'x',canal:'entrenador',que:'estat'}}],['comp_calendari',{m:'GET'}],['comp_calendari_log',{m:'GET'}]])assert.equal((await crida(t,...x)).s,403,x[0]+(x[1].m||''));
 r=await rpc(ona,'goal_percep',{p_id:g.id,p_step:0,p_val:'no'});assert(r.s>=400&&/Actualitza l'app/.test(r.j.message)&&r.j.hint==='ACTUALITZA',JSON.stringify(r));ok('les apps antigues no hi poden escriure, i reben què han de fer');
 // Lectura
 const n=async(t,q)=>{const x=await crida(t,q,{m:'GET'});return x.s===200?x.j.length:x.s};
 assert.deepEqual(await Promise.all([grup,cap,sense,ona,mort].map(t=>n(t,'swimmer_goals'))),[1,1,0,0,0]);assert((await n(grup,'swimmer_goal_log'))>3);assert.deepEqual(await Promise.all([sense,ona,biel].map(t=>n(t,'swimmer_goal_log'))),[0,0,0]);ok('cadascú llegeix només el que li toca, i l\'històric, només qui porta el nedador');
 // Calendari i preferències
 const at=new Date(Date.now()-36e5).toISOString(),fins=new Date(Date.now()+864e6).toISOString().slice(0,10),files=[{ev:'e',fins,proves:['100|Lliure']}];
 assert.equal((await rpc(grup,'calendari_posa',{p_at:at,p_rows:files})).s,403);assert.equal((await rpc(cap,'calendari_posa',{p_at:at,p_rows:files})).j,1);
 const canvia=await rpc(grup,'goal_crea',{...nou,p_title:'Un altre'});assert(canvia.s>=400&&canvia.j.message==='REF_USADA');assert.equal((await rpc(grup,'goal_crea',nou)).j.repetida,true);
 const pr=(t,v,rev)=>rpc(t,'pref_posa',{p_ev:'e',p_prova:'100|Lliure',p_val:v,p_rev:rev,p_cal:1});assert.equal((await pr(ona,'v',0)).j.result,'ok');assert.equal((await pr(ona,'n',0)).j.result,'conflicte');assert.equal((await rpc(ona,'calendari_veu',{})).j.e.versio,1);sql(`update public.comp_calendari set proves='{100|Lliure,50|Lliure}' where ev='e'`);assert.equal((await pr(ona,'n',1)).j.result,'programa');assert.equal((await rpc(ona,'pref_mante',{p_ev:'e',p_prova:'100|Lliure',p_val:'v',p_rev:1,p_cal:2})).j.revs['100|Lliure'].v,2);assert.equal((await pr(grup,'v',0)).s,403);
 assert.equal((await rpc(cap,'calendari_estat',{p_ev:'e',p_estat:'ajornada',p_versio:2})).j.result,'ok');assert.equal((await pr(ona,'n',2)).j.message,'AJORNADA');assert.equal((await rpc(ona,'prefs_meves',{})).j.e.prefs['100|Lliure'],'v');ok('calendari només de la coordinació, i preferències');
 // Sense compte, caducat, mal signat o amb un rol que no toca
 const FN=['goal_crea','goal_confirma','goal_estat','goal_percep','pref_posa','pref_mante','calendari_veu','prefs_meves','calendari_posa','calendari_estat','access_mine'],cos={goal_crea:nou,goal_confirma:{p_id:1,p_pas:'x',p_val:true,p_rev:0},goal_estat:{p_id:1,p_a:'assolit',p_rev:0},goal_percep:{p_id:1,p_pas:'x',p_val:'si',p_rev:0},pref_posa:{p_ev:'e',p_prova:'x',p_val:'v',p_rev:0,p_cal:1},pref_mante:{p_ev:'e',p_prova:'x',p_val:'v',p_rev:0,p_cal:1},calendari_veu:{},prefs_meves:{},calendari_posa:{p_at:at,p_rows:[]},calendari_estat:{p_ev:'e',p_estat:'oberta',p_versio:1},access_mine:{}};
 for(const[t,q]of[[null,'sense testimoni'],[jwt(U('f1'),'authenticated',-60),'caducat'],[jwt(U('f1'),'authenticated',3600,'x'.repeat(64)),'mal signat'],[jwt(U('f1'),'anon'),'rol anon'],[jwt(U('f1'),'postgres'),'rol postgres']])for(const f of FN){const x=await rpc(t,f,cos[f]);assert([401,403,404].includes(x.s),`${q}: ${f} torna ${x.s} ${JSON.stringify(x.j)}`)}
 for(const f of['goal_guarda','goal_log','cal_guarda','cal_log','pref_log','compte_ferm','pref_resposta','profile_cleanup'])assert((await rpc(cap,f,{})).s>=400);ok('sense compte, caducat, mal signat o amb un altre rol: res');
 // Es retira l'accés i el testimoni encara és vàlid
 sql(`update public.coach_access set grups='{}' where user_id='${U('c1')}'`);assert.equal((await conf(grup,true,2)).s,403);assert.equal(await n(grup,'swimmer_goals'),0);sql(`update public.profiles set role='nedador' where id='${U('f1')}'`);assert.equal((await conf(cap,true,2)).s,403);assert.equal(await n(cap,'swimmer_goal_log'),0);ok('accés retirat: talla a l\'instant, amb el testimoni encara vigent');
 console.log('API: tot correcte')
}catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{srv?.kill();try{pg('pg_ctl',['-D',D+'/db','-m','immediate','stop'])}catch{}fs.rmSync(D,{recursive:true,force:true})}})();
