// Del campionat a l'adaptació: prioritat i disponibilitat de cada nedador, com encaixa una proposta amb el pla, la cadena sencera d'un dia i què convé mirar quan alguna cosa canvia. Càlculs purs, provats a scripts/test-temporada.cjs.
// No canvia mai cap sessió confirmada, no redueix metres per una lletra i no proposa recuperar els que s'han perdut. Torna opcions; les aplica l'entrenador, una per una.
// Es desa dins del pla: p.ind[nedador] = {c:{competició:{p:'A'|'B'|'C'|'X', o:objectiu, i:indicador}}, no:[{de,fins,d:[0..6]}], ad:{dia:text}, pd:[{k:capacitat,d:dia}]}. Mai el motiu d'una absència.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,A=nod?require('./assist.js'):root.ASSIST,D=nod?require('./direccio.js'):root.DIRECCIO,P=nod?require('./plan.js'):root.PLAN,X=nod?require('./sessions.js'):root.SESSIONS;
 const CMP={prv:'Proves previstes',tec:'Objectiu tècnic',tac:'Objectiu tàctic',men:'Objectiu mental',ren:'Objectiu de rendiment',pre:'Preparació específica',afi:'Què has decidit sobre l’afinament',ana:'Què en traiem'},MAX={cmp:160,o:80,i:80,ad:160,rs:200},LL=['A','B','C','X'],curt=(t,n)=>String(t||'').trim().slice(0,n),CAPS=Object.keys(D.CAP);
 // D'on surt cada orientació que queda al registre. El pla en desa la clau: la versió i els límits són aquí.
 const FONAMENT={
  replan1:{t:'Replanificar una setmana',v:'1, 2/1/2027',font:'Criteri de Claude a partir de les directrius de l’entrenador responsable i de Nereu del 2/1/2027',estat:'Pendent de Nereu i de l’entrenador responsable',lim:'Compta zones i text de les sèries. No sap com està cada nedador ni si l’estímul és prou.'},
  cicles1:{t:'Moure cicles per un canvi de data o per la resposta del grup',v:'1, 2/1/2027',font:'Criteri de Claude a partir del dictamen de Nereu sobre el LAB v2.4 (2/1/2027)',estat:'Pendent de Nereu i de l’entrenador responsable',lim:'Només compta setmanes. No sap quant de temps necessita cada nedador ni si l’estímul és prou.'},
  absencia1:{t:'Una absència o una tornada',v:'1, 2/1/2027',font:'Criteri de Claude a partir del dictamen de Nereu sobre el planificador (2/1/2027)',estat:'Pendent de Nereu i de l’entrenador responsable',lim:'No sap per què falta ni com arriba. No estima cap càrrega perduda.'},
  ajust1:{t:'Ajustar la tasca següent',v:'1, 2/1/2027',font:'Criteri de Claude, lligat a les fitxes de Metodologia CNE',estat:'Pendent de Nereu i de l’entrenador responsable',lim:'Parteix d’una sola sessió. No demostra cap adaptació.'}};
 // ——— Prioritat i disponibilitat de cada nedador ———
 const prior=(p,id,k)=>{const q=k&&p.ind?.[k]?.c?.[id]?.p,g=p.pr?.[id]?.[0]||'';return q?{v:q,de:'n'}:{v:g,de:g?'g':''}};
 const perComp=(p,id,ks)=>{const o={A:[],B:[],C:[],X:[],'':[]};for(const k of ks)o[prior(p,id,k).v].push(k);return o};
 const neta=(p,k)=>{const q=p.ind?.[k];if(!q)return;for(const f of['c','ad'])if(q[f]&&!Object.keys(q[f]).length)delete q[f];if(!q.no?.length)delete q.no;if(!q.pd?.length)delete q.pd;if(!Object.keys(q).length)delete p.ind[k];if(!Object.keys(p.ind).length)delete p.ind};
 const ind=(p,k)=>{p.ind={...p.ind};return p.ind[k]={...p.ind[k]}};
 const diuL=v=>v==='X'?'no hi va':v||'sense prioritat';
 function posaComp(p,k,id,q,{nom='',per='',at}={}){const a=p.ind?.[k]?.c?.[id]||{},n={...a,...q},net={...(LL.includes(n.p)?{p:n.p}:{}),...(curt(n.o,MAX.o)?{o:curt(n.o,MAX.o)}:{}),...(curt(n.i,MAX.i)?{i:curt(n.i,MAX.i)}:{})};if(JSON.stringify(a)===JSON.stringify(net))return false;
  const abans=prior(p,id,k).v,y=ind(p,k);y.c={...y.c};if(Object.keys(net).length)y.c[id]=net;else delete y.c[id];neta(p,k);const ara=prior(p,id,k).v;if(abans!==ara)apunta(p,'n:'+k,`${nom||'Competició'}: de ${diuL(abans)} a ${diuL(ara)}`,{per,at});return true}
 const absent=(p,k,d)=>!!p.ind?.[k]?.no?.some(x=>x.de<=d&&d<=x.fins&&(!x.d?.length||x.d.includes(A.wd(d))));
 // Els dies d'una setmana que un nedador no pot venir. Substitueix els d'aquella setmana i no toca cap altra.
 function posaNo(p,k,mon,dies){const y=ind(p,k),fi=A.addDays(mon,6),l=[];for(const x of y.no||[]){if(x.fins<mon||x.de>fi){l.push(x);continue}if(x.de<mon)l.push({...x,fins:A.addDays(mon,-1)});if(x.fins>fi)l.push({...x,de:A.addDays(fi,1)})}if(dies.length)l.push({de:mon,fins:fi,d:[...new Set(dies)].sort()});y.no=l.sort((a,b)=>a.de<b.de?-1:1);neta(p,k)}
 const diesNo=(p,k,mon)=>[0,1,2,3,4,5,6].filter(n=>absent(p,k,A.addDays(mon,n)));
 function posaAd(p,k,d,t){const y=ind(p,k);y.ad={...y.ad};if(curt(t,MAX.ad))y.ad[d]=curt(t,MAX.ad);else delete y.ad[d];neta(p,k)}
 const adaptats=(p,d)=>Object.entries(p.ind||{}).filter(([,q])=>q.ad?.[d]).map(([k,q])=>({k,t:q.ad[d]}));
 // Objectius que esperen una ocasió millor, per nedador. Només la capacitat i des de quan.
 const pendents=(p,k)=>p.ind?.[k]?.pd||[];
 function posaPd(p,k,caps,d){const y=ind(p,k),l=(y.pd||[]).filter(x=>!caps.includes(x.k));y.pd=[...l,...caps.filter(c=>D.CAP[c]).map(c=>({k:c,d}))];neta(p,k)}
 function treuPd(p,k,c){if(!p.ind?.[k]?.pd)return;const y=ind(p,k);y.pd=y.pd.filter(x=>x.k!==c);neta(p,k)}
 // Què es busca a una competició, a més de la lletra: p.cmp[id]. L'anàlisi s'hi escriu després.
 const cmp=(p,id)=>p.cmp?.[id]||{};
 function posaCmp(p,id,q){const a=cmp(p,id),n={};for(const f in CMP){const t=curt(q[f]??a[f],MAX.cmp);if(t)n[f]=t}if(JSON.stringify(a)===JSON.stringify(n))return false;p.cmp={...p.cmp};if(Object.keys(n).length)p.cmp[id]=n;else delete p.cmp[id];if(!Object.keys(p.cmp).length)delete p.cmp;return true}
 // Les competicions d'un nedador, amb els dies que hi ha fins a la següent. Dir quants dies hi ha no és dir si són prou.
 const seves=(p,C,k,avui)=>{const l=C.filter(c=>c.e>=avui).map(c=>({c,pr:prior(p,c.id,k),o:p.ind?.[k]?.c?.[c.id]?.o||'',i:p.ind?.[k]?.c?.[c.id]?.i||'',dies:Math.max(0,P.diff(avui,c.d))})).filter(x=>x.pr.v!=='X');return l.map((x,n)=>({...x,seg:l[n+1]?P.diff(x.c.e,l[n+1].c.d):null}))};
 // ——— Registre ———
 function apunta(p,k,tx,{per='',f='',at=Date.now()}={}){p.dec=[...(p.dec||[]),{id:'d'+at.toString(36)+(p.dec?.length||0),at,k,tx:curt(tx,240),...(curt(per,160)?{per:curt(per,160)}:{}),...(FONAMENT[f]?{f}:{})}]}
 // ——— Què toca un dia que encara no té entrenament: surt del tipus i del títol previstos ———
 const ZC={AEL:['aer'],AEM:['aer'],AEI:['aer'],MIX:['aer'],VO2:['sos'],MRP:['sos'],RP:['rit'],VEL:['vel'],TEC:['efi'],REC:['rec'],FISIC:['for']},TXT=[['sor',/sortid/i],['vir',/viratg|arribad/i],['ond',/subaqu|ondula/i],['hid',/posici|fletxa|lliscament/i]],EXIG=['AEI','VO2','RP','MRP','VEL'];
 const previst=x=>{const s=new Set(ZC[x.z]||[]),t=x.t||'';for(const[k,re]of TXT)if(re.test(t))s.add(k);if(/t[eè]cnica/i.test(t))s.add('efi');if(/velocitat/i.test(t))s.add('vel');if(/for[cç]a/i.test(x.dry||''))s.add('for');if(/pot[eè]ncia|salts/i.test(x.dry||''))s.add('pot');return CAPS.filter(k=>s.has(k))};
 const capsDia=x=>['conf','fet'].includes(x.st)?x.l?.length?CAPS.filter(k=>{const t=D.toca(k,x.l);return t&&!t.no&&!t.pas}):[]:x.st==='pend'?previst(x):[];
 // ——— Encaix d'una proposta amb el que val per a aquell dia ———
 // Només compta el treball principal. El que surt de passada no fa que la proposta hi encaixi.
 function encaix(v,l){const f=q=>q.filter(k=>{const t=D.toca(k,l);return t&&!t.no&&!t.pas});return{cap:f(D.pri(v)),man:f(D.sos(v)),ajo:f(D.fora(v)),te:D.ESTATS.some(e=>v[e])}}
 const nom=k=>D.CAP[k].t,llista=l=>l.map(nom).join(', ');
 const diuEncaix=e=>!e.te?[['f','El pla no diu què es vol desenvolupar: no es pot dir si hi encaixa.']]:[e.cap.length&&['ok','Desenvolupa: '+llista(e.cap)],e.man.length&&['ok','Manté: '+llista(e.man)],e.ajo.length&&['av','Treballa una cosa que has ajornat: '+llista(e.ajo)],!e.cap.length&&!e.man.length&&!e.ajo.length&&['n','No toca cap prioritat de la setmana. Pot ser el que vols.']].filter(Boolean);
 // ——— L'ordre de les propostes (dictamen de Nereu sobre el planificador, 2/1/2027) ———
 // Set nivells, i cada un només desempata el de dalt. Que una sessió s'hagi fet fa poc no la fa pitjor: pot caldre repetir-la. La varietat és l'últim nivell.
 const JER=['Seguretat i compatibilitat','Objectiu principal','Progressió','Sessions del voltant','Prova i estil','Temps, material i espai','Varietat'];
 // x: {v, l: com a toca, e: estructura, f: classificació, com: comprovacions [{ok,n,t}], z: tipus del dia, dia: capacitats previstes, ot, hot: la proposta treballa l'objectiu triat, h: {d,i} última vegada d'aquesta estructura i resposta, st, ref, set: ja surt aquesta setmana, alguns}
 function jerarquia(x){const e=encaix(x.v||{},x.l||[]),ko=n=>(x.com||[]).filter(q=>!q.ok&&n.includes(q.n)),o=[],put=(p,t)=>o.push({n:JER[o.length],p,t}),h=x.h,C=k=>D.CAP[k].t.toLowerCase();
  const s1=ko(['Seguretat','Sortides','Tècnica']);put(-s1.length,s1.length?s1[0].t:'Res a dir amb el que se sap del grup');
  const dia=[...e.cap,...e.man].find(k=>(x.dia||[]).includes(k));put((x.hot?3:0)+(e.cap.length?2:0)+(dia?.5:0)+(!e.cap.length&&e.man.length?1:0)-(e.ajo.length?2:0)-(x.z&&x.f?.z&&x.f.z!==x.z&&x.f.z!=='MRP'?2:0),x.hot?'Treballa l’objectiu que has triat':e.cap.length?`Desenvolupa ${C(e.cap[0])}`:e.ajo.length?`Treballa ${C(e.ajo[0])}, que has ajornat`:e.man.length?`Manté ${C(e.man[0])}`:e.te?'No toca cap prioritat':'El pla no diu què es busca');
  put(h&&h.i&&h.d>1?1:0,!h?'No hi ha cap sessió anterior igual per comparar':!h.i?`Feta fa ${h.d} ${h.d===1?'dia':'dies'}, sense resposta apuntada`:h.i==='si'?`Fa ${h.d} dies es va veure: pots repetir-la i canviar una sola cosa`:`Fa ${h.d} dies ${h.i==='mig'?'es va veure a mitges':'no es va veure'}: repetir-la, o fer-la més fàcil, té sentit`);
  const s4=ko(['Setmana']);put(-(s4.length+(h?.d===1?1:0)),s4.length?s4[0].t:h?.d===1?'És la mateixa estructura que ahir':'Encaixa amb els dies del costat');
  const es=x.f&&x.st&&x.f.est===x.st,rf=x.f?.refs?.includes(x.ref);put((es?1:0)+(rf?1:0),[es&&'l’estil de la prova',rf&&'el ritme de la prova'].filter(Boolean).join(' i ')||'General, no específica d’una prova');
  const s6=ko(['Durada','Volum','Referència','Recuperació']);put(-s6.length-(x.alguns?.5:0),s6.length?s6[0].t:x.alguns?'El material va per torns':'Hi cap');
  put(x.set?-1:0,x.set?'Ja surt aquesta setmana':'No surt cap altre dia d’aquesta setmana');
  return{l:o,q:o.reduce((a,y)=>a*40+y.p,0)}}
 // ——— Competició → objectiu individual → … → adaptació ———
 // x: {comps:[{t,dies,pr}], ind:[{nom,t}], cad, v, ses:{t,st}, est:[{t,aca}], rs, dec}. Cada baula diu què hi ha o que falta. Cap no s'omple sola.
 function cami(x){const{v,cad}=x,nv=n=>cad.find(c=>c.n===n),o=[],q=(n,t,falta,mes={})=>o.push({n,t:t||falta,f:!t,...mes}),c=x.comps.find(y=>y.pr&&y.pr!=='X')||x.comps[0];
  const qd=n=>n===0?'avui':n===1?'demà':`d’aquí a ${n} dies`,ob=n=>{const y=nv(n);return y?.q.obj?`${y.nom}: ${y.q.obj}`:y?`${y.nom}, sense objectiu propi`:''};
  q('Competició',c&&`${c.t}${c.pr?`, ${c.pr} del grup`:''}, ${qd(c.dies)}`,'Cap competició dins del pla');
  q('Objectiu individual',x.ind.length?x.ind.slice(0,4).map(i=>`${i.nom}: ${i.t}`).join('. ')+(x.ind.length>4?`. I ${x.ind.length-4} més`:''):'','Cap nedador no en té per a aquesta competició',{k:'prio'});
  for(const[n,t]of[['m','Macrocicle'],['c','Mesocicle'],['s','Microcicle']])q(t,ob(n),'Fora del pla',{k:nv(n)?.k,f:!nv(n)?.q.obj});
  q('Sessió',x.ses?.t&&`${x.ses.t}${x.ses.st?` (${x.ses.st})`:''}`,'Encara sense entrenament');
  q('Estímul',x.est?.length?x.est.map(e=>e.t).join(', '):'','Encara no es pot dir',{aca:x.est?.[0]?.aca});
  q('Indicador',v.ind?.v,'Falta escriure què miraràs',{k:v.ind?.k||nv('s')?.k});
  q('Resposta observada',x.rs?`${RS[x.rs.i]?.t||'Resposta apuntada'}${x.rs.t?`: ${x.rs.t}`:''}`:'',x.ses?.fet?'Falta apuntar què has vist':'Després de la sessió');
  q('Adaptació potencial','','Pendent de contrast. Una sessió sola no la demostra');
  return o}
 // ——— Previst, proposta, confirmat, realitzat, resposta i ajust ———
 const RS={si:{t:'S’ha vist',aj:'Pots mantenir la tasca o fer-la una mica més difícil. Mira si es repeteix un altre dia abans de donar-ho per après.'},mig:{t:'S’ha vist a mitges',aj:'Repeteix-la igual abans de pujar. Mira què es perd primer: velocitat, posició o atenció.'},no:{t:'No s’ha vist',aj:'Prova-la més fàcil: un tram més curt, més descans o una sola consigna. Comprova abans si era la tasca, el dia o com s’ha explicat.'}};
 // x: {previst, prop, conf, fet:{no,m}, d, avui, rs, seg:[{d,t,st}]}
 function etapes(x){const r=x.rs,pas=x.d<=x.avui;return[['Previst',x.previst||'',!!x.previst],['Proposta',x.conf?'Ja triada':x.prop||'Encara no n’has demanat cap',!!(x.conf||x.prop)],['Confirmat',x.conf||'Encara no',!!x.conf],['Realitzat',x.fet?.no?'No es va fer':x.fet?x.fet.m!=null?x.fet.m.toLocaleString('ca')+' m':'Llista passada, sense metres':pas?'Sense llista: no se sap':'Encara no',!!x.fet],['Resposta',r?`${RS[r.i]?.t||''}${r.t?`${RS[r.i]?': ':''}${r.t}`:''}`:pas?'Sense apuntar':'Després de la sessió',!!r],['Ajust',r&&RS[r.i]?RS[r.i].aj:'Surt de la resposta',!!(r&&RS[r.i])]].map(([n,t,ok])=>({n,t,ok}))}
 // ——— Cinc coses que no són la mateixa ———
 // x: {ob, est, fet, rs, avui}. Cap no es dedueix de l'anterior.
 const concepte=x=>[['Objectiu planificat',x.ob||'Sense escriure',!!x.ob],['Estímul prescrit',x.est||'Encara no hi ha entrenament',!!x.est],['Treball executat',x.fet||'No consta',!!x.fet],['Resposta observada',x.rs||'Sense apuntar',!!x.rs],['Adaptació potencial','Pendent de contrast. Cal mirar-ho uns quants dies i en condicions semblants',false]].map(([n,t,ok])=>({n,t,ok}));
 // ——— Replanificar ———
 // x.pro: la tornada l'ha de valorar un professional. Llavors no es proposa cap tasca i no es desa res. x.n: nedadors del grup. x.comps: [{t,pr,d}].
 // x: {v, dies:[{d,st:'fet'|'conf'|'mig'|'pend'|'desc'|'comp',z,t,dry,l}], no:[dies que no hi és], qui:'' o nom, prio:{t,de,a,dies}|null, avui}
 // Torna {dies:[{…,caps,abs}], perd:[{k,tipus,d}], fora:[…], fix:[dies confirmats afectats], op:[{id,t,per,can:[{d,a,b}],…}], diu:[frases]}. Cap opció no s'aplica sola.
 const ZDE={sor:['VEL','Sortides i primers metres'],vir:['VEL','Viratges i arribades'],hid:['TEC','Posició del cos'],ond:['TEC','Subaquàtic i transicions'],aer:['AEM','Aeròbic mitjà'],vel:['VEL','Velocitat curta'],sos:['VO2','VO₂, sèries de 100'],rit:['RP','Ritme de prova trencat'],efi:['TEC','Tècnica']};
 function replanifica(x){const abs=new Set(x.no||[]),dies=x.dies.map(y=>({...y,caps:capsDia(y),abs:abs.has(y.d)})),v=x.v,pri=D.pri(v),man=D.sos(v),ajo=D.fora(v),vol=[...pri,...man].filter(k=>!D.CAP[k].cap),on=(k,l)=>l.filter(y=>y.caps.includes(k)),op=[],diu=[],un=!!x.qui,lliure=y=>y.st==='pend'&&!y.abs&&!y.caps.some(k=>vol.includes(k));
  if(x.pro)return{dies,perd:[],sol:[],buits:[],fix:[],fets:0,op:[{id:'res',n:0,caps:[],can:[],t:'Espera la valoració',per:'L’app no proposa cap tasca. Quan us diguin què pot fer, escriu-li una tasca sense dir-ne el motiu.'}],diu:['Torna quan qui l’ha de valorar us digui què pot fer. No cal que t’expliquin res més, i aquí no s’apunta.']};
  const te=dies.filter(y=>!['desc','comp'].includes(y.st)),perd=vol.map(k=>({k,tipus:pri.includes(k)?'cap':'man',d:on(k,te).filter(y=>y.abs).map(y=>y.d),q:on(k,te).filter(y=>!y.abs).map(y=>y.d)})).filter(y=>y.d.length),buits=vol.filter(k=>!on(k,te).length),sol=perd.filter(y=>!y.q.length).map(y=>y.k);
  const ex=(l,d)=>{const i=l.findIndex(y=>y.d===d),e=y=>y&&!['desc','comp'].includes(y.st)&&!y.abs&&EXIG.includes(y.z);return e(l[i])&&(e(l[i-1])&&P.diff(l[i-1].d,d)===1||e(l[i+1])&&P.diff(d,l[i+1].d)===1)},costat=(l,ds)=>ds.some(d=>ex(l,d)&&!ex(dies,d));
  const canvia=(a,b)=>dies.map(y=>y.d===a.d?{...y,z:b.z,t:b.t,dry:b.dry}:y.d===b.d?{...y,z:a.z,t:a.t,dry:a.dry}:y);
  const prop=(d,z)=>{const c=(x.comps||[]).find(c=>{const n=P.diff(d,c.d);return n>=0&&n<=2});return c&&EXIG.includes(z)?`Quedaria un treball exigent ${P.diff(d,c.d)===0?'el mateix dia':P.diff(d,c.d)===1?'el dia abans':'dos dies abans'} de ${c.t}.`:''};
  // 1. El que es perd es pot canviar de dia, si cap dels dos dies no està confirmat i el canvi no fa perdre una altra prioritat.
  const ng=x.n>1?x.n-1:0,toquen=(a,b,k)=>[...new Set([...a.caps,...b.caps])].filter(q=>q!==k&&vol.includes(q));
  for(const k of sol){if(op.some(o=>o.id==='canvia'&&o.caps.includes(k)))continue;const de=on(k,te).filter(y=>y.abs&&y.st==='pend')[0];if(!de)continue;const cap=te.filter(y=>y.st==='pend'&&!y.abs&&y.d>=x.avui&&!y.caps.some(q=>pri.includes(q)&&!on(q,te).some(w=>w!==y&&!w.abs)));const puntua=y=>(y.caps.some(q=>man.includes(q)&&!on(q,te).some(w=>w!==y&&!w.abs))?4:0)+(costat(canvia(de,y),[y.d,de.d])?2:0),b=cap.sort((a,c)=>puntua(a)-puntua(c)||(a.d<c.d?-1:1))[0];if(!b)continue;
   op.push({id:'canvia',a:de.d,b:b.d,caps:de.caps.filter(q=>sol.includes(q)),t:'Canvia dos dies de lloc',grup:1,can:[{d:de.d,a:de.t,b:b.t},{d:b.d,a:b.t,b:de.t}],av:[prop(b.d,de.z),costat(canvia(de,b),[b.d,de.d])&&'Quedaria un dia exigent al costat d’un altre. Mira si us va bé.'].filter(Boolean).join(' '),per:`${nom(k)} passa a un dia que ${un?x.qui+' hi és':'hi ha entrenament'}. ${toquen(de,b,k).length?`També canvia de dia: ${llista(toquen(de,b,k)).toLowerCase()}. `:''}${un?`El canvi és per a tot el grup${ng?`, també per als altres ${ng}`:''}. Els metres de la setmana no canvien.`:'Els metres del dia sense entrenament no es reparteixen entre els altres.'}`})}
  // 2. Només per a ell: una adaptació escrita un dia que hi és.
  if(un)for(const k of sol){const b=te.filter(y=>!y.abs&&y.d>=x.avui&&['pend','mig','conf'].includes(y.st)).sort((a,c)=>(a.caps.some(q=>pri.includes(q))-c.caps.some(q=>pri.includes(q)))||(a.d<c.d?-1:1))[0];if(b)op.push({id:'ind',b:b.d,caps:[k],t:`Adapta ${b.d>[...abs].sort().at(-1)?'una sessió posterior':'una altra sessió'}, només per a ${x.qui}`,can:[],text:`${nom(k)}: un tros curt, en lloc d’una part del que fa el grup`,per:'La sessió del grup no es toca. En lloc de, i no a més de: que no surti amb més feina que els altres.'})}
  // 2b. El primer dia que torna, i el que pot esperar.
  if(un&&abs.size){const u=[...abs].sort().at(-1),b=te.filter(y=>!y.abs&&y.d>u&&y.d>=x.avui&&['pend','mig','conf'].includes(y.st))[0];if(b)op.push({id:'torna',b:b.d,caps:[],t:'Un primer dia més fàcil quan torni',can:[],text:'Tornada: la primera part amb el grup i menys repeticions al principal. Mira com va abans de seguir',per:'Només si creus que cal. Si ha faltat poc, potser no fa falta. Els altres fan la sessió sencera.'});
   if(sol.length)op.push({id:'pendent',caps:sol,t:`Deixa-ho pendent per a ${x.qui}`,can:[],per:`${llista(sol)}: queda apuntat a la seva fitxa fins que hi hagi una ocasió bona. No s’afegeix a cap dia.`})}
  // 3. Una prioritat que no surt enlloc i un dia pendent que no en treballa cap.
  const nova=x.prio?.a==='A'&&!x.qui&&!vol.includes('rit')&&!on('rit',te).length?['rit']:[],sobra=y=>y.st==='pend'&&!y.abs&&y.caps.filter(q=>vol.includes(q)).every(q=>on(q,te).some(w=>w!==y&&!w.abs));
  for(const k of[...buits,...nova]){if(!ZDE[k])continue;const L=te.filter(y=>y.z!=='FISIC'&&y.d>=x.avui&&!op.some(o=>o.can.some(c=>c.d===y.d))),[z,t]=ZDE[k],amb=b=>dies.map(y=>y===b?{...y,z,t}:y),b=L.filter(lliure)[0]||L.filter(sobra).sort((a,c)=>costat(amb(a),[a.d])-costat(amb(c),[c.d]))[0];if(!b)continue;const l=dies.map(y=>y===b?{...y,z,t}:y);op.push({id:'dia',b:b.d,z,nt:t,caps:[k],t:`Un dia per a ${nom(k).toLowerCase()}`,grup:1,repren:ajo.includes(k)?1:0,can:[{d:b.d,a:b.t,b:t}],av:[prop(b.d,z),costat(l,[b.d])&&'Quedaria un dia exigent al costat d’un altre. Mira si us va bé.'].filter(Boolean).join(' '),per:[ajo.includes(k)?'El pla ho tenia ajornat: aquesta setmana deixa d’estar-ho.':nova.includes(k)?'La setmana no en té cap.':'És una prioritat i ara no surt cap dia.',lliure(b)?'Aquell dia no en treballa cap.':'El que es feia aquell dia surt també un altre dia.',nova.includes(k)?'És una possibilitat, no una conseqüència de la lletra.':''].filter(Boolean).join(' ')})}
  // 4. Ajornar també és decidir.
  if(!un)for(const k of sol.length?sol:buits)op.push({id:'ajorna',caps:[k],t:`Ajorna ${nom(k).toLowerCase()} aquesta setmana`,can:[],per:'Queda escrit que no hi és a posta. La setmana vinent torna a manar el cicle.'});
  op.push({id:'res',caps:[],t:'Deixa la setmana com està',can:[],per:sol.length?`${un?x.qui+' es perdrà':'Es perdrà'} ${llista(sol).toLowerCase()} aquesta setmana. Una setmana sense un estímul no obliga a recuperar-lo.`:x.prio?'Canviar una lletra no obliga a canviar cap entrenament.':'El que busques ja surt algun dia.'});
  if(abs.size){const u=[...abs].sort().at(-1),c=(x.comps||[]).filter(c=>c.d>=u&&P.diff(u,c.d)<=14).sort((a,b)=>a.d<b.d?-1:1)[0];if(c)diu.push(`${c.t} és ${P.diff(u,c.d)===0?'el mateix dia':P.diff(u,c.d)===1?'l’endemà':`${P.diff(u,c.d)} dies després`}. Mira si el que proposis hi encaixa abans de moure res.`);diu.push('Els metres que no es facin no es recuperen.')}
  // Què diuen les dades, sense treure'n conclusions.
  if(x.prio){const q=x.prio;diu.push(`${q.t}: ${q.dies===0?'és avui':`falten ${q.dies} dies`}${q.setm>0?` i queden ${q.setm} ${q.setm===1?'setmana':'setmanes'} de pla abans`:''}.`);if(q.a==='A')diu.push('Posar-hi una A no baixa els quilòmetres de cap setmana. Si vols afinar, ho decideixes a la competició.');if(q.afi)diu.push(q.afi==='heretat'?'Aquest pla té una reducció de metres que l’app hi va posar sola. Si deixa de ser A, no compta: revisa-la a la competició.':'Ja hi ha un afinament escrit per a aquesta competició. No canvia amb la lletra: mira si encara et serveix.');if(q.conf)diu.push(`${q.conf===1?'1 dia confirmat':q.conf+' dies confirmats'} d’aquí a la competició. No es toquen: mira si encara et serveixen.`)}
  for(const y of perd)if(y.q.length)diu.push(`${nom(y.k)}: ${un?'se’n perd':'es perd'} ${y.d.length===1?'un dia':y.d.length+' dies'}, però encara surt ${y.q.length===1?'un altre dia':y.q.length+' dies més'}.`);
  const fix=dies.filter(y=>y.abs&&['conf','mig'].includes(y.st)).map(y=>y.d);
  return{dies,perd,sol,buits,fix,op:op.map((o,n)=>({...o,n})),diu,fets:dies.filter(y=>['conf','mig','fet'].includes(y.st)).length}}
 // Aplica una opció. Torna fals si algun dels dies que tocaria ja no està pendent.
 // ef: {dia:{t,z,dry,m,r,ty}} tal com es veuen ara. pend: dia → encara és pendent?
 // v: el que val ara per a la setmana. Un camp escrit a la setmana tapa el del cicle sencer, i per això s'hi escriu la llista completa.
 function aplica(p,o,{ef,pend,mon,v={},k='',per='',at}){const val=f=>v[f]?.v||[];const toc=o.can.map(c=>c.d);if(toc.some(d=>!pend(d)||p.days[d]?.ses))return false;
  const posa=(d,q)=>{const y={...p.days[d]};for(const f of['t','z','dry','m','r'])if(q[f]!=null)y[f]=q[f];if(q.ty)y.ty=q.ty;else delete y.ty;delete y.lib;p.days[d]=y};
  if(o.id==='canvia'){const a={...ef[o.a]},b={...ef[o.b]};posa(o.a,b);posa(o.b,a)}
  else if(o.id==='dia'){const y={...p.days[o.b]};y.t=o.nt;y.z=o.z==='VEL'||o.z==='TEC'?({VEL:'RP',TEC:'AEL'})[o.z]:o.z;y.ty=o.z;delete y.r;delete y.lib;p.days[o.b]=y;if(o.repren){const c='s:'+mon,q=D.llegeix(p,c);D.posa(p,c,{...q,cap:[...new Set([...val('cap'),...(q.cap||[]),...o.caps])],ajo:val('ajo').filter(f=>!o.caps.includes(f)),...(per?{jus:per}:{})},per,at)}}
  else if(o.id==='pendent')posaPd(p,k,o.caps,mon);
  else if(['ind','torna'].includes(o.id))posaAd(p,k,o.b,o.text);
  else if(o.id==='ajorna'){const c='s:'+mon,q=D.llegeix(p,c),n={...q,...(per?{jus:per}:{}),ajo:[...new Set([...val('ajo'),...(q.ajo||[]),...o.caps])]};for(const f of D.ESTATS)if(f!=='ajo'&&n[f])n[f]=n[f].filter(y=>!o.caps.includes(y));if(!D.posa(p,c,n,per,at).length)return false}
  const ds=o.can.map(c=>`${c.d.split('-').reverse().slice(0,2).join('/')}: ${c.a} → ${c.b}`).join('. ');apunta(p,'s:'+mon,`${o.t}${ds?`. ${ds}`:['ind','torna'].includes(o.id)?`. ${o.b.split('-').reverse().slice(0,2).join('/')}`:''}`,{per,f:['torna','pendent'].includes(o.id)?'absencia1':'replan1',at});return true}
 const api={CMP,cmp,posaCmp,pendents,posaPd,treuPd,JER,jerarquia,concepte,MAX,FONAMENT,RS,prior,perComp,posaComp,absent,posaNo,diesNo,posaAd,adaptats,seves,apunta,previst,capsDia,encaix,diuEncaix,cami,etapes,replanifica,aplica,nom};
 if(nod)module.exports=api;else root.TEMPORADA=api;
})(typeof self!=='undefined'?self:this);
