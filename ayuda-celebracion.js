import {celebrationProfile,celebrationIdeas,celebrationMessage,ideaStory,ageLabel,GROUP_LABELS,PLACE_LABELS} from './celebra-contenido.mjs?v=20261205-wsp01';
import {SETS_3D,setsActivos,recomendarSets,filasComparacion,incluyeInflable} from './ayuda-elegir.mjs';
const $=id=>document.getElementById(id),products=window.CATALOGO_PRODUCTOS||[],sets=setsActivos(products);
const money=value=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(value);
function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function link(text,href){const el=node('a',text);el.href=href;return el;}
function compare(){
 const a=sets.find(p=>p.id===$('comparar-a').value),b=sets.find(p=>p.id===$('comparar-b').value),target=$('comparacion-resultado');target.replaceChildren();
 if(!a||!b)return;
 if(a.id===b.id){$('comparacion-status').textContent='Elige dos sets diferentes para ver qué cambia.';return;}
 const difference=Math.abs(a.precio-b.precio);
 $('comparacion-status').textContent=difference?`Diferencia entre los sets: ${money(difference)}. Traslado y disponibilidad por confirmar.`:'Estos sets tienen el mismo precio. Traslado y disponibilidad por confirmar.';
 const table=document.createElement('table'),caption=node('caption','Compara los juegos y servicios incluidos en cada set');table.append(caption);
 const thead=document.createElement('thead'),header=document.createElement('tr');header.append(node('th','Tu celebración'));
 for(const product of [a,b]){
  const cell=document.createElement('th');cell.scope='col';cell.append(node('span',product.nombre),node('strong',money(product.precio)));
  const img=document.createElement('img');img.src=product.imagen;img.alt=product.altImagen||product.nombre;img.loading='lazy';cell.append(img);header.append(cell);
 }
 thead.append(header);table.append(thead);const body=document.createElement('tbody'),fa=filasComparacion(a),fb=filasComparacion(b);
 for(const title of Object.keys(fa)){const row=document.createElement('tr'),label=node('th',title);label.scope='row';row.append(label,node('td',fa[title]),node('td',fb[title]));body.append(row);}
 const row=document.createElement('tr');row.append(node('th','Ver más'));
 for(const product of [a,b]){const cell=document.createElement('td');cell.append(link('Ver ficha',`/juegos/${product.id}`),link('Personalizar en 3D',`/visualizador/?set=${SETS_3D[product.id]}`));row.append(cell);}
 body.append(row);table.append(body);target.append(table);
}
for(const id of ['comparar-a','comparar-b']){
 const select=$(id);for(const product of sets){const option=node('option',`${product.nombre} · ${money(product.precio)}`);option.value=product.id;select.append(option);}select.addEventListener('change',compare);
}
if(sets.length>1){$('comparar-a').value=sets.some(p=>p.id==='set-alma-active')?'set-alma-active':sets[0].id;$('comparar-b').value=sets.some(p=>p.id==='pack-maximo')?'pack-maximo':sets[1].id;compare();}

const steps=[...document.querySelectorAll('.celebra-step')];let currentStep=0;
function showStep(index,{focus=true}={}){
 currentStep=index;steps.forEach((step,i)=>step.hidden=i!==index);
 $('celebra-progress').textContent=`Paso ${index+1} de 4 · ${['Quien celebra','Sus invitados','El lugar','Tu presupuesto'][index]}`;
 document.querySelectorAll('.celebra-track span').forEach((segment,i)=>segment.classList.toggle('complete',i<=index));
 $('celebra-back').hidden=index===0;$('celebra-next').textContent=index===3?'Ver nuestras ideas':'Continuar';
 if(focus)steps[index].querySelector('legend').focus();
}
showStep(0,{focus:false});
$('celebra-back').addEventListener('click',()=>showStep(Math.max(0,currentStep-1)));
$('ayuda-form').addEventListener('input',()=>{$('ayuda-resultados').replaceChildren();$('celebra-profile').hidden=true;$('ayuda-status').textContent='';});
$('ayuda-form').addEventListener('submit',event=>{
 event.preventDefault();
 for(const input of steps[currentStep].querySelectorAll('input,select'))if(!input.reportValidity())return;
 if(currentStep<3){showStep(currentStep+1);return;}
 for(const [i,step]of steps.entries())for(const input of step.querySelectorAll('input,select'))if(!input.checkValidity()){showStep(i);input.reportValidity();return;}
 const target=$('ayuda-resultados');target.replaceChildren();
 try{
 const profile=celebrationProfile({edadMeses:$('ayuda-edad').value,invitados:$('ayuda-invitados').value,grupo:$('ayuda-grupo').value,presupuesto:$('ayuda-presupuesto').value,lugar:$('ayuda-lugar').value}),choices=celebrationIdeas(products,profile);
 const brief=$('celebra-profile');brief.replaceChildren(node('p','ASÍ IMAGINAMOS SU DÍA','decide-eyebrow'),node('h3',profile.edadMeses<12?'Una celebración para sus primeros meses':profile.edadMeses===12?'Una celebración para su primer cumpleaños':`Una celebración para sus ${ageLabel(profile.edadMeses)}`));
 const chips=node('ul',undefined,'celebra-chips');for(const text of [`${profile.invitados} niños invitados`,GROUP_LABELS[profile.grupo],PLACE_LABELS[profile.lugar],profile.presupuesto===99999999?'Presupuesto por definir':`Juegos hasta ${money(profile.presupuesto)}`])chips.append(node('li',text));brief.append(chips,node('p','Pensamos estas ideas para quien cumple años. Para el resto del grupo, revisaremos juntos las edades y la forma de organizar los turnos.'));brief.hidden=false;
 $('ayuda-status').textContent=choices.length?`${choices.length===1?'Una idea para empezar':'Dos maneras de imaginar su día'}. Los valores corresponden a los sets del catálogo; traslado y disponibilidad por confirmar.`:'Con esa edad y presupuesto no encontramos un set publicado. Cuéntanos tu idea y revisemos juntos juegos individuales u otras opciones.';
 if(!choices.length){target.append(link('Ver juegos individuales','#catalogo'),link('Conversemos sobre su día','https://wa.me/56969073306?text='+encodeURIComponent(celebrationMessage(profile,null,money))));}
 for(const [i,product]of choices.entries()){
  const card=node('article',undefined,'idea-set'),img=document.createElement('img');img.src=product.imagen;img.alt=product.altImagen||product.nombre;img.loading='lazy';img.decoding='async';img.width=720;img.height=540;
  card.append(img,node('p',i===0?'PARA EMPEZAR A SOÑAR':'OTRA FORMA DE CELEBRAR','decide-eyebrow'),node('h3',product.nombre),node('p',ideaStory(product),'idea-story'),node('strong',(product.precioDesde?'Desde ':'')+money(product.precio),'idea-price'),node('p',`${product.duracion} · Edad indicada en catálogo: ${product.edadesRecomendadas}`),node('p',incluyeInflable(product)?'Incluye inflable. Revisaremos altura libre, espacio e instalación.':'Sin inflable. Revisaremos la distribución y el espacio disponible.'));
  card.append(link('Ver qué incluye',`/juegos/${product.id}`),link('Elegir colores y probar en 3D',`/visualizador/?set=${SETS_3D[product.id]}`),link('Conversemos sobre esta idea','https://wa.me/56969073306?text='+encodeURIComponent(celebrationMessage(profile,product,money))));
  const button=node('button','Comparar los detalles');button.type='button';button.disabled=sets.length<2;button.addEventListener('click',()=>{$('comparar-a').value=product.id;$('comparar-b').value=(choices.find(p=>p.id!==product.id)||sets.find(p=>p.id!==product.id)).id;$('comparar-sets').open=true;compare();$('comparar-sets').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});$('comparar-a').focus({preventScroll:true});});card.append(button);target.append(card);
 }
 brief.tabIndex=-1;brief.focus({preventScroll:true});brief.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
 }catch(error){$('ayuda-status').textContent=error.message;}
});
