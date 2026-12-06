import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
class Element {
 constructor(value=''){this.value=value;this.listeners={};this.innerHTML='';this.textContent='';}
 addEventListener(type,fn){this.listeners[type]=fn;}
 change(value,type='change'){this.value=value;this.listeners[type]({target:this});}
}
const ids=['catalogo-grid','catalogo-resultados','catalogo-modal','catalogo-busqueda','catalogo-presupuesto','catalogo-orden','catalogo-limpiar'];
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
let ready;
const ctx={window:{},document:{readyState:'loading',getElementById:id=>elements[id],querySelectorAll:()=>[],addEventListener:(type,fn)=>{if(type==='DOMContentLoaded')ready=fn;}},Intl};
vm.runInNewContext(await fs.readFile(new URL('../catalogo-datos.js',import.meta.url),'utf8'),ctx);
const products=ctx.window.CATALOGO_PRODUCTOS.filter(p=>p.activo!==false);
const original=products.map(p=>p.id).join(',');
vm.runInNewContext(await fs.readFile(new URL('../catalogo.js',import.meta.url),'utf8'),ctx);
ready();
const shown=()=>[...elements['catalogo-grid'].innerHTML.matchAll(/<article[^>]*data-id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(shown().join(','),original);
elements['catalogo-presupuesto'].change('75000');
assert.equal(shown().join(','),products.filter(p=>p.precio<=75000).map(p=>p.id).join(','));
assert.ok(shown().some(id=>products.find(p=>p.id===id).precio===75000),'El límite incluye precios iguales');
const monitor=products.find(p=>p.precioDesde&&p.precio===45000);
assert.ok(shown().includes(monitor.id));
assert.match(elements['catalogo-grid'].innerHTML,/Desde /);
elements['catalogo-orden'].change('menor');
let prices=shown().map(id=>products.find(p=>p.id===id).precio);
assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
elements['catalogo-orden'].change('mayor');
prices=shown().map(id=>products.find(p=>p.id===id).precio);
assert.deepEqual(prices,[...prices].sort((a,b)=>b-a));
elements['catalogo-busqueda'].change('castillo','input');
assert.ok(shown().length>0);
assert.ok(shown().every(id=>{const p=products.find(p=>p.id===id);return p.precio<=75000&&/castillo/i.test([p.nombre,p.categoriaNombre,p.resumen].join(' '));}));
elements['catalogo-busqueda'].change('sin coincidencia alguna','input');
assert.equal(shown().length,0);assert.match(elements['catalogo-grid'].innerHTML,/ampliando el presupuesto/);
elements['catalogo-limpiar'].listeners.click();
assert.equal(shown().join(','),original);assert.equal(elements['catalogo-presupuesto'].value,'0');assert.equal(elements['catalogo-orden'].value,'recomendado');assert.equal(elements['catalogo-busqueda'].value,'');
assert.equal(products.map(p=>p.id).join(','),original,'Ordenar no modifica el catálogo fuente');
const home=await fs.readFile(new URL('../index.html',import.meta.url),'utf8');
assert.match(home,/valor final puede ser mayor/);assert.match(home,/Traslado y extras se cotizan aparte/);
console.log('PASS: presupuesto inclusivo, orden ascendente y descendente, búsqueda combinada, Desde, sin resultados y restablecer todo.');
