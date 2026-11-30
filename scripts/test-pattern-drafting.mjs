import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-pattern-test-'));
const output = join(temporaryDirectory, 'drafting.cjs');

try {
  await build({ entryPoints: [resolve('src/pattern/drafting.ts')], outfile: output, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const p = createRequire(import.meta.url)(output);
  const close = (a, b, tolerance = 0.05) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);
  const body = p.DEFAULT_MEASUREMENTS;
  const piece = (pattern, id) => pattern.pieces.find((item) => item.id === id);
  const widthAt = (item, y) => { const [from, to] = p.spanAt(item.outline, y); return to - from; };

  const checkSeams = (pattern) => {
    const front = piece(pattern, 'front');
    const back = piece(pattern, 'back');
    for (const name of Object.keys(front.seams)) close(p.pathLength(front.seams[name]), p.pathLength(back.seams[name]), 1e-6);
    const sleeve = piece(pattern, 'sleeve');
    if (!sleeve) return;
    close(p.pathLength(sleeve.seams.cap), p.pathLength(front.seams.armhole) + p.pathLength(back.seams.armhole));
    close(p.pathLength(sleeve.seams.underarmFront), p.pathLength(sleeve.seams.underarmBack), 1e-6);
  };

  // Front + back waist widths = waist + ease. Outlines are full-width pieces.
  const skirt = p.draftPattern({ ...p.DEFAULT_STYLE, garment: 'skirt' }, body);
  assert.deepEqual(skirt.pieces.map((item) => item.id), ['front', 'back']);
  close(widthAt(piece(skirt, 'front'), 0) + widthAt(piece(skirt, 'back'), 0), body.waist + skirt.ease.waist);
  close(widthAt(piece(skirt, 'front'), p.HIP_DEPTH) * 2, body.hip + skirt.ease.hip);
  checkSeams(skirt);

  for (const garment of ['dress', 'top']) {
    const pattern = p.draftPattern({ ...p.DEFAULT_STYLE, garment }, body);
    close(widthAt(piece(pattern, 'front'), body.backLength) * 2, body.waist + pattern.ease.waist);
    close(widthAt(piece(pattern, 'front'), pattern.underarmY) * 2, body.bust + pattern.ease.bust, 0.1);
    checkSeams(pattern);
  }

  // Every option combination drafts at both ends of every range, or fails with RangeError.
  const extremes = [
    body,
    { bust: 70, waist: 54, hip: 76, shoulder: 32, backLength: 34, armLength: 48, upperArm: 22 },
    { bust: 150, waist: 135, hip: 160, shoulder: 50, backLength: 48, armLength: 68, upperArm: 45 },
  ];
  for (const measurements of extremes) {
    for (const garment of ['skirt', 'dress', 'top']) for (const neckline of ['round', 'v', 'square']) {
      for (const length of ['short', 'medium', 'long']) for (const flare of ['slim', 'classic', 'wide']) {
        for (const sleeve of ['none', 'short', 'long']) {
          const pattern = p.draftPattern({ garment, neckline, length, flare, sleeve }, measurements);
          checkSeams(pattern);
          assert.equal(Boolean(piece(pattern, 'sleeve')), garment === 'top' && sleeve !== 'none');
          for (const item of pattern.pieces) assert.ok(item.outline.flat().every(Number.isFinite));
        }
      }
    }
  }

  // Style options change the geometry.
  const hemWidth = (flare) => { const item = piece(p.draftPattern({ ...p.DEFAULT_STYLE, flare }, body), 'front'); return Math.max(...item.outline.map(([x]) => x)); };
  assert.ok(hemWidth('wide') > hemWidth('slim'));

  // Invalid input throws.
  for (const bad of [{ waist: 10 }, { bust: NaN }, { hip: 500 }, { armLength: undefined }, { waist: 100, hip: 90 }, { bust: 72, shoulder: 50 }]) {
    assert.throws(() => p.draftPattern(p.DEFAULT_STYLE, { ...body, ...bad }), RangeError, JSON.stringify(bad));
  }
  assert.throws(() => p.draftPattern({ ...p.DEFAULT_STYLE, garment: 'cape' }, body), RangeError);

  // SVG export is true-scale (1 user unit = 1 cm) with a reference square and honest labels.
  const svg = p.patternSvg(p.draftPattern({ ...p.DEFAULT_STYLE, garment: 'top', sleeve: 'long' }, body));
  const [, w, h, vw, vh] = svg.match(/width="([\d.]+)cm" height="([\d.]+)cm" viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  assert.equal(w, vw);
  assert.equal(h, vh);
  assert.match(svg, /id="scale-reference"[^>]*width="10" height="10"/);
  assert.match(svg, /No seam allowance/);
  assert.match(svg, /not a production sewing pattern/);
  assert.match(svg, /Sleeve/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);

  console.log('Pattern drafting tests passed.');
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
