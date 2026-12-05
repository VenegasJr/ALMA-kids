import {formatPrice,productForPack} from './pricing.js';
export function normalizeExtras(value={}){return {monitor:value?.monitor===true,bubbles:value?.bubbles===true,litres:Number.isInteger(value?.litres)&&value.litres>=0&&value.litres<=5?value.litres:0};}
const valid=p=>!!p&&p.activo!==false&&Number.isFinite(p.precio)&&p.precio>0;
export function extrasQuote(packId,selection,products,estimate){
 const chosen=normalizeExtras(selection),base=productForPack(packId,products),lines=base?.incluye||[];
 const included=lines.some(s=>/m[aá]quina.*burbujas/i.test(s));
 const inclusion=lines.find(s=>/m[aá]quina.*burbujas/i.test(s))?.replace(/^\d+\.\s*/,'')||'';
 const monitor=(products||[]).find(p=>p.id==='supervision-monitor'),machine=(products||[]).find(p=>p.id==='maquina-burbujas');
 const liquid=valid(machine)&&valid(machine.suplemento)?machine.suplemento:null;
 const available={monitor:valid(monitor),bubbles:valid(machine)&&!included,liquid:!!liquid};
 const normalized={monitor:chosen.monitor&&available.monitor,bubbles:chosen.bubbles&&available.bubbles,litres:chosen.litres};
 if((!included&&!normalized.bubbles)||!available.liquid)normalized.litres=0;
 const rows=[];
 if(normalized.monitor)rows.push({label:monitor.nombre,price:monitor.precio,from:!!monitor.precioDesde,duration:monitor.duracion});
 if(normalized.bubbles)rows.push({label:'Arriendo de '+machine.nombre,price:machine.precio,from:!!machine.precioDesde,duration:machine.duracion});
 if(normalized.litres)rows.push({label:`Líquido adicional de burbujas: ${normalized.litres} L`,price:liquid.precio*normalized.litres,from:false});
 const subtotal=rows.reduce((sum,row)=>sum+row.price,0),from=rows.some(r=>r.from),baseKnown=estimate?.status==='catalogue';
 const message=[];
 if(included)message.push(`Incluido en el set según catálogo: ${inclusion}.`);
 if(rows.length){message.push('Complementos solicitados (por confirmar disponibilidad):');for(const row of rows)message.push(`${row.label}: ${row.from?'desde ':''}${formatPrice(row.price)}${row.duration?' · '+row.duration:''}.`);
 message.push(baseKnown?`Referencia de set y complementos: ${from||estimate.from?'desde ':''}${formatPrice(estimate.price+subtotal)}. Traslado por confirmar.`:`Referencia solo de complementos: ${from?'desde ':''}${formatPrice(subtotal)}. Montaje y traslado por cotizar.`);}
 if(normalized.bubbles&&!normalized.litres)message.push('Líquido de burbujas: cantidad y valor pendientes; no incluido en el arriendo de la máquina.');
 return {selection:normalized,available,included,inclusion,monitor,machine,liquid,rows,subtotal,from,baseKnown,message:message.join('\n')};
}
