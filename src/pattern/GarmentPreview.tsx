// The drafted outlines are wrapped onto elliptical body rings, then optionally draped (see drape.ts).
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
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

/** Lets everything below the waist hang under gravity; the fitted bodice stays in place. */
function mannequinTorso({ measurements: m }: Pattern) {
  const bust = radiusFor(m.bust);
  // [distance below the neck-shoulder point, half width, half depth]
  const rings: Array<[number, number, number]> = [
    [-6, 5, 5], [0, 5.5, 5], [5, (m.shoulder / 2) * 0.9, DEPTH * bust * 0.3],
    [m.bust / 12 + 13, bust * 0.95, DEPTH * bust * 0.95],
    [m.backLength, radiusFor(m.waist) * 0.96, DEPTH * radiusFor(m.waist) * 0.96],
    [m.backLength + HIP_DEPTH, radiusFor(m.hip) * 0.96, DEPTH * radiusFor(m.hip) * 0.96],
    [m.backLength + HIP_DEPTH + 7, radiusFor(m.hip) * 0.75, DEPTH * radiusFor(m.hip) * 0.7],
  ];
  return surface(rings.length - 1, 32, (u, v) => {
    const [y, a, b] = rings[Math.round(v * (rings.length - 1))];
    return [a * Math.cos(u * 2 * Math.PI), m.backLength - y, b * Math.sin(u * 2 * Math.PI)];
  });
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
  const [drapedGarment, setDrapedGarment] = useState<THREE.BufferGeometry[] | null>(null);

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
        setDrapedGarment(next);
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
  useEffect(() => () => drapedGarment?.forEach((geometry) => geometry.dispose()), [drapedGarment]);

  const { measurements: m, waistY } = pattern;
  const neckY = m.backLength; // world y = 0 is the waist
  const sleeve = pattern.pieces.find((piece) => piece.id === 'sleeve');
  const skin = '#8d909c';
  const shoulderX = m.shoulder / 2;
  const legTop = -(HIP_DEPTH + 4);
  const garment = draped && drapedGarment ? drapedGarment : baseGarment;

  return (
    <>
      <mesh geometry={torso}><meshStandardMaterial color={skin} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, neckY + 18, 0]} scale={[1, 1.25, 1]}>
        <sphereGeometry args={[8.5, 24, 16]} /><meshStandardMaterial color={skin} />
      </mesh>
      <mesh position={[0, neckY + 7, 0]}>
        <cylinderGeometry args={[4.5, 5, 8, 20]} /><meshStandardMaterial color={skin} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[side * radiusFor(m.hip) * 0.4, legTop - 37, 0]}>
            <cylinderGeometry args={[m.hip / 15, 3.5, 74, 20]} /><meshStandardMaterial color={skin} />
          </mesh>
          <Limb side={side} shoulderX={shoulderX} shoulderY={neckY - 7} length={m.armLength} top={m.upperArm / (2 * Math.PI)} bottom={2.6} color={skin} />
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

export function GarmentPreview({ pattern, fabric, swatch='solid', selected, onSelect }: {
  pattern: Pattern; fabric: string; swatch?:FabricSwatch; selected: PieceId | null; onSelect: (piece: PieceId) => void;
}) {
  const [turn, setTurn] = useState(0);
  const [draped, setDraped] = useState(true);
  const [drapeStatus, setDrapeStatus] = useState<DrapeStatus>('calculating');
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    if (!selected) return;
    controls.current?.reset();
    setTurn(selected === 'back' ? Math.PI : selected === 'sleeve' ? -Math.PI / 3 : 0);
  }, [selected]);
  return (
    <div className="space-y-2">
      <div role="img" aria-label={`3D preview of the garment on a mannequin, ${draped ? 'with simulated cloth drape' : 'without drape'}. Selected piece: ${selected ?? 'whole garment'}. Use the rotate buttons or drag.`} className="h-96 w-full" style={{ background: 'var(--advis-canvas-raised)' }}>
        {/* Renders only on change, so there is no idle animation. */}
        <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0, 0, 2.9], fov: 35 }} fallback={<p>3D preview needs WebGL.</p>}>
          <hemisphereLight args={['#ffffff', '#333344', 1.6]} />
          <directionalLight position={[2, 2, 3]} intensity={1.4} />
          <group rotation={[0, turn, 0]}>
            <group scale={0.01} position={[0, 0.22, 0]}>
              <Figure pattern={pattern} fabric={fabric} swatch={swatch} selected={selected} onSelect={onSelect} draped={draped} onDrapeStatus={setDrapeStatus} />
            </group>
          </group>
          <OrbitControls ref={controls} enableDamping={false} enablePan={false} enableZoom minDistance={1.7} maxDistance={5} />
        </Canvas>
      </div>
      <p role="status" aria-live="polite" className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>
        {drapeStatus === 'calculating' ? 'Preparing cloth drape in the background…'
          : drapeStatus === 'unavailable' ? 'Cloth drape is unavailable in this browser; the base garment preview remains available.'
          : drapeStatus === 'ready' ? 'Simplified cloth drape ready. This is an educational preview, not a fabric-accurate fit simulation.'
          : 'Cloth drape is off.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="advis-button min-h-11" onClick={() => setTurn((value) => value - Math.PI / 4)}>Rotate left</button>
        <button type="button" className="advis-button min-h-11" onClick={() => setTurn((value) => value + Math.PI / 4)}>Rotate right</button>
        <button type="button" className="advis-button min-h-11" onClick={() => { setTurn(0); controls.current?.reset(); }}>Front view</button>
        <button type="button" className="advis-button min-h-11" onClick={()=>{setTurn(Math.PI);controls.current?.reset();}}>Back view</button>
        <button type="button" className="advis-button min-h-11" onClick={()=>{setTurn(Math.PI/2);controls.current?.reset();}}>Side view</button>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={draped} onChange={(event) => setDraped(event.target.checked)} />
          Cloth drape
        </label>
      </div>
    </div>
  );
}
