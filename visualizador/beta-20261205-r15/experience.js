import '../../whatsapp-mensajes.js';
// Components cross-checked against the ALMA Kids catalogue and reservation file.
// PEQUE now follows the new Oxford photograph; the previous unassigned model is legacy-only.
export const PACKS={
 'set-grand':{name:'Set GRAND-PEQUE',model:'grandpeque',hours:4,pieces:24,columns:6,rows:4,photo:'/imagenes/producto-castillo-grand-peque-real.jpg',caption:'Foto real del inflable GRAND-PEQUE. Los demás juegos se muestran en el montaje 3D.',items:['castillo','piscina','motricidad','caballo','unicornio','tipi','tatami','alfombra','cojines','zapatero','burbujas'],choices:['pelotas','caballo','unicornio','alfombra','cojin'],description:'Inflable grande, plaza blanda, rincón tipi y burbujas.'},
 'maximo-rosa':{poolOptions:true,name:'Set Máximo · ROSA',model:'rosa',hours:4,pieces:24,columns:6,rows:4,photo:'/imagenes/castillo-rosa-montaje.jpg',caption:'Foto real de ROSA, la variante de inflable representada en este set.',items:['castillo','piscina','motricidad','caballo','unicornio','tipi','tatami','alfombra','cojines','zapatero','burbujas'],choices:['piscina','pelotas','caballo','unicornio','alfombra','cojin'],description:'ROSA con su piscina integrada, más plaza blanda, tipi y burbujas.'},
 'maximo-peque':{poolOptions:true,name:'Set Máximo · PEQUE',model:'peque',hours:4,pieces:24,columns:6,rows:4,photo:'/visualizador/beta-20261203-r8/assets/referencia-peque.png',caption:'Referencia del modelo PEQUE con piscina rectangular integrada. Los demás componentes se representan en el 3D.',items:['castillo','piscina','motricidad','caballo','unicornio','tipi','tatami','alfombra','cojines','zapatero','burbujas'],choices:['piscina','pelotas','caballo','unicornio','alfombra','cojin'],description:'PEQUE con piscina integrada, piscina independiente a elección, plaza blanda, tipi y burbujas.'},
 'alma-magic':{poolOptions:true,name:'Set ALMA Magic',model:'peque',hours:4,pieces:24,columns:6,rows:4,photo:'/visualizador/beta-20261203-r8/assets/referencia-peque.png',caption:'Referencia del inflable PEQUE incluido. La piscina de espuma y los demás juegos son independientes.',items:['castillo','piscina','motricidad','caballo','unicornio','tatami','zapatero'],choices:['piscina','pelotas','caballo','unicornio'],description:'PEQUE, piscina de espuma, motricidad, caballo y unicornio.'},
 'duo-peque':{poolOptions:true,name:'Set Dúo · PEQUE',model:'peque',hours:4,pieces:12,columns:4,rows:3,photo:'/visualizador/beta-20261203-r8/assets/referencia-peque.png',caption:'Referencia del inflable PEQUE. El set agrega una piscina independiente de espuma.',items:['castillo','piscina','tatami','zapatero'],choices:['piscina','pelotas'],description:'PEQUE con piscina integrada, más piscina independiente a elección, piso de tatami y zapatero.'},
 'duo-rosa':{poolOptions:true,name:'Set Dúo · ROSA',model:'rosa',hours:4,pieces:12,columns:4,rows:3,photo:'/imagenes/castillo-rosa-montaje.jpg',caption:'ROSA en un montaje real. El set agrega una piscina independiente de espuma.',items:['castillo','piscina','tatami','zapatero'],choices:['piscina','pelotas'],description:'ROSA con piscina integrada, más piscina independiente a elección, piso de tatami y zapatero.'},
 'mini-play':{poolOptions:true,name:'Set ALMA Mini Play',model:null,hours:4,pieces:24,columns:6,rows:4,photo:'/imagenes/portada-tipi-plaza-blanda.webp',caption:'Referencia de plaza blanda del catálogo. Este set incluye únicamente los componentes de su listado, sin saltarines ni decoración.',items:['piscina','motricidad','tipi','tatami','alfombra','cojines','zapatero'],choices:['piscina','pelotas','alfombra','cojin'],description:'Motricidad, piscina de espuma a elección, rincón tipi, cojín, alfombra, piso de tatami y zapatero.'},
 'alma-active':{poolOptions:true,name:'ALMA Active',model:null,hours:4,pieces:24,columns:8,rows:3,photo:'/imagenes/portada-tipi-plaza-blanda.webp',caption:'Montaje real del catálogo ALMA Kids. Decoración, globos y mobiliario del entorno no incluidos.',items:['piscina','motricidad','caballo','unicornio','tipi','tatami','alfombra','cojines','zapatero'],choices:['piscina','pelotas','alfombra','cojin'],description:'Plaza blanda y rincón tipi, con caballo y unicornio saltarines.',fixedAnimals:'saltarin'},
 'inflable-peque':{name:'Inflable PEQUE',model:'peque',hours:4,pieces:12,columns:4,rows:3,photo:'/visualizador/beta-20261203-r8/assets/referencia-peque.png',caption:'Referencia PEQUE proporcionada por ALMA Kids. Su piscina rectangular lateral forma parte del inflable.',items:['castillo','tatami','zapatero'],choices:['pelotas'],description:'PEQUE de 2,74 × 2,74 × 2,13 m, con piscina integrada, piso de tatami y zapatero.'},
 'piscina-grande':{fixedPool:'grande',name:'Piscina grande',model:null,hours:3,pieces:12,columns:4,rows:3,photo:'/visualizador/beta-20261203-r8/assets/real-pool.jpg',caption:'Piscina independiente grande del catálogo ALMA Kids.',items:['piscina','tatami','zapatero'],choices:['pelotas'],description:'Piscina de espuma de 1,50 × 1,50 × 0,40 m, piso de tatami y zapatero.'},
 'piscina-mini':{fixedPool:'mini',name:'Piscina mini',model:null,hours:3,pieces:12,columns:4,rows:3,photo:'/visualizador/beta-20261203-r8/assets/real-mini.png',caption:'Piscina mini independiente de la ficha original del catálogo ALMA Kids.',items:['piscina-mini','tatami','zapatero'],choices:['pelotas'],description:'Piscina mini de 1,10 × 1,10 × 0,35 m, piso de tatami y zapatero.'},
 'inflable-grand':{name:'Inflable GRAND-PEQUE',model:'grandpeque',hours:3,pieces:12,columns:4,rows:3,photo:'/imagenes/producto-castillo-grand-peque-real.jpg',caption:'Foto real del inflable. La decoración del entorno no está incluida.',items:['castillo','tatami','zapatero'],choices:[],description:'Castillo individual con tatami y rincón zapatero.'},
 'inflable-rosa':{name:'Inflable ROSA',model:'rosa',hours:4,pieces:12,columns:4,rows:3,photo:'/imagenes/castillo-rosa-montaje.jpg',caption:'Foto real de ROSA con piscina integrada. Decoración del entorno no incluida.',items:['castillo','tatami','zapatero'],choices:['pelotas'],description:'Inflable con piscina integrada, piso de tatami y rincón zapatero.'},
 libre:{name:'Montaje personalizado',model:null,hours:null,pieces:null,photo:null,items:null,poolOptions:true,choices:['piscina','pelotas','caballo','unicornio','alfombra','cojin'],description:'Distribuye los juegos y consulta tu propuesta con ALMA Kids.'}
};
export const PERSONAL_DEFAULT={piscina:'grande',pelotas:'rosa',caballo:'balancin',unicornio:'saltarin',alfombra:'rosa',cojin:'opcion1'};
export const BALL_PALETTES={rosa:['#edb6cb','#f8f3ed','#edc9d7'],celeste:['#abdce4','#f8f3ed','#d4e8ec'],blanco:['#faf8f1','#f0eee8','#f9f7f0'],transparentes:['#d9e5e6','#f3f5f2','#e2e8e6']};
export function packItemIds(pack,personal){return pack.items?.map(id=>id==='piscina'&&pack.poolOptions&&personal.piscina==='mini'?'piscina-mini':id)||null;}
export function normalizeExperience(value){
 const v=value||{},r=v.room||{},p=v.personal||{},personal={};
 const choices={piscina:['grande','mini'],pelotas:['rosa','celeste','blanco','transparentes'],caballo:['saltarin','balancin'],unicornio:['saltarin','balancin'],alfombra:['rosa','celeste','gris'],cojin:['opcion1','opcion2']};
 for(const [key,allowed]of Object.entries(choices)){
  const item=p[key]??PERSONAL_DEFAULT[key];if(!allowed.includes(item))throw new Error('Una personalización no es válida.');personal[key]=item;
 }
 const packId=v.packId??'libre';if(!Object.hasOwn(PACKS,packId))throw new Error('El set guardado no está disponible en esta revisión.');
 const enabled=r.enabled??false;if(typeof enabled!=='boolean')throw new Error('Configuración del espacio no válida.');
 const room={enabled,width:r.width??14,depth:r.depth??12,height:r.height??null,surface:r.surface??'sin-confirmar',finish:r.finish==='porcelanato'?'flotante':(r.finish??'madera'),example:r.example??false};
 if(!Number.isFinite(room.width)||room.width<.6||room.width>30||!Number.isFinite(room.depth)||room.depth<.6||room.depth>30||(room.height!==null&&(!Number.isFinite(room.height)||room.height<.6||room.height>10))||!['sin-confirmar','pasto','piso-firme','interior'].includes(room.surface))throw new Error('Revisa las medidas del espacio: ancho y largo de 0,60 a 30 m; altura de 0,60 a 10 m.');
 if(!['madera','flotante'].includes(room.finish)||typeof room.example!=='boolean')throw new Error('Acabado o referencia del interior no válido.');
 return {packId,personal,room};
}
export function buildQuote({packName,modelName,modelSize,modelEdited=false,airSystem=false,pools=[],items,tatami,personal,room,date='',commune='',start='',end='',hours,spaceSummary,priceSummary,extrasSummary}){
 const values={rosa:'Rosa pastel',celeste:'Celeste',blanco:'Blanco',transparentes:'Transparentes',saltarin:'Saltarín',balancin:'Balancín',gris:'Gris',opcion1:'Opción 1',opcion2:'Opción 2'};
 const n=new Intl.NumberFormat('es-CL',{maximumFractionDigits:2}),lines=['¡Hola, ALMA Kids! 🤍 Me gustaría cotizar este montaje:','Propuesta del visualizador 3D · Modo beta.',`Montaje: ${packName}.`];
 if(priceSummary)lines.push(priceSummary);
 if(extrasSummary)lines.push(extrasSummary);
 if(modelName)lines.push(`Inflable: ${modelName}.`);
 if(modelName&&modelSize)lines.push(`Medidas del inflable: ${modelSize.map(v=>n.format(v)).join(' × ')} m (ancho × largo × alto), ${modelEdited?'ajustadas en esta propuesta':'según cotas de la foto'}.`);
 for(const pool of pools)lines.push(`${pool.name}: ${pool.size.map(v=>n.format(v)).join(' × ')} m (ancho × largo × alto).`);
 if(airSystem)lines.push('Instalación del inflable: soplador en la parte trasera, tubo de aire y cable de alimentación por detrás. Punto eléctrico y recorrido ilustrativos, por coordinar.');
 if(hours)lines.push(`Duración del servicio: ${hours} horas.`);
 if(date){const [y,m,d]=date.split('-');lines.push(`Fecha consultada: ${d}-${m}-${y}.`);}
 if(start)lines.push(`Hora de inicio solicitada: ${start}.`);
 if(end)lines.push(`Inicio del retiro previsto: ${end}, sujeto a coordinación.`);
 if(commune.trim())lines.push(`Comuna: ${commune.trim().slice(0,80)}.`);
 lines.push(`Juegos y accesorios: ${items.join(', ')}.`);
 if(tatami)lines.push(`Piso de tatami: ${tatami.pieces} piezas de 60 × 60 cm; ${n.format(tatami.width)} × ${n.format(tatami.depth)} m (${n.format(tatami.pieces*.36)} m²), ${tatami.palette==='beige'?'beige/gris':'rosa/blanco'}.`);
 for(const [label,key]of [['Pelotas','pelotas'],['Caballo','caballo'],['Unicornio','unicornio'],['Alfombra','alfombra'],['Cojín','cojin']])if(personal[key])lines.push(`${label}: ${values[personal[key]]}.`);
 if(room.enabled)lines.push(`Espacio indicado: ${n.format(room.width)} × ${n.format(room.depth)} m; altura libre ${room.height===null?'por confirmar':n.format(room.height)+' m'}. Superficie: ${{'sin-confirmar':'por confirmar',pasto:'pasto','piso-firme':'piso firme',interior:'interior'}[room.surface]}.`);
 else lines.push('Medidas del lugar: por confirmar.');
 if(room.example)lines.push('El espacio tiene medidas de ejemplo del visor, pendientes de medir y confirmar.');
 if(room.surface==='interior')lines.push(`Ambiente: interior de casa. Piso representado: ${room.finish==='flotante'?'piso flotante gris':'madera clara'}. Puerta y ventana ilustrativas, no verificadas en el lugar real.`);
 if(spaceSummary)lines.push(`Revisión de huella: ${spaceSummary}`);
 lines.push('¿Podrían confirmar disponibilidad, traslado y condiciones de instalación? Muchas gracias ✨');
 return globalThis.almaFormatoWhatsApp(lines.join('\n'));
}
