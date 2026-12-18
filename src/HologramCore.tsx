import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { planetFragment, planetVertex } from './orbit/corePlanet';
import * as THREE from 'three';
import type { SystemState } from './App';
import { useGestureEngine } from './GestureContext';
import { useTheatreOrbPresentation } from './theatre/TheatreOrbBridge';
import { createSignalNetwork, heartFragment, heartVertex, signalFragment, signalVertex } from './orbit/coreSignal';

interface HologramProps {
  planet?: boolean;
  transfer?: { zoom: number };
  systemState: SystemState;
  audioLevel: number;
  bass?: number;
  treble?: number;
  hologramIntensity?: number;
  themeColor?: string;
  handTracking?: any;
  isSpatial?: boolean;
  isHome?: boolean;
  still?: boolean;
}

export function HologramCore({
  planet = false,
  transfer,
  systemState,
  audioLevel,
  bass = 0,
  treble = 0,
  hologramIntensity = 1,
  themeColor: _themeColor = '#006e92',
  handTracking: _handTracking,
  isSpatial = false,
  still = false,
  isHome = false
}: HologramProps) {
  const gestureState = useGestureEngine();
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    if (still) invalidate();
  }, [still, systemState, invalidate]);
  const theatrePresentationRef = useTheatreOrbPresentation(!isSpatial);

  const groupRef = useRef<THREE.Group>(null);
  const spatialTransitionRef = useRef(0);
  const smoothedBassRef = useRef(0);
  const smoothedTrebleRef = useRef(0);
  const eventPulseRef = useRef(0);
  const previousStateRef = useRef<SystemState>(systemState);
  const bootProgressRef = useRef(systemState === 'BOOTING' ? 0 : 1);

  const motion = useRef({ cycle: 0, speed: .72 });
  const signal = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.Group>(null);
  const network = useMemo(createSignalNetwork, []);
  const uniforms = useMemo(() => ({
    globe: { value: 0 },
    aperture: { value: 0 },
    breath: { value: 0 }, cycle: { value: 0 },
    phase: { value: 0 }, energy: { value: 0 }, voice: { value: 0 },
    opacity: { value: 1 }, errorMix: { value: 0 }, pointScale: { value: 1 },
  }), []);

  // The globe and signal network use the same assistant state and speech envelope.
  const materials = useMemo(() => {
    const layer = { uniforms, transparent: true, depthWrite: false, toneMapped: false };
    const threads = { ...layer, vertexShader: signalVertex, fragmentShader: signalFragment, blending: THREE.AdditiveBlending };
    return {
      planet: new THREE.ShaderMaterial({ ...layer, vertexShader: planetVertex, fragmentShader: planetFragment }),
      heart: new THREE.ShaderMaterial({ ...layer, vertexShader: heartVertex, fragmentShader: heartFragment }),
      links: new THREE.ShaderMaterial(threads),
      nodes: new THREE.ShaderMaterial({ ...threads, defines: { NODES: 1 } }),
    };
  }, [uniforms]);

  useEffect(() => () => {
    network.links.dispose();
    network.nodes.dispose();
    Object.values(materials).forEach(material => material.dispose());
  }, [network, materials]);

  useFrame((state, delta) => {
    const time = still ? 0 : state.clock.getElapsedTime();

    if (previousStateRef.current !== systemState) {
      previousStateRef.current = systemState;
      eventPulseRef.current = 1;
    }
    eventPulseRef.current = THREE.MathUtils.damp(eventPulseRef.current, 0, 4.8, delta);

    const spatialTarget = isSpatial ? 1 : 0;
    spatialTransitionRef.current = still ? spatialTarget : THREE.MathUtils.damp(spatialTransitionRef.current, spatialTarget, 6, delta);
    const spatial = spatialTransitionRef.current;
    const collapse = Math.max(0.012, 1 - spatial);
    const opacityFactor = Math.max(0.03, 1 - spatial * 0.97);

    const curEnergy = gestureState.energy.current;
    const momentum = Math.min(1, (Math.abs(gestureState.rot.x) + Math.abs(gestureState.rot.y)) * 0.1);
    const targetBass = bass + curEnergy * 0.5 + (systemState === 'THINKING' ? 0.18 : 0) + (systemState === 'SEARCHING' ? 0.25 : 0);
    const targetTreble = treble + curEnergy * 0.3 + (systemState === 'SEARCHING' ? 0.14 : 0) + (systemState === 'ANALYZING' ? 0.11 : 0);

    smoothedBassRef.current = THREE.MathUtils.damp(smoothedBassRef.current, Math.max(0, targetBass), 7, delta);
    smoothedTrebleRef.current = THREE.MathUtils.damp(smoothedTrebleRef.current, Math.max(0, targetTreble), 8, delta);

    let stateActivity = 0.16;
    let stateSpeed = 0.72;
    if (systemState === 'LISTENING') { stateActivity = 0.64; stateSpeed = 1.0; }
    if (systemState === 'THINKING') { stateActivity = 0.94; stateSpeed = 1.8; }
    if (systemState === 'SEARCHING') { stateActivity = 1.0; stateSpeed = 2.25; }
    if (systemState === 'ANALYZING') { stateActivity = 0.92; stateSpeed = 1.55; }
    if (systemState === 'SPEAKING') { stateActivity = 0.8; stateSpeed = 1.15; }
    if (systemState === 'ERROR') { stateActivity = 0.92; stateSpeed = 1.7; }

    const idleBass = systemState === 'BOOTING' ? 0 : 0.03 + 0.06 * (0.5 + 0.5 * Math.sin(time * (systemState === 'ONLINE' ? 1.35 : 2.5)));
    const idleTreble = systemState === 'BOOTING' ? 0 : 0.01 + 0.03 * (0.5 + 0.5 * Math.sin(time * (systemState === 'SEARCHING' ? 18 : 9)));
    const curBass = Math.max(idleBass, smoothedBassRef.current + momentum * 0.55);
    const curTreble = Math.max(idleTreble, smoothedTrebleRef.current + momentum * 0.35);

    const micVoice = still ? 0 : THREE.MathUtils.smoothstep(audioLevel, 0.02, 0.35);
    const voice = THREE.MathUtils.clamp(
      Math.max(micVoice, systemState === 'SPEAKING' ? 0.55 : systemState === 'LISTENING' ? 0.18 : 0),
      0,
      1,
    );
    const activity = THREE.MathUtils.clamp(curBass * 0.95 + curTreble * 0.5 + stateActivity * 0.3 + voice * 0.65, 0, 1.7);

    const theatre = theatrePresentationRef.current;
    // A shorter inhale and longer release. Integrate the rate so changes of
    // assistant state never restart a breath or snap its phase.
    const dt = still || document.hidden ? 0 : Math.min(delta, .1);
    const rhythm = motion.current;
    rhythm.speed = THREE.MathUtils.damp(rhythm.speed, stateSpeed, 3, dt);
    rhythm.cycle = (rhythm.cycle + dt * (1 + .24*(rhythm.speed-.72))/4.8) % 1;
    const half = rhythm.cycle < .42 ? rhythm.cycle/.42 : (1-rhythm.cycle)/.58;
    const breath = still ? 0 : -Math.cos(Math.PI*half);
    uniforms.breath.value = breath;
    uniforms.cycle.value = still ? 0 : rhythm.cycle;
    const amplitude = planet ? .008 : state.size.width < 720 ? .085 : .125;
    const expansion = 1 + breath*amplitude*(.88 + .2*theatre.breathing);
    const authoredCore = still ? 1 : THREE.MathUtils.lerp(1, theatre.coreScale, .25)
      * (1 + curBass*.16 + voice*.055);
    bootProgressRef.current = THREE.MathUtils.damp(bootProgressRef.current, systemState === 'BOOTING' ? 0 : 1, 4.5, delta);
    const boot = still ? 1 : bootProgressRef.current;

    if (groupRef.current) {
      groupRef.current.position.set(isHome ? 0 : gestureState.pos.x, isHome ? 0 : gestureState.pos.y, 0);
      groupRef.current.rotation.set(gestureState.rot.x, gestureState.rot.y, gestureState.rot.z);
      groupRef.current.scale.setScalar(
        Math.max(0.001, 1.4 * boot * hologramIntensity * gestureState.scale.current * expansion * (still ? 1 : 1 + curBass * 0.08))
      );
    }

    const body = signal.current;
    if (!body) return;
    body.visible = spatial < .99 && boot > .01 && hologramIntensity > .01;
    if (!body.visible) return;
    const speed = rhythm.speed * theatre.ringSpeed;
    uniforms.globe.value = planet ? 1 : 0;
    const processing = systemState === 'THINKING' || systemState === 'SEARCHING' || systemState === 'ANALYZING';
    // The opening and inclination distinguish states even in a frozen frame.
    const aperture = systemState === 'LISTENING' ? .145 : processing ? -.135
      : systemState === 'SPEAKING' ? .045 : systemState === 'ERROR' ? -.17 : 0;
    uniforms.aperture.value = still ? aperture : THREE.MathUtils.damp(uniforms.aperture.value, aperture, 5, dt);
    if (lattice.current) {
      if (planet) {
        lattice.current.rotation.y += dt * (.095 + speed*.13);
        lattice.current.rotation.x += dt * (.042 + curTreble*.09);
        lattice.current.scale.setScalar(.78 + .024*breath + .045*voice);
      } else {
        lattice.current.rotation.set(0, 0, 0);
        lattice.current.scale.setScalar(1);
      }
    }
    body.rotation.y += dt * (planet ? .034 : .14 + speed*.24);
    if (planet) {
      const tilt = systemState === 'LISTENING' ? .12 : systemState === 'SPEAKING' ? -.29
        : systemState === 'ERROR' ? 0 : processing ? .60 : .38;
      body.rotation.set(.015, body.rotation.y, still ? tilt : THREE.MathUtils.damp(body.rotation.z, tilt, 7, dt), 'ZXY');
    }
    else {
      if (body.rotation.order !== 'XYZ') body.rotation.set(0, body.rotation.y, 0, 'XYZ');
      body.rotation.x += dt * (.074 + curTreble*.17);
    }
    body.scale.setScalar(1.67 * authoredCore * collapse);
    uniforms.phase.value += dt * (.9 + speed*1.18);
    uniforms.voice.value = still ? 0 : THREE.MathUtils.damp(uniforms.voice.value, voice, 9, delta);
    const flash = transfer ? Math.sin(Math.PI * Math.min(1, transfer.zoom / .36)) : 0;
    uniforms.energy.value = still ? .25 + stateActivity*.5 : activity + .92*flash + eventPulseRef.current*.4 + theatre.particleEnergy*.15;
    uniforms.opacity.value = Math.min(1, hologramIntensity) * opacityFactor;
    const error = systemState === 'ERROR' ? 1 : 0;
    uniforms.errorMix.value = still ? error : THREE.MathUtils.damp(uniforms.errorMix.value, error, 5, delta);
    uniforms.pointScale.value = Math.min(1.4, state.size.height/780, state.size.width/750);
  });

  return (
    <group ref={groupRef}>
      <group ref={signal}>
        {planet && (
          <mesh material={materials.planet} renderOrder={4}>
            <sphereGeometry args={[.95, 96, 64]} />
          </mesh>
        )}
        <mesh material={materials.heart} renderOrder={1}>
          <planeGeometry args={[2.6, 2.6]} />
        </mesh>
        <group ref={lattice}>
          <lineSegments geometry={network.links} material={materials.links} renderOrder={2} />
          <points geometry={network.nodes} material={materials.nodes} renderOrder={3} />
        </group>
      </group>
    </group>
  );
}
