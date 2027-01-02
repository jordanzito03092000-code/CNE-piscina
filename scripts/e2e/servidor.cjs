// Postgres temporal amb les migracions del repositori, un traductor mínim de PostgREST i les dues apps servides en local. Nedadors inventats.
const{execFileSync,execFile}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http');
// LENT=300: cada crida al servidor triga fins a 300 ms, com una màquina carregada. Serveix per trobar proves que depenen del temps.
const LENT=+process.env.LENT||0;
const ARREL=path.join(__dirname,'../..'),root=process.getuid()===0;
const lit=v=>v===null||v===undefined?'null':"'"+(typeof v==='object'?JSON.stringify(v):String(v)).replace(/'/g,"''")+"'",ide=c=>{if(!/^[a-z_][a-z0-9_]*$/.test(c))throw new Error('columna '+c);return '"'+c+'"'};
async function engega({fins='nuvol'}={}){
 const D=fs.mkdtempSync(path.join(os.tmpdir(),'cne-')),BIN='/usr/lib/postgresql/'+fs.readdirSync('/usr/lib/postgresql').sort().pop()+'/bin/',port=String(55100+(process.pid*7+(engega.n=(engega.n||0)+1))%4000);
 if(root)execFileSync('chown',['postgres',D]);const pg=(b,a)=>root?execFileSync('runuser',['-u','postgres','--',BIN+b,...a],{stdio:'ignore'}):execFileSync(BIN+b,a,{stdio:'ignore'});
 pg('initdb',['-D',D+'/db','-U','postgres','-A','trust']);pg('pg_ctl',['-D',D+'/db','-o',`-p ${port} -k ${D} -c listen_addresses='' -c fsync=off`,'-w','start']);
 const args=['-h',D,'-p',port,'-U','postgres','-v','ON_ERROR_STOP=1','-qAt'];
 const sql=q=>new Promise((ok,ko)=>{const p=execFile('psql',[...args,'-v','VERBOSITY=verbose'],{maxBuffer:5e7},(e,o,err)=>{if(!e)return ok(o.trim());const m=err.match(/ERROR:\s+(\w{5}):\s*(.*)/);ko(Object.assign(new Error(m?m[2]:err),{code:m?.[1]}))});p.stdin.end(q)});
 const fitxers=['scripts/sql/stub-supabase.sql','nedadors/supabase.sql','scripts/sql/exercicis-prod.sql','nedadors/assistencia.sql','nedadors/planificacio.sql','nedadors/perfil.sql','nedadors/acces.sql','nedadors/nuvol.sql','nedadors/desenvolupament.sql','nedadors/convocatories.sql','nedadors/competicions.sql','nedadors/concurrencia.sql'];
 const fi=fitxers.findIndex(f=>f.includes('/'+fins+'.'));for(const f of fitxers.slice(0,fi+1))execFileSync('psql',[...args,'-f',path.join(ARREL,f)],{stdio:['ignore','ignore','pipe']});
 if(['acces','nuvol','desenvolupament'].includes(fins))for(const f of['convocatories','competicions'])execFileSync('psql',[...args,'-f',path.join(ARREL,`nedadors/${f}.sql`)],{stdio:['ignore','ignore','pipe']});
 const usuari=async(id,code,email,rol,nom,sw)=>sql(`insert into public.invites(code,role,name,swimmer_id) values(${lit(code)},${lit(rol)},${lit(nom)},${lit(sw)});insert into auth.users(id,email,encrypted_password,raw_user_meta_data) values(${lit(id)},${lit(email)},extensions.crypt('contrasenya1',extensions.gen_salt('bf',4)),${lit({code})});`);
 const sessio=async uid=>{const t=await sql(`insert into auth.sessions(user_id) values(${lit(uid)}) returning id`);return{access_token:t,user:{id:uid}}};
 const on=f=>f.length?' where '+f.map(([o,c,v,w])=>o==='in'?`${ide(c)} in (${v.length?v.map(lit).join():'null'})`:o==='is'?`${ide(c)} is ${v===null?'null':v}`:o==='not'?`${ide(c)} is not null`:`${ide(c)} ${({eq:'=',neq:'<>',gte:'>=',lte:'<=',gt:'>',lt:'<'})[o]} ${lit(v)}`).join(' and '):'';
 const crides=[];
 const est={talla:false};async function atén(txt){const r=JSON.parse(txt);if(LENT)await new Promise(f=>setTimeout(f,LENT*Math.random()));if(est.talla)return{data:null,error:{message:'Failed to fetch'}};
  try{const u=r.ses?await sql(`select user_id from auth.sessions where id=${lit(r.ses)}`):'';crides.push(r.rpc||r.q?.t||Object.keys(r)[0]);
   if(r.login){const id=await sql(`select id from auth.users where email=${lit(r.login.email)} and encrypted_password=extensions.crypt(${lit(r.login.password)},encrypted_password)`);return id?{data:await sessio(id),error:null}:{data:null,error:{message:'Invalid login credentials'}}}
   if('viu'in r)return{data:!!u,error:null};if(r.qui)return u?{data:{id:u},error:null}:{data:null,error:{code:'session_not_found',message:'x',status:403}};if(r.surt){await sql(`delete from auth.sessions where id=${lit(r.ses)}`);return{error:null}}
   const cap=`begin;set local role ${u?'authenticated':'anon'};select set_config('request.jwt.claims',${lit(u?{sub:u}:{})},true) \\g /dev/null\n`;let q;
   if(r.rpc){const ex=await sql(`select count(*),bool_or(proretset) from pg_proc where proname=${lit(r.rpc)} and pronamespace='public'::regnamespace`);if(ex.startsWith('0'))return{data:null,error:{code:'PGRST202',message:'Could not find the function public.'+r.rpc}};
    const a=Object.entries(r.a).map(([k,v])=>`${ide(k)} => ${Array.isArray(v)&&k==='p_grups'?`array[${v.map(lit)}]::text[]`:lit(v)}`).join();q=ex.endsWith('t')?`select coalesce(jsonb_agg(to_jsonb(x)),'[]') from public.${ide(r.rpc)}(${a}) x`:`select to_jsonb(public.${ide(r.rpc)}(${a}))`}
   else{const{q:z}=r,t='public.'+ide(z.t),cols=z.cols==='*'?'*':z.cols.split(',').map(c=>ide(c.trim())).join();
    if(z.op==='select'){q=z.head?`select 'null'`:`select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select ${cols} from ${t}${on(z.f)}${z.ord.length?' order by '+z.ord.map(([c,a])=>ide(c)+(a?'':' desc')).join():''}${z.lim?' limit '+z.lim:''}) x`;if(z.head){const n=await sql(cap+`select count(*) from ${t}${on(z.f)};commit;`);return{data:null,count:+n.split('\n').pop(),error:null}}}
    else if(z.op==='delete')q=`with d as (delete from ${t}${on(z.f)} returning 1) select 'null'`;
    else if(z.op==='update')q=`with d as (update ${t} set ${Object.entries(z.v).map(([k,v])=>`${ide(k)}=${lit(v)}`).join()}${on(z.f)} returning ${z.ret?z.ret.split(',').map(c=>ide(c.trim())).join():'1 as u'}) select ${z.ret?`coalesce(jsonb_agg(to_jsonb(d)),'[]') from d`:"'null'"}`;
    else{const l=[].concat(z.v),ks=[...new Set(l.flatMap(Object.keys))];const tp=Object.fromEntries((await sql(`select column_name||'='||udt_name from information_schema.columns where table_schema='public' and table_name=${lit(z.t)}`)).split('\n').map(x=>x.split('=')));
     const val=(k,v)=>Array.isArray(v)&&tp[k]==='_text'?`array[${v.map(lit)}]::text[]`:v===undefined?'default':lit(v);
     const pk=z.oc||(await sql(`select string_agg(a.attname,',') from pg_index i join pg_attribute a on a.attrelid=i.indrelid and a.attnum=any(i.indkey) where i.indrelid=${lit(t)}::regclass and i.indisprimary`));
     const ins=`insert into ${t}(${ks.map(ide)}) values ${l.map(o=>'('+ks.map(k=>val(k,o[k])).join()+')').join()}${z.op==='upsert'?` on conflict(${pk}) do update set ${ks.map(k=>`${ide(k)}=excluded.${ide(k)}`)}`:''}`;
     // .insert(...).select(...): torna les files desades, com PostgREST amb return=representation.
     q=z.ret?`with d as (${ins} returning ${z.ret==='*'?'*':z.ret.split(',').map(c=>ide(c.trim())).join()}) select coalesce(jsonb_agg(to_jsonb(d)),'[]') from d`:ins+`;select 'null'`}}
   const o=(await sql(cap+q+';commit;')).split('\n').pop();let data=o?JSON.parse(o):null;if(r.q?.un)data=data?.[0]??null;return{data,error:null}}
  catch(e){return{data:null,error:{code:e.code,message:e.message}}}}
 const T={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',webmanifest:'application/json',ics:'text/calendar',json:'application/json'};
 const web=http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ARREL,p==='/nedadors/lib/supabase.js'?'scripts/e2e/client-fals.js':p);fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':(T[p.split('.').pop()]||'text/plain')+';charset=utf-8'});s.end(b)})});
 await new Promise(ok=>web.listen(0,'127.0.0.1',ok));
 return{set talla(v){est.talla=v},sql,usuari,atén,crides,lit,url:`http://127.0.0.1:${web.address().port}/`,para(){web.closeAllConnections?.();web.close();try{pg('pg_ctl',['-D',D+'/db','-m','immediate','stop'])}catch{}fs.rmSync(D,{recursive:true,force:true})}}}
let pw;try{pw=require('playwright')}catch{pw=require(path.join(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim(),'playwright'))}
async function mobil(b,srv,{ample=390,sw=false}={}){const c=await b.newContext({viewport:{width:ample,height:800},serviceWorkers:sw?'allow':'block',acceptDownloads:true,isMobile:true,hasTouch:true,deviceScaleFactor:+process.env.DPR||2});
 await c.exposeFunction('__sb',async t=>JSON.stringify(await srv.atén(t)));await c.route(u=>!u.href.startsWith(srv.url),r=>r.abort());return c}
module.exports={engega,mobil,chromium:pw.chromium};
