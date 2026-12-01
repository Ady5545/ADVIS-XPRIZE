/**
 * Reads selectable PDF text with PDF.js, including embedded/CID font mappings that a raw
 * content-stream parser cannot reliably decode. Scanned pages are deliberately handed to OCR.
 */
import * as pdfjs from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export const MAX_PDF_DOCUMENT_PAGES = 30;
export const MAX_PDF_DOCUMENT_BYTES = 20_000_000;
export const MAX_PDF_EXTRACTED_CHARS = 100_000;

export interface PdfTextResult {
  text: string;
  pages: number;
  totalPages: number;
  unreadablePages: number[];
}

function hasReliableText(value: string): boolean {
  const compact = value.replace(/\s/g, '');
  if (compact.length < 12) return false;
  const useful = compact.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  const replacement = compact.match(/[\uFFFD\uE000-\uF8FF]/g)?.length ?? 0;
  return useful / compact.length >= 0.35 && replacement <= Math.max(3, useful * 0.15);
}

export async function readPdfText(
  bytes: Uint8Array,
  onProgress: (message: string) => void = () => undefined,
): Promise<PdfTextResult> {
  if (bytes.length > MAX_PDF_DOCUMENT_BYTES) {
    throw new RangeError('This PDF is too large. The limit is 20 MB.');
  }
  if (bytes.length < 8 || new TextDecoder('latin1').decode(bytes.subarray(0, 5)) !== '%PDF-') {
    throw new Error('This is not a valid PDF file.');
  }

  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    useSystemFonts: true,
    stopAtErrors: false,
  });
  let document_: pdfjs.PDFDocumentProxy | undefined;
  try {
    document_ = await loadingTask.promise;
    const pages = Math.min(document_.numPages, MAX_PDF_DOCUMENT_PAGES);
    const extracted: string[] = [];
    const unreadablePages: number[] = [];
    let characterCount = 0;

    for (let number = 1; number <= pages; number++) {
      onProgress(`Extracting selectable text from page ${number} of ${pages}…`);
      const page = await document_.getPage(number);
      try {
        const content = await page.getTextContent();
        let pageText = '';
        for (const item of content.items) {
          if (!('str' in item) || !item.str) continue;
          pageText += item.str;
          pageText += item.hasEOL ? '\n' : ' ';
          if (characterCount + pageText.length >= MAX_PDF_EXTRACTED_CHARS) break;
        }
        const normalized = pageText.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
        if (hasReliableText(normalized)) {
          extracted.push(`[Page ${number}]\n${normalized}`);
          characterCount += normalized.length;
        } else {
          unreadablePages.push(number);
        }
      } finally {
        page.cleanup();
      }
      if (characterCount >= MAX_PDF_EXTRACTED_CHARS) break;
    }

    const text = extracted.join('\n\n').slice(0, MAX_PDF_EXTRACTED_CHARS);
    if (!hasReliableText(text)) {
      throw new Error('No reliable selectable text was found. This PDF may be scanned or use an unsupported font; try page recognition instead.');
    }
    return { text, pages, totalPages: document_.numPages, unreadablePages };
  } finally {
    await task.destroy();
    else await loadingTask.destroy();
  }
}
