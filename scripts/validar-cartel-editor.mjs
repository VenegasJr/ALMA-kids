import vm from 'node:vm';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const ctx={module:{exports:{}},Intl};
vm.runInNewContext(await fs.readFile(new URL('../cartel-editor.js',import.meta.url),'utf8'),ctx);
const {state,variants,message,ageText,contrast,draw,THEMES}=ctx.module.exports;
const data={window:{}};vm.runInNewContext(await fs.readFile(new URL('../catalogo-datos.js',import.meta.url),'utf8'),data);
const products=data.window.CATALOGO_PRODUCTOS;
assert.equal(variants(products).length,3);
for(const size of variants(products)){const s=state({name:'Emilia',age:'1',unit:'años',size:size.id,theme:'estrellas',palette:'salvia'},products);assert.equal(s.size.precio,size.precio);assert.ok(message(s).includes(size.medidasEspacio));assert.equal(ageText(s),'1 año');}
const changed=JSON.parse(JSON.stringify(products));changed.find(p=>p.id==='cartel-bienvenida').variantes[0].precio=28500;
assert.ok(message(state({size:variants(changed)[0].id},changed)).includes('28.500'));
assert.equal(state({size:'inventado'},products).size,null);
assert.equal(state({name:' <Emilia>*\n ',theme:'inventado',palette:'inventado',age:'-1'},products).name,'Emilia');
assert.equal(state({age:'-1'},products).age,null);assert.equal(ageText(state({age:'1',unit:'meses'},products)),'1 mes');
const s=state({name:'E'.repeat(100),phrase:'X'.repeat(200),commune:'Y'.repeat(100)},products);assert.equal(s.name.length,32);assert.equal(s.phrase.length,90);assert.equal(s.commune.length,60);
const inactive=JSON.parse(JSON.stringify(products));inactive.find(p=>p.id==='cartel-bienvenida').activo=false;assert.equal(variants(inactive).length,0);
assert.ok(message(state({},products)).includes('Por definir'));assert.ok(message(state({},products)).includes('entrega por confirmar'));
const script=await fs.readFile(new URL('../cartel-editor.js',import.meta.url),'utf8');assert.ok(!/localStorage|sessionStorage|fetch\(/.test(script));
const manifest=JSON.parse(await fs.readFile(new URL('./public-files.json',import.meta.url),'utf8'));assert.ok(!manifest.includes('piloto-cartel.html'));assert.ok(manifest.includes('disena-tu-cartel.html'));
const publicPage=await fs.readFile(new URL('../disena-tu-cartel.html',import.meta.url),'utf8');assert.ok(publicPage.includes('index,follow'));assert.ok(!publicPage.includes('PILOTO'));
for(const id of ['cartel-bienvenida','cartel-bienvenida-pequeno','cartel-bienvenida-mediano','cartel-bienvenida-grande'])assert.ok((await fs.readFile(new URL('../juegos/'+id+'.html',import.meta.url),'utf8')).includes('/disena-tu-cartel.html'));
assert.ok((await fs.readFile(new URL('../index.html',import.meta.url),'utf8')).includes('id="cartel-entry-title"')); 
assert.equal(contrast('#ffffff','#000000'),21);
const custom=state({name:'María de los Ángeles',size:variants(products)[1].id,theme:'safari',font:'alegre',nameScale:100,nameOffset:-100,custom:true,paper:'#ffffff',accent:'#26aa88',ink:'#123456',heading:'Hola familia',footer:'Gracias por venir',phrase:''},products);
assert.equal(custom.nameScale,90);assert.equal(custom.nameOffset,-20);assert.equal(custom.phrase,'');assert.ok(message(custom).includes('Alegre y redondita'));assert.ok(message(custom).includes('#26aa88'));assert.ok(message(custom).includes('Hola familia'));
assert.equal(state({font:'missing',paper:'url(x)'},products).font,'elegante');assert.equal(state({paper:'url(x)'},products).paper,null);
assert.equal(Object.keys(THEMES).length,13);assert.ok(THEMES.granja);
for(const theme of Object.keys(THEMES)){
 const drawn=[];
 const fake=new Proxy({canvas:{width:600,height:900},measureText:text=>({width:text.length*14}),fillText:(text,x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));drawn.push(text);}}, {get:(o,k)=>k in o?o[k]:()=>{}});
 draw(fake,state({name:'María de los Ángeles de la Fiesta',theme,font:'moderna',nameScale:90,phrase:'Una frase de noventa caracteres para probar que todo se ajuste sin invadir el nombre ni salir'},products));
 assert.ok(drawn.some(text=>text.includes('VISTA PREVIA')));assert.ok(drawn.some(text=>text.includes('María')));
}
console.log('PASS: trece diseños, texto adaptable, tipografía, colores seguros, contraste, límites de edición, cotización completa y tarifas dinámicas.');
