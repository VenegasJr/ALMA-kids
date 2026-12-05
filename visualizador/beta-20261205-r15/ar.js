import * as THREE from 'three';
import {createARDetails,detailRows} from './ar-details.js';

// Geometry is already expressed in metres. Neither path rescales the games.
export function createAR({renderer, camera, controls, sourceCanvas, getObjects, getEntries, getSignature, getThumbnail, environment, pause, resume}) {
  const $ = id => document.getElementById(id), status=$('ar-status');
  let active=false, currentSession=null, hitSource=null, quickURL=null, busy=false, preparedSignature=null;
  const state={get active(){return active;}};
  const supportedQuickLook=(()=>{const link=document.createElement('a');return !!link.relList?.supports?.('ar');})();
  function buildModel({details=true}={}){
    const entries=getEntries?getEntries($('ar-scope').value):getObjects($('ar-scope').value).map(object=>({object}));
    const objects=entries.map(entry=>entry.object);
    if(!objects.length)throw new Error('Selecciona un juego visible o muestra los componentes de tu montaje.');
    const group=new THREE.Group(), ownedMaterials=[], annotations=[], parts=[];
    // Copy render data only: editor userData contains circular record references.
    function copyObject(object){
      const copy=object.isMesh&&!object.isInstancedMesh?new THREE.Mesh(object.geometry,object.material):new THREE.Group();
      copy.position.copy(object.position);copy.quaternion.copy(object.quaternion);copy.scale.copy(object.scale);copy.visible=object.visible;
      if(object.isInstancedMesh)for(let i=0;i<object.count;i++){
        const mesh=new THREE.Mesh(object.geometry,object.material),matrix=new THREE.Matrix4();object.getMatrixAt(i,matrix);matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);copy.add(mesh);
      }
      for(const child of object.children)if(child.visible)copy.add(copyObject(child));
      return copy;
    }
    for(const entry of entries){
      const wrapper=new THREE.Group(),physical=new THREE.Group();
      physical.add(copyObject(entry.object));
      for(const object of entry.extraObjects||[])physical.add(copyObject(object));
      wrapper.add(physical);group.add(wrapper);parts.push({wrapper,physical,item:entry});
    }
    // USDZ does not export InstancedMesh directly. Expand instance transforms,
    // sharing geometry, to retain all the balls and their real positions.
    const instances=[];group.traverse(object=>{if(object.isInstancedMesh)instances.push(object);});
    for(const object of instances){
      const replacement=new THREE.Group();replacement.position.copy(object.position);replacement.quaternion.copy(object.quaternion);replacement.scale.copy(object.scale);
      for(let i=0;i<object.count;i++){
        const mesh=new THREE.Mesh(object.geometry,object.material),matrix=new THREE.Matrix4();object.getMatrixAt(i,matrix);
        matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);replacement.add(mesh);
      }
      object.parent.add(replacement);object.removeFromParent();
    }
    const converted=new Map();
    group.traverse(object=>{
      if(!object.isMesh)return;
      const convert=material=>{
        if(material.isMeshStandardMaterial)return material;
        if(!converted.has(material)){
          const value=new THREE.MeshStandardMaterial({color:material.color||'#ffffff',map:material.map||null,roughness:.65,opacity:material.opacity,transparent:material.transparent,side:material.side});
          converted.set(material,value);ownedMaterials.push(value);
        }
        return converted.get(material);
      };
      object.material=Array.isArray(object.material)?object.material.map(convert):convert(object.material);
    });
    group.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(group),center=bounds.getCenter(new THREE.Vector3());
    group.position.set(-center.x,-bounds.min.y,-center.z);group.updateMatrixWorld(true);
    // Bounds are computed before adding labels, so labels never alter real scale or floor contact.
    for(const [index,part] of parts.entries())if(details&&part.item.size){
      const annotation=createARDetails(part.item,{names:$('ar-names').checked,dimensions:$('ar-dimensions').checked,index});
      part.wrapper.add(annotation.root);annotations.push(annotation);
    }
    const anchor=new THREE.Group();anchor.add(group);
    return {root:anchor,parts,annotations,dispose(){annotations.forEach(a=>a.dispose());ownedMaterials.forEach(material=>material.dispose());}};
  }
  async function checkSupport(){
    $('ar-ios-note').textContent=supportedQuickLook?'Este navegador puede abrir el modelo en AR de Apple.':'En iPhone o iPad, abre este visor en Safari para usar el modelo AR.';
    let available=false;
    try{available=!!(isSecureContext&&navigator.xr&&await navigator.xr.isSessionSupported('immersive-ar'));}catch{}
    $('ar-start').disabled=!available;
    $('ar-support').textContent=available?'AR con cámara disponible. Apunta al suelo y toca para colocar el juego.':'La colocación con cámara necesita HTTPS y un teléfono Android con navegador WebXR y servicios de AR compatibles. Puedes seguir usando el interior 3D.';
  }
  $('ar-start').addEventListener('click',async()=>{
    if(busy||active)return;busy=true;$('ar-start').disabled=true;
    let model, xrScene, reticle, oldColor, oldAlpha, savedPosition, savedQuaternion, savedTarget, wasEnabled, cleaned=false;
    const cleanup=()=>{
      if(cleaned)return;cleaned=true;
      try{hitSource?.cancel();}catch{}
      hitSource=null;currentSession=null;active=false;
      renderer.setAnimationLoop(null);renderer.xr.enabled=false;
      if(oldColor)renderer.setClearColor(oldColor,oldAlpha);
      if(savedPosition){camera.position.copy(savedPosition);camera.quaternion.copy(savedQuaternion);controls.target.copy(savedTarget);}
      controls.enabled=wasEnabled??true;$('ar-hud').hidden=true;model?.dispose();
      reticle?.geometry.dispose();reticle?.material.dispose();
      busy=false;$('ar-start').disabled=false;resume();status.textContent='Sesión AR finalizada. Tu montaje 3D se conserva.';
    };
    try{
      model=buildModel();
      const session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:$('ar-hud')}});
      currentSession=session;session.addEventListener('end',()=>queueMicrotask(cleanup),{once:true});
      oldColor=renderer.getClearColor(new THREE.Color());oldAlpha=renderer.getClearAlpha();
      savedPosition=camera.position.clone();savedQuaternion=camera.quaternion.clone();savedTarget=controls.target.clone();wasEnabled=controls.enabled;
      controls.enabled=false;active=true;pause();renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.setClearColor('#000000',0);
      await renderer.xr.setSession(session);
      const viewer=await session.requestReferenceSpace('viewer');hitSource=await session.requestHitTestSource({space:viewer});
      xrScene=new THREE.Scene();xrScene.environment=environment;xrScene.add(new THREE.HemisphereLight('#ffffff','#9d948c',2.5));
      const light=new THREE.DirectionalLight('#fff8ee',2);light.position.set(1,4,2);xrScene.add(light);
      reticle=new THREE.Mesh(new THREE.RingGeometry(.12,.15,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#cf568c'}));
      reticle.matrixAutoUpdate=false;reticle.visible=false;xrScene.add(reticle);
      model.root.visible=false;xrScene.add(model.root);
      const place=()=>{if(reticle.visible){model.root.position.setFromMatrixPosition(reticle.matrix);model.root.visible=true;$('ar-hint').textContent='Juego colocado a escala 1:1. Puedes girarlo o volver a colocarlo.';}};
      session.addEventListener('select',place);
      $('ar-place').onclick=place;
      $('ar-rotate').onclick=()=>{model.root.rotation.y+=Math.PI/4;info();};
      $('ar-exit').onclick=()=>session.end();
      $('ar-hud').onbeforexrselect=event=>event.preventDefault();
      const selector=$('ar-item');selector.replaceChildren();
      const addOption=(value,text)=>{const option=document.createElement('option');option.value=value;option.textContent=text;selector.append(option);};
      addOption('all','Montaje completo');model.parts.forEach((part,i)=>addOption(String(i),part.item.name||'Juego'));
      selector.value='all';
      function info(){
        model.root.updateMatrixWorld(true);
        const box=new THREE.Box3();model.parts.forEach(part=>box.union(new THREE.Box3().setFromObject(part.physical)));
        const size=box.getSize(new THREE.Vector3()),format=n=>new Intl.NumberFormat('es-CL',{maximumFractionDigits:2}).format(n);
        const part=model.parts[Number(selector.value)];
        $('ar-selection-info').textContent=selector.value==='all'?`${model.parts.length} elementos · escala 1:1.\nHuella dibujada en los ejes del entorno: ${format(size.x)} × ${format(size.z)} m; alto ${format(size.y)} m.\nNo incluye separaciones de instalación validadas.`:detailRows(part.item).join('\n')+'\nLos movimientos de 20 cm siguen los ejes del montaje.';
      }
      $('ar-live-details').checked=true;$('ar-live-details').onchange=()=>model.annotations.forEach(a=>{a.root.visible=$('ar-live-details').checked;});
      selector.onchange=info;info();
      const move=(x,z)=>{
        if(!model.root.visible){$('ar-hint').textContent='Primero coloca el montaje sobre el círculo rosa.';return;}
        if(selector.value==='all'){const offset=new THREE.Vector3(x,0,z).applyAxisAngle(new THREE.Vector3(0,1,0),model.root.rotation.y);model.root.position.add(offset);}
        else model.parts[Number(selector.value)].wrapper.position.add(new THREE.Vector3(x,0,z));
        info();$('ar-hint').textContent='Simulación ajustada a escala 1:1. Revisa distancias, accesos y separaciones con ALMA Kids.';
      };
      $('ar-left').onclick=()=>move(-.2,0);$('ar-right').onclick=()=>move(.2,0);$('ar-forward').onclick=()=>move(0,-.2);$('ar-back').onclick=()=>move(0,.2);
      $('ar-turn-item').onclick=()=>{
        if(!model.root.visible)return;
        if(selector.value==='all')model.root.rotation.y+=Math.PI/12;
        else{
          const part=model.parts[Number(selector.value)],pivot=new THREE.Vector3(part.item.position[0],0,part.item.position[1]),angle=Math.PI/12;
          // Rotate around this game's own centre, retaining its current translated placement.
          const before=pivot.clone().applyAxisAngle(new THREE.Vector3(0,1,0),part.wrapper.rotation.y);
          part.wrapper.rotation.y+=angle;
          const after=pivot.clone().applyAxisAngle(new THREE.Vector3(0,1,0),part.wrapper.rotation.y);
          part.wrapper.position.add(before.sub(after));
        }
        info();
      };
      $('ar-reset').onclick=()=>{model.parts.forEach(part=>{part.wrapper.position.set(0,0,0);part.wrapper.rotation.set(0,0,0);});model.root.rotation.set(0,0,0);info();$('ar-hint').textContent='Distribución original restaurada. La ubicación sobre el suelo se conserva.';};
      $('ar-hud').hidden=false;$('ar-hint').textContent='Mueve el teléfono lentamente y apunta al suelo hasta ver el círculo rosa.';
      renderer.setAnimationLoop((time,frame)=>{
        reticle.visible=false;
        if(frame&&hitSource){
          const hits=frame.getHitTestResults(hitSource),reference=renderer.xr.getReferenceSpace();
          if(hits.length){
            const pose=hits[0].getPose(reference);
            if(pose){reticle.matrix.fromArray(pose.transform.matrix);const up=new THREE.Vector3(0,1,0).transformDirection(reticle.matrix);reticle.visible=up.y>.85;}
          }
        }
        $('ar-place').disabled=!reticle.visible;
        const eye=renderer.xr.getCamera?.()||camera,orientation=eye.getWorldQuaternion(new THREE.Quaternion());
        model.root.traverse(object=>{if(object.userData.arCard){const parent=object.parent.getWorldQuaternion(new THREE.Quaternion());object.quaternion.copy(parent.invert().multiply(orientation));}});
        renderer.render(xrScene,camera);
      });
    }catch(error){
      if(currentSession){try{await currentSession.end();}catch{cleanup();}}
      else {model?.dispose();busy=false;active=false;$('ar-start').disabled=false;}
      status.textContent=error.name==='NotAllowedError'?'No se autorizó el uso de AR. Puedes continuar en 3D y volver a intentarlo cuando quieras.':'No se pudo iniciar la cámara AR. Revisa la compatibilidad del teléfono y prueba desde HTTPS.';
    }
  });
  $('ar-prepare-ios').addEventListener('click',async()=>{
    if(busy||active)return;busy=true;const button=$('ar-prepare-ios');button.disabled=true;$('ar-quicklook').hidden=true;
    let model;
    try{
      status.textContent='Preparando el modelo a escala para iPhone…';
      const signature=modelSignature();
      model=buildModel({details:false});
      const {USDZExporter}=await import('../beta-20261203-r8/vendor/USDZExporter.js');
      const data=await new USDZExporter().parseAsync(model.root,{maxTextureSize:1024,includeAnchoringProperties:true,quickLookCompatible:true});
      if(quickURL)URL.revokeObjectURL(quickURL);
      quickURL=URL.createObjectURL(new Blob([data],{type:'model/vnd.usdz+zip'}));
      preparedSignature=signature;
      const link=$('ar-quicklook');link.href=quickURL+'#allowsContentScaling=0';
      const thumbnail=link.querySelector('img');thumbnail.src=getThumbnail?getThumbnail():sourceCanvas.toDataURL('image/jpeg',.7);
      link.hidden=false;$('ar-ios-open-label').hidden=false;
      status.textContent=supportedQuickLook?'Modelo limpio listo, sin textos ni cotas. Toca la imagen «Abrir en AR de iPhone» para colocarlo con la cámara.':'Modelo limpio, sin textos ni cotas, preparado. La apertura con cámara se realiza desde Safari en un iPhone o iPad compatible.';
      $('ar-download-ios').href=quickURL;$('ar-download-ios').hidden=false;
    }catch(error){status.textContent='No se pudo preparar este modelo. Prueba con un solo juego o vuelve a intentarlo.';}
    finally{model?.dispose();busy=false;button.disabled=false;}
  });
  function modelSignature(){return JSON.stringify([getSignature(),$('ar-names').checked,$('ar-dimensions').checked]);}
  const invalidate=()=>{$('ar-quicklook').hidden=true;$('ar-ios-open-label').hidden=true;$('ar-download-ios').hidden=true;status.textContent='Prepara de nuevo el modelo si cambias el juego, sus colores o la distribución.';};
  for(const id of ['ar-scope','ar-names','ar-dimensions'])$(id).addEventListener('change',invalidate);
  for(const id of ['ar-quicklook','ar-download-ios'])$(id).addEventListener('click',event=>{
    if(preparedSignature!==modelSignature()){event.preventDefault();status.textContent='El montaje cambió. Pulsa «Preparar modelo para iPhone» para usar la versión actualizada.';}
  });
  window.addEventListener('beforeunload',()=>{if(quickURL)URL.revokeObjectURL(quickURL);currentSession?.end();});
  checkSupport();return state;
}
