// Copies the text-recognition engine and data into public/, so scanned pages are read on the device
// without fetching anything from a CDN.
import fs from 'node:fs';
import path from 'node:path';

const target = path.resolve('public/ocr');
const files = [
  'tesseract.js/dist/worker.min.js',
  'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
  'tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
  '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
];
const folders = ['pdfjs-dist/wasm'];

fs.mkdirSync(target, { recursive: true });
for (const file of files) fs.copyFileSync(path.resolve('node_modules', file), path.join(target, path.basename(file)));
for (const folder of folders) fs.cpSync(path.resolve('node_modules', folder), path.join(target, 'pdfjs-wasm'), { recursive: true });
console.log(`[sync-ocr-assets] Ready in public/ocr (${files.length} files and the PDF image decoders).`);
