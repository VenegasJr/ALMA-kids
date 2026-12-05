import {extrasQuote,normalizeExtras} from './extras.js';
import {formatPrice} from './pricing.js';
const $=id=>document.getElementById(id);
export function renderExtras(packId,chosen,products,estimate){
 const result=extrasQuote(packId,chosen,products,estimate);
 $('extra-monitor').checked=result.selection.monitor;$('extra-monitor').disabled=!result.available.monitor;
 $('extra-bubbles').checked=result.selection.bubbles;$('extra-bubbles').disabled=!result.available.bubbles;
 $('extra-litres').value=String(result.selection.litres);$('extra-litres').disabled=!(result.included||result.selection.bubbles)||!result.available.liquid;
 $('monitor-price').textContent=result.available.monitor?`${result.monitor.precioDesde?'Desde ':''}${formatPrice(result.monitor.precio)} · ${result.monitor.duracion}`:'Valor y disponibilidad por consultar';
 $('bubbles-price').textContent=result.included?'Ya incluida en tu set':result.available.bubbles?`${formatPrice(result.machine.precio)} · ${result.machine.duracion}`:'Valor y disponibilidad por consultar';
 $('bubbles-note').textContent=result.included?result.inclusion+'. No agregamos otro arriendo.':'Solo arriendo de la máquina. El líquido se vende por separado.';
 $('liquid-price').textContent=result.liquid?`${formatPrice(result.liquid.precio)} por litro adicional. La cantidad necesaria se coordina contigo.`:'Valor del líquido por confirmar.';
 $('extra-price-lines').replaceChildren(...result.rows.map(row=>{const li=document.createElement('li');li.textContent=`${row.label}: ${row.from?'desde ':''}${formatPrice(row.price)}`;return li;}));
 $('extras-subtotal').textContent=result.rows.length?(result.baseKnown?`Set y complementos: ${result.from||estimate.from?'desde ':''}${formatPrice(estimate.price+result.subtotal)}`:`Solo complementos: ${result.from?'desde ':''}${formatPrice(result.subtotal)} · montaje por cotizar`):'Puedes consultar tu montaje sin agregar complementos.';
 $('extras-pending').textContent=result.selection.bubbles&&!result.selection.litres?'Falta coordinar el líquido; su valor aún no está sumado. Traslado y disponibilidad por confirmar.':'Traslado y disponibilidad por confirmar. Los complementos no cambian la duración del set.';
 return result;
}
export function readExtrasFields(){return normalizeExtras({monitor:$('extra-monitor').checked,bubbles:$('extra-bubbles').checked,litres:Number($('extra-litres').value)});}
export function setupMobileProposal(){
 const bar=$('mobile-proposal'),panel=$('proposal-panel'),button=$('mobile-proposal-button'),media=matchMedia('(max-width:760px)');let inPanel=false;
 const update=()=>{const typing=/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName),ar=!$('ar-hud').hidden;bar.hidden=!media.matches||inPanel||typing||ar;};
 new IntersectionObserver(entries=>{inPanel=entries[0].isIntersecting;update();}).observe(panel);
 new MutationObserver(update).observe($('ar-hud'),{attributes:true,attributeFilter:['hidden']});
 media.addEventListener('change',update);document.addEventListener('focusin',update);document.addEventListener('focusout',()=>requestAnimationFrame(update));
 button.addEventListener('click',()=>{panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});$('budget-title').focus({preventScroll:true});});update();
}
