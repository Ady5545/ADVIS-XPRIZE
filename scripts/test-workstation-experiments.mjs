import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import * as THREE from 'three';

const dir = await mkdtemp(join(process.cwd(), '.advis-workstation-test-'));
try {
  const require = createRequire(import.meta.url);
  const load = async (name, entry) => {
    const outfile = join(dir, `${name}.cjs`);
    await build({ entryPoints: [resolve(entry)], outfile, bundle: true, platform: 'node', format: 'cjs', packages: 'external', logLevel: 'silent' });
    return require(outfile);
  };
  const { studyGearShape } = await load('gears', 'src/cad/PlanetaryStudyPreview.tsx');
  for (const teeth of [28, 60, 100]) {
    const shape = studyGearShape(teeth, 1.5, 'ring');
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.19, bevelEnabled: false });
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.updateMatrixWorld();
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1));
    assert.equal(ray.intersectObject(mesh).length, 0, 'the ring must leave its central assembly space open');
    ray.ray.origin.x = 1.5 + 4 * 1.5 / teeth + 0.04;
    assert.ok(ray.intersectObject(mesh).length > 0, 'the ring must retain a solid outer rim');
    const positions = geometry.getAttribute('position').array;
    assert.ok(Array.from(positions).every(Number.isFinite), 'ring geometry must be finite throughout supported tooth counts');
    geometry.computeBoundingSphere();
    assert.ok(geometry.boundingSphere.radius < 1.9, 'normalized preview remains bounded for camera framing');
    geometry.dispose();
    material.dispose();
  }

  const { illustrativeCycle } = await load('cycle', 'src/scientific/DemoStrokeSection.tsx');
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
  for (const [angle, travel, phase] of [[0, 0, 0], [180, 1, 1], [360, 0, 2], [540, 1, 3], [720, 0, 3]]) {
    const result = illustrativeCycle(angle);
    close(result.travel, travel);
    assert.equal(result.phase, phase);
  }
  for (let angle = 0; angle <= 720; angle += 5) {
    const result = illustrativeCycle(angle);
    close(Math.hypot(result.crankX, result.crankY - 5), 1);
    close(Math.hypot(result.crankX, result.crankY - result.pistonY), 4);
    assert.ok(result.travel >= 0 && result.travel <= 1);
    assert.ok(!(result.intakeOpen && result.exhaustOpen), 'idealized phase valves must agree with the displayed stroke');
  }
  assert.equal(illustrativeCycle(90).intakeOpen, true);
  assert.equal(illustrativeCycle(630).exhaustOpen, true);
  assert.equal(illustrativeCycle(720).exhaustOpen, false);
  close(illustrativeCycle(-50).angle, 0);
  close(illustrativeCycle(Infinity).angle, 0);
  console.log('Workstation experiments passed: open gear-ring geometry, bounded preview, dimensionless cycle endpoints and linkage consistency.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
