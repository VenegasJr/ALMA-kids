import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {montagePrice,priceForMessage} from '../visualizador/beta-20261205-r14/pricing.js';
import {ITEMS,MODELS} from '../visualizador/beta-20261205-r14/catalogo.js';
import {PACKS,PERSONAL_DEFAULT,packItemIds,buildQuote} from '../visualizador/beta-20261205-r14/experience.js';
const context={window:{}};vm.runInNewContext(await fs.readFile(new URL('../catalogo-datos.js',import.meta.url),'utf8'),context);const products=JSON.parse(JSON.stringify(context.window.CATALOGO_PRODUCTOS));
function fixture(packId,choice='grande'){
 const pack=PACKS[packId],personal={...PERSONAL_DEFAULT,piscina:pack.fixedPool||choice},ids=packItemIds(pack,personal),modelId=pack.model||'peque',tatami={columns:pack.columns,rows:pack.rows,palette:'rosa',thickness:.02};
 return {packId,modelId,personal,tatami,items:ITEMS.map(i=>({...structuredClone(i),visible:ids.includes(i.id),edited:false,size:i.id==='castillo'?[...MODELS[modelId].size]:i.id==='tatami'?[pack.columns*.6,pack.rows*.6,.02]:[...i.size]}))};
}
for(const [packId,id] of Object.entries({'set-grand':'pack-grand-peque','maximo-peque':'pack-maximo','maximo-rosa':'pack-maximo','alma-active':'set-alma-active','alma-magic':'set-alma-magic','duo-peque':'set-duo','duo-rosa':'set-duo','mini-play':'pack-alma-mini-play','inflable-grand':'castillo-grand-peque','inflable-peque':'castillo-peque','inflable-rosa':'castillo-rosa','piscina-grande':'piscina-pelotas-espuma'})){
 for(const pool of ['grande','mini']){const estimate=montagePrice(fixture(packId,pool),products);const unconfirmed=pool==='mini'&&['mini-play','alma-active','alma-magic','maximo-peque','maximo-rosa'].includes(packId);assert.equal(estimate.status,unconfirmed?'custom':'catalogue',packId);if(!unconfirmed)assert.equal(estimate.price,products.find(p=>p.id===id).precio);}
}
let value=fixture('mini-play');value.items.forEach(item=>{item.position=[7,-4];item.rotation=.8;});assert.equal(montagePrice(value,products).status,'catalogue');
value=fixture('mini-play');value.items.find(i=>i.id==='tipi').visible=false;assert.equal(montagePrice(value,products).status,'custom');
value=fixture('mini-play');value.items.find(i=>i.id==='piscina').size[0]+=.1;assert.equal(montagePrice(value,products).status,'custom');
value=fixture('mini-play');value.tatami.columns++;assert.equal(montagePrice(value,products).status,'custom');
value=fixture('mini-play');value.items.find(i=>i.id==='motricidad').edited=true;assert.equal(montagePrice(value,products).status,'custom');
value=fixture('mini-play');value.items.forEach(i=>i.visible=false);assert.equal(montagePrice(value,products).status,'empty');
assert.equal(montagePrice(fixture('piscina-mini'),products).status,'unpriced');
assert.equal(montagePrice(fixture('mini-play'),[]).status,'unavailable');
const paused=products.map(p=>p.id==='pack-alma-mini-play'?{...p,activo:false}:p);assert.equal(montagePrice(fixture('mini-play'),paused).status,'unavailable');
const changed=products.map(p=>p.id==='pack-alma-mini-play'?{...p,precio:112345}:p);assert.equal(montagePrice(fixture('mini-play'),changed).price,112345);
assert.equal(montagePrice(fixture('piscina-grande'),products).hours,3);assert.equal(PACKS['piscina-grande'].hours,3);
const estimate=montagePrice(fixture('mini-play'),products),message=buildQuote({packName:'Mini Play',items:['Piscina'],personal:{},room:{enabled:false},priceSummary:priceForMessage(estimate)});
assert.ok(message.includes('$100.000'));assert.ok(message.includes('Traslado por confirmar'));assert.ok(!message.includes('TOTAL'));
assert.equal(priceForMessage({status:'custom'}),'Valor de la propuesta: por cotizar con ALMA Kids.');
console.log('PASS: precios de 12 opciones y piscina mini sin recargo solo donde está confirmada, cambios de tarifas, sets pausados, duración oficial, montajes editados sin precio inventado y valor de referencia en la solicitud.');
