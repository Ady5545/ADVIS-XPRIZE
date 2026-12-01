import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, TransformControls } from '@react-three/drei';
import { Expand, Minimize2, Move3D, Rotate3D, Scaling, Download, RotateCcw, Pencil, Eye, EyeOff } from 'lucide-react';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import * as THREE from 'three';
import type { CadModelData } from './CadTypes';

type TransformMode = 'translate' | 'rotate' | 'scale';

function CadMesh({
  model,
  sectionOffset = 0,
  sectionEnabled = false,
  color,
  wireframe,
}: {
  model: CadModelData;
  sectionOffset?: number;
  sectionEnabled?: boolean;
  color: string;
  wireframe: boolean;
}) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(model.mesh.positions, 3));
    if (model.mesh.normals) g.setAttribute('normal', new THREE.BufferAttribute(model.mesh.normals, 3));
    else g.computeVertexNormals();
    if (model.mesh.indices.length) g.setIndex(new THREE.BufferAttribute(model.mesh.indices, 1));
    g.computeBoundingBox();
    const center = g.boundingBox?.getCenter(new THREE.Vector3()) ?? new THREE.Vector3();
    g.translate(-center.x, -center.y, -center.z);
    g.computeBoundingSphere();
    const radius = g.boundingSphere?.radius ?? 0;
    if (radius > 0) g.scale(1.8 / radius, 1.8 / radius, 1.8 / radius);
    return g;
  }, [model]);

  const clippingPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(1, 0, 0), sectionOffset),
    [sectionOffset],
  );

  if (model.mesh.primitive === 'points') {
    return (
      <points geometry={geometry}>
        <pointsMaterial color={color} size={0.025} sizeAttenuation />
      </points>
    );
  }

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        metalness={0.62}
        roughness={0.28}
        wireframe={wireframe}
        side={THREE.DoubleSide}
        clippingPlanes={sectionEnabled ? [clippingPlane] : []}
        clipShadows={sectionEnabled}
      />
    </mesh>
  );
}

function ModelScene({
  model,
  sectionEnabled,
  sectionOffset,
  editing,
  mode,
  color,
  wireframe,
  groupRef,
}: {
  model: CadModelData;
  sectionEnabled: boolean;
  sectionOffset: number;
  editing: boolean;
  mode: TransformMode;
  color: string;
  wireframe: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 2, -2]} intensity={0.65} />
      <OfflineStudioEnvironment />
      <group ref={groupRef}>
        <CadMesh
          model={model}
          sectionEnabled={sectionEnabled}
          sectionOffset={sectionOffset}
          color={color}
          wireframe={wireframe}
        />
      </group>
      {editing && <TransformControls object={groupRef} mode={mode} size={0.8} />}
      <gridHelper args={[6, 24, '#0e7490', '#164e63']} position={[0, -1.0, 0]} />
      <ContactShadows position={[0, -1.0, 0]} opacity={0.42} scale={8} blur={2.2} far={4} />
      <OrbitControls makeDefault enabled={!editing} enableDamping dampingFactor={0.08} />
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
  const [color, setColor] = useState('#cbd5e1');
  const [wireframe, setWireframe] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const resetTransform = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.scale.set(1, 1, 1);
    group.updateMatrixWorld(true);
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
    const blob = new Blob([lines.join('\\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${model.name.replace(/\\.[^.]+$/, '')}-edited.obj`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [model.name]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen]);

  return (
    <div className={`${fullscreen ? 'fixed inset-0 z-[10000] rounded-none' : 'relative h-full min-h-[360px] rounded-xl'} flex flex-col overflow-hidden border border-cyan-500/25 bg-[#020617]`}>
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0b1220] px-3 py-2">
        <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-100 min-w-0">
          <span className="truncate max-w-[220px]">{model.name}</span>
          {editing && <span className="text-emerald-300">EDIT MODE</span>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => setEditing((value) => !value)} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${editing ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200' : 'border-cyan-400/25 text-cyan-100 hover:bg-cyan-400/10'}`}>
            <Pencil size={12} /> {editing ? 'DONE' : 'EDIT'}
          </button>
          <div className="flex items-center rounded border border-cyan-400/20 p-0.5">
            <button type="button" title="Move" aria-label="Move model" onClick={() => { setMode('translate'); setEditing(true); }} className={`p-1.5 rounded ${mode === 'translate' ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-400'}`}><Move3D size={13} /></button>
            <button type="button" title="Rotate" aria-label="Rotate model" onClick={() => { setMode('rotate'); setEditing(true); }} className={`p-1.5 rounded ${mode === 'rotate' ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-400'}`}><Rotate3D size={13} /></button>
            <button type="button" title="Scale" aria-label="Scale model" onClick={() => { setMode('scale'); setEditing(true); }} className={`p-1.5 rounded ${mode === 'scale' ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-400'}`}><Scaling size={13} /></button>
          </div>
          <label className="flex items-center gap-1 rounded border border-cyan-400/20 px-2 py-1 text-[10px] text-cyan-100" title="Model colour">
            <span>COLOR</span><input aria-label="Model color" type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-5 w-5 cursor-pointer bg-transparent" />
          </label>
          <button type="button" onClick={() => setWireframe((value) => !value)} title="Toggle wireframe" className="rounded border border-cyan-400/20 p-1.5 text-cyan-100 hover:bg-cyan-400/10">{wireframe ? <EyeOff size={13} /> : <Eye size={13} />}</button>
          <button type="button" onClick={resetTransform} title="Reset transform" className="rounded border border-cyan-400/20 p-1.5 text-cyan-100 hover:bg-cyan-400/10"><RotateCcw size={13} /></button>
          <button type="button" onClick={exportObj} className="inline-flex items-center gap-1 rounded border border-cyan-400/30 px-2 py-1.5 text-[10px] text-cyan-100 hover:bg-cyan-400/10"><Download size={12} /> EXPORT OBJ</button>
          <button type="button" onClick={() => setFullscreen((value) => !value)} aria-label={fullscreen ? 'Exit full screen' : 'Open full screen'} className="rounded border border-cyan-400/30 p-1.5 text-cyan-100 hover:bg-cyan-400/10">{fullscreen ? <Minimize2 size={14} /> : <Expand size={14} />}</button>
        </div>
      </div>
      {editing && (
        <div className="relative z-10 border-b border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-mono text-emerald-100/80">
          Drag the gizmo to move, rotate or scale the model. Camera orbit is paused while editing.
        </div>
      )}
      <div className="relative min-h-0 flex-1">
        <Canvas
          gl={{ localClippingEnabled: true }}
          camera={{ position: [3.6, 2.8, 4.2], fov: 42 }}
          dpr={[1, 1.6]}
        >
          <color attach="background" args={['#020617']} />
          <ModelScene
            model={model}
            sectionEnabled={sectionEnabled}
            sectionOffset={sectionOffset}
            editing={editing}
            mode={mode}
            color={color}
            wireframe={wireframe}
            groupRef={groupRef}
          />
        </Canvas>
      </div>
    </div>
  );
}
