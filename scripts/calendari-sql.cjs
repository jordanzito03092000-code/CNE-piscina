// Escriu l'SQL que omple comp_calendari el primer dia, just després d'aplicar concurrencia.sql. Només dades públiques de fan-data.js.
const fs=require('fs'),path=require('path'),C=require('../shared/calendari-proves.js');
const F=new Function(fs.readFileSync(path.join(__dirname,'../fan-data.js'),'utf8')+';return FAN_SNAPSHOT')(),C2=new Function(fs.readFileSync(path.join(__dirname,'../fan-estat.js'),'utf8')+';return FAN_ESTAT')().consulta,q=s=>"'"+String(s).replace(/'/g,"''")+"'";
const r=C.files(F,process.argv[2]||new Date().toISOString().slice(0,10));
if(!r.length)console.log('-- Ara no hi ha cap competició oberta amb programa.');
else console.log('insert into public.comp_calendari(ev,fins,proves,font_at) values\n'+r.map(x=>` (${q(x.ev)},${q(x.fins)},array[${x.proves.map(q)}],${q(C2)})`).join(',\n')+'\non conflict (ev) do update set fins=excluded.fins,proves=excluded.proves,font_at=excluded.font_at where comp_calendari.font_at<excluded.font_at;');
