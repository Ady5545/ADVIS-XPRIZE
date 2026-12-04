import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MEASUREMENTS, DEFAULT_STYLE, MEASUREMENTS, PATTERN_NOTES, STYLE_OPTIONS,
  cm, draftPattern, pathLength, patternSvg, type Measurements, type Pattern, type Style,
} from './drafting';
import { GarmentPreview } from './GarmentPreview';
import { openTiledPatternPrint } from './print';

const FABRICS = [['Crimson', '#b3143f'], ['Navy', '#2c4a7c'], ['Forest', '#2f6b4f'], ['Ochre', '#c08a2e'], ['Ivory', '#e8e2d0']] as const;
const muted = { color: 'var(--advis-text-muted)' };

/** Picker drawing, drafted from the option itself using the default measurements. */
function Thumbnail({ styleKey, option, style }: { styleKey: keyof Style; option: string; style: Style }) {
  const pattern = draftPattern(
    { ...style, ...(styleKey === 'sleeve' ? { garment: 'top' } : {}), [styleKey]: option } as Style,
    DEFAULT_MEASUREMENTS,
  );
  const piece = pattern.pieces.find((item) => item.id === (styleKey === 'sleeve' ? 'sleeve' : 'front'));
  const viewBox = styleKey === 'neckline' ? '-22 -2 44 30' : styleKey === 'sleeve' ? '-24 -2 48 64' : '-42 -2 84 124';
  return (
    <svg viewBox={viewBox} aria-hidden="true" className="h-14 w-14">
      {piece && <path d={`M${piece.outline.join('L')}Z`} fill="none" stroke="currentColor" strokeWidth={1.4} />}
    </svg>
  );
}

function StylePicker({ style, onChange }: { style: Style; onChange: (style: Style) => void }) {
  const keys = (Object.keys(STYLE_OPTIONS) as Array<keyof Style>).filter((key) =>
    (key !== 'neckline' || style.garment !== 'skirt') && (key !== 'sleeve' || style.garment === 'top'));
  const legends = { garment: 'Garment', neckline: 'Neckline', length: 'Hem length', flare: 'Flare', sleeve: 'Sleeve' };
  return (
    <>
      {keys.map((key) => (
        <fieldset key={key}>
          <legend className="mb-1 font-semibold">{legends[key]}</legend>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(STYLE_OPTIONS[key]).map(([option, label]) => (
              <label
                key={option}
                className="flex min-w-0 cursor-pointer flex-col items-center rounded-lg border-2 p-1 text-center text-xs focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white"
                style={{ borderColor: style[key] === option ? 'var(--advis-red-bright)' : 'var(--advis-border)' }}
              >
                <input
                  type="radio" className="sr-only" name={`pattern-${key}`} value={option} checked={style[key] === option}
                  onChange={() => onChange({ ...style, [key]: option } as Style)}
                />
                <Thumbnail styleKey={key} option={option} style={style} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );
}

function download(pattern: Pattern, svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `advis-pattern-${pattern.style.garment}.svg`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function PatternStudio({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const [fields, setFields] = useState(() => Object.fromEntries(
    Object.entries(DEFAULT_MEASUREMENTS).map(([key, value]) => [key, String(value)]),
  ));
  const [fabric, setFabric] = useState<string>(FABRICS[0][1]);
  const [zoomed, setZoomed] = useState(false);
  const [seamAllowance, setSeamAllowance] = useState('1.5');
  const [printMessage, setPrintMessage] = useState('');

  // A modal <dialog> supplies the focus trap, Escape handling and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const result = useMemo(() => {
    const measurements = Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, value.trim() === '' ? NaN : Number(value)]),
    ) as Measurements;
    try {
      const pattern = draftPattern(style, measurements);
      return {
        pattern,
        svg: patternSvg(pattern, { seamAllowanceCm: Number(seamAllowance) }),
        error: null,
      };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { pattern: null, svg: '', error: error.message };
    }
  }, [style, fields, seamAllowance]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pattern-studio-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      // Keeps the app's window-level shortcuts from acting behind the dialog.
      onKeyDown={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 p-4 sm:p-6"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto max-w-[100rem] space-y-4">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="pattern-studio-title" className="text-xl font-semibold">Pattern Studio</h2>
            <p className="text-sm" style={muted}>Simplified educational block drafting. Not a production sewing pattern.</p>
          </div>
          <button type="button" className="advis-button min-h-11" onClick={onClose}>Close</button>
        </header>
        <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-4">
            <StylePicker style={style} onChange={setStyle} />
            <fieldset>
              <legend className="mb-1 font-semibold">Body measurements (cm)</legend>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(MEASUREMENTS).map(([key, { label, min, max }]) => {
                  const value = Number(fields[key]);
                  const invalid = !(value >= min && value <= max);
                  return (
                    <div key={key} className="flex min-w-0 flex-col justify-end">
                      <label htmlFor={`pattern-${key}`} className="mb-1 text-xs">{label}</label>
                      <input
                        id={`pattern-${key}`} type="number" inputMode="decimal" step="any" min={min} max={max}
                        value={fields[key]} aria-invalid={invalid} aria-describedby={`pattern-${key}-range`}
                        className="advis-field min-h-11 px-3"
                        onChange={(event) => setFields((current) => ({ ...current, [key]: event.target.value }))}
                      />
                      <p id={`pattern-${key}-range`} className="mt-0.5 text-xs" style={invalid ? { color: 'var(--advis-red-bright)' } : muted}>
                        {invalid ? `Enter ${min} to ${max}` : `${min} to ${max}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <section aria-labelledby="pattern-flat-title" className="min-w-0 space-y-2">
            <h3 id="pattern-flat-title" className="font-semibold">Flat pattern pieces</h3>
            {result.pattern ? (
              <>
                <div className="flex flex-wrap items-end gap-2">
                  <button type="button" className="advis-button min-h-11" aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>
                    {zoomed ? 'Fit to width' : 'Zoom in'}
                  </button>
                  <button type="button" className="advis-button advis-button-primary min-h-11" onClick={() => download(result.pattern, result.svg)}>
                    Download SVG
                  </button>
                  <button type="button" className="advis-button min-h-11" onClick={() => setPrintMessage(
                    openTiledPatternPrint(result.svg)
                      ? 'A tiled print document has opened. Choose Print / Save as PDF and keep scale at 100%.'
                      : 'The print window was blocked. Allow popups for this page and try again.',
                  )}>
                    Print / Save tiled PDF
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <label htmlFor="pattern-seam-allowance" className="font-semibold">Seam allowance</label>
                  <select
                    id="pattern-seam-allowance"
                    className="advis-field min-h-11 px-3"
                    value={seamAllowance}
                    onChange={(event) => setSeamAllowance(event.target.value)}
                  >
                    <option value="0">None (0 cm)</option>
                    <option value="1">1 cm</option>
                    <option value="1.5">1.5 cm</option>
                    <option value="2">2 cm</option>
                    <option value="2.5">2.5 cm</option>
                  </select>
                  <span className="text-xs" style={muted}>
                    {Number(seamAllowance) > 0
                      ? 'Black line: stitching line. Red dashed line: cut line.'
                      : 'Black line: stitching line. No seam allowance selected.'}
                  </span>
                </div>
                {printMessage && <p role="status" className="text-xs" style={muted}>{printMessage}</p>}
                <div className="max-h-[70dvh] overflow-auto" tabIndex={0} role="region" aria-label="Pattern drawing, scrollable">
                  <img
                    src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`}
                    alt="Flat pattern pieces on a centimetre grid. Dimensions are listed as text below."
                    className="block max-w-none"
                    style={{ width: zoomed ? '300%' : '100%' }}
                  />
                </div>
                <details className="text-sm">
                  <summary className="min-h-11 cursor-pointer py-2">Dimensions as text</summary>
                  <ul className="space-y-2">
                    {result.pattern.pieces.map((piece) => (
                      <li key={piece.id}>
                        <strong>{piece.name}</strong> ({piece.cut}): {[
                          ...piece.widths.map((width) => width.label),
                          ...Object.entries(piece.seams).map(([name, line]) => `${name} seam ${cm(pathLength(line))}`),
                        ].join(', ')}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2" style={muted}>
                    Ease added (cm): {Object.entries(result.pattern.ease).filter(([, value]) => value > 0).map(([name, value]) => `${name} ${value}`).join(', ')}.
                  </p>
                </details>
              </>
            ) : (
              <p role="alert" className="border-l-2 pl-3 text-sm" style={{ borderColor: 'var(--advis-red-bright)' }}>
                No pattern drawn. {result.error}
              </p>
            )}
            <ul className="list-disc space-y-1 pl-5 text-sm" style={{ color: 'var(--advis-text-secondary)' }}>
              {PATTERN_NOTES.map((note) => <li key={note}>{note}</li>)}
            </ul>
          </section>

          <section aria-labelledby="pattern-3d-title" className="min-w-0 space-y-2">
            <h3 id="pattern-3d-title" className="font-semibold">3D preview</h3>
            {result.pattern
              ? <GarmentPreview pattern={result.pattern} fabric={fabric} />
              : <p className="text-sm" style={muted}>Fix the measurements to see the preview.</p>}
            <fieldset>
              <legend className="mb-1 text-sm">Fabric colour</legend>
              <div className="flex flex-wrap gap-2">
                {FABRICS.map(([name, colour]) => (
                  <button
                    key={colour} type="button" aria-pressed={fabric === colour} className="advis-button min-h-11"
                    style={fabric === colour ? { borderColor: 'var(--advis-red-bright)' } : undefined}
                    onClick={() => setFabric(colour)}
                  >
                    <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: colour }} />
                    {name}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="text-sm" style={muted}>
              Preview from the same drafted outlines. Cloth drape is a simplified gravity simulation below the waist: it does not show fit, stretch or how a particular fabric behaves. Sleeve joins are approximate.
            </p>
          </section>
        </div>
      </div>
    </dialog>
  );
}
