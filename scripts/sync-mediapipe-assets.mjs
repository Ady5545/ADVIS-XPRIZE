import fs from 'node:fs';
import path from 'node:path';

const sourceDir = path.resolve('node_modules/@mediapipe/hands');
const targetDir = path.resolve('public/mediapipe/hands');
const RUNTIME_EXT = /\.(?:binarypb|js|data|wasm|tflite)$/i;

if (!fs.existsSync(sourceDir)) {
  console.warn('[sync-mediapipe-assets] Skipping: node_modules/@mediapipe/hands not found.');
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });
let copied = 0;
for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
  if (!entry.isFile() || !RUNTIME_EXT.test(entry.name)) continue;
  const src = path.join(sourceDir, entry.name);
  const dst = path.join(targetDir, entry.name);
  const srcStat = fs.statSync(src);
  const dstStat = fs.existsSync(dst) ? fs.statSync(dst) : null;
  if (!dstStat || dstStat.size !== srcStat.size || srcStat.mtimeMs > dstStat.mtimeMs) {
    fs.copyFileSync(src, dst);
    copied += 1;
  }
}
console.log(`[sync-mediapipe-assets] Ready in public/mediapipe/hands (${copied} updated).`);
