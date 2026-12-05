import {SETS_3D} from '../../ayuda-elegir.mjs';
import {ITEMS,MODELS} from './catalogo.js';
import {PACKS,packItemIds} from './experience.js';
const inverse=Object.fromEntries(Object.entries(SETS_3D).map(([product,pack])=>[pack,product]));
const PRODUCT_FOR_PACK=Object.freeze({...inverse,'maximo-rosa':'pack-maximo','duo-rosa':'set-duo','inflable-grand':'castillo-grand-peque','inflable-peque':'castillo-peque','inflable-rosa':'castillo-rosa','piscina-grande':'piscina-pelotas-espuma'});
export const productForPack=(packId,products)=>(products||[]).find(p=>p.id===PRODUCT_FOR_PACK[packId]);
export const formatPrice=value=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(value);
export function montagePrice({packId,modelId,items,personal,tatami},products){
 const shown=items.filter(i=>i.visible);
 if(!shown.length)return {status:'empty',price:null,note:'Agrega un juego a tu propuesta para conversar sobre el valor.'};
 const pack=PACKS[packId];
 if(!Object.hasOwn(PACKS,packId)||packId==='libre')return {status:'custom',price:null,note:'Tu montaje es personalizado. ALMA Kids preparará una cotización según los juegos y las opciones elegidas.'};
 const expected=packItemIds(pack,personal);
 const matches=shown.length===expected.length&&new Set(shown.map(i=>i.id)).size===expected.length&&shown.every(i=>expected.includes(i.id))&&(!pack.model||pack.model===modelId)&&tatami.columns===pack.columns&&tatami.rows===pack.rows&&shown.every(item=>{
  const source=ITEMS.find(i=>i.id===item.id);if(!source||item.edited)return false;
  const size=item.id==='castillo'?MODELS[modelId]?.size:item.id==='tatami'?[pack.columns*.6,pack.rows*.6,.02]:source.size;
  return size&&item.size.length===3&&item.size.every((n,i)=>Number.isFinite(n)&&Math.abs(n-size[i])<.002);
 });
 if(!matches)return {status:'custom',price:null,note:'La composición o las medidas del set cambiaron. Revisaremos el valor de esta propuesta contigo.'};
 const productId=PRODUCT_FOR_PACK[packId];
 if(!productId)return {status:'unpriced',price:null,note:'Este juego no tiene un precio individual confirmado en el catálogo. Consúltanos su valor.'};
 const product=(products||[]).find(p=>p.id===productId);
 if(!product||product.activo===false||!Number.isFinite(product.precio)||product.precio<=0)return {status:'unavailable',price:null,note:'No hay un precio vigente disponible para esta opción. Confírmalo con nuestro equipo.'};
 const miniChoice=pack.poolOptions&&personal.piscina==='mini'&&expected.includes('piscina-mini');
 const miniIncluded=(product.incluye||[]).some(line=>/piscina/i.test(line)&&/mini/i.test(line)&&/elecci[oó]n|elegir|sin recargo/i.test(line));
 if(miniChoice&&!miniIncluded)return {status:'custom',price:null,note:'Elegiste piscina mini para este set. El catálogo no confirma su tarifa con esa variante; revisaremos el valor contigo.'};
 const duration=product.duracion||'',hours=Number(duration.match(/(\d+)\s*horas?/i)?.[1])||null;
 return {status:'catalogue',productId,productName:product.nombre,price:product.precio,from:!!product.precioDesde,duration,hours,note:'Valor de referencia del catálogo para este set o juego. El traslado se confirma por separado.'};
}
export function priceForMessage(estimate){return estimate.status==='catalogue'?`Valor de referencia del catálogo: ${estimate.from?'desde ':''}${formatPrice(estimate.price)}. Traslado por confirmar.`:'Valor de la propuesta: por cotizar con ALMA Kids.';}
