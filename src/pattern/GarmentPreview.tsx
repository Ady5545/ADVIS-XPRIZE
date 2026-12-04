// The drafted outlines are wrapped onto elliptical body rings, then optionally draped (see drape.ts).
import { Component, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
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
const STAGE_Y = -0.72;

function shapedTube(rings: ReadonlyArray<readonly [number, number, number]>) {
  const profile = new THREE.CatmullRomCurve3(rings.map(([y, width, depth]) => new THREE.Vector3(y, width, depth)));
  const samples = profile.getPoints(48);
  return surface(48, 40, (u, v) => {
    const { x: y, y: width, z: depth } = samples[Math.round(v * 48)];
    const angle = u * Math.PI * 2;
    return [Math.cos(angle) * width, y, Math.sin(angle) * depth];
  });
}

function surface(rows: number, columns: number, at: (u: number, v: number) => [number, number, number]) {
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
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function garmentSurfaces({ pieces, underarmY, waistY, measurements }: Pattern) {
  const shoulderX = measurements.shoulder / 2;
  return pieces.filter((piece) => piece.id !== 'sleeve').flatMap((piece) => {
    const face = piece.id === 'front' ? 1 : -1;
    const hemY = Math.max(...piece.half.map(([, y]) => y));
    return [1, -1].map((side) => {
      const geometry = surface(80, 16, (u, v) => {
        const y = v * hemY;
        const [inner, outer] = spanAt(piece.half, y);
        const x = inner + u * (outer - inner);
        const quarter = spanAt(piece.half, Math.max(y, underarmY))[1];
        const radius = radiusFor(4 * quarter);
        const angle = Math.min(1, x / quarter) * (Math.PI / 2);
        // Above the underarm, front and back close in towards the shoulder line.
        const shoulderLine = (4 * Math.max(0, x - 7.5)) / (shoulderX - 7.5);
        const closing = y >= underarmY ? 1 : 0.45 + 0.55 * THREE.MathUtils.clamp((y - shoulderLine) / (underarmY - shoulderLine), 0, 1);
        return [side * radius * Math.sin(angle), waistY - y, face * DEPTH * radius * Math.cos(angle) * closing];
      });
      geometry.userData.pieceId = piece.id;
      return geometry;
    });
  }).concat(underarmY === 0 ? [] : [1, -1].map((side) => {
    // Shoulder strip joining front and back along the shoulder seam.
    const radius = radiusFor(4 * spanAt(pieces[0].half, underarmY)[1]);
    const quarter = spanAt(pieces[0].half, underarmY)[1];
    return surface(1, 8, (u, v) => {
      const x = 7.5 + u * (shoulderX - 7.5);
      const z = DEPTH * radius * Math.cos(Math.min(1, x / quarter) * (Math.PI / 2)) * 0.45;
      return [side * radius * Math.sin(Math.min(1, x / quarter) * (Math.PI / 2)), waistY - 4 * u, (v ? -1 : 1) * z];
    });
  }));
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

/** A tube hanging from the shoulder, angled slightly away from the body. */
function Limb({ side, shoulderX, shoulderY, length, top, bottom, color, open, onSelect, map }: {
  side: number; shoulderX: number; shoulderY: number; length: number; top: number; bottom: number; color: string; open?: boolean; onSelect?: () => void; map?: THREE.Texture|null;
}) {
  return (
    <mesh
      position={[side * (shoulderX + (Math.sin(ARM_ANGLE) * length) / 2), shoulderY - (Math.cos(ARM_ANGLE) * length) / 2, 0]}
      rotation={[0, 0, side * ARM_ANGLE]}
      onClick={onSelect && ((event) => { if (event.delta < 5) { event.stopPropagation(); onSelect(); } })}
    >
      <cylinderGeometry args={[top, bottom, length, 24, 1, open]} />
      <meshStandardMaterial color={color} map={map??null} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

type DrapeStatus = 'off' | 'calculating' | 'ready' | 'unavailable';

function Figure({
  pattern, fabric, swatch, draped, onDrapeStatus, selected, onSelect,
}: {
  pattern: Pattern;
  fabric: string;
  swatch: FabricSwatch;
  draped: boolean;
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
      <mesh geometry={torso}>
        <meshStandardMaterial color={FORM_COLOUR} roughness={0.93} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, neckY + 6, 0]}>
        <cylinderGeometry args={[4.1, 4.6, 1.9, 32]} />
        <meshStandardMaterial color={STAND_COLOUR} metalness={0.35} roughness={0.5} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh geometry={arm} position={[side * (shoulderX - 0.7), neckY - 7, 0]} rotation={[0, 0, side * ARM_ANGLE]}>
            <meshStandardMaterial color={FORM_COLOUR} roughness={0.93} side={THREE.DoubleSide} />
          </mesh>
          {sleeve && (
            <Limb
              side={side} shoulderX={shoulderX - 0.5} shoulderY={neckY - 5} open color={selected === 'sleeve' ? INSPECTION_COLOUR : fabric} map={selected==='sleeve'?null:fabricTexture} onSelect={() => onSelect('sleeve')}
              length={Math.max(...sleeve.outline.map(([, y]) => y)) - sleeve.widths[0].y / 2}
              top={(sleeve.widths[0].to - sleeve.widths[0].from) / (2 * Math.PI)}
              bottom={(sleeve.widths[1].to - sleeve.widths[1].from) / (2 * Math.PI)}
            />
          )}
        </group>
      ))}
      {garment.map((geometry, i) => (
        <mesh key={`${waistY}-${draped}-${i}`} geometry={geometry}
          onClick={(event) => {
            const pieceId = geometry.userData.pieceId as PieceId | undefined;
            if (pieceId && event.delta < 5) { event.stopPropagation(); onSelect(pieceId); }
          }}>
          <meshStandardMaterial color={selected && selected === geometry.userData.pieceId ? INSPECTION_COLOUR : fabric} map={selected===geometry.userData.pieceId?null:fabricTexture} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

function DisplayStand() {
  return (
    <>
      <mesh position={[0, STAGE_Y + 0.29, 0]}>
        <cylinderGeometry args={[0.018, 0.019, 0.58, 20]} />
        <meshStandardMaterial color={STAND_COLOUR} metalness={0.42} roughness={0.48} />
      </mesh>
      <mesh position={[0, STAGE_Y, 0]}>
        <cylinderGeometry args={[0.21, 0.23, 0.028, 48]} />
        <meshStandardMaterial color={STAND_COLOUR} metalness={0.3} roughness={0.64} />
      </mesh>
      {[0.43, 0.7, 1.02].map((radius) => (
        <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, STAGE_Y - 0.02, 0]}>
          <ringGeometry args={[radius - 0.0025, radius, 96]} />
          <meshBasicMaterial color="#507899" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

const previewFallback = <p className="pattern-preview-fallback">3D preview needs WebGL. Open Flat pattern to see the garment pieces.</p>;

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? previewFallback : this.props.children; }
}

export function GarmentPreview({ pattern, fabric, swatch = 'solid', selected, onSelect, active }: {
  pattern: Pattern; fabric: string; swatch?:FabricSwatch; selected: PieceId | null; onSelect: (piece: PieceId) => void; active: boolean;
}) {
  const [turn, setTurn] = useState(-Math.PI / 10);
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
      <div role="img" aria-label={`3D preview of the garment on a mannequin, ${draped ? 'with simulated cloth drape' : 'without drape'}. Selected piece: ${selected ?? 'whole garment'}. Use the rotate buttons or drag.`} className="pattern-preview-viewport">
        <PreviewBoundary>
          <Canvas frameloop={active ? 'demand' : 'never'} dpr={[1, 1.5]}
            camera={{ position: [0, 0.28, 2.75], fov: 35 }} fallback={previewFallback}>
            <hemisphereLight args={['#eaf4ff', '#586379', 1.45]} />
            <directionalLight position={[-3, 4, 4]} color="#fff4eb" intensity={2.1} />
            <directionalLight position={[2, 2, -3]} color="#8dcaff" intensity={2.4} />
            <DisplayStand />
            <group rotation={[0, turn, 0]}>
              <group scale={0.01} position={[0, 0.13, 0]}>
                <Figure pattern={pattern} fabric={fabric} swatch={swatch} selected={selected} onSelect={onSelect} draped={draped} onDrapeStatus={setDrapeStatus} />
              </group>
            </group>
            <OrbitControls ref={controls} enableDamping={false} enablePan={false} enableZoom
              minDistance={1.6} maxDistance={5} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI * 0.56} />
          </Canvas>
        </PreviewBoundary>
      </div>
      <div className="pattern-preview-controls">
        <button type="button" className="advis-button" onClick={() => setTurn((value) => value - Math.PI / 4)} aria-label="Rotate left" title="Rotate left"><RotateCcw aria-hidden="true" /></button>
        <button type="button" className="advis-button" onClick={() => setTurn((value) => value + Math.PI / 4)} aria-label="Rotate right" title="Rotate right"><RotateCw aria-hidden="true" /></button>
        <button type="button" className="advis-button" onClick={() => { setTurn(0); controls.current?.reset(); }} aria-label="Front view">Front</button>
        <button type="button" className="advis-button" onClick={() => { setTurn(Math.PI); controls.current?.reset(); }} aria-label="Back view">Back</button>
        <button type="button" className="advis-button" onClick={() => { setTurn(Math.PI / 2); controls.current?.reset(); }} aria-label="Side view">Side</button>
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
