import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { StudyParams } from './StudyProject';

export type GearPart = 'sun' | 'planet' | 'ring';

function toothOutline(teeth: number, pitch: number, internal: boolean) {
  const points: THREE.Vector2[] = [];
  const module = 2 * pitch / teeth;
  const root = pitch + (internal ? 1 : -1) * module;
  const tip = pitch + (internal ? -0.8 : 0.8) * module;
  // Trapezoidal educational tooth profile in the gear's transverse plane.
  for (let i = 0; i < teeth; i++) {
    for (const [fraction, radius] of [[0, root], [0.18, root], [0.36, tip], [0.64, tip], [0.82, root]]) {
      const angle = (i + fraction) / teeth * Math.PI * 2;
      points.push(new THREE.Vector2(radius * Math.cos(angle), radius * Math.sin(angle)));
    }
  }
  return points;
}

export function studyGearShape(teeth: number, pitch: number, kind: GearPart) {
  const outline = toothOutline(teeth, pitch, kind === 'ring');
  if (kind === 'ring') {
    const rim = new THREE.Shape();
    rim.absarc(0, 0, pitch + 4 * pitch / teeth + 0.06, 0, Math.PI * 2, false);
    rim.holes.push(new THREE.Path(outline.reverse()));
    return rim;
  }
  const wheel = new THREE.Shape(outline);
  const bore = new THREE.Path();
  bore.absarc(0, 0, pitch * 0.27, 0, Math.PI * 2, true);
  wheel.holes.push(bore);
  return wheel;
}

function GearWheel({ teeth, pitch, kind, active, select }: {
  teeth: number; pitch: number; kind: GearPart; active: boolean; select: (part: GearPart) => void;
}) {
  const shape = useMemo(() => studyGearShape(teeth, pitch, kind), [teeth, pitch, kind]);
  const settings = useMemo(() => ({ depth: 0.19, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.005, bevelSegments: 1, curveSegments: 40 }), []);
  const colors = { sun: '#e6af51', planet: '#76bfc5', ring: '#8b9dbb' };
  return <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={event => { if (event.delta < 5) { event.stopPropagation(); select(kind); } }}>
    <extrudeGeometry args={[shape, settings]} />
    <meshStandardMaterial color={colors[kind]} metalness={0.75} roughness={0.32} emissive={active ? colors[kind] : '#000'} emissiveIntensity={0.22} />
  </mesh>;
}

export function PlanetaryStudyPreview({ params, separation, selected, isolated, onSelect }: {
  params: StudyParams; separation: number; selected: GearPart; isolated: boolean; onSelect: (part: GearPart) => void;
}) {
  const ringTeeth = params.sunTeeth + 2 * params.planetTeeth;
  // Normalize the assembly in the inspection camera while preserving relative dimensions.
  const pitchUnit = 1.5 / ringTeeth;
  const sun = params.sunTeeth * pitchUnit;
  const planet = params.planetTeeth * pitchUnit;
  const show = (part: GearPart) => !isolated || selected === part;
  return <group position={[0, -separation * 0.45, 0]}>
    {show('ring') && <GearWheel kind="ring" teeth={ringTeeth} pitch={1.5} active={selected === 'ring'} select={onSelect} />}
    {show('sun') && <group position={[0, 1.2 * separation, 0]}>
      <GearWheel kind="sun" teeth={params.sunTeeth} pitch={sun} active={selected === 'sun'} select={onSelect} />
    </group>}
    {show('planet') && [0, 1, 2].map(index => {
      const angle = index * 2 * Math.PI / 3;
      return <group key={index} position={[(sun + planet) * Math.cos(angle), separation * 0.6, (sun + planet) * Math.sin(angle)]}
        rotation={[0, -angle + (Math.PI - params.sunTeeth * angle) / params.planetTeeth, 0]}>
        <GearWheel kind="planet" teeth={params.planetTeeth} pitch={planet} active={selected === 'planet'} select={onSelect} />
      </group>;
    })}
  </group>;
}
