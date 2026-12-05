import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-pattern-test-'));
const output = join(temporaryDirectory, 'drafting.cjs');

try {
  await build({ stdin:{contents:"export * from './drafting'; export * from './FabricMarker'; export * from './PatternDesignProject'; export * from './FabricSwatches';",resolveDir:resolve('src/pattern'),loader:'ts'}, outfile: output, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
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
    for (const garment of ['skirt', 'dress', 'top']) for (const neckline of Object.keys(p.STYLE_OPTIONS.neckline)) {
      for (const length of ['short', 'medium', 'long']) for (const flare of ['slim', 'classic', 'wide']) {
        for (const sleeve of Object.keys(p.STYLE_OPTIONS.sleeve)) {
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

  const sleeveEnds = ['short', 'elbow', 'threeQuarter', 'long'].map((sleeve) =>
    piece(p.draftPattern({ ...p.DEFAULT_STYLE, garment: 'top', sleeve }, body), 'sleeve').widths[1].y);
  assert.ok(sleeveEnds.every((length, index) => index === 0 || length > sleeveEnds[index - 1]));
  const necklineDepths = ['jewel', 'round', 'scoop'].map((neckline) =>
    piece(p.draftPattern({ ...p.DEFAULT_STYLE, neckline }, body), 'front').half[0][1]);
  assert.ok(necklineDepths[0] < necklineDepths[1] && necklineDepths[1] < necklineDepths[2]);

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
  // Fabric layout uses the actual offset cut outlines, with all copies present.
  const custom=p.draftPattern({...p.DEFAULT_STYLE,garment:'top',sleeve:'long'},body,{easeScale:1.5});
  close(custom.ease.bust,9);close(custom.ease.upperArm,7.5);
  const marker=p.buildFabricMarker(custom,150,1.5);
  assert.equal(marker.pieces.length,4);
  assert.equal(marker.pieces.filter(x=>x.pieceId==='sleeve').length,2);
  assert.ok(marker.utilization>0&&marker.utilization<1);
  marker.pieces.forEach((piece,i)=>{
    assert.ok(piece.x>=1&&piece.x+piece.width<=marker.widthCm-1+1e-8);
    assert.ok(piece.y>=1&&piece.y+piece.height<=marker.lengthCm-1+1e-8);
    for(const other of marker.pieces.slice(i+1)){
      assert.ok(piece.x+piece.width<=other.x||other.x+other.width<=piece.x||piece.y+piece.height<=other.y||other.y+other.height<=piece.y,'cut bounds overlap');
    }
  });
  assert.match(p.fabricMarkerSvg(marker),/width="150cm"/);
  assert.throws(()=>p.buildFabricMarker(p.draftPattern({...p.DEFAULT_STYLE,flare:'wide'},body),60,2.5),/too wide/);
  assert.throws(()=>p.draftPattern(p.DEFAULT_STYLE,body,{easeScale:3}),/Ease multiplier/);
  const design={schemaVersion:1,name:'Custom top',style:custom.style,measurements:body,fabric:'#123456',swatch:'gingham',seamAllowanceCm:1.5,easeScale:1.5,fabricWidthCm:150};
  assert.deepEqual(p.parsePatternDesign(p.serializePatternDesign(design)),design);
  assert.throws(()=>p.parsePatternDesign(JSON.stringify({...design,measurements:{...body,bust:'90'}})),/Bust/);
  assert.throws(()=>p.parsePatternDesign(JSON.stringify({...design,style:{...custom.style,garment:'unknown'}})),/Unknown garment/);
  assert.throws(()=>p.parsePatternDesign('x'.repeat(20000)),/16 KB/);
  assert.deepEqual(p.parsePatternLibrary(p.serializePatternLibrary([design,{...design,name:'Second top'}])),[design,{...design,name:'Second top'}]);
  assert.throws(()=>p.serializePatternLibrary([design,{...design,name:'CUSTOM TOP'}]),/unique/);
  assert.throws(()=>p.serializePatternLibrary(Array.from({length:13},(_,i)=>({...design,name:'Design '+i}))),/collection/);
  const legacy={...design};delete legacy.swatch;
  assert.equal(p.parsePatternDesign(JSON.stringify(legacy)).swatch,'solid');
  assert.throws(()=>p.parsePatternDesign(JSON.stringify({...design,swatch:'unsupported'})),/fabric appearance/);
  for(const name of Object.keys(p.FABRIC_SWATCHES)){
    const tile=p.fabricSwatchPixels(name);
    assert.equal(tile.pixels.length,tile.width*tile.height*4);
    for(let i=3;i<tile.pixels.length;i+=4)assert.equal(tile.pixels[i],255);
    assert.equal(new Set(tile.pixels).size>1,name!=='solid');
  }
  console.log('Fabric marker, adjustable ease, swatch and design-library contracts passed.');

} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
