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

export function getOcrLanguageDataPath(language: OcrLanguage, localAssetsPath: string): string {
  const supported = OCR_LANGUAGES.find((item) => item.code === language);
  if (!supported) throw new Error('This OCR language is not supported.');
  return supported.local
    ? (localAssetsPath.endsWith('/') ? localAssetsPath.slice(0, -1) : localAssetsPath)
    : `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${language}@1.0.0/4.0.0_best_int`;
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

/** Selects at most 30 valid one-based pages, preserving the caller's order without duplicates. */
export function selectOcrPages(totalPages: number, requested?: number[]): number[] {
  if (!Number.isFinite(totalPages) || !Number.isInteger(totalPages) || totalPages < 0) {
    throw new RangeError('The PDF page count is invalid.');
  }
  const available = Math.min(totalPages, MAX_OCR_PAGES);
  if (!requested) return Array.from({ length: available }, (_, index) => index + 1);
  return [...new Set(requested.filter((page) =>
    Number.isInteger(page) && page >= 1 && page <= available,
  ))].slice(0, MAX_OCR_PAGES);
}
