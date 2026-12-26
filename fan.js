// Calendari de la Federació Andorrana de Natació (fan.ad): lectura en directe de l'API pública
// del calendari i conversió a un format senzill amb els enllaços de cada competició.
const FAN_API='https://fan.ad/wp-json/tribe/events/v1/events';
const FAN_ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',ndash:'–',mdash:'—',hellip:'…',ordf:'ª',ordm:'º',middot:'·'};
const fanDecode=s=>String(s||'').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi,(m,c)=>c[0]==='#'?String.fromCodePoint(c[1].toLowerCase()==='x'?parseInt(c.slice(2),16):parseInt(c.slice(1),10)):(FAN_ENT[c.toLowerCase()]??m));
const fanText=h=>fanDecode(String(h||'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
// Tipus d'enllaç segons el text o l'adreça del document.
const FAN_KINDS=[['horaris',/horari/i,'Horaris'],['normativa',/normativ|reglament|bases\b|^N\s|\/N_/i,'Normativa'],['series',/s[eè]ries?\b|series/i,'Sèries'],['sortida',/llistat|sortida|start ?list/i,'Llistat de sortida'],['inscrits',/inscri/i,'Inscrits'],['resultats',/resultat|results|classifica/i,'Resultats'],['directe',/directe|live|timing/i,'En directe'],['convocatoria',/convoc/i,'Convocatòria'],['records',/r[eè]cord/i,'Rècords']];
function fanKind(label,url){const t=label+' '+url;for(const [k,re,name] of FAN_KINDS)if(re.test(t))return {kind:k,kindName:name};return {kind:'doc',kindName:'Document'}}
const FAN_ORDER=['horaris','normativa','series','sortida','inscrits','resultats','directe','convocatoria','records','doc'];
function fanIsSwimming(e){const c=(e.categories||[]).map(x=>x.name||x);return c.includes('Natació')&&!c.some(x=>/art[ií]stica/i.test(x))}
function fanNormalize(e){
 const html=String(e.description||'');const links=[];const seen=new Set();
 for(const m of html.matchAll(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  const url=fanDecode(m[1]).trim();if(!/^https?:\/\//i.test(url)||seen.has(url))continue;seen.add(url);
  let label=fanText(m[2])||decodeURIComponent(url.split('/').pop()||'Document');label=label.replace(/_/g,' ').replace(/\s+/g,' ').trim();
  links.push({label,url,...fanKind(label,url)});
 }
 links.sort((a,b)=>FAN_ORDER.indexOf(a.kind)-FAN_ORDER.indexOf(b.kind));
 // Línies d'informació (escalfament, inici, categories...) que no són enllaços.
 const info=[];for(const m of html.matchAll(/<(li|p)[^>]*>([\s\S]*?)<\/\1>/gi)){if(/<a\s/i.test(m[2]))continue;const t=fanText(m[2]);if(t&&t.length<160&&!info.includes(t))info.push(t)}
 const v=e.venue&&typeof e.venue==='object'&&!Array.isArray(e.venue)?e.venue:{};
 const start=String(e.start_date||'').slice(0,10),end=String(e.end_date||'').slice(0,10)||start;
 return {id:'fan-'+e.id,title:fanText(e.title).replace(/_/g,' '),start,end,place:fanText(v.venue),city:fanText(v.city),url:e.url,cats:(e.categories||[]).map(c=>c.name||c).filter(c=>!['Natació'].includes(c)),info:info.slice(0,5),links};
}
const fanSeasonStart=(d=new Date())=>{const y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return `${y}-08-01`};
async function fanFetchAll(fetchFn=fetch,start=fanSeasonStart()){
 const out=[];for(let page=1;page<=6;page++){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;const tm=ctl?setTimeout(()=>ctl.abort(),10000):0;
  let r;try{r=await fetchFn(`${FAN_API}?start_date=${start}&per_page=50&page=${page}&categories=natacio`,ctl?{signal:ctl.signal}:{})}finally{clearTimeout(tm)}
  if(r.status===404&&page>1)break;if(!r.ok)throw new Error('FAN '+r.status);
  // A vegades la web retorna una pàgina HTML (protecció o manteniment) en lloc de JSON: error clar per poder reintentar.
  const body=await r.text();let j;try{j=JSON.parse(body)}catch{throw new Error('FAN: resposta no JSON ('+String(body).replace(/\s+/g,' ').slice(0,160)+')')}(j.events||[]).filter(fanIsSwimming).forEach(e=>out.push(fanNormalize(e)));
  if(!j.total_pages||page>=j.total_pages)break;
 }
 return out.sort((a,b)=>a.start.localeCompare(b.start));
}
// ——— Calendari anual en PDF (fan.ad/calendari): té tota la temporada, també el que encara no és al calendari web ———
const calFold=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const CAL_ORG={AND:'FAN',FCN:'FCN',ESP:'RFEN',INTERNAC:'INT'};
// «TRF SANT JORDI» → «Trofeu Sant Jordi». Només s'escriuen senceres les abreviatures; el nom és el de la FAN.
function calTitle(n){const cap=s=>s.toLowerCase().replace(/(^|[\s(«"-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/\b(D|L)'(\p{L})/gu,(m,a,b)=>a.toLowerCase()+"’"+b.toUpperCase()).replace(/\b(De|Del|I|La|Resta|Pdt|Pre)\b/g,x=>x.toLowerCase()).replace(/\b(Cn|Pb|P25|P50|Vii|Viii|Vi|Iv|Iii|Ii|Ix|Xx[vi]*)\b/g,x=>x.toUpperCase());
 const s=n.replace(/\s+/g,' ').trim();let m;
 if(m=s.match(/^LL\. CATALANA (\d+)/i))return m[1]+'a jornada Lliga';
 if(m=s.match(/^LL\. BASE (\d+)\S* jda_?\s*(.*)$/i))return `Lliga Base, ${m[1]}a jornada${m[2]?': '+m[2].toLowerCase():''}`;
 if(m=s.match(/^COPA VIRTUAL PB (\d+)/i))return `Copa Virtual Prebenjamí, ${m[1]}a jornada`;
 let r=s.replace(/^CCT? (TROFEUS - )?(?=TRF)/i,'').replace(/\s*-\s*(CCT?( TROFEUS)?.*?)?\d+[àa] et\.?\s*$/i,'').replace(/\s*\?+\s*$/,'').replace(/\bTRF\b/gi,'Trofeu').replace(/^C\. CAT\b/i,'Campionat de Catalunya').replace(/^C\. ESP\b/i,"Campionat d'Espanya").replace(/\s*-?\s*Grup A, resta pdt\s*-?\s*$/i,'').replace(/\bCATALUNYA ABS\b/i,'Catalunya Absolut');
 return cap(r).replace(/Junior/g,'Júnior').replace(/Alevi\b/g,'Aleví').replace(/Canolich/g,'Canòlich').replace(/Distancia/g,'Distància').replace(/Ff\.aa/gi,'FF.AA').replace(/(\S)- P/,'$1 P')}
function calParse(txt){const iso=s=>{const[d,m,y]=s.split('/');return `20${y}-${m}-${d}`},rows=[];
 for(const l of String(txt).split(/\r?\n/)){const m=l.match(/^\s*(\d\d\/\d\d\/\d\d)\s+(\d\d\/\d\d\/\d\d)\s+(\S.*?)\s{2,}Comp\. (AND|FCN|ESP|INTERNAC)\s+(\S.*?)\s*$/);if(!m)continue;
  const d=iso(m[1]),e=iso(m[2]),name=m[3].replace(/\s+/g,' ');if(e<d)continue;const y=+d.slice(5,7)>=8?+d.slice(0,4):d.slice(0,4)-1;
  // L'id surt del nom, no de la data: si la FAN mou la competició, la prioritat que hi ha posat l'entrenador es conserva.
  rows.push({id:`cal-${y}-${calFold(name).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}`,d,e,t:calTitle(name),org:CAL_ORG[m[4]],place:m[5].replace(/_/g,', ').replace(/^per determinar$/i,'lloc per determinar').replace(/^ANDORRA$/,'Andorra'),...(/\?/.test(name)?{dubte:1}:{})})}
 const v=String(txt).match(/^\s*(\d\d)\/(\d\d)\/(\d{4})\b/m);return{date:v?`${v[3]}-${v[2]}-${v[1]}`:'',rows}}
const calDies=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5;
const calMots=s=>new Set(calFold(s).replace(/absoluto/g,'absolut').replace(/alevin\b/g,'alevi').replace(/\d+[ªaº]?\s*j(ornada)?\b/g,' ').split(/[^a-z]+/).filter(w=>w.length>3&&!/^(trofeu|campionat|campeonato|circuit|jornada|natacio|natacion|catalunya|espanya|espana|hivern|estiu|open|internacional|memorial)$/.test(w)));
// És la mateixa competició que una del calendari web? Mateix dia (o un de diferència) i alguna paraula pròpia en comú.
const calMateixa=(r,ev)=>calDies(r.d,ev.start)<=1&&/base/i.test(r.t)===/base/i.test(ev.title)&&[...calMots(r.t)].some(w=>calMots(ev.title).has(w));
// I que un campionat amb normativa FCN/RFEN? Mateixa federació i categoria, i dates que gairebé coincideixen.
const calCampionat=(r,s)=>!!s.date&&r.org===s.org&&calDies(r.d,s.date)<=3&&!/copa|combinat|ff\.?aa/i.test(r.t)&&calFold(r.t).includes(calFold(s.cat).slice(0,3));
if(typeof module!=='undefined')module.exports={calParse,calTitle,calMateixa,calCampionat,fanNormalize,fanFetchAll,fanIsSwimming,fanDecode,fanSeasonStart};
