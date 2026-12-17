import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js';
import { useReducedMotion } from 'framer-motion';
import { MathUtils, Shape, type Group } from 'three';

type Palette = { armor: string; ice: string; ink: string; blue: string };
type RobotProps = { docked: boolean; status: string };
type XYZ = [number, number, number];
const sides = [-1, 1] as const;

// Shared, chamfered shell profile. The narrower lower edge gives each
// casting a distinct brow and leaves room at the articulation points.
const shell = new Shape();
shell.moveTo(-.48, .24);
for (const [x,y] of [[-.32,.46],[.32,.46],[.48,.24],[.43,-.23],[.24,-.46],[-.24,-.46],[-.43,-.23]]) {
  shell.lineTo(x,y);
}
shell.closePath();
const bevel = { depth: .90, bevelThickness: .05, bevelSize: .04, bevelSegments: 1 };

function Plate({ at, size, color, rotation }: {
  at: XYZ; size: XYZ; color: string; rotation?: XYZ;
}) {
  return <group position={at} rotation={rotation} scale={size}>
    <mesh position={[0,0,-.45]}>
      <extrudeGeometry args={[shell, bevel]}/>
      <meshStandardMaterial color={color} roughness={.35} metalness={.24} flatShading/>
    </mesh>
  </group>;
}

function Joint({ at, size, color }: { at: XYZ; size: number; color: string }) {
  return <mesh position={at} rotation={[Math.PI / 2, 0, 0]}>
    <cylinderGeometry args={[size, size, .24, 12]}/>
    <meshStandardMaterial color={color} roughness={.38}/>
  </mesh>;
}

function QuarkModel({ docked, status, palette, reduced }: RobotProps & { palette: Palette; reduced: boolean }) {
  const { armor, ice, ink, blue } = palette;
  const fold = useRef(0);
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
  useEffect(() => { invalidate(); }, [docked, invalidate, reduced, status]);
  useFrame(({ clock, invalidate }, delta) => {
    const target = Number(docked);
    const settled = Math.abs(fold.current - target) < .002;
    const tucked = reduced || settled ? target : MathUtils.damp(fold.current, target, 14, Math.min(delta, .05));
    fold.current = tucked;
    const time = reduced ? 0 : clock.elapsedTime;
    for (const [index, side] of sides.entries()) {
      const arm = arms.current[index]!;
      arm.rotation.z = side * ((side === 1 ? .24 : .17) - .46 * tucked);
      arm.rotation.x = -.16 - .45 * tucked;
      forearms.current[index]!.rotation.x = MathUtils.lerp(side === 1 ? (projecting ? -1.43 : -.58) : -.20, -1.05, tucked);
      const leg = legs.current[index]!;
      leg.position.y = -.51 + .25 * tucked;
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
    if (!reduced && (!settled || speaking || eye.scale.y !== eyeHeight ||
      helmet.rotation.x !== headPitch || helmet.rotation.z !== headTilt || voice.scale.y !== mouthHeight)) invalidate();
  });

  return <group rotation={[0, -.14, 0]} position={[0, .045, 0]} scale={Math.min(1, canvasHeight / 106)}>
    {/* Thin, crossed instrument rails behind the shoulder line. */}
    {sides.map(side => <mesh key={side} position={[-.19,.87,-.64]}
      rotation={[.2, .18, side * .44]} scale={[1.40,.54,1]}>
      <torusGeometry args={[1,.023,6,48]}/>
      <meshStandardMaterial color={blue} metalness={.24} roughness={.38}/>
    </mesh>)}
    <Plate at={[0,.06,0]} size={[1.16,1,.68]} color={ink}/>
    <Plate at={[0,.18,.31]} size={[1.19,.62,.28]} color={armor}/>
    <Plate at={[0,.14,.47]} size={[.76,.44,.09]} color={blue}/>
    <Plate at={[0,-.26,.24]} size={[.69,.22,.28]} color={blue}/>
    <Plate at={[0,-.46,0]} size={[.88,.27,.54]} color={ink}/>
    <Plate at={[0,.57,0]} size={[.47,.37,.40]} color={ink}/>
    {/* Recessed annular power cell */}
    <mesh position={[0,.12,.53]}>
      <torusGeometry args={[.134,.035,8,24]}/>
      <meshBasicMaterial color={ice} toneMapped={false}/>
    </mesh>
    <Joint at={[0,.12,.43]} size={.09} color={ink}/>
    <group ref={head} position={[.035,1,.035]}>
      <Plate at={[0,0,0]} size={[1.37,.79,.81]} color={armor}/>
      <Plate at={[0,.035,.375]} size={[1.34,.56,.18]} color={blue}/>
      <Plate at={[0,.035,.44]} size={[1.26,.47,.16]} color={ink}/>
      <Plate at={[0,.35,.24]} size={[.46,.095,.40]} color={blue}/>
      <group ref={eyes} position={[0,.06,.53]}>
        {sides.map(side => <RoundedBox key={side} args={[.285,.086,.025]} radius={.012} smoothness={1}
          position={[side * .30, 0, 0]} rotation={[0, 0, side * .13]}>
          <meshBasicMaterial color={ice} toneMapped={false}/>
        </RoundedBox>)}
      </group>
      <group ref={mouth} position={[0,-.095,.531]} scale={[1,.08,1]}>
        <mesh><boxGeometry args={[.21,.105,.02]}/><meshBasicMaterial color={ice}/></mesh>
      </group>
      {sides.map(side => <group key={side} position={[side*.69,0,-.04]} rotation={[0,side*Math.PI/2,0]}>
        <Joint at={[0,0,0]} size={.25} color={ink}/>
        <Joint at={[0,0,.045]} size={.175} color={blue}/>
        <Joint at={[0,0,.072]} size={.084} color={ice}/>
      </group>)}
    </group>
    {sides.map((side,index) => <group key={side}>
      <group ref={node => { arms.current[index] = node; }} position={[side*.71,.30,0]}>
        <Joint at={[0,-.04,0]} size={.215} color={ink}/>
        <Plate at={[0,.01,0]} size={[.50,.38,.58]} rotation={[0,0,-side*.18]} color={ice}/>
        <Plate at={[0,-.26,0]} size={[.23,.43,.25]} color={ink}/>
        <Joint at={[0,-.46,.04]} size={.144} color={blue}/>
        <group ref={node => { forearms.current[index] = node; }} position={[0,-.46,0]}>
          <Plate at={[0,-.215,.04]} size={[.375,.42,.41]} color={armor}/>
          <Plate at={[0,-.20,.25]} size={[.16,.27,.055]} color={blue}/>
          <Plate at={[0,-.48,.075]} size={[.29,.24,.29]} color={ink}/>
          <Plate at={[-side*.14,-.435,.19]} size={[.10,.16,.15]} color={blue}/>
        </group>
      </group>
      <group ref={node => { legs.current[index] = node; }} position={[side*.285,-.51,0]} rotation={[0,0,side*.12]}>
        <Plate at={[0,-.17,0]} size={[.36,.39,.38]} color={blue}/>
        <Joint at={[0,-.36,.085]} size={.165} color={ink}/>
        <Plate at={[0,-.57,.06]} size={[.415,.45,.43]} color={ice}/>
        <Plate at={[0,-.385,.23]} size={[.31,.24,.13]} color={armor}/>
        <Plate at={[0,-.80,.16]} size={[.53,.25,.69]} color={ink}/>
        <Plate at={[0,-.76,.49]} size={[.32,.07,.06]} color={blue}/>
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
    {sides.map(side => <ellipse key={side} cx="56" cy="29" rx="42" ry="16" transform={`rotate(${side*25} 56 29)`} fill="none" stroke="var(--advis-red)" strokeWidth="1.5"/>)}
    <g fill="var(--advis-text)" stroke="var(--advis-text)" strokeLinejoin="round">
      <path d="M33 21h46v12H33zM49 36h14v9H49zM37 44h38l-7 25H44z"/>
      <path d="M36 21l7-6h26l7 6-3 11-9 6H48l-9-6Z" fill="var(--advis-white)"/>
      <path d="M37 23l6-4h26l6 4-4 8H41z"/>
      <path d="M42 24l9 1m10 0 9-1" stroke="var(--advis-canvas)" strokeWidth="3"/>
      <path d="M38 45h36l-4 9-14 7-14-7z" fill="var(--advis-white)"/>
      <circle cx="56" cy="51" r="6" fill="var(--advis-red)"/>
      <circle cx="56" cy="51" r="3.5" stroke="var(--advis-canvas)" strokeWidth="2"/>
      {sides.map(side => <g key={side} transform={`translate(56 0) scale(${side} 1)`}>
        <path d="M18 45h8l5 31-7 1zM4 67h10l5 29H3z"/>
        <path d="M15 45l10-3 5 9-11 3zM3 79h13l2 12H6z" fill="var(--advis-canvas)"/>
        <path d="M20 61l11-2 1 11-9 2zM3 74h11v7H4z" fill="var(--advis-white)"/>
        <path d="M26 63l1 5M6 94h9" stroke="var(--advis-red)" strokeWidth="3"/>
      </g>)}
    </g>
  </svg>;
}

class RobotBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <RobotFallback/> : this.props.children; }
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
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return <span className="wq-robot" aria-hidden="true">
    <RobotBoundary>
      <Canvas orthographic camera={{ position: [1.05, .56, 7], zoom: 30 }}
        dpr={navigator.hardwareConcurrency <= 4 ? 1 : [1, 1.5]} frameloop="demand"
        gl={{ alpha: true, powerPreference: 'low-power' }} fallback={<RobotFallback/>}>
        <ambientLight intensity={1.55}/>
        <directionalLight position={[-3, 5, 4]} intensity={2.1}/>
        <directionalLight position={[2, 1, -4]} intensity={1.7} color={palette.ice}/>
        <QuarkModel {...props} palette={palette} reduced={reduced || hidden}/>
      </Canvas>
    </RobotBoundary>
  </span>;
}
