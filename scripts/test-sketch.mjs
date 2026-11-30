import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-sketch-test-'));
try {
  const outfile = join(dir, 'sketch.cjs');
  await build({ entryPoints: [resolve('src/electronics/sketch.ts')], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { compileProgram } = createRequire(import.meta.url)(outfile);
  const ok = (code) => { const p = compileProgram(code); assert.equal(p.error, null, p.error ?? ''); return p; };

  const blink = ok(`
    // blink
    #define LED 13
    void setup() { pinMode(LED, OUTPUT); Serial.begin(9600); }
    void loop() {
      digitalWrite(LED, HIGH);
      delay(500);
      digitalWrite(LED, LOW);
      delay(500);
    }`);
  assert.equal(blink.pinsAt(0).D13, true);
  assert.equal(blink.pinsAt(499).D13, true);
  assert.equal(blink.pinsAt(500).D13, false);
  assert.equal(blink.pinsAt(1000).D13, true);

  // State carried across loop() calls, functions, for, if/else, arithmetic, Serial.
  const counter = ok(`
    int count = 0;
    const int pins[3] = {2, 3, 4};
    int next(int v) { return (v + 1) % 3; }
    int at = 0;
    void setup() { for (int i = 0; i < 3; i++) pinMode(pins[i], OUTPUT); }
    void loop() {
      for (int i = 0; i < 3; i++) { if (i == at) digitalWrite(pins[i], HIGH); else digitalWrite(pins[i], LOW); }
      count += 1;
      Serial.print("count="); Serial.println(count);
      at = next(at);
      delay(100);
    }`);
  assert.deepEqual([counter.pinsAt(0).D2, counter.pinsAt(100).D3, counter.pinsAt(200).D4, counter.pinsAt(300).D2], [true, true, true, true]);
  assert.equal(counter.pinsAt(100).D2, false);
  assert.deepEqual(counter.serialAt(150), ['count=1', 'count=2']);

  // millis, digitalRead, while, ternary-free logic, integer division.
  const timed = ok(`void setup() {} void loop() { while (millis() < 300) { delay(100); }
    digitalWrite(7, !digitalRead(7)); delay(7 / 2 * 100); }`);
  assert.equal(timed.pinsAt(299).D7 ?? false, false);
  assert.equal(timed.pinsAt(300).D7, true);
  assert.equal(timed.pinsAt(600).D7, false);

  // The step language still works through the same entry point.
  assert.equal(ok('LOOP FOREVER\nHIGH D13\nWAIT 100\nLOW D13\nWAIT 100').pinsAt(150).D13, false);

  const fails = (code, pattern) => assert.match(compileProgram(code).error ?? '(no error)', pattern, code);
  fails('void setup() {}', /loop/);
  fails('void setup() {} void loop() { analogRead(0); }', /Line 1: .*analogRead/);
  fails('void setup() {}\nvoid loop() {\n digitalWrite(99, HIGH); delay(1); }', /Line 3: .*pin/i);
  fails('void setup() { while (true) {} } void loop() {}', /too long/i);
  fails('int f() { return f(); } void setup() { f(); } void loop() {}', /deep/i);
  fails('void setup() { x = 1; } void loop() {}', /x/);
  fails('void setup() { int a[2] = {1,2}; a[5] = 1; } void loop() {}', /index/i);
  fails('void setup() { constructor(); } void loop() {}', /constructor/);
  fails('void setup() { int y = __proto__; } void loop() {}', /__proto__/);
  fails('x'.repeat(9000), /8192|characters/);
  // loop() with no delay settles instead of hanging.
  assert.equal(ok('void setup() {} void loop() { digitalWrite(5, HIGH); }').pinsAt(1000).D5, true);
  console.log('Sketch interpreter tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
