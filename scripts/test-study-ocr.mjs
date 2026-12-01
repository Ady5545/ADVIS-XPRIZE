import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transform } from 'esbuild';

const source = await readFile(resolve('src/study/ocrContracts.ts'), 'utf8');
const { code } = await transform(source, { loader: 'ts', format: 'esm', target: 'node20' });
const directory = await mkdtemp(join(tmpdir(), 'advis-ocr-contract-'));
try {
  const modulePath = join(directory, 'ocr.mjs');
  await writeFile(modulePath, code, 'utf8');
  const ocr = await import(pathToFileURL(modulePath).href);

  assert.equal(ocr.MAX_OCR_PAGES, 30, 'OCR page budget should support longer documents');
  assert.equal(ocr.MAX_OCR_PDF_BYTES, 20_000_000, 'OCR byte budget should match the PDF uploader');
  assert.deepEqual(
    ocr.OCR_LANGUAGES.map((item) => item.code),
    ['eng', 'hin', 'ben', 'tam', 'tel', 'mar', 'guj'],
    'English and the selected Indian-script language packs must be available',
  );
  assert.equal(ocr.getOcrLanguageDataPath('eng', '/assets/ocr/'), '/assets/ocr');
  assert.equal(
    ocr.getOcrLanguageDataPath('hin', '/assets/ocr/'),
    'https://cdn.jsdelivr.net/npm/@tesseract.js-data/hin@1.0.0/4.0.0_best_int',
  );
  assert.throws(() => ocr.getOcrLanguageDataPath('invalid', '/assets/ocr/'), /not supported/);

  const normal = ocr.getOcrRenderScale(800, 1000);
  assert.equal(normal, 2.5, 'small pages should retain the high-quality 2.5x scale');
  const large = ocr.getOcrRenderScale(5000, 7000);
  assert.ok(large * 7000 <= 2600 + 1, 'long edge must stay within the render budget');
  assert.ok(large * large * 5000 * 7000 <= 8_500_000 + 20_000, 'canvas area must stay within the pixel budget');
  assert.throws(() => ocr.getOcrRenderScale(0, 500), /invalid dimensions/);
  assert.throws(() => ocr.getOcrRenderScale(Number.NaN, 100), /invalid dimensions/);
  assert.deepEqual(ocr.selectOcrPages(4), [1, 2, 3, 4], 'default page selection should include the full short document');
  assert.deepEqual(ocr.selectOcrPages(45), Array.from({ length: 30 }, (_, index) => index + 1), 'default selection must cap at 30 pages');
  assert.deepEqual(ocr.selectOcrPages(8, [7, 2, 2, 0, 9, 1]), [7, 2, 1], 'mixed PDFs should OCR selected valid pages once in order');
  assert.deepEqual(ocr.selectOcrPages(2, [3, -1, 0]), [], 'out-of-range pages should be ignored');
  assert.throws(() => ocr.selectOcrPages(-1), /page count is invalid/);


  console.log('Study OCR contract tests passed: language routing, document limits and bounded page rendering.');
} finally {
  await rm(directory, { recursive: true, force: true });
}
