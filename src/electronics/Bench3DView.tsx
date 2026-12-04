import { useLayoutEffect,useMemo,useRef,useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { BOARD_HOLES,BOARD_WIDTH,BOARD_HEIGHT,HOLE_PITCH,holePosition } from './benchModel';
import type { Circuit,CircuitComponent,HoleId } from './CircuitModel';
import type { CircuitResult } from './CircuitSolver';
import { ledState } from './BreadboardView';

type Vec=[number,number,number];
const unit=1/HOLE_PITCH;
const at=(hole:HoleId,y=.19):Vec=>{
  const p=holePosition(hole);return [(p.x-BOARD_WIDTH/2)*unit,y,(p.y-BOARD_HEIGHT/2)*unit];
};
const width=BOARD_WIDTH*unit,depth=BOARD_HEIGHT*unit;
function HoleMesh({cursor,pending,traced,onPick}:{cursor:HoleId;pending:HoleId|null;traced?:ReadonlySet<HoleId>;onPick:(hole:HoleId)=>void}){
  const mesh=useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const transform=new THREE.Object3D();
    BOARD_HOLES.forEach((hole,i)=>{
      transform.position.set(...at(hole,.207));transform.rotation.set(-Math.PI/2,0,0);transform.updateMatrix();
      mesh.current!.setMatrixAt(i,transform.matrix);
      mesh.current!.setColorAt(i,new THREE.Color(hole===cursor?'#facc15':hole===pending?'#ec4899':traced?.has(hole)?'#22d3ee':'#263444'));
    });
    mesh.current.instanceMatrix.needsUpdate=true;
    if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;
    mesh.current.computeBoundingSphere();
  },[cursor,pending,traced]);
  return <instancedMesh ref={mesh} args={[undefined,undefined,BOARD_HOLES.length]} onClick={e=>{
    if(e.delta>5||e.instanceId===undefined)return;e.stopPropagation();onPick(BOARD_HOLES[e.instanceId]);
  }}>
    <circleGeometry args={[.30,12]}/><meshBasicMaterial color="#ffffff" side={THREE.DoubleSide}/>
  </instancedMesh>;
}
function Part({part,result,selected,onPick}:{part:CircuitComponent;result:CircuitResult;selected:boolean;onPick:(hole:HoleId)=>void}){
  const a=at(part.pins[0]),b=at(part.pins[1]);
  const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,dy=.88;
  const angle=Math.atan2(b[2]-a[2],b[0]-a[0]);
  const span=Math.hypot(b[0]-a[0],b[2]-a[2]);
  const body=Math.min(Math.max(span*.58,.62),2.35);
  const color=selected?'#67e8f9':part.type==='RESISTOR'?'#c9a778':part.type==='SOURCE'?'#29374a':part.type==='BUTTON'?'#384756':ledState(result,part.id)==='lit'?'#ef4444':'#78232a';
  return <group>
    <Line points={[a,[a[0],dy,a[2]],[b[0],dy,b[2]],b]} color="#b5c1cb" lineWidth={1.5}/>
    <group position={[x,dy,z]} rotation={[0,-angle,0]} onClick={e=>{if(e.delta<5){e.stopPropagation();onPick(part.pins[0]);}}}>
      {part.type==='RESISTOR'?<>
        <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.29,.29,body,18]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>
        {[-.31,-.13,.08,.31].map((v,i)=><mesh key={i} position={[body*v,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.301,.301,.08,18]}/><meshStandardMaterial color={['#804523','#333333','#af4e30','#d5b955'][i]}/></mesh>)}
      </>:part.type==='LED'?<group position={[0,.32,0]}>
        <mesh><cylinderGeometry args={[.30,.39,.58,24]}/><meshStandardMaterial color={color} roughness={.28} emissive={ledState(result,part.id)==='lit'?'#f43f5e':'#000000'} emissiveIntensity={.8}/></mesh>
        <mesh position={[0,.31,0]}><sphereGeometry args={[.30,20,12]}/><meshStandardMaterial color={color} roughness={.28} emissive={ledState(result,part.id)==='lit'?'#f43f5e':'#000000'} emissiveIntensity={.8}/></mesh>
      </group>:<>
        <mesh><boxGeometry args={[body,.55,.82]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>
        <mesh position={[0,.39,0]}><cylinderGeometry args={[.27,.27,.24,20]}/><meshStandardMaterial color={part.type==='BUTTON'&&part.closed?'#22c55e':'#b6bcc8'}/></mesh>
      </>}
    </group>
  </group>;
}
export function Bench3DView({circuit,result,cursor,pending,traced,selectedId,onPick}:{circuit:Circuit;result:CircuitResult;cursor:HoleId;pending:HoleId|null;traced?:ReadonlySet<HoleId>;selectedId:string|null;onPick:(hole:HoleId)=>void}){
  const [view,setView]=useState<'orbit'|'top'>('orbit'),[reset,setReset]=useState(0);
  const wires=useMemo(()=>circuit.wires.map((w,i)=>{
    const a=at(w.from),b=at(w.to),height=1.45+(i%4)*.18;
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(...a),new THREE.Vector3(a[0],height,a[2]),new THREE.Vector3(b[0],height,b[2]),new THREE.Vector3(...b)]);
    return {...w,points:curve.getPoints(18)};
  }),[circuit.wires]);
  return <section aria-label="Interactive 3D breadboard" className="space-y-2">
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="advis-button min-h-11" aria-pressed={view==='orbit'} onClick={()=>{setView('orbit');setReset(v=>v+1);}}>Perspective</button>
      <button type="button" className="advis-button min-h-11" aria-pressed={view==='top'} onClick={()=>{setView('top');setReset(v=>v+1);}}>Top view</button>
      <button type="button" className="advis-button min-h-11" onClick={()=>setReset(v=>v+1)}>Reset bench camera</button>
    </div>
    <div className="h-[min(54dvh,420px)] min-h-[260px] overflow-hidden rounded-xl border bg-slate-950" style={{borderColor:'var(--advis-border)'}}>
      <Canvas key={view+reset} frameloop="demand" dpr={[1,1.5]} camera={{position:view==='top'?[0,54,.01]:[29,36,35],fov:42,near:.1,far:240}} fallback={<p className="p-3">WebGL is unavailable. Use the 2D board.</p>}>
        <color attach="background" args={['#101925']}/>
        <hemisphereLight args={['#eef8ff','#525868',1.65]}/><directionalLight position={[10,20,10]} intensity={1.8}/>
        <mesh position={[0,-.18,0]}><boxGeometry args={[width+.7,.72,depth+.7]}/><meshStandardMaterial color="#d6dadd" roughness={.75}/></mesh>
        <mesh position={[0,.19,0]}><boxGeometry args={[width,.045,depth]}/><meshStandardMaterial color="#f0efea" roughness={.8}/></mesh>
        <mesh position={[0,.217,0]}><boxGeometry args={[width-2,.012,.45]}/><meshStandardMaterial color="#b7b8b4"/></mesh>
        {(['T+','T-','B+','B-'] as const).map(row=>{
          const p=at(row+'1'),q=at(row+'30'),z=p[2]+(row.endsWith('+')?-.43:.43);
          return <Line key={row} points={[[p[0],.231,z],[q[0],.231,z]]} color={row.endsWith('+')?'#b91c1c':'#1d4ed8'} lineWidth={2}/>;
        })}
        <HoleMesh cursor={cursor} pending={pending} traced={traced} onPick={onPick}/>
        {wires.map(w=><Line key={w.id} points={w.points} color={selectedId===w.id?'#67e8f9':'#3489e9'} lineWidth={3}/>)}
        {circuit.components.map(part=><Part key={part.id} part={part} result={result} selected={part.id===selectedId} onPick={onPick}/>)}
        <OrbitControls enableDamping={false} enablePan enableZoom minDistance={18} maxDistance={110} maxPolarAngle={Math.PI*.48}/>
      </Canvas>
    </div>
    <p className="text-xs" style={{color:'var(--advis-text-muted)'}}>Click a hole or part to use the selected tool; orbit by dragging. Geometry illustrates the existing logical board, not manufacturer-measured part footprints. The 2D editor remains the precision and keyboard alternative.</p>
  </section>;
}
