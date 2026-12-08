(function(root){
 'use strict';
 const KEY='alma-evento-pestana-v1',LIFETIME=12*60*60*1000;
 function normalize(value){
  const v=value||{};
  const date=typeof v.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.date)&&Number.isFinite(Date.parse(v.date+'T12:00:00Z'))&&new Date(v.date+'T12:00:00Z').toISOString().slice(0,10)===v.date?v.date:'';
  return {date,start:typeof v.start==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v.start)?v.start:'',commune:typeof v.commune==='string'?v.commune.replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,80):''};
 }
 function read(storage,now=Date.now()){
  try{const v=JSON.parse(storage.getItem(KEY));return v?.version===1&&Number.isFinite(v.savedAt)&&v.savedAt<=now+60000&&now-v.savedAt<LIFETIME?normalize(v):normalize();}catch{return normalize();}
 }
 function write(storage,value,now=Date.now()){
  try{const fields=normalize(value);if(!Object.values(fields).some(Boolean))storage.removeItem(KEY);else storage.setItem(KEY,JSON.stringify({...fields,version:1,savedAt:now}));return true;}catch{return false;}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={KEY,normalize,read,write};
 if(typeof document==='undefined')return;
 function init(){
  const groups=[
   {parent:document.getElementById('cartel-form'),date:document.getElementById('cartel-date'),start:document.getElementById('cartel-start'),commune:document.getElementById('cartel-commune')},
   {parent:document.getElementById('pilot-quote-form'),date:document.querySelector('#pilot-quote-form [name="fecha"]'),start:document.querySelector('#pilot-quote-form [name="hora"]'),commune:document.querySelector('#pilot-quote-form [name="comuna"]')},
   {parent:document.getElementById('cotizador'),date:document.getElementById('cotizadorFechaInput'),start:document.getElementById('cotizadorHoraInput'),commune:document.getElementById('cotizadorComunaSelect')},
   {parent:document.querySelector('.catalogo-quick-check'),date:document.getElementById('quickCheckFecha'),commune:document.getElementById('quickCheckComuna')}
  ].filter(g=>g.date&&g.commune);
  let storage;try{storage=root.sessionStorage;}catch{}
  let fields=read(storage),syncing=false;
  const form=document.getElementById('pilot-quote-form'),unknown=document.getElementById('pilot-date-unknown');
  function apply(skip){
   syncing=true;
   if(fields.date&&unknown&&form){unknown.checked=false;form.elements.fecha.disabled=false;form.elements.fecha.required=true;}
   for(const group of groups)for(const key of ['date','start','commune']){
    const el=group[key];if(!el||el===skip)continue;
    if(el.tagName==='SELECT'&&fields[key]&&![...el.options].some(o=>o.value===fields[key])){
     const option=document.createElement('option');option.value=fields[key];option.textContent=fields[key];el.append(option);
    }
    el.value=fields[key];el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
   }
   syncing=false;
  }
  if(Object.values(fields).some(Boolean)){
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'}).format(new Date());
   if(fields.date&&fields.date<today)fields.date='';
   apply();
  }
  for(const group of groups){
   const capture=event=>{
    if(syncing)return;
    for(const key of ['date','start','commune'])if(group[key])fields[key]=group[key].value;
    fields=normalize(fields);write(storage,fields);apply(event.target);
   };
   for(const key of ['date','start','commune'])group[key]?.addEventListener('input',capture);
   group.commune.addEventListener('change',capture);
  }
  if(unknown&&form){
   const date=form.elements.fecha;
   function toggle(){date.required=!unknown.checked;date.disabled=unknown.checked;if(unknown.checked){fields.date='';write(storage,fields);apply();}date.setCustomValidity('');}
   unknown.addEventListener('change',toggle);toggle();
  }
  root.almaBorrarDatosEvento=()=>{fields=normalize();write(storage,fields);if(unknown){unknown.checked=false;form.elements.fecha.required=true;form.elements.fecha.disabled=false;}apply();};
  document.getElementById('event-data-clear')?.addEventListener('click',()=>{root.almaBorrarDatosEvento();document.getElementById('event-data-status').textContent='Datos borrados. Puedes ingresar otra celebración.';});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof window!=='undefined'?window:globalThis);
