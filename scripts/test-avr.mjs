import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-avr-test-'));
const record = (address, words) => {
  const data = words.flatMap((w) => [w & 0xff, w >> 8]);
  const bytes = [data.length, address >> 8, address & 0xff, 0, ...data];
  bytes.push((-bytes.reduce((a, b) => a + b, 0)) & 0xff);
  return `:${bytes.map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};
const hex = (words) => `${record(0, words)}\n:00000001FF\n`;
// 100 ms busy wait at 16 MHz: 320000 passes of a 5-cycle loop (r18:r19:r20 = 0x04E200).
const wait = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];
// DDRB5 output; forever: PB5 (pin 13) high, wait, low, wait.
const BLINK = [0x9a25, 0x9a2d, ...wait, 0x982d, ...wait, 0xcfef];
// UCSR0B = TXEN0; send 'H', '\n'; halt in a self-jump.
const SERIAL = [0xe008, 0x9300, 0x00c1, 0xe408, 0x9300, 0x00c6, ...wait, 0xe00a, 0x9300, 0x00c6, 0xcfff];

try {
  const outfile = join(dir, 'avr.cjs');
  await build({ entryPoints: [resolve('src/electronics/avr.ts')], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { loadHex } = createRequire(import.meta.url)(outfile);

  const blink = loadHex(hex(BLINK));
  assert.equal(blink.error, null, blink.error ?? '');
  // Out-of-order reads must agree with in-order ones.
  assert.deepEqual([150, 50, 250, 350, 50].map((t) => !!blink.pinsAt(t).D13), [false, true, true, false, true]);

  const serial = loadHex(hex(SERIAL));
  assert.deepEqual(serial.serialAt(500), ['H']);

  assert.match(loadHex('hello').error, /Intel HEX/);
  assert.match(loadHex(':020000000000FF\n:00000001FF').error, /checksum/i);
  assert.match(loadHex(':00000001FF').error, /no program/i);
  assert.match(loadHex(':02800000000A74\n:00000001FF').error, /32 KB/);
  assert.match(loadHex('x'.repeat(200_001)).error, /too large/);
  console.log('AVR emulation tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
