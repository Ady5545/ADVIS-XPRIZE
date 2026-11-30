import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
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

export interface FlowSceneProps {
  scenario: FlowScenario;
  step: FlowStep;
  playing: boolean;
  reducedMotion: boolean;
}

export function FlowScene({ scenario, step, playing, reducedMotion }: FlowSceneProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const callout = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera;
    const extent = (axis: 0 | 1) => Math.max(...scenario.nodes.map((node) => Math.abs(node.at[axis])));
    ortho.zoom = Math.min(90, size.width / (extent(0) * 2 + 2.4), size.height / (extent(1) * 2 + 3));
    ortho.position.set(20, 20, 20);
    ortho.lookAt(0, 0, 0);
    ortho.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, scenario, invalidate]);

  const segments = scenario.links.map((link) => ({ link, segment: linkSegment(scenario, link) }));
  const activeSegments = segments.filter(({ link }) => step.activeLinks.includes(link.id)).map(({ segment }) => segment);
  const anchor = scenario.nodes.find((node) => node.id === step.activeNodes[0])!;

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
            <mesh>
              <boxGeometry args={[1, active ? 0.7 : 0.45, 1]} />
              <meshStandardMaterial color={active ? '#e20246' : '#3a3c49'} roughness={0.6} />
            </mesh>
            {/* DOM labels: drei <Text> would fetch a remote font and break offline use. */}
            <Html center position={[0, -0.75, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
              <div
                aria-hidden="true"
                className="w-20 text-center text-[11px] leading-tight sm:w-28"
                style={{ color: active ? 'var(--advis-text)' : 'var(--advis-text-muted)', fontWeight: active ? 700 : 500 }}
              >
                {node.label}
              </div>
            </Html>
          </group>
        );
      })}

      {!reducedMotion && activeSegments.length > 0 && (
        <Packets key={`packets:${scenario.id}:${step.id}`} segments={activeSegments} playing={playing} />
      )}

      {/* Visual copy of the explanation; the workspace announces the same text to screen readers. */}
      <Html
        key={`callout:${scenario.id}:${step.id}`}
        position={toWorld(anchor.at)}
        zIndexRange={[40, 30]}
        style={{ pointerEvents: 'none' }}
        calculatePosition={(object, activeCamera, viewport) => {
          const point = new THREE.Vector3().setFromMatrixPosition(object.matrixWorld).project(activeCamera);
          const x = ((point.x + 1) * viewport.width) / 2;
          const y = ((1 - point.y) * viewport.height) / 2;
          const width = callout.current?.offsetWidth ?? 0;
          const height = callout.current?.offsetHeight ?? 0;
          // Sit above the node when there is room, otherwise below, and stay inside the canvas.
          const top = y - height - 30 >= 0 ? y - height - 30 : y + 52;
          const clamp = (value: number, max: number) => Math.max(4, Math.min(value, max - 4));
          // Narrow canvases have no room beside the nodes, but the isometric layout leaves the bottom free.
          if (viewport.width < 500) return [clamp((viewport.width - width) / 2, viewport.width - width), clamp(viewport.height, viewport.height - height)];
          return [clamp(x - width / 2, viewport.width - width), clamp(top, viewport.height - height)];
        }}
      >
        <div
          ref={(element) => {
            callout.current = element;
            // Html mounts in its own root after the frame that positioned it; draw once more with the real size.
            if (element) invalidate();
          }}
          aria-hidden="true"
          className="advis-panel-subtle w-max p-2 text-[11px] leading-snug sm:text-xs"
          style={{ maxWidth: Math.min(260, size.width - 8), borderColor: 'var(--advis-border-strong)', color: 'var(--advis-text)' }}
        >
          {step.explanation}
        </div>
      </Html>
    </>
  );
}
