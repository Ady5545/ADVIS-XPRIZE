import { Box, ChevronLeft, Columns2, Download, FolderOpen, Layers, Printer, Save, Scissors, Shirt, ZoomIn } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MEASUREMENTS, DEFAULT_STYLE, MEASUREMENTS, PATTERN_NOTES, STYLE_OPTIONS,
  cm, draftPattern, layoutPattern, pathLength, patternSvg, type Measurements, type Pattern, type PatternPiece, type Style,
} from './drafting';
import { PatternDrawing } from './PatternDrawing';
import { GarmentPreview } from './GarmentPreview';
import { openTiledPatternPrint } from './print';
import { FabricMarkerPanel } from './FabricMarkerPanel';
import { DEFAULT_EASE_SCALE, DEFAULT_FABRIC_WIDTH, PATTERN_PROJECT_KEY, PATTERN_PROJECT_LIMIT, PATTERN_LIBRARY_KEY, PATTERN_LIBRARY_LIMIT, parsePatternDesign, serializePatternDesign, parsePatternLibrary, serializePatternLibrary, type PatternDesignProject } from './PatternDesignProject';

import { FABRIC_SWATCHES, type FabricSwatch } from './FabricSwatches';
import './pattern-studio.css';

const VIEWS = [
  { id: 'garment', name: '3D garment', icon: Box },
  { id: 'pattern', name: 'Flat pattern', icon: Layers },
  { id: 'split', name: 'Split view', icon: Columns2 },
  { id: 'cutting', name: 'Cutting layout', icon: Scissors },
] as const;
type View = (typeof VIEWS)[number]['id'];
const INSPECTORS = [
  { id: 'fabric', name: 'Fabric' }, { id: 'fit', name: 'Fit' }, { id: 'inspect', name: 'Inspect' }, { id: 'library', name: 'Library' },
] as const;
type Inspector = (typeof INSPECTORS)[number]['id'];

function readPatternLibrary(){
  const saved=window.localStorage.getItem(PATTERN_LIBRARY_KEY);
  if(saved!==null)return parsePatternLibrary(saved);
  const legacy=window.localStorage.getItem(PATTERN_PROJECT_KEY);
  return legacy?[parsePatternDesign(legacy)]:[];
}

const FABRICS = [['Crimson', '#b3143f'], ['Navy', '#2c4a7c'], ['Forest', '#2f6b4f'], ['Ochre', '#c08a2e'], ['Ivory', '#e8e2d0']] as const;
const muted = { color: 'var(--pattern-muted)' };

/** Picker drawing, drafted from the option itself using the default measurements. */
function Thumbnail({ styleKey, option, style }: { styleKey: keyof Style; option: string; style: Style }) {
  const pattern = draftPattern(
    { ...style, ...(styleKey === 'sleeve' ? { garment: 'top' } : {}), [styleKey]: option } as Style,
    DEFAULT_MEASUREMENTS,
  );
  const piece = pattern.pieces.find((item) => item.id === (styleKey === 'sleeve' && option !== 'none' ? 'sleeve' : 'front'));
  const viewBox = styleKey === 'neckline' ? '-23 -2 46 31'
    : styleKey === 'sleeve' && option === 'none' ? '-24 -2 48 46'
    : styleKey === 'sleeve' ? '-26 -2 52 66'
    : styleKey === 'garment' && option === 'top' ? '-35 -2 70 65'
    : styleKey === 'garment' && option === 'skirt' ? '-42 -2 84 82' : '-42 -2 84 124';
  return (
    <svg viewBox={viewBox} aria-hidden="true" className="pattern-thumbnail">
      {piece && <path d={`M${piece.outline.join('L')}Z`} fill="currentColor" fillOpacity={0.1}
        stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth={1.25} strokeLinejoin="round" />}
    </svg>
  );
}

function StylePicker({ style, onChange }: { style: Style; onChange: (style: Style) => void }) {
  const keys = (Object.keys(STYLE_OPTIONS) as Array<keyof Style>).filter((key) =>
    (key !== 'neckline' || style.garment !== 'skirt') && (key !== 'sleeve' || style.garment === 'top'));
  const legends = { garment: 'Garment', neckline: 'Neckline', length: 'Hem length', flare: 'Silhouette flare', sleeve: 'Sleeve' };
  return (
    <>
      {keys.map((key) => (
        <fieldset key={key} className="pattern-style-group">
          <legend>{legends[key]}</legend>
          <div className="pattern-style-options">
            {Object.entries(STYLE_OPTIONS[key]).map(([option, label]) => (
              <label
                key={option}
                className="pattern-style-option" data-selected={style[key] === option}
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

function showPatternView(headingId: string) {
  const heading = document.getElementById(headingId);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: 'start' });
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
  const [view, setView] = useState<View>('garment');
  const [inspector, setInspector] = useState<Inspector>('fabric');
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const [fields, setFields] = useState(() => Object.fromEntries(
    Object.entries(DEFAULT_MEASUREMENTS).map(([key, value]) => [key, String(value)]),
  ));
  const [fabric, setFabric] = useState<string>(FABRICS[0][1]);
  const [selectedId, setSelectedId] = useState<PatternPiece['id'] | null>(null);
  const [isolatePiece, setIsolatePiece] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [seamAllowance, setSeamAllowance] = useState('1.5');
  const [printMessage, setPrintMessage] = useState('');
  const [designName,setDesignName]=useState('Untitled garment');
  const [swatch,setSwatch]=useState<FabricSwatch>('solid');
  const [savedDesigns,setSavedDesigns]=useState<PatternDesignProject[]>(()=>{try{return readPatternLibrary();}catch{return [];}});
  const [savedChoice,setSavedChoice]=useState(()=>savedDesigns[0]?.name??'');
  const [easeScale,setEaseScale]=useState(DEFAULT_EASE_SCALE);
  const [fabricWidth,setFabricWidth]=useState(String(DEFAULT_FABRIC_WIDTH));
  const [projectMessage,setProjectMessage]=useState('');
  const projectFile=useRef<HTMLInputElement>(null);
  const importGeneration=useRef(0);
  useEffect(()=>()=>{importGeneration.current++;},[]);

  // A modal <dialog> supplies the focus trap, Escape handling and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const draft = useMemo(() => {
    const measurements = Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, value.trim() === '' ? NaN : Number(value)]),
    ) as Measurements;
    try {
      const pattern = draftPattern(style, measurements,{easeScale});
      return {
        pattern,
        layout: layoutPattern(pattern),
        error: null,
      };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { pattern: null, layout: null, error: error.message };
    }
  }, [style, fields, easeScale]);

  const exportSvg = (pattern: Pattern) => patternSvg(pattern, { seamAllowanceCm: Number(seamAllowance) });
  const selected = draft.pattern?.pieces.find((piece) => piece.id === selectedId);
  const isolated = Boolean(isolatePiece && selected);
  function selectPiece(piece: PatternPiece['id'] | null) {
    setSelectedId(piece);
    if (piece === null) setIsolatePiece(false);
  }
  function projectText(){
    if(!draft.pattern)throw new RangeError('Fix the drafting errors before saving.');
    return serializePatternDesign({schemaVersion:1,name:designName,style,measurements:draft.pattern.measurements,fabric,swatch,
      seamAllowanceCm:Number(seamAllowance),easeScale,fabricWidthCm:Number(fabricWidth)});
  }
  function applyProject(project:PatternDesignProject){
    setDesignName(project.name);setStyle(project.style);
    setFields(Object.fromEntries(Object.entries(project.measurements).map(([k,v])=>[k,String(v)])));
    setFabric(project.fabric);setSwatch(project.swatch);setSeamAllowance(String(project.seamAllowanceCm));setEaseScale(project.easeScale);
    setFabricWidth(String(project.fabricWidthCm));selectPiece(null);setPrintMessage('');
    setProjectMessage('Loaded design: '+project.name);
  }
  const report=(error:unknown)=>setProjectMessage(error instanceof Error?error.message:'Design operation failed.');
  const saveProject=()=>{
    try{
      const project=parsePatternDesign(projectText()),existing=readPatternLibrary();
      const index=existing.findIndex(item=>item.name.toLowerCase()===project.name.toLowerCase());
      if(index>=0&&!window.confirm('Replace the saved design "'+existing[index].name+'"?'))return;
      if(index<0&&existing.length>=PATTERN_LIBRARY_LIMIT)throw new RangeError('The local collection is full. Export a design and delete it before saving another.');
      const next=index<0?[...existing,project]:existing.map((item,i)=>i===index?project:item);
      window.localStorage.setItem(PATTERN_LIBRARY_KEY,serializePatternLibrary(next));
      setSavedDesigns(next);setSavedChoice(project.name);setProjectMessage('Saved locally in this browser. Export JSON for a portable copy.');
    }catch(e){report(e);}
  };
  const loadProject=()=>{
    try{
      const projects=readPatternLibrary();
      const project=projects.find(item=>item.name===savedChoice);
      if(!project)throw new RangeError('Choose a saved design first.');
      if(window.confirm('Replace the current design with the saved design?')){importGeneration.current++;applyProject(project);}
    }catch(e){report(e);}
  };
  const removeSavedProject=()=>{
    try{
      const projects=readPatternLibrary();
      if(!projects.some(item=>item.name===savedChoice))throw new RangeError('Choose a saved design first.');
      if(!window.confirm('Delete saved design "'+savedChoice+'"? The open design is unchanged.'))return;
      const next=projects.filter(item=>item.name!==savedChoice);
      window.localStorage.setItem(PATTERN_LIBRARY_KEY,serializePatternLibrary(next));
      setSavedDesigns(next);setSavedChoice(next[0]?.name??'');setProjectMessage('Removed the saved copy. The open design is unchanged.');
    }catch(e){report(e);}
  };
  const exportProject=()=>{
    try{
      const url=URL.createObjectURL(new Blob([projectText()],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='advis-garment-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);
      setProjectMessage('Design exported.');
    }catch(e){report(e);}
  };
  const importProject=async(file:File)=>{
    const generation=++importGeneration.current;
    try{
      if(file.size>PATTERN_PROJECT_LIMIT)throw new RangeError('Pattern project exceeds the 16 KB import limit.');
      const project=parsePatternDesign(await file.text());
      if(importGeneration.current!==generation)return;
      if(window.confirm('Replace the current design with the imported design?'))applyProject(project);
    }catch(e){if(importGeneration.current===generation)report(e);}
  };
  const garmentName = STYLE_OPTIONS.garment[style.garment];
  const hasGarment = view === 'garment' || view === 'split';
  const hasDrawing = view === 'pattern' || view === 'split';

  function openView(next: View, headingId: string) {
    setView(next);
    requestAnimationFrame(() => showPatternView(headingId));
  }

  function openInspector(next: Inspector) {
    setInspector(next);
    requestAnimationFrame(() => showPatternView('pattern-inspector-title'));
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="pattern-studio-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => event.stopPropagation()} className="pattern-studio">
      <header className="pattern-topbar">
        <div className="pattern-identity">
          <Shirt aria-hidden="true" className="pattern-app-icon" />
          <div>
            <p className="pattern-brand">ADVIS / Workstations</p>
            <h2 id="pattern-studio-title">Pattern Studio</h2>
          </div>
        </div>
        <label className="pattern-project-name">
          <span className="sr-only">Design name</span>
          <input value={designName} maxLength={80} onChange={(event) => setDesignName(event.currentTarget.value)}
            className="advis-field" />
        </label>
        <div className="pattern-project-actions">
          <button type="button" className="advis-button" aria-label="Open design library" onClick={() => openInspector('library')}>
            <FolderOpen aria-hidden="true" /> Library
          </button>
          <button type="button" className="advis-button pattern-primary" aria-label="Save design locally"
            disabled={!draft.pattern} onClick={saveProject}>
            <Save aria-hidden="true" /> Save
          </button>
          <button type="button" className="advis-button pattern-close" aria-label="Close" onClick={onClose}>
            <ChevronLeft aria-hidden="true" /> <span>ADVIS</span>
          </button>
        </div>
      </header>

      {projectMessage && <p role="status" className="pattern-project-message">{projectMessage}</p>}

      <div className="pattern-workbench">
        <nav className="pattern-mobile-rail" aria-label="Studio tools">
          <button type="button" className="advis-button" onClick={() => showPatternView('pattern-styles-title')}>Style choices</button>
          <button type="button" className="advis-button" onClick={() => openInspector('fabric')}>Fabric</button>
          <button type="button" className="advis-button" onClick={() => openInspector('fit')}>Measurements</button>
        </nav>
        <section className="pattern-styles pattern-rail" aria-labelledby="pattern-styles-title">
          <div className="pattern-rail-header pattern-rail-heading">
            <div><h3 tabIndex={-1} id="pattern-styles-title">Style library</h3><p>{garmentName}</p></div>
            <button type="button" className="advis-button pattern-mobile-jump" onClick={() => showPatternView('pattern-canvas-title')}>Back to canvas</button>
          </div>
          <StylePicker style={style} onChange={(next) => {
            if (selectedId === 'sleeve' && (next.garment !== 'top' || next.sleeve === 'none')) selectPiece(null);
            setStyle(next);
          }} />
        </section>

        <main className="pattern-workspace" aria-label="Garment design canvas">
          <nav className="pattern-viewbar" id="pattern-canvas-title" tabIndex={-1} aria-label="Canvas views">
            {VIEWS.map(({ id, name, icon: Icon }) =>
              <button type="button" key={id} aria-pressed={view === id} autoFocus={id === 'garment'} onClick={() => setView(id)}>
                <Icon aria-hidden="true" /> <span>{name}</span>
              </button>
            )}
          </nav>

          <div className="pattern-canvas" data-view={view}>
            <section aria-labelledby="pattern-3d-title" className="pattern-view pattern-garment-view" hidden={!hasGarment}>
              <header className="pattern-view-header">
                <h3 tabIndex={-1} id="pattern-3d-title">3D preview</h3>
                <span>{garmentName}</span>
              </header>
              {draft.pattern
                ? <GarmentPreview pattern={draft.pattern} fabric={fabric} swatch={swatch} selected={selected?.id ?? null} onSelect={selectPiece} active={hasGarment} isolated={isolated} showForm={showForm} />
                : <div className="pattern-empty">Correct the body measurements to see the preview.</div>}
            </section>

            <section aria-labelledby="pattern-flat-title" className="pattern-view pattern-drawing-view" hidden={!hasDrawing}>
              <header className="pattern-view-header">
                <h3 tabIndex={-1} id="pattern-flat-title">Flat pattern pieces</h3>
                {draft.pattern && <button type="button" className="advis-button pattern-icon-button"
                  aria-label={zoomed ? 'Fit to width' : 'Zoom in'} aria-pressed={zoomed}
                  onClick={() => setZoomed((value) => !value)}><ZoomIn aria-hidden="true" /></button>}
              </header>
              {draft.pattern ? (
                <>
                  <div className="pattern-paper" data-zoomed={zoomed} tabIndex={0} role="region" aria-label="Pattern drawing, scrollable">
                    <div className="pattern-sheet">
                      <PatternDrawing layout={draft.layout} seam={Number(seamAllowance)}
                        selected={selected?.id ?? null} onSelect={selectPiece}
                        isolated={isolated} showGrid={showGrid} showDimensions={showDimensions} />
                    </div>
                  </div>
                  <p className="pattern-paper-legend">{seamAllowance === '0' ? 'Solid line: stitching. No seam allowance.' : 'Solid line: stitching. Red dashes: cut line.'}</p>
                </>
              ) : <div className="pattern-empty">Correct the body measurements to see the draft.</div>}
            </section>

            {view === 'cutting' && (draft.pattern
              ? <FabricMarkerPanel pattern={draft.pattern} width={fabricWidth} onWidth={setFabricWidth} seam={Number(seamAllowance)} />
              : <div className="pattern-empty">Correct the body measurements to lay out the pieces.</div>)}
          </div>

          {draft.pattern && (
            <footer className="pattern-canvas-footer">
              {view === 'cutting' || hasDrawing ? <div className="pattern-export">
                <label htmlFor="pattern-seam-allowance">Seam allowance</label>
                <select id="pattern-seam-allowance" className="advis-field" value={seamAllowance}
                  onChange={(event) => setSeamAllowance(event.currentTarget.value)}>
                  <option value="0">None (0 cm)</option>
                  <option value="1">1 cm</option>
                  <option value="1.5">1.5 cm</option>
                  <option value="2">2 cm</option>
                  <option value="2.5">2.5 cm</option>
                </select>
                {hasDrawing && (
                  <>
                    <button type="button" className="advis-button" onClick={() => download(draft.pattern, exportSvg(draft.pattern))}>
                      <Download aria-hidden="true" /> Download SVG
                    </button>
                    <button type="button" className="advis-button" onClick={() => setPrintMessage(
                      openTiledPatternPrint(exportSvg(draft.pattern))
                        ? 'A tiled print document has opened. Choose Print / Save as PDF and keep scale at 100%.'
                        : 'The print window was blocked. Allow popups for this page and try again.',
                    )}><Printer aria-hidden="true" /> Print / Save tiled PDF</button>
                    {printMessage && <p role="status" className="pattern-print-message">{printMessage}</p>}
                  </>
                )}
              </div> : null}
              {view !== 'cutting' && <div className="pattern-piece-tools">
                <fieldset>
                  <legend className="sr-only">Inspect a pattern piece</legend>
                  <button type="button" className="advis-button" aria-pressed={!selected} onClick={() => selectPiece(null)}>Whole garment</button>
                  {draft.pattern.pieces.map((piece) =>
                    <button key={piece.id} type="button" className="advis-button" aria-pressed={selected?.id === piece.id}
                      onClick={() => selectPiece(piece.id)}>{piece.name}</button>
                  )}
                </fieldset>
                {hasGarment && !hasDrawing && <button type="button" className="advis-button pattern-mobile-jump"
                  onClick={() => openView('pattern', 'pattern-flat-title')}>View flat pieces</button>}
                {hasDrawing && !hasGarment && <button type="button" className="advis-button pattern-mobile-jump"
                  onClick={() => openView('garment', 'pattern-3d-title')}>View on mannequin</button>}
                {selected && <p className="pattern-piece-reading" aria-live="polite">
                  {selected.name} · {selected.cut} · {selected.widths.map((width) => width.label).join(' · ')}
                </p>}
              </div>}
                <details className="pattern-dimensions">
                  <summary className="min-h-11 cursor-pointer py-2">Dimensions as text</summary>
                  <ul className="space-y-2">
                    {draft.pattern.pieces.map((piece) => (
                      <li key={piece.id}>
                        <strong>{piece.name}</strong> ({piece.cut}): {[
                          ...piece.widths.map((width) => width.label),
                          ...Object.entries(piece.seams).map(([name, line]) => `${name} seam ${cm(pathLength(line))}`),
                        ].join(', ')}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2" style={muted}>
                    Ease added (cm): {Object.entries(draft.pattern.ease).filter(([, value]) => value > 0).map(([name, value]) => `${name} ${value}`).join(', ')}.
                  </p>
                </details>

            </footer>
          )}
        </main>

        <aside className="pattern-rail pattern-inspector" aria-labelledby="pattern-inspector-title">
          <div className="pattern-rail-header pattern-rail-heading">
            <h3 tabIndex={-1} id="pattern-inspector-title">Properties</h3>
            <button type="button" className="advis-button pattern-mobile-jump" onClick={() => showPatternView('pattern-canvas-title')}>Back to canvas</button>
          </div>
          <nav className="pattern-inspector-nav" aria-label="Garment properties">
            {INSPECTORS.map(({ id, name }) => (
              <button type="button" key={id} aria-pressed={inspector === id} onClick={() => setInspector(id)}>{name}</button>
            ))}
          </nav>
          {draft.error && <p role="alert" className="pattern-error">{draft.error}
            {inspector !== 'fit' && <button type="button" className="advis-button" onClick={() => setInspector('fit')}>Edit measurements</button>}
          </p>}
          <div className="pattern-inspector-body">
            {inspector === 'inspect' && (
              <section className="pattern-inspection" aria-label="Draft inspection">
                <fieldset>
                  <legend className="pattern-inspector-label">Display layers</legend>
                  <label><input type="checkbox" checked={showGrid} onChange={(event) => setShowGrid(event.currentTarget.checked)} /> Centimetre grid</label>
                  <label><input type="checkbox" checked={showDimensions} onChange={(event) => setShowDimensions(event.currentTarget.checked)} /> Draft dimensions</label>
                  <label><input type="checkbox" checked={showForm} onChange={(event) => setShowForm(event.currentTarget.checked)} /> Dress form</label>
                </fieldset>
                <fieldset>
                  <legend className="pattern-inspector-label">Pattern piece</legend>
                  <select className="advis-field" aria-label="Pattern piece" value={selected?.id ?? ''}
                    onChange={(event) => selectPiece(draft.pattern?.pieces.find((piece) => piece.id === event.currentTarget.value)?.id ?? null)}>
                    <option value="">Whole garment</option>
                    {draft.pattern?.pieces.map((piece) => <option key={piece.id} value={piece.id}>{piece.name}</option>)}
                  </select>
                  <button type="button" className="advis-button" disabled={!selected} aria-pressed={isolated}
                    onClick={() => setIsolatePiece((value) => !value)}>Isolate piece</button>
                </fieldset>
                {selected && (
                  <dl>
                    {selected.widths.map(({ label, from, to }) => (
                      <div key={label}><dt>{label.replace(/ [\d.]+ cm$/, '')}</dt><dd>{cm(to - from)}</dd></div>
                    ))}
                    {Object.entries(selected.seams).map(([name, line]) => (
                      <div key={name}><dt>{name.replace(/([A-Z])/g, ' $1').toLowerCase()} seam</dt><dd>{cm(pathLength(line))}</dd></div>
                    ))}
                  </dl>
                )}
              </section>
            )}
            {inspector === 'fabric' && <>
              <fieldset>
                <legend className="pattern-inspector-label">Fabric colour</legend>
                <div className="pattern-colours">
                  {FABRICS.map(([name, colour]) => (
                    <button key={colour} type="button" aria-label={name} aria-pressed={fabric === colour} title={name}
                      onClick={() => setFabric(colour)}><span style={{ backgroundColor: colour }} /></button>
                  ))}
                </div>
              </fieldset>
              <label className="pattern-custom-colour">Custom fabric colour
                <input type="color" value={fabric} onChange={(event) => setFabric(event.currentTarget.value)} />
                <span aria-hidden="true">{fabric}</span>
              </label>
              <label className="pattern-inspector-label" htmlFor="pattern-fabric-appearance">Fabric appearance</label>
              <select id="pattern-fabric-appearance" className="advis-field pattern-swatch-select" value={swatch}
                onChange={(event) => setSwatch(event.currentTarget.value as FabricSwatch)}>
                {Object.entries(FABRIC_SWATCHES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <div aria-hidden="true" className="pattern-fabric-sample" data-swatch={swatch} style={{ backgroundColor: fabric }} />
              <p className="pattern-help">Colour and texture affect the preview only.</p>
              <button type="button" className="advis-button pattern-fit-link" onClick={() => setInspector('fit')}>Edit body measurements</button>
            </>}
            {inspector === 'fit' && <>
            <fieldset>
              <legend className="pattern-inspector-label">Body measurements (cm)</legend>
              <div className="pattern-measurements">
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
                        onChange={(event) => { const value=event.currentTarget.value; setFields((current) => ({ ...current, [key]: value })); }}
                      />
                      <p id={`pattern-${key}-range`} className="mt-0.5 text-xs" style={invalid ? { color: 'var(--pattern-danger)' } : muted}>
                        {invalid ? `Enter ${min} to ${max}` : `${min} to ${max}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="pattern-ease">
              <legend className="pattern-inspector-label">Garment ease</legend>
              <label className="block text-sm">Ease multiplier <output>{easeScale.toFixed(2)}×</output>
                <input type="range" min=".5" max="2" step=".05" value={easeScale} onChange={e=>setEaseScale(Number(e.currentTarget.value))} className="block w-full"/>
              </label>
              <p className="text-xs" style={muted}>Scales the wearing ease added to the draft. The original block uses 1×.</p>
            </fieldset>
            </>}
            {inspector === 'library' && (
              <section aria-label="Garment design project" className="pattern-library">
                <label htmlFor="pattern-saved-designs">Saved designs</label>
                <select id="pattern-saved-designs" value={savedChoice}
                  onChange={(event) => setSavedChoice(event.currentTarget.value)} className="advis-field">
                  <option value="" disabled>{savedDesigns.length ? 'Choose a design' : 'No saved designs'}</option>
                  {savedDesigns.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
                </select>
                <button type="button" className="advis-button" disabled={!savedChoice} onClick={loadProject}>Open saved design</button>
                <button type="button" className="advis-button" disabled={!savedChoice} onClick={removeSavedProject}>Delete saved design</button>
                <button type="button" className="advis-button" disabled={!draft.pattern} onClick={exportProject}>Export design JSON</button>
                <button type="button" className="advis-button" onClick={() => projectFile.current?.click()}>Import design JSON</button>
                <input ref={projectFile} type="file" accept=".json,application/json" hidden onChange={(event) => {
                  const input = event.currentTarget;
                  const file = input.files?.[0];
                  input.value = '';
                  if (file) void importProject(file);
                }} />
              </section>
            )}
          </div>
          <details className="pattern-method">
            <summary>Drafting &amp; fit limits</summary>
            <ul>{PATTERN_NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
            <p>The garment preview uses a simplified drape below the waist with approximate sleeve joins.</p>
          </details>
        </aside>
      </div>
      <footer className="pattern-statusbar">
        <span>Educational draft · Make a test garment before cutting final fabric.</span>
        <span>{draft.pattern ? `${draft.pattern.pieces.length} draft pieces · cm` : 'Draft needs valid measurements'}</span>
      </footer>
    </dialog>
  );
}
