import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    contents: "export { ModelBuilder } from './src/AutonomousModelEngine/ModelBuilder'; export { ModelRegistry } from './src/AutonomousModelEngine/ModelRegistry'; export { inspectTriangleMesh } from './src/AutonomousModelEngine/MeshQuality'; export { RenderIntegrityGuard } from './src/AutonomousModelEngine/RenderIntegrityGuard'; export { generateLocalAssembly, parseLocalAssemblySpec } from './src/AutonomousModelEngine/LocalAssemblySpec'; export { describeEditableModel, initialModelEditHistory, applyModelEdit, modelDimensions, parseModelEditCommand } from './src/AutonomousModelEngine/GeneratedModelEdits'; export { Mesh, MeshBasicMaterial, DoubleSide, Vector3, Raycaster } from 'three';",
    resolveDir: process.cwd(),
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { ModelBuilder, ModelRegistry, inspectTriangleMesh, RenderIntegrityGuard, generateLocalAssembly, parseLocalAssemblySpec, describeEditableModel, initialModelEditHistory, applyModelEdit, modelDimensions, parseModelEditCommand, Mesh, MeshBasicMaterial, DoubleSide, Vector3, Raycaster } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
);
const spec = { name: 'Inspection fixture', parts: [
  { id: 'base', name: 'Base plate', shape: 'rounded-box', size: [3, 0.2, 2] },
  { id: 'pin', name: 'Locating pin', shape: 'cylinder', size: [0.25, 1, 0.25], position: [0, 0.6, 0], rotation: [90, 0, 0], explode: [0, 1, 0] },
] };
const command = 'build assembly ' + JSON.stringify(spec);
const calls = [];
globalThis.fetch = (...args) => {
  calls.push(args);
  throw new Error('Unexpected network call');
};
assert.equal(ModelBuilder.isAutonomousQuery(command), true);
const built = await ModelBuilder.constructFromQuery(command);
assert.equal(built.spatialObject.name, spec.name);
assert.equal(built.spatialObject.components.length, 2);
const pin = built.spatialObject.components.find(part => part.id === 'spec_pin');
assert.deepEqual(pin.position, [0, 0.6, 0]);
assert.deepEqual(pin.explodedOffset, [0, 1, 0]);
assert.equal(pin.rotation[0], Math.PI / 2);
assert.ok(ModelRegistry.getGeometry(built.spatialObject.id, pin.id));
assert.equal((await ModelBuilder.constructFromQuery('show me a 3D model of Arduino Uno')).spatialObject.id, 'arduino_uno');
assert.equal((await ModelBuilder.constructFromQuery('show me a 3D model of over-ear headphones')).plan.objectType, 'HEADPHONES');
await assert.rejects(ModelBuilder.constructFromQuery('show me the Zytheron Pro Mk 7'), /No local model or category template/);
await assert.rejects(ModelBuilder.constructFromQuery('build assembly ' + JSON.stringify({ ...spec, parts: [spec.parts[0], spec.parts[0]] })), /unique ID/);
await assert.rejects(ModelBuilder.constructFromQuery('build assembly {"name":"Bad","parts":[{"id":"x","name":"x","shape":"box","size":[-1,1,1]}]}'), /three finite numbers/);
const single = await ModelBuilder.constructFromQuery('build assembly {"name":"Single plate","parts":[{"id":"plate","name":"Plate","shape":"box","size":[1,0.2,1]}]}');
assert.equal(single.plan.qualityTier, 'ILLUSTRATIVE');
assert.equal(single.fidelityReport.isFidelityApproved, true);
assert.notEqual(built.plan.qualityTier, 'VERIFIED');
const advanced = {name:'Perforated fixture',parts:[
  {id:'panel',name:'Perforated plate',shape:'extrude',size:[2,2,.15],outline:[[-1,-1],[1,-1],[1,1],[-1,1]],holes:[[[-.3,-.3],[.3,-.3],[.3,.3],[-.3,.3]]]},
  {id:'tube',name:'Bent tube',shape:'sweep',size:[1,1,.2],path:[[0,0,0],[.8,.2,0],[1,1,0]],radius:.08,position:[2,0,0]},
  {id:'housing',name:'Shaped housing',shape:'loft',size:[1,1.5,.8],sections:[{y:0,rx:.3,rz:.3},{y:.7,rx:.5,rz:.4},{y:1.5,rx:.2,rz:.2}]},
]};
const builtAdvanced=await ModelBuilder.constructFromQuery('build assembly '+JSON.stringify(advanced));
assert.equal(builtAdvanced.spatialObject.components.length,3);
assert.equal(builtAdvanced.twin.connections.length,0);
for(const part of builtAdvanced.spatialObject.components) {
  const g=ModelRegistry.getGeometry(builtAdvanced.spatialObject.id,part.id);
  assert.ok(g.getAttribute('position').array.every(Number.isFinite),part.id);
  assert.ok(g.getAttribute('normal').array.every(Number.isFinite),part.id);
  const size=g.boundingBox.getSize(new Vector3()).toArray();
  size.forEach((value,i)=>assert.ok(Math.abs(value-part.size[i])<.0001,part.id));
}
const material=new MeshBasicMaterial({side:DoubleSide});
const plate=new Mesh(ModelRegistry.getGeometry(builtAdvanced.spatialObject.id,'spec_panel'),material);
plate.updateMatrixWorld(true);
const hit=(x,y)=>new Raycaster(new Vector3(x,y,2),new Vector3(0,0,-1)).intersectObject(plate).length;
assert.equal(hit(0,0),0,'Real through-hole');
assert.ok(hit(.7,.7)>0,'Solid plate around the hole');
for(const [command,name] of [
 ['build a blue ceramic mug','Ceramic Mug'],
 ['show me a flower vase','Sculpted Ceramic Vase'],
 ['generate a table lamp','Table Lamp'],
 ['create a wooden stool','Wooden Round Stool'],
 ['make a bookcase','Wooden Bookcase'],
]) {
  assert.equal(ModelBuilder.isAutonomousQuery(command),true);
  const result=await ModelBuilder.constructFromQuery(command);
  assert.equal(result.spatialObject.name,name);
  assert.equal(result.plan.qualityTier,'ILLUSTRATIVE');
  assert.equal(result.fidelityReport.isFidelityApproved,true);
  assert.equal(result.twin.connections.length,0);
}
const mug=await ModelBuilder.constructFromQuery('build a blue ceramic mug');
const shell=new Mesh(ModelRegistry.getGeometry(mug.spatialObject.id,'spec_cup_body'),material);
shell.updateMatrixWorld(true);
const opening=new Raycaster(new Vector3(0,1,0),new Vector3(0,-1,0)).intersectObject(shell);
assert.ok(opening.length>0&&opening[0].point.y<-.4,'Mug has an actual hollow cavity with a closed bottom');
material.dispose();
const broken={...advanced,parts:[{...advanced.parts[0],holes:[[[2,2],[3,2],[3,3],[2,3]]]}]};
await assert.rejects(ModelBuilder.constructFromQuery('build assembly '+JSON.stringify(broken)),/inside its outline/);
await assert.rejects(ModelBuilder.constructFromQuery('build assembly '+JSON.stringify({...advanced,parts:[{...advanced.parts[2],sections:[{y:1,rx:1,rz:1},{y:0,rx:1,rz:1}]}]})),/strictly increasing/);
// Model editing operates on a reversible overlay and never rewrites source meshes.
const source=describeEditableModel(mug.spatialObject.id);
assert.ok(source);
const pristine=initialModelEditHistory(), originalSize=modelDimensions(source,pristine.present,null);
const originalColor=source.parts[0].geometry.getAttribute('color').array.slice();
let history=applyModelEdit(source,pristine,{type:'dimensions',partId:null,values:originalSize.map((v,i)=>v*(i===0?1.5:1.2))});
const actual=modelDimensions(source,history.present,null);
actual.forEach((value,i)=>assert.ok(Math.abs(value-originalSize[i]*(i===0?1.5:1.2))<1e-6));
const target=source.parts[0].id;
const partSize=modelDimensions(source,history.present,target);
history=applyModelEdit(source,history,{type:'dimensions',partId:target,values:partSize.map(v=>v*1.3)});
modelDimensions(source,history.present,target).forEach((v,i)=>assert.ok(Math.abs(v-partSize[i]*1.3)<1e-6));
history=applyModelEdit(source,history,{type:'color',partId:target,color:'#ff4400'});
assert.equal(history.present.parts[target].color,'#ff4400');
assert.deepEqual(source.parts[0].geometry.getAttribute('color').array,originalColor);
assert.equal(history.present.parts[source.parts[1].id],undefined);
const edited=history;
history=applyModelEdit(source,history,{type:'undo'});
assert.equal(history.present.parts[target].color,undefined);
history=applyModelEdit(source,history,{type:'redo'});
assert.deepEqual(history.present,edited.present);
history=applyModelEdit(source,history,{type:'finish',partId:null,finish:{roughness:.2,metalness:.8,clearcoat:.6}});
assert.equal(Object.keys(history.present.parts).length,source.parts.length);
assert.throws(()=>applyModelEdit(source,history,{type:'dimensions',partId:target,values:[-1,2,3]}),/Dimensions/);
assert.throws(()=>applyModelEdit(source,history,{type:'color',partId:'not-a-part',color:'#112233'}),/Select a part/);
const commandEdit=parseModelEditCommand('set selected part height to 2',source,history.present,target);
assert.equal(commandEdit.type,'dimensions');
assert.equal(commandEdit.values[1],2);
assert.deepEqual(parseModelEditCommand('paint model red',source,history.present,null),{type:'color',partId:null,color:'#c8333b'});
history=applyModelEdit(source,history,{type:'reset',partId:null});
assert.deepEqual(history.present,pristine.present);
const second=await ModelBuilder.constructFromQuery('build a red ceramic mug');
const secondSource=describeEditableModel(second.spatialObject.id);
assert.ok(secondSource);
assert.equal(secondSource.parts[0].color,'#ab4947');
assert.notEqual(secondSource.parts[0].geometry,source.parts[0].geometry);
// Exact physical size uses the assembled mesh, including rotated handles.
const metricMug=await ModelBuilder.constructFromQuery('build a blue ceramic mug 12 cm tall');
const metric=describeEditableModel(metricMug.spatialObject.id);
assert.equal(metric.units,'m');
assert.ok(Math.abs(modelDimensions(metric,initialModelEditHistory().present,null)[1]-.12)<1e-6);
const originalRatio=originalSize[0]/originalSize[1], metricSize=modelDimensions(metric,initialModelEditHistory().present,null);
assert.ok(Math.abs(metricSize[0]/metricSize[1]-originalRatio)<1e-5);
const travel=await ModelBuilder.constructFromQuery('generate a red rolling suitcase 55 cm tall');
const travelModel=describeEditableModel(travel.spatialObject.id);
assert.equal(travelModel.units,'m');
assert.ok(Math.abs(modelDimensions(travelModel,initialModelEditHistory().present,null)[1]-.55)<1e-6);
assert.ok(travelModel.parts.length>=15);
for(const [query,name] of [['create a black ergonomic mouse','Ergonomic Computer Mouse'],['build a green water bottle','Reusable Water Bottle']]) {
  const r=await ModelBuilder.constructFromQuery(query);
  assert.equal(r.spatialObject.name,name);
  assert.equal(r.plan.qualityTier,'ILLUSTRATIVE');
  assert.ok(describeEditableModel(r.spatialObject.id));
}
await assert.rejects(ModelBuilder.constructFromQuery('build a ceramic mug 0 cm tall'),/physical size/);
const contoured={name:'Offset rounded housing',parts:[{id:'body',name:'Curved housing',shape:'loft',size:[2,3,1.5],smooth:true,sections:[
  {y:0,rx:.45,rz:.25,exponent:4},{y:.5,rx:.75,rz:.5,exponent:5,cx:.12,twist:10},{y:2,rx:1,rz:.75,exponent:5,cx:.2,twist:20},{y:3,rx:.5,rz:.35,exponent:3,twist:30}
]}]};
const smooth=await ModelBuilder.constructFromQuery('build assembly '+JSON.stringify(contoured));
const g=ModelRegistry.getOwnGeometry(smooth.spatialObject.id,'spec_body');
assert.ok(g.getAttribute('position').count>2000);
assert.ok(g.getAttribute('normal').array.every(Number.isFinite));
const p=g.getAttribute('position'), index=g.getIndex();
let signedVolume=0;
const a=new Vector3(),b=new Vector3(),c=new Vector3(),cross=new Vector3();
for(let i=0;i<index.count;i+=3) {
  a.fromBufferAttribute(p,index.getX(i));b.fromBufferAttribute(p,index.getX(i+1));c.fromBufferAttribute(p,index.getX(i+2));
  signedVolume+=a.dot(cross.crossVectors(b,c))/6;
}
assert.ok(signedVolume>0,'Closed outward-wound loft has positive signed volume');
const volumeBounds=g.boundingBox.getSize(new Vector3());
assert.ok(signedVolume<volumeBounds.x*volumeBounds.y*volumeBounds.z);
await assert.rejects(ModelBuilder.constructFromQuery('build assembly '+JSON.stringify({...contoured,parts:[{...contoured.parts[0],sections:[{y:0,rx:1,rz:1,exponent:20},{y:1,rx:1,rz:1}]}]})),/exponent/);
// Both tube types share exact end-ring coordinates, including oblique curved paths.
const tubeSpec={name:'Sweep integrity fixture',parts:[
  {id:'solid',name:'Curved solid',shape:'sweep',size:[1,1.3,1],path:[[0,0,0],[.6,.3,.15],[.9,.8,.4]],radius:.08},
  {id:'hollow',name:'Hollow pipe',shape:'sweep',size:[.4,2,.4],position:[2,0,0],path:[[0,-1,0],[0,1,0]],radius:.2,innerRadius:.15}
]};
const tubes=await ModelBuilder.constructFromQuery('build assembly '+JSON.stringify(tubeSpec));
for(const part of tubes.spatialObject.components) {
  const geometry=ModelRegistry.getOwnGeometry(tubes.spatialObject.id,part.id);
  const q=inspectTriangleMesh(geometry,true);
  assert.deepEqual(q.issues,[],part.name);
  assert.equal(q.boundaryEdges,0,part.name+' watertight edges');
  assert.equal(q.nonManifoldEdges,0);
  assert.equal(q.inconsistentEdges,0);
  assert.equal(q.degenerateTriangles,0);
  assert.ok(q.signedVolume>0);
}
const pipeGeometry=ModelRegistry.getOwnGeometry(tubes.spatialObject.id,'spec_hollow');
const pipeMaterial=new MeshBasicMaterial({side:DoubleSide});
const pipeMesh=new Mesh(pipeGeometry,pipeMaterial);pipeMesh.updateMatrixWorld(true);
const boreRay=x=>new Raycaster(new Vector3(x,3,0),new Vector3(0,-1,0)).intersectObject(pipeMesh).length;
assert.equal(boreRay(0),0,'Bore stays open through the entire pipe');
assert.ok(boreRay(.175)>0,'Annular end contains wall material');
pipeMaterial.dispose();
const corrupt=pipeGeometry.clone();corrupt.getIndex().setX(0,corrupt.getAttribute('position').count);
assert.match(inspectTriangleMesh(corrupt).issues.join(' '),/outside the vertex array/);corrupt.dispose();
const reversed=pipeGeometry.clone(),reversedIndex=reversed.getIndex();
for(let i=0;i<reversedIndex.count;i+=3){const second=reversedIndex.getX(i+1);reversedIndex.setX(i+1,reversedIndex.getX(i+2));reversedIndex.setX(i+2,second);}
assert.ok(inspectTriangleMesh(reversed,true).signedVolume<0);reversed.dispose();
await assert.rejects(ModelBuilder.constructFromQuery('build assembly '+JSON.stringify({...tubeSpec,parts:[{...tubeSpec.parts[1],innerRadius:.2}]})),/inner radius/);
await assert.rejects(ModelBuilder.constructFromQuery('build assembly '+JSON.stringify({...tubeSpec,parts:[{...tubeSpec.parts[0],path:[[0,0,0],[1,0,0],[0,0,0]]}]})),/distinct open endpoints/);
const curvedPipe=await ModelBuilder.constructFromQuery('generate a silver elbow pipe 30 cm tall');
const curvedDescription=describeEditableModel(curvedPipe.spatialObject.id);
assert.equal(curvedDescription.units,'m');
assert.ok(Math.abs(modelDimensions(curvedDescription,initialModelEditHistory().present,null)[1]-.3)<1e-6);
// The guard must not substitute an identically named part from a prior model.
const fixture=generateLocalAssembly(parseLocalAssemblySpec(command));
const fixtureReport=RenderIntegrityGuard.validateAssembly(fixture,built.plan);
assert.ok(fixtureReport.boundingBox.dimensions[2]>=2);
const missing={...fixture,geometries:{...fixture.geometries}};delete missing.geometries.spec_pin;
assert.throws(()=>RenderIntegrityGuard.validateAssembly(missing,built.plan),/Missing model-owned mesh/);
for(const geometry of Object.values(fixture.geometries))geometry.dispose();
// Explicit multi-parameter pipe constraints must change the actual geometry,
 // not merely rescale a stock model or alter its metadata.
const pipeCommand='build a copper pipe with outer diameter 40 mm, length 200 mm, wall thickness 3 mm';
assert.equal(ModelBuilder.isAutonomousQuery(pipeCommand),true);
const metricPipe=await ModelBuilder.constructFromQuery(pipeCommand);
const pipeModel=describeEditableModel(metricPipe.spatialObject.id);
const pipeHistory=initialModelEditHistory();
assert.equal(pipeModel.units,'m');
assert.equal(pipeModel.parts.length,1);
modelDimensions(pipeModel,pipeHistory.present,null).forEach((v,i)=>assert.ok(Math.abs(v-[.04,.2,.04][i])<1e-6,'Exact pipe envelope'));
assert.equal(pipeModel.parts[0].color,'#b77b57');
assert.equal(pipeModel.parts[0].finish.metalness,.87);
const metricGeometry=pipeModel.parts[0].geometry;
const metricMaterial=new MeshBasicMaterial({side:DoubleSide});
const metricMesh=new Mesh(metricGeometry,metricMaterial);metricMesh.updateMatrixWorld(true);
const metricRay=x=>new Raycaster(new Vector3(x,.5,0),new Vector3(0,-1,0)).intersectObject(metricMesh).length;
assert.equal(metricRay(.0165),0,'Specified inner radius remains open');
assert.ok(metricRay(.0175)>0,'Specified wall thickness is present');
assert.equal(metricRay(.0205),0,'Outside specified diameter');
metricMaterial.dispose();
const wider=await ModelBuilder.constructFromQuery('create a #0088cc plastic pipe with wall thickness 4 mm and length 20 cm and outer diameter 6 cm');
const widerModel=describeEditableModel(wider.spatialObject.id);
assert.equal(widerModel.parts[0].color,'#0088cc');
assert.equal(widerModel.parts[0].finish.metalness,0);
assert.ok(Math.abs(modelDimensions(widerModel,initialModelEditHistory().present,null)[0]-.06)<1e-6);
for(const query of [
  'build a steel pipe with outer diameter 40 mm, length 200 mm',
  'build a steel pipe with outer diameter 40 mm, length 200 mm, wall thickness 20 mm',
  'build a steel pipe with outer diameter 40 mm, outer diameter 45 mm, length 200 mm, wall thickness 3 mm',
  'build a steel pipe with outer diameter 40 mm, length 200 mm, wall thickness 3',
  'build a curved pipe with outer diameter 40 mm, length 200 mm, wall thickness 3 mm',
]) {
  assert.equal(ModelBuilder.isAutonomousQuery(query),true,'Recognize invalid request for local rejection');
  await assert.rejects(ModelBuilder.constructFromQuery(query),/pipe dimension|pipe measurement|outer diameter|wall thickness|bore|straight pipe/i);
}
const physicalEdit=parseModelEditCommand('set model height to 25 cm',pipeModel,pipeHistory.present,null);
assert.equal(physicalEdit.type,'dimensions');assert.equal(physicalEdit.values[1],.25);
const resized=applyModelEdit(pipeModel,pipeHistory,physicalEdit);
assert.ok(Math.abs(modelDimensions(pipeModel,resized.present,null)[1]-.25)<1e-6);
assert.throws(()=>parseModelEditCommand('set model height to 25 cm',source,pristine.present,null),/abstract units/);
const presetAction=parseModelEditCommand('set part Continuous hollow pipe wall material to aluminium',pipeModel,pipeHistory.present,null);
assert.equal(presetAction.partId,'spec_pipe');assert.equal(presetAction.finish.metalness,.9);
const changed=applyModelEdit(pipeModel,pipeHistory,presetAction);
assert.equal(changed.present.parts.spec_pipe.finish.metalness,.9);
assert.deepEqual(applyModelEdit(pipeModel,changed,{type:'undo'}).present,pipeHistory.present);
assert.deepEqual(parseModelEditCommand('paint part spec_pipe blue',pipeModel,pipeHistory.present,null),{type:'color',partId:'spec_pipe',color:'#2867ad'});
assert.throws(()=>parseModelEditCommand('paint part missing blue',pipeModel,pipeHistory.present,null),/No part/);
assert.throws(()=>parseModelEditCommand('paint model constructor',pipeModel,pipeHistory.present,null),/supported color/);
assert.deepEqual(calls, []);
console.log('Catalog lookup, category generation, user-supplied assembly, and unsupported request all passed offline');
