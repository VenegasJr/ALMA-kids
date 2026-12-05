import {itemFootprint} from './geometry.js';
const number=new Intl.NumberFormat('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2});
const metres=n=>number.format(Math.max(.01,n))+' m';
// Same 1 mm tolerance as evaluateSpace; footprints include current rotation and position.
export function spaceIssues(items,room){
 if(!room.enabled)return [];
 return items.filter(item=>item.visible).flatMap(item=>{
  const corners=itemFootprint(item).corners,x=corners.map(p=>p[0]),z=corners.map(p=>p[1]);
  const excess={left:Math.max(0,-room.width/2-Math.min(...x)),right:Math.max(0,Math.max(...x)-room.width/2),back:Math.max(0,-room.depth/2-Math.min(...z)),front:Math.max(0,Math.max(...z)-room.depth/2),height:room.height===null?0:Math.max(0,item.size[2]-room.height)};
  const details=[];
  const width=[excess.left>.001?metres(excess.left)+' por la izquierda':null,excess.right>.001?metres(excess.right)+' por la derecha':null].filter(Boolean);
  const depth=[excess.back>.001?metres(excess.back)+' por detrás':null,excess.front>.001?metres(excess.front)+' por delante':null].filter(Boolean);
  if(width.length)details.push('Fuera del ancho: '+width.join(' y ')+'.');
  if(depth.length)details.push('Fuera del largo: '+depth.join(' y ')+'.');
  if(excess.height>.001)details.push('Supera la altura libre en '+metres(excess.height)+'.');
  if(!details.length)return [];
  const canMove=excess.height<=.001&&Math.max(...x)-Math.min(...x)<=room.width+.001&&Math.max(...z)-Math.min(...z)<=room.depth+.001;
  return [{id:item.id,name:item.name||item.short,focusId:item.id.startsWith('_')?'castillo':item.id,excess,details,corners,height:item.size[2],hint:canMove?'Prueba a mover este elemento dentro del espacio y revisa de nuevo.':'Revisa las medidas del lugar y considera otra distribución o un juego distinto.'}];
 });
}
export function renderSpaceIssues(container,issues,onFocus){
 container.replaceChildren(...issues.map(issue=>{
  const card=document.createElement('li'),heading=document.createElement('h3'),details=document.createElement('p'),hint=document.createElement('p'),button=document.createElement('button');
  card.className='space-alert-card';heading.textContent=issue.name;details.textContent=issue.details.join(' ');hint.textContent=issue.hint;hint.className='muted';button.type='button';button.textContent='Ver este elemento';button.setAttribute('aria-label','Ver en el visor: '+issue.name);button.addEventListener('click',()=>onFocus(issue));card.append(heading,details,hint,button);return card;
 }));
}
