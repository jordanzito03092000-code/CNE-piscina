// Entrenaments per a una prova o un objectiu concret: es respecta l'estil, la distància i el nombre que demana l'entrenador.
// Primer la biblioteca, si el bloc principal és del mateix estil; el que falta ho munta el generador de sessions.js. Mai s'omple amb un altre estil. Provat a scripts/test-propostes.cjs.
(function(root){
 const mod=typeof module!=='undefined'&&module.exports,X=mod?require('./sessions.js'):root.SESSIONS;
 // Ordre de prioritat per distància: què decideix cada prova. Cada fila és [zona, estructura del generador].
 const PLA={
  50:[['VEL','vel-sortides'],['VEL','vel-viratges'],['TEC','tec-braces'],['VEL','vel-frequencia'],['TEC','tec-contrast'],['AEM','aem-blocs'],['VEL','vel-aletes']],
  100:[['RP','rp-trencat'],['VEL','vel-sortides'],['VO2','vo2-cinquantes'],['TEC','tec-braces'],['RP','rp-final'],['VEL','vel-viratges'],['VO2','vo2-viratges'],['AEI','aei-fraccionada'],['RP','rp-contrast'],['TEC','tec-contrast'],['RP','rp-mrp50']],
  200:[['RP','rp-trencat'],['AEI','aei-fraccionada'],['VO2','vo2-viratges'],['TEC','tec-braces'],['RP','rp-final'],['VO2','vo2-cinquantes'],['AEI','aei-negativa'],['RP','rp-mrp50'],['VEL','vel-viratges'],['TEC','tec-contrast'],['AEM','aem-negativa'],['VO2','vo2-cents']],
  400:[['RP','rp-mrp50'],['AEI','aei-negativa'],['VO2','vo2-cents'],['AEM','aem-negativa'],['TEC','tec-braces'],['AEI','aei-control'],['RP','rp-trencat'],['AEI','aei-piramide'],['AEM','aem-progressiva'],['VO2','vo2-viratges']],
  800:[['AEI','aei-control'],['AEM','aem-negativa'],['AEI','aei-piramide'],['VO2','vo2-cents'],['TEC','tec-braces'],['AEM','aem-mrp'],['AEI','aei-negativa'],['AEM','aem-progressiva']],
  0:[['TEC','tec-braces'],['AEI','aei-fraccionada'],['VEL','vel-viratges'],['AEM','aem-blocs'],['TEC','tec-contrast'],['VO2','vo2-cinquantes'],['VEL','vel-sortides'],['AEM','aem-negativa'],['AEL','ael-control']]};
 const ASPECTE={viratges:[['VO2','vo2-viratges'],['VEL','vel-viratges'],['TEC','tec-transicions']],sortida:[['VEL','vel-sortides'],['VEL','vel-aletes'],['TEC','tec-transicions']],
  ritme:[['RP','rp-trencat'],['RP','rp-final'],['AEI','aei-fraccionada'],['RP','rp-mrp50'],['AEI','aei-negativa'],['VO2','vo2-cinquantes'],['AEI','aei-control']],estrategia:[['RP','rp-trencat'],['RP','rp-contrast'],['RP','rp-mrp50'],['RP','rp-final'],['AEI','aei-negativa']],final:[['RP','rp-final'],['AEI','aei-negativa'],['VO2','vo2-regressiva'],['RP','rp-trencat'],['VEL','vel-sortides']]};
 const PETITS=['pet-contrast','pet-estacions','pet-escala','pet-velocitat','pet-estils'];
 const nomP=(d,st)=>[d||'',st?d&&st==='Lliure'?'lliures':X.NOM[st]:''].join(' ').trim();
 // Per què serveix cada estructura en aquesta prova, dit com ho diria l'entrenador.
 const PER={
  'rp-trencat':(p,D)=>`Es neda la distància sencera a ritme de cursa, amb pauses de 10 segons. La suma dels quatre parcials, sense les pauses, es compara d’una setmana a l’altra.`,
  'rp-final':(p)=>`Es practica el ritme de la segona meitat del ${p} amb cansament, que és on més es perd.`,
  'rp-mrp50':(p)=>`El cos aprèn el ritme exacte del ${p}. Serveix per comparar d’una setmana a l’altra.`,
  'rp-contrast':(p)=>`Ajuda a no sortir massa ràpid: es nota la diferència entre el ritme de 50 i el del ${p}.`,
  'vo2-viratges':(p)=>`Viratges forts amb cansament i alta intensitat, com arriben al ${p}.`,
  'vo2-cinquantes':(p)=>`Molta estona a alta intensitat en repeticions curtes, sense que es trenqui la tècnica.`,
  'vo2-cents':(p)=>`Repeticions molt exigents, per sostenir el ritme a la part central del ${p}.`,
  'vo2-regressiva':(p)=>`Cada repetició és més ràpida: s’aprèn a pujar el ritme quan ja hi ha cansament.`,
  'aei-fraccionada':(p)=>`Puja el ritme que es pot aguantar. Partir el 200 deixa nedar-lo més ràpid que si fos seguit.`,
  'aei-negativa':(p)=>`Ensenya a acabar fort, que és el que decideix el ${p}.`,
  'aei-control':(p)=>`Puja el ritme que es pot aguantar estable, amb descans curt.`,
  'aei-piramide':(p)=>`Resistència a ritme exigent i control del ritme en distàncies diferents.`,
  'tec-braces':(p)=>`Menys braçades amb el mateix temps: cada braçada arriba més lluny. Cal veure si es manté al ritme del ${p}.`,
  'tec-contrast':(p)=>`Exercici i nedar seguits, perquè el canvi tècnic passi a l’estil.`,
  'tec-transicions':(p)=>`Sortir bé de cada paret és velocitat de franc.`,
  'vel-sortides':(p)=>`La sortida i els primers 15 metres, a la velocitat de la cursa i ben descansats.`,
  'vel-viratges':(p)=>`Els viratges es practiquen a la velocitat amb què es faran a la cursa.`,
  'vel-frequencia':(p)=>`Busca la combinació de freqüència i llargada que dona més velocitat.`,
  'vel-aletes':(p)=>`Primer se sent un batec ràpid amb aletes i després es busca igual sense.`,
  'aem-negativa':(p)=>`Base aeròbica en el mateix estil, amb la segona meitat més ràpida que la primera.`,
  'aem-blocs':(p)=>`Base aeròbica sense perdre velocitat: cada bloc acaba amb 25 ràpids.`,
  'aem-mrp':(p)=>`Deixa una mitjana per comparar i ensenya a nedar regular.`,
  'aem-progressiva':(p)=>`Ensenya a canviar de ritme amb control.`,
  'ael-control':(p)=>`Mateix ritme, en còmode, comptant braçades i temps.`};
 const PERZ={RP:'Treballa el ritme de la prova.',VO2:'Repeticions molt exigents, a alta intensitat.',AEI:'Puja el ritme que es pot aguantar.',AEM:'Fa la base aeròbica.',AEL:'Nedar còmode, per fer base i recuperar.',VEL:'Treballa la velocitat, curta i ben descansada.',TEC:'Millora el gest abans de demanar més ritme.'};
 const DUR=['Durada','Sortides','Referència','Tècnica','Seguretat'];

 // o: {n, prova:{d,st}, zona, aspecte, cat, nv, m, min, mat:Set, alguns:Set, lib:[sessions amb s.o={font,val,id}], gr(s), comp:{dies,t}, llavor}
 // → {l:[{s,G,f,z,per,o}], D, st, petits, prop, demanats}
 function busca(o){const n=Math.max(1,Math.min(8,o.n||4)),st=o.prova?.st||(o.prova?.d?'Lliure':null),d=o.prova?.d||0,pet=o.nv<2,nom=nomP(d,st)||'prova',D=d>=800?800:d>=400?400:d>=150?200:d>=75?100:d?50:0;
  const c={cat:o.cat,nv:o.nv,z:'',st:st||'Lliure',ref:d||(o.zona==='RP'?100:0)||100,fam:'',ph:1,m:o.m,min:o.min,dry:'',mat:o.mat||new Set(),alguns:o.alguns||new Set(),ahir:null,dema:null,intensos:0,comp:null,fetes:[],recents:{}},gr=o.gr||(s=>X.graella(s,[],{nv:o.nv,base:()=>null,ritme:()=>null}));
  const deE=id=>X.E.find(e=>e.id===id)||X.PET.find(e=>e.id===id),prop=!pet&&!o.zona&&o.comp?.dies<=10;
  let F;if(pet)F=PETITS.map(id=>['',id]);else{F=(o.aspecte&&ASPECTE[o.aspecte]?ASPECTE[o.aspecte]:PLA[D]).slice();
   if(o.zona){F=[...(D?PLA[D]:[]),...Object.values(PLA).flat()].filter(([z])=>z===o.zona);for(const e of X.E)if(e.z===o.zona)F.push([e.z,e.id])}
   // A deu dies o menys d'una competició important no es carrega: ritme, velocitat i tècnica.
   if(prop)F=[...F.filter(([z])=>['RP','VEL','TEC'].includes(z)),...PLA[D||200].filter(([z])=>['RP','VEL','TEC'].includes(z)),['VEL','vel-sortides'],['VEL','vel-frequencia'],['RP','rp-contrast']]
   F=F.filter(([,id],i)=>F.findIndex(x=>x[1]===id)===i)}
  // El bloc principal ha de ser majoritàriament de l'estil demanat, i el ritme, el d'aquesta prova.
  const DR=d>=400?400:d>=150?200:100,serveix=(s,f)=>{if(!st)return true;const p=s.b.filter(b=>b.p).flatMap(b=>b.i).filter(i=>i.k!=='suau'),t=p.reduce((a,i)=>a+i.r*i.d,0),e=p.filter(i=>i.st===st).reduce((a,i)=>a+i.r*i.d,0);return t>0&&e/t>=.5&&f.est===st&&(s.z!=='RP'||f.refs.includes(DR))};
  const viable=(s,cc)=>{const G=X.ajusta(s,cc,gr);return X.comprova(s,cc,G).some(v=>!v.ok&&DUR.includes(v.n))?null:G};
  const usats=new Set(),out=[],sig=new Set(),posa=(s,z,id,oo)=>{const cc={...c,z:s.z},G=viable(s,cc);if(!G)return false;const f=X.classifica(s);if(!serveix(s,f)||sig.has(s.z+f.sig))return false;sig.add(s.z+f.sig);out.push({s,G,f,z:s.z,per:oo?.id?st&&f.est===st?`${PERZ[s.z]||''} El bloc principal és ${st==='Lliure'?'de crol':'d’'.repeat(/^e/.test(X.NOM[st]))+(/^e/.test(X.NOM[st])?'':'de ')+X.NOM[st]}.`.trim():PERZ[s.z]||s.why:(PER[id]||(()=>s.why))(nom,D),o:oo||{}});return true};
  // Biblioteca: les pròpies i les del club primer, després les validades; les que falta validar, al final i marcades.
  const pes=x=>({own:4,club:4,base:2}[x.o?.font]??(x.o?.val?.t?3:1)),lib=(o.lib||[]).map(x=>({x,f:X.classifica(x)})).filter(({x,f})=>(!st||f.est===st)&&serveix(x,f)).sort((a,b)=>pes(b.x)-pes(a.x));
  const deLib=z=>{for(const{x}of lib){if(usats.has(x.o.id)||z&&x.z!==z)continue;usats.add(x.o.id);const s=X.copia(x);delete s.o;if(posa(s,x.z,'',x.o))return true}return false};
  const deGen=(z,id,v)=>{const e=deE(id);if(!e||(e.nv||0)>o.nv||e.mat&&!c.mat.has(e.mat))return false;const s=X.munta({...c,z:z||'TEC'},e,v);return posa(s,z,id,null)};
  // Amb una zona sola, primer tota la biblioteca. Amb una prova, un entrenament de cada tipus.
  if(o.zona&&!pet)while(out.length<n&&deLib(o.zona));if(pet)while(out.length<n&&deLib(''));
  const salta=(o.llavor||0)*n,FF=salta?[...F.slice(salta%F.length),...F.slice(0,salta%F.length)]:F;
  for(const[z,id]of FF){if(out.length>=n)break;if(!pet&&!o.aspecte&&!o.zona&&!prop&&deLib(z))continue;deGen(z,id,out.length)}
  // Si encara en falten (papallona llarga, edats petites), la resta d'estructures que siguin del mateix estil.
  if(!pet&&!o.zona&&!o.aspecte)for(const e of X.E){if(out.length>=n)break;if(['MIX','REC'].includes(e.z)||prop&&!['RP','VEL','TEC'].includes(e.z)||e.z==='RP'&&(!d||d>400))continue;deGen(e.z,e.id,out.length)}
  return{l:out,D,st,nom,petits:pet,prop,demanats:o.n||null}}
 const api={busca,PLA,ASPECTE};if(mod)module.exports=api;else root.PROPOSTES=api;
})(typeof self!=='undefined'?self:this);
