import { test, expect } from '@playwright/test';

test('PDF.js extracts selectable text and identifies pages that need OCR in a mixed PDF', async ({ page }) => {
  await page.goto('/?mode=workstation');
  const result = await page.evaluate(async () => {
    const moduleUrl = new URL('src/study/pdfDocument.ts', window.location.href).href;
    const { readPdfText } = await import(moduleUrl);
    const encoder = new TextEncoder();
    const textStream = 'BT /F1 18 Tf 50 740 Td (Beam load 500 N and span 4 m) Tj ET';
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 7 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${encoder.encode(textStream).length} >>\nstream\n${textStream}\nendstream`,
      '<< /Length 0 >>\nstream\n\nendstream',
    ];

    let source = '%PDF-1.4\n';
    const offsets = [0];
    for (let index = 0; index < objects.length; index++) {
      offsets.push(encoder.encode(source).length);
      source += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
    }
    const crossReferenceOffset = encoder.encode(source).length;
    source += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    source += offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
    source += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF\n`;

    const extracted = await readPdfText(encoder.encode(source));
    return {
      text: extracted.text,
      pages: extracted.pages,
      totalPages: extracted.totalPages,
      unreadablePages: extracted.unreadablePages,
    };
  });

  expect(result.pages).toBe(2);
  expect(result.totalPages).toBe(2);
  expect(result.text).toContain('Beam load 500 N and span 4 m');
  expect(result.text).toContain('[Page 1]');
  expect(result.unreadablePages).toEqual([2]);
});


test('local OCR reads an image-only scanned PDF with the bundled English model', async ({ page }) => {
  test.slow();
  test.setTimeout(150_000);
  await page.goto('/?mode=workstation');
  const result = await page.evaluate(async () => {
    const { recognisePdf } = await import(new URL('src/study/ocr.ts', window.location.href).href);
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 520;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#111';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'bold 190px Arial';
    context.fillText('BEAM LOAD 500 N', canvas.width / 2, canvas.height / 2);
    const jpegUrl = canvas.toDataURL('image/jpeg', 0.94);
    const jpegBytes = Uint8Array.from(atob(jpegUrl.split(',')[1]), (character) => character.charCodeAt(0));
    const encoder = new TextEncoder();
    const chunks: Uint8Array[] = [];
    let byteOffset = 0;
    const append = (chunk: string | Uint8Array) => {
      const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
      chunks.push(bytes);
      byteOffset += bytes.length;
    };
    const offsets = [0];
    append('%PDF-1.4\n');
    const object = (id: number, body: string) => {
      offsets[id] = byteOffset;
      append(`${id} 0 obj\n${body}\nendobj\n`);
    };
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4] = byteOffset;
    append(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1800 /Height 520 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
    append(jpegBytes);
    append('\nendstream\nendobj\n');
    const drawing = 'q 500 0 0 145 56 320 cm /Im0 Do Q';
    object(5, `<< /Length ${encoder.encode(drawing).length} >>\nstream\n${drawing}\nendstream`);
    const xrefOffset = byteOffset;
    append(`xref\n0 6\n0000000000 65535 f \n`);
    append(offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join(''));
    append(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
    const pdf = new Uint8Array(byteOffset);
    let cursor = 0;
    for (const chunk of chunks) {
      pdf.set(chunk, cursor);
      cursor += chunk.length;
    }
    return recognisePdf(pdf, () => undefined, 'eng', undefined, [1]);
  });
  expect(result.pages).toBe(1);
  expect(result.averageConfidence).not.toBeNull();
  expect(result.text.toUpperCase()).toContain('BEAM');
  expect(result.text).toMatch(/500/);
});


test('Study to Visual never mixes a previous document with a new scanned PDF', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: /Study to Visual/i }).click();
  const dialog = page.getByRole('dialog', { name: 'Study material to visual' });
  const fileInput = dialog.locator('#study-file');
  const editor = dialog.getByLabel('Or paste your text');
  await fileInput.setInputFiles({ name: 'previous.txt', mimeType: 'text/plain', buffer: Buffer.from('Previous document: beam load 500 N') });
  await expect(editor).toHaveValue('Previous document: beam load 500 N');
  await fileInput.setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF') });
  await expect(dialog.getByRole('status')).toContainText('not a valid PDF');
  await expect(editor).toHaveValue('Previous document: beam load 500 N');

  // Valid PDF with a single empty page: no selectable text, so it must start a new OCR document.
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>',
    '<< /Length 0 >>\nstream\n\nendstream',
  ];
  let source = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let index = 0; index < objects.length; index++) {
    offsets.push(Buffer.byteLength(source));
    source += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(source);
  source += 'xref\n0 5\n0000000000 65535 f \n';
  source += offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  source += `trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  await fileInput.setInputFiles({ name: 'new-scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(source) });
  await expect(dialog.getByRole('status')).toContainText('No reliable selectable text');
  await expect(editor).toHaveValue('');
  await expect(dialog.getByRole('button', { name: /Recognise up to/ })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Find a visual' })).toBeDisabled();
});
