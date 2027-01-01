// Permisos reals entre comptes: entra cada compte amb contrasenya i prova de llegir, escriure, canviar i esborrar a totes les taules, i de cridar totes les funcions. Les taules i les funcions surten de la base de dades: una de nova hi entra sola.
// Local, amb les migracions del repositori i la proposta de preparació física. No toca Supabase. Nedadors inventats. REGISTRE=fitxer hi desa el quadre.
const assert=require('assert'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path'),{engega}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',ok=t=>console.log('  ✓ '+t);
// El que un nedador pot veure d'un altre: res. Aquestes taules no tenen dades de ningú i són iguals per a tothom.
const COMUNES=new Set(['exercises']);
const PEND=['nedadors/preparacio.sql','nedadors/preparacio-cataleg.sql'];
(async()=>{const srv=await engega(),reg=[];
 try{for(const f of PEND)await srv.sql(fs.readFileSync(path.join(__dirname,'../..',f),'utf8'));
  const P={cap:[H+'f1','CAP','cap@example.com','entrenador','Coordinadora'],grup:[H+'c2','GRUP','grup@example.com','entrenador','Entrenador Dos'],ona:[H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f'],biel:[H+'b1','BIEL','biel@example.com','nedador','Biel Inventat','biel-i']};
  await srv.usuari(...P.cap,null);await srv.sql(`insert into public.coach_access(user_id,tot) values('${P.cap[0]}',true) on conflict(user_id) do update set tot=true`);await srv.usuari(...P.grup,null);await srv.usuari(...P.ona);await srv.usuari(...P.biel);
  await srv.sql(`insert into public.assist_groups(id,name,sched,members) values('g1','Un','[]','[{"k":"ona-f","n":"Ona Fictícia"}]'),('g2','Dos','[]','[{"k":"biel-i","n":"Biel Inventat"}]');insert into public.coach_access(user_id,tot,grups) values('${P.grup[0]}',false,'{g2}') on conflict(user_id) do update set tot=false,grups='{g2}'`);
  // Una fila a cada taula, amb el rastre d'en Biel on hi càpiga i la paraula SECRET a cada text: l'Ona no n'ha de veure cap.
  const taules=(await srv.sql(`select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='r' order by 1`)).split('\n');
  const senseRls=await srv.sql(`select string_agg(relname,',') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='r' and not relrowsecurity`);assert.equal(senseRls,'','taules sense RLS');
  const anon=await srv.sql(`select string_agg(distinct table_name||':'||privilege_type,',') from information_schema.role_table_grants where table_schema='public' and grantee='anon' and privilege_type in('SELECT','INSERT','UPDATE','DELETE')`);
  for(const t of taules){if(+await srv.sql(`select count(*) from public.${t}`))continue;
   const cols=(await srv.sql(`select json_agg(json_build_object('c',column_name,'t',udt_name,'n',is_nullable='NO','d',column_default is not null or is_identity='YES' or is_generated='ALWAYS')) from information_schema.columns where table_schema='public' and table_name='${t}'`)),L=JSON.parse(cols).filter(c=>!c.d||/user|swimmer|_by$|author/.test(c.c)),val=c=>/^(user_id|swimmer|author|created_by|by_user)$/.test(c.c)&&c.t==='uuid'||c.t==='uuid'?`'${P.biel[0]}'`:/swimmer_key|swimmer_id/.test(c.c)?`'biel-i'`:c.t==='jsonb'?`'{"x":"SECRET"}'`:c.t==='text'?`'SECRET'`:/^int|^float|numeric/.test(c.t)?'1':c.t==='bool'?'true':/timestamp/.test(c.t)?'now()':c.t==='date'?'current_date':c.t==='_text'?`'{SECRET}'`:'null';
   await srv.sql(`set session_replication_role=replica;do $$ declare r record;begin for r in select conname from pg_constraint where conrelid='public.${t}'::regclass and contype='c' loop execute format('alter table public.${t} drop constraint %I',r.conname);end loop;end $$;insert into public.${t}(${L.map(c=>c.c)}) values(${L.map(val)})`)}
  const ses={};for(const k in P){const r=await srv.atén(JSON.stringify({login:{email:P[k][2],password:'contrasenya1'}}));assert(r.data,k);ses[k]=r.data.access_token}
  const mal=await srv.atén(JSON.stringify({login:{email:P.ona[2],password:'una-altra'}}));assert(mal.error,'entra amb la contrasenya dolenta');
  const foto=async t=>srv.sql(`select md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.${t} x`),q=(k,z)=>srv.atén(JSON.stringify({q:{cols:'*',f:[],ord:[],...z},ses:k?ses[k]:null}));
  const primera=async t=>(await srv.sql(`select a.attname from pg_index i join pg_attribute a on a.attrelid=i.indrelid and a.attnum=any(i.indkey) where i.indrelid='public.${t}'::regclass and i.indisprimary limit 1`));
  // 1. Llegir
  const meves=/ona-f|0000a1/,alienes=/biel-i|0000b1|Biel|SECRET/;
  for(const t of taules){const n={};for(const k of[null,'ona','biel','grup','cap']){const r=await q(k,{t,op:'select'});n[k||'sense']=r.error?'no':r.data.length;
     if(k===null)assert(r.error||!r.data.length||COMUNES.has(t),`sense compte es llegeix ${t}`);
     if(k==='ona'&&!r.error&&!COMUNES.has(t))for(const f of r.data)assert(!alienes.test(JSON.stringify(f)),`Ona veu una fila d'un altre a ${t}: ${JSON.stringify(f).slice(0,160)}`)}
   // 2. Escriure, canviar i esborrar: després de cada intent, la taula és igual.
   const pk=await primera(t)||'id',fila=JSON.parse(await srv.sql(`select to_jsonb(x) from public.${t} x limit 1`)||'null')||{},esc={};
   for(const k of[null,'ona']){const a=await foto(t),col=Object.keys(fila).find(c=>typeof fila[c]==='string'&&c!==pk&&!/_at$|user|date|_on$|id$/.test(c)),l=[];
     const nova={...fila};if(typeof nova[pk]==='string')nova[pk]=/^[0-9a-f-]{36}$/.test(nova[pk])?H+'99':'intrus';else if(typeof nova[pk]==='number')nova[pk]=999;
     for(const[nom,z]of[['afegir',{op:'insert',v:nova}],...(col?[['canviar',{op:'update',v:{[col]:'INTRÚS'},f:[['eq',pk,fila[pk]]]}]]:[]),['esborrar',{op:'delete',f:[['eq',pk,fila[pk]]]}]]){await q(k,{t,...z});if(await foto(t)!==a){l.push(nom);break}}
     esc[k||'sense']=l;assert(!l.length,`${k||'sense compte'} pot ${l} a ${t}`)}
   reg.push({taula:t,llegeix:n,nedadora_escriu_el_dels_altres:'no'})}
  assert(!anon||[...anon.split(',')].every(x=>COMUNES.has(x.split(':')[0])),'anon té permisos: '+anon);ok(`${taules.length} taules amb RLS: sense compte no es llegeix res, i una nedadora no veu ni toca res d'un altre`);
  // 3. Funcions: una nedadora les crida totes amb les claus d'un altre, i cap no torna res seu ni canvia cap taula.
  const fun=JSON.parse(await srv.sql(`select json_agg(json_build_object('n',proname,'a',coalesce(proargnames[1:pronargs],'{}'),'t',(select coalesce(json_agg(format_type(u,null)),'[]') from unnest(proargtypes) u),'def',prosecdef,'x',has_function_privilege('authenticated',p.oid,'execute'),'an',has_function_privilege('anon',p.oid,'execute'))) from pg_proc p where pronamespace='public'::regnamespace and prorettype<>'trigger'::regtype`));
  const arg=(n,t)=>/uuid/.test(t)?P.biel[0]:/\[\]/.test(t)?['g2']:/json/.test(t)?{x:1}:/int|numeric/.test(t)?0:/bool/.test(t)?true:/date|time/.test(t)?'2026-01-01':/kind/.test(n)?'ned':/key|id$/.test(n)?'biel-i':/group/.test(n)?'g2':'biel-i';
  const tot=async()=>(await Promise.all(taules.map(foto))).join(),contr=()=>srv.sql(`select md5(string_agg(encrypted_password,'' order by id)) from auth.users`),a0=await tot(),c0=await contr();let cr=0;
  for(const f of fun)for(const k of[null,'ona']){if(!(k?f.x:f.an))continue;cr++;const r=await srv.atén(JSON.stringify({rpc:f.n,a:Object.fromEntries((f.a||[]).map((n,i)=>[n,arg(n,f.t[i])])),ses:k?ses[k]:null}));
   assert(r.error||!/Biel|SECRET|0000b1/.test(JSON.stringify(r.data)),`${k||'sense compte'}: ${f.n} torna dades d'un altre: ${JSON.stringify(r.data)?.slice(0,200)}`);assert.equal(await tot(),a0,`${k||'sense compte'}: ${f.n} canvia dades`);assert.equal(await contr(),c0,`${f.n} canvia una contrasenya`)}
  ok(`${cr} crides a funcions amb les claus d'un altre: cap torna dades d'en Biel, cap canvia res ni cap contrasenya`);
  // 4. Un entrenador d'un grup no arriba als nedadors d'un altre, i una nedadora no es pot donar el paper d'entrenadora.
  for(const t of taules){const r=await q('grup',{t,op:'select'});if(!r.error)for(const x of r.data)if(/ona-f/.test(JSON.stringify(x))&&!/profiles|invites|club_data/.test(t))assert.fail(`l'entrenador d'un altre grup veu l'Ona a ${t}`)}
  await q('ona',{t:'profiles',op:'update',v:{role:'entrenador'},f:[['eq','id',P.ona[0]]]});assert.equal(await srv.sql(`select role from public.profiles where id='${P.ona[0]}'`),'nedador');await q('ona',{t:'coach_access',op:'insert',v:{user_id:P.ona[0],tot:true}});assert.equal(await srv.sql(`select count(*) from public.coach_access where user_id='${P.ona[0]}'`),'0');
  ok('un entrenador només arriba al seu grup, i una nedadora no es pot fer entrenadora');
  if(process.env.REGISTRE)fs.writeFileSync(process.env.REGISTRE,JSON.stringify({taules:reg,funcions:fun.map(f=>({funcio:f.n,nedadora:f.x?'la pot cridar':'no',sense_compte:f.an?'la pot cridar':'no'})),crides:cr},null,1));
  console.log('permisos: proves correctes')
 }catch(e){console.error('HA FALLAT',e.message);process.exitCode=1}finally{srv.para()}})();
