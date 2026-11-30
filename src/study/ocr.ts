/** Reads scanned PDFs on the device: pdf.js draws each page and Tesseract recognises the text. */
export const MAX_OCR_PAGES = 5;
const MAX_SIDE_PIXELS = 2200;

export async function recognisePdf(bytes: Uint8Array, onProgress: (message: string) => void): Promise<{ text: string; pages: number; totalPages: number }> {
  const assets = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.origin).href;
  // Loaded only when needed: together these are far larger than the rest of this workspace.
  const [pdfjs, { default: pdfWorker }, { createWorker }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    import('tesseract.js'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
  const task = pdfjs.getDocument({ data: bytes.slice(), wasmUrl: `${assets}pdfjs-wasm/` });
  const document_ = await task.promise;
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  try {
    onProgress('Starting text recognition on this device…');
    worker = await createWorker('eng', 1, {
      workerPath: `${assets}worker.min.js`,
      corePath: assets.replace(/\/$/, ''),
      langPath: assets.replace(/\/$/, ''),
      workerBlobURL: false,
    });
    const pages = Math.min(document_.numPages, MAX_OCR_PAGES);
    const text: string[] = [];
    for (let number = 1; number <= pages; number++) {
      onProgress(`Reading page ${number} of ${pages}…`);
      const page = await document_.getPage(number);
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(2.5, MAX_SIDE_PIXELS / Math.max(natural.width, natural.height)) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      text.push((await worker.recognize(canvas)).data.text.trim());
      page.cleanup();
    }
    return { text: text.join('\n').trim(), pages, totalPages: document_.numPages };
  } finally {
    await worker?.terminate();
    await task.destroy();
  }
}
