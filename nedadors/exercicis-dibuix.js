// Il·lustracions dels exercicis en sec: fases fixes del moviment i, si es demana, el moviment sencer.
// Coordenades en unitats de dibuix, amb y cap amunt i terra a y=0. Una persona dreta fa uns 185.
// Vista de costat: {hip,t,b,h,l1,l2,a1,a2}. l1/a1 són els membres de davant. Angles en graus: 0 = dreta, 90 = amunt.
//  cama: {to:[x,y] turmell, k:±1} o {g:[cuixa,canyella]} o {kn:[x,y],sh:angle}; ft = angle del peu.
//  braç: {to:[x,y] canell, e:±1} o {g:[braç,avantbraç]}; st:1 = braç dret fins al punt.
//  gir 0-1: quant mira el tronc cap a qui ho veu (1 = pit de cara). hf: cap on mira el cap. par: membres en taronja (els contraris que treballen alhora).
// Vista des de dalt: {z:[x,y] centre, zt: gir en graus, AL, AR:[colze, mà]}, davant és amunt.
// Una fase pot dur m (entorn propi), sup, toc:[[x,y]] (punts de contacte, en verd), est:1 (vista fixa, fora del moviment) i dib(c) (dibuix lliure).
// Vista frontal (o des de dalt): {c:[x,y] pelvis,t, AL,AR,LL,LR:[[x,y] articulació,[x,y] extrem]} en coordenades absolutes.
const EXDIB=(()=>{
const R=Math.PI/180,T=56,UA=32,FA=28,TH=46,SH=44,FT=17,NK=23;
const pol=(p,a,l)=>[p[0]+Math.cos(a*R)*l,p[1]+Math.sin(a*R)*l],ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])/R,dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
const lr=(a,b,u)=>a+(b-a)*u,lp=(p,q,u)=>[lr(p[0],q[0],u),lr(p[1],q[1],u)],la=(a,b,u)=>a+(((b-a)%360+540)%360-180)*u;
let AVIS=null;
function ik(r,p,a,b,s,n){let d=dist(r,p);if(AVIS&&(d>a+b+1.5||d<Math.abs(a-b)-1.5))AVIS.push(`${n}: abast ${d.toFixed(0)} de ${a+b}`);d=Math.min(Math.max(d,Math.abs(a-b)+.1),a+b-.05);
 const base=ang(r,p),k=Math.acos((a*a+d*d-b*b)/(2*a*d))/R;return [pol(r,base+s*k,a),pol(r,base,d)]}
const PEU={g:[-90,-90],ft:0},BR={g:[-94,-84]};
function resol(p){const hip=p.hip,sh=pol(hip,p.t,T),hd=p.h??p.t,cap=pol(sh,hd,NK);
 const cama=(L,n)=>{let k,a;if(L.to)[k,a]=ik(hip,L.to,TH,SH,L.k||1,n);else if(L.kn){k=L.kn;a=pol(k,L.sh,SH)}else{k=pol(hip,L.g[0],TH);a=pol(k,L.g[1],SH)}return [k,a,pol(a,L.ft||0,FT)]};
 const brac=(A,n,o)=>{let e,m;if(A.to&&A.st){e=lp(o,A.to,.53);m=A.to}else if(A.to)[e,m]=ik(o,A.to,UA,FA,A.e||-1,n);else{e=pol(o,A.g[0],UA);m=pol(e,A.g[1],FA)}return [e,m,pol(m,A.m??ang(e,m),7)]};
 const w=(p.gir||0)*17,s1=w?pol(sh,p.t+90,w):sh,s2=w?pol(sh,p.t-90,w):sh;
 return {hip,sh,s1,s2,gir:p.gir||0,par:p.par||[],cap,hd,b:p.b||0,f:p.f||1,l1:cama(p.l1||PEU,'cama'),l2:cama(p.l2||p.l1||PEU,'cama 2'),a1:brac(p.a1||BR,'braç',s1),a2:brac(p.a2||p.a1||BR,'braç 2',s2)}}
// Passa d'una postura a l'altra: si totes dues tenen un punt fix (mà o peu recolzats), es mou el punt; si no, els angles.
function membre(A,B,ja,jb,u,cama){const x=cama?'ft':'m';if(A.to&&B.to){const o={...A,to:lp(A.to,B.to,u)};if(cama)o.ft=la(A.ft||0,B.ft||0,u);return o}
 const g=[0,1].map(i=>la(ang(i?ja[0]:ja.o,ja[i]),ang(i?jb[0]:jb.o,jb[i]),u));return cama?{g,ft:la(A.ft||0,B.ft||0,u)}:{g}}
function barreja(P,Q,u){if(P.z){const o={...P,z:lp(P.z,Q.z,u),zt:lr(P.zt||0,Q.zt||0,u)};for(const k of ['AL','AR'])o[k]=[0,1].map(i=>lp(P[k][i],Q[k][i],u));return o}
 if(P.c){const o={...P,c:lp(P.c,Q.c,u),t:la(P.t??90,Q.t??90,u)};for(const k of ['AL','AR','LL','LR'])o[k]=[0,1].map(i=>lp(P[k][i],Q[k][i],u));if(u>.5)o.f=Q.f;return o}
 const a=resol(P),b=resol(Q),o={hip:lp(P.hip,Q.hip,u),t:la(P.t,Q.t,u),h:la(a.hd,b.hd,u),b:lr(a.b,b.b,u),f:u<.5?a.f:b.f,gir:lr(a.gir,b.gir,u),par:u<.5?a.par:b.par};
 for(const k of ['l1','l2','a1','a2']){const c=k[0]==='l';a[k].o=c?a.hip:k==='a1'?a.s1:a.s2;b[k].o=c?b.hip:k==='a1'?b.s1:b.s2;o[k]=membre(P[k]||(k==='l2'&&P.l1)||(k==='a2'&&P.a1)||(c?PEU:BR),Q[k]||(k==='l2'&&Q.l1)||(k==='a2'&&Q.a1)||(c?PEU:BR),a[k],b[k],u,c)}return o}
// ——— Cos ———
const C={pell:'#e0a983',pell2:'#bd8560',sam:'#2f86c9',sam2:'#1f659c',pan:'#0b2a5b',pan2:'#1c3a69',peu:'#e9edf2',peu2:'#b9c4d0',cap:'#e0ab00',ull:'#10223a',par:'#ef7d1a',par2:'#d9650a'};
const MAL={pell:'#cfaea3',pell2:'#b59488',sam:'#a9a9b3',sam2:'#8e8e9a',pan:'#6d6f7c',pan2:'#7f818e',peu:'#e7e3e3',peu2:'#cfc8c8',cap:'#b9ab86',ull:'#444',par:'#b59488',par2:'#b59488'};
const F=n=>n.toFixed(1),Y=p=>`${F(p[0])} ${F(-p[1])}`;
const con=(p,q,a,b,c)=>{const an=ang(p,q),l=pol(p,an+90,a),r=pol(p,an-90,a),l2=pol(q,an+90,b),r2=pol(q,an-90,b);return `<path d="M${Y(l)}L${Y(l2)}A${b} ${b} 0 0 1 ${Y(r2)}L${Y(r)}A${a} ${a} 0 0 1 ${Y(l)}Z" fill="${c}"/>`};
const rod=(p,r,c)=>`<circle cx="${F(p[0])}" cy="${F(-p[1])}" r="${r}" fill="${c}"/>`;
const lin=(p,q,c,w,x='')=>`<path d="M${Y(p)}L${Y(q)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>`;
const cama=(h,L,c,l)=>{const s=l?'2':'';return con(L[0],L[1],6.6,4.4,c['pell'+s])+con(h,L[0],10,6.8,c['pell'+s])+con(h,lp(h,L[0],.55),10.6,8.8,c['pan'+s])+con(L[1],L[2],4.8,3.2,c['peu'+s])};
const brac=(s,A,c,l)=>{const x=l?'2':'';return con(A[0],A[1],4.7,3.5,c['pell'+x])+con(s,A[0],6.6,4.8,c['pell'+x])+con(A[1],A[2],3.9,2.8,c['pell'+x])+con(s,lp(s,A[0],.45),7,6,c['sam'+x])};
const tint=(c,j,k)=>j.par.includes(k)?{...c,pell:c.par,pell2:c.par2}:c;
function tronc(j,c){const m=lp(j.hip,j.sh,.5),n=ang(j.hip,j.sh)+90,q=pol(m,n,j.b*2),pt=u=>lp(lp(j.hip,q,u),lp(q,j.sh,u),u),am=[10.4,9.6,9.6,11,11.6,10.6,8].map((w,i)=>w+j.gir*[1,2,3,4,6,9,11][i]),E=[],D=[];
 am.forEach((w,i)=>{const u=i/6,p=pt(u),a=ang(pt(Math.max(0,u-.05)),pt(Math.min(1,u+.05)));E.push(pol(p,a+90,w));D.push(pol(p,a-90,w))});
 const pat=l=>l.map(Y).join('L'),cos=(a,b)=>`M${pat(E.slice(a,b))}L${pat(D.slice(a,b).reverse())}Z`;
 return `<path d="${cos(0,7)}" fill="${c.sam}" stroke="${c.sam}" stroke-width="3" stroke-linejoin="round"/><path d="${cos(0,3)}" fill="${c.pan}" stroke="${c.pan}" stroke-width="3" stroke-linejoin="round"/>`+rod(j.hip,10.8,c.pan)+rod(j.sh,8.6,c.sam)}
const caraF=(o,g,c)=>`<g transform="translate(${F(o[0])} ${F(-o[1])}) rotate(${F(g)})"><ellipse cy="-2" rx="10.2" ry="12.4" fill="${c.pell}"/><path d="M-10.6-3C-11-20 11-20 10.6-3Q0-8-10.6-3z" fill="${c.cap}"/><circle cx="-3.8" cy="0" r="1.3" fill="${c.ull}"/><circle cx="3.8" cy="0" r="1.3" fill="${c.ull}"/></g>`;
// Escot: diu que el pit mira cap aquí.
const escot=(j,c)=>{if(j.gir<.6)return'';const a=ang(j.hip,j.sh),q=pol(j.sh,a,7),v=pol(j.sh,a,-9);return `<path d="M${Y(pol(q,a+90,8))}L${Y(v)}L${Y(pol(q,a-90,8))}" fill="${c.pell2}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`};
function testa(j,c){const a=j.hd,o=j.cap,g=-a+90;if(j.gir>.6)return con(j.sh,o,5,4.6,c.pell2)+caraF(o,g,c);
 return con(j.sh,o,4.8,4.4,c.pell2)+`<g transform="translate(${F(o[0])} ${F(-o[1])}) rotate(${F(g)}) scale(${j.f} 1)"><ellipse cx="0" cy="-2" rx="10.4" ry="12.4" fill="${c.pell}"/><path d="M9.4 0q4.4 2.4 1 4.4z" fill="${c.pell}"/><path d="M-10.6 1.5C-12-20 12-20 10.4-4.5C4-5.5-2-4-4 2z" fill="${c.cap}"/><circle cx="6.2" cy="-.6" r="1.35" fill="${c.ull}"/></g>`}
function costat(p,c){const j=resol(p);const cap=testa(j,c),cos=tronc(j,c)+escot(j,c),x=k=>tint(c,j,k);
 return cama(j.hip,j.l2,x('l2'),1)+brac(j.s2,j.a2,x('a2'),j.gir<.6)+(j.gir>.6?cos+cap:cap+cos)+cama(j.hip,j.l1,x('l1'))+brac(j.s1,j.a1,x('a1'))}
// Des de dalt: espatlles, cap i braços.
function zenit(p,c){const a=p.zt||0,s=k=>pol(p.z,k==='AL'?180+a:a,19);let o=`<g transform="translate(${F(p.z[0])} ${F(-p.z[1])}) rotate(${F(-a)})"><ellipse cx="-8" cy="5" rx="5.5" ry="15" fill="${c.peu2}" transform="translate(0 -8)"/><ellipse cx="8" cy="-3" rx="5.5" ry="15" fill="${c.peu2}"/></g>`;
 for(const k of ['AL','AR']){const[e,m]=p[k];o+=con(e,m,4.7,3.6,c.pell)+con(s(k),e,6.6,4.8,c.pell)+rod(m,4.8,c.pell)+con(s(k),lp(s(k),e,.45),7.4,6,c.sam)}
 return o+`<g transform="translate(${F(p.z[0])} ${F(-p.z[1])}) rotate(${F(-a)})"><rect x="-25" y="-11" width="50" height="22" rx="11" fill="${c.sam}"/><path d="M-3-14.5L0-19L3-14.5z" fill="${c.pell}"/><ellipse cy="-2" rx="11" ry="13" fill="${c.cap}"/><path d="M0-14V10" stroke="#c39200" stroke-width="1.4"/></g>`}
function puntsF(p){const t=p.t??90,n=pol(p.c,t,T),s=[pol(n,t+90,17),pol(n,t-90,17)],h=[pol(p.c,t+90,8),pol(p.c,t-90,8)];return {n,s,h,cap:pol(n,p.h??t,NK)}}
function front(p,c,ex){const t=p.t??90,{n,s,h,cap}=puntsF(p);let o='';
 const cm=(a,L,d)=>{const f=ex.sup||p.pt?pol(L[1],p.pt??(t+180),9):[L[1][0]+d*6,L[1][1]-4];return con(L[0],L[1],6.6,4.6,c.pell)+con(a,L[0],10,6.8,c.pell)+con(a,lp(a,L[0],.55),10.4,8.6,c.pan)+con(L[1],f,4.6,3.8,c.peu)};
 const br=(a,A)=>con(A[0],A[1],4.7,3.6,c.pell)+con(a,A[0],6.6,4.8,c.pell)+rod(A[1],4.4,c.pell)+con(a,lp(a,A[0],.45),7,6,c.sam);
 const cos=[pol(s[0],t,2),pol(p.c,t+90,12.5),pol(p.c,t-90,12.5),pol(s[1],t,2)],w=pol(p.c,t,3);
 const dar=p.dar||'';const bs=k=>br(s[k==='AL'?0:1],p[k]);
 for(const k of ['AL','AR'])if(dar.includes(k))o+=bs(k);
 o+=con(n,cap,5,4.6,c.pell2)+cm(h[0],p.LL,-1)+cm(h[1],p.LR,1);
 o+=`<path d="M${cos.map(Y).join('L')}Z" fill="${c.sam}" stroke="${c.sam}" stroke-width="9" stroke-linejoin="round"/>`+con(p.c,w,13,14,c.pan);
 o+=`<g transform="translate(${F(cap[0])} ${F(-cap[1])}) rotate(${F(90-(p.h??t))})"><ellipse cy="-2" rx="10.2" ry="12.4" fill="${c.pell}"/>${p.f===-1?`<ellipse cy="-3" rx="10.6" ry="12.4" fill="${c.cap}"/>`:`<path d="M-10.6-3C-11-20 11-20 10.6-3Q0-8-10.6-3z" fill="${c.cap}"/><circle cx="-3.8" cy="0" r="1.3" fill="${c.ull}"/><circle cx="3.8" cy="0" r="1.3" fill="${c.ull}"/>`}</g>`;
 for(const k of ['AL','AR'])if(!dar.includes(k))o+=bs(k);return o}
// ——— Entorn i material ———
const GOMA='#d63a78';
// Goma de bucle lligada a la barra: fa la volta per sobre, passa per dins d'ella mateixa i s'estreny. obert: abans d'estrènyer. x,y: centre de la barra; k: escala.
const nus=(x,y,k,obert)=>{const h=obert?52:20,w=17,g=(d,c,a,cap='round')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${a}" stroke-linecap="${cap}" stroke-linejoin="round"/>`,
 u=`M${-w} 0V${h-10}Q${-w} ${h} ${-w+10} ${h}H${w-10}Q${w} ${h} ${w} ${h-10}V0`,v=`M${-w} -8V8M${w} -8V8`,l='M-5 0V92M5 0V92',f=k<1?l.replace(/92/g,'40'):l;
 return `<g transform="translate(${F(x)} ${F(-y)}) scale(${k})">${g(u,'#8f1f4d',11)+g(u,GOMA,8)+g(f,'#8f1f4d',9.5,'butt')+g(f,GOMA,7,'butt')}<path d="M${-w-14} 0H${w+14}" stroke="#7b8794" stroke-width="14"/>${g(v,'#8f1f4d',11)+g('M'+-w+' -8V14M'+w+' -8V14',GOMA,8)}</g>`};
function fons(ex,p){let s='';for(const q of ex.m||[]){
 if(q.matalas)s+=`<rect x="${q.matalas[0]}" y="0" width="${q.matalas[1]}" height="5" rx="2" fill="#8fc0d3"/>`;
 if(q.paret!=null)s+=`<rect x="${q.paret}" y="-260" width="12" height="260" fill="#c3ced8"/>`;
 if(q.marc)s+=`<rect x="${q.marc[0]-6}" y="${-q.marc[1]-14}" width="16" height="28" rx="3" fill="#b3bfca"/>`;
 if(q.muntant)s+=`<rect x="${q.muntant[0]}" y="-${q.muntant[1]}" width="8" height="${q.muntant[1]}" rx="3" fill="#b3bfca"/>`;
 if(q.caixa)s+=`<rect x="${q.caixa[0]}" y="${-q.caixa[2]}" width="${q.caixa[1]}" height="${q.caixa[2]}" rx="3" fill="#d9b98c" stroke="#a98552" stroke-width="2"/>`;
 if(q.cadira){const [x,y,w]=q.cadira;s+=`<path d="M${x+4} ${-y}V0M${x+w-4} ${-y}V0M${x+w-3} ${-y}V${-y-46}" stroke="#94714a" stroke-width="6" stroke-linecap="round"/><rect x="${x}" y="${-y}" width="${w}" height="7" rx="3" fill="#c59a66"/>`}
 if(q.barra)s+=q.barra.length>2?lin([q.barra[0],q.barra[1]],[q.barra[2],q.barra[1]],'#7b8794',6):'';
 if(q.llit)s+=`<rect x="${q.llit[0]}" y="${-q.llit[1]-q.llit[3]}" width="${q.llit[2]}" height="${q.llit[3]}" rx="12" fill="#cfe4ec"/>`;
 if(q.coixi)s+=`<rect x="${q.coixi[0]}" y="${-q.coixi[1]-q.coixi[3]}" width="${q.coixi[2]}" height="${q.coixi[3]}" rx="9" fill="#fff"/>`}return s}
function davant(ex,p,abans){let s='';const j=p.c||p.z?null:resol(p);for(const q of ex.m||[]){
 if(q.goma&&!abans){const h=j?j.a1[2]:p[q.goma[2]||'AR'][1];if(p.z)s+=`<rect x="${q.goma[0]-9}" y="${-q.goma[1]-9}" width="18" height="18" rx="3" fill="#b3bfca"/>`;s+=lin([q.goma[0],q.goma[1]],h,GOMA,3)+rod([q.goma[0],q.goma[1]],4,'#5b6878')}
 if(q.entre&&!abans)s+=lin(p.AL[1],p.AR[1],GOMA,3.4);
 if(q.barra&&q.barra.length===2&&!abans)s+=rod(q.barra,6,'#5b6878');
 if(q.pilota&&abans)s+=rod(pol(j.l1[0],-70,4),15,'#e76624');
 if(q.pal&&!abans){const a=ang(j.hip,j.sh),n=a+90;s+=lin(pol(pol(j.hip,n,13),a,-12),pol(pol(j.hip,n,13),a,90),'#94714a',4)}
 if(q.cinta&&!abans)s+=lin(j.a1[2],pol(j.l1[1],(j.l1[2]?ang(j.l1[1],j.l1[2]):0),7),'#7a4fb0',3.4);
 if(q.tovallola&&!abans)s+=`<rect x="${q.tovallola[0]-6}" y="${-q.tovallola[1]-9}" width="11" height="18" rx="4" fill="#fff" stroke="#b3bfca" stroke-width="1.5"/>`;
 if(q.gomam&&abans){const[x,b,...m]=q.gomam;s+=lin([x-3,b-8],[m[0]-3,m[1]-3],GOMA,4.5)+lin([x+3,b-8],[m[0]+3,m[1]+3],GOMA,4.5)+nus(x,b,.42)}
 if(q.gomap){const y=Math.min(p.LL[1][1],p.LR[1][1])-12,[x,b]=q.gomap;s+=abans?`<path d="M${Y([x-4,b-8])}L${Y([x-19,y+10])}M${Y([x+4,b-8])}L${Y([x+19,y+10])}" stroke="${GOMA}" stroke-width="4.5" stroke-linecap="round"/>`+nus(x,b,.42):`<path d="M${Y([x-19,y+10])}Q${Y([x-18,y-3])} ${Y([x,y-3])}Q${Y([x+18,y-3])} ${Y([x+19,y+10])}" fill="none" stroke="${GOMA}" stroke-width="4.5" stroke-linecap="round"/>`}
}return s}
const entorn=(ex,f)=>({...ex,m:f.m||ex.m,sup:f.sup??ex.sup});
const cosSvg=(ex,p,c)=>davant(ex,p,1)+(p.z?zenit(p,c):p.c?front(p,c,ex):costat(p,c))+davant(ex,p);
// Punts d'una postura, per enquadrar, per a les fletxes i per comprovar.
function punts(p){if(p.z)return {cap:p.z,ma:p.AR[1],ma2:p.AL[1],colze:p.AR[0],maluc:p.z,coll:pol(p.z,90,26),peu:pol(p.z,-90,18)};
 if(p.c){const q=puntsF(p);return {cap:q.cap,coll:q.n,maluc:p.c,ma:p.AR[1],ma2:p.AL[1],peu:p.LR[1],peu2:p.LL[1],genoll:p.LR[0],genoll2:p.LL[0]}}
 const j=resol(p);return {cap:j.cap,coll:j.sh,maluc:j.hip,ma:j.a1[1],ma2:j.a2[1],peu:j.l1[1],peu2:j.l2[1],genoll:j.l1[0],genoll2:j.l2[0],punta:j.l1[2],punta2:j.l2[2]}}
function quadre(ex){if(ex._q)return ex._q;let x0=1e9,x1=-1e9,y1=0;for(const f of ex.f)if(f.p&&!f.est)for(const q of Object.values(punts(f.p))){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}
 for(const q of ex.m||[]){if(q.caixa){x1=Math.max(x1,q.caixa[0]+q.caixa[1]);x0=Math.min(x0,q.caixa[0])}if(q.cadira)x1=Math.max(x1,q.cadira[0]+q.cadira[2]);if(q.paret!=null){x1=Math.max(x1,q.paret);x0=Math.min(x0,q.paret)}if(q.goma)x0=Math.min(x0,q.goma[0]),x1=Math.max(x1,q.goma[0]);if(q.barra&&q.barra.length>2)y1=Math.max(y1,q.barra[1]-8);if(q.llit){x0=Math.min(x0,q.llit[0]);x1=Math.max(x1,q.llit[0]+q.llit[2]-10);y1=Math.max(y1,q.llit[1]+q.llit[3]-14)}}
 if(ex.q)return ex._q=[ex.q[0],-ex.q[1],ex.q[2],ex.q[3]];x0-=20;x1+=20;y1+=22;let w=x1-x0,h=y1+12;const r=ex.sup?1.25:1.12;if(w/h<r){const d=(h*r-w)/2;x0-=d;w=h*r}else if(w/h>1.5){h=w/1.5;y1=h-12}return ex._q=[x0,-y1,w,h]}
const FLE='#c2410c';
function fletxa(ex,f,prev){if(f.ar===0||(!prev&&!Array.isArray(f.ar)))return'';let p,q,cb=f.cb??.22;
 if(Array.isArray(f.ar))[p,q]=f.ar;else{const a=punts(prev.p),b=punts(f.p);let k=f.ar;if(!k){let m=0;for(const n of ['ma','peu','genoll','maluc','coll','ma2','peu2'])if(dist(a[n],b[n])>m+4){m=dist(a[n],b[n]);k=n}if(m<12)return''}p=a[k];q=b[k]}
 if(f.sep){p=[p[0]+f.sep[0],p[1]+f.sep[1]];q=[q[0]+f.sep[0],q[1]+f.sep[1]]}
 const d=dist(p,q),m=pol(lp(p,q,.5),ang(p,q)+90,d*cb),a=ang(m,q),e=pol(q,a,-5);
 return `<path d="M${Y(p)}Q${Y(m)} ${Y(e)}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><path d="M${Y(p)}Q${Y(m)} ${Y(e)}" stroke="${FLE}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${Y(pol(q,a,3))}L${Y(pol(pol(q,a,-8),a+90,6))}L${Y(pol(pol(q,a,-8),a-90,6))}Z" fill="${FLE}" stroke="#fff" stroke-width="1"/>`}
const VERD='#0f9d58',TOC=l=>(l||[]).map(q=>`<circle cx="${F(q[0])}" cy="${F(-q[1])}" r="4.8" fill="${VERD}" stroke="#fff" stroke-width="2"/>`).join('');
// Fletxa recta entre dos punts; col: color.
const fl=(p,q,col=FLE,w=3.4)=>{const a=ang(p,q);return lin(p,pol(q,a,-6),'#fff',w+3.4)+lin(p,pol(q,a,-6),col,w)+`<path d="M${Y(pol(q,a,3))}L${Y(pol(pol(q,a,-8),a+90,6))}L${Y(pol(pol(q,a,-8),a-90,6))}Z" fill="${col}" stroke="#fff" stroke-width="1"/>`};
// Detall: l'esquena vista per darrere, amb les escàpules juntes o separades.
const lupa=(x,y,sep)=>{const e=k=>{const d=sep?14:5;return `<path d="M${k*d}-13L${k*(d+13)}-15L${k*(d+4)} 12Z" fill="#ffd166" stroke="#8a5a00" stroke-width="1.6" stroke-linejoin="round"/>`},f=k=>sep?fl([k*4,-22],[k*20,-22]):fl([k*22,-22],[k*5,-22]);
 return `<g transform="translate(${x} ${-y})"><circle r="37" fill="#fff" stroke="#0b2a5b" stroke-width="2.5"/><path d="M-6-32H6V-24Q24-23 29-14L22 27Q0 33-22 27L-29-14Q-24-23-6-24Z" fill="#2f86c9"/><path d="M0-22V28" stroke="#1f659c" stroke-width="2" stroke-dasharray="3 3"/>${e(-1)}${e(1)}${f(-1)}${f(1)}</g>`};
const D={};const visibles=ex=>ex.f.filter(f=>!f.v);
function escena(ex,dins,mal){const [x,y,w,h]=quadre(ex);return `<rect x="${F(x-50)}" y="${F(y-50)}" width="${F(w+100)}" height="${F(h+100)}" fill="${mal?'#fdeeee':'#f1f6fa'}"/>${fons(ex)}${ex.sup?'':lin([x-50,-1],[x+w+50,-1],'#9fb0bf',2.5)}${dins}`}
// Una fase fixa: la postura d'abans en transparent, la d'ara i la fletxa del que s'ha mogut.
function fase(id,i){const ex=D[id],V=visibles(ex),f=V[i],E=entorn(ex,f),prev=f.x||f.est?null:V.slice(0,i).reverse().find(g=>!g.x&&!g.est),c=f.x?MAL:C;E._q=quadre(ex);
 const [x,y,w,h]=E._q;return `<svg viewBox="${[x,y,w,h].map(F).join(' ')}" role="img" aria-label="${f.x?'Així no: ':''}${f.c.replace(/"/g,'')}">${escena(E,f.dib?f.dib(c,[x,y,w,h]):(prev&&f.gh!==0?`<g opacity=".2">${cosSvg(E,prev.p,C)}</g>`:'')+cosSvg(E,f.p,c)+fletxa(ex,f,prev)+TOC(f.toc)+(f.mes||''),f.x)}${f.x?`<g transform="translate(${F(x+w-20)} ${F(y+20)})"><circle r="13" fill="#b42318"/><path d="M-5-5L5 5M5-5L-5 5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g>`:''}</svg>`}
const fases=id=>visibles(D[id]).map((f,i)=>({svg:fase(id,i),c:f.c,mal:!!f.x}));
const mini=id=>{const V=visibles(D[id]).filter(f=>!f.x);let i=D[id].mini??V.length-1;const f=V[i],[x,y,w,h]=quadre(D[id]),E={...entorn(D[id],f),_q:[x,y,w,h]};return `<svg viewBox="${[x,y,w,h].map(F).join(' ')}" aria-hidden="true">${escena(E,f.dib?f.dib(C,[x,y,w,h]):cosSvg(E,f.p,C))}</svg>`};
// Fases que formen el moviment. Amb menys de dues no hi ha res a animar.
const movil=id=>D[id].f.filter(f=>!f.x&&!f.est).length>1;
// Moviment sencer, en bucle, sense la fase d'error.
function moment(id,ms){const ex=D[id],M=ex.f.filter(f=>!f.x&&!f.est),seq=ex.bucle?M:[...M,...M.slice(1,-1).reverse()],n=seq.length,PAS=900,PAU=650;let t=ms%(n*(PAS+PAU)),i=Math.floor(t/(PAS+PAU));t-=i*(PAS+PAU);
 const a=seq[i],b=seq[(i+1)%n],u=t<PAU?0:(t-PAU)/PAS,e=u<.5?2*u*u:1-(2-2*u)**2/2;return {p:e?barreja(a.p,b.p,e):a.p,c:(e<.5?a:b).c,f:e<.5?a:b}}
const quadreMov=(id,ms)=>{const ex=D[id],{p,c,f}=moment(id,ms),E={...entorn(ex,f),_q:quadre(ex)};return {html:escena(E,cosSvg(E,p,C)+(f.mes||'')),c,vb:quadre(ex).map(F).join(' ')}};
// Comprovació: abast dels membres i res per sota de terra, a cada fase i durant el moviment.
function comprova(id){const ex=D[id],o=new Set();const mira=(p,on,marge)=>{AVIS=[];if(!p.c&&!p.z)resol(p);AVIS.forEach(a=>o.add(on+' '+a));AVIS=null;if(ex.sup||p.z)return;for(const [k,q] of Object.entries(punts(p)))if(q[1]<(k==='cap'?9:/punta/.test(k)?-3:2)-marge)o.add(`${on} ${k} sota terra (${q[1].toFixed(0)})`)};
 ex.f.forEach((f,i)=>f.p&&mira(f.p,'fase '+(i+1),0));if(movil(id))for(let t=0;t<14000;t+=130)mira(moment(id,t).p,'moviment',4);return [...o]}
// ——— Postures ———
const dret=(x,o={})=>({hip:[x,95.8],t:90,l1:{to:[x,6]},...o});
const gr=(o={})=>({hip:[130,52],t:12.4,h:2,l1:{kn:[130,6],sh:180,ft:180},l2:{kn:[130,6],sh:180,ft:180},a1:{to:[184.7,4],st:1,m:0},...o});
const sup=(o={})=>({hip:[190,12],t:180,a1:{g:[0,0]},l1:{g:[0,0],ft:70},...o});
const FR=(o={})=>({c:[180,98],AL:[[160,122],[156,96]],AR:[[200,122],[204,96]],LL:[[170,52],[169,9]],LR:[[190,52],[191,9]],...o});
const M={matalas:[30,280]};
const X=(id,ex)=>D[id]=ex;
// Mobilitat
X('gat-vaca',{m:[M],f:[{p:gr(),c:'Mans sota les espatlles, genolls sota els malucs'},{p:gr({b:10,h:-62}),c:'Arrodoneix tota l\'esquena',ar:[[150,72],[150,96]],cb:0},{p:gr({b:-6,h:22}),c:'Deixa que s\'estiri tota, sense forçar la lumbar',ar:[[186,86],[206,96]],cb:0,gh:0}]});
{const o={hip:[172,62],t:90,l1:{g:[0,-90],ft:-70},l2:{g:[-7,-90],ft:-70},a2:{g:[-2,0]}};
X('llibre-obert',{sup:1,mini:2,q:[60,198,246,220],m:[{llit:[84,-16,200,208]},{coixi:[146,126,52,40]}],f:[
 {p:{...o,a1:{g:[4,2]}},c:'Estirat de costat, vist des de dalt. Coixí sota el cap i genolls junts (punt verd)',toc:[[218,60]]},
 {p:{...o,gir:.5,a1:{g:[80,86]}},c:'Aixeca el braç de dalt i comença a girar el pit',ar:'ma',cb:.15,toc:[[218,60]]},
 {p:{...o,gir:1,a1:{g:[180,180]}},c:'El pit queda mirant al sostre. Els genolls segueixen junts i quiets',ar:'ma',cb:.15,toc:[[218,60]]}]});}
X('extensio-cadira',{m:[{matalas:[40,130]},{cadira:[180,46,52]}],f:[{p:{hip:[116,52],t:13,l1:{kn:[120,6],sh:180,ft:180},a1:{g:[-10,70]}},c:'De genolls, amb l\'entrenador. Colzes a la cadira'},{p:{hip:[104,46],t:6,b:-3,h:-12,l1:{kn:[120,6],sh:180,ft:180},a1:{g:[8,95]}},c:'Maluc enrere i deixa baixar el pit entre els braços',ar:'maluc'}]});
X('extensio-paret',{m:[{paret:240}],f:[{p:{hip:[168,92],t:84,l1:{to:[156,6]},l2:{to:[148,6]},a1:{to:[232,140]}},c:'Dret, mans a la paret a l\'altura de les espatlles'},{p:{hip:[128,90],t:27,b:-2,h:18,l1:{to:[156,6]},l2:{to:[148,6]},a1:{to:[232,126],st:1}},c:'Maluc enrere i pit una mica avall. Els braços empenyen, no t\'hi pengis',ar:'maluc',cb:0}]});
X('lliscament-paret',{m:[{paret:228}],f:[{p:{hip:[193,93],t:88,l1:{to:[199,6]},l2:{to:[176,6]},a1:{g:[-28,90]},a2:{g:[-32,90]}},c:'Tot l\'avantbraç toca la paret, del colze a la mà (punts verds)',toc:[[227,132],[227,160]]},{p:{hip:[193,93],t:88,l1:{to:[199,6]},l2:{to:[176,6]},a1:{g:[30,90]},a2:{g:[26,90]}},toc:[[227,164],[227,192]],c:'Sense separar-lo, llisca amunt. L\'escàpula gira i puja amb el braç',ar:'ma',sep:[-12,0],cb:0}]});
{const o={AL:[[140,132],[112,130]],AR:[[202,122],[198,98]]};
X('cercles-maluc',{bucle:1,mini:2,m:[{paret:98}],f:[{p:FR(o),c:'Dret, una mà a la paret'},{p:FR({...o,LR:[[192,92],[192,50]]}),c:'Puja un genoll davant',ar:'genoll',cb:0},{p:FR({...o,LR:[[230,88],[228,45]]}),c:'Obre\'l cap enfora. La pelvis no gira',ar:'genoll'},{p:FR({...o,LR:[[206,58],[214,17]]}),c:'Baixa fent el cercle. Després, al revés',ar:'genoll'}]});}
{const o={c:[180,15],AL:[[146,44],[138,5]],AR:[[214,44],[222,5]],dar:'ALAR'};
X('eixugaparabrises',{mini:1,m:[{matalas:[70,220]}],f:[{p:{...o,LL:[[152,48],[140,9]],LR:[[208,48],[220,9]]},c:'Assegut, mans darrere, peus separats'},{p:{...o,LL:[[184,22],[142,10]],LR:[[242,18],[220,9]]},c:'Deixa caure els genolls cap a un costat, sense empènyer',ar:'genoll',cb:-.2},{p:{...o,LL:[[118,18],[140,9]],LR:[[176,22],[218,10]]},c:'Torna al centre i cap a l\'altre costat',ar:'genoll2',cb:.25}]});}
{const w=[{matalas:[110,80]},{paret:240}];
X('genoll-paret',{m:w,f:[{p:{hip:[172,52],t:88,l1:{to:[216,6]},l2:{kn:[172,6],sh:180,ft:180},a1:{to:[230,112]},a2:{to:[232,118]}},c:'Peu davant a un pam de la paret'},{p:{hip:[188,49],t:88,l1:{to:[216,6]},l2:{kn:[172,6],sh:180,ft:180},a1:{to:[230,106]},a2:{to:[232,112]}},c:'Genoll cap a la paret, en línia amb el peu. Taló a terra',ar:'genoll',cb:0,sep:[-4,12]}]});}
{const s=o=>({hip:[130,13],t:93,l1:{g:[0,0],ft:95},a1:{to:[160,30]},...o});
X('punta-flex',{m:[M],f:[{p:s(),c:'Assegut, cames estirades: puntes cap a tu'},{p:s({l1:{g:[0,0],ft:22}}),c:'Allarga l\'empenya sense arrugar els dits',ar:[[219,42],[243,25]],cb:.25},{p:s({l1:{g:[0,0],ft:62},l2:{g:[0,0],ft:25}}),c:'Després, un peu i l\'altre, a poc a poc',ar:0}]});}
// Activació
X('cercles-bracos',{bucle:1,mini:1,f:[{p:dret(180,{a1:{g:[-90,-86]}}),c:'Dret, costelles avall'},{p:dret(180,{a1:{g:[2,4]},a2:{g:[10,12]}}),c:'Braços endavant i amunt, lents',ar:'ma',cb:-.2},{p:dret(180,{a1:{g:[86,88]},a2:{g:[80,84]}}),c:'Passa prop de les orelles sense arquejar l\'esquena',ar:'ma',cb:-.2},{p:dret(180,{a1:{g:[182,184]},a2:{g:[174,178]}}),c:'Baixa per darrere fins on vagi còmode',ar:'ma',cb:-.2}]});
X('marxa-genolls',{bucle:1,f:[{p:dret(180,{par:['l1','a2'],l1:{g:[2,-88]},l2:{to:[180,6]},a1:{g:[-128,-40]},a2:{g:[-52,48]}}),c:'En taronja, els que pugen alhora: una cama i el braç contrari'},{p:dret(180,{par:['l2','a1'],l1:{to:[180,6]},l2:{g:[2,-88]},a1:{g:[-52,48]},a2:{g:[-128,-40]}}),c:'Ara l\'altra cama i l\'altre braç. Esquena llarga',ar:0}]});
{const l={hip:[172,79],l1:{to:[202,6]},l2:{to:[132,15],ft:-50}};
X('gambada-rotacio',{f:[{p:dret(172,{a1:{g:[0,0]},a2:{g:[4,4]}}),c:'Dret, braços endavant'},{p:{...l,t:90,a1:{g:[0,0]},a2:{g:[4,4]}},c:'Fes una passa curta i baixa només una mica',ar:'peu',gh:1,sep:[0,12]},{p:{...l,t:90,gir:1,a1:{g:[180,180]},a2:{g:[0,0]}},c:'Gira el pit cap a la cama de davant: ara es veu de cara. El braç va amb el pit',ar:[[212,122],[140,122]],cb:-.22}]});}
X('balanceig-cames',{m:[{paret:240}],f:[{p:dret(180,{a2:{to:[234,130]},l2:{to:[180,6]}}),c:'Una mà a la paret'},{p:dret(180,{a2:{to:[234,130]},l2:{to:[180,6]},l1:{g:[-62,-66],ft:15}}),c:'Porta la cama endavant, curt i lent',ar:'peu'},{p:dret(180,{a2:{to:[234,130]},l2:{to:[180,6]},l1:{g:[-104,-114],ft:-30}}),c:'I enrere, sense arquejar la lumbar',ar:'peu',cb:-.22}]});
X('obrir-goma',{m:[{entre:1}],f:[{p:FR({AL:[[152,134],[166,150]],AR:[[208,134],[194,150]]}),c:'Goma lleugera davant del pit, braços gairebé estirats'},{p:FR({AL:[[142,146],[125,152]],AR:[[218,146],[235,152]]}),c:'Obre fins on vagi còmode. No cal arribar a la creu',ar:'ma',cb:.15}]});
// Tronc
{const b=o=>sup({a1:{g:[90,90]},a2:{g:[90,90]},l1:{g:[90,0],ft:70},l2:{g:[90,0],ft:70},...o});
X('dead-bug',{m:[M],f:[{p:b(),c:'Braços al sostre, genolls sobre els malucs'},{p:b({par:['a2','l1'],a2:{g:[166,166]},l1:{g:[14,8],ft:70}}),c:'En taronja: allarga un braç i la cama contrària. La lumbar no es mou',ar:'peu'},{p:b({par:['a1','l2'],a1:{g:[166,166]},l2:{g:[14,8],ft:70}}),c:'Torna i fes-ho amb l\'altre braç i l\'altra cama',ar:'ma',cb:.22}]});}
X('bird-dog',{m:[M],mini:1,f:[{p:gr(),c:'A quatre grapes, esquena llarga'},{p:gr({par:['l1','a2'],l1:{g:[180,180],ft:200},a2:{g:[8,8]}}),c:'En taronja: allarga una cama i el braç contrari. El maluc no gira',ar:'peu',cb:-.2},{p:gr({b:-9,h:35,l1:{g:[158,152],ft:170},a2:{g:[24,24]}}),x:1,c:'Pujar massa la cama i enfonsar la lumbar'}]});
{const pl=o=>({hip:[144.6,27.5],t:8.7,l1:{to:[56,14],ft:-62},a1:{g:[-90,0]},...o});
X('planxa-frontal',{m:[M],mini:0,f:[{p:{hip:[150,23],t:14,l1:{kn:[106,7],sh:172,ft:180},a1:{g:[-90,0]}},c:'Genolls a terra i colzes sota les espatlles. Ja és l\'exercici sencer'},{p:pl(),c:'Més endavant, sense genolls: orella, maluc i taló en línia',ar:[[106,20],[104,42]],cb:0},{p:pl({hip:[147,13],t:23,b:-4}),x:1,c:'El maluc cau i l\'esquena s\'enfonsa: para'}]});}
X('planxa-lateral',{m:[M],f:[{p:{c:[150,18],t:27,pt:-90,AL:[[176,64],[156,38]],AR:[[215,5],[226,5]],dar:'AR',LL:[[106,20],[64,16]],LR:[[106,12],[62,9]]},c:'De costat, colze sota l\'espatlla'},{p:{c:[152,41],t:14,pt:-90,AL:[[178,80],[158,54]],AR:[[213,6],[226,5]],dar:'AR',LL:[[107,35],[64,24]],LR:[[109,22],[66,11]]},c:'Puja el maluc fins a fer una línia. Pit obert',ar:'maluc',cb:0}]});
X('fletxa-terra',{m:[M],mini:1,f:[{p:sup({a1:{g:[90,90]},l1:{to:[236,6],ft:0}}),c:'Panxa amunt, genolls doblegats, lumbar a terra'},{p:sup({a1:{g:[168,168]},l1:{to:[236,6],ft:0}}),c:'Una opció: només els braços enrere',ar:'ma'},{p:sup({a1:{g:[90,90]},l1:{g:[24,24],ft:15}}),c:'L\'altra: només les cames, braços al sostre',ar:0,gh:0},{p:sup({a1:{g:[168,168]},l1:{g:[20,20],ft:15}}),c:'Tot alhora, quan cada part surt bé sola. Respira',ar:'ma'}]});
{const g=[{goma:[100,118]}];
X('antirotacio',{sup:1,mini:1,q:[72,214,226,226],m:g,f:[{est:1,sup:0,m:[{muntant:[84,150]},{goma:[90,130]}],p:FR({AL:[[160,118],[178,130]],AR:[[200,118],[184,130]]}),c:'De cara: la goma ve d\'un costat, a l\'altura del pit. Mans juntes al pit'},
 {p:{z:[196,92],AL:[[170,104],[192,117]],AR:[[222,104],[199,117]]},c:'Des de dalt: la goma tira cap al costat'},
 {p:{z:[196,92],AL:[[186,120],[193,150]],AR:[[206,120],[199,150]]},c:'Estira els braços endavant. El tronc no gira cap a la goma',ar:'ma',cb:0,sep:[16,0]}]});}
// Escàpula i espatlla
{const o={hip:[162,95.5],l1:{to:[162,6]},l2:{to:[154,6]}};
X('escapular-paret',{m:[{paret:240}],q:[56,208,206,220],f:[{p:{...o,t:79,h:80,a1:{to:[232,142],st:1}},c:'Colzes estirats i cos quiet. Les escàpules s\'ajunten',mes:lupa(104,150,0)},{p:{...o,t:81.5,h:80,a1:{to:[232,142],st:1}},c:'Empeny la paret: les escàpules se separen. Malucs i peus no es mouen',ar:0,gh:0,mes:lupa(104,150,1)}]});}
X('flexio-escapular',{m:[M],q:[26,154,216,166],f:[{p:gr({t:10,h:4}),c:'Esquena plana i colzes estirats. Deixa que les escàpules s\'ajuntin',mes:lupa(74,108,0)},{p:gr({t:14.5,h:4}),c:'Empeny el terra: les escàpules se separen. La columna no es doblega',ar:[[186,82],[186,100]],cb:0,gh:0,mes:lupa(74,108,1)}]});
{const o={c:[180,92],f:-1,LL:[[172,46],[171,4]],LR:[[188,46],[189,4]],pt:-90},L=[{llit:[78,-14,204,222]}];
X('t-i-w',{sup:1,mini:1,m:L,f:[{p:{...o,AL:[[136,136],[130,163]],AR:[[224,136],[230,163]]},c:'Boca avall, vist des de dalt. W: colzes doblegats'},{p:{...o,AL:[[132,148],[104,148]],AR:[[228,148],[256,148]]},c:'T: braços en creu',ar:'ma',cb:.1},{est:1,m:[],c:'Vist des del cap: les mans s\'enlairen un dit de l\'estora. El front no',dib:(c,[x,y,w,h])=>{const k=x+w/2,b=y+h*.62,B=s=>{const p=[k+s*20,-b+13],q=[k+s*46,-b+20],m=[k+s*72,-b+25],m0=[k+s*72,-b+5];return `<g opacity=".25">${con([p[0],-b+9],m0,5.6,3.6,c.pell)}</g>`+con(q,m,4.7,3.6,c.pell)+con(p,q,6.6,4.8,c.pell)+con(p,lp(p,q,.45),7,6,c.sam)+fl([k+s*86,-b+4],[k+s*86,-b+28])};
  return `<rect x="${F(k-94)}" y="${F(b)}" width="188" height="9" rx="4" fill="#8fc0d3"/><ellipse cx="${F(k)}" cy="${F(b-14)}" rx="27" ry="13" fill="${c.sam}"/>${B(-1)}${B(1)}<circle cx="${F(k)}" cy="${F(b-14)}" r="13" fill="${c.cap}"/><path d="M${F(k)} ${F(b-27)}V${F(b-1)}" stroke="#c39200" stroke-width="1.6"/>`}}]});}
{const o={AL:[[156,122],[158,98]]};
X('rotacio-externa',{m:[{muntant:[96,140]},{goma:[104,122,'AR']},{tovallola:[196,128]}],f:[{p:FR({...o,AR:[[202,122],[182,124]]}),c:'Colze al costat amb una tovallola, mà davant la panxa'},{p:FR({...o,AR:[[202,122],[230,124]]}),c:'Gira la mà enfora. El colze no es mou',ar:'ma',cb:.25}]});}
// Tracció i empenta
{const o={hip:[150,92],l1:{to:[160,6]},l2:{to:[136,6]}};
X('rem-goma',{m:[{paret:288},{goma:[288,122]}],f:[{p:dret(150,{...o,a1:{to:[208,132]},a2:{to:[207,134]}}),c:'Goma ben ancorada a l\'altura del pit'},{p:dret(150,{...o,a1:{g:[-122,8]},a2:{g:[-118,10]}}),c:'Colze enrere i escàpula, alhora. Tronc quiet',ar:'ma',cb:0,sep:[0,16]}]});}
X('rem-invertit',{m:[{matalas:[110,200]},{barra:[158,108]}],f:[{p:{hip:[204,32],t:165.7,l1:{to:[291,10],ft:62},a1:{to:[157,102],e:1}},c:'Barra provada, que no roda. Cos recte, talons a terra'},{p:{hip:[213.5,55],t:148.6,l1:{to:[291,10],ft:55},a1:{to:[157,102],e:1}},c:'Porta el pit cap a la barra sense doblegar el maluc',ar:'coll',cb:0,sep:[-16,-4]}]});
{const F1={hip:[147.2,44.2],t:19.6,l1:{to:[62.5,14],ft:-62},a1:{to:[200,4],m:0}};
X('flexions',{m:[M],mini:0,f:[{p:F1,c:'Mans sota les espatlles, cos en una línia'},{p:{hip:[152,19],t:2,l1:{to:[62.5,14],ft:-62},a1:{to:[200,4],m:0}},c:'Baixa tot alhora, colzes a uns 45° del cos',ar:'coll',cb:0,sep:[22,0]},{p:{...F1,hip:[150,26],t:41,b:-5,h:20},x:1,c:'El maluc cau i les espatlles pugen a les orelles'}]});}
{const o={AL:[[142,186],[146,212]],AR:[[218,186],[214,212]]};
const b={barra:[110,216,250]},m=[b,{gomap:[180,216]}];
 X('dominada-ajuda',{m,mini:2,f:[{est:1,m:[],sup:1,c:'L\'entrenador posa la goma: volta a la barra, la passa per dins d\'ella mateixa i l\'estreny al mig',dib:(c,[x,y,w,h])=>{const Q=[x+w*.27,x+w*.75],t=y+h*.3,k=w/210;
   return Q.map((q,i)=>`<path d="M${F(q-w*.19)} ${F(t)}H${F(q+w*.19)}" stroke="#7b8794" stroke-width="${F(14*k)}" stroke-linecap="round"/>`+nus(q,-t,k,!i)).join('')+fl([Q[0]+32*k,-t-52*k],[Q[0]+32*k,-t-92*k])+fl([x+w*.47,-t-34*k],[x+w*.56,-t-34*k],'#0b2a5b')+`<g transform="translate(${F(Q[1])} ${F(t+112*k)})"><circle r="13" fill="${VERD}"/><path d="M-6 0L-2 5L6-5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`}},
  {p:{c:[180,108],pt:-90,f:-1,AL:[[152,187],[150,213]],AR:[[208,187],[210,213]],LL:[[172,64],[173,24]],LR:[[188,64],[187,24]]},c:'Vist per darrere. Els dos peus dins la goma, que t\'empeny amunt. L\'entrenador, al costat',toc:[[180,9]]},
  {p:{c:[180,138],pt:-90,f:-1,AL:[[143,180],[150,213]],AR:[[217,180],[210,213]],LL:[[172,94],[173,54]],LR:[[188,94],[187,54]]},toc:[[180,39]],c:'Puja portant els colzes cap a les costelles',ar:'maluc',cb:0,sep:[34,0]},
  {est:1,m:[{caixa:[148,64,16]},b,{gomam:[180,216,258,150]}],p:{c:[180,108],pt:-90,f:-1,AL:[[152,187],[150,213]],AR:[[208,187],[210,213]],LL:[[171,66],[171,25]],LR:[[189,66],[189,25]]},c:'Per acabar, peus al calaix i mans a la barra. L\'entrenador aguanta la goma i la treu',mes:con([300,128],[280,138],8,6.5,'#2e7d5b')+con([282,137],[262,148],5,4,C.pell2)+rod([258,150],5.6,C.pell2)}]});}
// Tren inferior
{const o={hip:[150,54],t:60,h:68,l1:{to:[180,6]},a1:{g:[4,4]}};
X('esquat',{mini:1,f:[{p:dret(180,{a1:{g:[-2,-2]}}),c:'Peus a l\'amplada dels malucs'},{p:o,c:'Seu enrere i avall. Talons a terra, genolls cap als dits',ar:'maluc',cb:.1},{p:{...o,t:34,b:9,h:20,l1:{to:[180,14],ft:-34}},x:1,c:'Talons enlaire i esquena rodona'}]});}
{const o={hip:[152,89],t:32,h:32,l1:{to:[178,6]},a1:{to:[190,132],e:1},a2:{to:[150,108],e:1}};
X('frontissa',{m:[{pal:1}],mini:1,f:[{p:dret(180,{h:90,a1:{to:[162,165],e:1},a2:{to:[164,112],e:1}}),c:'Pal tocant cap, esquena i sacre'},{p:o,c:'Maluc enrere. El pal no perd cap dels tres contactes',ar:'maluc',cb:0},{p:{...o,b:13,h:4,hip:[158,86]},x:1,c:'L\'esquena s\'arrodoneix i el pal se separa'}]});}
{const o={a1:{to:[186,5]},l1:{to:[232,6]}};
X('pont-glutis',{m:[M],f:[{p:sup({hip:[186,12],...o}),c:'Peus a terra, a prop dels glutis'},{p:sup({hip:[182.6,32.6],t:200,h:183,...o}),c:'Puja el maluc: espatlla, maluc i genoll en línia',ar:'maluc',cb:0,sep:[-14,16]}]});}
X('gambada-enrere',{f:[{p:dret(196,{a1:{to:[200,104]}}),c:'Dret, mans a la cintura'},{p:{hip:[176,53],t:86,l1:{to:[200,6]},l2:{kn:[166,9],sh:166,ft:-65},a1:{to:[180,62]}},c:'Passa enrere i baixa. El genoll va cap on mira el peu',ar:'peu2',cb:.12,sep:[0,14]}]});
X('puntes-peu',{m:[{paret:240}],f:[{p:dret(180,{a2:{to:[234,130]}}),c:'Una mà a la paret, genolls estirats'},{p:{hip:[184,107],t:90,l1:{to:[182,17.4],ft:-55},a1:BR,a2:{to:[234,140]}},c:'Puja amb el pes repartit a l\'avantpeu. Baixa en tres segons',ar:[[158,14],[158,40]],cb:0}]});
{const o={a1:{to:[186,5]},l1:{to:[230,6]}};X('adductors-pilota',{m:[M,{pilota:1}],mini:1,q:[82,122,184,134],f:[{est:1,p:sup({hip:[182,12],...o}),c:'De costat: panxa amunt, peus a terra i pilota tova entre els genolls'},{est:1,m:[],c:'Vist des dels peus: prem fluix amb els dos genolls cap al centre. Respira',dib:(c,[x,,w])=>{const k=x+w/2,g=s=>[k+s*21,60];
  return `<rect x="${F(k-70)}" y="0" width="140" height="5" rx="2" fill="#8fc0d3"/><ellipse cx="${F(k)}" cy="-13" rx="27" ry="13" fill="${c.sam2}"/><circle cx="${F(k)}" cy="-24" r="10" fill="${c.pell2}"/><path d="M${F(k-10.5)}-25a10.5 10.5 0 0 1 21 0z" fill="${c.cap}"/>`+[-1,1].map(s=>con([k+s*11,16],g(s),10.6,8.8,c.pan2)+con(g(s),[k+s*20,12],8,5,c.pell)+con([k+s*20,9],[k+s*21,3],6.4,6.4,c.peu)).join('')+rod([k,60],14,'#e76624')+[-1,1].map(s=>rod(g(s),8.4,c.pell)+fl([k+s*62,60],[k+s*34,60])).join('')}}]});}
// Potència
const cop=(x,o={})=>({hip:[x-24,68],t:62,h:72,l1:{to:[x,6]},a1:{g:[-118,-112]},...o});
{const pu=(o={})=>({hip:[182,105.8],t:90,l1:{to:[180,16.2],ft:-55},...o});
X('aterratge',{mini:2,f:[{p:pu({a1:{g:[84,88]},a2:{g:[78,82]}}),c:'De puntetes, amb les puntes a terra (punt verd). Braços amunt',toc:[[190,1]]},{p:{hip:[168,88],t:76,h:80,l1:{to:[180,6]},a1:{g:[10,20]},a2:{g:[4,14]}},c:'Baixa a poc a poc. Els talons toquen a terra i frenes tu',ar:'maluc',cb:0,sep:[-24,4]},{p:cop(180),c:'Queda\'t quiet dos segons a mig esquat. Peus sencers, genolls en línia',ar:'maluc',cb:0,sep:[-20,0],toc:[[180,1],[197,1]]}]});}
X('salt-vertical',{bucle:1,mini:1,f:[{p:cop(180),c:'Agafa impuls: maluc enrere, braços enrere'},{p:{hip:[182,132],t:90,l1:{g:[-90,-92],ft:-70},a1:{g:[84,88]},a2:{g:[80,84]}},c:'Salta recte amunt, com una fletxa',ar:'maluc',cb:0,sep:[-34,0]},{p:cop(180,{a1:{g:[-30,-10]}}),c:'Aterra suau i quiet. Torna a començar des de zero',ar:'maluc',cb:0,sep:[34,0]}]});
X('salt-horitzontal',{bucle:1,mini:1,f:[{p:cop(110),c:'Dos peus a terra, braços enrere'},{p:{hip:[172,100],t:52,h:62,l1:{g:[-112,-128],ft:-60},a1:{g:[40,42]},a2:{g:[34,36]}},c:'Empeny el terra enrere i surt llarg i baix',ar:'maluc',cb:-.12},{p:cop(262,{hip:[228,60],a1:{g:[-5,5]}}),c:'Aterra amb els dos peus i aguanta quiet',ar:'maluc',cb:-.12}]});
{const o=(x,s)=>({hip:[x,63],t:1,h:0,par:s>0?['l1','a2']:['l2','a1'],l1:{kn:[x+s*12,20],sh:187,ft:-60},l2:{kn:[x-s*12,20],sh:187,ft:-60},a1:{to:[x+56-s*10,4],m:0,st:1},a2:{to:[x+56+s*10,4],m:0,st:1}});
X('os',{m:[M],f:[{p:gr(),c:'Comença a quatre grapes, esquena plana'},{p:o(130,1),c:'Aixeca els genolls només un pam. El maluc no puja més que les espatlles',ar:[[104,8],[104,30]],cb:0,gh:0},{p:o(150,-1),c:'En taronja: avança una mà i el peu contrari, amb passes curtes',ar:[[150,84],[184,84]],cb:0}]});}
// Estiraments
X('pectoral',{sup:1,mini:0,q:[84,212,224,224],m:[{marc:[258,112]}],f:[{est:1,sup:0,m:[{muntant:[240,190]}],p:FR({AL:[[161,122],[158,96]],AR:[[228,134],[235,162]]}),c:'De cara: avantbraç al marc i colze una mica per sota de l\'espatlla (ratlla)',toc:[[238,136],[238,160]],mes:lin([176,151],[250,151],'#0b2a5b',2,'stroke-dasharray="5 6"')},
 {p:{z:[196,96],AL:[[172,78],[174,104]],AR:[[241,101],[246,112]]},c:'Des de dalt: colze al costat, no darrere'},
 {p:{z:[196,106],zt:4,AL:[[172,89],[174,114]],AR:[[241,103],[246,112]]},c:'Passa molt curta endavant. Atura\'t a la primera tensió al pit: el braç gairebé no queda enrere',ar:[[196,136],[196,160]],cb:0}]});
X('dorsal-genolls',{m:[M],f:[{p:gr(),c:'A quatre grapes'},{p:gr({hip:[106,42],t:0,h:-8,a1:{to:[212,4],st:1,m:0}}),c:'Maluc una mica enrere i mans llargues. Espatlles actives, sense penjar-te',ar:'maluc',cb:0,sep:[-6,14]}]});
X('brac-creuat',{f:[{p:FR(),c:'Dret, espatlles relaxades'},{p:FR({AR:[[168,146],[141,150]],AL:[[146,126],[168,138]]}),c:'Creua el braç i aguanta\'l per sobre del colze, sense estirar',ar:'ma',cb:-.25}]});
X('quadriceps',{m:[{paret:240}],f:[{p:dret(180,{a2:{to:[234,130]},l2:{to:[180,6]}}),c:'Una mà a la paret'},{p:dret(180,{par:['l1'],l2:{to:[180,6]},l1:{g:[-92,106],ft:190},a1:{to:[167.5,95]},a2:{to:[234,130]}}),mes:`<circle cx="166" cy="-93" r="13" fill="none" stroke="${VERD}" stroke-width="3.4"/>`,c:'La mà agafa el turmell de la cama taronja (cercle verd), no el peu. Genolls junts i pelvis recta',ar:[[204,20],[200,64]],cb:.2}]});
X('isquios-cinta',{m:[M,{cinta:1}],mini:1,f:[{p:sup({l2:{to:[236,6]},l1:{g:[90,20],ft:100},a1:{to:[168,56],e:1}}),c:'Panxa amunt, cinta a la planta del peu'},{p:sup({l2:{to:[236,6]},l1:{g:[76,72],ft:160},a1:{to:[164,60],e:1}}),c:'Estira el genoll fins a notar tensió darrere la cuixa. Esquena a terra',ar:'peu',cb:.2}]});
{const l2={kn:[158,6],sh:180,ft:180};X('flexor-maluc',{m:[M],f:[{p:{hip:[158,52],t:90,l1:{to:[203,6]},l2,a1:{to:[186,62]}},c:'Un genoll a terra, l\'altre peu davant'},{p:{hip:[171,50],t:91,b:1,l1:{to:[203,6]},l2,a1:{to:[200,62]}},c:'Prem el glutis i avança una mica, sense arquejar',ar:'maluc',cb:0,sep:[-6,18]}]});}
X('bessons',{m:[{paret:246}],mini:1,f:[{p:{hip:[180,95],t:87,l1:{to:[178,6]},l2:{to:[186,6]},a1:{to:[238,134]}},c:'Mans a la paret'},{p:{hip:[168,85],t:78,l1:{to:[127,6]},l2:{to:[198,6]},a1:{to:[238,134]}},c:'Cama de darrere ben estirada i taló a terra (punt verd)',ar:'peu',cb:0,sep:[0,14],toc:[[124,1]]},{est:1,p:{hip:[169,78],t:81,l1:{to:[129,6],k:1},l2:{to:[198,6]},a1:{to:[238,128]}},c:'Variant, si t\'ho diu l\'entrenador: genoll de darrere una mica doblegat, taló a terra',toc:[[126,1]]}]});
{const o={c:[180,15],AL:[[154,40],[172,14]],AR:[[206,40],[188,14]]};X('papallona-assegut',{m:[{matalas:[90,180]}],f:[{p:{...o,LL:[[146,40],[170,10]],LR:[[214,40],[190,10]]},c:'Assegut, plantes dels peus juntes'},{p:{...o,LL:[[134,24],[170,10]],LR:[[226,24],[190,10]]},c:'Deixa baixar els genolls sols. No els empenyis',ar:'genoll',cb:-.2,sep:[8,0]}]});}
return {ids:()=>Object.keys(D),te:id=>!!D[id],fases,mini,movil,quadreMov,comprova,durada:id=>D[id].f.length}})();
// Reproductor del moviment: només corre mentre és a la pantalla.
const ExMov=(()=>{let el=null,raf=0,t0=0;const pas=t=>{if(!el||!el.isConnected){raf=0;el=null;return}t0=t0||t;const q=EXDIB.quadreMov(el.dataset.mov,t-t0),s=el.querySelector('svg');s.setAttribute('viewBox',q.vb);s.innerHTML=q.html;const c=el.querySelector('p');if(c&&c.textContent!==q.c)c.textContent=q.c;raf=requestAnimationFrame(pas)};
 return {engega(e){el=e;t0=0;if(!raf)raf=requestAnimationFrame(pas)},para(){el=null}}})();
if(typeof module!=='undefined')module.exports=EXDIB;
