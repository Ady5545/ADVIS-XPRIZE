import assert from 'node:assert/strict';
import { build } from 'esbuild';

const result = await build({
  stdin: {
    contents: `
      export { ManufacturedObjectGenerators } from './src/AutonomousModelEngine/ManufacturedObjectGenerators';
      export { ModelPlanner } from './src/AutonomousModelEngine/ModelPlanner';
      export { ModelBuilder } from './src/AutonomousModelEngine/ModelBuilder';
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { ManufacturedObjectGenerators, ModelPlanner, ModelBuilder } = await import(
  'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64')
);

const plan = ModelPlanner.createPlan('show me JBL 500 Pro headphones');
assert.equal(plan.objectType, 'HEADPHONES');
assert.equal(plan.fidelityClassification, 'SIMPLIFIED_ASSEMBLY');
assert.ok(plan.missingInformation.includes('Product-specific dimensions and internal layout'));

const command = 'show me JBL 500 Pro headphones';
assert.equal(ModelBuilder.isAutonomousQuery(command), true);
const built = await ModelBuilder.constructFromQuery(command);
assert.match(built.spatialObject.id, /^model_headphones_/);
assert.equal(built.spatialObject.components.length, 22);

const normal = ManufacturedObjectGenerators.generateHeadphones({});
const scaled = ManufacturedObjectGenerators.generateHeadphones({ scale: 2 });
assert.equal(normal.components.length, 22);
assert.equal(new Set(normal.components.map(({ id }) => id)).size, normal.components.length);
assert.equal(Object.keys(normal.geometries).length, normal.components.length);
assert.equal(Object.keys(normal.meshSpecs).length, normal.components.length);
for (const part of normal.components) {
  const geometry = normal.geometries[part.id];
  const vertices = geometry.getAttribute('position');
  assert.ok(vertices.count > 0 && vertices.array.every(Number.isFinite), part.id);
  assert.ok(normal.meshSpecs[part.id], part.id);
  assert.ok(part.size.every(size => size > 0), part.id);
  const larger = scaled.components.find(({ id }) => id === part.id);
  assert.deepEqual(larger.position, part.position.map(value => 2 * value), part.id);
  assert.deepEqual(larger.explodedOffset, part.explodedOffset.map(value => 2 * value), part.id);
}

const byId = new Map(normal.components.map(part => [part.id, part]));
assert.ok(byId.has('headphones_earcup_left') && byId.has('headphones_earcup_right'));
for (const side of ['left', 'right']) {
  for (const part of ['electronics', 'module', 'magnet', 'coil', 'driver', 'baffle', 'screen', 'pad']) {
    assert.ok(byId.has(`headphones_${side}_${part}`));
  }
  const direction = side === 'left' ? -1 : 1;
  const ordered = ['pad', 'screen', 'baffle', 'driver', 'coil', 'magnet', 'module', 'electronics']
    .map(id => byId.get(`headphones_${side}_${id}`))
    .concat(byId.get(`headphones_earcup_${side}`));
  const explodedX = ordered.map(part => direction * (part.position[0] + part.explodedOffset[0]));
  assert.ok(explodedX.every((x, i) => i === 0 || x > explodedX[i - 1]), side);
}
console.log('Headphone assembly geometry, exploded stack and provenance checks passed');
