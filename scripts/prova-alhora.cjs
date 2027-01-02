// El que una sola connexió no pot provar: dues operacions de veritat alhora, amb dues connexions, i quina espera quina. Postgres temporal, nedadors inventats.
// Cada cas: A fa una cosa i NO la tanca; B arriba, s'espera; A tanca; es mira què fa B.
const assert=require('assert'),{execFileSync,spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const ARREL=path.join(__dirname,'..'),D=fs.mkdtempSync(path.join(os.tmpdir(),'alhora-')),BIN=process.env.PGBIN||'/usr/lib/postgresql/'+fs.readdirSync('/usr/lib/postgresql').sort((a,b)=>a-b).pop()+'/bin/',root=process.getuid()===0,P=+process.env.PORT||54983;
const pg=(b,a)=>root?execFileSync('runuser',['-u','postgres','--',BIN+b,...a],{stdio:'ignore'}):execFileSync(BIN+b,a,{stdio:'ignore'}),arg=['-h',D,'-p',P,'-U','postgres','-qAt'];
const sql=q=>execFileSync('psql',[...arg,'-v','ON_ERROR_STOP=1'],{input:q,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim(),ok=t=>console.log('  ✓ '+t),U=n=>'00000000-0000-0000-0000-0000000000'+n;
// Una connexió que es queda oberta. fes() espera la resposta; envia() la deixa anar i torna una promesa.
function con(u){const c=spawn('psql',arg,{stdio:['pipe','pipe','pipe']});let b='',e='',n=0;const esp=[];c.stderr.on('data',x=>e+=x);c.stdout.on('data',x=>{b+=x;let i;while(esp.length&&(i=b.indexOf(esp[0].m+'\n'))>=0){const r=b.slice(0,i).trim();b=b.slice(i+esp[0].m.length+1);const h=esp.shift();setTimeout(()=>{const er=e;e='';er?h.r({error:er}):h.r({ok:r})},8)}});
 const envia=q=>new Promise(r=>{const m='FI'+(++n);esp.push({m,r});c.stdin.write(q+';\n'+`\\echo ${m}\n`)}),x={envia,fes:async q=>{const r=await envia(q);if(r.error)throw Error(r.error+q);return r.ok},tanca:()=>c.stdin.end()};
 if(u)x.envia(`set role authenticated;select set_config('request.jwt.claims','{"sub":"${U(u)}"}',false)`);return x}
const dorm=ms=>new Promise(r=>setTimeout(r,ms));
// B ha d'estar esperant un pany de veritat, no només trigant.
async function espera(){for(let i=0;i<100;i++){if(sql(`select count(*) from pg_stat_activity where wait_event_type='Lock'`)!=='0')return;await dorm(20)}throw Error('B no s\'ha esperat')}
const alhora=async(a,qa,b,qb)=>{await a.fes('begin');const ra=await a.fes(qa),pb=b.envia(qb);await espera();await a.fes('commit');const rb=await pb;return[ra,rb]};
const J=r=>{if(r.error)return r.error;return JSON.parse((r.ok??r).split('\n').pop())};
(async()=>{const cs=[];try{
 if(root)execFileSync('chown',['postgres',D]);pg('initdb',['-D',D+'/db','-U','postgres','-A','trust']);pg('pg_ctl',['-D',D+'/db','-o',`-p ${P} -k ${D} -c listen_addresses='' -c fsync=off`,'-w','start']);
 for(const f of['scripts/sql/stub-supabase.sql','nedadors/supabase.sql','scripts/sql/exercicis-prod.sql','nedadors/assistencia.sql','nedadors/planificacio.sql','nedadors/perfil.sql','nedadors/acces.sql','nedadors/nuvol.sql','nedadors/desenvolupament.sql','nedadors/convocatories.sql','nedadors/competicions.sql','nedadors/concurrencia.sql'])execFileSync('psql',[...arg,'-v','ON_ERROR_STOP=1','-f',path.join(ARREL,f)],{stdio:['ignore','ignore','pipe']});
 const cmp=[['f1','F','entrenador','Cap'],['c1','C','entrenador','Grup'],['a1','A','nedador','Ona','ona-f'],['a2','B','nedador','Família','ona-f'],['b1','D','nedador','Biel','biel-i'],['b2','E','nedador','Mare','biel-i'],['b3','G','nedador','Pare','biel-i']];
 sql(cmp.map(([n,c,r,nom,s])=>`insert into public.invites(code,role,name,swimmer_id) values('${c}','${r}','${nom}',${s?`'${s}'`:'null'});insert into auth.users(id,email,raw_user_meta_data) values('${U(n)}','${n}@example.com','{"code":"${c}"}');`).join('')+
  `insert into public.assist_groups(id,name,sched,members) values('g1','U','[]','[{"k":"ona-f","n":"Ona"}]');insert into public.coach_access(user_id,tot) values('${U('f1')}',true) on conflict(user_id) do update set tot=true;insert into public.coach_access(user_id,grups) values('${U('c1')}','{g1}') on conflict(user_id) do update set grups='{g1}';
  insert into public.comp_calendari(ev,fins,proves,font_at) values('e',current_date+10,'{100|Lliure,50|Esquena}',now()-interval '1 day');insert into public.swimmer_goals(swimmer_key,kind,title,steps) values('ona-f','proces','Un','[{"t":"P"}]');`);
 const nou=u=>{const c=con(u);cs.push(c);return c},adm=nou(),cap=nou('f1'),grup=nou('c1'),ona=nou('a1'),casa=nou('a2');
 const g=sql('select id from public.swimmer_goals'),p=sql(`select steps->0->>'id' from public.swimmer_goals`),pos=(v,r,c,pr='100|Lliure')=>`select public.pref_posa('e','${pr}',${v?`'${v}'`:'null'},${r},${c})`,man=(v,r,c)=>`select public.pref_mante('e','100|Lliure','${v}',${r},${c})`,pref=()=>sql(`select coalesce((select prefs::text||revs::text from public.event_prefs where swimmer_key='ona-f'),'-')`),vers=()=>+sql(`select versio from public.comp_calendari where ev='e'`);

 // 1. El calendari i la preferència, alhora
 let[,b]=await alhora(adm,`update public.comp_calendari set proves='{100|Lliure,200|Estils}' where ev='e'`,ona,pos('v',0,1));assert.equal(J(b).result,'programa');assert.equal(J(b).cal.versio,2);assert.equal(pref(),'-');
 let[a]=await alhora(ona,pos('v',0,2),adm,`update public.comp_calendari set proves='{100|Lliure,400|Lliure}' where ev='e'`);assert.equal(J(a).result,'ok');assert.match(pref(),/"v": 2/);assert.equal(vers(),3);
 assert.equal(J(await ona.fes('select public.prefs_meves()')).e.canvis['100|Lliure'],'canviada');ok('canvia el programa mentre es marca: o s\'atura, o queda lligada al programa que es veia i es demana de repassar-la');
 [,b]=await alhora(adm,`update public.comp_calendari set proves='{100|Lliure}' where ev='e'`,ona,man('v',1,3));assert.equal(J(b).result,'programa');assert.match(pref(),/"v": 2/);
 // Dos mòbils mantenen alhora; un manté mentre l'altre canvia
 [a,b]=await alhora(ona,man('v',1,4),casa,man('v',1,4));assert.deepEqual([J(a).result,J(b).result],['ok','ok']);assert.equal(J(b).revs['100|Lliure'].r,2,'mantinguda dues vegades');
 sql(`update public.comp_calendari set proves='{100|Lliure,50|Lliure}' where ev='e'`);[a,b]=await alhora(casa,pos('n',2,5),ona,man('v',2,5));assert.deepEqual([J(a).result,J(b).result],['ok','conflicte']);assert.equal(J(b).prefs['100|Lliure'],'n');ok('dos mòbils mantenen alhora, o un manté i l\'altre canvia: una sola decisió');
 // El termini s'escurça o la competició s'ajorna mentre es marca
 [,b]=await alhora(adm,`update public.comp_calendari set fins=current_date-1 where ev='e'`,ona,pos('v',3,5));assert.match(J(b),/TANCADA/);sql(`update public.comp_calendari set fins=current_date+5 where ev='e'`);assert.equal(vers(),5);
 [,b]=await alhora(cap,`select public.calendari_estat('e','ajornada',5)`,ona,pos('v',3,5));assert.match(J(b),/AJORNADA/);ok('termini escurçat o competició ajornada mentre es marca: no entra');

 // 2. Crear amb la mateixa referència, alhora
 const ref='11111111-1111-4111-8111-111111111111',crea=t=>`select public.goal_crea('${ref}','ona-f','proces','${t}',null,null,'["A"]',null)`;
 [a,b]=await alhora(grup,crea('Nou'),cap,crea('Nou'));assert.equal(J(a).goal.id,J(b).goal.id);assert.deepEqual([J(a).repetida,J(b).repetida],[false,true]);
 b=await cap.envia(crea('Un altre'));assert.match(J(b),/REF_USADA/);assert.equal(sql(`select count(*) from public.swimmer_goals where ref='${ref}'`),'1');ok('la mateixa creació alhora en fa una; amb un altre contingut, conflicte');

 // 3. Permisos que es retiren amb una operació en marxa
 const conf=(v,r)=>`select public.goal_confirma(${g},'${p}',${v},${r})`,estat=()=>sql(`select coalesce(steps->0->>'e','-')||coalesce(steps->0->>'n','-') from public.swimmer_goals where id=${g}`);
 [,b]=await alhora(adm,`update public.coach_access set grups='{}' where user_id='${U('c1')}'`,grup,conf(true,0));assert.match(J(b),/NO_TROBAT/);assert.equal(estat(),'--');sql(`update public.coach_access set grups='{g1}' where user_id='${U('c1')}'`);
 [a]=await alhora(grup,conf(true,0),adm,`update public.coach_access set grups='{}' where user_id='${U('c1')}'`);assert.equal(J(a).result,'ok');assert.equal(estat(),'true-');assert.match(J(await grup.envia(conf(false,1))),/NO_TROBAT/);sql(`update public.coach_access set grups='{g1}' where user_id='${U('c1')}'`);ok('accés retirat amb una confirmació en marxa: la retirada mana si va davant; si no, espera que acabi, i la següent ja no entra');
 // Esperava el torn de l'objectiu, i mentrestant l'han tret del grup
 await adm.fes('begin');await adm.fes(`update public.swimmer_goals set updated_at=now() where id=${g}`);let pb=grup.envia(conf(false,1));await espera();sql(`update public.assist_groups set members='[]' where id='g1'`);await adm.fes('commit');assert.match(J(await pb),/NO_TROBAT/);assert.equal(estat(),'true-');sql(`update public.assist_groups set members='[{"k":"ona-f","n":"Ona"}]' where id='g1'`);ok('el nedador surt del grup mentre la confirmació feia cua: no entra');
 // El compte deixa de ser d'entrenador, o s'esborra
 [,b]=await alhora(adm,`update public.profiles set role='nedador' where id='${U('c1')}'`,grup,conf(false,1));assert.match(J(b),/NOMES_ENTRENADORS/);sql(`update public.profiles set role='entrenador' where id='${U('c1')}'`);
 [,b]=await alhora(adm,`delete from auth.users where id='${U('a2')}'`,casa,`select public.goal_percep(${g},'${p}','si',0)`);assert.match(J(b),/SENSE_FITXA/);assert.equal(estat(),'true-');ok('compte desactivat o esborrat amb una resposta en marxa: no entra');

 // 4. Supressió: els dos últims comptes alhora, i tres
 const posa=k=>sql(`insert into public.swimmer_goals(swimmer_key,kind,title,steps) values('${k}','proces','S','[{"t":"P"}]');insert into public.event_prefs(swimmer_key,ev,prefs) values('${k}','e','{"100|Lliure":"v"}') on conflict do nothing`),queda=k=>sql(`select (select count(*) from public.swimmer_goals where swimmer_key='${k}')+(select count(*) from public.swimmer_goal_log where swimmer_key='${k}')+(select count(*) from public.event_prefs where swimmer_key='${k}')+(select count(*) from public.event_pref_log where swimmer_key='${k}')`);
 posa('biel-i');const treu=n=>`delete from auth.users where id='${U(n)}'`,x=nou(),y=nou();sql(treu('b3'));assert.notEqual(queda('biel-i'),'0');await alhora(x,treu('b1'),y,treu('b2'));assert.equal(sql(`select count(*) from public.profiles where swimmer_id='biel-i'`),'0');assert.equal(queda('biel-i'),'0','queden dades d\'un nedador sense cap compte');assert.notEqual(queda('ona-f'),'0');ok('els dos últims comptes esborrats alhora: no queda res, i la resta de nedadors intactes');

 // 5. Moltes operacions barrejades: cap bloqueig mutu, i cap revisió perduda
 sql(`update public.comp_calendari set estat='oberta' where ev='e'`);const v=vers(),er=()=>+sql(`select steps->0->>'er' from public.swimmer_goals where id=${g}`),e0=er(),nr0=+sql(`select steps->0->>'nr' from public.swimmer_goals where id=${g}`),l=[];
 for(let i=0;i<40;i++)l.push(cap.envia(conf(i%2?'true':'false',e0+i)),grup.envia(conf(i%2?'true':'false',e0+i)),ona.envia(`select public.goal_percep(${g},'${p}','${['si','mig','no'][i%3]}',${nr0+i})`),ona.envia(pos('vin'[i%3],3+i,v)),adm.envia(`update public.coach_access set tot=tot where user_id='${U('f1')}'`),x.envia(`update public.comp_calendari set fins=fins where ev='e'`));
 const r=await Promise.all(l);assert(!r.some(z=>z.error),r.find(z=>z.error)?.error);
 const log=q=>+sql(`select count(*) from public.swimmer_goal_log where goal_id=${g} and que='${q}'`);assert.equal(log('confirmacio'),er());assert.equal(log('percepcio'),+sql(`select steps->0->>'nr' from public.swimmer_goals where id=${g}`));ok(`240 operacions barrejades: cap bloqueig mutu, i l'històric quadra amb les revisions`);
 console.log(`Alhora: tot correcte (Postgres ${sql('show server_version').split(' ')[0]})`)
}catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{cs.forEach(c=>c.tanca());try{pg('pg_ctl',['-D',D+'/db','-m','immediate','stop'])}catch{}fs.rmSync(D,{recursive:true,force:true})}})();
