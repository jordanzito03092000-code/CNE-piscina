// Dades fictícies per al projecte de proves (cap nedador real).
const fs=require('fs'),vm=require('vm');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[2]+'/library-data.js','utf8')+';this.B=BASE_LIBRARY;',ctx);
vm.runInContext(fs.readFileSync(process.argv[2]+'/fan-data.js','utf8')+';this.F=FAN_SNAPSHOT;',ctx);
const q=v=>v==null?'null':"'"+String(v).replace(/'/g,"''")+"'";
const out=[];
const sw=[['Aina Prova','F',2017],['Biel Prova','M',2016],['Carla Prova','F',2015],['Dani Prova','M',2014],['Emma Prova','F',2013],['Ferran Prova','M',2012],
 ['Gemma Prova','F',2011],['Hugo Prova','M',2010],['Iris Prova','F',2009],['Jan Prova','M',2008],['Laia Prova','F',2018],['Marc Prova','M',2013]];
const cat=y=>{const a=2027-y;return a<=9?'Prebenjamí':a<=11?'Benjamí':a<=13?'Aleví':a<=15?'Infantil':a<=18?'Júnior':'Absolut'};
const gid={};['Benjamí','Aleví','Infantil','Júnior'].forEach((c,i)=>{gid[c]=`50000000-0000-0000-0000-00000000000${i+1}`;out.push(`insert into esport.groups (id,name,season,categories) values (${q(gid[c])},${q(c+' (prova)')},'2026-27',array[${q(c)}]);`)});
const sid=[];sw.forEach(([n,s,y],i)=>{const id=`10000000-0000-0000-0000-0000000001${String(i).padStart(2,'0')}`;sid.push([id,y,s]);
 out.push(`insert into esport.swimmers (id,swimmer_key,name,birth_year,sex) values (${q(id)},${q('prova-'+i)},${q(n)},${y},${q(s)});`);
 const c=cat(y);const g=gid[c==='Prebenjamí'?'Benjamí':c==='Absolut'?'Júnior':c];out.push(`insert into esport.group_members (group_id,swimmer_id,from_date) values (${q(g)},${q(id)},'2026-09-01');`)});
const evs=ctx.F.events.filter(e=>e.start>='2026-09-01').slice(0,10);
for(const e of evs)out.push(`insert into esport.competitions (id,title,start_date,end_date,city,pool,source,url) values (${q(e.id)},${q(e.title)},${q(e.start)},${q(e.end||e.start)},${q(e.city||null)},'25 m','fan',${q(e.url||null)}) on conflict do nothing;`);
const past=evs.filter(e=>e.start<'2026-12-21').slice(0,4);
out.push(`-- Resultats fictícis generats: 4 competicions passades × 5 proves per nedador
insert into esport.results (swimmer_id, competition_id, comp_title, date, pool, stroke, distance, time_s, source, status)
select s.id, c.id, c.title, c.start_date, '25 m', p.st, p.d,
       round((greatest(56, 105 - 3.6 * (2027 - s.birth_year - 9)) + case when s.sex = 'F' then 4 else 0 end) * p.f
             * (1 - 0.008 * c.k) * (1 + 0.02 * (((abs(hashtext(s.id::text || c.id || p.st || p.d)) % 1000) / 1000.0) - 0.5)), 2),
       'fan', 'oficial'
  from esport.swimmers s
  cross join (select id, title, start_date, (row_number() over (order by start_date) - 1)::int as k from esport.competitions
               where start_date < '2026-12-21' order by start_date limit 4) c
  cross join (values ('Lliure',50,0.46),('Lliure',100,1.0),('Esquena',50,0.53),('Braça',50,0.6),('Lliure',200,2.16)) p(st,d,f);`);
for(const w of ctx.B){const vol=(w.text.match(/(\d+)\s*x\s*(\d+)|^\s*(\d{2,4})\b/gm)||[]).reduce((a,m)=>{const x=m.match(/(\d+)\s*x\s*(\d+)/);return a+(x?x[1]*x[2]:Number(m))},0);
 const zone=['AEL','AEM','AEI','VO2','RP','VEL','TEC','REC'].includes(w.type)?w.type:(w.type==='VO2max'?'VO2':'MIX');
 const style=['Lliure','Esquena','Braça','Papallona','Estils'].includes(w.style)?w.style:'Mix';
 out.push(`insert into esport.workouts (title,body,volume_m,main_zone,style,categories,origin,status,source_ref) values (${q(w.name)},${q(w.text)},${vol},${q(zone)},${q(style)},${w.cats?`array[${w.cats.map(q).join(',')}]`:"'{}'"},'base','publicat',${q(w.id)});`)}
console.log(out.join('\n'));
