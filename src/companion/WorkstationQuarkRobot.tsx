import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js';
import { useReducedMotion } from 'framer-motion';
import { MathUtils, type Group } from 'three';

type Palette = { armor: string; ice: string; ink: string; blue: string };
type RobotProps = { docked: boolean; status: string; hovered?: boolean };
type XYZ = [number, number, number];
const sides = [-1, 1] as const;

function Plate({ at, size, color, radius = .08, rotation }: {
  at: XYZ; size: XYZ; color: string; radius?: number; rotation?: XYZ;
}) {
  return (
    <RoundedBox args={size} position={at} rotation={rotation} radius={radius} smoothness={1} bevelSegments={1}>
      <meshPhysicalMaterial color={color} roughness={.38} metalness={.16} clearcoat={.22} clearcoatRoughness={.32}/>
    </RoundedBox>
  );
}

function Joint({ at, size, color }: { at: XYZ; size: number; color: string }) {
  return <mesh position={at} rotation={[Math.PI / 2, 0, 0]}>
    <cylinderGeometry args={[size, size, .24, 12]}/>
    <meshStandardMaterial color={color} roughness={.38}/>
  </mesh>;
}

function QuarkModel({ docked, status, palette, reduced, hovered }: RobotProps & { palette: Palette; reduced: boolean }) {
  const { armor, ice, ink, blue } = palette;
  const fold = useRef(0);
  const wave = useRef({ time: 0, amount: 0, started: false });
  const arms = useRef<(Group | null)[]>([]);
  const forearms = useRef<(Group | null)[]>([]);
  const legs = useRef<(Group | null)[]>([]);
  const eyes = useRef<Group>(null);
  const head = useRef<Group>(null);
  const mouth = useRef<Group>(null);
  const listening = status === 'Listening';
  const speaking = status === 'Speaking';
  const projecting = status === 'Thinking' || status === 'Searching' || status === 'Analyzing';
  const invalidate = useThree(state => state.invalidate);
  const canvasHeight = useThree(state => state.size.height);
  useEffect(() => { invalidate(); }, [docked, hovered, invalidate, reduced, status]);
  useFrame(({ clock, invalidate }, delta) => {
    const target = Number(docked);
    const settled = Math.abs(fold.current - target) < .002;
    const tucked = reduced || settled ? target : MathUtils.damp(fold.current, target, 14, Math.min(delta, .05));
    fold.current = tucked;
    const time = reduced ? 0 : clock.elapsedTime;
    const greeting = wave.current;
    const canWave = hovered && !docked && !reduced;
    if (!canWave) greeting.started = false;
    if (canWave && !greeting.started) {
      greeting.started = true;
      greeting.time = 0;
    }
    const waving = canWave && greeting.time < 1.05;
    if (waving) greeting.time += Math.min(delta, .05);
    const lift = waving ? Math.min(1, greeting.time / .24, (1.05 - greeting.time) / .28) : 0;
    const waveTarget = MathUtils.smoothstep(Math.max(0, lift), 0, 1);
    greeting.amount = reduced || Math.abs(greeting.amount - waveTarget) < .002
      ? waveTarget : MathUtils.damp(greeting.amount, waveTarget, 20, Math.min(delta, .05));
    const wristSwing = Math.sin(greeting.time * Math.PI * 6) * .34 * greeting.amount;
    for (const [index, side] of sides.entries()) {
      const arm = arms.current[index]!;
      arm.rotation.z = side * ((side === 1 ? .34 : .20) - .46 * tucked);
      arm.rotation.x = -.16 - .45 * tucked;
      forearms.current[index]!.rotation.x = MathUtils.lerp(side === 1 ? -1.43 : -.18, -1.05, tucked);
      forearms.current[index]!.rotation.z = side === 1 ? wristSwing : 0;
      if (side === 1) {
        arm.rotation.z += 1.55 * greeting.amount;
        forearms.current[index]!.rotation.x += .95 * greeting.amount;
      }
      const leg = legs.current[index]!;
      leg.position.y = -.53 + .25 * tucked;
      leg.rotation.x = .11 + .36 * tucked;
    }
    const eyeHeight = listening ? 1.25 : projecting ? .58 : 1;
    const headPitch = listening ? -.12 : projecting ? .10 : 0;
    const headTilt = listening ? -.12 : projecting ? .06 : 0;
    const mouthHeight = speaking ? (reduced ? .65 : .65 + .32 * Math.sin(time * 9)) : .08;
    function approach(current: number, goal: number) {
      return reduced || Math.abs(current - goal) < .002 ? goal : MathUtils.damp(current, goal, 16, Math.min(delta, .05));
    }
    const eye = eyes.current!;
    const helmet = head.current!;
    const voice = mouth.current!;
    eye.scale.y = approach(eye.scale.y, eyeHeight);
    helmet.rotation.x = approach(helmet.rotation.x, headPitch);
    helmet.rotation.z = approach(helmet.rotation.z, headTilt);
    voice.scale.y = approach(voice.scale.y, mouthHeight);
    if (!reduced && (waving || greeting.amount > 0 || !settled || speaking || eye.scale.y !== eyeHeight ||
      helmet.rotation.x !== headPitch || helmet.rotation.z !== headTilt || voice.scale.y !== mouthHeight)) invalidate();
  });

  return <group rotation={[0, -.20, 0]} position={[0, -.24, 0]} scale={canvasHeight / 112}>
    {/* Two offset gimbal arms attach to the backpack, behind the head. */}
    <Plate at={[-.22, .34, -.50]} size={[.68, .75, .28]} color={ink}/>
    {([-.54, .80]).map(angle => (
      <mesh key={angle} position={[-.20, .78, -.70]} rotation={[.36, .35, angle]} scale={[.84, 1.35, 1]}>
        <torusGeometry args={[.94, .037, 6, 34, Math.PI * 1.50]}/>
        <meshStandardMaterial color={blue} metalness={.35} roughness={.38}/>
      </mesh>
    ))}
    <Plate at={[0, .03, 0]} size={[1.11, .93, .66]} color={ink} radius={.18}/>
    <Plate at={[0, .20, .27]} size={[1.13, .47, .28]} color={armor} radius={.11}/>
    <Plate at={[0, -.23, .27]} size={[.77, .38, .26]} color={ice} radius={.12}/>
    <Plate at={[0, .04, .435]} size={[.24, .49, .1]} color={blue} radius={.07}/>
    <Plate at={[0, .06, .498]} size={[.09, .24, .04]} color={ice} radius={.02}/>
    {/* Fine chest panel seams add scale without changing the approved silhouette. */}
    {sides.map(side => <Plate key={side} at={[side * .23, .12, .425]} size={[.035, .19, .035]} color={blue} radius={.012}/>)}
    <Plate at={[0, .58, 0]} size={[.48, .36, .48]} color={ink} radius={.11}/>
    <group ref={head} position={[.04, .97, .035]}>
      <Plate at={[0, 0, 0]} size={[1.52, .78, .81]} color={armor} radius={.19}/>
      <Plate at={[0, .32, .385]} size={[1.20, .035, .045]} color={ice} radius={.014}/>
      <Plate at={[0, .01, .37]} size={[1.40, .53, .21]} color={ink} radius={.14}/>
      <Plate at={[0, -.32, .31]} size={[.82, .15, .21]} color={ice} radius={.05}/>
      <group ref={eyes}>
        {sides.map(side => <RoundedBox key={side} args={[.12, .24, .025]} radius={.012} smoothness={1}
          position={[side * .275, .035, .485]} rotation={[0, 0, -.32]}>
          <meshBasicMaterial color={ice}/>
        </RoundedBox>)}
      </group>
      <group ref={mouth} position={[0, -.13, .485]} scale={[1, .08, 1]}>
        <RoundedBox args={[.19, .09, .025]} radius={.012} smoothness={1}>
          <meshBasicMaterial color={ice}/>
        </RoundedBox>
      </group>
      {sides.map(side => <group key={side} position={[side * .75, 0, -.05]}>
        <Plate at={[0, 0, 0]} size={[.30, .43, .54]} color={blue} radius={.09}/>
        <Joint at={[0, 0, .17]} size={.105} color={ice}/>
      </group>)}
    </group>
    {sides.map((side, index) => <group key={side}>
      <group ref={node => { arms.current[index] = node; }} position={[side * .65, .29, 0]}>
        <Joint at={[0, -.05, 0]} size={.20} color={ink}/>
        <Plate at={[0, -.02, .015]} size={[.43, .30, .52]} color={armor} radius={.12}/>
        <Plate at={[0, -.25, 0]} size={[.22, .38, .24]} color={blue}/>
        <Joint at={[0, -.44, 0]} size={.125} color={ink}/>
        <group ref={node => { forearms.current[index] = node; }} position={[0, -.44, 0]}>
          <Plate at={[0, -.15, .06]} size={[.34, .33, .39]} color={armor} radius={.10}/>
          <Plate at={[0, -.35, .075]} size={[.23, .23, .26]} color={ink}/>
          <Plate at={[-side * .12, -.31, .19]} size={[.09, .13, .12]} color={blue}/>
        </group>
      </group>
      <group ref={node => { legs.current[index] = node; }} position={[side * .36, -.53, 0]}>
        <Plate at={[0, -.12, 0]} size={[.32, .34, .38]} color={blue}/>
        <Joint at={[0, -.27, .065]} size={.14} color={ink}/>
        <Plate at={[0, -.40, .09]} size={[.42, .26, .38]} color={armor}/>
        <Plate at={[0, -.56, .175]} size={[.52, .20, .64]} color={ink}/>
        <Plate at={[0, -.52, .47]} size={[.30, .066, .05]} color={ice} radius={.02}/>
      </group>
    </group>)}
    {projecting && !docked && <mesh position={[1.03, .35, .68]} rotation={[.25, .4, .15]}>
      <octahedronGeometry args={[.20]}/>
      <meshBasicMaterial color={ice} wireframe/>
    </mesh>}
  </group>;
}

function RobotFallback() {
  return <svg className="wq-fallback" viewBox="0 0 112 112" aria-hidden="true">
    <path d="M24 57C8 40 26 12 58 8S100 28 86 50M25 25c7-17 53-16 64 2" fill="none" stroke="var(--advis-red)" strokeWidth="2"/>
    <path d="M35 58h42l-4 25H40Z" fill="var(--advis-text)"/>
    <path d="M36 62l-9 4-4 17 10 3 7-20M39 83h10v14H34zm23 0h11l5 14H63z" fill="var(--advis-canvas)" stroke="var(--advis-text-secondary)" strokeWidth="2"/>
    <path className="wq-fallback-arm" d="M75 62l9 4 4 17-10 3-7-20" fill="var(--advis-canvas)" stroke="var(--advis-text-secondary)" strokeWidth="2"/>
    <path d="m27 32 9-10h41l9 10v21l-9 8H36l-9-8Z" fill="var(--advis-white)" stroke="var(--advis-text-secondary)" strokeWidth="2"/>
    <path d="m33 36 6-7h35l6 7v15l-6 4H39l-6-4Z" fill="var(--advis-text)"/>
    <path d="m48 39-3 7m20-7-3 7m-6 20v8" stroke="var(--advis-canvas)" strokeWidth="4" strokeLinecap="round"/>
  </svg>;
}

class RobotBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function WorkstationQuarkRobot(props: RobotProps) {
  // QuarkSurface attaches its portal after child layout effects. Read from
  // the connected document so Three never receives empty material colors.
  const [palette] = useState<Palette>(() => {
    const theme = getComputedStyle(document.documentElement);
    const token = (name: string, fallback: string) =>
      theme.getPropertyValue('--advis-' + name).trim() || fallback;
    return {
      armor: token('white', '#ffffff'),
      ice: token('canvas', '#a9cce5'),
      ink: token('text', '#102436'),
      blue: token('red', '#006e92'),
    };
  });
  const reduced = Boolean(useReducedMotion());
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return <span className="wq-robot" aria-hidden="true">
    {!ready && <RobotFallback/>}
    <RobotBoundary>
      <Canvas onCreated={({gl}) => {
          setReady(true);
          gl.domElement.addEventListener('webglcontextlost', () => setReady(false));
          gl.domElement.addEventListener('webglcontextrestored', () => setReady(true));
        }} orthographic camera={{ position: [1.2, .82, 7], zoom: 29 }}
        dpr={navigator.hardwareConcurrency <= 4 ? 1 : [1, 1.5]} frameloop="demand"
        gl={{ alpha: true, powerPreference: 'low-power' }} fallback={null}>
        <ambientLight intensity={1.55}/>
        <directionalLight position={[-3, 5, 4]} intensity={2.1}/>
        <directionalLight position={[2, 1, -4]} intensity={1.7} color={palette.ice}/>
        <QuarkModel {...props} palette={palette} reduced={reduced || hidden}/>
      </Canvas>
    </RobotBoundary>
  </span>;
}
