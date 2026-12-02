import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { X, GitCompareArrows, AlertTriangle } from 'lucide-react';
import * as THREE from 'three';
import type { CadModelData } from './CadTypes';
import { identifyCadComponent } from './CadComponentCatalog';
import { areCadComparisonUnitsCompatible, getCadComparisonReferenceDimension, getCadModelSizeDelta, getCadModelUnits, summarizeCadModelComparison } from './CadModelComparison';

function makeDisplayGeometry(model: CadModelData, referenceDimension?: number | null) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(model.mesh.positions, 3));
  if (model.mesh.normals?.length) geometry.setAttribute('normal', new THREE.BufferAttribute(model.mesh.normals, 3));
  if (model.mesh.indices?.length) geometry.setIndex(new THREE.BufferAttribute(model.mesh.indices, 1));
  else geometry.setIndex(null);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const bounds = geometry.boundingBox?.clone() ?? new THREE.Box3();
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const maxDimension = referenceDimension && referenceDimension > 0
    ? referenceDimension
    : Math.max(size.x, size.y, size.z, 1e-6);
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.scale(3.2 / maxDimension, 3.2 / maxDimension, 3.2 / maxDimension);
  return { geometry, size: [size.x, size.y, size.z] as [number, number, number] };
}

function ComparisonScene({ model, color }: { model: CadModelData; color: string }) {
  const display = useMemo(() => makeDisplayGeometry(model), [model]);
  React.useEffect(() => () => display.geometry.dispose(), [display]);
  return (
    <>
      <color attach="background" args={['#050914']} />
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} />
      <mesh geometry={display.geometry}>
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.48} />
      </mesh>
      <gridHelper args={[8, 32, '#334155', '#1e293b']} position={[0, -1.8, 0]} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={0.25} maxDistance={24} />
    </>
  );
}


function ComparisonOverlayScene({
  primary,
  secondary,
  referenceDimension,
  offset,
  rotation,
  scale,
}: {
  primary: CadModelData;
  secondary: CadModelData;
  referenceDimension: number;
  offset: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}) {
  const primaryDisplay = useMemo(() => makeDisplayGeometry(primary, referenceDimension), [primary, referenceDimension]);
  const secondaryDisplay = useMemo(() => makeDisplayGeometry(secondary, referenceDimension), [secondary, referenceDimension]);
  React.useEffect(() => () => primaryDisplay.geometry.dispose(), [primaryDisplay]);
  React.useEffect(() => () => secondaryDisplay.geometry.dispose(), [secondaryDisplay]);

  return (
    <>
      <color attach="background" args={['#050914']} />
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} />
      <mesh geometry={primaryDisplay.geometry}>
        <meshStandardMaterial color="#60a5fa" metalness={0.2} roughness={0.55} transparent opacity={0.58} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={secondaryDisplay.geometry} position={offset} rotation={rotation} scale={scale}>
        <meshStandardMaterial color="#f0abfc" metalness={0.2} roughness={0.55} transparent opacity={0.58} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <gridHelper args={[8, 32, '#334155', '#1e293b']} position={[0, -1.8, 0]} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={0.25} maxDistance={24} />
    </>
  );
}

export function CadModelComparisonView({
  primary,
  secondary,
  onClose,
}: {
  primary: CadModelData;
  secondary: CadModelData;
  onClose: () => void;
}) {
  const [comparisonMode, setComparisonMode] = useState<'side-by-side' | 'overlay'>('side-by-side');
  const [overlayOffset, setOverlayOffset] = useState<[number, number, number]>([0, 0, 0]);
  const [overlayRotation, setOverlayRotation] = useState<[number, number, number]>([0, 0, 0]);
  const [overlayScale, setOverlayScale] = useState(1);
  const overlayReferenceDimension = useMemo(
    () => getCadComparisonReferenceDimension(primary, secondary),
    [primary, secondary],
  );
  const primaryComponents = useMemo(
    () => primary.components.map((component, index) => identifyCadComponent(component, index)),
    [primary],
  );
  const secondaryComponents = useMemo(
    () => secondary.components.map((component, index) => identifyCadComponent(component, index)),
    [secondary],
  );
  const summary = useMemo(
    () => summarizeCadModelComparison(
      primaryComponents.map((identity) => ({ name: identity.displayName })),
      secondaryComponents.map((identity) => ({ name: identity.displayName })),
    ),
    [primaryComponents, secondaryComponents],
  );
  const primaryUnits = getCadModelUnits(primary.format);
  const secondaryUnits = getCadModelUnits(secondary.format);
  const unitsCompatible = areCadComparisonUnitsCompatible(primary, secondary);
  const sizeDelta = getCadModelSizeDelta(primary, secondary);
  const formatSize = (model: CadModelData) => model.bounds
    ? model.bounds.size.map((value) => value.toFixed(3)).join(' × ')
    : 'Unavailable';

  return (
    <div data-cad-comparison="true" className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-cyan-300/25 bg-[#07101e] p-3 text-slate-100">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitCompareArrows size={17} className="text-cyan-200" />
          <div>
            <div className="text-xs font-mono font-semibold text-cyan-100">MODEL COMPARISON</div>
            <div className="text-[9px] text-slate-500">Geometry overview and source-name component matching</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setComparisonMode((mode) => mode === 'side-by-side' ? 'overlay' : 'side-by-side')}
            disabled={!overlayReferenceDimension}
            aria-pressed={comparisonMode === 'overlay'}
            className="rounded border border-cyan-300/25 px-2 py-1.5 text-[9px] font-mono text-cyan-100 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-40"
            title={!overlayReferenceDimension ? 'Both models need valid bounds for a shared-scale overlay' : 'Toggle side-by-side / translucent overlay'}
          >
            {comparisonMode === 'overlay' ? 'SIDE BY SIDE' : 'OVERLAY'}
          </button>
          <button type="button" onClick={onClose} aria-label="Close model comparison" className="rounded border border-white/15 p-1.5 text-slate-300 hover:bg-white/10"><X size={14} /></button>
        </div>
      </div>
      {!unitsCompatible && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-300/25 bg-amber-300/5 p-2 text-[10px] text-amber-100/80">
          <AlertTriangle size={14} className="shrink-0" />
          Units differ or are not verified. Dimensions are displayed independently; no numeric geometry delta is asserted.
        </div>
      )}
      {comparisonMode === 'overlay' && overlayReferenceDimension ? (
        <div className="relative min-h-[320px] flex-1 overflow-hidden rounded-lg border border-cyan-300/20 bg-[#050914]">
          <Canvas dpr={1} camera={{ position: [0, 3.5, 8], fov: 42, near: 0.01, far: 100 }}>
            <ComparisonOverlayScene primary={primary} secondary={secondary} referenceDimension={overlayReferenceDimension} offset={overlayOffset} rotation={overlayRotation} scale={overlayScale} />
          </Canvas>
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-3 rounded-lg border border-white/10 bg-[#050914]/80 px-3 py-2 text-[9px] font-mono">
            <span className="text-blue-200">BLUE · ORIGINAL</span>
            <span className="text-fuchsia-200">MAGENTA · COMPARISON</span>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 rounded bg-[#050914]/80 px-2 py-1 text-[9px] text-slate-400">
            Shared size scale; both models are centred for visual inspection. Coordinate alignment is not inferred.
          </div>
        </div>
      ) : (
        <div className="grid min-h-[280px] flex-1 grid-cols-1 gap-2 lg:grid-cols-2">
          <div className="flex min-h-[250px] flex-col overflow-hidden rounded-lg border border-blue-300/20 bg-[#050914]">
            <div className="border-b border-blue-300/15 px-3 py-2">
              <div className="truncate text-[10px] font-mono text-blue-100">{primary.name}</div>
              <div className="text-[9px] text-slate-500">{primary.format} · {primaryComponents.length.toLocaleString()} components · {primaryUnits}</div>
              <div className="text-[9px] text-slate-500">Bounds: {formatSize(primary)} {primaryUnits}</div>
            </div>
            <div className="relative min-h-[220px] flex-1">
              <Canvas frameloop="demand" dpr={1} camera={{ position: [0, 3.5, 8], fov: 42, near: 0.01, far: 100 }}>
                <ComparisonScene model={primary} color="#60a5fa" />
              </Canvas>
              <div className="pointer-events-none absolute bottom-2 left-2 text-[9px] font-mono text-blue-200/70">LEFT · ORIGINAL</div>
            </div>
          </div>
          <div className="flex min-h-[250px] flex-col overflow-hidden rounded-lg border border-fuchsia-300/20 bg-[#050914]">
            <div className="border-b border-fuchsia-300/15 px-3 py-2">
              <div className="truncate text-[10px] font-mono text-fuchsia-100">{secondary.name}</div>
              <div className="text-[9px] text-slate-500">{secondary.format} · {secondaryComponents.length.toLocaleString()} components · {secondaryUnits}</div>
              <div className="text-[9px] text-slate-500">Bounds: {formatSize(secondary)} {secondaryUnits}</div>
            </div>
            <div className="relative min-h-[220px] flex-1">
              <Canvas dpr={1} camera={{ position: [0, 3.5, 8], fov: 42, near: 0.01, far: 100 }}>
                <ComparisonScene model={secondary} color="#f0abfc" />
              </Canvas>
              <div className="pointer-events-none absolute bottom-2 left-2 text-[9px] font-mono text-fuchsia-200/70">RIGHT · COMPARISON</div>
            </div>
          </div>
        </div>
      )}
      {comparisonMode === 'overlay' && overlayReferenceDimension && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-white/[.025] p-2 sm:grid-cols-4" aria-label="Manual comparison alignment controls">
          <div className="col-span-full text-[9px] text-amber-100/70">Manual visual adjustment only. Offsets use normalized viewer space; they do not establish shared coordinates or engineering scale.</div>
          {(['X', 'Y', 'Z'] as const).map((axis, index) => (
            <label key={axis} className="text-[9px] text-slate-400">Comparison offset {axis}
              <input type="range" min="-3" max="3" step="0.05" value={overlayOffset[index]} onChange={(event) => setOverlayOffset((current) => current.map((value, axisIndex) => axisIndex === index ? Number(event.target.value) : value) as [number, number, number])} className="mt-1 w-full" />
            </label>
          ))}
          <label className="text-[9px] text-slate-400">Comparison scale
            <input type="range" min="0.25" max="4" step="0.05" value={overlayScale} onChange={(event) => setOverlayScale(Number(event.target.value))} className="mt-1 w-full" />
          </label>
          {(['X', 'Y', 'Z'] as const).map((axis, index) => (
            <label key={`rotation-${axis}`} className="text-[9px] text-slate-400">Rotation {axis}
              <input type="range" min="-180" max="180" step="1" value={THREE.MathUtils.radToDeg(overlayRotation[index])} onChange={(event) => setOverlayRotation((current) => current.map((value, axisIndex) => axisIndex === index ? THREE.MathUtils.degToRad(Number(event.target.value)) : value) as [number, number, number])} className="mt-1 w-full" />
            </label>
          ))}
          <button type="button" onClick={() => { setOverlayOffset([0, 0, 0]); setOverlayRotation([0, 0, 0]); setOverlayScale(1); }} className="rounded border border-white/15 px-2 py-1 text-[9px] text-slate-200">RESET ALIGNMENT</button>
        </div>
      )}
      {sizeDelta && (
        <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/[.04] px-3 py-2 text-[9px] text-cyan-100/80">
          Bounding-size delta (comparison − original): {sizeDelta.map((value) => value.toFixed(3)).join(' × ')} mm
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          ['Unique name matches', summary.uniqueNameMatches],
          ['Ambiguous name groups', summary.ambiguousNameGroups],
          ['Only in original', summary.onlyInPrimary],
          ['Only in comparison', summary.onlyInSecondary],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded border border-white/10 bg-white/[.025] p-2">
            <div className="text-[9px] uppercase text-slate-500">{label}</div>
            <div className="mt-1 text-lg font-semibold tabular-nums text-slate-100">{Number(value).toLocaleString()}</div>
          </div>
        ))}
      </div>
      <div className="max-h-36 overflow-y-auto rounded-lg border border-white/10">
        <div className="grid grid-cols-2 gap-2 border-b border-white/10 px-3 py-2 text-[9px] uppercase text-slate-500">
          <span>Original components</span><span>Comparison components</span>
        </div>
        <div className="grid grid-cols-2 gap-2 px-3 py-2 text-[9px] text-slate-400">
          <div>{primaryComponents.slice(0, 40).map((part, index) => <div key={primary.components[index].id} className="truncate py-0.5">{part.displayName} <span className="text-slate-600">· {part.confidence}</span></div>)}</div>
          <div>{secondaryComponents.slice(0, 40).map((part, index) => <div key={secondary.components[index].id} className="truncate py-0.5">{part.displayName} <span className="text-slate-600">· {part.confidence}</span></div>)}</div>
        </div>
      </div>
      <div className="shrink-0 text-[9px] leading-relaxed text-slate-500">
        Component matching uses unique normalized names only. Similar names are not proof of identical geometry, function or engineering equivalence. The 3D view uses combined display meshes and is intended for visual comparison, not metrology or certification.
      </div>
    </div>
  );
}
