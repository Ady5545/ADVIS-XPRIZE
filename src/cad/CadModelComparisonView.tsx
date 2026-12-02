import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { X, GitCompareArrows, AlertTriangle } from 'lucide-react';
import * as THREE from 'three';
import type { CadModelData } from './CadTypes';
import { buildCadPartsCatalogue } from './CadComponentCatalog';

function unitsFor(format: CadModelData['format']): string {
  return ['STEP', 'STP', 'BREP'].includes(format) ? 'mm' : 'source units (unverified)';
}

function makeDisplayGeometry(model: CadModelData) {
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
  const maxDimension = Math.max(size.x, size.y, size.z, 1e-6);
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.scale(3.2 / maxDimension, 3.2 / maxDimension, 3.2 / maxDimension);
  return { geometry, size: [size.x, size.y, size.z] as [number, number, number] };
}

function ComparisonScene({ primary, secondary }: { primary: CadModelData; secondary: CadModelData }) {
  const left = useMemo(() => makeDisplayGeometry(primary), [primary]);
  const right = useMemo(() => makeDisplayGeometry(secondary), [secondary]);
  React.useEffect(() => () => { left.geometry.dispose(); right.geometry.dispose(); }, [left, right]);

  return (
    <>
      <color attach="background" args={['#050914']} />
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} />
      <group position={[-2.15, 0, 0]}>
        <mesh geometry={left.geometry}>
          <meshStandardMaterial color="#60a5fa" metalness={0.35} roughness={0.48} />
        </mesh>
      </group>
      <group position={[2.15, 0, 0]}>
        <mesh geometry={right.geometry}>
          <meshStandardMaterial color="#f0abfc" metalness={0.35} roughness={0.48} />
        </mesh>
      </group>
      <gridHelper args={[12, 48, '#334155', '#1e293b']} position={[0, -1.8, 0]} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1} maxDistance={24} />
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
  const primaryCatalogue = useMemo(() => buildCadPartsCatalogue(primary.components || [], primary.format), [primary]);
  const secondaryCatalogue = useMemo(() => buildCadPartsCatalogue(secondary.components || [], secondary.format), [secondary]);
  const summary = useMemo(() => {
    const makeIndex = (rows: typeof primaryCatalogue) => {
      const map = new Map<string, typeof rows>();
      for (const row of rows) {
        const key = row.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        if (!key) continue;
        const current = map.get(key) || [];
        current.push(row);
        map.set(key, current);
      }
      return map;
    };
    const leftIndex = makeIndex(primaryCatalogue);
    const rightIndex = makeIndex(secondaryCatalogue);
    let matched = 0;
    let ambiguous = 0;
    let onlyPrimary = 0;
    for (const [key, rows] of leftIndex) {
      const others = rightIndex.get(key) || [];
      if (rows.length === 1 && others.length === 1) matched += 1;
      else if (others.length > 0) ambiguous += rows.length;
      else onlyPrimary += rows.length;
    }
    let onlySecondary = 0;
    for (const [key, rows] of rightIndex) {
      if (!leftIndex.has(key)) onlySecondary += rows.length;
    }
    return { matched, ambiguous, onlyPrimary, onlySecondary };
  }, [primaryCatalogue, secondaryCatalogue]);

  const primaryUnits = unitsFor(primary.format);
  const secondaryUnits = unitsFor(secondary.format);
  const unitsCompatible = primaryUnits === secondaryUnits;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-cyan-300/25 bg-[#07101e] p-3 text-slate-100">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitCompareArrows size={17} className="text-cyan-200" />
          <div>
            <div className="text-xs font-mono font-semibold text-cyan-100">MODEL COMPARISON</div>
            <div className="text-[9px] text-slate-500">Geometry overview and source-name component matching</div>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close model comparison" className="rounded border border-white/15 p-1.5 text-slate-300 hover:bg-white/10"><X size={14} /></button>
      </div>
      {!unitsCompatible && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-300/25 bg-amber-300/5 p-2 text-[10px] text-amber-100/80">
          <AlertTriangle size={14} className="shrink-0" />
          Units differ or are not verified. Dimensions are displayed independently; no numeric geometry delta is asserted.
        </div>
      )}
      <div className="grid min-h-[280px] flex-1 grid-cols-1 gap-2 lg:grid-cols-2">
        <div className="flex min-h-[250px] flex-col overflow-hidden rounded-lg border border-blue-300/20 bg-[#050914]">
          <div className="border-b border-blue-300/15 px-3 py-2">
            <div className="truncate text-[10px] font-mono text-blue-100">{primary.name}</div>
            <div className="text-[9px] text-slate-500">{primary.format} · {primary.components.length.toLocaleString()} components · {primaryUnits}</div>
          </div>
          <div className="relative min-h-[220px] flex-1">
            <Canvas dpr={1} camera={{ position: [0, 3.5, 8], fov: 42, near: 0.01, far: 100 }}>
              <ComparisonScene primary={primary} secondary={secondary} />
            </Canvas>
            <div className="pointer-events-none absolute bottom-2 left-2 text-[9px] font-mono text-blue-200/70">LEFT · ORIGINAL</div>
          </div>
        </div>
        <div className="flex min-h-[250px] flex-col overflow-hidden rounded-lg border border-fuchsia-300/20 bg-[#050914]">
          <div className="border-b border-fuchsia-300/15 px-3 py-2">
            <div className="truncate text-[10px] font-mono text-fuchsia-100">{secondary.name}</div>
            <div className="text-[9px] text-slate-500">{secondary.format} · {secondary.components.length.toLocaleString()} components · {secondaryUnits}</div>
          </div>
          <div className="relative min-h-[220px] flex-1">
            <Canvas dpr={1} camera={{ position: [0, 3.5, 8], fov: 42, near: 0.01, far: 100 }}>
              <ComparisonScene primary={primary} secondary={secondary} />
            </Canvas>
            <div className="pointer-events-none absolute bottom-2 left-2 text-[9px] font-mono text-fuchsia-200/70">RIGHT · COMPARISON</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          ['Unique name matches', summary.matched],
          ['Ambiguous name groups', summary.ambiguous],
          ['Only in original', summary.onlyPrimary],
          ['Only in comparison', summary.onlySecondary],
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
          <div>{primaryCatalogue.slice(0, 40).map((part) => <div key={part.componentId} className="truncate py-0.5">{part.name} <span className="text-slate-600">· {part.identificationConfidence}</span></div>)}</div>
          <div>{secondaryCatalogue.slice(0, 40).map((part) => <div key={part.componentId} className="truncate py-0.5">{part.name} <span className="text-slate-600">· {part.identificationConfidence}</span></div>)}</div>
        </div>
      </div>
      <div className="shrink-0 text-[9px] leading-relaxed text-slate-500">
        Component matching uses unique normalized names only. Similar names are not proof of identical geometry, function or engineering equivalence. The 3D view uses combined display meshes and is intended for visual comparison, not metrology or certification.
      </div>
    </div>
  );
}
