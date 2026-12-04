import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: { contents: "export { ModelBuilder } from './src/AutonomousModelEngine/ModelBuilder'; export { ModelRegistry } from './src/AutonomousModelEngine/ModelRegistry'; export { Box3, Vector3, Mesh, MeshBasicMaterial, DoubleSide, Raycaster } from 'three';", resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { ModelBuilder, ModelRegistry, Box3, Vector3, Mesh, MeshBasicMaterial, DoubleSide, Raycaster } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
);
const command = 'SHOW ME THAR ROXX';
assert.equal(ModelBuilder.isAutonomousQuery(command), true);
assert.equal(ModelBuilder.isAutonomousQuery('Mahindra Thar-Roxx'), true);
assert.equal(ModelBuilder.isAutonomousQuery('what is Thar Roxx?'), false);
const built = await ModelBuilder.constructFromQuery(command);
assert.equal(built.spatialObject.name, 'Mahindra Thar ROXX');
assert.equal(built.plan.objectType, 'THAR_ROXX_AUTOMOBILE');
assert.ok(built.plan.missingInformation.includes('Manufacturer CAD and teardown geometry'));
const parts = new Map(built.spatialObject.components.map(part => [part.id, part]));
assert.equal(parts.size, built.spatialObject.components.length);
assert.equal(parts.get('left_front_wheel').position[2] - parts.get('left_rear_wheel').position[2], 2.85);
assert.equal(parts.get('right_front_wheel').position[0] - parts.get('left_front_wheel').position[0], 1.58);
for (const id of ['hood', 'roof', 'left_front_door', 'right_front_door', 'left_rear_door', 'right_rear_door', 'tailgate',
  'left_drl', 'right_drl', 'left_front_tread', 'engine', 'chassis', 'spare_wheel', 'steering_wheel']) {
  const part = parts.get(id);
  assert.ok(part?.explodedOffset.some(value => value !== 0), id);
  assert.ok(ModelRegistry.getGeometry(built.spatialObject.id, id)?.attributes.position.array.every(Number.isFinite), id);
}
assert.equal([...parts.keys()].filter(id => id.startsWith('grille_slot_')).length, 6);
// Validate the physical envelope and actual surfaces, not merely part counts.
assert.notEqual(built.plan.qualityTier, 'VERIFIED');
assert.equal(built.plan.fidelityClassification, 'SIMPLIFIED_ASSEMBLY');
assert.equal(built.fidelityReport.isFidelityApproved, true);
assert.match(built.userExplanation, /Accuracy:/);
const bounds = new Box3();
for (const part of parts.values()) {
  const geom = ModelRegistry.getGeometry(built.spatialObject.id, part.id);
  assert.ok(geom, part.id);
  const position = geom.getAttribute('position');
  const normal = geom.getAttribute('normal');
  assert.ok(position.array.every(Number.isFinite), part.id + ' finite position');
  assert.ok(normal?.array.every(Number.isFinite), part.id + ' finite normals');
  geom.computeBoundingBox();
  bounds.union(geom.boundingBox.clone().translate(new Vector3(...part.position)));
}
const size = bounds.getSize(new Vector3());
assert.ok(Math.abs(size.z - 4.428) < .07, 'length: ' + size.z);
assert.ok(Math.abs(size.x - 1.870) < .06, 'width: ' + size.x);
assert.ok(Math.abs(size.y - 1.923) < .035, 'height: ' + size.y);
const material = new MeshBasicMaterial({ side: DoubleSide });
function intersects(id, from, direction) {
  const component = parts.get(id);
  const mesh = new Mesh(ModelRegistry.getGeometry(built.spatialObject.id, id), material);
  mesh.position.set(...component.position);
  mesh.updateMatrixWorld(true);
  return new Raycaster(new Vector3(...from), new Vector3(...direction)).intersectObject(mesh).length > 0;
}
// Side bodywork above both wheel openings must exist, and the openings must
// remain clear of the tyres. Front grille openings must be real apertures.
for (const id of ['right_front_fender', 'right_rear_fender']) {
  const z = id.includes('_front_') ? 1.425 : -1.425;
  assert.equal(intersects(id, [2, .12, z], [-1,0,0]), true, id + ' upper skin');
  assert.equal(intersects(id, [2, -.37, z], [-1,0,0]), false, id + ' wheel clearance');
}
assert.equal(intersects('grille', [-.355,.055,4], [0,0,-1]), false, 'upper grille opening');
assert.equal(intersects('grille', [-.355,-.160,4], [0,0,-1]), false, 'lower grille opening');
assert.equal(intersects('grille', [-.355,-.05,4], [0,0,-1]), true, 'grille separator');
for (const id of ['left_c_pillar', 'right_c_pillar', 'left_side_step', 'right_side_step',
  'left_headlamp_bezel', 'right_headlamp_bezel', 'left_fog_lamp', 'right_fog_lamp']) assert.ok(parts.has(id), id);
material.dispose();
console.log('THAR ROXX local assembly, envelope, wheel openings, split grille and disclosure passed (' + parts.size + ' parts)');
