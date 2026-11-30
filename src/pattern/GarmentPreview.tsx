// The drafted outlines are wrapped onto elliptical body rings, then optionally draped (see drape.ts).
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { HIP_DEPTH, spanAt, type Pattern } from './drafting';
import { drape } from './drape';

const DEPTH = 0.72;
/** Ellipse perimeter (Ramanujan) for half-axes 1 and DEPTH. */
const UNIT_PERIMETER = Math.PI * (3 * (1 + DEPTH) - Math.sqrt((3 + DEPTH) * (1 + 3 * DEPTH)));
const radiusFor = (circumference: number) => circumference / UNIT_PERIMETER;
const ARM_ANGLE = 0.2;

function surface(rows: number, columns: number, at: (u: number, v: number) => [number, number, number]) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= columns; c += 1) positions.push(...at(c / columns, r / rows));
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
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function garmentSurfaces({ pieces, underarmY, waistY, measurements }: Pattern) {
  const shoulderX = measurements.shoulder / 2;
  return pieces.filter((piece) => piece.id !== 'sleeve').flatMap((piece) => {
    const face = piece.id === 'front' ? 1 : -1;
    const hemY = Math.max(...piece.half.map(([, y]) => y));
    return [1, -1].map((side) => surface(80, 16, (u, v) => {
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
    }));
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
function drapeSurfaces(surfaces: THREE.BufferGeometry[], { measurements: m }: Pattern) {
  const hip = radiusFor(m.hip) * 0.97;
  const waist = radiusFor(m.waist) * 0.97;
  const bodyAt = (y: number): [number, number] => {
    const radius = THREE.MathUtils.lerp(waist, hip, THREE.MathUtils.clamp(-y / HIP_DEPTH, 0, 1));
    return [radius, DEPTH * radius];
  };
  drape(surfaces.map((s) => ({ positions: s.getAttribute('position').array, indices: s.getIndex()!.array })), { pinnedAbove: -2, bodyAt })
    .forEach((positions, i) => {
      surfaces[i].setAttribute('position', new THREE.BufferAttribute(positions, 3));
      surfaces[i].computeVertexNormals();
    });
  return surfaces;
}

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
function Limb({ side, shoulderX, shoulderY, length, top, bottom, color, open }: {
  side: number; shoulderX: number; shoulderY: number; length: number; top: number; bottom: number; color: string; open?: boolean;
}) {
  return (
    <mesh
      position={[side * (shoulderX + (Math.sin(ARM_ANGLE) * length) / 2), shoulderY - (Math.cos(ARM_ANGLE) * length) / 2, 0]}
      rotation={[0, 0, side * ARM_ANGLE]}
    >
      <cylinderGeometry args={[top, bottom, length, 24, 1, open]} />
      <meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Figure({ pattern, fabric, draped }: { pattern: Pattern; fabric: string; draped: boolean }) {
  const geometries = useMemo(() => ({
    garment: draped ? drapeSurfaces(garmentSurfaces(pattern), pattern) : garmentSurfaces(pattern),
    torso: mannequinTorso(pattern),
  }), [pattern, draped]);
  useEffect(() => () => [...geometries.garment, geometries.torso].forEach((geometry) => geometry.dispose()), [geometries]);

  const { measurements: m, waistY } = pattern;
  const neckY = m.backLength; // world y = 0 is the waist
  const sleeve = pattern.pieces.find((piece) => piece.id === 'sleeve');
  const skin = '#8d909c';
  const shoulderX = m.shoulder / 2;
  const legTop = -(HIP_DEPTH + 4);
  return (
    <>
      <mesh geometry={geometries.torso}><meshStandardMaterial color={skin} side={THREE.DoubleSide} /></mesh>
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
              side={side} shoulderX={shoulderX - 0.5} shoulderY={neckY - 5} open color={fabric}
              length={Math.max(...sleeve.outline.map(([, y]) => y)) - sleeve.widths[0].y / 2}
              top={(sleeve.widths[0].to - sleeve.widths[0].from) / (2 * Math.PI)}
              bottom={(sleeve.widths[1].to - sleeve.widths[1].from) / (2 * Math.PI)}
            />
          )}
        </group>
      ))}
      {geometries.garment.map((geometry, i) => (
        <mesh key={`${waistY}-${draped}-${i}`} geometry={geometry}>
          <meshStandardMaterial color={fabric} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

export function GarmentPreview({ pattern, fabric }: { pattern: Pattern; fabric: string }) {
  const [turn, setTurn] = useState(0);
  const [draped, setDraped] = useState(true);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  return (
    <div className="space-y-2">
      <div role="img" aria-label={`3D preview of the garment on a mannequin, ${draped ? 'with simulated cloth drape' : 'without drape'}. Use the rotate buttons or drag.`} className="h-96 w-full" style={{ background: 'var(--advis-canvas-raised)' }}>
        {/* Renders only on change, so there is no idle animation. */}
        <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0, 0, 2.9], fov: 35 }} fallback={<p>3D preview needs WebGL.</p>}>
          <hemisphereLight args={['#ffffff', '#333344', 1.6]} />
          <directionalLight position={[2, 2, 3]} intensity={1.4} />
          <group rotation={[0, turn, 0]}>
            <group scale={0.01} position={[0, 0.22, 0]}>
              <Figure pattern={pattern} fabric={fabric} draped={draped} />
            </group>
          </group>
          <OrbitControls ref={controls} enableDamping={false} enablePan={false} enableZoom={false} />
        </Canvas>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="advis-button min-h-11" onClick={() => setTurn((value) => value - Math.PI / 4)}>Rotate left</button>
        <button type="button" className="advis-button min-h-11" onClick={() => setTurn((value) => value + Math.PI / 4)}>Rotate right</button>
        <button type="button" className="advis-button min-h-11" onClick={() => { setTurn(0); controls.current?.reset(); }}>Front view</button>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={draped} onChange={(event) => setDraped(event.target.checked)} />
          Cloth drape
        </label>
      </div>
    </div>
  );
}
