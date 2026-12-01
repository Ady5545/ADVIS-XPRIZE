/**
 * On-device OCR for scanned PDFs. PDF.js renders pages locally and Tesseract recognises them.
 * Only language data is fetched (for non-English choices); document pages never leave the browser.
 */
import * as pdfjs from 'pdfjs-dist';

export const MAX_OCR_PAGES = 30;
export const MAX_OCR_PDF_BYTES = 20_000_000;
const MAX_SIDE_PIXELS = 2600;
const MAX_CANVAS_PIXELS = 8_500_000;
const OCR_DATA_CDN = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data';

export const OCR_LANGUAGES = [
  { code: 'eng', label: 'English', local: true },
  { code: 'hin', label: 'Hindi', local: false },
  { code: 'ben', label: 'Bengali', local: false },
  { code: 'tam', label: 'Tamil', local: false },
  { code: 'tel', label: 'Telugu', local: false },
  { code: 'mar', label: 'Marathi', local: false },
  { code: 'guj', label: 'Gujarati', local: false },
] as const;

export type OcrLanguage = typeof OCR_LANGUAGES[number]['code'];

export interface OcrResult {
  text: string;
  pages: number;
  totalPages: number;
  averageConfidence: number | null;
  lowConfidencePages: number;
}

export function getOcrLanguageDataPath(language: OcrLanguage, localAssetsPath: string): string {
  const supported = OCR_LANGUAGES.find((item) => item.code === language);
  if (!supported) throw new Error('This OCR language is not supported.');
  return supported.local
    ? (localAssetsPath.endsWith('/') ? localAssetsPath.slice(0, -1) : localAssetsPath)
    : `${OCR_DATA_CDN}/${language}@1.0.0/4.0.0_best_int`;
}

export function getOcrRenderScale(width: number, height: number): number {
  if (!(width > 0) || !(height > 0) || !Number.isFinite(width) || !Number.isFinite(height)) {
    throw new RangeError('The PDF page has invalid dimensions.');
  }
  return Math.min(
    2.5,
    MAX_SIDE_PIXELS / Math.max(width, height),
    Math.sqrt(MAX_CANVAS_PIXELS / (width * height)),
  );
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new DOMException('Recognition cancelled.', 'AbortError');
}

export async function recognisePdf(
  bytes: Uint8Array,
  onProgress: (message: string) => void,
  language: OcrLanguage = 'eng',
  signal?: AbortSignal,
  pageNumbers?: number[],
): Promise<OcrResult> {
  if (bytes.length > MAX_OCR_PDF_BYTES) throw new RangeError('This PDF is too large for on-device recognition. The limit is 20 MB.');
  if (!OCR_LANGUAGES.some((item) => item.code === language)) throw new Error('This OCR language is not supported.');
  throwIfAborted(signal);

  const assets = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.origin).href;
  const [pdfWorker, { createWorker }] = await Promise.all([
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    import('tesseract.js'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker.default;
  const task = pdfjs.getDocument({
    data: bytes.slice(),
    wasmUrl: `${assets}pdfjs-wasm/`,
    useSystemFonts: true,
    stopAtErrors: false,
  });
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let document_: pdfjs.PDFDocumentProxy | undefined;

  try {
    document_ = await task.promise;
    const pages = Math.min(document_.numPages, MAX_OCR_PAGES);
    const pageList = pageNumbers
      ? [...new Set(pageNumbers.filter((page) => Number.isInteger(page) && page >= 1 && page <= pages))].slice(0, MAX_OCR_PAGES)
      : Array.from({ length: pages }, (_, index) => index + 1);
    if (!pageList.length) throw new Error('There are no eligible pages to recognise.');
    onProgress(`Preparing ${OCR_LANGUAGES.find((item) => item.code === language)?.label} recognition…`);
    worker = await createWorker(language, 1, {
      workerPath: `${assets}worker.min.js`,
      corePath: assets.endsWith('/') ? assets.slice(0, -1) : assets,
      langPath: getOcrLanguageDataPath(language, assets),
      cacheMethod: 'write',
      workerBlobURL: false,
      logger: (message) => {
        if (message.status === 'loading language traineddata') {
          const percent = Math.round((message.progress ?? 0) * 100);
          onProgress(`Loading the ${language} language model… ${percent}% (cached by this browser for later use)`);
        }
      },
    });

    const text: string[] = [];
    const confidences: number[] = [];
    let lowConfidencePages = 0;

    for (let index = 0; index < pageList.length; index++) {
      const number = pageList[index];
      throwIfAborted(signal);
      onProgress(`Recognising selected page ${number} (${index + 1} of ${pageList.length}) locally…`);
      const page = await document_.getPage(number);
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: getOcrRenderScale(natural.width, natural.height) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      try {
        const renderTask = page.render({ canvas, viewport });
        const cancelRender = () => renderTask.cancel();
        signal?.addEventListener('abort', cancelRender, { once: true });
        try {
          await renderTask.promise;
        } catch (error) {
          if (signal?.aborted) throw new DOMException('Recognition cancelled.', 'AbortError');
          throw error;
        } finally {
          signal?.removeEventListener('abort', cancelRender);
        }
        throwIfAborted(signal);
        const result = await worker.recognize(canvas);
        const recognised = result.data.text.trim();
        if (recognised) text.push(`[Page ${number}]\n${recognised}`);
        const confidence = Number(result.data.confidence);
        if (Number.isFinite(confidence)) {
          confidences.push(confidence);
          if (confidence < 60) lowConfidencePages++;
        } else {
          lowConfidencePages++;
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }
    }

    throwIfAborted(signal);
    return {
      text: text.join('\n\n').trim(),
      pages: pageList.length,
      totalPages: document_.numPages,
      averageConfidence: confidences.length
        ? Math.round(confidences.reduce((sum, value) => sum + value, 0) / confidences.length)
        : null,
      lowConfidencePages,
    };
  } finally {
    try {
      await worker?.terminate();
    } finally {
      await task.destroy();
    }
  }
}
