/* ALMA Kids · Editor local de vistas previas. No almacena ni envía diseños. */
(function(root){
 'use strict';
 const THEMES={arcoiris:'Arcoíris de ternura',estrellas:'Un cielo de sueños',jardin:'Jardín de sonrisas',safari:'Pequeño safari',osito:'Un abrazo de osito',globos:'Hoy es una fiesta',granja:'Una fiesta en la granja',dinosaurios:'Aventura de dinosaurios',princesas:'Mi castillo de cuentos',autos:'A toda velocidad',mar:'Bajo el mar',espacio:'Mi aventura espacial',unicornio:'Magia de unicornio'};
 const PALETTES={rosa:{name:'Rosa suave y crema',paper:'#fff8ed',ink:'#733e51',colors:['#dfa6b8','#f1cdd4','#d6bc94','#e6d9bc']},cielo:{name:'Celeste y arena',paper:'#fbf8ee',ink:'#37566a',colors:['#9fbecb','#c3d9df','#ceb68f','#e8ddc6']},salvia:{name:'Salvia y miel',paper:'#fbf8ed',ink:'#3c5d4d',colors:['#9eb5a0','#c6d4b8','#d6b16d','#e9dbb8']},lavanda:{name:'Lavanda y rosa',paper:'#fbf6f4',ink:'#604b70',colors:['#b8a7cc','#dac9e2','#dda9be','#e8d4bd']}};
 const FONTS={elegante:{name:'Elegante y delicada',face:'Georgia',style:'italic'},clasica:{name:'Clásica de cuento',face:'Georgia',style:''},alegre:{name:'Alegre y redondita',face:'Trebuchet MS',style:'bold'},moderna:{name:'Moderna y protagonista',face:'Arial',style:'bold'}};
 const clamp=(n,min,max,fallback)=>Number.isFinite(Number(n))?Math.max(min,Math.min(max,Number(n))):fallback;
 const hex=value=>/^#[0-9a-f]{6}$/i.test(value||'')?value:null;
 const clean=(text,max=90)=>String(text||'').replace(/[\u0000-\u001f\u007f*<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
 function variants(products){const product=products.find(p=>p.id==='cartel-bienvenida'&&p.activo!==false);return (product?.variantes||[]).filter(v=>v.activo!==false&&Number.isFinite(v.precio)&&v.precio>=0);}
 function state(raw,products){const size=variants(products).find(v=>v.id===raw.size);const age=String(raw.age??'');return {name:clean(raw.name,32),phrase:clean(raw.phrase??'Qué alegría celebrar contigo',90),heading:clean(raw.heading??'Bienvenidos a celebrar',48),footer:clean(raw.footer??'Un día para recordar',48),font:FONTS[raw.font]?raw.font:'elegante',decoration:['suave','minimal'].includes(raw.decoration)?raw.decoration:'festivo',nameScale:clamp(raw.nameScale,40,90,64),nameOffset:clamp(raw.nameOffset,-20,20,0),custom:raw.custom===true,paper:hex(raw.paper),accent:hex(raw.accent),ink:hex(raw.ink),age:/^\d{1,2}$/.test(age)?Number(age):null,unit:raw.unit==='meses'?'meses':'años',theme:THEMES[raw.theme]?raw.theme:'arcoiris',palette:PALETTES[raw.palette]?raw.palette:'rosa',size:size||null,date:/^\d{4}-\d{2}-\d{2}$/.test(raw.date||'')?raw.date:'',commune:clean(raw.commune,60)};}
 const money=value=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(value);
 function ageText(s){return s.age===null?'':`${s.age} ${s.age===1?(s.unit==='meses'?'mes':'año'):s.unit}`;}
 function message(s){return ['Quiero cotizar un Cartel de Bienvenida Personalizado.','',`Nombre para el cartel: ${s.name||'Por definir'}`,`Edad: ${ageText(s)||'Sin edad en el diseño'}`,`Temática: ${THEMES[s.theme]}`,`Colores: ${PALETTES[s.palette].name}`,`Bienvenida: ${s.heading||'Sin texto superior'}`,`Frase: ${s.phrase||'Sin frase'}`,`Texto al pie: ${s.footer||'Sin texto al pie'}`,`Tipografía: ${FONTS[s.font].name}`,`Tamaño del nombre: ${s.nameScale}`,`Posición del nombre: ${s.nameOffset}`,`Decoración: ${s.decoration}`,...(s.custom?[`Colores personalizados: Fondo ${s.paper||PALETTES[s.palette].paper}, adornos ${s.accent||PALETTES[s.palette].colors[0]}, textos ${s.ink||PALETTES[s.palette].ink}`]:[]),`Tamaño: ${s.size?.medidasEspacio||'Por confirmar'}`,`Valor de referencia: ${s.size?money(s.size.precio):'Por confirmar'}`,`Fecha: ${s.date?s.date.split('-').reverse().join('/'):'Por definir'}`,`Comuna: ${s.commune||'Por definir'}`,'','Vista previa orientativa. Diseño final y entrega por confirmar.','Solicito confirmar disponibilidad; el catálogo indica al menos 10 días de anticipación.','La imagen de vista previa la adjunto manualmente si corresponde.'].join('\n');}

 function mix(a,b,t){const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));return '#'+rgb(a).map((n,i)=>Math.round(n*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('');}
 function colors(s){const base=PALETTES[s.palette];return s.custom?{...base,paper:s.paper||base.paper,ink:s.ink||base.ink,colors:[s.accent||base.colors[0],mix(s.accent||base.colors[0],s.paper||base.paper,.55),base.colors[2],base.colors[3]]}:base;}
 function contrast(a,b){const lum=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
 function draw(ctx,s,watermark=true){
  const p=colors(s),c=p.colors,rich=s.decoration==='festivo',minimal=s.decoration==='minimal';
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.save();ctx.scale(ctx.canvas.width/600,ctx.canvas.height/900);ctx.fillStyle=p.paper;ctx.fillRect(0,0,600,900);
  const ellipse=(x,y,rx,ry,color,rot=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
  const line=(x,y,xx,yy,color,width=2)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
  const star=(x,y,r,color)=>{ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,k=i%2?r*.25:r;ctx.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}ctx.closePath();ctx.fillStyle=color;ctx.fill();};
  const flower=(x,y,r)=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;ellipse(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7,r*.6,r*.85,c[0],a);}ellipse(x,y,r*.4,r*.4,c[2]);};
  const leaf=(x,y,rot)=>ellipse(x,y,12,30,c[0],rot);
  function block(value,box,maxSize,family='Arial',style=''){
   if(!value)return;let lines=[],fontSize=maxSize;
   const wrap=()=>{let row='';lines=[];for(const word of value.split(' ')){if(ctx.measureText(word).width>box.w){if(row){lines.push(row);row='';}for(const char of word){if(ctx.measureText(row+char).width>box.w){lines.push(row);row='';}row+=char;}}else if(row&&ctx.measureText(row+' '+word).width>box.w){lines.push(row);row=word;}else row+=(row?' ':'')+word;}if(row)lines.push(row);};
   for(;fontSize>=12;fontSize--){ctx.font=`${style} ${fontSize}px "${family}"`;wrap();if(lines.length*fontSize*1.15<=box.h)break;}
   ctx.fillStyle=p.ink;ctx.textAlign='center';ctx.textBaseline='middle';const height=lines.length*fontSize*1.15;lines.forEach((row,i)=>ctx.fillText(row,box.x+box.w/2,box.y+(box.h-height)/2+fontSize*.575+i*fontSize*1.15));ctx.textBaseline='alphabetic';
  }
  // Papier à pois, encadrement et petits accents: aucun chargement externe.
  if(!minimal){ctx.globalAlpha=.32;for(let y=52;y<880;y+=36)for(let x=45;x<580;x+=36)ellipse(x,y,1.4,1.4,c[2]);ctx.globalAlpha=1;}
  ctx.beginPath();ctx.roundRect(25,25,550,850,[265,265,24,24]);ctx.strokeStyle=c[0];ctx.lineWidth=2;ctx.stroke();
  if(rich){ctx.beginPath();ctx.roundRect(35,35,530,830,[255,255,18,18]);ctx.strokeStyle=mix(c[0],p.paper,.5);ctx.lineWidth=1;ctx.stroke();}
  if(s.theme==='arcoiris'){
   for(let i=0;i<4;i++){ctx.beginPath();ctx.strokeStyle=c[i];ctx.lineWidth=23;ctx.arc(300,262,132-i*27,Math.PI,0);ctx.stroke();}
   for(const x of [160,440]){ellipse(x,265,37,18,mix(p.paper,'#ffffff',.6));ellipse(x-18,255,17,17,'#ffffff');ellipse(x+7,247,24,24,'#ffffff');}
   if(rich){star(123,160,14,c[2]);star(480,200,17,c[0]);star(240,103,9,c[2]);}
  }else if(s.theme==='estrellas'){
   ellipse(300,190,80,80,c[0]);ellipse(330,167,77,77,p.paper);
   for(const [x,y,r] of [[165,139,18],[443,152,23],[169,264,11],[425,270,14],[300,298,10]])star(x,y,r,c[2]);
   if(rich)for(const [x,y] of [[205,95],[475,227],[115,210],[364,102]])ellipse(x,y,3,3,c[0]);
  }else if(s.theme==='jardin'){
   for(const side of [-1,1]){const x=300+side*163;ctx.beginPath();ctx.moveTo(x,310);ctx.quadraticCurveTo(x-side*35,210,x,130);ctx.strokeStyle=c[2];ctx.stroke();for(let i=0;i<4;i++)leaf(x+(i%2?16:-16),164+i*35,side*(i%2?.8:-.7));}
   flower(300,205,39);if(rich){flower(103,682,23);flower(496,728,27);flower(450,140,17);}
  }else if(s.theme==='safari'){
   for(let i=0;i<12;i++){const a=i*Math.PI/6;ellipse(300+Math.cos(a)*65,195+Math.sin(a)*65,32,40,c[0],a);}
   ellipse(300,195,66,66,'#f4d9ae');ellipse(253,153,20,20,'#f4d9ae');ellipse(347,153,20,20,'#f4d9ae');ellipse(277,192,4,6,p.ink);ellipse(323,192,4,6,p.ink);ellipse(300,222,27,20,'#fff1d8');ellipse(300,212,8,6,p.ink);line(300,218,300,232,p.ink);
   if(rich)for(const side of [-1,1])for(let i=0;i<4;i++)leaf(300+side*(195-i*10),240+i*25,side*.75);
  }else if(s.theme==='osito'){
   ellipse(300,255,65,45,c[0]);ellipse(243,137,30,30,c[0]);ellipse(357,137,30,30,c[0]);ellipse(243,137,17,17,c[1]);ellipse(357,137,17,17,c[1]);ellipse(300,192,78,70,c[0]);ellipse(300,215,38,29,'#f9e9d1');ellipse(273,189,4,6,p.ink);ellipse(327,189,4,6,p.ink);ellipse(300,205,10,7,p.ink);line(300,212,300,226,p.ink);ellipse(258,209,10,5,c[1]);ellipse(342,209,10,5,c[1]);
   ellipse(284,270,18,10,c[2],.35);ellipse(316,270,18,10,c[2],-.35);ellipse(300,270,6,6,c[2]);if(rich){star(165,161,13,c[2]);star(435,245,15,c[2]);}
  }else if(s.theme==='globos'){
   const balloons=[[205,156,0],[285,126,2],[371,156,1],[167,220,1],[427,216,0]];
   for(const [x,y,i] of balloons){ctx.beginPath();ctx.moveTo(x,y+42);ctx.quadraticCurveTo(x+10,280,300,305);ctx.strokeStyle=c[2];ctx.lineWidth=1;ctx.stroke();ellipse(x,y,39,49,c[i]);ellipse(x-12,y-15,5,13,mix(c[i],'#ffffff',.6),.4);}
   if(rich){star(121,146,10,c[2]);star(470,294,12,c[0]);}
  }
  // Más mundos para celebrar: ilustraciones vectoriales propias del editor.
  if(s.theme==='granja'){
   ctx.fillStyle=c[0];ctx.fillRect(216,164,168,120);ctx.beginPath();ctx.moveTo(199,164);ctx.lineTo(300,95);ctx.lineTo(401,164);ctx.closePath();ctx.fillStyle=c[2];ctx.fill();ctx.fillStyle=p.paper;ctx.fillRect(277,210,46,74);line(280,214,319,280,c[2],2);line(319,214,280,280,c[2],2);
   ellipse(166,252,42,36,'#fff5e3');ellipse(143,217,16,12,c[2]);ellipse(187,217,16,12,c[2]);ellipse(166,257,42,32,'#fff5e3');ellipse(166,271,26,17,c[1]);ellipse(151,247,3,5,p.ink);ellipse(180,247,3,5,p.ink);ellipse(158,271,3,3,p.ink);ellipse(175,271,3,3,p.ink);ellipse(143,239,13,9,c[0]);
   ellipse(440,264,35,30,c[1]);ellipse(418,239,14,17,c[1],-.4);ellipse(462,239,14,17,c[1],.4);ellipse(440,273,18,12,c[0]);ellipse(427,259,3,4,p.ink);ellipse(453,259,3,4,p.ink);if(rich)star(440,145,13,c[2]);
  }else if(s.theme==='dinosaurios'){
   ellipse(298,237,80,46,c[0]);ellipse(347,184,25,59,c[0],.25);ellipse(363,144,42,30,c[0]);ellipse(385,136,4,5,p.ink);ellipse(374,157,13,6,c[1]);ctx.fillStyle=c[0];ctx.beginPath();ctx.moveTo(228,225);ctx.lineTo(153,178);ctx.lineTo(220,257);ctx.closePath();ctx.fill();for(const x of [254,315]){ctx.fillStyle=c[0];ctx.fillRect(x,255,21,43);ellipse(x+13,296,17,7,c[0]);}for(let i=0;i<5;i++)ellipse(235+i*18,210-i*2,8,14,c[2],-.3);ellipse(281,245,42,28,c[1]);if(rich){leaf(126,272,-.6);leaf(465,268,.6);star(190,124,13,c[2]);}
  }else if(s.theme==='princesas'){
   ctx.fillStyle=c[0];ctx.fillRect(204,184,60,111);ctx.fillRect(336,184,60,111);ctx.fillStyle=c[1];ctx.fillRect(263,137,74,158);for(const [x,y,w] of [[197,184,74],[256,137,88],[329,184,74]]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w/2,y-55);ctx.lineTo(x+w,y);ctx.closePath();ctx.fillStyle=c[2];ctx.fill();}ctx.beginPath();ctx.roundRect(280,232,40,63,[20,20,0,0]);ctx.fillStyle=p.paper;ctx.fill();ellipse(300,184,10,14,p.paper);line(300,82,300,56,c[0],2);ctx.beginPath();ctx.moveTo(301,56);ctx.lineTo(331,66);ctx.lineTo(301,77);ctx.closePath();ctx.fillStyle=c[0];ctx.fill();if(rich){star(160,174,16,c[2]);star(448,233,20,c[0]);}
  }else if(s.theme==='autos'){
   ctx.beginPath();ctx.roundRect(164,183,272,84,28);ctx.fillStyle=c[0];ctx.fill();ctx.beginPath();ctx.moveTo(215,183);ctx.lineTo(246,139);ctx.lineTo(344,139);ctx.lineTo(385,183);ctx.closePath();ctx.fillStyle=c[1];ctx.fill();ctx.fillStyle=p.paper;ctx.fillRect(251,149,41,32);ctx.fillRect(301,149,37,32);for(const x of [225,375]){ellipse(x,265,29,29,p.ink);ellipse(x,265,14,14,p.paper);}ctx.fillStyle=c[2];ctx.fillRect(173,207,22,15);ctx.fillRect(404,207,22,15);line(128,306,474,306,c[2],3);if(rich){line(112,198,148,198,c[2],3);line(100,219,144,219,c[2],3);star(424,118,15,c[2]);}
  }else if(s.theme==='mar'){
   ellipse(300,207,100,61,c[0]);ctx.beginPath();ctx.moveTo(218,200);ctx.quadraticCurveTo(163,157,164,190);ctx.quadraticCurveTo(180,220,218,226);ctx.closePath();ctx.fillStyle=c[0];ctx.fill();ellipse(335,212,5,6,p.ink);ellipse(345,232,12,6,c[1]);ellipse(289,247,29,11,c[1],-.35);for(const [x,y,r] of [[313,122,7],[334,93,11],[362,117,8]])ellipse(x,y,r,r,c[1]);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(155,287+i*8);ctx.bezierCurveTo(235,270+i*8,365,306+i*8,445,285+i*8);ctx.strokeStyle=c[i];ctx.lineWidth=2;ctx.stroke();}if(rich){star(130,172,14,c[2]);star(460,244,18,c[2]);}
  }else if(s.theme==='espacio'){
   ctx.save();ctx.translate(300,194);ctx.rotate(.3);ctx.beginPath();ctx.moveTo(0,-98);ctx.bezierCurveTo(52,-57,47,40,29,67);ctx.lineTo(-29,67);ctx.bezierCurveTo(-47,40,-52,-57,0,-98);ctx.closePath();ctx.fillStyle=c[0];ctx.fill();ellipse(0,-22,23,23,p.paper);ellipse(0,-22,16,16,c[1]);ctx.fillStyle=c[2];ctx.beginPath();ctx.moveTo(-16,69);ctx.lineTo(0,110);ctx.lineTo(16,69);ctx.closePath();ctx.fill();ctx.restore();ellipse(150,182,30,30,c[1]);ctx.beginPath();ctx.ellipse(150,182,48,10,-.35,0,Math.PI*2);ctx.strokeStyle=c[2];ctx.lineWidth=3;ctx.stroke();if(rich){star(450,128,17,c[2]);star(450,264,13,c[0]);star(193,104,9,c[0]);}
  }else if(s.theme==='unicornio'){
   ellipse(294,200,70,68,c[1]);ellipse(335,224,52,36,c[1],.2);ellipse(273,140,18,34,c[1],-.3);ellipse(263,140,9,21,c[0],-.3);ctx.beginPath();ctx.moveTo(309,149);ctx.lineTo(336,83);ctx.lineTo(339,159);ctx.closePath();ctx.fillStyle=c[2];ctx.fill();for(let i=0;i<4;i++)ellipse(242-i*9,176+i*29,25,30,c[i]);ellipse(323,191,4,6,p.ink);ellipse(365,225,4,5,p.ink);ellipse(332,215,12,6,c[0]);if(rich){star(145,146,17,c[2]);star(453,248,16,c[0]);star(440,134,9,c[2]);}
  }
  block(s.heading.toLocaleUpperCase('es'),{x:72,y:318,w:456,h:45},18,'Arial');
  const font=FONTS[s.font];block(s.name||'Su nombre',{x:60,y:365+s.nameOffset,w:480,h:150},s.nameScale,font.face,font.style);
  if(ageText(s)){ctx.fillStyle=mix(c[0],p.paper,.75);ctx.beginPath();ctx.roundRect(210,541,180,48,24);ctx.fill();block(ageText(s),{x:215,y:543,w:170,h:44},29,'Georgia');}
  line(253,608,347,608,c[0]);block(s.phrase,{x:86,y:628,w:428,h:103},25,'Georgia');
  if(!minimal){if(s.theme==='jardin'){leaf(140,785,-.8);leaf(460,785,.8);}else{ellipse(78,798,77,32,c[1],-.5);ellipse(524,798,77,32,c[3],.5);}if(rich){star(156,748,9,c[2]);star(453,753,9,c[0]);}}
  block(s.footer.toLocaleUpperCase('es'),{x:130,y:773,w:340,h:56},13,'Arial');
  if(watermark){ctx.save();ctx.translate(300,480);ctx.rotate(-.35);ctx.globalAlpha=.12;ctx.fillStyle=p.ink;ctx.font='bold 45px Arial';ctx.textAlign='center';ctx.fillText('ALMA KIDS · VISTA PREVIA',0,0);ctx.restore();ctx.fillStyle=p.ink;ctx.font='11px Arial';ctx.textAlign='center';ctx.fillText('ALMA KIDS · MUESTRA NO IMPRIMIBLE',300,854);}
  ctx.restore();
 }
 if(typeof module==='object'&&module.exports){module.exports={state,variants,message,ageText,draw,contrast,THEMES};return;}
 const canvas=document.getElementById('cartel-canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx){document.getElementById('cartel-download-status').textContent='Este navegador no permite dibujar la vista previa.';return;}
 const form=document.getElementById('cartel-form'),get=key=>document.getElementById('cartel-'+key),products=root.CATALOGO_PRODUCTOS||[],options=variants(products);
 get('name').required=true;
 for(const item of options){const option=document.createElement('option');option.value=item.id;option.textContent=`${item.medidasEspacio} · ${money(item.precio)}`;if(get('size').options[0]?.value==='')get('size').replaceChildren();get('size').appendChild(option);}
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());get('date').min=today;
 const raw=()=>({name:get('name').value,age:get('age').value,unit:get('age-unit').value,theme:get('theme').value,palette:get('palette').value,phrase:get('phrase').value,size:get('size').value,date:get('date').value,commune:get('commune').value,heading:get('heading').value,footer:get('footer').value,font:get('font').value,decoration:get('decoration').value,nameScale:get('name-scale').value,nameOffset:get('name-offset').value,custom:get('custom-colors').checked,paper:get('paper').value,accent:get('accent').value,ink:get('ink').value});
 function update(){const s=state(raw(),products);get('name').setCustomValidity(s.name?'':'Escribe el nombre que quieres en el cartel.');draw(ctx,s);get('price').textContent=s.size?money(s.size.precio):'Por confirmar';get('custom-panel').hidden=!s.custom;get('name-scale-value').textContent=s.nameScale;get('name-offset-value').textContent=s.nameOffset===0?'Centrada':s.nameOffset<0?'Más arriba':'Más abajo';const currentColors=colors(s);get('color-note').textContent=s.custom&&contrast(currentColors.paper,currentColors.ink)<4.5?'Los textos pueden ser difíciles de leer con estos colores. Prueba un texto más oscuro o un fondo más claro.':'';document.querySelectorAll('.design-choice').forEach(button=>{button.setAttribute('aria-pressed',String(button.dataset.theme===s.theme));draw(button.querySelector('canvas').getContext('2d'),{...s,theme:button.dataset.theme},false);});const description=`${s.name||'Su nombre'} · ${THEMES[s.theme]} · ${PALETTES[s.palette].name} · ${s.size?.medidasEspacio||'Tamaño por confirmar'}`;get('summary').textContent=description;canvas.setAttribute('aria-label',`Vista previa: ${description}. ${ageText(s)}. ${s.phrase}`);
  const link=get('whatsapp'),valid=Boolean(s.size&&form.checkValidity());link.setAttribute('aria-disabled',String(!valid));if(s.size)link.href='https://wa.me/56969073306?text='+encodeURIComponent(root.almaFormatoWhatsApp?.(message(s))||message(s));else link.removeAttribute('href');
  const days=s.date?Math.round((Date.parse(s.date+'T12:00:00Z')-Date.parse(today+'T12:00:00Z'))/86400000):null;get('time-note').textContent=days!==null&&days<10?'Esta fecha tiene menos de 10 días de anticipación. Consulta con el equipo antes de contar con el servicio.':'Solicítalo con al menos 10 días de anticipación. Confirmamos diseño y tiempos de entrega.';
 }
 form.addEventListener('submit',e=>e.preventDefault());const edited=()=>{get('download-status').textContent='';update();};form.addEventListener('input',edited);form.addEventListener('change',edited);
 get('whatsapp').addEventListener('click',e=>{update();if(!state(raw(),products).size||!form.reportValidity())e.preventDefault();});
 get('download').addEventListener('click',()=>{update();if(!form.reportValidity())return;const button=get('download');button.disabled=true;canvas.toBlob(blob=>{button.disabled=false;if(!blob){get('download-status').textContent='No pudimos crear la imagen. Intenta nuevamente.';return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ALMA-Kids-vista-previa-cartel.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);get('download-status').textContent='Vista previa descargada. Puedes adjuntarla manualmente a tu consulta por WhatsApp.';},'image/png');});
 const gallery=get('design-gallery');for(const [id,title] of Object.entries(THEMES)){const button=document.createElement('button');button.type='button';button.className='design-choice';button.dataset.theme=id;button.setAttribute('aria-label','Elegir '+title);const thumb=document.createElement('canvas');thumb.width=120;thumb.height=180;thumb.setAttribute('aria-hidden','true');draw(thumb.getContext('2d'),state({name:'Tu nombre',age:'3',theme:id,palette:{safari:'salvia',osito:'cielo',estrellas:'lavanda',jardin:'rosa',globos:'cielo',arcoiris:'rosa'}[id]},products),false);const label=document.createElement('span');label.textContent=title;button.append(thumb,label);button.addEventListener('click',()=>{get('theme').value=id;edited();});gallery.appendChild(button);}
 get('reset').addEventListener('click',()=>{form.reset();get('download-status').textContent='Borramos tus datos de esta vista.';update();get('name').focus();});update();
})(typeof window==='undefined'?{}:window);
