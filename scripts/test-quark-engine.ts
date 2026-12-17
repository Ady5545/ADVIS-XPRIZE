import assert from 'node:assert/strict';
import { engineGuide } from '../src/companion/engineGuide';
import { modelAnswer } from '../src/companion/modelAnswers';
import { componentTour, partGuide } from '../src/companion/partGuide';
import { resolveNavigationIntent } from '../src/companion/navigationIntent';
import { SPATIAL_LIBRARY } from '../src/SpatialLibrary';

for (const engine of ['v8', 'v12']) {
  const id = engine + '_engine';
  assert.equal(resolveNavigationIntent('show me the ' + engine + ' engine').kind, 'match');
  assert.equal(resolveNavigationIntent('what can the ' + engine + ' engine do?').kind, 'none');
  assert.match(modelAnswer('What can I do with this model?', id)!, /isolate components/);
  assert.match(modelAnswer('What does 3,000 RPM mean?', id)!, /50 revolutions/);
  assert.match(modelAnswer('Calculate power at 100 Nm and 3000 RPM', id)!, /31.42 kW/);
  assert.equal(engineGuide('What does 3,000 RPM mean?', id, -1), null);
  assert.equal(engineGuide('set rpm to 3,000', id, -1)?.rpm, 3000);
  assert.equal(engineGuide('set rpm to 10000', id, -1)?.rpm, undefined);
  assert.equal(engineGuide('pause', id, -1)?.playing, false);
  assert.equal(engineGuide('resume', id, -1)?.playing, true);
  assert.equal(engineGuide('scrub to 420 degrees', id, -1)?.angle, 420);
  assert.equal(engineGuide('set playback speed to 0.5x', id, -1)?.speed, 0.5);
  for (let i = 0; i < 4; i++) {
    const step = engineGuide(i ? 'next step' : 'walk me through this mechanism', id, i - 1)!;
    assert.equal(step.angle, 90 + i * 180);
    assert.ok(SPATIAL_LIBRARY[id].components.some(p => p.id === step.partId));
  }
  const crank = partGuide('select crankshaft', id, null)!.partId!;
  assert.ok(crank);
  assert.match(partGuide('what does this part do?', id, crank)!.reply, /crankshaft/i);
  for (const action of ['select','highlight','isolate','hide','restore','label','focus on']) {
    assert.equal(partGuide(action + ' crankshaft', id, null)?.partId, crank);
  }
  assert.equal(partGuide('select nonexistent', id, null)?.action, undefined);
}
assert.match(modelAnswer('compare V8 and V12', '')!, /Catalog comparison/);
assert.match(modelAnswer('compare crankshaft and camshaft', 'v8_engine')!, /catalog descriptions/);
assert.equal(engineGuide('pause', '', -1)?.playing, undefined);
for (const [id, length] of [['sg90_servo', 3], ['heliomotion', 5]] as const) {
  for (let i = 0; i < length; i++) {
    assert.ok(componentTour(i ? 'next step' : 'walk me through this mechanism', id, i - 1)?.partId);
  }
}
console.log('Quark model and controller checks passed.');
