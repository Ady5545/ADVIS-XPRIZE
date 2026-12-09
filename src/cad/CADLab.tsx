import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Cuboid, Ruler, Database, AlertTriangle, CheckCircle2, Loader2, Expand, Minimize2 } from 'lucide-react';
import { CadModelCanvas } from './CadModelCanvas';
import { CadModelComparisonView } from './CadModelComparisonView';
import { CadVirtualExperimentPanel } from './CadVirtualExperimentPanel';
import { importCadFile } from './CadKernelService';
import { createCadImportGate } from './CadImportLifecycle';
import type { CadImportProgress, CadModelData } from './CadTypes';
import './cad-lab.css';

export function CADLab() {
  const [model, setModel] = useState<CadModelData | null>(null);
  const [comparisonModel, setComparisonModel] = useState<CadModelData | null>(null);
  const [comparisonProgress, setComparisonProgress] = useState<CadImportProgress | null>(null);
  const [comparisonError, setComparisonError] = useState<string | null>(null);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [experimentOpen, setExperimentOpen] = useState(false);
  const [progress, setProgress] = useState<CadImportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [linearDeflection, setLinearDeflection] = useState(0.05);
  const [sectionEnabled, setSectionEnabled] = useState(false);
  const [sectionOffset, setSectionOffset] = useState(0);
  const [sectionAxis, setSectionAxis] = useState<'x' | 'y' | 'z'>('x');
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [importGate] = useState(createCadImportGate);
  const [sourceImporting, setSourceImporting] = useState(false);

  useEffect(() => () => importGate.invalidateAll(), [importGate]);

  const load = useCallback(async (file?: File, deflection = linearDeflection) => {
    if (!file) return;
    const isCurrent = importGate.startSource();
    setError(null);
    setProgress(null);
    setSourceImporting(true);
    setComparisonProgress(null);
    setComparisonError(null);
    try {
      const data = await importCadFile(file, (next) => { if (isCurrent()) setProgress(next); }, { linearDeflection: deflection, angularDeflection: 0.22 });
      if (!isCurrent()) return;
      importGate.invalidateComparison();
      setComparisonModel(null);
      setComparisonProgress(null);
      setComparisonError(null);
      setComparisonOpen(false);
      setExperimentOpen(false);
      setModel(data);
    } catch (e) {
      if (!isCurrent()) return;
      setError(e instanceof Error ? e.message : 'CAD import failed.');
      setProgress(null);
    } finally {
      if (isCurrent()) setSourceImporting(false);
    }
  }, [importGate, linearDeflection]);

  const loadComparison = useCallback(async (file?: File) => {
    if (!file || sourceImporting) return;
    const isCurrent = importGate.startComparison();
    setComparisonError(null);
    setComparisonProgress(null);
    try {
      const data = await importCadFile(file, (next) => { if (isCurrent()) setComparisonProgress(next); }, { linearDeflection, angularDeflection: 0.22 });
      if (!isCurrent()) return;
      setComparisonModel(data);
      setComparisonOpen(true);
      setExperimentOpen(false);
    } catch (cause) {
      if (!isCurrent()) return;
      setComparisonError(cause instanceof Error ? cause.message : 'Comparison model import failed.');
      setComparisonProgress(null);
    }
  }, [importGate, linearDeflection, sourceImporting]);

  const reloadAtAccuracy = () => {
    const fileName = model?.name;
    if (!fileName || !model) return;
    setError('Resolution controls are applied when the source CAD file is imported again; the source file is intentionally not retained by this viewer.');
  };

  const isCadFormat = model ? ['STEP', 'STP', 'BREP'].includes(model.format) : false;
  const isFullscreen = fullscreen || fullscreenFallback;

  // The browser owns native fullscreen: the state mirrors document.fullscreenElement
  // and is never set from a request/exit promise. Those promises can settle after a
  // later fullscreenchange (the exit event can precede a slow request's resolution),
  // and applying their stale outcome would leave the workspace stuck in fullscreen.
  const syncFullscreen = useCallback(() => {
    const active = document.fullscreenElement === workspaceRef.current;
    setFullscreen(active);
    if (active) setFullscreenFallback(false);
  }, []);

  useEffect(() => {
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, [syncFullscreen]);

  const exitFullscreen = useCallback(async () => {
    if (document.fullscreenElement && document.fullscreenElement === workspaceRef.current) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        console.error('CAD workspace fullscreen exit failed', error);
      }
    }
    setFullscreenFallback(false);
    syncFullscreen();
  }, [syncFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      void exitFullscreen();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullscreen, exitFullscreen]);

  const enterFullscreen = useCallback(async () => {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    try {
      if (document.fullscreenElement) return;
      if (typeof workspace.requestFullscreen === 'function') {
        await workspace.requestFullscreen({ navigationUI: 'hide' });
        syncFullscreen();
      } else {
        setFullscreenFallback(true);
      }
    } catch (error) {
      console.error('CAD workspace fullscreen request failed', error);
      setFullscreenFallback(true);
    }
  }, [syncFullscreen]);

  return (
    <div
      ref={workspaceRef}
      data-cad-workspace="true"
      data-fullscreen={String(isFullscreen)}
      data-cad-fullscreen-mode={fullscreenFallback ? 'fallback' : fullscreen ? 'native' : 'normal'}
      aria-label="CAD model workspace"
      className={`${isFullscreen
        ? 'cad-spatial-workspace flex h-[100dvh] w-screen min-h-0 flex-col gap-3 overflow-hidden bg-[#08090c] p-3 text-white md:p-4'
        : 'cad-spatial-workspace flex h-full w-full min-h-0 flex-col gap-4'} cad-reference-lab`}
      style={fullscreenFallback ? { position: 'fixed', inset: 0, zIndex: 10000, width: '100vw', height: '100dvh' } : undefined}
    >
      <div data-cad-lab-header className={`flex shrink-0 items-start justify-between gap-3 border-b pb-3 ${isFullscreen ? 'border-rose-400/20' : 'border-blue-200/20'}`}>
        <div>
          <h3 className={`font-bold tracking-wider text-base flex items-center gap-2 ${isFullscreen ? 'text-rose-100' : 'text-blue-700'}`}>
            <Cuboid size={19} />
            CAD REFERENCE LAB
          </h3>
          <p className={`text-xs font-mono mt-1 ${isFullscreen ? 'text-slate-400' : 'text-blue-700'}`}>
            Import and inspect common 3D models locally. STEP/BREP retain exact CAD-kernel processing; mesh formats are visual references.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" onClick={isFullscreen ? exitFullscreen : enterFullscreen} aria-label={isFullscreen ? 'Exit full screen' : 'Open full screen'} title={isFullscreen ? 'Exit full screen' : 'Open full screen'} aria-pressed={isFullscreen} className="inline-flex items-center justify-center gap-2 px-3 py-2">
            {isFullscreen ? <Minimize2 size={16} aria-hidden="true" /> : <Expand size={16} aria-hidden="true" />}
            <span>{isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}</span>
          </button>
          <label className={`cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono ${isFullscreen ? 'border-rose-400/30 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25' : 'border-blue-200/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-slate-800'}`}>
            <Upload size={14} />
            IMPORT MODEL
            <input
              type="file"
              accept=".zip,.step,.stp,.brep,.brp,.glb,.gltf,.obj,.stl,.fbx,.ply,.3mf,.dae,.amf,.3ds,.usdz,.vtk"
              className="hidden"
              onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void load(file); }}
            />
          </label>
          {model && (
            <>
              <label className="cursor-pointer rounded-lg border border-cyan-300/30 bg-cyan-500/10 px-3 py-2 text-[10px] font-mono text-cyan-100 hover:bg-cyan-500/20">
                {comparisonProgress && comparisonProgress.progress < 1 ? 'IMPORTING COMPARISONâ€¦' : 'COMPARE WITHâ€¦'}
                <input type="file" aria-label="Import comparison model" disabled={sourceImporting} accept=".zip,.step,.stp,.brep,.brp,.glb,.gltf,.obj,.stl,.fbx,.ply,.3mf,.dae,.amf,.3ds,.usdz,.vtk" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void loadComparison(file); }} />
              </label>
              {comparisonModel && (
                <button type="button" onClick={() => { setComparisonOpen((value) => !value); setExperimentOpen(false); }} className={`rounded-lg border px-3 py-2 text-[10px] font-mono ${comparisonOpen ? 'border-cyan-200/50 bg-cyan-300/15 text-cyan-50' : 'border-cyan-300/30 text-cyan-100'}`}>{comparisonOpen ? 'EXIT COMPARISON' : 'OPEN COMPARISON'}</button>
              )}
              <button type="button" onClick={() => { setExperimentOpen((value) => !value); setComparisonOpen(false); }} className={`rounded-lg border px-3 py-2 text-[10px] font-mono ${experimentOpen ? 'border-emerald-200/50 bg-emerald-300/15 text-emerald-50' : 'border-emerald-300/30 text-emerald-100'}`}>VIRTUAL EXPERIMENT</button>
            </>
          )}
        </div>
      </div>

      <div data-cad-lab-status role="status" aria-live="polite" className={`shrink-0 rounded-xl border p-3 text-[10px] font-mono ${isFullscreen ? 'border-slate-700 bg-[#0b1220] text-slate-300' : 'border-blue-200/15 bg-white/60 text-blue-700'}`}>
        <div className="flex items-center gap-2">
          {sourceImporting ? <Loader2 size={13} className="animate-spin" /> : <Database size={13} />}
          <span>{sourceImporting ? progress?.detail || 'Opening model locally...' : error && model ? 'Previous model retained.' : progress?.detail || (model ? 'Model ready to inspect.' : 'No 3D model loaded.')}</span>
        </div>
      </div>

      {(error || comparisonError) && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <span>{error || comparisonError}</span>
        </div>
      )}

      {model && (
        <div data-cad-lab-model-grid className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-3 flex-1 min-h-0 ${isFullscreen ? 'overflow-y-auto lg:overflow-hidden' : ''}`}>
          <div className="flex min-w-0 min-h-0 flex-col gap-3">
            {comparisonOpen && comparisonModel ? (
              <CadModelComparisonView primary={model} secondary={comparisonModel} onClose={() => setComparisonOpen(false)} />
            ) : (
              <CadModelCanvas
                model={model}
                sectionEnabled={sectionEnabled}
                sectionOffset={sectionOffset}
                sectionAxis={sectionAxis}
                fullscreen={isFullscreen}
              />
            )}
            {experimentOpen && <CadVirtualExperimentPanel onClose={() => setExperimentOpen(false)} />}
            <div hidden={comparisonOpen} className={`grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[10px] ${isFullscreen ? 'shrink-0' : ''}`}>
              <div hidden={!isCadFormat} className={`rounded-lg border p-2 ${isFullscreen ? 'border-slate-700 bg-[#0b1220]' : 'border-blue-200/15 bg-white/80'}`}>
                <div className={`uppercase ${isFullscreen ? 'text-slate-400' : 'text-blue-700'}`}>Surface accuracy Â· CAD only</div>
                <div className={`font-bold mt-1 ${isFullscreen ? 'text-slate-100' : 'text-slate-800'}`}>{linearDeflection.toFixed(2)} mm</div>
                <input
                  aria-label="CAD surface accuracy"
                  type="range"
                  min="0.01"
                  max="0.15"
                  step="0.01"
                  value={linearDeflection}
                  onChange={(event) => setLinearDeflection(Number(event.target.value))}
                  className="w-full accent-blue-600 mt-1"
                />
                <button
                  type="button"
                  onClick={reloadAtAccuracy}
                  className={`mt-2 w-full rounded border py-1 ${isFullscreen ? 'border-rose-400/30 bg-rose-500/10 text-rose-100' : 'border-blue-200/30 bg-cyan-500/10 text-blue-800'}`}
                >
                  APPLY TO NEXT IMPORT
                </button>
              </div>
              <div className={`rounded-lg border border-amber-500/20 p-2 ${isFullscreen ? 'bg-[#0b1220]' : 'bg-white/80'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-amber-100 uppercase">
                  <label className="flex items-center gap-2">
                    <span>Section plane</span>
                    <input
                      type="checkbox"
                      checked={sectionEnabled}
                      onChange={(event) => setSectionEnabled(event.target.checked)}
                    />
                  </label>
                  <div className="flex items-center gap-1">
                    <select
                      aria-label="Section plane axis"
                      value={sectionAxis}
                      onChange={(event) => setSectionAxis(event.target.value as 'x' | 'y' | 'z')}
                      className="rounded border border-amber-300/25 bg-black/30 px-2 py-1 text-[9px] text-amber-100"
                      disabled={!sectionEnabled}
                    >
                      <option value="x">X AXIS</option>
                      <option value="y">Y AXIS</option>
                      <option value="z">Z AXIS</option>
                    </select>
                    <button type="button" onClick={() => setSectionOffset((value) => -value)} disabled={!sectionEnabled} className="rounded border border-amber-300/25 px-2 py-1 text-[9px] text-amber-100 disabled:opacity-40">FLIP</button>
                    <button type="button" onClick={() => { setSectionOffset(0); setSectionEnabled(false); }} className="rounded border border-amber-300/25 px-2 py-1 text-[9px] text-amber-100">RESET</button>
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-amber-100/60">Move the cut through the imported mesh to inspect enclosed regions.</div>
                <input
                  type="range"
                  min="-1.8"
                  max="1.8"
                  step="0.01"
                  value={sectionOffset}
                  onChange={(event) => setSectionOffset(Number(event.target.value))}
                  className="mt-2 w-full accent-amber-400"
                  disabled={!sectionEnabled}
                />
                <div className="text-right text-[9px] tabular-nums text-amber-100/70">{sectionAxis.toUpperCase()} Â· {sectionOffset.toFixed(2)} viewer units</div>
              </div>
              <div className={`rounded-lg border p-2 ${isFullscreen ? 'border-slate-700 bg-[#0b1220]' : 'border-emerald-500/15 bg-white/80'}`}>
                <div className="text-emerald-300/70 uppercase">Mesh generated</div>
                <div className="text-emerald-100 font-bold mt-1">
                  {model.mesh.vertexCount ?? Math.round(model.mesh.positions.length / 3)} vertices
                </div>
                <div className="text-emerald-100/70 mt-0.5">
                  {model.mesh.triangleCount ?? Math.round(model.mesh.indices.length / 3)} triangles
                </div>
              </div>
            </div>
          </div>
          <div data-cad-lab-inspector className={`rounded-xl border p-4 font-mono space-y-3 ${isFullscreen ? 'border-slate-700 bg-[#0b1220] text-slate-100' : 'border-blue-200/20 bg-white/75'}`}>
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
              <CheckCircle2 size={14} />
              MODEL LOADED
            </div>
            <div className={`text-[10px] uppercase tracking-wider ${isFullscreen ? 'text-slate-400' : 'text-blue-700'}`}>Source</div>
            <div className={`text-xs break-all ${isFullscreen ? 'text-slate-100' : 'text-slate-800'}`}>{model.name}</div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Format</div>
            <div className={`text-xs ${isFullscreen ? 'text-slate-200' : 'text-blue-800'}`}>{model.format}</div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Volume</div>
            <div className="text-xs text-blue-800">{model.volume !== null ? `${model.volume.toFixed(2)} mmÂ³` : 'Not available for this mesh format'}</div>
            <div className={`text-[10px] uppercase tracking-wider flex items-center gap-1 ${isFullscreen ? 'text-slate-400' : 'text-blue-700'}`}>
              <Ruler size={11} /> Bounding Size
            </div>
            <div className="text-xs text-blue-800">
              {model.bounds ? model.bounds.size.map((v) => v.toFixed(2)).join(' Ã— ') + (['STEP', 'STP', 'BREP'].includes(model.format) ? ' mm' : ' source units') : 'Unavailable'}
            </div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Inspection depth</div>
            <div className="text-xs text-blue-800">
              {sectionEnabled ? 'SECTION PLANE ACTIVE' : 'EXTERIOR / ASSEMBLY VIEW'}
            </div>
            <div className={`pt-2 border-t text-[10px] leading-relaxed ${isFullscreen ? 'border-slate-700 text-slate-500' : 'border-blue-200/10 text-blue-700'}`}>
              STEP/STP/BREP are tessellated from CAD-kernel geometry. Other formats are displayed as imported meshes; their display does not imply exact B-rep topology or CAD certification.
            </div>
          </div>
        </div>
      )}

      {!model && !error && (
        <label
          className={`flex-1 min-h-[320px] rounded-xl border border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center text-center p-8 ${isFullscreen ? 'border-slate-700 bg-[#0b1220] hover:bg-[#101a2a]' : 'border-blue-200/30 bg-blue-50/10 hover:bg-blue-50/20'}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void load(event.dataTransfer.files?.[0]);
          }}
        >
          <Upload size={32} className={`mb-4 ${isFullscreen ? 'text-rose-200' : 'text-blue-700'}`} />
          <div className={`text-sm font-bold ${isFullscreen ? 'text-slate-100' : 'text-blue-800'}`}>Drop a 3D model here</div>
          <div className={`text-xs mt-2 max-w-md ${isFullscreen ? 'text-slate-400' : 'text-blue-700'}`}>
            Supports ZIP model packages (GLB/GLTF plus textures and buffers), STEP/STP/BREP, GLB/GLTF, OBJ, STL, FBX, PLY, 3MF, DAE, AMF, 3DS, USDZ and VTK. Files are processed locally in your browser.
          </div>
          <input
            type="file"
            accept=".step,.stp,.brep,.brp,.glb,.gltf,.obj,.stl,.fbx,.ply,.3mf,.dae,.amf,.3ds,.usdz,.vtk"
            className="hidden"
            onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void load(file); }}
          />
        </label>
      )}
    </div>
  );
}

