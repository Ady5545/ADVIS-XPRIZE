import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MEASUREMENTS, DEFAULT_STYLE, MEASUREMENTS, PATTERN_NOTES, STYLE_OPTIONS,
  cm, draftPattern, layoutPattern, pathLength, patternSvg, type Measurements, type Pattern, type PatternPiece, type Style,
} from './drafting';
import { GarmentPreview } from './GarmentPreview';
import { openTiledPatternPrint } from './print';
import { FabricMarkerPanel } from './FabricMarkerPanel';
import { DEFAULT_EASE_SCALE, DEFAULT_FABRIC_WIDTH, PATTERN_PROJECT_KEY, PATTERN_PROJECT_LIMIT, PATTERN_LIBRARY_KEY, PATTERN_LIBRARY_LIMIT, parsePatternDesign, serializePatternDesign, parsePatternLibrary, serializePatternLibrary, type PatternDesignProject } from './PatternDesignProject';

import { FABRIC_SWATCHES,type FabricSwatch } from './FabricSwatches';

function readPatternLibrary(){
  const saved=window.localStorage.getItem(PATTERN_LIBRARY_KEY);
  if(saved!==null)return parsePatternLibrary(saved);
  const legacy=window.localStorage.getItem(PATTERN_PROJECT_KEY);
  return legacy?[parsePatternDesign(legacy)]:[];
}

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
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const [fields, setFields] = useState(() => Object.fromEntries(
    Object.entries(DEFAULT_MEASUREMENTS).map(([key, value]) => [key, String(value)]),
  ));
  const [fabric, setFabric] = useState<string>(FABRICS[0][1]);
  const [selectedId, setSelectedId] = useState<PatternPiece['id'] | null>(null);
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

  const result = useMemo(() => {
    const measurements = Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, value.trim() === '' ? NaN : Number(value)]),
    ) as Measurements;
    try {
      const pattern = draftPattern(style, measurements,{easeScale});
      return {
        pattern,
        layout: layoutPattern(pattern),
        svg: patternSvg(pattern, { seamAllowanceCm: Number(seamAllowance) }),
        error: null,
      };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { pattern: null, layout: null, svg: '', error: error.message };
    }
  }, [style, fields, seamAllowance, easeScale]);

  const selected = result.pattern?.pieces.find((piece) => piece.id === selectedId);
  function projectText(){
    if(!result.pattern)throw new RangeError('Fix the drafting errors before saving.');
    return serializePatternDesign({schemaVersion:1,name:designName,style,measurements:result.pattern.measurements,fabric,swatch,
      seamAllowanceCm:Number(seamAllowance),easeScale,fabricWidthCm:Number(fabricWidth)});
  }
  function applyProject(project:PatternDesignProject){
    setDesignName(project.name);setStyle(project.style);
    setFields(Object.fromEntries(Object.entries(project.measurements).map(([k,v])=>[k,String(v)])));
    setFabric(project.fabric);setSwatch(project.swatch);setSeamAllowance(String(project.seamAllowanceCm));setEaseScale(project.easeScale);
    setFabricWidth(String(project.fabricWidthCm));setSelectedId(null);setPrintMessage('');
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
        <section aria-label="Garment design project" className="flex flex-wrap items-end gap-2 rounded-xl border p-3" style={{borderColor:'var(--advis-border)',background:'var(--advis-surface)'}}>
          <label className="min-w-0 flex-1 basis-52 text-sm">Design name<input value={designName} maxLength={80} onChange={e=>setDesignName(e.currentTarget.value)} className="advis-field mt-1 min-h-11 w-full px-3"/></label>
          <button type="button" className="advis-button min-h-11" disabled={!result.pattern} onClick={saveProject}>Save design locally</button>
          <label className="min-w-0 flex-1 basis-44 text-sm">Saved designs
            <select value={savedChoice} onChange={e=>setSavedChoice(e.currentTarget.value)} className="advis-field mt-1 min-h-11 w-full px-2">
              <option value="" disabled>{savedDesigns.length?'Choose a design':'No saved designs'}</option>
              {savedDesigns.map(item=><option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
          </label>
          <button type="button" className="advis-button min-h-11" disabled={!savedChoice} onClick={loadProject}>Open saved design</button>
          <button type="button" className="advis-button min-h-11" disabled={!savedChoice} onClick={removeSavedProject}>Delete saved design</button>
          <button type="button" className="advis-button min-h-11" disabled={!result.pattern} onClick={exportProject}>Export design JSON</button>
          <button type="button" className="advis-button min-h-11" onClick={()=>projectFile.current?.click()}>Import design JSON</button>
          <input ref={projectFile} type="file" accept=".json,application/json" hidden onChange={e=>{const input=e.currentTarget,file=input.files?.[0];input.value='';if(file)void importProject(file);}}/>
          {projectMessage&&<p role="status" className="basis-full text-xs" style={muted}>{projectMessage}</p>}
        </section>
        <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-4">
            <StylePicker style={style} onChange={(next) => {
              if (selectedId === 'sleeve' && (next.garment !== 'top' || next.sleeve === 'none')) setSelectedId(null);
              setStyle(next);
            }} />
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
                        onChange={(event) => { const value=event.currentTarget.value; setFields((current) => ({ ...current, [key]: value })); }}
                      />
                      <p id={`pattern-${key}-range`} className="mt-0.5 text-xs" style={invalid ? { color: 'var(--advis-red-bright)' } : muted}>
                        {invalid ? `Enter ${min} to ${max}` : `${min} to ${max}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="space-y-1">
              <legend className="font-semibold">Garment ease</legend>
              <label className="block text-sm">Ease multiplier <output>{easeScale.toFixed(2)}×</output>
                <input type="range" min=".5" max="2" step=".05" value={easeScale} onChange={e=>setEaseScale(Number(e.currentTarget.value))} className="block w-full accent-cyan-500"/>
              </label>
              <p className="text-xs" style={muted}>Adjusts added wearing ease in the drafted pieces. 1× is the original block; this is not a validated fit assessment.</p>
            </fieldset>
          </div>

          <section aria-labelledby="pattern-flat-title" className="min-w-0 space-y-2">
            <h3 tabIndex={-1} id="pattern-flat-title" className="font-semibold">Flat pattern pieces</h3>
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
                  <span className="text-xs" style={muted}>{seamAllowance === '0' ? 'Black line shows the stitching line.' : 'Black shows the stitching line. Red dashes show the cut line.'}</span>
                </div>
                {printMessage && <p role="status" className="text-xs" style={muted}>{printMessage}</p>}
                <div className="max-h-[70dvh] overflow-auto" tabIndex={0} role="region" aria-label="Pattern drawing, scrollable">
                  <div className="relative" style={{ width: zoomed ? '300%' : '100%' }}>
                    <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`}
                      alt="Drafted pattern pieces on a centimetre grid" className="block h-auto w-full" />
                    <svg viewBox={`0 0 ${result.layout.width} ${result.layout.height}`}
                      className="absolute inset-0 h-full w-full" aria-hidden="true">
                      {result.layout.panels.map(({ piece, offset }) => (
                        <polygon key={piece.id} points={piece.outline.join(' ')}
                          transform={`translate(${offset} ${result.layout.top})`}
                          fill={piece.id === selected?.id ? '#1687a333' : 'transparent'}
                          stroke={piece.id === selected?.id ? '#08718a' : 'none'} strokeWidth={0.45}
                          className="cursor-pointer" onClick={() => setSelectedId(piece.id)} />
                      ))}
                    </svg>
                  </div>
                </div>
                <fieldset className="space-y-1">
                  <legend className="font-semibold text-sm">Inspect a pattern piece</legend>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="advis-button min-h-11" aria-pressed={!selected}
                      onClick={() => setSelectedId(null)}>Whole garment</button>
                    {result.pattern.pieces.map((piece) => (
                      <button key={piece.id} type="button" className="advis-button min-h-11"
                        aria-pressed={selected?.id === piece.id}
                        style={selected?.id === piece.id ? { borderColor: '#25b8cf' } : undefined}
                        onClick={() => setSelectedId(piece.id)}>{piece.name}</button>
                    ))}
                  </div>
                  <p className="text-sm" aria-live="polite">{selected
                    ? `${selected.name} · ${selected.cut} · ${selected.widths.map((width) => width.label).join(' · ')}`
                    : 'Select a piece here, on the drawing, or on the mannequin.'}</p>
                  <button type="button" className="advis-button min-h-11 lg:hidden"
                    onClick={() => showPatternView('pattern-3d-title')}>View on mannequin</button>
                </fieldset>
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
            {result.pattern&&<FabricMarkerPanel pattern={result.pattern} width={fabricWidth} onWidth={setFabricWidth} seam={Number(seamAllowance)}/>}
            <ul className="list-disc space-y-1 pl-5 text-sm" style={{ color: 'var(--advis-text-secondary)' }}>
              {PATTERN_NOTES.map((note) => <li key={note}>{note}</li>)}
            </ul>
          </section>

          <section aria-labelledby="pattern-3d-title" className="min-w-0 space-y-2">
            <h3 tabIndex={-1} id="pattern-3d-title" className="font-semibold">3D preview</h3>
            {result.pattern
              ? <GarmentPreview pattern={result.pattern} fabric={fabric} swatch={swatch} selected={selected?.id ?? null} onSelect={setSelectedId} />
              : <p className="text-sm" style={muted}>Fix the measurements to see the preview.</p>}
            <button type="button" className="advis-button min-h-11 lg:hidden"
              onClick={() => showPatternView('pattern-flat-title')}>View flat pieces</button>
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
            <label className="flex items-center gap-3 text-sm">Custom fabric colour <input type="color" value={fabric} onChange={e=>setFabric(e.currentTarget.value)} className="h-11 w-16 rounded-md border"/><span className="font-mono text-xs">{fabric}</span></label>
            <label className="block text-sm">Fabric appearance
              <select className="advis-field mt-1 min-h-11 w-full px-3" value={swatch} onChange={e=>setSwatch(e.currentTarget.value as FabricSwatch)}>
                {Object.entries(FABRIC_SWATCHES).map(([value,label])=><option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <p className="text-xs" style={muted}>Appearance tiles are visual only; they do not change cloth stiffness, stretch or print matching.</p>
            <p className="text-sm" style={muted}>
              Preview from the same drafted outlines. Cloth drape is a simplified gravity simulation below the waist: it does not show fit, stretch or how a particular fabric behaves. Sleeve joins are approximate.
            </p>
          </section>
        </div>
      </div>
    </dialog>
  );
}
