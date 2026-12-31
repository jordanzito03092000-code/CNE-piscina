// Treball físic dins de la planificació: blocs en sec, ordre amb l'aigua, temps, objectius i avisos. Càlculs purs, provats a scripts/test-fisic.cjs.
// La sessió d'aigua no es toca mai: el físic es desa al seu costat, amb la clau «categoria~fis», i cada bloc diu entre quins blocs d'aigua va.
// {n, z:'FISIC', fis:1, b:[], mana:'aigua'|'sec', esp: true|false|null, blocs:[{id,n,fmt,int,pos,voltes,des,desEx,feina,min,items:[…]}]}. «b» buit fa que els metres no canviïn.
// pos: davant de quin bloc d'aigua va. 0 = abans de tot. null = després de tot. Si la sessió d'aigua s'escurça, el bloc queda al final.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,D=nod?require('./dosi.js'):root.DOSI,C=nod?require('./constructor-sec.js'):root.CONSTRUCTOR_SEC,A=nod?require('./avisos-sec.js'):root.AVISOS_SEC,M=nod?require('./material.js'):root.MATERIAL,X=nod?require('./sessions.js'):root.SESSIONS;
 const SUF='~fis',clau=id=>id+SUF,esFis=k=>String(k).endsWith(SUF),cat=k=>String(k).replace(SUF,'');
 const TIPUS={aigua:'Aigua',fisic:'Físic',combinada:'Combinada'};
 // Com s'organitza un bloc. sup: només amb l'entrenador al davant. Cap format és millor que un altre: depèn de què es busca.
 const FMT={
  series:{t:'Sèries',diu:'S\'acaben totes les sèries d\'un exercici i es passa al següent. El que va millor per aprendre i per a la força.'},
  superserie:{t:'Supersèrie',diu:'Dos o tres exercicis seguits i després el descans. Estalvia temps si no treballen el mateix.',voltes:1},
  circuit:{t:'Circuit',diu:'Un exercici darrere l\'altre, i es repeteix la volta.',voltes:1},
  estacions:{t:'Estacions',diu:'Cada parella té el seu lloc i es canvia a la vegada, amb el rellotge.',voltes:1,feina:1},
  emom:{t:'EMOM',diu:'Cada minut comença una tanda. El que sobra del minut és descans.',min:1,sup:1},
  amrap:{t:'AMRAP',diu:'Voltes ben fetes dins d\'un temps. No és una cursa i no es comparen nedadors.',min:1,sup:1}};
 const ll=a=>a==null||a===''?null:Array.isArray(a)?a:[a],a0=a=>a[0],a1=a=>a[a.length-1],num=x=>typeof x==='number'&&isFinite(x)&&x>0;
 const nou=()=>({n:'Treball físic',z:'FISIC',fis:1,b:[],blocs:[]});
 const teFis=f=>!!f?.blocs?.some(b=>b.items.length);
 // De quin tipus és una sessió pel que hi ha posat.
 const tipus=(aigua,fis)=>{const a=!!aigua?.b?.length,s=!!fis?.blocs?.length;return a&&s?'combinada':a?'aigua':s?'fisic':''};
 // On va cada bloc: aigua i sec, en l'ordre en què es fan. L'aigua surt partida si hi ha un bloc en sec al mig.
 function sequencia(aigua,fis){const W=aigua?.b||[],F=(fis?.blocs||[]).map((b,n)=>({b,n,p:b.pos==null?W.length:Math.min(Math.max(0,b.pos),W.length)})),o=[];
  for(let k=0;k<=W.length;k++){for(const f of F)if(f.p===k)o.push({t:'sec',n:f.n,bloc:f.b});if(k<W.length){const u=o[o.length-1],w=W[k],m=(w.i||[]).reduce((s,i)=>s+i.r*i.d,0);if(u?.t==='aigua'){u.fins=k;u.m+=m;u.noms.push(w.n)}else o.push({t:'aigua',de:k,fins:k,m,noms:[w.n]})}}
  return o}
 // Temps d'un bloc, de menys a més, en segons. Una volta és un cop cada exercici.
 function temps(b){const F=FMT[b.fmt]||FMT.series,n=b.items.length;if(F.min)return num(b.min)?{min:b.min*60,max:b.min*60,estimat:false}:{falta:'els minuts'};if(!n)return{min:0,max:0,estimat:false};
  if(!F.voltes){const r=C.bloc(b.items);return r.falta?{falta:r.falta}:{min:r.min,max:r.max,estimat:r.estimat}}
  const v=ll(b.voltes),V=v||[2,3],de=ll(b.des)||[60,90];
  if(F.feina){const k=ll(b.desEx)||[15,30];if(!num(b.feina))return{falta:'els segons de feina a cada estació'};return{min:a0(V)*n*(b.feina+a0(k))+(a0(V)-1)*a0(de),max:a1(V)*n*(b.feina+a1(k))+(a1(V)-1)*a1(de),estimat:!v||!ll(b.desEx)}}
  const t=b.items.map(i=>C.temps({...i,ser:1,des:0},i.perfil));if(t.some(x=>!x))return{falta:'l\'objectiu o la unitat d\'algun exercici'};
  const e=ll(b.desEx)||[10,30],s=k=>t.reduce((q,x)=>q+x[k],0);return{min:a0(V)*(s('min')+(n-1)*a0(e))+(a0(V)-1)*a0(de),max:a1(V)*(s('max')+(n-1)*a1(e))+(a1(V)-1)*a1(de),estimat:!v||!ll(b.des)||b.items.some(i=>!ll(i.q))}}
 function durada(fis){let min=0,max=0,estimat=false;const falta=[];for(const b of fis?.blocs||[]){const t=temps(b);if(t.falta){falta.push(`${b.n}: ${t.falta}`);continue}min+=t.min;max+=t.max;estimat||=t.estimat}return{min,max,mig:Math.round((min+max)/2),estimat,falta}}
 const minuts=t=>{const a=Math.round(t.min/60),b=Math.round(t.max/60);return a===b?`${a} min`:`${a}-${b} min`};
 // Minuts per objectiu, repartits entre els exercicis de cada bloc. Serveix per veure què es treballa, no per sumar càrrega: no es barreja mai amb els metres.
 function estimuls(l){const o={};for(const f of[].concat(l||[]))for(const b of f?.blocs||[]){const t=temps(b);if(t.falta||!b.items.length)continue;const w=b.items.map(i=>{const x=C.temps(i,i.perfil);return x?(x.min+x.max)/2:1}),T=w.reduce((s,x)=>s+x,0)||1;b.items.forEach((i,n)=>o[i.perfil]=(o[i.perfil]||0)+(t.min+t.max)/2*w[n]/T/60)}return Object.entries(o).map(([k,m])=>[k,Math.round(m)]).sort((a,b)=>b[1]-a[1])}
 // Què demana l'aigua i on: el primer bloc principal de velocitat, sortides o ritme de prova. Surt de les zones i del text de les sèries.
 const EXIG=['AEI','VO2','RP','MRP','VEL'];
 function aigua(s){const B=s?.b||[],de=b=>{const I=(b.i||[]).filter(i=>i.k!=='suau'),t=I.map(i=>`${i.t||''} ${i.nota||''}`).join(' ');return I.some(i=>i.z==='VEL')?'velocitat':/sortid|podi|viratg/i.test(t)&&b.p?'sortides':I.some(i=>['RP','MRP'].includes(i.z))?'ritme de prova':''};
  let k=B.findIndex(b=>de(b)&&b.p);if(k<0)k=B.findIndex(b=>de(b)==='velocitat');const ex=B.map((b,n)=>(b.i||[]).some(i=>EXIG.includes(i.z))?n:-1).filter(n=>n>=0);
  return{prioritat:k>=0?de(B[k]):ex.length?'resistencia':'tecnica',on:k>=0?k:B.length?0:-1,exigents:ex}}
 // El context que entén el motor d'avisos. cx: {fitxa(ex) → {f,b}, permis(f,b), vigents(f,b,variant), avui, comp:{dies,t,pr}, dema:'VO2', prereqs}
 function items(b,cx){const circ=!['series',undefined].includes(b.fmt);return b.items.map(i=>{const r=cx.fitxa(i.ex);if(!r)return null;const v=r.f.vac?.[i.variant],p=cx.permis(r.f,r.b),acc=v?.acc;return{...i,nom:cx.nom?.(i)||r.f.nom,bio:r.b,permis:acc?{...p,autoritzacio:acc==='autoritza',prescripcio:acc==='prescriu',supervisio:['entrenador','prescriu'].includes(acc)?'entrenador':p.supervisio}:p,vigents:cx.vigents?.(r.f,r.b,i.variant)||{},des:i.des||(circ?b.desEx??null:null)}}).filter(Boolean)}
 // Primer es miren els blocs que van abans del bloc prioritari de l'aigua i després tota la sessió. Els avisos no prohibeixen: ho decideix l'entrenador.
 function avisos(fis,s,cx){const W=aigua(s),blocs=(fis?.blocs||[]).filter(b=>b.items.length),mapa=b=>({nom:b.n,tipus:['series',undefined].includes(b.fmt)?'series':'circuit',fmt:b.fmt,intencio:b.int||'',items:items(b,cx)}),pos=b=>b.pos==null?1e9:b.pos,ordre=sequencia(s,{blocs}).filter(x=>x.t==='sec').map(x=>x.bloc);
  const base={fase:'planificacio',mode:'entrenador',avui:cx.avui,prereqs:cx.prereqs,competicio:cx.comp||null,dema:cx.dema||''},te=!!s?.b?.length,ab=te&&W.on>=0?ordre.filter(b=>pos(b)<=W.on):[];
  const R1=ab.length?A.avalua({...base,aigua:{moment:'abans',prioritat:W.prioritat,espatlla:fis.esp??null},blocs:ab.map(mapa)}).avisos.filter(x=>['A02','A08'].includes(x.regla)):[];
  const desp=te&&W.exigents.length?ordre.filter(b=>pos(b)>W.exigents[0]).map(b=>b.n):[],R2=A.avalua({...base,aigua:{moment:'despres',prioritat:W.prioritat,espatlla:te?fis.esp??null:false,despresDe:desp},blocs:ordre.map(mapa)}).avisos.filter(x=>!['A02','A08'].includes(x.regla));
  const T=[...R1,...R2],un=new Map();for(const a of T){const k=a.regla+a.msg+(a.regla==='B01'||a.sev==='bloqueig'?'':a.on),u=un.get(k);if(u){u.sobre.push(a.on);u.det=[...new Set([...u.det,...a.det])]}else un.set(k,{...a,sobre:[a.on]})}const l=[...un.values()];
  return{mira:l.filter(a=>a.sev==='advertencia'||a.sev==='informacio'&&!a.falta&&/^A/.test(a.regla)),falten:l.filter(a=>a.sev==='informacio'&&a.falta),assignar:l.filter(a=>a.sev==='bloqueig'),dia:l.filter(a=>a.sev==='informacio'&&!a.falta&&/^B/.test(a.regla))}}
 // Objectius d'una sessió: el que mana i els altres. Si no s'ha dit, mana l'aigua quan n'hi ha.
 function objectius(s,fis){const e=estimuls(fis).map(([k])=>({de:'sec',k,t:D.PERFILS[k].t})),w=s?.b?.length?X.classifica(s):null,a=w?[{de:'aigua',k:w.z},...(w.sec?[{de:'aigua',k:w.sec}]:[])]:[],mana=a.length&&e.length?fis?.mana||'aigua':a.length?'aigua':'sec',l=mana==='sec'?[...e,...a]:[...a,...e];return{mana,pral:l[0]||null,sec:l.slice(1)}}
 // El que fa un nedador concret: el del grup, amb els seus canvis. {no:1}: no el fa. No es desa cap motiu.
 function per(i,k){const p=i.ind?.[k];return!p?{...i,propi:false}:p.no?{...i,no:true,propi:true}:{...i,...p,propi:true}}
 // Què falta escriure perquè un bloc s'entengui a peu de piscina.
 function pendent(b){const F=FMT[b.fmt]||FMT.series,o=[];if(!b.items.length)o.push('els exercicis');if(F.min&&!num(b.min))o.push('els minuts');if(F.voltes&&!ll(b.voltes))o.push('les voltes');if(F.feina&&!num(b.feina))o.push('els segons de feina');for(const i of b.items){if(!F.feina&&!ll(i.q))o.push('la quantitat d\'algun exercici');if(!F.voltes&&!F.min&&!ll(i.ser))o.push('les sèries d\'algun exercici')}return[...new Set(o)]}
 const rg=a=>{const l=ll(a);return!l?'':a0(l)===a1(l)?`${a0(l)}`:`${a0(l)}-${a1(l)}`};
 const dosi=(i,b={})=>{const F=FMT[b.fmt]||FMT.series,q=ll(i.q)&&!F.feina?`${!F.voltes&&!F.min&&ll(i.ser)?rg(i.ser)+' × ':''}${rg(i.q)} ${D.CURTA[i.u]||'repeticions'}${i.per&&i.per!=='total'?` per ${i.per}`:''}`:'';return[q,i.resist,i.vel&&'tan ràpid com pugui, amb bona tècnica',i.tut&&`ritme ${i.tut}`,i.mant&&`aguanta ${rg(i.mant)} s`,i.rec&&`recorregut: ${i.rec}`,i.pal&&`palanca: ${i.pal}`,i.sup&&`suport: ${i.sup}`,!F.voltes&&!F.min&&ll(i.des)&&`descans ${rg(i.des)} s`].filter(Boolean).join(' · ')};
 const capBloc=b=>{const F=FMT[b.fmt]||FMT.series;return[F.t,F.min&&num(b.min)&&`${b.min} min`,F.voltes&&ll(b.voltes)&&`${rg(b.voltes)} voltes`,F.feina&&num(b.feina)&&`${b.feina} s de feina`,F.voltes&&ll(b.desEx)&&`${rg(b.desEx)} s entre exercicis`,F.voltes&&ll(b.des)&&`${rg(b.des)} s entre voltes`].filter(Boolean).join(' · ')};
 function text(fis,s,cx){return sequencia(s,fis).map(x=>x.t==='aigua'?`AIGUA: ${x.noms.join(', ')} · ${x.m} m`:`FÍSIC: ${x.bloc.n}\n${capBloc(x.bloc)}\n${x.bloc.items.map((i,n)=>{const l=Object.entries(i.ind||{}).map(([k])=>{const p=per(i,k),q=cx.nedador?.(k)||'';return p.no?`   ${q}: no el fa`:`   ${q}: ${dosi(p,x.bloc)||'la seva variant'}`});return[`${n+1}. ${cx.nom(i)}: ${dosi(i,x.bloc)||'dosi per escriure'}`,...l].join('\n')}).join('\n')}`).join('\n\n')}
 // Material per a tot el grup en un bloc: cada exercici és una estació si es fan alhora.
 function estacions(b,ned,inv,nom){if(!b.items.length)return null;const alhora=!['series','superserie'].includes(b.fmt),n=b.items.length;return M.estacions(b.items.map((i,k)=>({ex:i.ex,variant:i.variant,nom:nom(i),nedadors:alhora?Math.floor(ned/n)+(k<ned%n?1:0):ned})),inv)}
 // Proposta de sessió sencera: quin físic acompanya cada tipus d'aigua. Proposta de Claude del 31/12/2026, pendent de Nereu i de l'entrenador responsable.
 // Idea de fons: abans de l'aigua, preparar sense cansar; després, la força, quan ja no treu qualitat. Si l'aigua ja és molt exigent, el sec és curt i suau.
 // Potència, força màxima i hipertròfia no es proposen mai: les prescriu l'entrenador. Temps en minuts, orientatiu.
 const CONJUNT={
  AEL:{abans:['act'],despres:['fg','iso'],t:[6,18],per:'L\'aeròbic lleuger deixa lloc a la força general després de nedar.'},
  AEM:{abans:['act'],despres:['iso','tec'],t:[6,14],per:'Després de l\'aeròbic mitjà, tronc i control. La força més exigent, millor un dia lleuger.'},
  AEI:{abans:['act'],despres:['mob'],t:[6,8],per:'L\'aigua ja és exigent: el sec només prepara i ajuda a tornar a la calma.'},
  VO2:{abans:['act'],despres:['mob'],t:[6,8],per:'L\'aigua ja és exigent: el sec només prepara i ajuda a tornar a la calma.'},
  RP:{abans:['act'],despres:['mob'],t:[7,8],per:'Per nedar a ritme de prova convé arribar-hi fresc.'},
  VEL:{abans:['act'],despres:['fg','iso'],t:[8,16],per:'Primer la velocitat, amb el cos fresc, i la força després.'},
  TEC:{abans:['mob','tec'],despres:['iso'],t:[10,8],per:'Mobilitat i control en sec abans de buscar-los a l\'aigua.'},
  REC:{abans:[],despres:['mob'],t:[0,8],per:'Dia de recuperació: només mobilitat suau.'},
  FISIC:{abans:['act'],mig:['fg','fg','iso'],despres:['mob'],t:[8,8,25],per:'Preparar, treballar la força i acabar amb mobilitat.'}};
 // o: {comp: dies que falten per a una competició A, fora: exercicis que ja han sortit}. L: files del constructor. Tria exercicis i mai dosis.
 function conjunta(z,o,L,inv){const c=CONJUNT[z==='MIX'?'AEM':z]||CONJUNT.AEM,prop=o.comp!=null&&o.comp<=2,fets=new Set(o.fora||[]),usa=new Set(),blocs=[],perque=[prop?`Falten ${o.comp===1?'1 dia':o.comp+' dies'} per a una competició A: només activació i mobilitat.`:c.per];
  const net=L.filter(r=>!r.tanda&&r.dif<=2&&r.acc!=='prescriu'),munta=(n,pos,objs,min)=>{const os=objs.filter(k=>!prop||['act','mob'].includes(k));if(!os.length||!min)return;const un=[...new Set(os)],tria=ex=>C.proposa(net.filter(r=>!usa.has(r.ex)&&!(ex&&fets.has(r.ex))),{},min,inv,un).items;let l=tria(1);if(!l.length)l=tria(0);l=l.slice(0,n==='Força i tronc'?5:3);if(!l.length)return;l.forEach(i=>usa.add(i.ex));blocs.push({n,fmt:'series',int:'',pos,items:l.map(i=>({ex:i.ex,variant:i.variant||'',perfil:i.perfil,u:i.bio.dosi.u,per:i.bio.dosi.per,ser:null,q:null,des:null,resist:''}))})};
  munta('Activació',0,c.abans,c.t[0]);if(c.mig)munta('Força i tronc',null,c.mig,c.t[2]);munta(c.despres.includes('fg')?'Força i tronc':c.despres[0]==='mob'?'Mobilitat':'Tronc i control',null,c.despres,c.t[1]);return{blocs,perque}}
 const api={CONJUNT,conjunta,SUF,clau,esFis,cat,TIPUS,FMT,nou,teFis,tipus,sequencia,temps,durada,minuts,estimuls,aigua,avisos,objectius,per,pendent,dosi,capBloc,text,estacions};
 if(nod)module.exports=api;else root.FISIC=api;
})(typeof self!=='undefined'?self:this);
