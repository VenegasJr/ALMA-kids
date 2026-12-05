import * as THREE from 'three';

function flooring(finish, renderer) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  {
    // Staggered laminate boards, with grain rather than tile joints.
    const shades = finish === 'flotante'
      ? ['#b5b2aa', '#c0bdb5', '#bcb8af', '#c9c5bc', '#b7b4ad', '#c4c0b7', '#bfbbb2', '#b9b5ad']
      : ['#b99876', '#c3a382', '#cbb08e', '#c1a17d', '#d0b798', '#bea07e', '#c9ab88', '#c4a680'];
    for (let row = 0; row < 8; row++) {
      ctx.fillStyle = shades[row]; ctx.fillRect(0, row * 64, 512, 64);
      for (let i = 0; i < 46; i++) {
        ctx.strokeStyle = i % 3 ? '#ffffff12' : '#50381d14'; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.moveTo(0, row * 64 + i * 1.4);
        ctx.bezierCurveTo(160, row * 64 + i * 1.4 - 4, 340, row * 64 + i * 1.4 + 4, 512, row * 64 + i * 1.4); ctx.stroke();
      }
      ctx.fillStyle = '#70583d40'; ctx.fillRect(0, row * 64, 512, 1); ctx.fillRect((row * 173) % 512, row * 64, 1, 64);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

export function createHouse(scene, renderer) {
  const root = new THREE.Group(); root.name = 'Interior de casa'; scene.add(root);
  let walls = [];
  function clear() {
    const geometries = new Set(), materials = new Set(), textures = new Set();
    root.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); });
    materials.forEach(m => { if (m.map) textures.add(m.map); m.dispose(); });
    geometries.forEach(g => g.dispose()); textures.forEach(t => t.dispose()); root.clear(); walls = [];
  }
  function configure({enabled, width:w, depth:d, height, finish='madera'}) {
    clear(); root.visible = enabled; if (!enabled) return;
    const h = height ?? 2.6, thick = .12;
    const plaster = new THREE.MeshStandardMaterial({color:'#f3f0e9', roughness:.94});
    const trim = new THREE.MeshStandardMaterial({color:'#fffdf8', roughness:.5});
    const doorMaterial = new THREE.MeshStandardMaterial({color:'#e7ddce', roughness:.72});
    const add = (parent, size, pos, mat) => {
      const object = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); object.position.set(...pos);
      object.castShadow = object.receiveShadow = true; parent.add(object); return object;
    };
    const texture = flooring(finish, renderer); texture.repeat.set(w / 2.4, d / 2.4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w,d), new THREE.MeshStandardMaterial({map:texture, roughness:finish==='madera'?.64:.72}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-.004; floor.receiveShadow=true; root.add(floor);
    add(root,[w,.08,d],[0,-.05,0],new THREE.MeshStandardMaterial({color:'#c1b9ae',roughness:1}));
    for (const side of ['back','front','left','right']) {
      const group = new THREE.Group(); root.add(group);
      const horizontal = side==='back'||side==='front', length=horizontal?w:d;
      group.position.set(horizontal?0:(side==='left'?-w/2-thick/2:w/2+thick/2),0,horizontal?(side==='back'?-d/2-thick/2:d/2+thick/2):0);
      if (!horizontal) group.rotation.y=Math.PI/2;
      if(side==='back' && w>=2 && h>=2) {
        const windowWidth=Math.min(2.4,w*.52), windowHeight=Math.min(1.2,h*.42), sill=h*.32;
        const wing=(length-windowWidth)/2;
        add(group,[wing,h,thick],[-(windowWidth+wing)/2,h/2,0],plaster);
        add(group,[wing,h,thick],[(windowWidth+wing)/2,h/2,0],plaster);
        add(group,[windowWidth,sill,thick],[0,sill/2,0],plaster);
        add(group,[windowWidth,h-sill-windowHeight,thick],[0,(h+sill+windowHeight)/2,0],plaster);
        const center=sill+windowHeight/2;
        for (const x of [-windowWidth/2,0,windowWidth/2]) add(group,[.04,windowHeight+.06,.10],[x,center,.015],trim);
        for (const y of [sill,sill+windowHeight]) add(group,[windowWidth+.08,.045,.12],[0,y,.015],trim);
        add(group,[windowWidth+.16,.045,.24],[0,sill,.035],trim);
        const glass=add(group,[windowWidth-.04,windowHeight-.04,.012],[0,center,-.02],new THREE.MeshPhysicalMaterial({color:'#bcd7df',roughness:.08,transparent:true,opacity:.28,depthWrite:false})); glass.castShadow=false;
      } else add(group,[length,h,thick],[0,h/2,0],plaster);
      add(group,[length,.095,.035],[0,.047,side==='front'?-.075:.075],trim);
      if(side==='left' && d>=2 && h>=2.2) {
        const z=Math.min(d/2-.55,.9);
        add(group,[.82,2.04,.025],[z,1.02,.075],doorMaterial);
        for(const x of [z-.44,z+.44]) add(group,[.055,2.12,.045],[x,1.06,.09],trim);
        add(group,[.93,.055,.045],[z,2.095,.09],trim);
        add(group,[.09,.025,.065],[z-.28,.99,.115],new THREE.MeshStandardMaterial({color:'#9b8562',metalness:.7,roughness:.25}));
      }
      walls.push({group,normal:new THREE.Vector3(side==='left'?-1:side==='right'?1:0,0,side==='back'?-1:side==='front'?1:0)});
    }
  }
  function update(camera) {
    if(!root.visible) return;
    // Cut away camera-facing walls. The inside clear width remains unchanged.
    for(const wall of walls) wall.group.visible=wall.normal.dot(camera.position)<=.1;
  }
  return {configure,update};
}
