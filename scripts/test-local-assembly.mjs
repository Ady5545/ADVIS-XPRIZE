import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    contents: "export { ModelBuilder } from './src/AutonomousModelEngine/ModelBuilder'; export { ModelRegistry } from './src/AutonomousModelEngine/ModelRegistry';",
    resolveDir: process.cwd(),
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { ModelBuilder, ModelRegistry } = await import(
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
assert.deepEqual(calls, []);
console.log('Catalog lookup, category generation, user-supplied assembly, and unsupported request all passed offline');
