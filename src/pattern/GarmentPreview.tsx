// The drafted outlines are wrapped onto elliptical body rings, then optionally draped (see drapeWasm.ts and rust/advis-drape).
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Maximize, RotateCcw, RotateCw } from 'lucide-react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { HIP_DEPTH, spanAt, type Pattern, type PatternPiece } from './drafting';
import { fabricSwatchPixels,type FabricSwatch } from './FabricSwatches';

type PieceId = PatternPiece['id'];
const INSPECTION_COLOUR = '#25b8cf';
const DEPTH = 0.72;
/** Ellipse perimeter (Ramanujan) for half-axes 1 and DEPTH. */
const UNIT_PERIMETER = Math.PI * (3 * (1 + DEPTH) - Math.sqrt((3 + DEPTH) * (1 + 3 * DEPTH)));
const radiusFor = (circumference: number) => circumference / UNIT_PERIMETER;
const ARM_ANGLE = 0.2;
const FORM_COLOUR = '#c0b7aa';
const STAND_COLOUR = '#536879';

function shapedTube(rings: ReadonlyArray<readonly [number, number, number]>) {
  const profile = new THREE.CatmullRomCurve3(rings.map(([y, width, depth]) => new THREE.Vector3(y, width, depth)));
  const samples = profile.getPoints(48);
  return surface(48, 40, (u, v) => {
    const { x: y, y: width, z: depth } = samples[Math.round(v * 48)];
    const angle = u * Math.PI * 2;
    return [Math.cos(angle) * width, y, Math.sin(angle) * depth];
  });
}

function surface(rows: number, columns: number, at: (u: number, v: number) => [number, number, number], reverse = false) {
  const positions: number[] = [];
  const indices: number[] = [];
  const uvs:number[]=[];
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= columns; c += 1) {
      const u=c/columns,v=r/rows;positions.push(...at(u,v));uvs.push(u,1-v);
    }
  }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      const a = r * (columns + 1) + c;
      const b = a + columns + 1;
      if (reverse) indices.push(a, a + 1, b, a + 1, b + 1, b);
      else indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Round the display surface between draft landmarks without moving those landmarks. */
function silhouetteWidth(piece: PatternPiece, y: number) {
  const levels = piece.widths;
  const next = levels.findIndex((level) => level.y >= y);
  if (next <= 0) return (next === 0 ? levels[0] : levels[levels.length - 1]).to;
  const from = levels[next - 1];
  const to = levels[next];
  const span = to.y - from.y;
  const t = (y - from.y) / span;
  const slope = (a: typeof from, b: typeof from) => (b.to - a.to) / (b.y - a.y);
  const blend = (a: number, b: number) => a * b > 0 ? 2 * a * b / (a + b) : 0;
  const gradient = slope(from, to);
  const before = next > 1 ? blend(slope(levels[next - 2], from), gradient) : 0;
  const after = next + 1 < levels.length ? blend(gradient, slope(to, levels[next + 1])) : gradient;
  return THREE.MathUtils.lerp(from.to, to.to, t * t * (3 - 2 * t))
    + span * (before * t * (1 - t) ** 2 - after * t * t * (1 - t));
}

/** Weld the lighting across coincident panel edges while keeping panels independently selectable. */
function smoothPanelNormals(panels: THREE.BufferGeometry[]) {
  const shared = new Map<string, { sum: THREE.Vector3; indices: Array<[THREE.BufferAttribute, number]> }>();
  for (const panel of panels) {
    const position = panel.getAttribute('position');
    const normal = panel.getAttribute('normal') as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const key = [position.getX(i), position.getY(i), position.getZ(i)].map((axis) => Math.round(axis * 200)).join(',');
      const group = shared.get(key) ?? { sum: new THREE.Vector3(), indices: [] };
      group.sum.x += normal.getX(i);
      group.sum.y += normal.getY(i);
      group.sum.z += normal.getZ(i);
      group.indices.push([normal, i]);
      shared.set(key, group);
    }
  }
  for (const { sum, indices } of shared.values()) {
    if (indices.length < 2 || sum.lengthSq() < 0.01) continue;
    sum.normalize();
    for (const [normal, index] of indices) normal.setXYZ(index, sum.x, sum.y, sum.z);
  }
}

function garmentSurfaces({ pieces, underarmY, waistY, measurements }: Pattern) {
  const shoulderX = measurements.shoulder / 2;
  const panels = pieces.filter((piece) => piece.id !== 'sleeve').flatMap((piece) => {
    const face = piece.id === 'front' ? 1 : -1;
    const hemY = piece.widths[piece.widths.length - 1].y;
    return [1, -1].map((side) => {
      const geometry = surface(80, 16, (u, v) => {
        const y = v * hemY;
        const [inner, outer] = spanAt(piece.half, y);
        const x = inner + u * (outer - inner);
        const quarter = silhouetteWidth(piece, Math.max(y, underarmY));
        const radius = radiusFor(4 * quarter);
        const angle = (y >= underarmY ? u : Math.min(1, x / quarter)) * (Math.PI / 2);
        // Fade into the torso without a sudden lighting band across the underarm.
        const shoulderLine = 4 * Math.max(0, x - 7.5) / (shoulderX - 7.5);
        const closing = y >= underarmY ? 1
          : 0.45 + 0.55 * THREE.MathUtils.smoothstep(y, shoulderLine, underarmY);
        const px = side * radius * Math.sin(angle);
        const pz = face * DEPTH * radius * Math.cos(angle) * closing;
        const azimuth = Math.atan2(pz, px);
        const foldStart = waistY + Math.min(HIP_DEPTH, (hemY - waistY) * 0.55);
        const fold = THREE.MathUtils.smootherstep(y, foldStart, hemY);
        const ripple = Math.cos(azimuth * 7 + fold * 0.45) + 0.3 * Math.sin(azimuth * 11 - fold);
        const fullness = 1 + 0.052 * fold * ripple;
        return [px * fullness, waistY - y + 0.55 * fold * ripple, pz * fullness];
      }, face !== side);
      geometry.userData.pieceId = piece.id;
      return geometry;
    });
  });
  smoothPanelNormals(panels);

  const shoulders = underarmY === 0 ? [] : [1, -1].map((side) => {
    const quarter = silhouetteWidth(pieces[0], underarmY);
    const radius = radiusFor(4 * quarter);
    return surface(4, 16, (u, v) => {
      const x = 7.5 + u * (shoulderX - 7.5);
      const angle = Math.min(1, x / quarter) * (Math.PI / 2);
      const z = DEPTH * radius * Math.cos(angle) * 0.45;
      return [side * radius * Math.sin(angle), waistY - 4 * u + 0.55 * Math.sin(v * Math.PI), (1 - 2 * v) * z];
    }, side < 0);
  });
  return [...panels, ...shoulders];
}

/** Display form only. The underlying body and drafted measurements remain separate. */
function mannequinTorso({ measurements: m }: Pattern) {
  const bust = radiusFor(m.bust);
  const waist = radiusFor(m.waist);
  const hip = radiusFor(m.hip);
  return shapedTube([
    [m.backLength + 6, 0, 0], [m.backLength + 5.9, 4.6, 4.3],
    [m.backLength, 5.2, 4.6],
    [m.backLength - 5, m.shoulder * 0.42, DEPTH * bust * 0.29],
    [m.backLength - (m.bust / 12 + 13), bust * 0.94, DEPTH * bust * 0.93],
    [0, waist * 0.9, DEPTH * waist * 0.9],
    [-HIP_DEPTH / 2, (waist + hip) * 0.44, DEPTH * (waist + hip) * 0.44],
    [-HIP_DEPTH, hip * 0.88, DEPTH * hip * 0.88],
    [-HIP_DEPTH - 9, hip * 0.73, DEPTH * hip * 0.69],
    [-HIP_DEPTH - 11, 0, 0],
  ]);
}

function mannequinArm({ measurements: m }: Pattern) {
  const upper = m.upperArm / (2 * Math.PI);
  const length = m.armLength;
  return shapedTube([
    [1, 0, 0], [-2, upper * 0.95, upper * 0.97], [-length * 0.2, upper * 0.91, upper * 0.89],
    [-length * 0.48, upper * 0.71, upper * 0.68], [-length * 0.63, upper * 0.72, upper * 0.66],
    [-length * 0.85, upper * 0.49, upper * 0.44], [-length, upper * 0.38, upper * 0.31],
    [-length - 1, 0, 0],
  ]);
}

function GarmentSleeve({ side, shoulderX, shoulderY, length, top, bottom, color, onSelect, map }: {
  side: number; shoulderX: number; shoulderY: number; length: number; top: number; bottom: number;
  color: string; onSelect: () => void; map: THREE.Texture | null;
}) {
  const geometry = useMemo(() => {
    const sleeve = surface(28, 48, (u, v) => {
      const theta = u * Math.PI * 2;
      const outward = side * Math.cos(theta);
      const cap = 1 - THREE.MathUtils.smoothstep(v, 0, 0.3);
      const shoulderRoundness = THREE.MathUtils.smoothstep(v, 0, 0.13);
      const radius = THREE.MathUtils.lerp(top, bottom, v) * (0.72 + 0.28 * shoulderRoundness + 0.12 * cap);
      const bend = THREE.MathUtils.smoothstep(v, 0.25, 1) * Math.min(length * 0.02, 0.8);
      return [
        Math.cos(theta) * radius + side * bend - side * cap * 0.95,
        -v * length + cap * (4.2 - 1.15 * outward),
        Math.sin(theta) * radius,
      ];
    }, true);
    smoothPanelNormals([sleeve]);
    return sleeve;
  }, [side, length, top, bottom]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={[side * shoulderX, shoulderY, 0]} rotation={[0, 0, side * ARM_ANGLE]}
      onClick={(event) => { if (event.delta < 5) { event.stopPropagation(); onSelect(); } }}>
      <meshPhysicalMaterial color={color} map={map} roughness={0.92} sheen={0.55}
        sheenColor={color} sheenRoughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
}

type DrapeStatus = 'off' | 'calculating' | 'ready' | 'unavailable';

function Figure({
  pattern, fabric, swatch, draped, onDrapeStatus, selected, onSelect, isolated, showForm,
}: {
  pattern: Pattern;
  fabric: string;
  swatch: FabricSwatch;
  draped: boolean;
  isolated: boolean;
  showForm: boolean;
  selected: PieceId | null;
  onSelect: (piece: PieceId) => void;
  onDrapeStatus: (status: DrapeStatus) => void;
}) {
  const fabricTexture=useMemo(()=>{
    if(swatch==='solid')return null;
    const {pixels,width,height}=fabricSwatchPixels(swatch);
    const texture=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat);
    texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(3,6);texture.colorSpace=THREE.SRGBColorSpace;
    texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;texture.needsUpdate=true;
    return texture;
  },[swatch]);
  useEffect(()=>()=>fabricTexture?.dispose(),[fabricTexture]);
  const baseGarment = useMemo(() => garmentSurfaces(pattern), [pattern]);
  const torso = useMemo(() => mannequinTorso(pattern), [pattern]);
  const arm = useMemo(() => mannequinArm(pattern), [pattern]);
  const [drapedGarment, setDrapedGarment] = useState<{ source: THREE.BufferGeometry[]; surfaces: THREE.BufferGeometry[] } | null>(null);

  // Cloth constraints are solved in a module worker so a pattern edit cannot block the UI thread.
  useEffect(() => {
    let active = true;
    setDrapedGarment(null);
    if (!draped) {
      onDrapeStatus('off');
      return;
    }

    onDrapeStatus('calculating');
    let worker: Worker;
    try {
      worker = new Worker(new URL('./drape.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      onDrapeStatus('unavailable');
      return;
    }

    const patches = baseGarment.map((geometry) => ({
      positions: Float32Array.from(geometry.getAttribute('position').array as ArrayLike<number>),
      indices: Uint32Array.from(geometry.getIndex()!.array as ArrayLike<number>),
    }));
    const transfers: Transferable[] = patches.flatMap((patch) => [patch.positions.buffer, patch.indices.buffer]);

    worker.onmessage = (event: MessageEvent<{ positions?: Float32Array[]; error?: string }>) => {
      if (!active) return;
      const positions = event.data.positions;
      if (!positions || positions.length !== baseGarment.length) {
        onDrapeStatus('unavailable');
        worker.terminate();
        return;
      }
      const next: THREE.BufferGeometry[] = [];
      try {
        for (let index = 0; index < baseGarment.length; index++) {
          const source = baseGarment[index];
          const result = positions[index];
          if (!(result instanceof Float32Array) || result.length !== source.getAttribute('position').count * 3) {
            throw new Error('The cloth worker returned an invalid surface.');
          }
          const geometry = source.clone();
          geometry.setAttribute('position', new THREE.BufferAttribute(result, 3));
          geometry.computeVertexNormals();
          next.push(geometry);
        }
        smoothPanelNormals(next.filter((geometry) => geometry.userData.pieceId));
        setDrapedGarment({ source: baseGarment, surfaces: next });
        onDrapeStatus('ready');
      } catch {
        next.forEach((geometry) => geometry.dispose());
        onDrapeStatus('unavailable');
      } finally {
        worker.terminate();
      }
    };
    worker.onerror = () => {
      if (active) onDrapeStatus('unavailable');
      worker.terminate();
    };

    const { measurements } = pattern;
    worker.postMessage({
      patches,
      pinnedAbove: -2,
      waistRadius: radiusFor(measurements.waist) * 0.97,
      hipRadius: radiusFor(measurements.hip) * 0.97,
      hipDepth: HIP_DEPTH,
      depth: DEPTH,
    }, transfers);

    return () => {
      active = false;
      worker.terminate();
    };
  }, [baseGarment, draped, onDrapeStatus, pattern]);

  useEffect(() => () => baseGarment.forEach((geometry) => geometry.dispose()), [baseGarment]);
  useEffect(() => () => torso.dispose(), [torso]);
  useEffect(() => () => arm.dispose(), [arm]);
  useEffect(() => () => drapedGarment?.surfaces.forEach((geometry) => geometry.dispose()), [drapedGarment]);

  const { measurements: m, waistY } = pattern;
  const neckY = m.backLength; // world y = 0 is the waist
  const sleeve = pattern.pieces.find((piece) => piece.id === 'sleeve');
  const shoulderX = m.shoulder / 2;
  const garment = draped && drapedGarment?.source === baseGarment ? drapedGarment.surfaces : baseGarment;

  return (
    <>
      <mesh geometry={torso} visible={showForm}>
        <meshStandardMaterial color={FORM_COLOUR} roughness={0.93} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, neckY + 6, 0]} visible={showForm}>
        <cylinderGeometry args={[4.1, 4.6, 1.9, 32]} />
        <meshStandardMaterial color={STAND_COLOUR} metalness={0.35} roughness={0.5} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh geometry={arm} visible={showForm} position={[side * (shoulderX - 0.7), neckY - 7, 0]} rotation={[0, 0, side * ARM_ANGLE]}>
            <meshStandardMaterial color={FORM_COLOUR} roughness={0.93} side={THREE.DoubleSide} />
          </mesh>
          {sleeve && (!isolated || selected === 'sleeve') && (
            <GarmentSleeve
              side={side} shoulderX={shoulderX - 0.7} shoulderY={neckY - 7} color={selected === 'sleeve' ? INSPECTION_COLOUR : fabric} map={selected==='sleeve'?null:fabricTexture} onSelect={() => onSelect('sleeve')}
              length={Math.max(...sleeve.outline.map(([, y]) => y)) - sleeve.widths[0].y / 2}
              top={(sleeve.widths[0].to - sleeve.widths[0].from) / (2 * Math.PI)}
              bottom={(sleeve.widths[1].to - sleeve.widths[1].from) / (2 * Math.PI)}
            />
          )}
        </group>
      ))}
      {garment.map((geometry, i) => (!isolated || geometry.userData.pieceId === selected) && (
        <mesh key={`${waistY}-${draped}-${i}`} geometry={geometry}
          onClick={(event) => {
            const pieceId = geometry.userData.pieceId as PieceId | undefined;
            if (pieceId && event.delta < 5) { event.stopPropagation(); onSelect(pieceId); }
          }}>
          <meshPhysicalMaterial sheen={0.6} sheenColor={fabric} sheenRoughness={0.9} color={selected && selected === geometry.userData.pieceId ? INSPECTION_COLOUR : fabric} map={selected===geometry.userData.pieceId?null:fabricTexture} roughness={0.93} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

/** Fit the actual garment to both canvas axes, including when split view narrows it. */
function FitGarmentCamera({ pattern, showForm, controls }: {
  pattern: Pattern; showForm: boolean; controls: React.RefObject<ComponentRef<typeof OrbitControls> | null>;
}) {
  const { camera, size, invalidate } = useThree();
  const aspect = size.width / size.height;
  useLayoutEffect(() => {
    const orbit = controls.current;
    if (!orbit || !Number.isFinite(aspect) || aspect <= 0) return;
    const front = pattern.pieces[0];
    const hem = front.widths[front.widths.length - 1].y;
    const top = showForm ? pattern.measurements.backLength + 7 : pattern.waistY;
    const sleeve = pattern.pieces.find(({ id }) => id === 'sleeve');
    const sleeveEnd = sleeve ? pattern.measurements.backLength - 7 - sleeve.widths[1].y + sleeve.widths[0].y / 2 : 0;
    const armEnd = showForm ? pattern.measurements.backLength - 8 - pattern.measurements.armLength : 0;
    const bottom = Math.min(pattern.waistY - hem - 5, showForm ? -36 : 0, sleeveEnd, armEnd);
    const width = Math.max(...front.widths.map(({ to, from }) => to - from));
    // Allow clearance for the angled sleeves or the optional display form.
    const framedWidth = (width + (showForm || sleeve ? 30 : 0)) * 0.01;
    const framedHeight = (top - bottom) * 0.01;
    const halfFov = Math.tan(THREE.MathUtils.degToRad(35 / 2));
    const distance = Math.max(1.1, Math.max(framedHeight, framedWidth / aspect) * 0.62 / halfFov + 0.1);
    orbit.target.set(0, (top + bottom) * 0.005, 0);
    camera.position.set(0, orbit.target.y + distance * 0.09, distance);
    orbit.update();
    orbit.saveState();
    invalidate();
  }, [aspect, camera, controls, invalidate, pattern, showForm]);
  return null;
}

const previewFallback = <p className="pattern-preview-fallback">3D preview needs WebGL. Open Flat pattern to see the garment pieces.</p>;

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? previewFallback : this.props.children; }
}

export function GarmentPreview({ pattern, fabric, swatch = 'solid', selected, onSelect, active, isolated, showForm }: {
  pattern: Pattern; fabric: string; swatch?:FabricSwatch; selected: PieceId | null; onSelect: (piece: PieceId) => void; active: boolean; isolated: boolean; showForm: boolean;
}) {
  const [turn, setTurn] = useState(-Math.PI / 7);
  const [draped, setDraped] = useState(true);
  const [drapeStatus, setDrapeStatus] = useState<DrapeStatus>('calculating');
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    if (!selected) return;
    controls.current?.reset();
    setTurn(selected === 'back' ? Math.PI : selected === 'sleeve' ? -Math.PI / 3 : 0);
  }, [selected]);
  return (
    <div className="pattern-preview">
      <div role="img" aria-label={`3D preview of the garment${showForm ? ' on a mannequin' : ''}, ${draped ? 'with simulated cloth drape' : 'without drape'}. Selected piece: ${selected ?? 'whole garment'}.${isolated ? ' Isolated piece.' : ''}${showForm ? '' : ' Dress form hidden.'} Use the rotate buttons or drag.`} className="pattern-preview-viewport">
        <PreviewBoundary>
          <Canvas frameloop={active ? 'demand' : 'never'} dpr={[1, 1.5]}
            camera={{ position: [0, 0.28, 2.75], fov: 35 }} fallback={previewFallback}>
            <hemisphereLight args={['#f0f5ff', '#4e596d', 1.25]} />
            <directionalLight position={[-3, 4, 4]} color="#fff4eb" intensity={2.25} />
            <directionalLight position={[2, 2, -3]} color="#a5d4ff" intensity={1.85} />
            <group rotation={[0, turn, 0]}>
              <group scale={0.01}>
                <Figure pattern={pattern} fabric={fabric} swatch={swatch} selected={selected} onSelect={onSelect} draped={draped} isolated={isolated} showForm={showForm} onDrapeStatus={setDrapeStatus} />
              </group>
            </group>
            <OrbitControls ref={controls} enableDamping={false} enablePan={false} enableZoom
              minDistance={0.68} maxDistance={8} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI * 0.72} />
            <FitGarmentCamera pattern={pattern} showForm={showForm} controls={controls} />
          </Canvas>
        </PreviewBoundary>
      </div>
      <div className="pattern-preview-controls">
        <button type="button" className="advis-button" onClick={() => setTurn((value) => value - Math.PI / 4)} aria-label="Rotate left" title="Rotate left"><RotateCcw aria-hidden="true" /></button>
        <button type="button" className="advis-button" onClick={() => setTurn((value) => value + Math.PI / 4)} aria-label="Rotate right" title="Rotate right"><RotateCw aria-hidden="true" /></button>
        <button type="button" className="advis-button" onClick={() => { setTurn(0); controls.current?.reset(); }} aria-label="Front view">Front</button>
        <button type="button" className="advis-button" onClick={() => { setTurn(Math.PI); controls.current?.reset(); }} aria-label="Back view">Back</button>
        <button type="button" className="advis-button" onClick={() => { setTurn(Math.PI / 2); controls.current?.reset(); }} aria-label="Side view">Side</button>
        <button type="button" className="advis-button" aria-label="Fit garment in view" title="Fit garment in view"
          onClick={() => controls.current?.reset()}><Maximize aria-hidden="true" /></button>
        <label>
          <input type="checkbox" checked={draped} onChange={(event) => setDraped(event.target.checked)} />
          Cloth drape
        </label>
      </div>
      <p role="status" aria-live="polite" className="pattern-preview-status">
        {drapeStatus === 'calculating' ? 'Preparing cloth drape in the background…'
          : drapeStatus === 'unavailable' ? 'Cloth drape is unavailable in this browser; the base garment preview remains available.'
          : drapeStatus === 'ready' ? 'Simplified cloth drape ready.'
          : 'Cloth drape is off.'}
      </p>
    </div>
  );
}
