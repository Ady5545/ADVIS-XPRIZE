import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-pattern-print-test-'));
try {
  const outfile = join(dir, 'pattern.cjs');
  await build({
    entryPoints: [resolve('src/pattern/drafting.ts')],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    logLevel: 'silent',
  });
  const drafting = createRequire(import.meta.url)(outfile);
  const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
  const expanded = drafting.offsetPolygon(square, 1);
  assert.ok(Math.abs(Math.min(...expanded.map((point) => point[0])) + 1) < 1e-6);
  assert.ok(Math.abs(Math.max(...expanded.map((point) => point[0])) - 11) < 1e-6);
  assert.ok(Math.abs(Math.min(...expanded.map((point) => point[1])) + 1) < 1e-6);
  assert.ok(Math.abs(Math.max(...expanded.map((point) => point[1])) - 11) < 1e-6);
  assert.deepEqual(drafting.offsetPolygon(square, 0), square);
  assert.deepEqual(drafting.offsetPolygon([...square].reverse(), 0), [...square].reverse());
  assert.throws(() => drafting.offsetPolygon(square, -1), /non-negative/);
  assert.throws(() => drafting.offsetPolygon([[0, 0], [1, 1]], 1), /at least three/);
  assert.throws(() => drafting.offsetPolygon([[0, 0], [1, 1], [2, 2]], 1), /degenerate/);

  const pattern = drafting.draftPattern(drafting.DEFAULT_STYLE, drafting.DEFAULT_MEASUREMENTS);
  const svgWithout = drafting.patternSvg(pattern);
  const svgWith = drafting.patternSvg(pattern, { seamAllowanceCm: 1.5 });
  assert.ok(svgWithout.startsWith('<svg'));
  assert.ok(!svgWithout.includes('stroke-dasharray="0.8 0.45"'));
  assert.ok(svgWith.includes('stroke="#c02654"'));
  assert.ok(svgWith.includes('stroke-dasharray="0.8 0.45"'));
  assert.match(svgWithout, /No seam allowance\./);
  assert.match(svgWith, /Seam allowance: 1.5 cm/);
  assert.ok(!svgWith.includes('No seam allowance'), 'export guidance must agree with its visible cut line');
  const sheet = drafting.layoutPattern(pattern);
  assert.ok(svgWith.includes(`viewBox="0 0 ${sheet.width} ${sheet.height}"`), 'interactive layout uses the exported drawing coordinate system');
  for (const { piece, offset } of sheet.panels) {
    for (const [x, y] of piece.outline) {
      assert.ok(offset + x >= 0 && offset + x <= sheet.width, 'piece selection stays inside the printed sheet');
      assert.ok(sheet.top + y >= 0 && sheet.top + y <= sheet.height, 'piece selection stays inside the printed sheet');
    }
  }
  assert.throws(() => drafting.patternSvg(pattern, { seamAllowanceCm: 8 }), /between 0 and 5/);

  const layout = drafting.calculatePatternPrintLayout(20, 60);
  assert.equal(layout.columns, 2);
  assert.equal(layout.rows, 3);
  assert.equal(layout.tiles.length, 6);
  assert.equal(layout.overlapCm, 1);
  assert.deepEqual(
    layout.tiles.map((tile) => [tile.x, tile.y]),
    [[0, 0], [18, 0], [0, 25.7], [18, 25.7], [0, 51.4], [18, 51.4]],
  );
  assert.equal(drafting.calculatePatternPrintLayout(19, 26.7).tiles.length, 1);
  assert.throws(() => drafting.calculatePatternPrintLayout(1, 1, 10, 10, 6, 1), /dimensions are invalid/);

  const printHtml = drafting.tiledPatternPrintHtml(svgWith);
  const dimensions = /width="([\d.]+)cm"[^>]*height="([\d.]+)cm"/.exec(svgWith);
  assert.ok(dimensions, 'the generated SVG should declare true-scale dimensions');
  const expectedLayout = drafting.calculatePatternPrintLayout(Number(dimensions[1]), Number(dimensions[2]));
  assert.equal((printHtml.match(/class="page"/g) ?? []).length, expectedLayout.tiles.length);
  assert.match(printHtml, /Print \/ Save as PDF/);
  assert.match(printHtml, /1 cm overlap/);
  assert.match(printHtml, /100% scale/);
  assert.match(printHtml, /@page/);
  assert.throws(() => drafting.tiledPatternPrintHtml('<not-svg/>'), /expected format/);

  console.log('Pattern export tests passed: seam offsets, allowance marks, page layout, overlap and tiled print document.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
