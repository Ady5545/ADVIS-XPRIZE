import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-pdf-test-'));
const pdf = (content, { flate = false, extra = '' } = {}) => {
  const data = flate ? deflateSync(Buffer.from(content, 'latin1')) : Buffer.from(content, 'latin1');
  return new Uint8Array(Buffer.concat([
    Buffer.from(`%PDF-1.7\n${extra}4 0 obj\n<< /Length ${data.length}${flate ? ' /Filter /FlateDecode' : ''} >>\nstream\n`), data,
    Buffer.from('\nendstream\nendobj\n%%EOF'),
  ]));
};
try {
  const load = async (entry, name) => {
    const outfile = join(dir, `${name}.cjs`);
    await build({ entryPoints: [resolve(entry)], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
    return createRequire(import.meta.url)(outfile);
  };
  const { extractPdfText } = await load('src/study/pdf.ts', 'pdf');
  const { matchStudyText } = await load('src/study/matcher.ts', 'matcher');
  const page = 'BT /F1 12 Tf 72 700 Td (A simply supported beam has a span of 12 m) Tj 0 -16 Td [(and carries a point)-250(load of 5 kN \\(moving\\).)] TJ ET';
  for (const flate of [false, true]) {
    const text = await extractPdfText(pdf(page, { flate }));
    assert.equal(text, 'A simply supported beam has a span of 12 m\nand carries a point load of 5 kN (moving).');
  }
  const match = matchStudyText(await extractPdfText(pdf(page, { flate: true })))[0];
  assert.deepEqual(match.parameters, { spanM: 12, loadN: 5000 });
  await assert.rejects(extractPdfText(new Uint8Array(Buffer.from('hello'))), /not a PDF/);
  await assert.rejects(extractPdfText(pdf(page, { extra: '<< /Encrypt 9 0 R >>\n' })), /Encrypted/);
  await assert.rejects(extractPdfText(pdf('BT <00120013> Tj ET')), /No readable text/);
  await assert.rejects(extractPdfText(pdf(`BT (${'a'.repeat(6_000_000)}) Tj ET`, { flate: true })), /expands beyond/);
  console.log('PDF text tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
