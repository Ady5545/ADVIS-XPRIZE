import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ChevronDown, ChevronRight, Maximize2, Play, Ruler, Sparkles, X, Layers3, Eye, EyeOff, Search, Undo2, Redo2, Lightbulb, Save, FolderOpen, ShieldCheck, Gauge, FilePlus2 } from 'lucide-react';
import { SPATIAL_LIBRARY } from './SpatialLibrary';
import { resolveComponentFidelity, resolveObjectFidelity } from './cad/GeometryFidelity';
import { buildComponentHierarchy, ComponentTreeNode, resolveVisibleComponentIds } from './models/assemblies/ComponentHierarchy';
import { V8_CAMERA_PRESETS } from './components/v8/V8EngineController';
import { V12_CAMERA_PRESETS, V12_INSPECTION_CONFIG } from './scientific/V12ScientificConfig';
import { V12SynchronizedDiagrams } from './scientific/V12SynchronizedDiagrams';
import { useEngineTelemetry } from './scientific/EngineKinematicsBus';
import { VisualInspectionModal } from './VisualInspectionModal';
import { QUALITY_PROFILES, type QualityPreset } from './accessibility/QualityProfiles';
import { InnovationWorkshop } from './workshop/InnovationWorkshop';

export interface EngineeringReferenceCockpitProps {
  onClose: () => void;
  activeObject?: string | string[] | null;
  selectedComponentId?: string | null;
  componentTransforms?: Record<string, { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] }>;
  onUpdateComponentTransform?: (id: string, transform: { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] }) => void;
  canUndoTransform?: boolean;
  canRedoTransform?: boolean;
  onUndoTransform?: () => void;
  onRedoTransform?: () => void;
  onOpenInnovationLab?: () => void;
  onOpenPrivacyData?: () => void;
  onOpenAuthoringWorkbench?: () => void;
  onOpenCapabilityMatrix?: () => void;
  qualityPreset?: QualityPreset;
  onQualityPresetChange?: (preset: QualityPreset) => void;
  reducedMotion?: boolean;
  onReducedMotionChange?: (enabled: boolean) => void;
  audioPreferenceEnabled?: boolean;
  onAudioPreferenceChange?: (enabled: boolean) => void;
  captionsEnabled?: boolean;
  onCaptionsEnabledChange?: (enabled: boolean) => void;
  onSaveWorkspace?: () => void;
  onLoadWorkspace?: () => void;
  workspaceSaveNotice?: string;
  onSelectComponent?: (id: string | null) => void;
  hiddenComponentIds?: string[];
  onToggleComponentVisibility?: (id: string) => void;
  onShowAllComponents?: () => void;
  isolatedComponentId?: string | null;
  onToggleIsolateComponent?: (id: string | null) => void;
  onFocusComponent?: (id: string) => void;
  explodedFactor?: number;
  onUpdateExplodedFactor?: (factor: number) => void;
  xrayEnabled?: boolean;
  onToggleXray?: () => void;
  blueprintEnabled?: boolean;
  onToggleBlueprint?: () => void;
  highlightedComponentId?: string | null;
  onHighlightComponent?: (id: string | null) => void;
  measurementMode?: boolean;
  onToggleMeasurement?: () => void;
  v12Rpm?: number;
  onUpdateV12Rpm?: (rpm: number) => void;
  v12Direction?: number;
  onToggleV12Direction?: () => void;
  isMagnifierFocused?: boolean;
  onToggleMagnifier?: () => void;
  lodTier?: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  onUpdateLodTier?: (tier: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA') => void;
}

const phaseLegend = [
  ['AIR & FUEL', '#3b82f6'],
  ['COMPRESSED', '#94a3b8'],
  ['COMBUSTION', '#ef4444'],
  ['EXHAUST', '#64748b'],
] as const;

export function EngineeringReferenceCockpit({
  onClose,
  canUndoTransform = false,
  canRedoTransform = false,
  onUndoTransform,
  onRedoTransform,
  onOpenInnovationLab,
  onOpenPrivacyData,
  onOpenAuthoringWorkbench,
  onOpenCapabilityMatrix,
  qualityPreset = 'BALANCED',
  onQualityPresetChange,
  reducedMotion = false,
  onReducedMotionChange,
  audioPreferenceEnabled = false,
  onAudioPreferenceChange,
  captionsEnabled = true,
  onCaptionsEnabledChange,
  onSaveWorkspace,
  onLoadWorkspace,
  workspaceSaveNotice = '',
  activeObject,
  selectedComponentId,
  componentTransforms = {},
  onUpdateComponentTransform,
  onSelectComponent,
  hiddenComponentIds = [],
  onToggleComponentVisibility,
  onShowAllComponents,
  isolatedComponentId = null,
  onToggleIsolateComponent,
  onFocusComponent,
  explodedFactor = 0,
  onUpdateExplodedFactor,
  xrayEnabled = false,
  onToggleXray,
  blueprintEnabled = false,
  onToggleBlueprint,
  highlightedComponentId,
  onHighlightComponent,
  measurementMode = false,
  onToggleMeasurement,
  v12Rpm = 600,
  onUpdateV12Rpm,
  v12Direction = 1,
  onToggleV12Direction,
  isMagnifierFocused = false,
  onToggleMagnifier,
  lodTier = 'HIGH',
  onUpdateLodTier,
}: EngineeringReferenceCockpitProps) {
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [showParts, setShowParts] = useState(false);
  const [componentSearch, setComponentSearch] = useState('');
  const [collapsedTreeNodes, setCollapsedTreeNodes] = useState<Record<string, boolean>>({});
  const [showCharts, setShowCharts] = useState(true);
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [workshopOpen, setWorkshopOpen] = useState(false);
  const [activePreset, setActivePreset] = useState('HERO');

  const telemetry = useEngineTelemetry();
  const objectKey = Array.isArray(activeObject) ? activeObject[0] : activeObject;
  const objectMeta = objectKey ? SPATIAL_LIBRARY[objectKey] : null;
  const components = objectMeta?.components || [];
  const effectiveVisibleComponentIds = useMemo(
    () => resolveVisibleComponentIds({ components }, hiddenComponentIds, isolatedComponentId),
    [components, hiddenComponentIds, isolatedComponentId],
  );
  const fidelity = objectMeta ? resolveObjectFidelity(objectMeta) : null;
  const isV12 = objectKey === 'v12_engine';
  const isV8 = objectKey === 'v8_engine';
  const activeCameraPresets = isV8 ? V8_CAMERA_PRESETS : isV12 ? V12_CAMERA_PRESETS : V12_CAMERA_PRESETS.slice(0, 3);

  const activeCylinder = telemetry.focusedCylinder || 1;
  const activeTelemetry =
    telemetry.cylinders.find((c) => c.cylinderIndex === activeCylinder) ||
    telemetry.focusedTelemetry;
  const stroke = activeTelemetry?.stroke || 'INTAKE';
  const pressure = activeTelemetry?.cylinderPressureBar ?? 0;
  const qualityLabel =
    fidelity?.authority === 'CAD_BREP'
      ? 'SOURCE CAD'
      : fidelity?.authority === 'GLTF_ASSET'
        ? 'GLTF'
        : 'PROCEDURAL';

  const visibleComponents = useMemo(() => {
    const query = componentSearch.trim().toLowerCase();
    if (!query) return components;
    return components.filter((component) => [component.id, component.name, component.description, component.category, component.subsystemId]
      .filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
  }, [components, componentSearch]);
  const componentTree = useMemo(() => buildComponentHierarchy({ components: visibleComponents }), [visibleComponents]);
  const selectedComponent = components.find((component) => component.id === selectedComponentId) || null;
  const selectedComponentFidelity = selectedComponent ? resolveComponentFidelity(selectedComponent) : null;

  const renderComponentTreeNode = (node: ComponentTreeNode, depth = 0): React.ReactNode => {
    const collapsed = collapsedTreeNodes[node.id] ?? false;
    if (node.kind === 'subsystem') {
      return (
        <div key={node.id}>
          <button
            type="button"
            aria-expanded={!collapsed}
            onClick={() => setCollapsedTreeNodes((state) => ({ ...state, [node.id]: !collapsed }))}
            className="w-full flex items-center gap-1.5 px-2 py-1.5 bg-slate-100 border-y border-slate-200 text-left text-[9px] uppercase tracking-[0.12em] text-slate-600 hover:bg-slate-200"
          >
            <ChevronRight size={11} className={collapsed ? '' : 'rotate-90 transition-transform'} />
            <span className="flex-1 truncate">{node.label}</span>
            <span className="text-[8px] text-slate-500">{node.children.length}</span>
          </button>
          {!collapsed && node.children.map((child) => renderComponentTreeNode(child, depth + 1))}
        </div>
      );
    }
    const component = node.component;
    if (!component) return null;
    const active = selectedComponentId === component.id;
    const explicitlyHidden = hiddenComponentIds.includes(component.id);
    const hidden = !effectiveVisibleComponentIds.has(component.id);
    const hiddenByParentOrIsolation = hidden && !explicitlyHidden;
    const subCollapsed = collapsedTreeNodes[node.id] ?? false;
    return (
      <div key={node.id} style={{ paddingLeft: Math.min(depth * 8, 24) }} className="flex items-stretch gap-1">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => { onSelectComponent?.(component.id); onHighlightComponent?.(component.id); }}
          className={`min-w-0 flex-1 text-left px-2 py-1.5 border transition-colors ${active ? 'border-rose-400 bg-rose-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold truncate">{component.name}</span>
            <span className="text-[8px] text-slate-500">{component.shape}</span>
          </div>
          <div className="text-[8px] text-slate-500 truncate mt-0.5">{component.description}</div>
        </button>
        <button
          type="button"
          aria-label={explicitlyHidden ? `Show ${component.name}` : hiddenByParentOrIsolation ? `${component.name} hidden by parent or isolation` : `Hide ${component.name}`}
          aria-pressed={!hidden}
          title={explicitlyHidden ? 'Show component' : hiddenByParentOrIsolation ? 'This component is hidden by a parent or active isolation. Restore visibility at that level.' : 'Hide component'}
          disabled={hiddenByParentOrIsolation}
          onClick={() => onToggleComponentVisibility?.(component.id)}
          className={`w-8 shrink-0 flex items-center justify-center border ${hidden ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900'} disabled:cursor-not-allowed disabled:opacity-60`}
        >{hidden ? <EyeOff size={12} /> : <Eye size={12} />}</button>
      </div>
    );
  };


  const applyPreset = (presetId: string) => {
    const preset = activeCameraPresets.find((entry) => entry.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    window.dispatchEvent(new CustomEvent('advis-camera-preset', { detail: preset }));
  };

  useEffect(() => {
    const preset = V12_CAMERA_PRESETS.find((entry) => entry.id === 'HERO');
    if (!preset) return;
    window.dispatchEvent(new CustomEvent('advis-camera-preset', { detail: preset }));
  }, [objectKey]);

  const modeLabel = xrayEnabled ? 'GLASS' : blueprintEnabled ? 'BLUEPRINT' : 'SOLID';

  return (
    <>
      <div className="absolute inset-0 z-50 pointer-events-none select-none overflow-hidden font-mono text-slate-800">
        <div className="absolute inset-0 bg-[#f4f5f6]/86 backdrop-blur-[1px]" />

        {/* Header */}
        <div className="absolute top-4 left-3 right-3 md:left-5 md:right-5 flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto min-w-0 flex-1 basis-[220px]">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.20em] uppercase text-slate-500 mb-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              ADVIS / ENGINEERING STUDY
            </div>
            <div className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">{objectMeta?.name || 'Spatial Engineering Model'}</div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-slate-500 mt-1">
              {objectMeta?.category || 'SPATIAL SYSTEM'} · {qualityLabel}
            </div>
          </div>
          {workspaceSaveNotice && <div role="status" aria-live="polite" className="text-[10px] text-slate-500 text-right">{workspaceSaveNotice}</div>}

          <div className="flex items-start gap-8">
            <div className="hidden md:flex flex-col items-end pt-1">
              <div className="flex items-center gap-4 text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {phaseLegend.map(([label, color]) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-0.5 rounded-full" style={{ background: color }} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5 max-w-full">
              <button
                type="button"
                onClick={onOpenInnovationLab}
                className="h-9 px-3 rounded-full border border-blue-200/60 bg-cyan-50/95 text-slate-600 hover:bg-cyan-100 transition-all flex items-center justify-center gap-1.5 shadow-sm text-[10px] font-semibold tracking-wide"
                aria-label="Open innovation workshop"
                title="Create and experiment with an editable study"
              >
                <Lightbulb size={14} /> <span className="hidden sm:inline">WORKSHOP</span>
              </button>
              <button
                type="button"
                onClick={() => setWorkshopOpen(true)}
                className="h-9 px-3 rounded-full border border-blue-200/30 bg-white text-blue-800 hover:bg-white transition-all flex items-center justify-center text-[9px] font-semibold tracking-wide"
                aria-label="Create an editable copy of this model"
                title="Create a transform-level editable copy without changing the reference model"
              >
                <span className="hidden sm:inline">MODEL COPY</span><span className="sm:hidden">COPY</span>
              </button>
              <button type="button" onClick={onSaveWorkspace} aria-label="Save editable workspace locally" title="Save current model transforms on this device" className="h-9 px-2.5 rounded-full border border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900 text-[10px] font-semibold flex items-center gap-1"><Save size={13} /><span className="hidden sm:inline">SAVE</span></button>
              <button type="button" onClick={onLoadWorkspace} aria-label="Load editable workspace from this device" title="Load saved transforms for this model" className="h-9 px-2.5 rounded-full border border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900 text-[10px] font-semibold flex items-center gap-1"><FolderOpen size={13} /><span className="hidden sm:inline">LOAD</span></button>
              <button
                type="button"
                onClick={onUndoTransform}
                disabled={!canUndoTransform}
                className="w-9 h-9 rounded-full border border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-sm"
                aria-label="Undo component transform"
                title="Undo transform"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={onRedoTransform}
                disabled={!canRedoTransform}
                className="w-9 h-9 rounded-full border border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-sm"
                aria-label="Redo component transform"
                title="Redo transform"
              >
                <Redo2 size={15} />
              </button>
              <button
                type="button"
                onClick={onOpenCapabilityMatrix}
                className="h-9 px-2.5 rounded-full border border-violet-300 bg-white/90 text-violet-800 hover:bg-violet-50 transition-all flex items-center justify-center gap-1.5 text-[9px] font-semibold"
                aria-label="Open model capability matrix"
                title="Review verified and undeclared model capabilities"
              ><Gauge size={14} /><span className="hidden lg:inline">CAPABILITIES</span></button>
              <button
                type="button"
                onClick={onOpenAuthoringWorkbench}
                className="h-9 px-2.5 rounded-full border border-emerald-300 bg-white/90 text-emerald-800 hover:bg-emerald-50 transition-all flex items-center justify-center gap-1.5 text-[9px] font-semibold"
                aria-label="Open local model and lesson authoring"
                title="Create a draft and validate it locally before review"
              ><FilePlus2 size={14} /><span className="hidden lg:inline">AUTHOR</span></button>
              <button
                type="button"
                onClick={onOpenPrivacyData}
                className="h-9 px-2.5 rounded-full border border-slate-300 bg-white/90 text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-center gap-1.5 text-[9px] font-semibold"
                aria-label="Open privacy and local data controls"
                title="Inspect or delete locally stored data"
              ><ShieldCheck size={14} /><span className="hidden lg:inline">PRIVACY</span></button>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full border border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900 hover:border-slate-500 transition-all flex items-center justify-center shadow-sm"
                aria-label="Exit engineering study"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Left diagnostics */}
        <div className="absolute left-5 top-24 w-[210px] hidden md:flex flex-col gap-3 pointer-events-auto">
          <div className="bg-white/88 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.08)] px-3 py-2">
            <div className="text-[9px] uppercase tracking-[0.16em] text-slate-500">Live speed / rev min</div>
            {isV12 ? (
              <div className="text-4xl leading-none font-semibold text-slate-900 mt-1">{Math.round(v12Rpm)}</div>
            ) : (
              <div className="text-3xl leading-none font-semibold text-slate-900 mt-1">ONLINE</div>
            )}
            <div className="h-px bg-slate-200 my-2" />
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.14em] text-slate-500">
              <span>{isV12 ? 'REV / MIN' : 'OBJECT STATE'}</span>
              <span>{qualityLabel}</span>
            </div>
          </div>

          {isV12 ? (
            <>
              <div className="bg-white/88 border border-slate-300 shadow-sm p-3">
                <div className="text-[9px] uppercase tracking-[0.15em] text-slate-500 mb-2">Slider · Crank</div>
                <div className="h-[72px] relative">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full border border-slate-300" />
                  <div className="absolute left-[47px] top-[36px] w-11 h-px bg-white origin-left" style={{ transform: 'rotate(-27deg)' }} />
                  <div className="absolute left-[28px] top-[22px] w-2 h-2 rounded-full border-2 border-rose-500 bg-white" />
                  <div className="absolute left-[89px] top-[9px] h-9 w-px bg-slate-400" />
                  <div className="absolute left-[85px] top-[44px] w-16 h-px bg-slate-300" />
                  <div className="absolute right-0 top-2 text-[8px] text-slate-500 uppercase">after TDC</div>
                  <div className="absolute right-0 bottom-2 text-[8px] text-slate-500 uppercase">stroke</div>
                </div>
              </div>

              <div className="bg-white/88 border border-slate-300 shadow-sm p-3">
                <div className="text-[9px] uppercase tracking-[0.15em] text-slate-500 mb-2">Cross-plane crank</div>
                <div className="grid grid-cols-3 gap-1.5 place-items-center">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span key={i} className={`w-2.5 h-2.5 rounded-full border ${i === 3 ? 'border-rose-500 bg-rose-100' : 'border-slate-400 bg-white'}`} />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white/88 border border-slate-300 shadow-sm p-3">
              <div className="text-[9px] uppercase tracking-[0.15em] text-slate-500">Assembly profile</div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
                <div><div className="text-slate-500">PARTS</div><div className="text-slate-900 font-semibold">{components.length}</div></div>
                <div><div className="text-slate-500">STATUS</div><div className="text-emerald-600 font-semibold">{objectMeta?.modelStatus || 'READY'}</div></div>
                <div><div className="text-slate-500">MODE</div><div className="text-slate-900 font-semibold">{modeLabel}</div></div>
                <div><div className="text-slate-500">LOD</div><div className="text-slate-900 font-semibold">{lodTier}</div></div>
              </div>
            </div>
          )}
        </div>

        {/* Right telemetry */}
        <div className="absolute top-24 right-5 w-[290px] md:w-[325px] max-h-[66vh] pointer-events-auto overflow-hidden flex flex-col gap-2">
          <div className="bg-white/92 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.08)]">
            <button
              onClick={() => setShowTelemetry((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 border-b border-slate-200"
            >
              <div className="flex items-center gap-2">
                <Activity size={13} className="text-rose-500" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">Active telemetry</span>
              </div>
              <ChevronDown size={14} className={showTelemetry ? 'rotate-180 transition-transform' : 'transition-transform'} />
            </button>

            <AnimatePresence initial={false}>
              {showTelemetry && (
                <motion.div
                  key="cockpit-telemetry"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="p-3"
                >
                {isV12 ? (
                  <>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Cylinder {activeCylinder} · Bank {activeTelemetry?.bank || 'L'}</div>
                        <div className="text-xl font-semibold text-slate-900">{stroke}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] uppercase tracking-[0.12em] text-slate-500">CRANK</div>
                        <div className="text-lg font-semibold text-slate-900">{Math.round(activeTelemetry?.cycleAngleDeg || 0)}°</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3 text-[10px]">
                      <div><div className="text-slate-500 uppercase">Indicative pressure</div><div className="font-semibold text-slate-900">{pressure.toFixed(1)} bar</div><div className="text-[8px] text-amber-700">Teaching indicator; not measured</div></div>
                      <div><div className="text-slate-500 uppercase">Piston position</div><div className="font-semibold text-slate-900">{activeTelemetry?.pistonPositionMm?.toFixed(1)} mm</div></div>
                      <div><div className="text-slate-500 uppercase">Intake lift</div><div className="font-semibold text-slate-900">{activeTelemetry?.intakeLiftMm?.toFixed(1)} mm</div></div>
                      <div><div className="text-slate-500 uppercase">Exhaust lift</div><div className="font-semibold text-slate-900">{activeTelemetry?.exhaustLiftMm?.toFixed(1)} mm</div></div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                    <div><div className="text-slate-500 uppercase">Parts</div><div className="text-lg font-semibold">{components.length}</div></div>
                    <div><div className="text-slate-500 uppercase">Authority</div><div className="text-lg font-semibold">{qualityLabel}</div></div>
                    <div><div className="text-slate-500 uppercase">Scale</div><div className="text-lg font-semibold">{objectMeta?.defaultScale?.toFixed(2) || '1.00'}</div></div>
                    <div><div className="text-slate-500 uppercase">Selection</div><div className="text-lg font-semibold">{selectedComponentId ? '1' : '0'}</div></div>
                  </div>
                )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isV12 && showCharts && (
            <div className="bg-white/92 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.08)] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200">
                <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-700">Synchronized diagrams</div>
                <button onClick={() => setShowCharts(false)} className="text-slate-500 hover:text-slate-900"><X size={13} /></button>
              </div>
              <div className="max-h-[290px] overflow-y-auto">
                <V12SynchronizedDiagrams cylinderOverride={activeCylinder} compact />
              </div>
            </div>
          )}
        </div>

        {/* Searchable component explorer: grouped for legacy models, nested for assemblies with parent metadata. */}
        {showParts && (
          <div className="absolute left-5 top-[24%] w-[min(360px,calc(100vw-40px))] max-h-[60vh] bg-white/95 border border-slate-300 shadow-xl pointer-events-auto overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em]"><Layers3 size={13} /> Component explorer <span className="text-slate-500">({components.length})</span></div>
              <button type="button" onClick={() => setShowParts(false)} aria-label="Close component explorer"><X size={13} /></button>
            </div>

            <div className="p-2 border-b border-slate-200 space-y-2">
              <label className="flex items-center gap-2 px-2 border border-slate-300 bg-white">
                <Search size={13} className="text-slate-500" />
                <input value={componentSearch} onChange={(event) => setComponentSearch(event.currentTarget.value)} aria-label="Search components by name, subsystem or description" placeholder="Search all components…" className="min-w-0 w-full py-2 text-[10px] outline-none bg-transparent" />
              </label>
              <div className="flex items-center justify-between text-[9px] text-slate-500">
                <span>{visibleComponents.length} matching components · {hiddenComponentIds.length} hidden</span>
                <button type="button" onClick={onShowAllComponents} className="font-semibold text-rose-600 hover:text-rose-800">Show all</button>
              </div>
            </div>

            {selectedComponent && (
              <section aria-label="Selected component details" className="p-3 border-b border-slate-200 bg-rose-50/60 space-y-1">
                <div className="text-[9px] font-semibold uppercase tracking-[0.12em] text-rose-700">Selected component</div>
                <div className="text-[12px] font-semibold text-slate-900">{selectedComponent.name}</div>
                <p className="text-[10px] leading-relaxed text-slate-600">{selectedComponent.description}</p>
                <div className="grid grid-cols-2 gap-2 text-[9px] pt-1">
                  <div><div className="text-slate-500 uppercase">Subsystem</div><div className="text-slate-700">{selectedComponent.subsystemId?.replace(/[-_]+/g, ' ') || selectedComponent.category || 'Not specified'}</div></div>
                  <div><div className="text-slate-500 uppercase">Material</div><div className="text-slate-700">{selectedComponent.engineeringDetails?.material || selectedComponent.specifications?.Material || 'Not specified'}</div></div>
                  <div><div className="text-slate-500 uppercase">Geometry source</div><div className="text-slate-700">{selectedComponentFidelity?.sourceLabel || 'Not specified'}</div></div>
                  <div><div className="text-slate-500 uppercase">Dimensions</div><div className="text-slate-700">{objectMeta?.evidence?.dimensionsStatus || 'Unverified / unspecified'}</div></div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onFocusComponent?.(selectedComponent.id)}
                    className="rounded border border-blue-200/30 bg-cyan-50 px-2 py-2 text-[9px] font-semibold text-slate-600 hover:bg-cyan-100"
                  >Focus in 3D</button>
                  <button
                    type="button"
                    onClick={() => onToggleIsolateComponent?.(isolatedComponentId === selectedComponent.id ? null : selectedComponent.id)}
                    className={`rounded border px-2 py-2 text-[9px] font-semibold ${isolatedComponentId === selectedComponent.id ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                  >{isolatedComponentId === selectedComponent.id ? 'Restore assembly' : 'Isolate selected'}</button>
                </div>
              </section>
            )}

            <div className="min-h-0 p-2 overflow-y-auto space-y-1">
              {componentTree.length === 0 ? (
                <div className="p-4 text-center text-[10px] text-slate-500">No components match this search.</div>
              ) : componentTree.map((node) => renderComponentTreeNode(node))}
            </div>
          </div>
        )}

        {/* Bottom-left playback */}
        <div className="absolute left-5 bottom-5 w-[240px] bg-white/94 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.10)] pointer-events-auto">
          <div className="flex items-center justify-between px-3 pt-2">
            <div className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{isV12 ? 'Engine speed' : 'Model playback'}</div>
            <div className="text-[10px] font-semibold text-slate-900">{isV12 ? Math.round(v12Rpm) + ' RPM' : 'READY'}</div>
          </div>
          <div className="px-3 pt-2 flex items-center gap-1">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('advis-toggle-kinematics'))}
              className="w-8 h-8 border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center"
              title="Toggle playback"
            >
              <Play size={13} />
            </button>
            {[0.25, 0.5, 1, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => window.dispatchEvent(new CustomEvent('advis-kinematic-speed', { detail: speed }))}
                className="px-2 py-1.5 border border-slate-200 text-[9px] text-slate-500 hover:text-slate-900 hover:border-slate-400"
              >
                {speed}x
              </button>
            ))}
          </div>
          {isV12 && onUpdateV12Rpm && (
            <>
              <div className="px-3 pt-2 pb-1">
                <input type="range" min={0} max={9000} step={50} value={v12Rpm} onChange={(e) => onUpdateV12Rpm(Number(e.target.value))} className="w-full accent-rose-500" />
              </div>
              <div className="flex items-center gap-1 px-3 pb-3 text-[8px]">
                {[600, 3000, 6750, 8500].map((rpm) => (
                  <button key={rpm} onClick={() => onUpdateV12Rpm(rpm)} className="px-1.5 py-0.5 border border-slate-200 hover:border-rose-400">
                    {rpm === 600 ? 'IDLE' : rpm >= 8000 ? 'REDLINE' : rpm / 1000 + 'K'}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bottom center firing track */}
        {isV12 && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-5 w-[min(560px,50vw)] bg-white/92 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.10)] pointer-events-auto">
            <div className="px-3 pt-2 text-[9px] uppercase tracking-[0.16em] text-slate-500">720° firing order · click to track</div>
            <div className="px-3 py-2 grid grid-cols-12 gap-1">
              {V12_INSPECTION_CONFIG.firingTrack?.sequence.map((cylinder) => {
                const active = cylinder === activeCylinder;
                const firing = telemetry.cylinders.find((c) => c.cylinderIndex === cylinder)?.isFiring;
                return (
                  <button
                    key={cylinder}
                    onClick={() => window.dispatchEvent(new CustomEvent('advis-select-cylinder', { detail: { cylNum: cylinder } }))}
                    className={`h-8 border text-[9px] font-semibold transition-all ${firing ? 'bg-rose-50 border-rose-500 text-rose-700' : active ? 'bg-blue-50 border-blue-300 text-blue-900' : 'border-slate-200 bg-white hover:border-slate-400 text-slate-500'}`}
                  >
                    {cylinder}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom-right interaction deck */}
        <div className="absolute right-5 bottom-5 w-[330px] pointer-events-auto">
          <div className="bg-white/94 border border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.10)]">
            <div className="px-3 pt-2 text-[9px] uppercase tracking-[0.15em] text-slate-500">Camera</div>
            <div className="grid grid-cols-5 gap-1 p-2">
              {activeCameraPresets.map((preset) => (
                <button key={preset.id} onClick={() => applyPreset(preset.id)} className={`px-1.5 py-1.5 border text-[8px] uppercase tracking-[0.10em] ${activePreset === preset.id ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400'}`}>
                  {preset.id}
                </button>
              ))}
            </div>

            <div className="px-3 text-[9px] uppercase tracking-[0.15em] text-slate-500">View mode</div>
            <div className="grid grid-cols-3 gap-1 p-2">
              <button onClick={() => { if (xrayEnabled) onToggleXray?.(); if (blueprintEnabled) onToggleBlueprint?.(); }} className={`py-1.5 border text-[9px] ${modeLabel === 'SOLID' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`}>SOLID</button>
              <button onClick={() => { if (!xrayEnabled) onToggleXray?.(); if (blueprintEnabled) onToggleBlueprint?.(); }} className={`py-1.5 border text-[9px] ${modeLabel === 'GLASS' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`}>GLASS</button>
              <button onClick={() => { if (!blueprintEnabled) onToggleBlueprint?.(); if (xrayEnabled) onToggleXray?.(); }} className={`py-1.5 border text-[9px] ${modeLabel === 'BLUEPRINT' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`}>BLUEPRINT</button>
            </div>

            <div className="px-3 pt-2 border-t border-slate-200 space-y-2">
              <div className="text-[9px] uppercase tracking-[0.15em] text-slate-400">Accessibility & quality</div>
              <label className="grid grid-cols-[90px_minmax(0,1fr)] items-center gap-2 text-[9px] text-slate-600">
                <span>Rendering</span>
                <select
                  value={qualityPreset}
                  onChange={(event) => onQualityPresetChange?.(event.currentTarget.value as QualityPreset)}
                  aria-label="Rendering quality profile"
                  className="min-w-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-[9px] text-slate-800"
                >
                  <option value="LOW">Low · device friendly</option>
                  <option value="BALANCED">Balanced</option>
                  <option value="HIGH">High</option>
                  <option value="ULTRA">Ultra</option>
                </select>
              </label>
              <div className="text-[8px] leading-relaxed text-slate-500">{QUALITY_PROFILES[qualityPreset].note}</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="flex items-center gap-1.5 text-[9px] text-slate-600">
                  <input type="checkbox" checked={reducedMotion} onChange={(event) => onReducedMotionChange?.(event.currentTarget.checked)} className="accent-cyan-700" />
                  Reduced motion
                </label>
                <label className="flex items-center gap-1.5 text-[9px] text-slate-600">
                  <input type="checkbox" checked={audioPreferenceEnabled} onChange={(event) => onAudioPreferenceChange?.(event.currentTarget.checked)} className="accent-cyan-700" />
                  Audio
                </label>
                <label className="flex items-center gap-1.5 text-[9px] text-slate-600">
                  <input type="checkbox" checked={captionsEnabled} onChange={(event) => onCaptionsEnabledChange?.(event.currentTarget.checked)} className="accent-cyan-700" />
                  Captions
                </label>
              </div>
              <p className="text-[8px] leading-relaxed text-slate-500">Camera/hand tracking remains opt-in and is never enabled by these saved preferences.</p>
            </div>
            <div className="px-3 text-[9px] uppercase tracking-[0.15em] text-slate-500">Overlays</div>
            <div className="grid grid-cols-4 gap-1 p-2">
              <button onClick={() => setShowParts((v) => !v)} className="py-1.5 border border-slate-200 hover:border-slate-400 text-[8px] uppercase">Parts</button>
              <button onClick={() => setShowCharts((v) => !v)} className="py-1.5 border border-slate-200 hover:border-slate-400 text-[8px] uppercase">Charts</button>
              <button onClick={() => onHighlightComponent?.(highlightedComponentId ? null : selectedComponentId || components[0]?.id || null)} className="py-1.5 border border-slate-200 hover:border-slate-400 text-[8px] uppercase">Callout</button>
              <button onClick={() => onToggleMagnifier?.()} className={`py-1.5 border text-[8px] uppercase ${isMagnifierFocused ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`}>Zoom focus</button>
            </div>
            <div className="px-3 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-slate-500">
                <label htmlFor="assembly-explosion-factor">Assembly separation</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous exploded-view stage"
                    title="Previous stage"
                    onClick={() => onUpdateExplodedFactor?.(Math.max(0, Math.round((explodedFactor - 0.15) * 100) / 100))}
                    disabled={explodedFactor <= 0}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-600 disabled:opacity-35"
                  >−</button>
                  <span data-testid="assembly-explosion-progress" aria-live="polite" aria-atomic="true" className="min-w-[36px] text-center tabular-nums">{Math.round(explodedFactor * 100)}%</span>
                  <button
                    type="button"
                    aria-label="Next exploded-view stage"
                    title="Next stage"
                    onClick={() => onUpdateExplodedFactor?.(Math.min(1, Math.round((explodedFactor + 0.15) * 100) / 100))}
                    disabled={explodedFactor >= 1}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-600 disabled:opacity-35"
                  >+</button>
                </div>
              </div>
              <input
                id="assembly-explosion-factor"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={Math.max(0, Math.min(1, explodedFactor))}
                onChange={(event) => onUpdateExplodedFactor?.(Number(event.currentTarget.value))}
                aria-label="Assembly separation from assembled to fully exploded"
                className="mt-1 w-full accent-cyan-700"
              />
              <div className="flex items-center justify-between text-[8px] text-slate-500">
                <span>Assembled</span><span>Separated</span>
              </div>
            </div>
            <div className="px-2 pb-2 grid grid-cols-5 gap-1">
              {objectMeta?.capabilities?.measure !== false && (
                <button onClick={() => onToggleMeasurement?.()} className={`py-1.5 border text-[8px] ${measurementMode ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`} aria-label="Toggle measurement mode"><Ruler size={11} className="mx-auto" /></button>
              )}
              <button onClick={() => onUpdateLodTier?.('ULTRA')} className={`py-1.5 border text-[8px] ${lodTier === 'ULTRA' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`} aria-label="Enable ultra detail"><Sparkles size={11} className="mx-auto" /></button>
              <button onClick={() => onUpdateExplodedFactor?.(explodedFactor > 0.05 ? 0 : 1)} className={`py-1.5 border text-[8px] ${explodedFactor > 0.05 ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200'}`} aria-label={explodedFactor > 0.05 ? 'Reassemble all components' : 'Fully explode all components'}><Maximize2 size={11} className="mx-auto" /></button>
              {isV12 && <button onClick={onToggleV12Direction} className="py-1.5 border border-slate-200 text-[8px]" aria-label="Toggle V12 engine rotation direction">DIR</button>}
              <button onClick={() => setInspectionOpen(true)} className="py-1.5 border border-slate-200 text-[8px]">REPORT</button>
            </div>
          </div>
          <div className="mt-2 text-[8px] text-right uppercase tracking-[0.14em] text-slate-500">
            scroll to zoom · drag to orbit · {modeLabel.toLowerCase()} inspection
          </div>
        </div>

        {/* Mobile */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-3 md:hidden pointer-events-auto w-[92vw]">
          <div className="bg-white/95 border border-slate-300 shadow-lg p-2 grid grid-cols-5 gap-1">
            {activeCameraPresets.map((preset) => (
              <button key={preset.id} onClick={() => applyPreset(preset.id)} className="py-2 border border-slate-200 text-[9px]">
                {preset.id}
              </button>
            ))}
          </div>
        </div>
      </div>

      <VisualInspectionModal
        isOpen={inspectionOpen}
        onClose={() => setInspectionOpen(false)}
        activeObjectKey={objectKey || null}
      />
      <InnovationWorkshop
        open={workshopOpen}
        onClose={() => setWorkshopOpen(false)}
        object={objectMeta}
        selectedComponentId={selectedComponentId}
        componentTransforms={componentTransforms}
        onSelectComponent={onSelectComponent}
        onUpdateComponentTransform={onUpdateComponentTransform}
      />
    </>
  );
}
