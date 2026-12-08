import vm from 'node:vm';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const catalog={window:{}};vm.runInNewContext(await fs.readFile(new URL('../catalogo-datos.js',import.meta.url),'utf8'),catalog);
const revoked=[],pending=[],drawn=[];
class Element{
 constructor(tag='input'){this.tag=tag;this.value='';this.checked=false;this.children=[];this.listeners={};this.hidden=false;this.dataset={};this.width=600;this.height=900;}
 addEventListener(k,fn){this.listeners[k]=fn;}setAttribute(k,v){this[k]=v;}removeAttribute(k){delete this[k];}setCustomValidity(v){this.invalid=v;}focus(){}click(){}
 get options(){return this.children;}appendChild(el){this.children.push(el);if(this.tag==='select'&&!this.value)this.value=el.value;return el;}append(...els){els.forEach(el=>this.appendChild(el));}replaceChildren(){this.children=[];this.value='';}querySelector(){return this.children.find(el=>el.tag==='canvas');}
 getContext(){const self=this;return new Proxy({canvas:self,measureText:text=>({width:text.length*12}),drawImage:(...args)=>drawn.push(args)}, {get:(o,k)=>k in o?o[k]:()=>{}});}
}
const html=await fs.readFile(new URL('../disena-tu-cartel.html',import.meta.url),'utf8');
const elements={};for(const [,id]of html.matchAll(/id="(cartel-[^"]+)"/g))elements[id]=new Element();
for(const [id,value]of Object.entries({theme:'arcoiris',palette:'rosa',font:'elegante',decoration:'festivo','name-scale':'64','name-offset':'0','image-mode':'completo','image-fit':'contain','image-zoom':'100','image-x':'0','image-y':'0'}))elements['cartel-'+id].value=value;
elements['cartel-size']=new Element('select');elements['cartel-size'].appendChild(new Element('option'));
const form=elements['cartel-form'];form.checkValidity=()=>!elements['cartel-name'].invalid;form.reportValidity=form.checkValidity;form.reset=()=>{};
const context={window:{CATALOGO_PRODUCTOS:catalog.window.CATALOGO_PRODUCTOS},document:{getElementById:id=>elements[id],createElement:tag=>new Element(tag),querySelectorAll:()=>elements['cartel-design-gallery'].children},Intl,Date,URL:{createObjectURL:()=>`blob:${pending.length}`,revokeObjectURL:url=>revoked.push(url)},Image:class{set src(url){this.url=url;this.naturalWidth=1280;this.naturalHeight=960;pending.push(this);}},setTimeout:()=>{}};
vm.runInNewContext(await fs.readFile(new URL('../celebracion-cartel.js',import.meta.url),'utf8'),context);
vm.runInNewContext(await fs.readFile(new URL('../cartel-editor.js',import.meta.url),'utf8'),context);
const get=id=>elements['cartel-'+id];
assert.equal(get('design-gallery').children.length,13);
function upload(name,type='image/jpeg'){get('image-file').files=[{name,type,size:2000}];get('image-file').listeners.change();}
upload('montaje.jpg');pending.shift().onload();
assert.equal(get('image-controls').hidden,false);assert.equal(get('name').required,false);assert.ok(drawn.length>0);
assert.match(get('image-quality').textContent,/54 ppp/);assert.equal(get('image-sizes').children.length,3);
get('size').value='cartel-bienvenida-grande';form.listeners.change();assert.match(get('image-quality').textContent,/32 ppp/);
get('image-mode').value='foto';form.listeners.change();assert.equal(get('name').required,true);assert.match(get('image-mode-note').textContent,/reemplaza/);
get('name').value='Emilia';form.listeners.input();assert.ok(decodeURIComponent(get('whatsapp').href).includes('Foto en plantilla'));
upload('mal.html','text/html');assert.match(get('image-status').textContent,/JPG/);assert.equal(get('image-controls').hidden,false);
upload('tarde.jpg');const late=pending.shift();get('image-remove').listeners.click();late.onload();assert.equal(get('image-controls').hidden,true);assert.match(get('image-status').textContent,/retirada/);assert.ok(revoked.length>=2);
upload('corrupto.jpg');pending.shift().onerror();assert.match(get('image-status').textContent,/No pudimos abrir/);
console.log('PASS: carga y renderizado, metadatos, tres tamaños, modo foto/completo, campos requeridos, archivo incorrecto, carga tardía tras borrar y errores de imagen.');
