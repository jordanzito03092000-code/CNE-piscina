// Material de treball en sec del club: què hi ha, què demana cada variant i quants nedadors hi caben alhora. Funcions pures, provades a scripts/test-material.cjs.
// No tria cap pes per a ningú, i l'ordre dels pesos no és una escala de progrés. «kg» són els pesos del club que l'entrenador pot considerar per a aquella variant: criteri de Claude, pendent de Nereu i de l'entrenador responsable.
// El que no se sap val null i es diu: ni quantitats, ni tensió de les gomes, ni si una pilota pot rebotar es donen per suposats.
(function(root){
 const TIPUS={pilota:{t:'Pilota medicinal',massa:true},manuella:{t:'Manuella',massa:true},goma:{t:'Goma elàstica'},roda:{t:'Roda abdominal'},corro:{t:'Foam roller'},ancoratge:{t:'Ancoratge per a la goma',entorn:true},grao:{t:'Graó baix i estable',entorn:true},barra:{t:'Barra',entorn:true},caixa:{t:'Caixa de salt',entorn:true},espai:{t:'Zona per llançar: seca, buida, separada del pas i lluny de l\'aigua',entorn:true},'pilota-tova':{t:'Pilota tova',entorn:true},cinta:{t:'Cinta',entorn:true},pal:{t:'Pal lleuger',entorn:true},suport:{t:'Banc o suport ferm que no es mou',entorn:true},tovallola:{t:'Tovallola petita',entorn:true}};
 // El que l'entrenador responsable va dir que té el club, el 31/12/2026: una pilota de cada pes confirmada. unitats null = pendent de configurar.
 // Goma: longitud de referència en cm; declarada, tal com ho escriu el fabricant; mesures, [{allargament en %, valor, unitat}], només si s'han fet amb un sistema fiable. Cap valor es dedueix d'un altre ni es passa a quilos.
 const CLUB=[['pilota',2],['pilota',5],['manuella',2],['manuella',3],['manuella',5],['manuella',10],['goma'],['roda'],['corro'],['ancoratge'],['grao'],['barra'],['espai'],['caixa'],['pilota-tova'],['cinta'],['pal'],['suport'],['tovallola']].map(([tipus,kg])=>({id:tipus+(kg?'-'+kg:''),tipus,kg:kg||null,unitats:tipus==='pilota'?1:null,te:!TIPUS[tipus].entorn||null,nota:'',...(tipus==='pilota'?{rebota:null}:{}),...(tipus==='goma'?{fabricant:'',model:'',color:'',longitud:null,declarada:'',mesures:[]}:{})}));
 // «exercici/variant: tipus xN pesos + tipus | alternativa, alternativa». Sense /variant, val per a totes les variants que no surten a part. N = unitats per nedador.
 const DEMANA={};`
antirotacio: goma + ancoratge | pilota-davant
frontissa: pal | frontissa-paret
flexions/inclinades: suport | flexions-paret
burpee-adaptat: suport | esquat
obrir-goma: goma | t-i-w
rem-goma: goma + ancoratge | rem-invertit
rotacio-externa: goma + ancoratge + tovallola | rotacio-costat
dominada-ajuda: goma + barra | traccio-vertical
rem-invertit: barra | rem-goma
adductors-pilota: pilota-tova
isquios-cinta: cinta | isquios-mans
planxa-pes/manuella: manuella 2 3 | planxa-pes/ampolla
salt-caixa: caixa | salt-horitzontal
rem-una-ma/goma: goma + ancoratge | rem-invertit
flexio-inclinada: suport | flexions-paret
flexio-peus-elevats: suport | flexions
planxa-alta/banc: suport | planxa-paret
planxa-tocs/banc: suport | toc-espatlla-paret
esquat-una-cama/seient: suport | esquat-una-cama/ma
rem-una-ma/pes: manuella 2 3 5 10 + suport | rem-una-ma/goma
traccio-vertical: goma + ancoratge
penjada-activa: barra
dominada-baixada: barra + grao
frontissa-carrega/goma: goma | frontissa
frontissa-carrega/pes: manuella 2 3 5 10 | frontissa-carrega/goma
transport-un-costat: manuella 2 3 5 10 | planxa-lateral
rotacio-alcades: goma + ancoratge | cactus-actiu
llancament-pit/dret: pilota 2 + espai | flexions-paret
llancament-pit/esquat: pilota 2 + espai | llancament-pit/dret
llancament-rotacio: pilota 2 + espai | rotacio-pilota/dempeus
llancament-baix: pilota 2 + espai | salt-horitzontal
rotacio-pilota/dempeus: pilota 2 | rotacio-dempeus
rotacio-pilota/gambada: pilota 2 | gambada-rotacio
rotacio-pilota/voltant: pilota 2
pilota-pressio: pilota 2 5
pilota-davant: pilota 2 | pilota-pressio
escarabat-pes: pilota 2 | dead-bug
press-terra/dues: manuella x2 2 3 5 10 | press-goma/dues, flexions-paret
press-terra/una: manuella 2 3 5 10 | press-goma/una
rem-inclinat: manuella x2 2 3 5 10 | rem-una-ma/pes, rem-goma
flexio-colze/goma: goma
flexio-colze/pes: manuella x2 2 3 5 | flexio-colze/goma
extensio-colze: goma + ancoratge | flexions-paret
rotacio-interna: goma + ancoratge
press-goma: goma + ancoratge | flexions-paret
diagonal-goma: goma + ancoratge | rotacio-pilota/dempeus
esquat-carrega/pilota: pilota 2 5 | esquat
esquat-carrega/goblet: manuella 2 3 5 10 | esquat-carrega/pilota
esquat-carrega/costats: manuella x2 2 3 5 10 | esquat-carrega/goblet
gambada-carrega/fixa: manuella x2 2 3 5 10 | gambada-enrere
gambada-carrega/enrere: manuella x2 2 3 5 10 | gambada-enrere
gambada-carrega/lateral: manuella 2 3 5 | gambada-lateral
frontissa-una-pes: manuella 2 3 5 10 | frontissa-una-cama
pont-carrega: manuella 2 3 5 10 | pont-una-cama
talons-carrega: manuella 2 3 5 10 | puntes-peu
pujada-grao/sense: grao | gambada-enrere
pujada-grao/pes: grao + manuella x2 2 3 5 | pujada-grao/sense
transport-dos: manuella x2 2 3 5 10 | transport-un-costat/parat
marxa-pes: manuella 2 3 5 10 | transport-un-costat/parat
passos-goma: goma | esquat
maluc-goma: goma + ancoratge
turmell-goma/punta: goma | punta-flex
turmell-goma/recollir: goma + ancoratge | genoll-paret
roda-abdominal: roda | planxa-balanceig
corro-cames: corro
corro-esquena: corro
extensio-corro: corro | extensio-cadira`.trim().split('\n').forEach(l=>{const[k,x]=l.split(': '),[m,alt]=x.split(' | ');DEMANA[k]={cal:m.split(' + ').map(p=>{const w=p.split(' ');return{tipus:w[0],n:w[1]?.[0]==='x'?+w[1].slice(1):1,kg:w.filter(y=>/^\d+$/.test(y)).map(Number)}}),alt:alt?alt.split(', '):[]}});
 const demana=(ex,v)=>DEMANA[v?ex+'/'+v:ex]||DEMANA[ex]||{cal:[],alt:[]};
 // Material de l'entorn que ningú no ha confirmat: mentre no es comprovi, la variant no està disponible al club.
 const perComprovar=(ex,v,inv)=>demana(ex,v).cal.filter(c=>TIPUS[c.tipus].entorn&&!inv.some(m=>m.tipus===c.tipus&&m.te!=null)).map(c=>TIPUS[c.tipus].t.toLowerCase());
 const nom=m=>TIPUS[m.tipus].t+(m.kg?` de ${m.kg} kg`:'')+([m.fabricant,m.model,m.color].filter(Boolean).length?` (${[m.fabricant,m.model,m.color].filter(Boolean).join(', ')})`:'');
 // Quins elements de l'inventari serveixen per a cada cosa que cal. hiHa: true, false o null (no se sap si n'hi ha).
 function mira(ex,v,inv){const d=demana(ex,v),parts=d.cal.map(c=>{const l=inv.filter(m=>m.tipus===c.tipus&&(!c.kg.length||c.kg.includes(m.kg))&&m.te!==false&&m.unitats!==0),suf=l.filter(m=>m.te&&(m.unitats==null||m.unitats>=c.n)),dub=l.filter(m=>m.te==null);
   // Una parella ha de ser del mateix pes: dues manuelles diferents no fan un joc.
   const caben=!suf.length?0:suf.some(m=>m.unitats==null)?null:suf.reduce((s,m)=>s+Math.floor(m.unitats/c.n),0);return{...c,opcions:suf,hiHa:suf.length?true:dub.length?null:false,caben}}),hi=parts.some(p=>p.hiHa===false)?false:parts.some(p=>p.hiHa==null)?null:true;
  const falten=parts.filter(p=>p.hiHa===false).map(p=>`${p.n>1?p.n+' × ':''}${TIPUS[p.tipus].t.toLowerCase()}`),perConfirmar=[...parts.filter(p=>p.hiHa==null).map(p=>`si hi ha ${TIPUS[p.tipus].t.toLowerCase()}`),...parts.filter(p=>p.hiHa&&p.caben==null).map(p=>`quantes unitats hi ha: ${[...new Set(p.opcions.filter(m=>m.unitats==null).map(nom))].join(', ').toLowerCase()}`)];
  return{hiHa:hi,sense:!parts.length,parts,falten,perConfirmar,alt:d.alt,
   // Quants nedadors ho poden fer alhora. Infinity: no cal material. null: falta configurar quantitats.
   caben:!parts.length?Infinity:hi===false?0:parts.some(p=>p.hiHa==null||p.caben==null)?null:Math.min(...parts.map(p=>p.caben))}}
 // Estacions simultànies: suma el que totes gasten alhora i diu què no arriba. nedadors: quants n'hi ha a cada estació.
 // El repartiment es busca de debò: dues estacions que volen el mateix pes no el poden comptar dues vegades.
 function estacions(items,inv){const falta=[],pendent=new Set(),est=items.map(i=>({...i,m:mira(i.ex,i.variant,inv)}));for(const e of est){for(const f of e.m.falten)falta.push(`${e.nom||e.ex}: falta ${f}`);for(const p of e.m.perConfirmar)pendent.add(p)}
  if(falta.length)return{pot:false,falta,pendent:[...pendent]};
  const dem=est.flatMap(e=>e.m.parts.map(p=>({e,p,calen:e.nedadors||1}))).filter(x=>x.p.hiHa&&x.p.caben!=null).sort((a,b)=>a.p.opcions.length-b.p.opcions.length),lliure=Object.fromEntries(inv.filter(m=>m.unitats!=null).map(m=>[m.id,m.unitats]));
  let passos=0;const posa=n=>{if(n===dem.length)return true;const{p,calen}=dem[n],ops=p.opcions;const va=(k,queden)=>{if(++passos>2e4)return false;if(!queden)return posa(n+1);if(k===ops.length)return false;const id=ops[k].id,max=Math.min(queden,Math.floor(lliure[id]/p.n));for(let q=max;q>=0;q--){lliure[id]-=q*p.n;if(va(k+1,queden-q))return true;lliure[id]+=q*p.n}return false};return va(0,calen)};
  if(!posa(0))return{pot:false,falta:['El material no arriba per a totes les estacions alhora. Fes torns, canvia una estació o reparteix menys nedadors.'],pendent:[...pendent]};
  return{pot:pendent.size?null:true,falta,pendent:[...pendent]}}
 // Quant puja el pes entre una peça i la següent. És una dada del material, no una pauta ni una escala de progrés.
 const graons=(inv,tipus)=>{const l=[...new Set(inv.filter(m=>m.tipus===tipus&&m.kg&&m.te!==false).map(m=>m.kg))].sort((a,b)=>a-b);return l.slice(1).map((k,i)=>({de:l[i],a:k,puja:Math.round((k/l[i]-1)*100)}))};
 // Un element de l'inventari ha de tenir sentit abans de desar-lo.
 function revisa(m){const e=[],n=(x,t,ent)=>{if(x!=null&&(typeof x!=='number'||!isFinite(x)||x<0||ent&&!Number.isInteger(x)))e.push(t)};if(!TIPUS[m.tipus])e.push('Tipus de material desconegut.');n(m.unitats,'Les unitats han de ser un número enter, o quedar pendents.',true);n(m.kg,'El pes ha de ser un número.');if(TIPUS[m.tipus]?.massa&&!(m.kg>0))e.push('Falta el pes.');n(m.longitud,'La longitud de referència ha de ser un número, en centímetres.');for(const x of m.mesures||[]){n(x.valor,'La mesura ha de ser un número.');n(x.allargament,'L\'allargament ha de ser un número.');if(x.valor==null||x.allargament==null||!x.unitat)e.push('Una mesura d\'una goma ha de dir la tensió, la unitat i a quin allargament.');else if(!(m.longitud>0))e.push('Per mesurar una goma cal saber-ne la longitud de referència.')}return e}
 const M={TIPUS,CLUB,DEMANA,demana,perComprovar,mira,estacions,graons,revisa,nom};if(typeof module!=='undefined')module.exports=M;else root.MATERIAL=M;
})(typeof self!=='undefined'?self:this);
