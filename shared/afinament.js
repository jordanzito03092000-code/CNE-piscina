// Afinament: estratègies possibles, sense durades ni percentatges. La resposta de cada nedador és diferent i aquí no s'hi amaga cap número (dictamen de Nereu del 2/1/2027).
// La prioritat A, B o C orienta, però no decideix res. Cap estratègia s'aplica sola: l'entrenador la tria i hi posa els seus números.
(function(root){
 const REDUIR=['Metres totals','Metres intensos','Densitat dels estímuls','Durada de la sessió','Dies d’entrenament','Treball físic amb càrrega'];
 const MANTENIR=['Ritme de prova','Velocitat curta','Sortides i viratges','Tècnica','Dies d’entrenament','Força i potència, poca i de qualitat','Recuperació entre sessions i competicions','Son i horaris'];
 const VALORAR=['Repeticions a ritme de prova, abans i durant','Com diu que es troba','El que veus a l’aigua','Parcials de la competició','Comparar-ho amb l’última vegada'];
 const ESTRAT=[
  {id:'metres',n:'Menys metres, mateix ritme',quan:'Arriba a la competició amb molta feina acumulada i el ritme de prova ja assajat.',r:['Metres totals','Metres intensos'],m:['Ritme de prova','Velocitat curta','Dies d’entrenament'],v:['Repeticions a ritme de prova, abans i durant','Com diu que es troba'],ull:'Si va molt fresc però perd la sensació de l’aigua, pot ser que s’hagi reduït massa o massa aviat.'},
  {id:'graons',n:'Baixar a poc a poc',quan:'Una competició que es prepara amb temps, amb nedadors que no s’adapten bé als canvis bruscos.',r:['Metres totals','Treball físic amb càrrega'],m:['Ritme de prova','Tècnica','Dies d’entrenament'],v:['El que veus a l’aigua','Comparar-ho amb l’última vegada'],ull:'Cada pas es decideix mirant com ha anat l’anterior. No cal seguir fins al final si ja està fresc.'},
  {id:'dies',n:'Només els últims dies, més suaus',quan:'Una competició important però no la principal, o nedadors amb poques hores d’aigua i poca fatiga acumulada.',r:['Durada de la sessió'],m:['Tècnica','Sortides i viratges','Dies d’entrenament'],v:['Com diu que es troba','Parcials de la competició'],ull:'Qui entrena poques hores té poc a descarregar: reduir més li pot treure pràctica que necessita.'},
  {id:'res',n:'Arribar-hi entrenant',quan:'Competició d’aprenentatge, de control o d’experiència.',r:[],m:['Tècnica','Ritme de prova','Dies d’entrenament'],v:['Parcials de la competició','El que veus a l’aigua'],ull:'La marca s’ha de llegir sabent que hi ha arribat cansat.'}];
 // p.af[competició]={f:[part del volum de cada setmana, l'última és la de la competició],r,m,v,e,u,j}. j: per què ho ha decidit així. u: els dos dies abans canvien de tipus de sessió, sense tocar metres. Plans antics: l'app hi havia posat una reducció; es conserva fins que l'entrenador decideix.
 const HERETAT={1:[.6],2:[.75,.5],3:[.8,.65,.5]};
 function de(p,id){const a=p.af?.[id],x=p.pr?.[id];if(a)return{f:[],r:[],m:[],v:[],...a};return x?.[0]==='A'&&HERETAT[x[1]]?{f:HERETAT[x[1]],r:[],m:[],v:[],u:1,heretat:1}:null}
 const api={REDUIR,MANTENIR,VALORAR,ESTRAT,de};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AFINAMENT=api;
})(typeof self!=='undefined'?self:this);
