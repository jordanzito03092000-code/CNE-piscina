// Editor compartit entre Competicions i Planificació. Només desa quan es publica.
window.obrirConvocatoria=async function(candidat,membres){
 if(!BOVEDA.obert()||!nsState().on)return toast('Connecta el teu compte d’entrenador a Ajustos.');
 const e={ev:CONVOCATORIES.clau(candidat.id,{...FAN_SNAPSHOT,events:fanEvents()},calMateixa),title:String(candidat.title||candidat.t).slice(0,160),date:candidat.start||candidat.d,
  end_date:candidat.end||candidat.e||candidat.start||candidat.d,city:[candidat.place,candidat.city].filter(Boolean).join(' · ')||candidat.lloc||''};e.city=e.city.slice(0,200);
 const allowed=membres?new Set(membres.map(x=>x.k)):null;
 const sws=S.swimmers.filter(s=>!allowed||allowed.has(nsKey(s)));
 if(!sws.length)return toast('No hi ha nedadors en aquest grup.');
 let sb,actual;
 try{sb=await nsGet();const r=await sb.from('comp_convocatories').select('*').eq('ev',e.ev);if(r.error)throw r.error;actual=new Map((r.data||[]).map(x=>[x.swimmer_key,x]))}
 catch(err){return toast('No es poden carregar les convocatòries. Comprova la connexió i que el servei estigui disponible.')}
 const ops=[['','Sense convocar'],['prevista','Prevista'],['confirmada','Confirmada'],['descartada','Descartada']];
 const opts=(v,old=false)=>ops.filter(([k])=>k||!old).map(([k,t])=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+t+'</option>').join('');
 const cats=[...new Set(sws.map(s=>s.year?PROVES.cat(s.year,e.date):'Sense categoria'))];
 sheet(sheetHead('Convocatòria')+'<h3>'+esc(e.title)+'</h3><p class="muted small">'+esc([dmy(e.date)+(e.end_date>e.date?' al '+dmy(e.end_date):''),e.city].filter(Boolean).join(' · '))+'</p><p class="muted small">Publica només els nedadors seleccionats. Les famílies veuran l’estat; confirmar no fa la inscripció federativa.</p>'+
 '<label for="cvCat">Categoria</label><select id="cvCat"><option value="">Totes</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select><label for="cvBulk" style="margin-top:12px">Estat per als nedadors visibles</label><div class="row"><select id="cvBulk">'+opts('prevista',true)+'</select><button type="button" class="ghost" id="cvApply">Aplica</button></div>'+
 '<div id="cvRows">'+sws.map((s,i)=>{const a=actual.get(nsKey(s)),cat=s.year?PROVES.cat(s.year,e.date):'Sense categoria';return '<div class="list-row" data-cvrow="'+i+'" data-cat="'+esc(cat)+'"><div class="grow"><strong>'+esc(s.name)+'</strong><label class="sr" for="cvSt'+i+'">Participació de '+esc(s.name)+'</label><select id="cvSt'+i+'">'+opts(a?.estat||'',!!a)+'</select><details class="cv-d"><summary class="muted small">Horari i observacions</summary><label for="cvH'+i+'">Hora i punt de trobada</label><input id="cvH'+i+'" maxlength="120" value="'+esc(a?.hora||'')+'"><label for="cvN'+i+'" style="margin-top:10px">Observacions per a la família</label><textarea id="cvN'+i+'" class="cv-n" maxlength="500" rows="2">'+esc(a?.notes||'')+'</textarea></details></div></div>'}).join('')+'</div><p id="cvMsg" role="status" class="muted small"></p><button id="cvPub" style="width:100%">Publica els canvis</button>',()=>{
  const visible=()=>[...document.querySelectorAll('[data-cvrow]')].filter(q=>!q.hidden);
  $('#cvCat').onchange=()=>{for(const q of document.querySelectorAll('[data-cvrow]')){q.hidden=!!$('#cvCat').value&&q.dataset.cat!==$('#cvCat').value;q.style.display=q.hidden?'none':''}};
  $('#cvApply').onclick=()=>{for(const q of visible())$('#cvSt'+q.dataset.cvrow).value=$('#cvBulk').value};
  $('#cvPub').onclick=async()=>{const btn=$('#cvPub'),msg=$('#cvMsg'),rows=[];
   sws.forEach((s,i)=>{const key=nsKey(s),a=actual.get(key),estat=$('#cvSt'+i).value,hora=$('#cvH'+i).value.trim(),notes=$('#cvN'+i).value.trim();
    if(estat&&(!a||a.estat!==estat||a.hora!==hora||a.notes!==notes||Object.keys(e).some(k=>a[k]!==e[k])))rows.push({...e,swimmer_key:key,estat,hora,notes,versio:a?.versio||0})});
   if(!rows.length){msg.textContent='No hi ha canvis per publicar.';return}
   if(!confirm(rows.length===1?'Publicar una convocatòria a la família?':'Publicar '+rows.length+' convocatòries a les famílies?'))return;
   btn.disabled=true;const dlg=$('#sheet');const {error}=await sb.rpc('convocatories_publica',{p_rows:rows});btn.disabled=false;
   if(error){msg.textContent=/CONFLICTE_CONVOCATORIA/.test(error.message)?'Un altre entrenador ha fet canvis. Tanca i torna a obrir abans de publicar.':'No s’ha publicat res. Comprova la connexió o els permisos.';return}
   if(dlg.open&&$('#cvPub')===btn)dlg.close();toast('Convocatòries publicades.');
  };
 });
};
