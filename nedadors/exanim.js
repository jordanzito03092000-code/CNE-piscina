// Dibuixos animats dels exercicis en sec (v2).
// Vista de costat amb cinemàtica inversa: mans i peus es fixen a punts concrets (terra, paret, caixa)
// i el colze i el genoll es calculen sols, de manera que els contactes no rellisquen.
// Vista frontal (o des de dalt) per als exercicis que passen en aquell pla.
const EXANIM=(()=>{
const R=Math.PI/180,G=176,FLOOR=181;
const dir=(a,l)=>[Math.cos(a*R)*l,Math.sin(a*R)*l],add=(p,v)=>[p[0]+v[0],p[1]+v[1]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const len=v=>Math.hypot(v[0],v[1]),lerp=(a,b,u)=>a+(b-a)*u,lerpP=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)];
const lerpA=(a,b,u)=>{const d=((b-a)%360+540)%360-180;return a+d*u};
const SEG={t:50,head:15,hr:11,th:38,sh:36,ft:13,u:28,fo:25};
const ease={io:x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lin:x=>x,out:x=>1-(1-x)*(1-x),in:x=>x*x};
// Cinemàtica inversa de dos segments: el colze/genoll va cap al costat de la pista h.
let ERR=null;
function ik(r,p,a,b,h){const v=sub(p,r);let d=len(v);
 if(ERR&&(d>a+b+.6||d<Math.abs(a-b)-.6))ERR.push(`abast ${d.toFixed(1)} (${(a+b)})`);
 d=Math.min(Math.max(d,Math.abs(a-b)+.01),a+b-.01);const base=Math.atan2(v[1],v[0]),ang=Math.acos((a*a+d*d-b*b)/(2*a*d));
 const j1=add(r,[Math.cos(base+ang)*a,Math.sin(base+ang)*a]),j2=add(r,[Math.cos(base-ang)*a,Math.sin(base-ang)*a]);
 const m=lerpP(r,p,.5),s1=(j1[0]-m[0])*h[0]+(j1[1]-m[1])*h[1],s2=(j2[0]-m[0])*h[0]+(j2[1]-m[1])*h[1];
 return [s1>=s2?j1:j2,add(r,[Math.cos(base)*d,Math.sin(base)*d])]}
// ——— Postura de costat ———
// {hip:[x,y], t, b, hd, f, l1/l2: {a:[x,y] turmell, ft: angle del peu, k: pista del genoll} o {g:[cuixa,canyella,peu], s:[...]},
//  a1/a2: {h:[x,y] mà, e: pista del colze} o {g:[braç,avantbraç], s:[...]}}
const DEF={hip:[180,103],t:-90,b:0,f:1,l1:{a:[180,G],ft:0,k:[1,0]},l2:{a:[180,G],ft:0,k:[1,0]},a1:{g:[96,92]},a2:{g:[86,88]}};
function norm(p){const o={...DEF,...p};o.hd=p.hd??o.t;for(const k of ['l1','l2','a1','a2'])o[k]={...(p[k]||DEF[k])};
 for(const k of ['l1','l2']){if(o[k].a){o[k].ft??=0;o[k].k??=[1,0]}}for(const k of ['a1','a2'])if(o[k].h)o[k].e??=[-1,.2];return o}
function solve(p){const hip=p.hip,neck=add(hip,dir(p.t,SEG.t)),head=add(neck,dir(p.hd,SEG.head));
 const leg=L=>{if(L.a){const [k,a]=ik(hip,L.a,SEG.th,SEG.sh,L.k);return [k,a,add(a,dir(L.ft,SEG.ft))]}
  const s=L.s||[1,1],k=add(hip,dir(L.g[0],SEG.th*s[0])),a=add(k,dir(L.g[1],SEG.sh*s[1]));return [k,a,add(a,dir(L.g[2]??0,SEG.ft))]};
 const arm=A=>{if(A.h){const [e,h]=ik(neck,A.h,SEG.u,SEG.fo,A.e);return [e,h]}
  const s=A.s||[1,1],e=add(neck,dir(A.g[0],SEG.u*s[0]));return [e,add(e,dir(A.g[1],SEG.fo*s[1]))]};
 return {hip,neck,head,l1:leg(p.l1),l2:leg(p.l2),a1:arm(p.a1),a2:arm(p.a2)}}
// Posició final d'un membre (per passar d'angles a punts quan canvia el mode entre dos fotogrames)
function endOf(p,k){const j=solve(p);return j[k][1]}
function hintOf(p,k){const j=solve(p),r=k[0]==='l'?p.hip:j.neck,m=lerpP(r,j[k][1],.5);const v=sub(j[k][0],m),n=len(v)||1;return [v[0]/n,v[1]/n]}
function mixLimb(pa,pb,k,u){const A=pa[k],B=pb[k];
 if(A.g&&B.g){const o={g:A.g.map((x,i)=>lerpA(x,B.g[i]??x,u)),s:(A.s||[1,1]).map((x,i)=>lerp(x,(B.s||[1,1])[i],u))};return o}
 const ta=A.a||A.h||endOf(pa,k),tb=B.a||B.h||endOf(pb,k),ha=A.k||A.e||hintOf(pa,k),hb=B.k||B.e||hintOf(pb,k);
 const t=lerpP(ta,tb,u),h=lerpP(ha,hb,u);
 if(k[0]==='l'){const fa=A.ft??A.g?.[2]??0,fb=B.ft??B.g?.[2]??0;return {a:t,k:h,ft:lerpA(fa,fb,u)}}return {h:t,e:h}}
function mixSide(a,b,u){return {hip:lerpP(a.hip,b.hip,u),t:lerpA(a.t,b.t,u),b:lerp(a.b,b.b,u),hd:lerpA(a.hd,b.hd,u),f:u<.5?a.f:b.f,
 l1:mixLimb(a,b,'l1',u),l2:mixLimb(a,b,'l2',u),a1:mixLimb(a,b,'a1',u),a2:mixLimb(a,b,'a2',u)}}
// ——— Vista frontal / des de dalt ———
// {x,y coll, AL/AR:[braç,avantbraç], sL/sR: escala de l'avantbraç, LL/LR:[cuixa,canyella]}
const FDEF={x:180,y:62,AL:[100,95],AR:[80,85],sL:1,sR:1,LL:[94,90],LR:[86,90]};
const normF=p=>({...FDEF,...p});
function mixFront(a,b,u){const o={};for(const k in a){const x=a[k],y=b[k];o[k]=Array.isArray(x)?x.map((v,i)=>lerpA(v,y[i],u)):lerp(x,y,u)}return o}
// ——— Dibuix ———
const ln=(a,b,c,w)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dot=(p,r,c)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${c}"/>`;
function drawSide(p,j,col,far){let s='';
 const leg=(L,c,w)=>ln(j.hip,L[0],c,w)+ln(L[0],L[1],c,w-1.5)+ln(L[1],L[2],c,w-4);
 const arm=(A,c,w)=>ln(j.neck,A[0],c,w)+ln(A[0],A[1],c,w-1.5)+dot(A[1],w/2-.5,c);
 s+=leg(j.l2,far,11)+arm(j.a2,far,9);
 const v=sub(j.neck,j.hip),n=len(v)||1,m=[(j.hip[0]+j.neck[0])/2-v[1]/n*p.b,(j.hip[1]+j.neck[1])/2+v[0]/n*p.b];
 s+=`<path d="M${j.hip[0].toFixed(1)} ${j.hip[1].toFixed(1)}Q${m[0].toFixed(1)} ${m[1].toFixed(1)} ${j.neck[0].toFixed(1)} ${j.neck[1].toFixed(1)}" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
 s+=ln(j.neck,j.head,col,8)+dot(j.head,SEG.hr,col);
 if(p.f){const e=add(j.head,dir(p.hd+90*p.f,6));s+=dot(e,2.2,'#fff')}
 s+=leg(j.l1,col,12)+arm(j.a1,col,10);return s}
function drawFront(p,col,far,top){const n=[p.x,p.y],pel=[p.x,p.y+50],sL=[p.x-15,p.y+4],sR=[p.x+15,p.y+4];let s='';
 const arm=(sh,A,sc)=>{const e=add(sh,dir(A[0],SEG.u));const h=add(e,dir(A[1],SEG.fo*sc));return ln(sh,e,col,10)+ln(e,h,col,9)+dot(h,4.5,col)};
 const leg=(dx,L)=>{const h=[pel[0]+dx,pel[1]],k=add(h,dir(L[0],SEG.th)),a=add(k,dir(L[1],SEG.sh));return ln(h,k,col,12)+ln(k,a,col,10)+(top?'':ln(a,add(a,[dx>0?7:-7,0]),col,7))};
 s+=leg(-8,p.LL)+leg(8,p.LR)+`<path d="M${n[0]} ${n[1]}L${pel[0]} ${pel[1]}" stroke="${col}" stroke-width="20" stroke-linecap="round"/>`+ln(sL,sR,col,11);
 s+=arm(sL,p.AL,p.sL)+arm(sR,p.AR,p.sR)+ln(n,[p.x,p.y-8],col,8)+dot([p.x,p.y-17],12,col);return s}
function props(ex,j){let s='';for(const q of ex.props||[]){
 if(q.wall!=null)s+=`<rect x="${q.wall}" y="-60" width="10" height="${FLOOR+60}" fill="#c9d3db"/>`;
 if(q.mat)s+=`<rect x="${q.mat[0]}" y="${G+1}" width="${q.mat[1]}" height="5" rx="2" fill="#9fc6d6"/>`;
 if(q.box)s+=`<rect x="${q.box[0]}" y="${FLOOR-q.box[2]}" width="${q.box[1]}" height="${q.box[2]}" rx="3" fill="#d9b98c" stroke="#b08955" stroke-width="2"/>`;
 if(q.band&&j){const h=j[q.band[2]||'a1'][1];s+=ln([q.band[0],q.band[1]],h,'#e0457b',3)+dot([q.band[0],q.band[1]],4,'#555')}
 if(q.fband&&j&&!j.a1){s+=ln([q.fband[0],q.fband[1]],j,'#e0457b',3)+dot([q.fband[0],q.fband[1]],4,'#555')}
 if(q.floor)s+=ln([0,FLOOR+8],[360,FLOOR+8],'#b9c6d0',3);
 if(q.wallback)s+=`<rect x="115" y="-20" width="130" height="${FLOOR+28}" fill="#dde5eb"/>`;
 if(q.topmat)s+=`<rect x="95" y="-12" width="170" height="210" rx="12" fill="#e3eef3"/>`}return s}
const COL={mobilitat:'#0f6f8f',estiraments:'#5b4bb3',forca:'#b4510f'};
function total(ex){return ex.frames.reduce((a,f)=>a+(f.d||0)+(f.h||0),0)}
function frameAt(ex,t){const F=ex.frames,tot=total(ex);t=((t%tot)+tot)%tot;let acc=0,i=0;
 for(;i<F.length;i++){const span=(F[i].d||0)+(F[i].h||0);if(t<acc+span)break;acc+=span}if(i>=F.length)i=F.length-1;
 const f=F[i],prev=F[(i-1+F.length)%F.length],dt=t-acc;
 if(dt<(f.d||0)){const u=(ease[f.e||'io'])(dt/(f.d||1));const p=ex.view==='front'?mixFront(prev.P,f.P,u):mixSide(prev.P,f.P,u);
  return {p,c:u<.35&&prev.c?prev.c:f.c,bad:u<.5?prev.bad:f.bad}}
 return {p:f.P,c:f.c,bad:f.bad}}
function svg(ex,t,cat){const {p,bad}=frameAt(ex,t);const col=bad?'#8a99a6':(COL[cat]||'#0f6f8f'),far=bad?'#c3ccd3':col+'70';
 let s=`<rect x="-10" y="-100" width="380" height="400" fill="${bad?'#fbf1f0':'#f4f8fb'}"/>`;
 if(ex.view==='front'){s+=props(ex);
  if(ex.fhand){const R_=ex.fhand==='R',sh=R_?[p.x+15,p.y+4]:[p.x-15,p.y+4],A=R_?p.AR:p.AL,sc=R_?p.sR:p.sL,e=add(sh,dir(A[0],SEG.u));s+=props({props:(ex.props||[]).filter(q=>q.fband)},add(e,dir(A[1],SEG.fo*sc)))}
  s+=drawFront(p,col,far,ex.top)}
 else{const j=solve(p);s+=props(ex,j);s+=ln([-10,FLOOR],[370,FLOOR],'#b9c6d0',3);s+=drawSide(p,j,col,far)}
 return s}
function caption(ex,t){const {c,bad}=frameAt(ex,t);return {c:c||'',bad:!!bad}}
function vb(ex){if(ex._vb)return ex._vb;if(ex.view==='front')return ex._vb=ex.top?'0 -20 360 225':'0 -40 360 236';
 let top=200,tot=total(ex);for(let i=0;i<=90;i++){const {p}=frameAt(ex,tot*i/90),j=solve(p);
  for(const q of [j.neck,j.hip,...j.l1,...j.l2,...j.a1,...j.a2])top=Math.min(top,q[1]);top=Math.min(top,j.head[1]-SEG.hr)}
 for(const q of ex.props||[])if(q.box)top=Math.min(top,FLOOR-q.box[2]);
 const y=Math.floor(Math.min(top-16,FLOOR+10-130));return ex._vb=`0 ${y} 360 ${FLOOR+10-y}`}
// Comprovació: abast dels membres, res per sota de terra, res dins la paret o la caixa.
function check(ex){const out=[],tot=total(ex);if(ex.view==='front')return out;
 for(let i=0;i<=200;i++){const t=tot*i/200;ERR=[];const {p}=frameAt(ex,t),j=solve(p);const e=ERR;ERR=null;
  const pts=[['maluc',j.hip],['coll',j.neck],['genoll',j.l1[0]],['turmell',j.l1[1]],['punta',j.l1[2]],['genoll2',j.l2[0]],['turmell2',j.l2[1]],['punta2',j.l2[2]],['colze',j.a1[0]],['mà',j.a1[1]],['colze2',j.a2[0]],['mà2',j.a2[1]]];
  for(const [n,q] of pts){if(q[1]>G+1.5)e.push(`${n} sota terra ${q[1].toFixed(1)}`);
   for(const w of ex.props||[]){if(w.wall!=null&&(w.side==='L'?q[0]<w.wall+13:q[0]>w.wall-2))e.push(`${n} dins la paret`);
    if(w.box&&q[0]>w.box[0]+2&&q[0]<w.box[0]+w.box[1]-2&&q[1]>FLOOR-w.box[2]-4+1.5)e.push(`${n} dins la caixa`)}}
  if(j.head[1]+SEG.hr>FLOOR+1)e.push('cap sota terra');
  if(e.length)out.push(`t=${Math.round(t)}: ${[...new Set(e)].join(', ')}`)}return out}
// ——— Ajudes per escriure les postures ———
const ST=(x=180,o={})=>({hip:[x,103],t:-90,l1:{a:[x,G],ft:0},l2:{a:[x,G],ft:0},...o});        // dret
const D=[];const X=(title,ex)=>{ex.frames.forEach(f=>f.P=ex.view==='front'?normF(f.p):norm(f.p));D.push([title,ex])};
// ===== MOBILITAT =====
{const c=[45,0,-45,-90,-135,180,135,90];
X('Cercles de braços',{frames:[{p:ST(180,{a1:{g:[90,90]},a2:{g:[90,90]}}),d:500,h:400,c:'Dret, braços estirats als costats'},
 ...[...c,...c].map((a,i)=>({p:ST(180,{a1:{g:[a,a]},a2:{g:[a,a]}}),d:230,e:'lin',c:'Cercles grans amb els braços estirats'})),
 {p:ST(180,{a1:{g:[90,90]},a2:{g:[90,90]}}),d:300,h:500,c:'Després, canvia de sentit'}]})}
X('Àngels a la paret',{view:'front',props:[{wallback:1},{floor:1}],frames:[
 {p:{AL:[155,-110],AR:[25,-70]},d:400,h:700,c:'D\'esquena a la paret, braços en W tocant-la'},
 {p:{AL:[-160,-112],AR:[-20,-68]},d:900,e:'lin',c:'Llisca els braços amunt sense despenjar-los'},
 {p:{AL:[-114,-114],AR:[-66,-66]},d:700,h:500,c:'Fins a fer una Y. L\'esquena no s\'arqueja'},
 {p:{AL:[155,-110],AR:[25,-70]},d:1300,h:300,c:'I baixa a poc a poc fins a la W'}]});
X('Llibre obert (rotació toràcica)',{view:'front',top:1,props:[{topmat:1}],frames:[
 {p:{x:180,y:40,AL:[10,10],AR:[10,10],LL:[60,120],LR:[60,120]},d:400,h:700,c:'Estirat de costat (vist des de dalt), genolls doblegats'},
 {p:{x:180,y:40,AL:[10,10],AR:[-90,-90],LL:[60,120],LR:[60,120]},d:1000,c:'Obre el braç de dalt com un llibre'},
 {p:{x:180,y:40,AL:[10,10],AR:[190,190],LL:[60,120],LR:[60,120]},d:1000,h:1200,c:'Fins a l\'altre costat, mirant la mà'},
 {p:{x:180,y:40,AL:[10,10],AR:[-90,-90],LL:[60,120],LR:[60,120]},d:1000,c:'Torna a poc a poc'},
 {p:{x:180,y:40,AL:[10,10],AR:[10,10],LL:[60,120],LR:[60,120]},d:1000,h:300,c:'Torna a poc a poc'}]});
{// Quadrupèdia comuna: mans sota les espatlles, genolls sota el maluc
 const Q=(o={})=>({hip:[130,138],t:-16,hd:-10,l1:{a:[94,G],ft:180,k:[1,1]},l2:{a:[94,G],ft:180,k:[1,1]},a1:{h:[180,G],e:[-1,0]},a2:{h:[180,G],e:[-1,0]},...o});
 X('Gat i vaca',{props:[{mat:[60,240]}],frames:[
  {p:Q(),d:500,h:500,c:'A quatre grapes: mans sota les espatlles, genolls sota el maluc'},
  {p:Q({b:-11,hd:60}),d:1200,h:600,c:'Gat: arrodoneix l\'esquena i mira\'t el melic'},
  {p:Q({b:9,hd:-50}),d:1400,h:600,c:'Vaca: deixa caure la panxa i mira endavant'},
  {p:Q(),d:900,h:200,c:'Lent i amb la respiració'}]});
 X('Bird dog',{props:[{mat:[40,260]}],frames:[
  {p:Q(),d:500,h:500,c:'A quatre grapes, esquena llarga'},
  {p:Q({a1:{g:[-4,-4]},l2:{g:[178,180,175]}}),d:1000,h:1500,c:'Estira un braç i la cama contrària. Aguanta 3 s'},
  {p:Q(),d:800,h:200,c:'Torna sense que el maluc giri'},
  {p:Q({a2:{g:[-4,-4]},l1:{g:[178,180,175]}}),d:1000,h:1500,c:'Ara l\'altre costat'},
  {p:Q(),d:800,h:200,c:'Ara l\'altre costat'}]});
 X('Dorsal agenollat',{props:[{mat:[60,240]}],frames:[
  {p:Q(),d:500,h:500,c:'De genolls, mans a terra'},
  {p:Q({hip:[111,143],t:-12,hd:10,a1:{h:[186,G],e:[0,-1]},a2:{h:[186,G],e:[0,-1]}}),d:700,e:'in',c:'Llisca les mans endavant i tira el cul cap als talons'},
  {p:Q({hip:[102.5,148.8],t:-10,hd:18,a1:{h:[189,G],e:[0,-1]},a2:{h:[189,G],e:[0,-1]}}),d:400,e:'lin',c:'Tira el cul cap als talons i deixa caure el pit'},
  {p:{hip:[97,157],t:-8,hd:25,l1:{a:[94,G],ft:180,k:[1,1]},l2:{a:[94,G],ft:180,k:[1,1]},a1:{h:[192,G],e:[0,-1]},a2:{h:[192,G],e:[0,-1]}},d:450,e:'out',h:2000,c:'Tira el cul cap als talons i deixa caure el pit'},
  {p:Q({hip:[102.5,148.8],t:-10,hd:18,a1:{h:[189,G],e:[0,-1]},a2:{h:[189,G],e:[0,-1]}}),d:450,e:'in',c:'Torna a poc a poc'},
  {p:Q({hip:[111,143],t:-12,hd:10,a1:{h:[186,G],e:[0,-1]},a2:{h:[186,G],e:[0,-1]}}),d:400,e:'lin',c:'Torna a poc a poc'},
  {p:Q(),d:700,h:300,c:'Després, mans a un costat i a l\'altre'}]});
}
X('Cercles de maluc',{props:[{wall:130,side:'L'}],frames:[
 {p:ST(180,{a2:{h:[143,82],e:[0,1]}}),d:400,h:500,c:'Dret, amb una mà a la paret'},
 {p:ST(180,{a2:{h:[143,82],e:[0,1]},l1:{g:[0,90,0]}}),d:700,c:'Aixeca el genoll davant'},
 {p:ST(180,{a2:{h:[143,82],e:[0,1]},l1:{g:[0,90,0],s:[.35,1]}}),d:700,e:'lin',c:'Porta\'l cap enfora, fent un cercle gran'},
 {p:ST(180,{a2:{h:[143,82],e:[0,1]},l1:{g:[120,90,0],s:[.6,1]}}),d:600,e:'lin',c:'Porta\'l cap enfora, fent un cercle gran'},
 {p:ST(180,{a2:{h:[143,82],e:[0,1]}}),d:600,h:400,c:'I baixa. Després, en l\'altre sentit'}]});
{const K=(o={})=>({hip:[180,138],t:-90,l1:{a:[144,G],ft:180,k:[1,1]},l2:{a:[144,G],ft:180,k:[1,1]},a1:{g:[100,95]},a2:{g:[80,85]},...o});
 X('Turmells: assegut sobre els talons',{props:[{mat:[90,180]}],frames:[
  {p:K(),d:500,h:700,c:'De genolls, amb l\'empenya dels peus a terra'},
  {p:K({hip:[162,142],t:-88}),d:700,e:'in',c:'Seu a poc a poc sobre els talons'},
  {p:K({hip:[148.5,154.8],t:-86,a1:{h:[170,150]},a2:{h:[168,151]}}),d:800,e:'out',h:1800,c:'Seu a poc a poc sobre els talons'},
  {p:K({hip:[162,142],t:-88}),d:600,e:'in',c:'Si molesta, posa un coixí sota el cul'},
  {p:K(),d:500,e:'out',h:300,c:'Si molesta, posa un coixí sota el cul'}]})}
// ===== ESTIRAMENTS =====
{const base={hip:[170,103],t:-90,l1:{a:[170,G]},l2:{a:[170,G]},a1:{h:[139.5,35],e:[-1,.8]},a2:{g:[86,88]}};
 X('Pectoral a la paret',{props:[{wall:126,side:'L'}],frames:[
  {p:base,d:500,h:600,c:'Avantbraç a la paret, colze una mica per sota de l\'espatlla'},
  {p:{...base,hip:[171,106],b:-3,hd:-80,l1:{a:[194,G]},l2:{a:[156,G]}},d:1100,h:2000,c:'Pas endavant suau: ho notes al pit, no a l\'espatlla'},
  {p:base,d:900,h:300,c:'20 segons per costat, després d\'entrenar'}]})}
X('Espatlla per darrere (braç creuat)',{view:'front',props:[{floor:1}],frames:[
 {p:{},d:400,h:500,c:'Dret, espatlles relaxades'},
 {p:{AR:[178,178],AL:[118,-38]},d:1000,h:2200,c:'Braç creuat davant del pit. Empeny suau per sobre del colze'},
 {p:{},d:800,h:300,c:'Ho notes darrere l\'espatlla. Canvia de braç'}]});
X('Quàdriceps de peu',{props:[{wall:224,side:'R'}],frames:[
 {p:ST(180,{a2:{h:[221,84]}}),d:400,h:400,c:'Una mà a la paret'},
 {p:ST(180,{a2:{h:[221,84]},l1:{a:[167,111],ft:-115,k:[0,1]},t:-86,a1:{h:[167,104]}}),d:1100,h:2000,c:'Agafa el peu i porta el taló al cul. Genolls junts'},
 {p:ST(180,{a2:{h:[221,84]}}),d:900,h:300,c:'Canvia de cama'}]});
{const S={hip:[150,168],t:-86,l1:{a:[222,170],ft:-80,k:[0,-1]},l2:{a:[186,174],ft:0,k:[0,-1]},a1:{h:[176,164]},a2:{h:[172,164]}};
 X('Isquiotibials assegut',{props:[{mat:[100,200]}],frames:[
  {p:S,d:500,h:700,c:'Assegut: una cama estirada, l\'altra doblegada'},
  {p:{...S,t:-38,hd:-25,a1:{h:[218,160],e:[0,-1]},a2:{h:[212,162],e:[0,-1]}},d:1400,h:2000,c:'Esquena llarga: inclina\'t cap al peu de la cama estirada'},
  {p:S,d:1000,h:300,c:'Sense rebotar'}]})}
{const H={hip:[167,140],t:-90,l1:{a:[206,G],ft:0,k:[1,-.3]},l2:{a:[117,G],ft:180,k:[.3,1]},a1:{h:[194,132]},a2:{g:[90,92]}};
 X('Flexor de maluc en gambada',{props:[{mat:[90,200]}],frames:[
  {p:H,d:500,h:700,c:'Un genoll a terra, l\'altre peu davant'},
  {p:{...H,hip:[176,146],a1:{h:[198,134]},a2:{g:[-94,-92]}},d:1200,h:2000,c:'Empeny el maluc endavant i aixeca el braç'},
  {p:H,d:1000,h:300,c:'Canvia de cama'}]})}
// ===== FORÇA =====
{// Planxa sobre avantbraços: colzes sota les espatlles, puntes dels peus enrere.
 const sh=[190,148],an=[70,165],hip=lerpP(sh,an,50/len(sub(an,sh))),t=Math.atan2(sh[1]-hip[1],sh[0]-hip[0])/R;
 const P=(o={})=>({hip,t,l1:{a:an,ft:118,k:[0,-1]},l2:{a:an,ft:118,k:[0,-1]},a1:{h:[216,G],e:[-.2,1]},a2:{h:[216,G],e:[-.2,1]},...o});
 const badHip=[142,166],badT=Math.atan2(sh[1]-badHip[1],sh[0]-badHip[0])/R;
 X('Planxa frontal',{props:[{mat:[50,250]}],frames:[
  {p:P(),d:500,h:2200,c:'Avantbraços i puntes de peu. Cos recte com una taula'},
  {p:P({hip:badHip,t:badT}),bad:1,d:600,h:1600,c:'Així no: el maluc cau'},
  {p:P(),d:600,h:500,c:'Panxa tensa i respira'}]});
 const SP=(o={})=>P({f:0,a1:{h:[198,G],e:[-.2,1]},a2:{g:[-90,-90]},...o});
 X('Planxa lateral',{props:[{mat:[50,250]}],frames:[
  {p:SP(),d:500,h:2200,c:'De costat, sobre un avantbraç. Cos recte'},
  {p:SP({hip:badHip,t:badT}),bad:1,d:600,h:1600,c:'Així no: el maluc cau a terra'},
  {p:SP(),d:600,h:500,c:'Aguanta i canvia de costat'}]})}
{// Estirat d'esquena a terra, cap a l'esquerra
 const L=(o={})=>({hip:[192,170],t:180,hd:180,f:1,l1:{g:[0,0,-70]},l2:{g:[0,0,-70]},a1:{g:[180,180]},a2:{g:[180,180]},...o});
 X('Banana (hollow hold)',{props:[{mat:[50,260]}],frames:[
  {p:L(),d:500,h:600,c:'Panxa amunt, braços estirats per sobre del cap'},
  {p:L({t:-166,b:-5,hd:-160,l1:{g:[-16,-16,-75]},l2:{g:[-16,-16,-75]},a1:{g:[-160,-160]},a2:{g:[-160,-160]}}),d:900,h:2200,c:'Aixeca braços i cames: forma de plàtan. L\'esquena baixa, a terra'},
  {p:L(),d:800,h:300,c:'Si costa, doblega els genolls'}]});
 X('Superman',{props:[{mat:[50,260]}],frames:[
  {p:L({f:-1,l1:{g:[0,0,5]},l2:{g:[0,0,5]}}),d:500,h:600,c:'Panxa avall, braços estirats endavant'},
  {p:L({f:-1,t:-165,b:5,hd:-160,l1:{g:[-12,-12,0]},l2:{g:[-12,-12,0]},a1:{g:[-158,-158]},a2:{g:[-158,-158]}}),d:800,h:1300,c:'Aixeca braços, pit i cames. Mira a terra'},
  {p:L({f:-1,l1:{g:[0,0,5]},l2:{g:[0,0,5]}}),d:900,h:300,c:'Baixa a poc a poc'}]});
 const TT={l1:{g:[-90,0,-80]},l2:{g:[-90,0,-80]},a1:{g:[-90,-90]},a2:{g:[-90,-90]}};
 X('Dead bug',{props:[{mat:[50,260]}],frames:[
  {p:L(TT),d:600,h:700,c:'Panxa amunt: braços al sostre, genolls a 90°'},
  {p:L({...TT,a1:{g:[-172,-172]},l2:{g:[-6,-6,-70]}}),d:1300,h:500,c:'Estira un braç i la cama contrària, a poc a poc'},
  {p:L(TT),d:1000,h:200,c:'Torna i canvia de costat'},
  {p:L({...TT,a2:{g:[-172,-172]},l1:{g:[-6,-6,-70]}}),d:1300,h:500,c:'L\'esquena no s\'aixeca de terra'},
  {p:L(TT),d:1000,h:200,c:'L\'esquena no s\'aixeca de terra'}]});
 const BR=(o={})=>L({l1:{a:[224,170],ft:28,k:[0,-1]},l2:{a:[224,170],ft:28,k:[0,-1]},a1:{h:[188,G],e:[0,-1]},a2:{h:[188,G],e:[0,-1]},...o});
 X('Pont de glutis',{props:[{mat:[50,260]}],frames:[
  {p:BR(),d:500,h:600,c:'Panxa amunt, genolls doblegats, peus a terra'},
  {p:BR({hip:[184,146],t:150,hd:185}),d:900,h:1300,c:'Puja el maluc: espatlles, maluc i genolls en línia'},
  {p:BR(),d:1000,h:300,c:'Baixa a poc a poc'}]});
}
X('Esquat en fletxa',{frames:[
 {p:ST(180,{a1:{g:[-90,-90]},a2:{g:[-90,-90]}}),d:500,h:600,c:'Braços en fletxa per sobre del cap'},
 {p:ST(180,{hip:[157,142],t:-70,hd:-68,l1:{a:[180,G],k:[1,-.2]},l2:{a:[180,G],k:[1,-.2]},a1:{g:[-72,-72]},a2:{g:[-72,-72]}}),d:1400,h:300,c:'Baixa com per seure, talons a terra'},
 {p:ST(180,{a1:{g:[-90,-90]},a2:{g:[-90,-90]}}),d:1000,h:300,c:'Puja empenyent el terra. Braços amunt'}]});
{const up=(x,y)=>({hip:[x,y],t:-90,l1:{a:[x+2,y+70],ft:75},l2:{a:[x+2,y+70],ft:75},a1:{g:[-84,-84]},a2:{g:[-84,-84]}});
 X('Salts verticals',{frames:[
  {p:ST(),d:400,h:500,c:'Peus a l\'amplada del maluc'},
  {p:ST(180,{hip:[164,132],t:-55,hd:-45,a1:{g:[118,118]},a2:{g:[118,118]}}),d:700,h:150,c:'Baixa una mica i porta els braços enrere'},
  {p:ST(180,{hip:[181,99],l1:{a:[184,164],ft:68},l2:{a:[184,164],ft:68},a1:{g:[-80,-80]},a2:{g:[-80,-80]}}),d:220,e:'out',c:'Salta tan amunt com puguis, braços en fletxa'},
  {p:up(181,72),d:260,e:'out',c:'Salta tan amunt com puguis, braços en fletxa'},
  {p:ST(180,{hip:[181,99],l1:{a:[184,164],ft:68},l2:{a:[184,164],ft:68},a1:{g:[-60,-60]},a2:{g:[-60,-60]}}),d:260,e:'in',c:'Aterra suau, primer les puntes'},
  {p:ST(180,{hip:[166,128],t:-62,hd:-50,a1:{g:[50,50]},a2:{g:[50,50]}}),d:260,e:'out',h:350,c:'Aterra suau, genolls doblegats'},
  {p:ST(),d:700,h:400,c:'Descansa i repeteix'}]})}
{const B=[226,80,42],top=FLOOR-42-5;
 X('Salts a la caixa',{props:[{box:B}],frames:[
  {p:ST(166),d:400,h:500,c:'Caixa baixa i estable, que no es mogui'},
  {p:ST(166,{hip:[150,132],t:-55,hd:-45,a1:{g:[118,118]},a2:{g:[118,118]}}),d:650,h:150,c:'Baixa i porta els braços enrere'},
  {p:{hip:[200,80],t:-80,l1:{a:[214,128],ft:40,k:[1,-1]},l2:{a:[214,128],ft:40,k:[1,-1]},a1:{g:[-60,-60]},a2:{g:[-60,-60]}},d:380,e:'out',c:'Salta i aterra amb els dos peus sencers'},
  {p:{hip:[252,110],t:-60,hd:-50,l1:{a:[266,top],ft:0},l2:{a:[266,top],ft:0},a1:{g:[40,40]},a2:{g:[40,40]}},d:380,e:'in',h:300,c:'Salta i aterra amb els dos peus sencers'},
  {p:{hip:[266,top-73],t:-90,l1:{a:[266,top],ft:0},l2:{a:[266,top],ft:0}},d:600,h:400,c:'Dret a sobre de la caixa'},
  {p:{hip:[262,top-72],t:-90,l1:{a:[238,top-22],ft:0,k:[1,0]},l2:{a:[266,top],ft:0}},d:500,c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[216,98],t:-93,l1:{a:[194,124],ft:0,k:[1,0]},l2:{a:[264,top],ft:0}},d:350,c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[211,105],t:-93,l1:{a:[198,170],ft:0,k:[1,0]},l2:{a:[264,top],ft:0}},d:450,c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[216,112],t:-92,l1:{a:[198,G],ft:0,k:[1,0]},l2:{a:[262,top],ft:0},a1:{g:[100,95]},a2:{g:[70,80]}},d:800,c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[215,108],t:-91,l1:{a:[198,G],ft:0},l2:{a:[246,124],ft:0,k:[1,0]}},d:250,e:'lin',c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[214,104],t:-90,l1:{a:[198,G],ft:0},l2:{a:[210,122],ft:0,k:[1,0]}},d:300,c:'Baixa caminant, mai saltant enrere'},
  {p:{hip:[205,103],t:-90,l1:{a:[198,G],ft:0},l2:{a:[212,G],ft:0}},d:500,h:200,c:'Baixa caminant, mai saltant enrere'},
  {p:ST(166),d:900,h:200,c:'Descansa i repeteix'}]})}
X('Rem amb goma',{props:[{wall:304,side:'R'},{band:[302,78,'a1']}],frames:[
 {p:ST(165,{hip:[165,104],l1:{a:[172,G]},l2:{a:[158,G]},a1:{h:[215,62]},a2:{h:[213,64]}}),d:500,h:500,c:'Goma lligada davant, braços estirats'},
 {p:ST(165,{hip:[165,104],l1:{a:[172,G]},l2:{a:[158,G]},a1:{h:[182,80],e:[-1,.3]},a2:{h:[180,82],e:[-1,.3]}}),d:800,h:700,c:'Porta els colzes enrere i ajunta les escàpules'},
 {p:ST(165,{hip:[165,104],l1:{a:[172,G]},l2:{a:[158,G]},a1:{h:[215,62]},a2:{h:[213,64]}}),d:1000,h:200,c:'Torna lentament'}]});
X('Rotació externa d\'espatlla amb goma',{view:'front',fhand:'R',props:[{floor:1},{fband:[120,98]}],frames:[
 {p:{AR:[90,-90],sR:.25,AL:[100,95]},d:500,h:500,c:'Colze enganxat al cos, doblegat a 90°'},
 {p:{AR:[90,0],sR:1,AL:[100,95]},d:1000,h:500,c:'Gira l\'avantbraç cap enfora sense separar el colze'},
 {p:{AR:[90,-90],sR:.25,AL:[100,95]},d:1100,h:300,c:'Torna lentament. Goma suau'}]});
X('Y-T-W estirat',{view:'front',top:1,props:[{topmat:1}],frames:[
 {p:{AL:[100,95],AR:[80,85]},d:400,h:600,c:'Panxa avall (vist des de dalt), front a prop de terra'},
 {p:{AL:[-118,-118],AR:[-62,-62]},d:800,h:1000,c:'Y: braços amunt en diagonal, polzes al sostre'},
 {p:{AL:[180,180],AR:[0,0]},d:800,h:1000,c:'T: braços en creu'},
 {p:{AL:[152,-115],AR:[28,-65]},d:800,h:1000,c:'W: colzes enrere, ajunta les escàpules'},
 {p:{AL:[100,95],AR:[80,85]},d:800,h:300,c:'Descansa i repeteix'}]});
{const an=[80,165],sU=[196,123],hipU=lerpP(sU,an,50/len(sub(an,sU))),tU=Math.atan2(sU[1]-hipU[1],sU[0]-hipU[0])/R;
 const dy=160,sD=[an[0]+Math.sqrt(124*124-(dy-an[1])**2),dy],hipD=lerpP(sD,an,50/124),tD=Math.atan2(sD[1]-hipD[1],sD[0]-hipD[0])/R;
 const F=(hip,t)=>({hip,t,l1:{a:an,ft:122,k:[0,-1]},l2:{a:an,ft:122,k:[0,-1]},a1:{h:[198,G],e:[-1,-.4]},a2:{h:[198,G],e:[-1,-.4]}});
 X('Flexions',{props:[{mat:[50,250]}],frames:[
  {p:F(hipU,tU),d:500,h:500,c:'Mans sota les espatlles, cos recte'},
  {p:F(hipD,tD),d:1000,h:200,c:'Baixa el pit a prop de terra, colzes enrere'},
  {p:F(hipU,tU),d:800,h:400,c:'Empeny fort. Si costa, amb els genolls a terra'}]})}
{const toe=[194,G],up=55,ank=add(toe,dir(up+180,SEG.ft));
 X('Puntes de peu',{props:[{wall:224,side:'R'}],frames:[
  {p:ST(180,{l1:{a:[181,G]},l2:{a:[181,G]},a2:{h:[221,80]}}),d:400,h:500,c:'Dret, a prop d\'una paret'},
  {p:ST(180,{hip:[183,94],l1:{a:ank,ft:up},l2:{a:ank,ft:up},a2:{h:[221,80]}}),d:900,h:600,c:'Puja de puntetes a poc a poc'},
  {p:ST(180,{l1:{a:[181,G]},l2:{a:[181,G]},a2:{h:[221,80]}}),d:1000,h:300,c:'I baixa controlant'}]})}
{// Os, cranc i granota, avançant cap a la dreta
 const bear=(x,s)=>({hip:[x,118],t:14,hd:30,l1:{a:[x-8+s*8,G],ft:0,k:[1,.2]},l2:{a:[x-8-s*8,G],ft:0,k:[1,.2]},a1:{h:[x+54-s*8,G],e:[-1,0]},a2:{h:[x+54+s*8,G],e:[-1,0]}});
 const crab=(x,s)=>({hip:[x,140],t:192,hd:-140,f:1,l1:{a:[x+42+s*7,G],ft:0,k:[0,-1]},l2:{a:[x+42-s*7,G],ft:0,k:[0,-1]},a1:{h:[x-56-s*7,G],e:[-1,0]},a2:{h:[x-56+s*7,G],e:[-1,0]}});
 const frog=x=>({hip:[x,150],t:-32,hd:-20,l1:{a:[x+14,G],ft:0,k:[1,-.4]},l2:{a:[x+10,G],ft:0,k:[1,-.4]},a1:{h:[x+38,G],e:[0,-1]},a2:{h:[x+34,G],e:[0,-1]}});
 const fly=x=>({hip:[x,104],t:-30,hd:-20,l1:{a:[x-50,148],ft:150,k:[0,-1]},l2:{a:[x-52,146],ft:150,k:[0,-1]},a1:{g:[-30,-30]},a2:{g:[-34,-34]}});
 X('Caminar com animals',{props:[{mat:[10,340]}],frames:[
  {p:bear(70,1),d:500,h:200,c:'Os: mans i peus a terra, genolls enlaire'},
  {p:bear(86,-1),d:500,c:'Os: mans i peus a terra, genolls enlaire'},
  {p:bear(102,1),d:500,c:'Os: mans i peus a terra, genolls enlaire'},
  {p:bear(118,-1),d:500,h:300,c:'Os: mans i peus a terra, genolls enlaire'},
  {p:crab(190,1),d:1,h:500,c:'Cranc: panxa amunt, maluc enlaire'},
  {p:crab(204,-1),d:500,c:'Cranc: panxa amunt, maluc enlaire'},
  {p:crab(218,1),d:500,h:300,c:'Cranc: panxa amunt, maluc enlaire'},
  {p:frog(120),d:1,h:600,c:'Granota: ajupit, mans a terra...'},
  {p:fly(180),d:330,e:'out',c:'...i salta endavant!'},
  {p:frog(220),d:330,e:'in',h:500,c:'Aterra suau i torna-hi'},
  {p:bear(70,1),d:1,h:400,c:'Os: mans i peus a terra, genolls enlaire'}]})}
const norm2=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const BY=new Map(D.map(([k,v])=>[norm2(k),v]));
return {get:t=>BY.get(norm2(t)),svg,caption,vb,check,list:()=>D.map(d=>d[0])};
})();
// Reproductor: anima cada <div data-anim> visible; s'atura quan es tanca la targeta.
const ExAnimPlayer=(()=>{const live=new Set();let raf=0;
 function tick(now){for(const el of live){if(!el.isConnected||!el.offsetParent){live.delete(el);continue}
  const ex=EXANIM.get(el.dataset.anim);if(!ex)continue;const t=now-(+el.dataset.t0||0);const sv=el.querySelector('svg');if(!sv.dataset.vb){sv.setAttribute('viewBox',EXANIM.vb(ex));sv.dataset.vb=1}
  sv.innerHTML=EXANIM.svg(ex,t,el.dataset.cat);const c=EXANIM.caption(ex,t),cap=el.querySelector('.cap');if(cap.textContent!==c.c)cap.textContent=c.c;cap.classList.toggle('bad',c.bad)}
  raf=live.size?requestAnimationFrame(tick):0}
 return {start(el){el.dataset.t0=performance.now();live.add(el);if(!raf)raf=requestAnimationFrame(tick)},stop(el){live.delete(el)}}})();
