// Vuit validacions separades per animació, i un registre de comprovacions que coincideix amb els fitxers 3D que hi ha.
const a=require('assert'),fs=require('fs'),path=require('path'),{createHash}=require('crypto'),R=path.join(__dirname,'..'),V=require('../shared/vuit.js'),D=require('../shared/vuit-dades.js');
a.deepEqual(V.V.map(v=>v.k),['anatomia','biomecanica','reglament','pedagogia','evidencia','seguretat','transferencia','practica']);
// La petjada és la del fitxer: si algú canvia una animació, ha de tornar a passar «node scripts/vuit-dades.cjs», i les firmes anteriors cauen.
for(const f of fs.readdirSync(path.join(R,'nedadors/3d')).filter(f=>f.startsWith('a-'))){const id=f.slice(2,-3);a.equal(D.PETJADES[id],createHash('sha256').update(fs.readFileSync(path.join(R,'nedadors/3d',f))).digest('hex').slice(0,12),id+': passa node scripts/vuit-dades.cjs')}
// Avui no hi ha res firmat, i res no pot sortir com a validat.
a.equal(V.FIRMES.length,0);for(const id of Object.keys(D.PETJADES)){a(!V.validada(id),id);a(V.estat(id).every(x=>x.e==='pendent'||x.e==='no'),id)}
// El reglament només es revisa als estils i a les habilitats.
a.equal(V.estat('esquat').find(x=>x.k==='reglament').e,'no');a.equal(V.estat('estil-crol').find(x=>x.k==='reglament').e,'pendent');
for(const i of['alineacio','batuda','fletxa','impuls','rotacio']){const x=V.estat('aigua-'+i).find(x=>x.k==='reglament');a.equal(x.e,'no');a.match(x.txt,/habilitat bàsica a l'aigua/);a(!/en sec/.test(x.txt))}
// Una firma val per a una sola validació, demana totes les persones que toquen i cau si el dibuix canvia.
const h=D.PETJADES.esquat,f=(k,qui,o={})=>({quan:'2027-01-01',qui,id:'esquat',k,h,ok:true,...o}),e=(F,k)=>V.estat('esquat',F).find(x=>x.k===k);
a.equal(e([f('anatomia','nereu')],'anatomia').e,'fet');a.equal(e([f('anatomia','nereu')],'biomecanica').e,'pendent');a.equal(e([f('anatomia','entrenador')],'anatomia').e,'pendent','la firma de qui no toca no val');
a.equal(e([f('seguretat','nereu')],'seguretat').txt,'Pendent de l\'entrenador');a.equal(e([f('seguretat','nereu'),f('seguretat','entrenador')],'seguretat').e,'fet');
a.match(e([f('anatomia','nereu',{h:'vella'})],'anatomia').txt,/ha canviat/);a.equal(e([f('anatomia','nereu'),f('anatomia','nereu',{ok:false,nota:'genoll'})],'anatomia').txt,'S\'ha de corregir: genoll');
const tot=V.V.flatMap(v=>v.qui.map(q=>f(v.k,q)));a(V.validada('esquat',tot));a(!V.validada('esquat',tot.slice(1)));
// Cap moviment en sec entra més de 5 mm a terra, i cap no es queda quiet, dempeus i sense agafar-se, amb el centre de masses fora.
for(const[id,d]of Object.entries(D.DIBUIX)){a(d[1]<=5,id+': entra a terra');if(d[5])a(['crunch','llibre-obert'].includes(id),id+': quiet i fora del suport');if(d[2])a(d[7],id+': un contacte es mou i no es diu per què');a(V.dibuix(id).length>=2,id)}
console.log('vuit: proves correctes');
