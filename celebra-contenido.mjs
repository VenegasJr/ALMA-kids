import './whatsapp-mensajes.js';
import {recomendarSets,incluyeInflable} from './ayuda-elegir.mjs';
export const GROUP_LABELS={pequenos:'Principalmente de 0 a 2 años',preescolar:'Principalmente de 3 a 5 años',escolar:'Principalmente de 6 a 8 años',mixtas:'Distintas edades','por-confirmar':'Edades por confirmar'};
export const PLACE_LABELS={interior:'Dentro de casa',salon:'En un salón',exterior:'Jardín o patio','por-definir':'Lugar por definir'};
export function celebrationProfile(raw){
 const edadMeses=Number(raw.edadMeses),invitados=Number(raw.invitados),presupuesto=Number(raw.presupuesto);
 if(![0,6,12,24,36,48,60,72,84,96].includes(edadMeses)||raw.edadMeses===''||!Number.isInteger(invitados)||invitados<1||invitados>200||!Object.hasOwn(GROUP_LABELS,raw.grupo)||!Object.hasOwn(PLACE_LABELS,raw.lugar)||!Number.isFinite(presupuesto)||presupuesto<=0)throw new Error('Revisa las cuatro preguntas para preparar tus ideas.');
 return {edadMeses,invitados,presupuesto,grupo:raw.grupo,lugar:raw.lugar};
}
export function celebrationIdeas(products,profile){return recomendarSets(products,{...profile,lugar:profile.lugar==='salon'?'interior':profile.lugar});}
export function ageLabel(months){return months===0?'Menos de 6 meses':months===6?'6 a 11 meses':months===96?'8 años o más':`${months/12} ${months===12?'año':'años'}`;}
export function ideaStory(product){
 const includes=(product.incluye||[]).join(' '),bits=[];
 if(incluyeInflable(product))bits.push('Un castillo para saltar y volver a empezar');
 if(/motricidad/i.test(includes))bits.push('un espacio para explorar con juegos de motricidad');
 if(/piscina/i.test(includes))bits.push('una piscina para jugar entre pelotitas');
 if(/tipi/i.test(includes))bits.push('un rincón tipi para hacer una pausa');
 return bits.length?bits.map((s,i)=>i?s:s.charAt(0).toUpperCase()+s.slice(1)).join(', ')+'.':'Una propuesta para compartir su día jugando.';
}
export function celebrationMessage(profile,product,money){
 return globalThis.almaFormatoWhatsApp(['¡Hola, ALMA Kids! 🤍 Estoy preparando su cumpleaños y me gustaría que lo veamos juntos.',`Edad de quien celebra: ${ageLabel(profile.edadMeses)}.`,`Niños invitados, aproximadamente: ${profile.invitados}.`,`Edades del grupo: ${GROUP_LABELS[profile.grupo]}.`,`Lugar: ${PLACE_LABELS[profile.lugar]}.`,profile.presupuesto===99999999?'Presupuesto de juegos: por definir.':`Presupuesto para juegos: hasta ${money(profile.presupuesto)}.`,product?`Me interesa: ${product.nombre}. Valor de referencia: ${product.precioDesde?'desde ':''}${money(product.precio)}. ${product.duracion}.`:'Necesito orientación para elegir juegos para este grupo.','¿Podrían orientarme sobre las opciones para estas edades, los turnos, el espacio y el traslado?','Fecha y comuna: por confirmar.'].join('\n'));
}
