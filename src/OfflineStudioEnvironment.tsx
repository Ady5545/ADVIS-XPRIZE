import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

/**
 * Procedural studio IBL with zero external HDR network requests so PBR metals
 * and clearcoats render consistently both online and completely offline.
 */
export function OfflineStudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity} background={false}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -9]} scale={[10, 10, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.1} position={[-5, 2, -1]} scale={[8, 4, 1]} color="#e2e8f0" />
        <Lightformer form="rect" intensity={1.4} position={[5, 3, 2]} scale={[8, 4, 1]} color="#f8fafc" />
        <Lightformer form="ring" intensity={0.8} position={[0, -5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} color="#94a3b8" />
      </group>
    </Environment>
  );
}
