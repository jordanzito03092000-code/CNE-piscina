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
if(typeof module!=='undefined')module.exports={fanNormalize,fanFetchAll,fanIsSwimming,fanDecode,fanSeasonStart};
