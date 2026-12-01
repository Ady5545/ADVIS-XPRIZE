import type { Point } from './drafting';

/** Geometric offset of a closed outline. Positive values expand away from the garment. */
export function offsetPolygon(points: Point[], distanceCm: number): Point[] {
  if (!Number.isFinite(distanceCm) || distanceCm < 0) {
    throw new RangeError('Seam allowance must be a finite, non-negative distance.');
  }
  if (distanceCm === 0) return points.map(([x, y]) => [x, y]);
  if (points.length < 3) throw new RangeError('A pattern outline needs at least three points.');

  const area = points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point[0] * next[1] - next[0] * point[1];
  }, 0) / 2;
  if (Math.abs(area) < 1e-8) throw new RangeError('Cannot offset a degenerate pattern outline.');
  const orientation = area > 0 ? 1 : -1;
  const normals: Point[] = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const dx = next[0] - point[0];
    const dy = next[1] - point[1];
    const length = Math.hypot(dx, dy);
    if (length < 1e-8) throw new RangeError('Pattern outline contains a zero-length edge.');
    return [orientation * dy / length, orientation * -dx / length];
  });

  return points.map((point, index) => {
    const previousNormal = normals[(index + points.length - 1) % points.length];
    const nextNormal = normals[index];
    let x = previousNormal[0] + nextNormal[0];
    let y = previousNormal[1] + nextNormal[1];
    const magnitude = Math.hypot(x, y);
    if (magnitude < 1e-8) return [
      point[0] + nextNormal[0] * distanceCm,
      point[1] + nextNormal[1] * distanceCm,
    ];
    x /= magnitude;
    y /= magnitude;
    const projection = x * nextNormal[0] + y * nextNormal[1];
    // A bounded miter avoids enormous spikes at acute or self-intersecting corners.
    const miter = Math.min(distanceCm / Math.max(0.25, projection), distanceCm * 4);
    return [point[0] + x * miter, point[1] + y * miter] as Point;
  });
}

export interface PatternPrintTile {
  index: number;
  row: number;
  column: number;
  x: number;
  y: number;
}

export interface PatternPrintLayout {
  pageWidthCm: number;
  pageHeightCm: number;
  contentWidthCm: number;
  contentHeightCm: number;
  overlapCm: number;
  columns: number;
  rows: number;
  tiles: PatternPrintTile[];
}

/** A4/Letter-size poster tiling with a 1 cm overlap for alignment and trimming. */
export function calculatePatternPrintLayout(
  designWidthCm: number,
  designHeightCm: number,
  pageWidthCm = 21,
  pageHeightCm = 29.7,
  marginCm = 1,
  overlapCm = 1,
): PatternPrintLayout {
  const values = [designWidthCm, designHeightCm, pageWidthCm, pageHeightCm, marginCm, overlapCm];
  if (!values.every(Number.isFinite) || designWidthCm <= 0 || designHeightCm <= 0 ||
      pageWidthCm <= 2 * marginCm || pageHeightCm <= 2 * marginCm + 1 ||
      marginCm < 0 || overlapCm < 0 || overlapCm >= pageWidthCm - 2 * marginCm ||
      overlapCm >= pageHeightCm - 2 * marginCm - 1) {
    throw new RangeError('The pattern or printer page dimensions are invalid.');
  }

  const contentWidthCm = pageWidthCm - 2 * marginCm;
  const contentHeightCm = pageHeightCm - 2 * marginCm - 1;
  const strideX = contentWidthCm - overlapCm;
  const strideY = contentHeightCm - overlapCm;
  const columns = Math.max(1, Math.ceil(Math.max(0, designWidthCm - overlapCm) / strideX));
  const rows = Math.max(1, Math.ceil(Math.max(0, designHeightCm - overlapCm) / strideY));
  const tiles = Array.from({ length: rows * columns }, (_, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    return { index: index + 1, row, column, x: column * strideX, y: row * strideY };
  });
  return { pageWidthCm, pageHeightCm, contentWidthCm, contentHeightCm, overlapCm, columns, rows, tiles };
}

/**
 * Build a multi-page printable HTML document. Each page clips the same true-scale SVG to a
 * separate physical A4 sheet; the browser's Print dialog can save it as a tiled PDF at 100%.
 */
export function tiledPatternPrintHtml(
  svg: string,
  pageWidthCm = 21,
  pageHeightCm = 29.7,
): string {
  const match = /^<svg\\b[^>]*\\bwidth="([\\d.]+)cm"[^>]*\\bheight="([\\d.]+)cm"[^>]*>([\\s\\S]*)<\\/svg>$/.exec(svg);
  if (!match) throw new RangeError('The pattern SVG is not in the expected format.');
  const designWidthCm = Number(match[1]);
  const designHeightCm = Number(match[2]);
  const innerSvg = match[3];
  const layout = calculatePatternPrintLayout(designWidthCm, designHeightCm, pageWidthCm, pageHeightCm);
  const widthMm = layout.contentWidthCm * 10;
  const heightMm = layout.contentHeightCm * 10;

  const pages = layout.tiles.map((tile) => {
    const registration = [
      tile.column > 0 ? `<path d="M${(tile.x + layout.overlapCm / 2).toFixed(2)} 0v${layout.contentHeightCm}" stroke="#c02654" stroke-width="0.08" stroke-dasharray="0.5 0.5"/>` : '',
      tile.row > 0 ? `<path d="M0 ${(tile.y + layout.overlapCm / 2).toFixed(2)}h${layout.contentWidthCm}" stroke="#c02654" stroke-width="0.08" stroke-dasharray="0.5 0.5"/>` : '',
      tile.column > 0 ? `<path d="M${(tile.x + layout.overlapCm / 2 - 0.2).toFixed(2)} 0h0.4M${(tile.x + layout.overlapCm / 2).toFixed(2)} -0.2v0.4" stroke="#c02654" stroke-width="0.15"/>` : '',
      tile.row > 0 ? `<path d="M0 ${(tile.y + layout.overlapCm / 2).toFixed(2)}h0.4M-0.2 ${(tile.y + layout.overlapCm / 2).toFixed(2)}v0.4" stroke="#c02654" stroke-width="0.15"/>` : '',
    ].join('');
    return `<section class="page">
      <svg class="tile" xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm"
        viewBox="${tile.x} ${tile.y} ${layout.contentWidthCm} ${layout.contentHeightCm}">
        ${innerSvg}
        <g fill="none" stroke="#c02654" stroke-width="0.15">${registration}</g>
      </svg>
      <footer>ADVIS Pattern Studio · Tile ${tile.index} of ${layout.tiles.length} · Row ${tile.row + 1}, column ${tile.column + 1} · 1 cm overlap · Print at 100%</footer>
    </section>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ADVIS tiled sewing pattern</title>
<style>
@page { size: ${pageWidthCm * 10}mm ${pageHeightCm * 10}mm; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; font-family: Arial, sans-serif; color: #171717; }
.toolbar { position: sticky; top: 0; z-index: 2; padding: 12px 16px; background: #fff; border-bottom: 1px solid #aaa; }
.toolbar button { min-height: 44px; padding: 8px 18px; font-size: 15px; }
.toolbar p { margin: 8px 0 0; font-size: 13px; }
.page { width: ${pageWidthCm * 10}mm; height: ${pageHeightCm * 10}mm; padding: 10mm; display: flex; flex-direction: column; break-after: page; page-break-after: always; overflow: hidden; background: white; }
.tile { display: block; width: ${widthMm}mm; height: ${heightMm}mm; flex: none; }
footer { height: 10mm; padding-top: 2mm; font-size: 8pt; color: #333; }
@media screen { body { background: #ddd; } .page { margin: 12px auto; box-shadow: 0 2px 10px #777; } }
@media print { .toolbar { display: none; } .page { margin: 0; box-shadow: none; } }
</style>
</head>
<body>
<div class="toolbar">
  <button type="button" onclick="window.print()">Print / Save as PDF</button>
  <p>${layout.tiles.length} A4 pages · ${layout.columns} column(s) × ${layout.rows} row(s) · 1 cm overlap. In the print dialog choose A4, 100% scale and no browser-added headers/footers. Check the 10 × 10 cm square before cutting.</p>
</div>
${pages}
</body>
</html>`;
}

/** Opens a dedicated print document from a user click; returns false if popups are blocked. */
export function openTiledPatternPrint(svg: string): boolean {
  if (typeof window === 'undefined') return false;
  const printWindow = window.open('', '_blank');
  if (!printWindow) return false;
  printWindow.document.open();
  printWindow.document.write(tiledPatternPrintHtml(svg));
  printWindow.document.close();
  return true;
}
