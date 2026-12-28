// Accés als campionats de Catalunya (FCN) i d'Espanya (RFEN): qui té el temps, a qui li falta poc i fins quan compta.
// Càlculs purs (sense pantalla ni xarxa). Dades a minimes-data.js. Provats a scripts/test-classif.cjs.
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,APROP=CR.v('comp.aprop');// «A prop»: fins a un 3 % per sobre de la mínima
 const dies=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),p2=p=>String(p||'25').startsWith('50')?'50':'25';
 // Columna de la taula segons sexe i any. Si n'hi ha més d'una (Absolut i Sub-20), la més fàcil.
 function col(set,sw){if(!sw?.year||!sw.sex)return-1;const y=+sw.year,f=Object.values(set.times['25'])[0];let r=-1;
  set.cols.forEach((c,i)=>{if(c.sex===sw.sex&&c.ranges.some(([a,b])=>y>=a&&y<=b)&&(r<0||f[i]>f[r]))r=i});return r}
 const vigent=(set,d)=>!!d&&(!set.from||d>=set.from)&&(!set.to||d<=set.to);
 // 'obert': encara es pot fer la marca. 'tancat': ja no compten marques noves. 'fet': el campionat ja s'ha nedat.
 const fase=(set,avui)=>set.date&&set.date<avui?'fet':set.to&&set.to<avui?'tancat':'obert';
 // marques: [{d,st,pool,t,date}]. Una fila per prova amb la marca que decideix, la mínima de la seva piscina i la de la temporada passada.
 // estat: 'ok' té el temps · 'data' l'ha fet, però fora de les dates que compten (o sense data) · 'prop' · 'lluny'
 function mira(set,sw,marques){const c=col(set,sw);if(c<0)return null;const by=new Map();
  for(const m of marques){if(!(m.t>0))continue;const k=m.d+'|'+m.st,pool=p2(m.pool),min=set.times[pool]?.[k]?.[c];if(min==null)continue;
   const x={k,d:+m.d,st:m.st,pool,t:m.t,date:m.date||'',min,prev:set.prev?.times[pool]?.[k]?.[c]??null,r:m.t/min,val:vigent(set,m.date)};const o=by.get(k)||by.set(k,{}).get(k);
   if(!o.tot||x.r<o.tot.r)o.tot=x;if(x.val&&(!o.val||x.r<o.val.r))o.val=x}
  const files=[...by.values()].map(({tot,val})=>val&&val.r<=1?{...val,estat:'ok'}:tot.r<=1?{...tot,estat:'data',val2:val||null}:{...(val||tot),estat:(val||tot).r<=APROP?'prop':'lluny',millor:val&&tot.r<val.r?tot:null}).map(x=>({...x,falta:Math.round((x.t-x.min)*100)/100}));
  const O={ok:0,data:1,prop:2,lluny:3};files.sort((a,b)=>O[a.estat]-O[b.estat]||a.r-b.r);
  return{col:c,files,estat:files[0]?.estat||'sense'}}
 // Tres coses que no són el mateix: tenir la mínima, complir els requisits per participar i tenir la inscripció feta.
 // lic: 's' | 'n' | ''. ins: l'entrenador ha confirmat la inscripció. Mai es dona res per fet.
 function passos(set,r,lic,ins,avui){const ok=r.files.filter(x=>x.estat==='ok').length>0,fet=ok||r.files.some(x=>x.estat==='data'),falta=[];if(!ok)falta.push(fet?'la marca no és dins de les dates que compten':'encara no té la mínima');if(lic==='n')falta.push('no té la llicència '+set.org);if(lic!=='n'&&lic!=='s')falta.push('cal confirmar la llicència '+set.org);
  return{minima:fet?'si':'no',req:!ok||lic==='n'?'no':lic==='s'?'si':'dubte',ins:ins?'si':set.close&&set.close<avui?'tard':'no',falta}}
 const api={APROP,passos,dies,col,vigent,fase,mira,p2};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CLASSIF=api;
})(typeof self!=='undefined'?self:this);
