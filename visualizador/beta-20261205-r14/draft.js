import {normalizeExtras} from './extras.js';
export const DRAFT_KEY='alma-kids-consulta-v1';
export const DRAFT_DAYS=30;
export function normalizeDraft(value,now=Date.now()){
 if(!value||value.version!==1||!Number.isFinite(value.savedAt)||value.savedAt>now+60000||now-value.savedAt>DRAFT_DAYS*86400000)return null;
 const date=typeof value.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.date)&&Number.isFinite(Date.parse(value.date+'T12:00:00Z'))&&new Date(value.date+'T12:00:00Z').toISOString().slice(0,10)===value.date?value.date:'';
 const start=typeof value.start==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value.start)?value.start:'';
 const commune=typeof value.commune==='string'?value.commune.replace(/[\x00-\x1f\x7f]/g,'').slice(0,80):'';
 return {version:1,savedAt:value.savedAt,date,start,commune,extras:normalizeExtras(value.extras)};
}
export function readDraft(storage,now=Date.now()){
 try{return normalizeDraft(JSON.parse(storage.getItem(DRAFT_KEY)),now);}catch{return null;}
}
export function writeDraft(storage,fields,now=Date.now()){
 try{if(!fields.date&&!fields.start&&!fields.commune&&!fields.extras?.monitor&&!fields.extras?.bubbles&&!fields.extras?.litres){storage.removeItem(DRAFT_KEY);return true;}storage.setItem(DRAFT_KEY,JSON.stringify(normalizeDraft({...fields,version:1,savedAt:now},now)));return true;}catch{return false;}
}
