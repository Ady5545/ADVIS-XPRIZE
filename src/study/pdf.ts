/**
 * Reads the text of simple PDFs on the device, using the platform's DecompressionStream.
 * Handles uncompressed and Flate streams with literal strings. Scanned pages, encrypted files and
 * fonts that store glyph numbers instead of characters cannot be read and are reported as such.
 */
export const MAX_PDF_BYTES = 5_000_000;
const MAX_INFLATED_BYTES = 5_000_000; // guards against decompression bombs
const UNREADABLE = 'No readable text was found. The PDF may be scanned, encrypted or use an unsupported font. Paste the text instead.';

async function inflate(data: Uint8Array, budget: number): Promise<Uint8Array | null> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > budget) {
        await reader.cancel();
        throw new RangeError('This PDF expands beyond the supported size.');
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof RangeError) throw error;
    return null;
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
  return out;
}

const latin1 = (bytes: Uint8Array) => {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return text;
};

const ESCAPES: Record<string, string> = { n: '\n', r: '', t: ' ', b: '', f: '', '(': '(', ')': ')', '\\': '\\' };
// WinAnsi bytes that differ from Latin-1 and matter for study text.
const WIN_ANSI: Record<number, string> = { 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x96: '–', 0x97: '—' };

/** Pulls the shown strings out of one page content stream. */
function contentText(content: string): string {
  let out = '';
  let pending = '';
  let numbers: number[] = [];
  let inArray = false;
  const token = /\(|\[|\]|<<|>>|<[0-9A-Fa-f\s]*>|%[^\n]*|\/[^\s()<>[\]/]*|[-+]?(?:\d+\.?\d*|\.\d+)|[A-Za-z'"*]+|\S/g;
  let match: RegExpExecArray | null;
  while ((match = token.exec(content))) {
    const t = match[0];
    if (t === '(') {
      let depth = 1;
      let i = token.lastIndex;
      let text = '';
      for (; i < content.length && depth; i++) {
        const c = content[i];
        if (c === '\\') {
          const octal = /^[0-7]{1,3}/.exec(content.slice(i + 1, i + 4))?.[0];
          if (octal) { const code = parseInt(octal, 8); text += WIN_ANSI[code] ?? String.fromCharCode(code); i += octal.length; }
          else { text += ESCAPES[content[i + 1]] ?? ''; i++; }
          continue;
        }
        if (c === '(') depth++;
        else if (c === ')' && !--depth) continue;
        text += WIN_ANSI[c.charCodeAt(0)] ?? c;
      }
      token.lastIndex = i;
      pending += text;
    } else if (t === '[') inArray = true;
    else if (t === ']') inArray = false;
    else if (/^[-+.\d]/.test(t)) {
      // Inside TJ, a large negative kern is how many PDF writers draw a space.
      if (inArray) { if (Number(t) < -180) pending += ' '; }
      else numbers.push(Number(t));
    } else if (/^[A-Za-z'"*]/.test(t)) {
      if (t === 'Tj' || t === 'TJ') out += pending;
      else if (t === "'" || t === '"') out += `\n${pending}`;
      else if (t === 'T*' || t === 'ET') out += '\n';
      else if (t === 'Td' || t === 'TD') out += numbers[numbers.length - 1] ? '\n' : ' ';
      else if (t === 'Tm') out += ' ';
      pending = '';
      numbers = [];
    }
  }
  return out;
}

export async function extractPdfText(bytes: Uint8Array): Promise<string> {
  if (bytes.length > MAX_PDF_BYTES) throw new RangeError(`The PDF is too large. The limit is ${MAX_PDF_BYTES / 1e6} MB.`);
  const file = latin1(bytes);
  if (!file.startsWith('%PDF-')) throw new Error('This is not a PDF file.');
  if (/\/Encrypt\b/.test(file)) throw new Error('Encrypted PDFs cannot be read.');
  let budget = MAX_INFLATED_BYTES;
  let text = '';
  const opener = /stream\r?\n/g;
  let match: RegExpExecArray | null;
  while ((match = opener.exec(file))) {
    const start = match.index + match[0].length;
    const end = file.indexOf('endstream', start);
    if (end < 0) break;
    opener.lastIndex = end + 'endstream'.length;
    const dictionary = file.slice(Math.max(0, file.lastIndexOf('obj', match.index)), match.index);
    if (/\/Subtype\s*\/Image|\/Type\s*\/(XRef|ObjStm)|\/Length1\b/.test(dictionary)) continue;
    let stop = end;
    while (stop > start && (file[stop - 1] === '\n' || file[stop - 1] === '\r')) stop--;
    let content: string;
    if (/\/Filter/.test(dictionary)) {
      if (!/\/Filter\s*\[?\s*\/FlateDecode\s*\]?/.test(dictionary)) continue;
      const data = await inflate(bytes.subarray(start, stop), budget);
      if (!data) continue;
      budget -= data.length;
      content = latin1(data);
    } else content = file.slice(start, stop);
    if (/\bBT\b/.test(content)) text += contentText(content);
  }
  text = text.replace(/[ \t]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
  const readable = text.replace(/[^\x20-\x7E\n -ÿ‘’“”–—]/g, '').length;
  if (!/[A-Za-z]{3}/.test(text) || readable < text.length * 0.9) throw new Error(UNREADABLE);
  return text;
}
