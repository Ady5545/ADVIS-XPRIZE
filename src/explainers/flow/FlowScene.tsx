import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { FlowLink, FlowScenario, FlowStep } from './scenarios';

const PACKETS_PER_LINK = 3;
const SECONDS_PER_TRAVERSAL = 2;
const UP = new THREE.Vector3(0, 1, 0);

/** Maps screen-aligned [right, down] layout units to the ground plane under the isometric camera. */
function toWorld([right, down]: [number, number]): THREE.Vector3 {
  const difference = right * Math.SQRT2;
  const sum = down * Math.sqrt(6);
  return new THREE.Vector3((sum + difference) / 2, 0, (sum - difference) / 2);
}

function linkSegment(scenario: FlowScenario, link: FlowLink) {
  const at = (id: string) => toWorld(scenario.nodes.find((node) => node.id === id)!.at);
  const start = at(link.from);
  const end = at(link.to);
  const direction = end.clone().sub(start).normalize();
  // Shift each link to one side of travel so opposite directions do not overlap.
  const side = new THREE.Vector3().crossVectors(direction, UP).multiplyScalar(0.2);
  start.add(side).addScaledVector(direction, 0.8);
  end.add(side).addScaledVector(direction, -0.8);
  return {
    start,
    end,
    length: start.distanceTo(end),
    middle: start.clone().lerp(end, 0.5),
    rotation: new THREE.Quaternion().setFromUnitVectors(UP, direction),
  };
}

type Segment = ReturnType<typeof linkSegment>;

function Packets({ segments, playing }: { segments: Segment[]; playing: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const elapsed = useRef(0);
  const dummy = useRef(new THREE.Object3D());
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => { invalidate(); }, [playing, invalidate]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    // Paused packets return to phase 0, so a given step always looks the same.
    elapsed.current = playing ? elapsed.current + Math.min(delta, 0.1) : 0;
    segments.forEach((segment, linkIndex) => {
      for (let packet = 0; packet < PACKETS_PER_LINK; packet += 1) {
        const phase = (elapsed.current / SECONDS_PER_TRAVERSAL + (packet + 0.5) / PACKETS_PER_LINK) % 1;
        dummy.current.position.lerpVectors(segment.start, segment.end, phase);
        dummy.current.updateMatrix();
        mesh.current!.setMatrixAt(linkIndex * PACKETS_PER_LINK + packet, dummy.current.matrix);
      }
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  // Declarative geometry and material are disposed by R3F on unmount.
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, segments.length * PACKETS_PER_LINK]} frustumCulled={false}>
      <sphereGeometry args={[0.13, 12, 12]} />
      <meshBasicMaterial color="#f3f4f7" />
    </instancedMesh>
  );
}

export interface FlowLabelLayout {
  scenarioId: string;
  positions: Array<{ id: string; x: number; y: number }>;
}

export interface FlowSceneProps {
  scenario: FlowScenario;
  step: FlowStep;
  playing: boolean;
  reducedMotion: boolean;
  selectedNode: string;
  onInspect: (id: string) => void;
  onLabelLayout: (layout: FlowLabelLayout) => void;
}

export function FlowScene({ scenario, step, playing, reducedMotion, selectedNode, onInspect, onLabelLayout }: FlowSceneProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera;
    const extent = (axis: 0 | 1) => Math.max(...scenario.nodes.map((node) => Math.abs(node.at[axis])));
    ortho.zoom = Math.min(90, size.width / (extent(0) * 2 + 2.4), size.height / (extent(1) * 2 + 3));
    ortho.position.set(20, 20, 20);
    ortho.lookAt(0, 0, 0);
    ortho.updateProjectionMatrix();
    ortho.updateMatrixWorld();
    // Project the same world anchors as the scene; DOM labels belong to the main React root.
    onLabelLayout({
      scenarioId: scenario.id,
      positions: scenario.nodes.map((node) => {
        const anchor = toWorld(node.at);
        anchor.y = -0.75;
        anchor.project(ortho);
        return { id: node.id, x: (anchor.x + 1) * size.width / 2, y: (1 - anchor.y) * size.height / 2 };
      }),
    });
    invalidate();
  }, [camera, size.width, size.height, scenario, invalidate, onLabelLayout]);

  const segments = scenario.links.map((link) => ({ link, segment: linkSegment(scenario, link) }));
  const activeSegments = segments.filter(({ link }) => step.activeLinks.includes(link.id)).map(({ segment }) => segment);

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} />

      {segments.map(({ link, segment }) => {
        const active = step.activeLinks.includes(link.id);
        const color = active ? '#ff426f' : '#4b4d5a';
        const radius = active ? 0.07 : 0.03;
        return (
          <group key={`${scenario.id}:${link.id}`}>
            <mesh position={segment.middle} quaternion={segment.rotation}>
              <cylinderGeometry args={[radius, radius, segment.length, 8]} />
              <meshBasicMaterial color={color} />
            </mesh>
            {/* Arrowhead keeps direction readable without motion. */}
            <mesh position={segment.start.clone().lerp(segment.end, 0.88)} quaternion={segment.rotation}>
              <coneGeometry args={[active ? 0.24 : 0.17, 0.45, 16]} />
              <meshBasicMaterial color={color} />
            </mesh>
          </group>
        );
      })}

      {scenario.nodes.map((node) => {
        const active = step.activeNodes.includes(node.id);
        return (
          <group key={`${scenario.id}:${node.id}`} position={toWorld(node.at)}>
            <mesh onClick={(event) => { event.stopPropagation(); onInspect(node.id); }}>
              <boxGeometry args={[1, active ? 0.7 : 0.45, 1]} />
              <meshStandardMaterial color={active ? '#e20246' : '#3a3c49'} roughness={0.6} />
            </mesh>
            {selectedNode === node.id && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
                <ringGeometry args={[0.85, 0.94, 48]} />
                <meshBasicMaterial color="#76dddf" side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}

      {!reducedMotion && activeSegments.length > 0 && (
        <Packets key={`packets:${scenario.id}:${step.id}`} segments={activeSegments} playing={playing} />
      )}

    </>
  );
}
