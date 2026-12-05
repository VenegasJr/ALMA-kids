import {normalizeLayout} from './layout.js';
import {normalizeExperience,PACKS,packItemIds} from './experience.js';
import {ITEMS,MODELS} from './catalogo.js';
export function normalizeMontage(raw){
 const clean=normalizeLayout(raw,ITEMS.map(i=>i.id),Object.keys(MODELS),{defaultItems:ITEMS});
 clean.experience=normalizeExperience(raw.experience);
 const pack=PACKS[clean.experience.packId];
 if(pack.items&&(clean.items.some(r=>r.visible!==packItemIds(pack,clean.experience.personal).includes(r.id))||(pack.model&&pack.model!==clean.model)))clean.experience.packId='libre';
 return clean;
}
export function encodeMontage(raw){
 const s=normalizeMontage(raw),t=s.tatami;
 // Only validated montage state is shared; dates, commune and quote contact fields are excluded.
 const packet=[1,s.model,[t.columns,t.rows,t.palette,t.thickness],s.items.map(i=>[i.id,...i.size,...i.position,i.rotation,i.visible?1:0,i.opacity,i.edited?1:0]),s.environment,s.experience];
 const bytes=new TextEncoder().encode(JSON.stringify(packet));
 const token=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 if(token.length>16000)throw new Error('Este montaje supera el tamaño permitido para compartir. Guarda el archivo del montaje.');
 return '#montaje='+token;
}
export function decodeMontage(hash){
 if(typeof hash!=='string'||!hash.startsWith('#montaje='))throw new Error('El enlace no contiene un montaje.');
 const token=hash.slice(9);
 if(!token||token.length>16000||!/^[A-Za-z0-9_-]+$/.test(token))throw new Error('El enlace del montaje está incompleto o no es válido.');
 let p;
 try{const binary=atob(token.replaceAll('-','+').replaceAll('_','/'));p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));}catch{throw new Error('No pudimos leer el montaje del enlace.');}
 if(!Array.isArray(p)||p.length!==6||p[0]!==1||!Array.isArray(p[2])||p[2].length!==4||!Array.isArray(p[3]))throw new Error('Este formato de enlace no es compatible.');
 const items=p[3].map(i=>{if(!Array.isArray(i)||i.length!==10||![0,1].includes(i[7])||![0,1].includes(i[9]))throw new Error('El enlace contiene elementos no válidos.');return {id:i[0],size:i.slice(1,4),position:i.slice(4,6),rotation:i[6],visible:!!i[7],opacity:i[8],edited:!!i[9]};});
 return normalizeMontage({schema:'alma-kids-juegos-rev3-v1',revision:8,units:'metres',model:p[1],tatami:{columns:p[2][0],rows:p[2][1],palette:p[2][2],thickness:p[2][3]},items,environment:p[4],experience:p[5]});
}
