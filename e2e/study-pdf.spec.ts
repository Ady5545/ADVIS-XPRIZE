import { test, expect } from '@playwright/test';

test('PDF.js extracts selectable text and identifies pages that need OCR in a mixed PDF', async ({ page }) => {
  await page.goto('/');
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
