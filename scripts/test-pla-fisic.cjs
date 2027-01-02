// El pla de físic d'un cicle: vuit tipus, sense classificar per l'exercici, i avisos que no canvien res.
const as=require('assert'),F=require('../shared/pla-fisic.js'),K=require('../shared/dosi.js');
as.equal(Object.keys(F.T).length,8);for(const k in F.T){const t=F.T[k];as(t.ob&&t.q,k);for(const f of t.f)as(K.PERFILS[f]||['hip','mob','flex','iso','tec','fr'].includes(f),k+f)}
as.equal(F.neteja({}),null);as.deepEqual(F.neteja({o:' x ',d:{1:{t:'pot',l:'zz'},9:{t:'pot'},2:{t:'no'}}}),{o:'x',d:{1:{t:'pot',l:'despres',m:'aigua'}}});
as.equal(F.text({},1),null);as.equal(F.text({fp:{d:{1:{t:'fg',l:'abans',m:'aigua'}}}},1),'Força general, abans de nedar');as.equal(F.text({fp:{d:{1:{t:'fg',l:'abans'}}}},2),'');
const av=(t,l,m,z,z2)=>F.mira({d:{1:{t,l,m}}},[{n:1,z},{n:2,z:z2||'AEL'}])[0].av.join(' ');
as.match(av('fr','abans','aigua','VEL'),/L’aigua demana velocitat/);as(!/L’aigua demana/.test(av('fr','abans','sec','VEL')),'si mana el físic, l’ordre és volgut');as.match(av('pot','despres','aigua','AEL'),/més difícil fer força de pressa/);as.match(av('fm','apart','sec','AEL','VEL'),/L’endemà hi ha velocitat/);as.equal(av('mob','abans','aigua','VEL'),'');
as.equal(F.classifica({perfil:'pot'}).t,'','sense velocitat màxima no és potència');as.equal(F.classifica({perfil:'pot',vel:1}).t,'Potència');as.equal(F.classifica({perfil:'fm'}).t,'');
console.log('Pla de físic: proves correctes');
