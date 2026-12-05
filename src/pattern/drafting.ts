// Simplified educational block drafting. All units are cm; y grows downwards.
import { offsetPolygon } from './print';
export { offsetPolygon } from './print';
export { calculatePatternPrintLayout, tiledPatternPrintHtml } from './print';
export type Point = [x: number, y: number];

export const MEASUREMENTS = {
  bust: { label: 'Bust', min: 70, max: 150, value: 90 },
  waist: { label: 'Waist', min: 54, max: 135, value: 72 },
  hip: { label: 'Hip (20 cm below waist)', min: 76, max: 160, value: 98 },
  shoulder: { label: 'Shoulder width', min: 32, max: 50, value: 38 },
  backLength: { label: 'Neck-shoulder to waist', min: 34, max: 48, value: 41 },
  armLength: { label: 'Arm length', min: 48, max: 68, value: 58 },
  upperArm: { label: 'Upper arm', min: 22, max: 45, value: 28 },
} as const;
export type Measurements = Record<keyof typeof MEASUREMENTS, number>;
export const DEFAULT_MEASUREMENTS = Object.fromEntries(
  Object.entries(MEASUREMENTS).map(([key, definition]) => [key, definition.value]),
) as Measurements;

export const STYLE_OPTIONS = {
  garment: { skirt: 'A-line skirt', dress: 'Sleeveless dress', top: 'Basic top' },
  neckline: { round: 'Round', v: 'V-neck', square: 'Square', jewel: 'Jewel', scoop: 'Deep scoop' },
  length: { short: 'Short', medium: 'Medium', long: 'Long' },
  flare: { slim: 'Slim', classic: 'Classic', wide: 'Wide' },
  sleeve: { none: 'No sleeve', short: 'Short sleeve', elbow: 'Elbow sleeve', threeQuarter: '¾ sleeve', long: 'Long sleeve' },
} as const;
export type Style = { [K in keyof typeof STYLE_OPTIONS]: keyof (typeof STYLE_OPTIONS)[K] };
export const DEFAULT_STYLE: Style = { garment: 'dress', neckline: 'round', length: 'medium', flare: 'classic', sleeve: 'short' };

export const HIP_DEPTH = 20;
const NECK_HALF = 7.5;
const SHOULDER_DROP = 4;
const BACK_NECK_DEPTH = 2.5;
const FRONT_NECK_DEPTH = { round: 8, v: 15, square: 10, jewel: 4, scoop: 13 };
/** Hem distance below the waist. */
const HEM_DROP = { skirt: { short: 45, medium: 60, long: 78 }, dress: { short: 45, medium: 60, long: 78 }, top: { short: 4, medium: 14, long: 24 } };
/** Extra width at the hem, per side seam. */
const FLARE = { slim: 1, classic: 5, wide: 12 };

export interface Dimension { y: number; from: number; to: number; label: string }
export interface PatternPiece {
  id: 'front' | 'back' | 'sleeve';
  name: string;
  cut: string;
  /** Closed full-width outline (stitching line). */
  outline: Point[];
  /** Right half of a body piece, from centre top to centre hem; used for the 3D preview. */
  half: Point[];
  seams: Record<string, Point[]>;
  widths: Dimension[];
}
export interface Pattern {
  style: Style;
  measurements: Measurements;
  ease: { bust: number; waist: number; hip: number; upperArm: number };
  /** y of the waist and underarm lines on the body pieces (underarm is 0 for a skirt). */
  waistY: number;
  underarmY: number;
  pieces: PatternPiece[];
}

export const pathLength = (points: Point[]) =>
  points.reduce((sum, [x, y], i) => (i ? sum + Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0), 0);

/** Leftmost and rightmost crossing of a horizontal line with a closed polygon. */
export function spanAt(polygon: Point[], y: number): [number, number] {
  const hits: number[] = [];
  polygon.forEach(([x1, y1], i) => {
    const [x2, y2] = polygon[(i + 1) % polygon.length];
    if (y < Math.min(y1, y2) - 1e-9 || y > Math.max(y1, y2) + 1e-9) return;
    if (Math.abs(y2 - y1) < 1e-9) hits.push(x1, x2);
    else hits.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
  });
  return [Math.min(...hits), Math.max(...hits)];
}

export const cm = (value: number) => `${value.toFixed(1)} cm`;

const curve = (start: Point, control: Point, end: Point, steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [0, 1].map((k) => (1 - t) ** 2 * start[k] + 2 * (1 - t) * t * control[k] + t ** 2 * end[k]) as Point;
  });

const mirror = (points: Point[]): Point[] => points.map(([x, y]) => [-x, y]);

function bodyPiece(id: 'front' | 'back', half: Point[], seams: Record<string, Point[]>, levels: Array<[string, number]>): PatternPiece {
  const outline = [...half, ...mirror(half.slice(1, -1)).reverse()];
  return {
    id,
    name: id === 'front' ? 'Front' : 'Back',
    cut: 'cut 1 (full width)',
    outline,
    half,
    seams,
    widths: levels.map(([label, y]) => {
      const [from, to] = spanAt(outline, y);
      return { y, from, to, label: `${label} ${cm(to - from)}` };
    }),
  };
}

function sleevePiece(length: Exclude<Style['sleeve'], 'none'>, armholes: number, { upperArm, armLength }: Measurements, ease: number): PatternPiece {
  const halfWidth = (upperArm + ease) / 2;
  const cap = (height: number): Point[] => Array.from({ length: 65 }, (_, i) => {
    const x = -halfWidth + (i / 32) * halfWidth;
    return [x, (height * (1 - Math.cos((Math.PI * x) / halfWidth))) / 2];
  });
  if (2 * halfWidth >= armholes) throw new RangeError('Upper arm is too large for this armhole. Increase the bust or reduce the upper arm.');
  // Cap height is solved so the cap seam matches the two armhole edges (no cap ease).
  let low = 0;
  let high = armholes;
  for (let i = 0; i < 50; i += 1) {
    const middle = (low + high) / 2;
    if (pathLength(cap(middle)) < armholes) low = middle; else high = middle;
  }
  const height = low;
  const lengthFraction = { short: 0, elbow: 0.42, threeQuarter: 0.68, long: 1 };
  const shortEnd = height + 8;
  const end = shortEnd + (armLength - shortEnd) * lengthFraction[length];
  if (end < height + 5) throw new RangeError('Arm length is too short for this sleeve cap.');
  const hemHalf = halfWidth * (0.92 - 0.27 * lengthFraction[length]);
  const capLine = cap(height);
  return {
    id: 'sleeve',
    name: 'Sleeve',
    cut: 'cut 2',
    outline: [...capLine, [hemHalf, end], [-hemHalf, end]],
    half: [],
    seams: {
      cap: capLine,
      underarmFront: [[-halfWidth, height], [-hemHalf, end]],
      underarmBack: [[halfWidth, height], [hemHalf, end]],
    },
    widths: [
      { y: height, from: -halfWidth, to: halfWidth, label: `upper arm ${cm(halfWidth * 2)}` },
      { y: end, from: -hemHalf, to: hemHalf, label: `hem ${cm(hemHalf * 2)}` },
    ],
  };
}

export function draftPattern(style: Style, measurements: Measurements, options: { easeScale?: number } = {}): Pattern {
  for (const [key, options] of Object.entries(STYLE_OPTIONS)) {
    if (!Object.keys(options).includes(style[key as keyof Style])) throw new RangeError(`Unknown ${key} option.`);
  }
  for (const [key, { label, min, max }] of Object.entries(MEASUREMENTS)) {
    const value = measurements[key as keyof Measurements];
    if (!(value >= min && value <= max)) throw new RangeError(`${label} must be ${min} to ${max} cm.`);
  }
  const { bust, waist, hip, shoulder, backLength } = measurements;
  if (hip < waist) throw new RangeError('This block needs a hip measurement at least as large as the waist.');

  const skirt = style.garment === 'skirt';
  const easeScale=options.easeScale??1;
  if(!Number.isFinite(easeScale)||easeScale<.5||easeScale>2)throw new RangeError('Ease multiplier must be 0.5 to 2.');
  const ease = skirt ? { bust: 0, waist: 2*easeScale, hip: 4*easeScale, upperArm: 0 } : { bust: 6*easeScale, waist: 4*easeScale, hip: 5*easeScale, upperArm: 5*easeScale };
  // Each quarter is half of a front or back piece.
  const bustQ = (bust + ease.bust) / 4;
  const waistQ = (waist + ease.waist) / 4;
  const hipQ = (hip + ease.hip) / 4;
  const drop = HEM_DROP[style.garment][style.length];
  const waistY = skirt ? 0 : backLength;
  const hemY = waistY + drop;
  const hemX = (drop > HIP_DEPTH ? hipQ : waistQ + ((hipQ - waistQ) * drop) / HIP_DEPTH) + FLARE[style.flare];
  const lower: Point[] = [[waistQ, waistY], ...(drop > HIP_DEPTH ? [[hipQ, waistY + HIP_DEPTH] as Point] : []), [hemX, hemY]];
  const levels: Array<[string, number]> = [['waist', waistY], ...(drop > HIP_DEPTH ? [['hip', waistY + HIP_DEPTH] as [string, number]] : []), ['hem', hemY]];

  if (skirt) {
    const pieces = (['front', 'back'] as const).map((id) =>
      bodyPiece(id, [[0, 0], ...lower, [0, hemY]], { side: lower }, levels));
    return { style, measurements, ease, waistY, underarmY: 0, pieces };
  }

  const shoulderX = shoulder / 2;
  if (shoulderX > bustQ + 1) throw new RangeError('Shoulder width is too wide for this bust in the simplified block.');
  const underarmY = bust / 12 + 13;
  const shoulderTip: Point = [shoulderX, SHOULDER_DROP];
  const armhole = curve(shoulderTip, [shoulderX - 2, underarmY], [bustQ, underarmY]);
  const side: Point[] = [[bustQ, underarmY], ...lower];

  const pieces = (['front', 'back'] as const).map((id) => {
    const depth = id === 'front' ? FRONT_NECK_DEPTH[style.neckline] : BACK_NECK_DEPTH;
    const shape = id === 'front' ? style.neckline : 'round';
    const neckline: Point[] = shape === 'v' ? [[0, depth], [NECK_HALF, 0]]
      : shape === 'square' ? [[0, depth], [NECK_HALF, depth], [NECK_HALF, 0]]
      : curve([0, depth], [NECK_HALF, depth], [NECK_HALF, 0]);
    return bodyPiece(
      id,
      [...neckline, ...armhole, ...lower, [0, hemY]],
      { shoulder: [[NECK_HALF, 0], shoulderTip], armhole, side },
      [['bust', underarmY], ...levels],
    );
  });
  const result: PatternPiece[] = pieces;
  if (style.garment === 'top' && style.sleeve !== 'none') {
    result.push(sleevePiece(style.sleeve, 2 * pathLength(armhole), measurements, ease.upperArm));
  }
  return { style, measurements, ease, waistY, underarmY, pieces: result };
}

export const PATTERN_NOTES = [
  'Simplified educational block drafting, not a production sewing pattern. Make a test garment first.',
  'The outer cut line follows the chosen seam allowance. Add any separate hem allowance when finishing.',
  'No darts, closures, facings, notches or grainline. Front and back share the same widths and armhole.',
];

const SHEET_GAP = 8;
const SHEET_TOP = 22;

/** Shared sheet layout keeps visual picking and full-scale paper exports aligned. */
export function layoutPattern(pattern: Pattern) {
  let x = SHEET_GAP;
  let tallest = 0;
  const panels = pattern.pieces.map((piece) => {
    const xs = piece.outline.map(([px]) => px);
    const minX = Math.min(...xs);
    const width = Math.max(...xs) - minX;
    const height = Math.max(...piece.outline.map(([, py]) => py));
    const offset = x - minX;
    x += width + SHEET_GAP;
    tallest = Math.max(tallest, height);
    return { piece, offset, minX, height };
  });
  return { panels, width: Math.ceil(Math.max(x, 110)), height: Math.ceil(SHEET_TOP + tallest + 16), top: SHEET_TOP };
}

/** True-scale SVG: one user unit is one centimetre. */
export function patternSvg(pattern: Pattern, options: { seamAllowanceCm?: number } = {}): string {
  const seamAllowanceCm = options.seamAllowanceCm ?? 0;
  if (!Number.isFinite(seamAllowanceCm) || seamAllowanceCm < 0 || seamAllowanceCm > 5) {
    throw new RangeError('Seam allowance must be between 0 and 5 cm.');
  }
  const { panels, width, height, top: TOP } = layoutPattern(pattern);
  const pieces = panels.map(({ piece, offset, minX, height }) => {
    const centre = offset;
    const seamText = Object.entries(piece.seams).map(([name, line]) => `${name.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)} seam ${cm(pathLength(line))}`);
    const widths = piece.widths.map(({ y, from, to, label }) =>
      `<path d="M${offset + from} ${TOP + y}H${offset + to}" stroke="#555" stroke-width="0.12" stroke-dasharray="1 0.6"/>`
      + `<text x="${centre}" y="${TOP + y - 0.6}" text-anchor="middle">${label}</text>`).join('');
    const left = offset + minX - 2;
    const seamAllowance = seamAllowanceCm > 0
      ? `<path d="M${offsetPolygon(piece.outline, seamAllowanceCm).map(([px, py]) => `${(offset + px).toFixed(2)} ${(TOP + py).toFixed(2)}`).join('L')}Z" fill="none" stroke="#c02654" stroke-width="0.22" stroke-dasharray="0.8 0.45" stroke-linejoin="round"/>`
      : '';
    return `<g><path d="M${piece.outline.map(([px, py]) => `${(offset + px).toFixed(2)} ${(TOP + py).toFixed(2)}`).join('L')}Z" fill="none" stroke="#111" stroke-width="0.25"/>` + seamAllowance
      + widths
      + `<path d="M${left} ${TOP}v${height}M${left - 0.8} ${TOP}h1.6M${left - 0.8} ${TOP + height}h1.6" fill="none" stroke="#555" stroke-width="0.12"/>`
      + `<text transform="translate(${left - 0.8} ${TOP + height / 2}) rotate(-90)" text-anchor="middle">height ${cm(height)}</text>`
      + `<text x="${centre}" y="${TOP + height + 3}" text-anchor="middle" font-weight="bold">${piece.name}: ${piece.cut}</text>`
      + seamText.map((text, i) => `<text x="${centre}" y="${TOP + height + 5.5 + i * 2}" text-anchor="middle">${text}</text>`).join('')
      + '</g>';
  });
  const title = `${STYLE_OPTIONS.garment[pattern.style.garment]} pattern`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}cm" height="${height}cm" viewBox="0 0 ${width} ${height}" font-family="sans-serif" font-size="1.5" fill="#111">`
    + `<title>${title}</title>`
    + '<defs><pattern id="cm" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#e2e2e2" stroke-width="0.06"/></pattern>'
    + '<pattern id="cm5" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="url(#cm)"/><path d="M5 0H0V5" fill="none" stroke="#bbb" stroke-width="0.12"/></pattern></defs>'
    + `<rect width="${width}" height="${height}" fill="#fff"/><rect width="${width}" height="${height}" fill="url(#cm5)"/>`
    + [title, ...PATTERN_NOTES].map((line, i) => `<text x="16" y="${3 + i * 2.4}">${line}</text>`).join('')
    + '<rect id="scale-reference" x="3" y="2" width="10" height="10" fill="none" stroke="#111" stroke-width="0.2"/>'
    + '<text x="8" y="14" text-anchor="middle">10 x 10 cm</text>'
    + `<text x="16" y="14">Print at 100%, then check the square measures 10 cm. Grid: 1 cm, bold every 5 cm. ${seamAllowanceCm ? `Seam allowance: ${seamAllowanceCm} cm (red dashed outer cut line).` : 'No seam allowance.'}</text>`
    + `${pieces.join('')}</svg>`;
}
