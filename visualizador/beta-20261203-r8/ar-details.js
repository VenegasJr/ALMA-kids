import * as THREE from 'three';
const metres=value=>`${new Intl.NumberFormat('es-CL',{maximumFractionDigits:4}).format(value)} m`;
export function detailRows(item){
 const [w,d,h]=item.size;
 return [item.name,`Ancho ${metres(w)} · Largo ${metres(d)}`,`Alto ${metres(h)}`,item.edited?'Medidas editadas · confirmar':item.estimated?'Incluye medidas estimadas · confirmar':'Medidas según fuente indicada', ...(item.notes||[]), `Origen: ${item.origin||'Montaje dibujado'}`, 'Montaje referencial · instalación por revisar'];
}
// Textured solid meshes and cylinders also travel inside USDZ; DOM labels do not.
export function createARDetails(item,{names=true,dimensions=true,index=0}={}){
 const root=new THREE.Group(),geometries=[],materials=[],textures=[];
 root.name=`Ficha AR · ${item.name}`;
 const [w,d,h]=item.size;
 const material=new THREE.MeshStandardMaterial({color:'#a52c64',roughness:.8});materials.push(material);
 function mesh(geometry,mat,parent=root){geometries.push(geometry);const obj=new THREE.Mesh(geometry,mat);parent.add(obj);return obj;}
 function stroke(a,b){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),dir=q.clone().sub(p);if(dir.length()<.0001)return;const obj=mesh(new THREE.CylinderGeometry(.008,.008,dir.length(),6),material);obj.position.copy(p.add(q).multiplyScalar(.5));obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());}
 function card(lines,width,position){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=lines.length>2?lines.length*72+40:140;
  const c=canvas.getContext('2d');c.fillStyle='#fffaf5';c.fillRect(0,0,canvas.width,canvas.height);c.strokeStyle='#a52c64';c.lineWidth=14;c.strokeRect(7,7,1010,canvas.height-14);
  lines.forEach((line,i)=>{c.font=`${i===0?'bold ':''}${lines.length>2?(i===0?48:36):52}px Arial`;c.fillStyle=i===0?'#86284f':'#302c2d';c.fillText(line,32,lines.length>2?72+i*72:88,960);});
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;textures.push(map);
  const mat=new THREE.MeshStandardMaterial({map,roughness:1});materials.push(mat);
  const panel=mesh(new THREE.BoxGeometry(width,width*canvas.height/1024,.012),mat);panel.position.set(...position);panel.name=lines.join(' | ');panel.userData.arCard=true;return panel;
 }
 if(names){const y=h+.40+(index%3)*.17;card(detailRows(item),Math.max(1.45,Math.min(2.4,w)),[0,y,0]);stroke([0,h,0],[0,y-.15,0]);}
 if(dimensions){
  const y=.07,z=d/2+.24,x=w/2+.24;
  stroke([-w/2,y,z],[w/2,y,z]);stroke([x,y,-d/2],[x,y,d/2]);stroke([x,0,-d/2],[x,h,-d/2]);
  for(const v of [-w/2,w/2])stroke([v,y,z-.07],[v,y,z+.07]);
  for(const v of [-d/2,d/2])stroke([x-.07,y,v],[x+.07,y,v]);
  for(const v of [0,h])stroke([x-.07,v,-d/2],[x+.07,v,-d/2]);
  card([`Ancho ${metres(w)}`],.9,[0,.20,z+.08]);
  const depth=card([`Largo ${metres(d)}`],.9,[x+.08,.2,0]);depth.rotation.y=Math.PI/2;
  card([`Alto ${metres(h)}`],.85,[x+.12,Math.max(.38,h/2),-d/2]);
 }
 root.position.set(item.position[0],.04,item.position[1]);root.rotation.y=item.rotation||0;
 return {root,dispose(){geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
