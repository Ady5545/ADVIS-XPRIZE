import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: { contents: "export { ModelBuilder } from './src/AutonomousModelEngine/ModelBuilder'; export { ModelRegistry } from './src/AutonomousModelEngine/ModelRegistry';", resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { ModelBuilder, ModelRegistry } = await import(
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
console.log(`THAR ROXX command, geometry, nominal wheelbase and track passed (${parts.size} parts)`);
