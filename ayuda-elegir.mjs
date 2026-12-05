export const SETS_3D=Object.freeze({'pack-grand-peque':'set-grand','pack-maximo':'maximo-peque','set-alma-magic':'alma-magic','set-alma-active':'alma-active','set-duo':'duo-peque','pack-alma-mini-play':'mini-play'});
export const setsActivos=products=>products.filter(p=>p.activo!==false&&p.categoria==='packs'&&Object.hasOwn(SETS_3D,p.id)&&Number.isFinite(p.precio));
export function rangoEdad(text){
 const value=String(text).toLowerCase();
 const range=value.match(/(\d+(?:[.,]\d+)?)\s*(meses?|años?)?\s*a\s*(\d+(?:[.,]\d+)?)\s*(meses?|años?)/);
 const months=(n,unit)=>Number(n.replace(',','.'))*(unit.startsWith('año')?12:1);
 if(range)return [months(range[1],range[2]||range[4]),months(range[3],range[4])];
 const from=value.match(/desde\s+(\d+)\s*(meses?|años?)/);return from?[months(from[1],from[2]),Infinity]:null;
}
export function incluyeInflable(product){return (product.incluye||[]).some(line=>/castillo|inflable/i.test(line));}
export function recomendarSets(products,{edadMeses,presupuesto,lugar}){
 if(!Number.isFinite(edadMeses)||edadMeses<0||!Number.isFinite(presupuesto)||presupuesto<=0||!['interior','exterior','por-definir'].includes(lugar))throw new Error('Completa las tres preguntas.');
 return setsActivos(products).filter(p=>{const age=rangoEdad(p.edadesRecomendadas);return age&&edadMeses>=age[0]&&edadMeses<=age[1]&&p.precio<=presupuesto;}).sort((a,b)=>{
  const preference=p=>lugar==='interior'?(incluyeInflable(p)?1:0):lugar==='exterior'?(incluyeInflable(p)?0:1):0;
  return preference(a)-preference(b)||a.precio-b.precio||a.id.localeCompare(b.id);
 }).slice(0,2);
}
export function filasComparacion(product){
 const lines=(product.incluye||[]).map(s=>s.replace(/^\d+\.\s*/, '').replace(/Alfombra Tatami/gi,'Piso de tatami'));
 const find=pattern=>lines.find(line=>pattern.test(line))||'No incluido';
 return {'Duración':product.duracion,'Edad indicada en catálogo':product.edadesRecomendadas,'Inflable':find(/castillo|inflable/i),'Piscina independiente':find(/^(?:una )?piscina\b/i),'Motricidad':find(/motricidad/i),'Saltarines y balancines':lines.filter(line=>/saltar[ií]n|balanc[ií]n/i.test(line)).join(' · ')||'No incluidos','Carpa tipi':find(/^carpa\s+tipi/i),'Cojín y alfombra del tipi':lines.filter(line=>/coj[ií]n|alfombra.*(?:carpa|tipi)/i.test(line)).join(' · ')||'No incluidos','Piso de tatami':find(/tatami/i),'Burbujas':find(/máquina de burbujas/i),'Espacio de instalación':product.medidasEspacio||'Por confirmar con fotos y medidas.'};
}
