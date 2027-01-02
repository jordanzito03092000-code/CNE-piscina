// El fil de la temporada: què es busca a cada nivell (temporada, macrocicle, cicle, setmana), què n'hereta cada sessió i per què es planteja avui. Càlculs purs, provats a scripts/test-direccio.cjs.
// No crea cap sessió, no canvia cap càrrega i no imposa cap model de periodització. Cada frase diu d'on surt: ho ha escrit l'entrenador, s'ha comptat del que hi ha posat, és de l'Acadèmia, o falta.
// Es desa dins del pla: p.marc = {t:{…}, m:{índex del macrocicle:{…}}, s:{dilluns:{…}}}, el del cicle a p.m[].marc i les decisions, que només creixen, a p.dec.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,A=nod?require('./assist.js'):root.ASSIST,F=nod?require('./fisic.js'):root.FISIC,ET=nod?require('./etapes.js'):root.ETAPES,coach=()=>nod?require('./unitats-entrenador-7.js'):root.UNITATS_COACH;
 // Les capacitats són els objectius de cicle que va proposar Nereu el 29/12/2026 (CRITERIS.md, «Pendent d'aprovar»).
 // z: zones escrites que hi tenen relació; h: habilitats que surten del text de les sèries. La zona diu què es demana, no què hi respon el cos.
 // aca: fitxes de l'Acadèmia, [què hi trobaràs, unitat|fitxa]. La primera és la principal. ada i les relacions: textos de Claude, pendents de Nereu i de l'entrenador responsable.
 const CAP={
  aer:{t:'Desenvolupament aeròbic',z:['AEL','AEM','AEI'],aca:[['Què és i com es diferencia de sostenir','energia|aerobic'],['Volum, intensitat i com pugen','pla|carrega']],ada:'Menys repeticions o una sortida més còmoda abans que nedar malament. Si cal, parteix la sèrie en dos blocs.',stop:'Si la postura es desfà i no torna amb el descans previst, retalla la sèrie. Acabar els metres no és l’objectiu.'},
  vel:{t:'Velocitat pura',z:['VEL'],aca:[['Velocitat, potència i reclutament','energia|neuromuscular'],['En què es diferencia del ritme de prova i de sostenir','energia|ritmes']],ada:'Menys repeticions i el mateix descans. Si la velocitat cau o el gest es desordena, s’acaba aquí.',stop:'Quan cau la velocitat o el gest es desordena, s’ha acabat. Més repeticions ja són una altra feina.'},
  sos:{t:'Sosteniment de la velocitat',z:['VO2'],mrp:1,aca:[['Velocitat pura, ritme de prova i sostenir','energia|ritmes'],['Fatiga: el que veus i el que suposes','energia|fatiga']],ada:'Retalla la distància o parteix-la abans de baixar la qualitat. Mira què es perd primer: velocitat, freqüència o posició.',stop:'Si es perd la forma del tot, parteix la distància o atura la sèrie. Aguantar per aguantar no ensenya res.'},
  rit:{t:'Ritme específic de prova',z:['RP'],aca:[['Què entrena el ritme de prova','energia|ritmes'],['Segons la prova i el moment','pla|prova'],['Per què la tècnica canvia amb la velocitat','aigua|ritmes']],ada:'Ritme de cada nedador, no el del carril. Si no l’aguanta, trams més curts o més descans.',stop:'Si no poden fer el ritme ni amb trams més curts, avui no toca: canvia l’objectiu i apunta-ho.'},
  efi:{t:'Eficiència tècnica',z:['TEC'],h:['Braçada','Respiració','Coordinació'],aca:[['Eficiència i economia no són el mateix','aigua|eficiencia'],['Economia del nedar','energia|economia'],['Corregir fent que ho trobi','aprendre|corregir']],ada:'Una sola consigna. Si no surt, canvia la tasca abans d’afegir-hi paraules.',stop:'Si després d’uns intents no surt, canvia la tasca. Si surt sola, puja una mica el ritme.'},
  sor:{t:'Sortides',h:['Sortides'],aca:[['La sortida','aigua|sortida'],['L’impuls: quant i cap on','aigua|impuls']],ada:'Poques i senceres, d’un en un. Qui encara no domina la sortida del podi, des de la paret.',stop:'Si la sortida no és segura o l’impuls ja no és el mateix, atura-ho.'},
  vir:{t:'Viratges i arribades',h:['Viratges','Arribades'],aca:[['Els viratges','aigua|viratge'],['L’impuls: quant i cap on','aigua|impuls']],ada:'Canvia la velocitat d’aproximació o fes només una part del viratge.',stop:'Si arriben cansats a la paret, hi entren malament o es fan nosa, atura-ho.'},
  hid:{t:'Posicionament hidrodinàmic',h:['Posició del cos'],aca:[['Alineació i resistència','aigua|posicio'],['Cada cos neda a la seva manera','aigua|individual']],ada:'Trams curts i una sola cosa per notar. Cada cos sura diferent.',stop:'Si busquen la posició amb tensió, canvia la tasca.'},
  ond:{t:'Ondulació subaquàtica',h:['Subaquàtic'],aca:[['Ondulació sota l’aigua','aigua|ondulacio']],ada:'Menys ondulacions i respiració lliure entre repeticions. Cadascú, la distància que controla.',stop:'Si busquen aguantar l’aire o surten sense velocitat, atura-ho.'},
  for:{t:'Força',f:['fg','fm','hip','fr','iso'],aca:[['Força general','forca|fg'],['Físic i aigua en un sol pla','pla|combinar']],ada:'La variant que cadascú controla, abans que més resistència.',stop:'Si es perd la tècnica o apareix dolor, atura l’exercici. No el canviïs per un de més dur.'},
  pot:{t:'Potència',f:['pot'],aca:[['Potència','forca|pot'],['En què es diferencia de la força màxima','forca|fm']],ada:'Menys repeticions o una versió més senzilla, amb el mateix descans.',stop:'Quan ja no surt ràpid i net, s’ha acabat.'},
  rec:{t:'Recuperació i afinament',z:['REC'],aca:[['Recuperar: repeticions, sessions i competicions','energia|recuperacio'],['Afinar abans de competir','pla|afinar']],ada:'L’ajust és individual. Pregunta com arriben i mira com neden abans de decidir.',stop:'Si els costa encara que sigui fluix, acaba abans.'},
  int:{t:'Desenvolupament integral',cap:1,aca:[['Pensar en molts anys','pla|llarg'],['Els quatre estils, any rere any','pla|estils']],ada:'Dona a cadascú un repte que pugui entendre i provar.',stop:'Si ningú no entén el repte, simplifica’l.'}};
 const HAB={Crol:'aigua|crol',Esquena:'aigua|esquena',Braça:'aigua|brasa',Papallona:'aigua|papallona','Posició del cos':'aigua|posicio',Respiració:'aigua|continuitat',Braçada:'aigua|mans',Coordinació:'aigua|coordinacio',Sortides:'aigua|sortida',Viratges:'aigua|viratge',Subaquàtic:'aigua|ondulacio',Arribades:'aigua|arribada','Control del ritme':'aigua|frequencia'};
 const con=(t,x)=>['Com podria arribar '+t,'aigua|con-'+x];
 const FIS={
  fg:{t:'Força general',aca:[['Què és i com es desenvolupa','forca|fg'],con('a la sortida','sortida'),con('al viratge','viratge')]},
  pot:{t:'Potència',aca:[['Què és i com es desenvolupa','forca|pot'],['En què es diferencia de la força màxima','forca|fm'],con('a la sortida','sortida'),con('al viratge','viratge')]},
  fm:{t:'Força màxima',aca:[['Què és i què demana abans','forca|fm'],['En què es diferencia de la potència','forca|pot'],con('a la sortida','sortida')]},
  hip:{t:'Hipertròfia',aca:[['Quan té sentit i quan no','forca|hip']]},
  fr:{t:'Força-resistència',aca:[['Què és i com es desenvolupa','forca|fr']]},
  iso:{t:'Estabilitat',aca:[['Què és i com es desenvolupa','forca|iso'],con('a la línia del cos','fletxa')]},
  tec:{t:'Coordinació i aprenentatge tècnic',aca:[['Coordinació','forca|coor'],['Adquirir, consolidar i automatitzar','aprendre|etapes']]},
  mob:{t:'Mobilitat',aca:[['Què és i com es desenvolupa','forca|mob']]},
  flex:{t:'Flexibilitat',aca:[['Què és i quan és pertinent','forca|flex']]},
  act:{t:'Activació',aca:[['Mobilitat activa','forca|mob']]}};
 const MEN={concentracio:'Concentració',objectius:'Objectius propis',rutina:'Rutina abans de la prova',nervis:'Nervis',visualitzar:'Visualització',errors:'Errors i frustració',confianca:'Confiança',dialeg:'Autodiàleg',motivacio:'Motivació i autonomia',equip:'Cohesió d’equip'};
 // Cap plantejament és millor que un altre per si sol. Qui el tria n'escriu el motiu.
 const MOD={gradual:'De general a específic',inversa:'Inversa',blocs:'Per blocs',ondulant:'Ondulant',mixt:'Mixt',habilitats:'Per habilitats',altre:'Un altre'};
 // Sis dimensions per mirar el pla. Serveixen per triar objectius i proposar contingut. No es puntuen ni s'ordenen.
 const DIM=[['Fisiològica',{cap:['aer','vel','sos','rit','rec']},'Quins esforços demanes i quant descans hi ha entremig.'],['Biomecànica',{cap:['hid','ond','efi']},'Com avança el cos i què el frena.'],['Tècnica',{cap:['sor','vir'],hab:1},'Quins gestos aprenen i en quina etapa són.'],['Física',{cap:['for','pot'],fis:1},'Què es desenvolupa en sec, amb pla propi.'],['Tàctica',{cap:[],tac:1},'Com neden la cursa i com la reparteixen.'],['Mental i educativa',{cap:['int'],men:1},'Què aprenen a fer sols i com viuen entrenar i competir.']];
 // De l'objectiu d'una sessió (shared/fisic.js) a la capacitat.
 const DE_OB={AEL:'aer',AEM:'aer',AEI:'aer',VO2:'sos',MRP:'sos',RP:'rit',VEL:'vel',TEC:'efi',SOR:'vir',REC:'rec'};
 // Tàctica: com es neda la cursa. No hi ha cap repartiment bo per a tothom.
 const TAC={surt:'Com surt',parcials:'Com reparteix la cursa',final:'Com acaba',canvis:'Canvis d’estil',relleu:'Presa de relleu',rival:'Nedar al costat d’altres'};
 // Els set estats d'una capacitat (dictamen de Nereu sobre el planificador, 2/1/2027). El setè és no dir-ne res: «No definit».
 const EST={cap:'Desenvolupar',con:'Consolidar',man:'Mantenir',ava:'Avaluar',red:'Reduir temporalment',ajo:'Ajornar'},ESTATS=Object.keys(EST);
 const NIV={t:'Temporada',m:'Macrocicle',c:'Cicle',s:'Setmana'},CAMPS={obj:'Objectiu principal',sec:'Objectius secundaris',cap:'Capacitats prioritàries',con:'Es consolida',man:'Estímuls que es mantenen',ava:'S’avalua',red:'Es redueix temporalment',ajo:'S’ajorna',ajop:'Per què i fins quan es redueix o s’ajorna',jus:'Per què canvia el que diu el nivell de dalt',hab:'Habilitats tècniques',eta:'Etapa de cada habilitat',tac:'Tàctica',fis:'Preparació física',men:'Preparació mental',comp:'Competicions',ind:'Indicador',rev:'Data de revisió',crit:'Criteri de revisió',mod:'Plantejament',modp:'Per què aquest plantejament'};
 const MAX={obj:120,sec:200,ind:160,crit:160,ajop:120,jus:100,modp:200,per:160,nota:200},LLISTES=[...ESTATS,'hab','tac','fis','men','comp'];
 const val={...Object.fromEntries(ESTATS.map(f=>[f,k=>!!CAP[k]])),tac:k=>!!TAC[k],hab:k=>!!HAB[k],fis:k=>!!FIS[k],men:k=>!!MEN[k],comp:k=>typeof k==='string'},buit=v=>v==null||v===''||typeof v==='object'&&!Object.keys(v).length;
 // Només camps coneguts, sense buits i amb la mida limitada: el pla sencer ha de cabre en una fila.
 const neteja=q=>{const o={};for(const k in CAMPS){let v=q?.[k];if(LLISTES.includes(k))v=Array.isArray(v)?[...new Set(v)].filter(val[k]):[];else if(k==='eta')v=ET.neteja(v);else if(k==='mod')v=MOD[v]?v:'';else if(k==='rev')v=/^\d{4}-\d\d-\d\d$/.test(v||'')?v:'';else v=String(v??'').trim().slice(0,MAX[k]);if(!buit(v))o[k]=v}const vist=new Set();for(const f of ESTATS)if(o[f]){o[f]=o[f].filter(k=>!vist.has(k)&&vist.add(k));if(!o[f].length)delete o[f]}return o};
 // ——— Nivells. Claus: «t», «m0», «c:id», «s:dilluns» ———
 const clau=k=>{const s=String(k||''),r=s.match(/^m(\d+)$/);return s==='t'?{n:'t'}:r?{n:'m',id:+r[1]}:/^[cs]:./.test(s)?{n:s[0],id:s.slice(2)}:null};
 const cicle=(p,id)=>p.m.find(x=>x.id===id);
 const llegeix=(p,k)=>{const q=clau(k);if(!q)return{};if(q.n==='c'){const x=cicle(p,q.id);return x?{...x.marc,...(x.goal?{obj:x.goal}:{})}:{}}return(q.n==='t'?p.marc?.t:p.marc?.[q.n]?.[q.id])||{}};
 // Desa un nivell i apunta la decisió: què deia abans i què diu ara, i el motiu si l'entrenador l'escriu. Torna els camps canviats.
 function posa(p,k,q,per='',at=Date.now()){const c=clau(k);if(!c||c.n==='c'&&!cicle(p,c.id))return[];const a=llegeix(p,k),n=neteja(q),canvis=Object.keys(CAMPS).filter(f=>JSON.stringify(a[f]??null)!==JSON.stringify(n[f]??null));if(!canvis.length)return[];
  if(c.n==='c'){const x=cicle(p,c.id),{obj,...r}=n;x.goal=obj||'';if(Object.keys(r).length)x.marc=r;else delete x.marc}
  else{p.marc={...p.marc};const teal=Object.keys(n).length;if(c.n==='t'){if(teal)p.marc.t=n;else delete p.marc.t}else{const o={...p.marc[c.n]};if(teal)o[c.id]=n;else delete o[c.id];if(Object.keys(o).length)p.marc[c.n]=o;else delete p.marc[c.n]}if(!Object.keys(p.marc).length)delete p.marc}
  const tr=o=>Object.fromEntries(canvis.filter(f=>o[f]!=null).map(f=>[f,o[f]])),mot=String(per||'').trim().slice(0,MAX.per);
  p.dec=[...(p.dec||[]),{id:'d'+at.toString(36)+(p.dec?.length||0),at,k,abans:tr(a),ara:tr(n),...(mot?{per:mot}:{})}];return canvis}
 // En refer els cicles, un macrocicle només conserva el seu objectiu si continua al mateix lloc i amb el mateix nom.
 function refets(p,abans){const o=p.marc?.m;if(!o)return;const n=Object.fromEntries(Object.entries(o).filter(([i])=>abans[i]!=null&&p.macs[i]===abans[i]));p.marc={...p.marc,m:n};if(!Object.keys(n).length)delete p.marc.m;if(!Object.keys(p.marc).length)delete p.marc}
 // La cadena d'una setmana, de més general a més concret. W: PLAN.weeks.
 const cadena=(p,W,i)=>{const w=W[i];if(!w)return[];return[['t','Temporada'],['m'+w.m.mac,p.macs[w.m.mac]],['c:'+w.m.id,w.m.name],['s:'+w.mon,`Setmana ${w.j+1} de ${w.m.w}`]].map(([k,nom])=>({k,n:clau(k).n,nom,q:llegeix(p,k)}))};
 // El que val per a la setmana: a cada camp mana el nivell més concret que en diu alguna cosa. de: d'on surt. Mai es copia avall.
 const vigent=l=>{const o={};for(const f in CAMPS)for(const x of l)if(!buit(x.q[f]))o[f]={v:x.q[f],de:x.n,nom:x.nom,k:x.k};return sol(o)};
 // Una capacitat té un sol estat. Mana el nivell més concret que en parla.
 const ORD=['t','m','c','s'],sol=o=>{const on={};for(const f of ESTATS)for(const k of o[f]?.v||[]){const n=ORD.indexOf(o[f].de);if(!on[k]||n>on[k].n)on[k]={f,n}}for(const f of ESTATS)if(o[f]){const v=o[f].v.filter(k=>on[k].f===f);if(v.length)o[f]={...o[f],v};else delete o[f]}return o};
 // El que es vol fer créixer, el que s'aguanta i el que es deixa, per als càlculs que només en volen saber això.
 const pri=v=>[...(v.cap?.v||[]),...(v.con?.v||[])],sos=v=>[...(v.man?.v||[]),...(v.ava?.v||[]),...(v.red?.v||[])],fora=v=>[...(v.ajo?.v||[])];
 const estat=(v,k)=>ESTATS.find(f=>v[f]?.v.includes(k))||'';
 // Un nivell concret pot matisar el de dalt. El contradiu quan fa créixer el que dalt es deixa, o deixa el que dalt es vol fer créixer. L'app ho diu i demana per què; no ho impedeix.
 const XOC={cap:['red','ajo'],con:['ajo'],man:['ajo'],red:['cap'],ajo:['cap','con']};
 const contradiu=(dalt,q)=>{const o=[];for(const f of ESTATS)for(const k of q[f]||[]){const d=estat(dalt,k);if(XOC[d]?.includes(f))o.push({k,dalt:d,ara:f,de:dalt[d].de})}return o};
 // Totes les contradiccions d'una cadena: nivell, què diu a dalt, què diu ell i si hi ha escrit per què.
 const xocs=l=>l.flatMap((x,n)=>n?contradiu(vigent(l.slice(0,n)),x.q).map(y=>({...y,nom:x.nom,n:x.n,key:x.k,jus:x.q.jus||''})):[]);
 // Dates d'un nivell, per saber quines competicions hi cauen.
 const dates=(p,W,k)=>{const c=clau(k),l=!c?[]:c.n==='t'?W:c.n==='m'?W.filter(w=>w.m.mac===c.id):c.n==='c'?W.filter(w=>w.m.id===c.id):W.filter(w=>w.mon===c.id);return l.length?[l[0].mon,A.addDays(l.at(-1).mon,6)]:null};
 // ——— Què toca una sessió ———
 // l: [{c: SESSIONS.classifica(aigua) o null, f: [[perfil, minuts]] de FISIC.estimuls}]. Compta el que hi ha escrit. No diu si és prou ni si funcionarà.
 // Mana el bloc principal. El que només surt a l'escalfament, a la tècnica o al complement és «de passada» (pas): hi és, però no fa que la sessió sigui d'allò.
 function toca(k,l){const q=CAP[k];if(!q)return null;if(q.cap)return{no:1};let m=0,tot=0,min=0,ex=0;const h=new Set(),hp=new Set();let mrp=0;for(const{c,f}of l){if(c){const zp=c.prz||c.zones,de=z=>(q.z||[]).reduce((s,x)=>s+(z[x]||0),0);m=Math.max(m,de(zp));tot=Math.max(tot,de(c.zones));for(const x of q.h||[]){if((c.prh||c.hab).includes(x))h.add(x);else if(c.hab.includes(x))hp.add(x)}if(q.mrp&&c.mrp)mrp=1;if(k==='vel'&&c.ex!=null)ex=Math.max(ex,c.ex)}min=Math.max(min,(f||[]).filter(([p])=>q.f?.includes(p)).reduce((s,x)=>s+x[1],0))}
  const pr=m||min||h.size||mrp;return pr?{m,min,h:[...h],mrp,...(ex&&ex<m?{ex}:{})}:tot||hp.size?{m:tot,min:0,h:[...hp],mrp:0,pas:1}:null}
 const diuToca=(k,t)=>(t.pas?'de passada, ':'')+[t.m?`${t.m.toLocaleString('ca')} m en ${CAP[k].z.map(z=>z==='VO2'?'VO₂':z).join(', ')}${t.ex?`, ${t.ex.toLocaleString('ca')} d’explosius`:''}`:'',t.mrp?'bloc de millor ritme mitjà':'',t.h.length?t.h.join(', ').toLowerCase():'',t.min?`${t.min} min de físic`:''].filter(Boolean).join(' · ');
 // dies: [{d, l}] amb l buit si el dia encara no té res posat. Què diu la setmana que vol, a quins dies és el treball principal i a quins només surt de passada.
 function cobertura(v,dies){const posats=dies.filter(x=>x.l.length),f=(k,tipus)=>{const t=posats.map(x=>({d:x.d,t:toca(k,x.l)})).filter(x=>x.t),no=!!CAP[k].cap;return{k,t:CAP[k].t,tipus,no,dies:no?[]:t.filter(x=>!x.t.pas).map(x=>x.d),pas:no?[]:t.filter(x=>x.t.pas).map(x=>x.d)}};return{posats:posats.length,total:dies.length,l:ESTATS.flatMap(e=>(v[e]?.v||[]).map(k=>f(k,e)))}}
 // ——— L'Acadèmia ———
 const fitxa=r=>{const[u,id]=String(r).split('|'),C=coach();if(!C)return null;if(id?.startsWith('con-')){const x=C.CONNEXIO.find(y=>'con-'+y.id===id);return x?{u,id,t:x.h,mira:x.v||[],ok:''}:null}const x=C.UNITATS.find(y=>y.id===u)?.fitxes.find(y=>y.id===id);return x?{u,id,t:x.t,mira:x.com||x.ind||[],ok:x.cinc?.[1]||'',err:x.err||[],d3:x.d3||[]}:null};
 // Quines fitxes expliquen un objectiu de sessió {de:'aigua'|'sec', k}.
 const acad=o=>!o?null:o.de==='sec'?FIS[o.k]&&{...FIS[o.k],ada:CAP[o.k==='pot'?'pot':'for'].ada,stop:CAP[o.k==='pot'?'pot':'for'].stop}:CAP[DE_OB[o.k]]||null; // SOR no diu si és la sortida o el viratge: ho afina perque() amb el text de les sèries.
 // ——— Per què avui: sis preguntes, una sola llista ———
 // Les sis del dictamen del LAB v2.5 (BLOCS.PREG, també per a la fitxa de traspàs). A dins, marcades amb h, les set coses que cada proposta ha de justificar (dictamen de les metodologies, 2/1/2027, punt 12): JUST.
 const JUST={est:'Estímul',hab:'Habilitat',avui:'Per què avui',comp:'Competicions',fis:'Físic i aigua',perf:'Perfils',mod:'Per canviar-la'};
 // de: e = ho ha escrit l'entrenador en aquesta sessió, l = ho diu un nivell del pla (l'objectiu d'un cicle nou l'escriu l'app fins que es canvia), c = comptat del que hi ha posat, p = motiu de la proposta de l'app, a = Acadèmia, o = orientació de l'app pendent de validar, n = aclariment, f = falta. Una resposta que falta es diu i no s'omple.
 const ORIGEN={e:'Escrit per tu',l:'Del pla',c:'Comptat',p:'Motiu de la proposta',a:'Acadèmia',o:'Orientació per validar',n:'',f:'Falta'};
 const SEGUR='Dolor, mareig, un cop o dificultat per respirar: para. Aquí no s’espera a veure si passa.';
 // Torna [{k, t, l:[{de, t, aca, h}], er, aca}]. x.sis: el que torna BLOCS.preguntes per al bloc principal, o res si encara no hi ha sèries. x.fq: frases de com encaixa amb el físic.
 function perque(x){const o=[],{v,ob}=x,ot=x.ot||{},te=x.l.length>0,ac=ob?.pral?.k==='SOR'&&x.l.some(y=>y.c?.prh?.includes('Sortides'))?CAP.sor:acad(ob?.pral),fx=ac&&fitxa(ac.aca[0][1]),S=k=>x.sis?.find(y=>y.k===k),q=(k,l)=>{const s=S(k);let u='';o.push({k,t:PREG()[k],l:l.filter(Boolean).map(y=>{const h=y.h&&y.h!==u?JUST[y.h]:'';u=y.h||u;return{...y,h}}),er:s?.er||[],aca:s?.aca||[]})},r=(de,t,aca,h)=>({de,t,...(aca?{aca}:{}),...(h?{h}:{})}),nivell=f=>`${NIV[v[f].de]}: ${v[f].v}`;
  const CP=x.comps.filter(y=>y.pr),CO=CP.length?CP:x.comps.slice(0,1),nomO=y=>y.t||(y.de==='aigua'?F.OB_AIGUA[y.k]:FIS[y.k]?.t)||y.k,s=x.cad.at(-1),c=x.cad.at(-2);
  const hs=te?[...new Set(x.l.flatMap(y=>y.c?.hab||[]))].filter(h=>HAB[h]):[],hv=v.hab?.v||[];
  q('vol',[te&&ob?.pral?r(ob.dit?'e':'c',`${nomO(ob.pral)}${ob.sec.length?`. Secundaris: ${ob.sec.map(nomO).join(', ')}`:''}.`,null,'est'):r('f','La sessió encara no té blocs.',null,'est'),ac&&r('a',`${ac.t}. És el que demanes: la resposta de cada nedador s’ha d’observar.`,ac.aca,'est'),
   ot.h?r('e',`${CAP[ot.h]?.t||ot.h}.`,HAB[ot.h]?[[ot.h,HAB[ot.h]]]:null,'hab'):hv.length?r('l',`${NIV[v.hab.de]}: ${hv.join(', ')}.`,hv.slice(0,4).map(h=>[h,HAB[h]]),'hab'):null,
   hs.length?r('c',`Al text de les sèries: ${hs.join(', ').toLowerCase()}.`,hs.filter(h=>h!==ot.h&&!(!ot.h&&hv.includes(h))).slice(0,4).map(h=>[h,HAB[h]]),'hab'):!ot.h&&!hv.length?r('n','Cap habilitat triada ni escrita a les sèries.',null,'hab'):null,
   ot.c?r('e',`Consigna: ${ot.c}`):r('n','Sense consigna triada. Una de sola sol ser prou.',[['Consignes','aprendre|consignes']]),ot.m?r('e',`${MEN[ot.m]}. ${x.men||''}`.trim(),[[MEN[ot.m],'ment|'+ot.m]]):null]);
  const prs=[...pri(v),...sos(v)],si=te?prs.filter(k=>{const t=toca(k,x.l);return t&&!t.no&&!t.pas}):[],mes=k=>(x.cob?.l.find(y=>y.k===k)?.dies||[]).filter(d=>d!==x.d).length;
  q('per',[x.nota?r('e',x.nota,null,'avui'):x.why?r('p',x.why,null,'avui'):r('f','Encara no has escrit per què la poses avui.',null,'avui'),c&&r('c',`${s.nom} del cicle «${c.nom}».`,null,'avui'),v.obj?r('l',nivell('obj'),null,'avui'):r('f','Cap nivell del pla no té objectiu escrit.',null,'avui'),!prs.length?r('f','No hi ha capacitats prioritàries marcades.',null,'avui'):!te?null:si.length?r('c',si.map(k=>`${CAP[k].t}: ${diuToca(k,toca(k,x.l))}${mes(k)?`, i ${mes(k)===1?'un altre dia':mes(k)+' dies més'} de la setmana`:''}`).join('. ')+'.',null,'avui'):r('c','No surt cap de les prioritats de la setmana. Pot ser el que vols: no totes les sessions les han de treballar.',null,'avui'),
   ...(CO.length?CO.slice(0,3).map(y=>r('c',`${y.t}${y.pr?`, ${y.pr}`:', sense prioritat'}: ${y.dies===0?'avui':y.dies===1?'demà':`d’aquí a ${y.dies} dies`}.`,null,'comp')):[r('c','No queda cap competició dins del pla.',null,'comp')]),
   ...(x.fq?.length?x.fq.map(y=>r('c',y,null,'fis')):[r('n','Cap físic previst avui al pla del cicle.',null,'fis')]),x.con?r('n','Del gest en sec al nado: una hipòtesi per mirar, no cap exercici assignat.',x.con,'fis'):null]);
  const l0=S('obs')?.l.filter(t=>t!==(ot.i||v.ind?.v))||[];
  q('obs',[ot.i?r('e',ot.i):v.ind?null:r('f','Falta un indicador: al dia o en algun nivell del pla.'),v.ind?r('l',nivell('ind')):null,...l0.map(t=>r('o',t)),fx?.mira.length?r('a',l0.length?'Més coses per mirar, a la fitxa.':fx.mira.slice(0,3).join(' '),[[fx.t,ac.aca[0][1]],['Mesurar sense enganyar-se','pla|mesura']]):null]);
  q('err',S('err')?.er.length?[]:[r('f','Encara no hi ha cap sèrie per dir-ne els errors.')]);
  q('ada',[...(x.ad||[]).map(y=>r('e',`${y.nom}: ${y.t}`,null,'perf')),x.cats?r('c',x.cats,null,'perf'):null,(S('ada')?.l[0]||ac?.ada)?r('o',S('ada')?.l[0]||ac.ada,[['Cada cos neda a la seva manera','aigua|individual']],'perf'):r('f','Cal un objectiu per proposar-te com adaptar-la.',null,'perf'),
   ...(S('ada')?.l.slice(1)||[]).map(t=>r('o',t,null,'mod')),S('ada')?null:ac?.stop?r('o',ac.stop,null,'mod'):r('f','Cal un objectiu per dir què la faria canviar.',null,'mod'),r('o',SEGUR,[['Quan para tot','salut|urgent']],'mod')]);
  q('apr',[...(S('apr')?.l||['S’omple després de la sessió']).map(t=>r('n',t)),v.rev||v.crit?r('l',`Revisió del pla${v.rev?` el ${v.rev.v.split('-').reverse().join('/')}`:''}${v.crit?`: ${v.crit.v}`:''}.`):r('f','Falta quan i amb quin criteri es revisa el pla.')]);
  return o}
 const PREG=()=>(nod?require('./blocs.js'):root.BLOCS).PREG;
 const falten=l=>l.filter(q=>q.l.some(y=>y.de==='f')).length;
 // Una revisió ha arribat i encara no hi ha cap decisió posterior en aquell nivell.
 const perRevisar=(p,W,avui)=>{const ks=['t',...p.macs.map((_,i)=>'m'+i),...p.m.map(x=>'c:'+x.id),...Object.keys(p.marc?.s||{}).map(s=>'s:'+s)];return ks.map(k=>({k,q:llegeix(p,k),nom:nomDe(p,W,k)})).filter(x=>x.nom&&x.q.rev&&x.q.rev<=avui)};
 const nomDe=(p,W,k)=>{const c=clau(k);if(!c)return'';if(c.n==='t')return'Temporada';if(c.n==='m')return p.macs[c.id]||'';if(c.n==='c')return cicle(p,c.id)?.name||'';const w=W.find(w=>w.mon===c.id);return w?`Setmana ${w.j+1} de «${w.m.name}»`:''};
 const api={EST,ESTATS,TAC,DIM,pri,sos,fora,estat,contradiu,xocs,CAP,HAB,FIS,MEN,MOD,NIV,CAMPS,MAX,LLISTES,ORIGEN,DE_OB,clau,neteja,llegeix,posa,refets,cadena,vigent,dates,toca,diuToca,cobertura,fitxa,acad,JUST,perque,falten,perRevisar,nomDe};
 if(nod)module.exports=api;else root.DIRECCIO=api;
})(typeof self!=='undefined'?self:this);
