import assert from 'node:assert/strict';
import {spaceIssues} from '../visualizador/beta-20261205-r15/space-review.js';
import {evaluateSpace,airInstallation} from '../visualizador/beta-20261205-r15/geometry.js';
const room={enabled:true,width:4,depth:4,height:2.5};
const item={id:'juego',name:'Juego',size:[2,2,2],position:[0,0],rotation:0,visible:true};
assert.equal(spaceIssues([item],room).length,0);assert.equal(spaceIssues([{...item,position:[4,0]}],{...room,enabled:false}).length,0);
let issues=spaceIssues([{...item,position:[1.5,0]}],room);assert.equal(issues[0].excess.right,.5);assert.ok(issues[0].details[0].includes('0,50 m'));assert.ok(issues[0].hint.includes('mover'));
issues=spaceIssues([{...item,size:[6,6,3]}],room);assert.equal(issues[0].details.length,3);assert.equal(issues[0].excess.height,.5);assert.ok(!issues[0].hint.includes('mover'));
assert.equal(spaceIssues([{...item,size:[2,2,3]}],{...room,height:null}).length,0);
assert.equal(spaceIssues([{...item,visible:false,position:[5,5]}],room).length,0);
assert.equal(spaceIssues([{...item,position:[1.0005,0]}],room).length,0);
const rotated={...item,size:[4,1,2],rotation:Math.PI/2};assert.equal(spaceIssues([rotated],{...room,width:2,depth:5}).length,0);
const castle={...item,id:'castillo',size:[3,3,3]};const air=airInstallation(castle).parts;
for(const issue of spaceIssues(air,{...room,width:1,depth:1}))assert.equal(issue.focusId,'castillo');
// Every highlighted ID must match existing geometry validation, including rotations.
for(const rotation of [0,.25,Math.PI/2])for(const x of [-3,0,3]){const items=[{...item,rotation,position:[x,0]},...air];const result=evaluateSpace(items,room);assert.deepEqual(spaceIssues(items,room).map(i=>i.id).sort(),[...new Set([...result.outside,...result.tooHigh])].sort());}
const before=JSON.stringify(item);spaceIssues([item],room);assert.equal(JSON.stringify(item),before);
console.log('PASS: excesos por eje, altura desconocida, rotación, tolerancia, elementos ocultos, enfoque del sistema de aire y coherencia con la revisión geométrica sin alterar juegos.');
