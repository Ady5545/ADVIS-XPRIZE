import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, ContactShadows, OrbitControls, TransformControls } from '@react-three/drei';
import {
  Expand, Minimize2, Move3D, Rotate3D, Scaling, Download, RotateCcw,
  Pencil, Eye, EyeOff, Palette, ChevronDown, ChevronUp, Check,
} from 'lucide-react';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import * as THREE from 'three';
import type { CadMeshData, CadModelComponent, CadModelData } from './CadTypes';

type TransformMode = 'translate' | 'rotate' | 'scale';

const DEFAULT_PART_COLOR = '#cbd5e1';

function meshBounds(mesh: CadMeshData) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  geometry.computeBoundingBox();
  const box = geometry.boundingBox?.clone() ?? new THREE.Box3();
  geometry.dispose();
  return box;
}

function makeGeometry(mesh: CadMeshData, center: THREE.Vector3, scale: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  if (mesh.normals?.length) geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
  if (mesh.uvs?.length) geometry.setAttribute('uv', new THREE.BufferAttribute(mesh.uvs, 2));
  else if (mesh.primitive !== 'points') geometry.computeVertexNormals();
  if (mesh.indices?.length) geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.scale(scale, scale, scale);
  geometry.computeBoundingSphere();
  return geometry;
}

function CadPart({
  component,
  center,
  scale,
  color,
  wireframe,
  sectionEnabled,
  sectionOffset,
  selected,
  onSelect,
}: {
  component: CadModelComponent;
  center: THREE.Vector3;
  scale: number;
  color: string;
  wireframe: boolean;
  sectionEnabled: boolean;
  sectionOffset: number;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const geometry = useMemo(
    () => makeGeometry(component.mesh, center, scale),
    [component, center, scale],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const clippingPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(1, 0, 0), sectionOffset),
    [sectionOffset],
  );

  const displayMaterial = useMemo(() => {
    const cloneOne = (source?: THREE.Material) => {
      const material = source?.clone() ?? new THREE.MeshStandardMaterial({ metalness: 0.62, roughness: 0.28 });
      if ('color' in material) (material as THREE.MeshStandardMaterial).color.set(color);
      if (material instanceof THREE.MeshStandardMaterial) {
        material.wireframe = wireframe;
        material.side = THREE.DoubleSide;
        material.clippingPlanes = sectionEnabled ? [clippingPlane] : [];
        material.clipShadows = sectionEnabled;
        material.emissive.set(selected ? color : '#000000');
        material.emissiveIntensity = selected ? 0.12 : 0;
      }
      return material;
    };
    return Array.isArray(component.material) ? component.material.map(cloneOne) : cloneOne(component.material);
  }, [component.material, color, wireframe, sectionEnabled, clippingPlane, selected]);
  useEffect(() => () => {
    (Array.isArray(displayMaterial) ? displayMaterial : [displayMaterial]).forEach((material) => material.dispose());
  }, [displayMaterial]);

  if (component.mesh.primitive === 'points') {
    return (
      <points geometry={geometry} onClick={(event) => { event.stopPropagation(); onSelect(component.id); }}>
        <pointsMaterial color={color} size={0.025} sizeAttenuation />
      </points>
    );
  }

  return (
    <mesh
      geometry={geometry}
      castShadow
      receiveShadow
      onClick={(event) => { event.stopPropagation(); onSelect(component.id); }}
    >
      <primitive object={displayMaterial} attach="material" />
    </mesh>
  );
}

function ModelScene({
  model,
  components,
  colors,
  selectedId,
  onSelect,
  sectionEnabled,
  sectionOffset,
  editing,
  mode,
  wireframe,
  groupRef,
}: {
  model: CadModelData;
  components: CadModelComponent[];
  colors: Record<string, string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  sectionEnabled: boolean;
  sectionOffset: number;
  editing: boolean;
  mode: TransformMode;
  wireframe: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  const bounds = useMemo(() => meshBounds(model.mesh), [model.mesh]);
  const center = useMemo(() => bounds.getCenter(new THREE.Vector3()), [bounds]);
  const radius = useMemo(() => {
    const sphere = new THREE.Sphere();
    bounds.getBoundingSphere(sphere);
    return sphere.radius || 1;
  }, [bounds]);
  const scale = 1.8 / radius;

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 2, -2]} intensity={0.65} />
      <OfflineStudioEnvironment />
      <Bounds fit clip margin={1.35}>
        <group ref={groupRef}>
          {components.map((component) => (
            <CadPart
              key={component.id}
              component={component}
              center={center}
              scale={scale}
              color={colors[component.id] || component.color || DEFAULT_PART_COLOR}
              wireframe={wireframe}
              sectionEnabled={sectionEnabled}
              sectionOffset={sectionOffset}
              selected={selectedId === component.id}
              onSelect={onSelect}
            />
          ))}
        </group>
      </Bounds>
      {editing && <TransformControls object={groupRef} mode={mode} size={0.8} />}
      <gridHelper args={[6, 24, '#8b1237', '#3f1020']} position={[0, -1.0, 0]} />
      <ContactShadows position={[0, -1.0, 0]} opacity={0.42} scale={8} blur={2.2} far={4} />
      <OrbitControls makeDefault enabled={!editing} enableDamping dampingFactor={0.08} minDistance={2.2} maxDistance={12} />
    </>
  );
}

export function CadModelCanvas({
  model,
  sectionEnabled = false,
  sectionOffset = 0,
}: {
  model: CadModelData;
  sectionEnabled?: boolean;
  sectionOffset?: number;
}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [mode, setMode] = useState<TransformMode>('translate');
  const [wireframe, setWireframe] = useState(false);
  const [componentsOpen, setComponentsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [colors, setColors] = useState<Record<string, string>>({});
  const groupRef = useRef<THREE.Group>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const components = useMemo<CadModelComponent[]>(() => (
    model.components?.length
      ? model.components
      : [{ id: 'whole-model', name: model.name, mesh: model.mesh, color: DEFAULT_PART_COLOR, segmentation: 'whole-mesh', confidence: 'unsplit' }]
  ), [model]);

  useEffect(() => {
    setColors(Object.fromEntries(components.map((part) => [part.id, part.color || DEFAULT_PART_COLOR])));
    setSelectedId(components[0]?.id ?? null);
    setComponentsOpen(false);
    setEditing(false);
  }, [components]);

  const resetTransform = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.scale.set(1, 1, 1);
    group.updateMatrixWorld(true);
  }, []);

  const setPartColor = useCallback((id: string, value: string) => {
    setColors((current) => ({ ...current, [id]: value }));
  }, []);

  const exportObj = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.updateMatrixWorld(true);
    const lines = [`# ADVIS edited model exported from ${model.name}`];
    let vertexOffset = 1;
    group.traverse((child) => {
      if (!(child instanceof THREE.Mesh) && !(child instanceof THREE.Points)) return;
      const geometry = child.geometry.clone();
      geometry.applyMatrix4(child.matrixWorld);
      const position = geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        lines.push(`v ${position.getX(i)} ${position.getY(i)} ${position.getZ(i)}`);
      }
      const index = geometry.getIndex();
      if (child instanceof THREE.Mesh) {
        if (index) {
          for (let i = 0; i + 2 < index.count; i += 3) {
            lines.push(`f ${index.getX(i) + vertexOffset} ${index.getX(i + 1) + vertexOffset} ${index.getX(i + 2) + vertexOffset}`);
          }
        } else {
          for (let i = 0; i + 2 < position.count; i += 3) {
            lines.push(`f ${i + vertexOffset} ${i + 1 + vertexOffset} ${i + 2 + vertexOffset}`);
          }
        }
      }
      vertexOffset += position.count;
      geometry.dispose();
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${model.name.replace(/\.[^.]+$/, '')}-edited.obj`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [model.name]);

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === viewerRef.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const element = viewerRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen();
      else if (element.requestFullscreen) await element.requestFullscreen();
      else setFullscreen((value) => !value);
    } catch (error) {
      console.error('CAD viewer fullscreen request failed', error);
    }
  }, []);

  const viewer = (
    <div
      ref={viewerRef}
      className={`${fullscreen
        ? 'fixed inset-0 z-[10000] h-[100dvh] w-screen rounded-none'
        : 'relative h-full min-h-[420px] w-full rounded-xl'}
        flex flex-col overflow-hidden border border-rose-500/25 bg-[#020617]`}
      style={fullscreen ? { height: '100dvh', width: '100vw' } : undefined}
    >
      <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-rose-500/20 bg-[#0b1220] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-[10px] font-mono text-rose-100">
          <span className="max-w-[220px] truncate">{model.name}</span>
          {editing && <span className="text-emerald-300">EDIT MODE</span>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => setComponentsOpen((value) => !value)} aria-expanded={componentsOpen} className="inline-flex items-center gap-1 rounded border border-rose-400/25 px-2 py-1.5 text-[10px] font-mono text-rose-100 hover:bg-rose-400/10">
            <Palette size={12} /> PART COLORS ({components.length}) {componentsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button type="button" onClick={() => setEditing((value) => !value)} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${editing ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            <Pencil size={12} /> {editing ? 'DONE' : 'EDIT'}
          </button>
          <div className="flex items-center rounded border border-rose-400/20 p-0.5">
            <button type="button" title="Move" aria-label="Move model" onClick={() => { setMode('translate'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'translate' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Move3D size={13} /></button>
            <button type="button" title="Rotate" aria-label="Rotate model" onClick={() => { setMode('rotate'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'rotate' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Rotate3D size={13} /></button>
            <button type="button" title="Scale" aria-label="Scale model" onClick={() => { setMode('scale'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'scale' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Scaling size={13} /></button>
          </div>
          <button type="button" onClick={() => setWireframe((value) => !value)} title="Toggle wireframe" className="rounded border border-rose-400/20 p-1.5 text-rose-100 hover:bg-rose-400/10">{wireframe ? <EyeOff size={13} /> : <Eye size={13} />}</button>
          <button type="button" onClick={resetTransform} title="Reset transform" className="rounded border border-rose-400/20 p-1.5 text-rose-100 hover:bg-rose-400/10"><RotateCcw size={13} /></button>
          <button type="button" onClick={exportObj} className="inline-flex items-center gap-1 rounded border border-rose-400/30 px-2 py-1.5 text-[10px] text-rose-100 hover:bg-rose-400/10"><Download size={12} /> EXPORT OBJ</button>
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Open full screen'} className="rounded border border-rose-400/30 p-1.5 text-rose-100 hover:bg-rose-400/10">{fullscreen ? <Minimize2 size={14} /> : <Expand size={14} />}</button>
        </div>
      </div>

      {editing && (
        <div className="relative z-10 shrink-0 border-b border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-mono text-emerald-100/80">
          Drag the gizmo to move, rotate or scale the complete model. Camera orbit is paused while editing.
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <Canvas
          resize={{ scroll: false, debounce: { resize: 0 } }}
          gl={{ localClippingEnabled: true }}
          camera={{ position: [4.8, 3.8, 5.6], fov: 42, near: 0.01, far: 1000 }}
          dpr={[1, 1.5]}
        >
          <color attach="background" args={['#020617']} />
          <ModelScene
            model={model}
            components={components}
            colors={colors}
            selectedId={selectedId}
            onSelect={setSelectedId}
            sectionEnabled={sectionEnabled}
            sectionOffset={sectionOffset}
            editing={editing}
            mode={mode}
            wireframe={wireframe}
            groupRef={groupRef}
          />
        </Canvas>
        {componentsOpen && (
          <aside className="absolute right-3 top-3 z-10 flex max-h-[min(70%,620px)] w-[min(340px,calc(100%-24px))] flex-col overflow-hidden rounded-xl border border-rose-400/30 bg-[#080d18]/95 shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-rose-400/20 px-3 py-2">
              <div className="text-[11px] font-mono font-semibold text-rose-100">INDIVIDUAL COMPONENT COLORS</div>
              <button type="button" onClick={() => setComponentsOpen(false)} aria-label="Close component colors" className="rounded p-1 text-slate-300 hover:bg-white/10"><Minimize2 size={13} /></button>
            </div>
            <div className="custom-scrollbar min-h-0 overflow-y-auto p-2">
              {components.map((part, index) => (
                <div key={part.id} className={`mb-1 flex items-center gap-2 rounded-lg border px-2 py-2 ${selectedId === part.id ? 'border-rose-300/50 bg-rose-400/10' : 'border-white/10 bg-white/[0.025]'}`}>
                  <button type="button" onClick={() => setSelectedId(part.id)} className="min-w-0 flex-1 truncate text-left text-[11px] text-slate-100" title={part.name}>
                    <span className="mr-2 text-slate-500">{String(index + 1).padStart(2, '0')}</span>{part.name}
                    <span className="ml-1 text-[9px] text-slate-500">{part.confidence === 'source-defined' ? 'SOURCE' : part.confidence === 'geometry-derived' ? 'AUTO' : 'WHOLE MESH'}</span>
                    {selectedId === part.id && <Check size={11} className="ml-1 inline text-emerald-300" />}
                  </button>
                  <input
                    type="color"
                    aria-label={`Color for ${part.name}`}
                    title={`Change ${part.name} color`}
                    value={colors[part.id] || part.color || DEFAULT_PART_COLOR}
                    onChange={(event) => setPartColor(part.id, event.target.value)}
                    className="h-7 w-9 shrink-0 cursor-pointer rounded border border-white/20 bg-transparent p-0.5"
                  />
                </div>
              ))}
            </div>
            <div className="shrink-0 border-t border-rose-400/20 px-3 py-2 text-[10px] text-slate-400">
              {components.length} separately editable mesh component{components.length === 1 ? '' : 's'}
            </div>
          </aside>
        )}
      </div>
    </div>
  );

  return viewer;
}
