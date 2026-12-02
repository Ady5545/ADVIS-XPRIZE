import React, { useCallback, useState } from 'react';
import { Upload, Cuboid, Ruler, Database, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { CadModelCanvas } from './CadModelCanvas';
import { importCadFile } from './CadKernelService';
import type { CadImportProgress, CadModelData } from './CadTypes';

export function CADLab() {
  const [model, setModel] = useState<CadModelData | null>(null);
  const [progress, setProgress] = useState<CadImportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [linearDeflection, setLinearDeflection] = useState(0.05);
  const [sectionEnabled, setSectionEnabled] = useState(false);
  const [sectionOffset, setSectionOffset] = useState(0);

  const load = useCallback(async (file?: File, deflection = linearDeflection) => {
    if (!file) return;
    setError(null);
    setModel(null);
    try {
      const data = await importCadFile(file, setProgress, { linearDeflection: deflection, angularDeflection: 0.22 });
      setModel(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'CAD import failed.');
      setProgress(null);
    }
  }, [linearDeflection]);

  const reloadAtAccuracy = () => {
    const fileName = model?.name;
    if (!fileName || !model) return;
    setError('Resolution controls are applied when the source CAD file is imported again; the source file is intentionally not retained by this viewer.');
  };

  const isCadFormat = model ? ['STEP', 'STP', 'BREP'].includes(model.format) : false;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-start justify-between gap-3 border-b border-blue-200/20 pb-3">
        <div>
          <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
            <Cuboid size={19} />
            CAD REFERENCE LAB
          </h3>
          <p className="text-xs text-blue-700 font-mono mt-1">
            Import and inspect common 3D models locally. STEP/BREP retain exact CAD-kernel processing; mesh formats are visual references.
          </p>
        </div>
        <label className="shrink-0 cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg border border-blue-200/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-slate-800 text-xs font-mono">
          <Upload size={14} />
          IMPORT 3D MODEL / ZIP PACKAGE
          <input
            type="file"
            accept=".zip,.step,.stp,.brep,.brp,.glb,.gltf,.obj,.stl,.fbx,.ply,.3mf,.dae,.amf,.3ds,.usdz,.vtk"
            className="hidden"
            onChange={(event) => load(event.target.files?.[0])}
          />
        </label>
      </div>

      <div className="rounded-xl border border-blue-200/15 bg-white/60 p-3 text-[10px] font-mono text-blue-700">
        <div className="flex items-center gap-2">
          {progress && progress.progress < 1 ? <Loader2 size={13} className="animate-spin" /> : <Database size={13} />}
          <span>{progress?.detail || 'No 3D model loaded.'}</span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {model && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-3 flex-1 min-h-0">
          <div className="flex flex-col gap-3 min-h-0">
            <CadModelCanvas
              model={model}
              sectionEnabled={sectionEnabled}
              sectionOffset={sectionOffset}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[10px]">
              <div hidden={!isCadFormat} className="rounded-lg border border-blue-200/15 bg-white/80 p-2">
                <div className="text-blue-700 uppercase">Surface accuracy · CAD only</div>
                <div className="text-slate-800 font-bold mt-1">{linearDeflection.toFixed(2)} mm</div>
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
                  className="mt-2 w-full rounded border border-blue-200/30 bg-cyan-500/10 py-1 text-blue-800"
                >
                  APPLY TO NEXT IMPORT
                </button>
              </div>
              <label className="rounded-lg border border-amber-500/20 bg-white/80 p-2 cursor-pointer">
                <div className="flex items-center justify-between text-amber-200 uppercase">
                  <span>Section plane</span>
                  <input
                    type="checkbox"
                    checked={sectionEnabled}
                    onChange={(event) => setSectionEnabled(event.target.checked)}
                  />
                </div>
                <div className="text-amber-200/60 mt-2">Move the cut through the imported mesh to inspect enclosed regions.</div>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.01"
                  value={sectionOffset}
                  onChange={(event) => setSectionOffset(Number(event.target.value))}
                  className="w-full accent-amber-400 mt-2"
                  disabled={!sectionEnabled}
                />
              </label>
              <div className="rounded-lg border border-emerald-500/15 bg-white/80 p-2">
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
          <div className="rounded-xl border border-blue-200/20 bg-white/75 p-4 font-mono space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
              <CheckCircle2 size={14} />
              MODEL LOADED
            </div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Source</div>
            <div className="text-xs text-slate-800 break-all">{model.name}</div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Format</div>
            <div className="text-xs text-blue-800">{model.format}</div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Volume</div>
            <div className="text-xs text-blue-800">{model.volume !== null ? `${model.volume.toFixed(2)} mm³` : 'Not available for this mesh format'}</div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider flex items-center gap-1">
              <Ruler size={11} /> Bounding Size
            </div>
            <div className="text-xs text-blue-800">
              {model.bounds ? model.bounds.size.map((v) => v.toFixed(2)).join(' × ') + (['STEP', 'STP', 'BREP'].includes(model.format) ? ' mm' : ' source units') : 'Unavailable'}
            </div>
            <div className="text-[10px] text-blue-700 uppercase tracking-wider">Inspection depth</div>
            <div className="text-xs text-blue-800">
              {sectionEnabled ? 'SECTION PLANE ACTIVE' : 'EXTERIOR / ASSEMBLY VIEW'}
            </div>
            <div className="pt-2 border-t border-blue-200/10 text-[10px] leading-relaxed text-blue-700">
              STEP/STP/BREP are tessellated from CAD-kernel geometry. Other formats are displayed as imported meshes; their display does not imply exact B-rep topology or CAD certification.
            </div>
          </div>
        </div>
      )}

      {!model && !error && (
        <label
          className="flex-1 min-h-[320px] rounded-xl border border-dashed border-blue-200/30 bg-blue-50/10 hover:bg-blue-50/20 transition-colors cursor-pointer flex flex-col items-center justify-center text-center p-8"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void load(event.dataTransfer.files?.[0]);
          }}
        >
          <Upload size={32} className="text-blue-700 mb-4" />
          <div className="text-sm text-blue-800 font-bold">Drop a 3D model here</div>
          <div className="text-xs text-blue-700 mt-2 max-w-md">
            Supports ZIP model packages (GLB/GLTF plus textures and buffers), STEP/STP/BREP, GLB/GLTF, OBJ, STL, FBX, PLY, 3MF, DAE, AMF, 3DS, USDZ and VTK. Files are processed locally in your browser.
          </div>
          <input
            type="file"
            accept=".step,.stp,.brep,.brp,.glb,.gltf,.obj,.stl,.fbx,.ply,.3mf,.dae,.amf,.3ds,.usdz,.vtk"
            className="hidden"
            onChange={(event) => void load(event.target.files?.[0])}
          />
        </label>
      )}
    </div>
  );
}
