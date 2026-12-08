import { EngineBlockAssembly, PistonAssemblyBank, ConnectingRodsAssembly, CrankshaftAssembly, ValvetrainAssembly, IntakePlenum, ExhaustManifold, CoolingSystem, LubricationSystem, ElectronicsSensors } from './generators/MechanicalGenerator';
import { renderAdvancedEngineeringModel } from './generators/AdvancedEngineeringModels';
import { renderPremiumEngineeringDetail, renderPremiumWholeModel } from './generators/PremiumEngineeringDetails';
import { renderPremiumElectronicsWholeModel } from './generators/PremiumElectronicsDetails';
import { renderV8PrecisionComponent, V8StudioLightRig } from './generators/V8Precision';
import { renderI4PrecisionComponent } from './generators/Inline4Precision';
import { renderTurboPrecisionComponent } from './generators/TurboPrecision';
import { renderDifferentialPrecisionComponent } from './generators/DifferentialPrecision';
import { renderGearboxPrecisionComponent } from './generators/GearboxPrecision';
import { renderSuspensionPrecisionComponent } from './generators/SuspensionPrecision';
import { renderSteeringPrecisionComponent } from './generators/SteeringPrecision';
import { renderPmsmPrecisionComponent } from './generators/PmsmPrecision';
import { renderJetEnginePrecisionComponent } from './generators/JetEnginePrecision';
import { V12UltimateCutawayPart } from './generators/V12UltimateCutaway';
import { CadAssetRenderer } from './cad/CadAssetRenderer';
import { ScientificModelRegistry } from './scientific/ScientificModelRegistry';
import { ScientificSystemScene } from './scientific/ScientificSystemScene';
import { EngineKinematicsBus } from './scientific/EngineKinematicsBus';
import { V12VisualOverlays } from './generators/V12VisualOverlays';
import React, { useRef, useState, useEffect, useMemo, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line, Sphere, Box, RoundedBox, Cylinder, Torus, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ModelRegistry } from './AutonomousModelEngine';
import type { ModelEditHistory, PartEdit } from './AutonomousModelEngine/GeneratedModelEdits';
import { calculateAutoFitScale } from './autoFitViewport';
import { measureAssemblyBounds } from './AutonomousModelEngine/AssemblyBounds';
import { v12PresentationFrame } from './theatre/TheatreV12Bridge';

class GLTFErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: any) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <group>
          <Box args={[1,1,1]}>
             <meshBasicMaterial color="#ef4444" wireframe />
          </Box>
          <Html center>
            <div className="bg-red-900/80 text-red-100 text-xs px-2 py-1 rounded font-mono border border-red-500">
              MISSING ASSET
            </div>
          </Html>
        </group>
      );
    }
    return this.props.children;
  }
}


import { useGLTF } from '@react-three/drei';

// Preloads are handled on-demand within RealisticGLTFModel inside Canvas context


function RealisticGLTFModel({ 
  url, 
  isHovered, 
  isSelected, 
  scale = 1.0,
  xrayEnabled,
  blueprintEnabled,
  isHighlighted
}: { 
  url: string, 
  isHovered: boolean, 
  isSelected: boolean, 
  scale?: number,
  xrayEnabled?: boolean,
  blueprintEnabled?: boolean,
  isHighlighted?: boolean
}) {
  const { scene } = useGLTF(url);
  const { camera } = useThree();
  const originalMaterialsRef = useRef<Map<any, { transparent: boolean, opacity: number, wireframe: boolean, emissive?: any }>>(new Map());
  
  const clonedScene = useMemo(() => {
    try {
      console.log("GLB LOADED: " + url);
      const clone = scene.clone();
      
      const fit = calculateAutoFitScale(clone, camera, 0.75, scale || 1.0);

      clone.position.x = -fit.center.x;
      clone.position.y = -fit.center.y;
      clone.position.z = -fit.center.z;
      
      clone.scale.setScalar(fit.scale);
      clone.position.multiplyScalar(fit.scale);

      // Preserve original PBR materials and textures (no cyan tint washout)
      clone.traverse((child: any) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          child.material.flatShading = false;
          if ('envMapIntensity' in child.material) child.material.envMapIntensity = Math.max(child.material.envMapIntensity ?? 1, 1.6);
          if ('clearcoat' in child.material) {
            child.material.clearcoat = Math.max(child.material.clearcoat ?? 0, 0.18);
            child.material.clearcoatRoughness = Math.min(child.material.clearcoatRoughness ?? 0.2, 0.22);
          }
          if ('roughness' in child.material && typeof child.material.roughness === 'number') {
            child.material.roughness = THREE.MathUtils.clamp(child.material.roughness, 0.08, 0.9);
          }
          child.material.needsUpdate = true;
          originalMaterialsRef.current.set(child.material, {
            transparent: child.material.transparent,
            opacity: child.material.opacity,
            wireframe: child.material.wireframe || false,
            emissive: child.material.emissive ? child.material.emissive.clone() : undefined
          });
        }
      });

      return clone;
    } catch (e) {
      console.error("GLB FAILED: " + url + " " + e);
      return null;
    }
  }, [scene, url, camera]);

  useEffect(() => {
    if (!clonedScene) return;
    clonedScene.traverse((child: any) => {
      if (child.isMesh && child.material) {
        const mat = child.material;
        const orig = originalMaterialsRef.current.get(mat);

        if (xrayEnabled) {
          mat.transparent = true;
          mat.opacity = 0.35;
          mat.depthWrite = false;
        } else if (orig) {
          mat.transparent = orig.transparent;
          mat.opacity = orig.opacity;
          mat.depthWrite = true;
        }

        if (blueprintEnabled) {
          mat.wireframe = true;
          if (mat.color) mat.color.set('#22d3ee');
        } else if (orig) {
          mat.wireframe = orig.wireframe;
        }

        if (isHighlighted && mat.emissive) {
          mat.emissive.set('#22d3ee');
        } else if (orig && orig.emissive && mat.emissive) {
          mat.emissive.copy(orig.emissive);
        }
      }
    });
  }, [clonedScene, xrayEnabled, blueprintEnabled, isHighlighted]);

  if (!clonedScene) {
     return <group><Box args={[1,1,1]}><meshBasicMaterial color="#ef4444" wireframe /></Box></group>;
  }

  // Tiny ambient floating particles around the object
  const particlesCount = 260;
  const positions = useMemo(() => {
    const pos = new Float32Array(particlesCount * 3);
    for(let i=0; i<particlesCount; i++) {
       pos[i*3] = (Math.random() - 0.5) * 10;
       pos[i*3+1] = (Math.random() - 0.5) * 10;
       pos[i*3+2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  const particlesRef = useRef<THREE.Points>(null);
  useFrame((state) => {
     if (particlesRef.current) {
        particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
        particlesRef.current.rotation.x = state.clock.elapsedTime * 0.02;
     }
  });

  return (
    <group scale={scale}>
       <primitive object={clonedScene} />
       <points ref={particlesRef}>
         <bufferGeometry>
           <bufferAttribute attach="attributes-position" args={[positions, 3]} />
         </bufferGeometry>
         <pointsMaterial color="#22d3ee" size={0.05} transparent opacity={0.6} sizeAttenuation={true} blending={THREE.AdditiveBlending} depthWrite={false} />
       </points>
    </group>
  );
}


// 3D Spatial Metadata library with components and offsets
import { ComponentMetadata, ObjectMetadata, SPATIAL_LIBRARY } from './SpatialLibrary';
import { resolveExplodedPosition } from './models/assemblies/ExplosionMath';
import { resolveVisibleComponentIds } from './models/assemblies/ComponentHierarchy';
import { useGestureEngine } from './GestureContext';

// drei's non-transform <Html> wraps labels in an absolutely positioned div that
// takes pointer events regardless of its children. These labels are read-only,
// so they must not block the controls (e.g. the cockpit's exit button) beneath.
const LABEL_PASSTHROUGH: React.CSSProperties = { pointerEvents: 'none' };

/**
 * ProceduralAssemblyAutoFitter
 * Universal auto-fit wrapper for procedural engineering and scientific assemblies.
 * Measures the complete rendered geometry bounds (including all nested children: block,
 * intake runners, exhaust collectors, valvetrain, accessories) using the shared
 * calculateAutoFitScale utility to consistently occupy ~75% of visible viewport height.
 * Eliminates frame-by-frame scale feedback loops and maintains stable geometry across animations.
 */
function ProceduralAssemblyAutoFitter({
  obj,
  offsetX,
  isMultiObject,
  explodedFactor = 0,
  isExploded = false,
  children
}: {
  obj: ObjectMetadata;
  offsetX: number;
  isMultiObject: boolean;
  explodedFactor?: number;
  isExploded?: boolean;
  children: React.ReactNode;
}) {
  const containerRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const isGltf = Boolean(
    (obj.assetPath && obj.assetPath.endsWith('.glb')) ||
    (obj.components && obj.components.length > 0 && obj.components.some(c => c.assetPath && c.assetPath.endsWith('.glb')))
  );
  // Scientific anatomy is authored in compact anatomical coordinates. The
  // parent spatial group begins at a 0.001 transition scale, so measuring its
  // descendants here produces a microscopic bounding box and an enormous
  // fittedScale. That pushes every anatomy mesh outside the camera frustum.
  // Keep this model at a deliberate, stable scale instead of measuring through
  // the transitioning ancestor.
  const isHumanAnatomy = obj.id === 'human_anatomy_scientific';
  
  // Keep both long automotive assemblies framed when all of their independent
  // component groups fan out. V12 gets extra breathing room for its two banks.
  const isExplodedLayout = explodedFactor > 0 || isExploded;
  const isHeadphoneAssembly = obj.id.startsWith('model_headphones_');
  const isTharRoxx = obj.id.startsWith('model_thar_roxx_automobile_');
  const targetViewportFraction = isHeadphoneAssembly && isExplodedLayout
    ? 0.43
    : obj.id === 'v8_engine'
      ? (isExplodedLayout ? 0.76 : 0.90)
      : obj.id === 'v12_engine'
        ? (isExplodedLayout ? 0.62 : 0.78)
        : 0.75;

  // Use defaultScale as fallback initial scale
  const [fittedScale, setFittedScale] = useState<number>(() => {
    return isGltf ? 1.0 : (obj.defaultScale || 1.0);
  });

  useLayoutEffect(() => {
    // GLTF models internally scale their own clone via calculateAutoFitScale.
    // The anatomy scene uses local coordinates and must not be auto-fit while
    // its transitioning ancestor is still at scale 0.001.
    if (isGltf) {
      setFittedScale(1.0);
      return;
    }
    if (isHumanAnatomy) {
      setFittedScale(2.8);
      return;
    }

    if (isTharRoxx) {
      // Chromium baseline at 1440x900 showed the assembled vehicle occupying
      // only ~22% of viewport width. Increase the desktop presentation scale,
      // without changing physical metres or crowding exploded/mobile layouts.
      const fitVehicle=()=>{
        const aspect=(camera as THREE.PerspectiveCamera).aspect||1;
        setFittedScale(isExplodedLayout ? 0.95 : isMultiObject||aspect<1.25 ? 1.50 : 2.05);
      };
      fitVehicle();
      window.addEventListener('resize',fitVehicle);
      return ()=>window.removeEventListener('resize',fitVehicle);
    }

    // Local designs may be authored in physical metres (a 12 cm mug)
    // or abstract units. Never derive their fit from the parent's entry
    // animation or mutate the source coordinates to fill the viewport.
    if (obj.id.startsWith('model_user_assembly_') && !isMultiObject) {
      const fitLocal=()=>{
        const parts=obj.components.flatMap(part=>{
          const geometry=ModelRegistry.getOwnGeometry(obj.id,part.id);
          if(!geometry)return [];
          const factor=isExplodedLayout?Math.max(explodedFactor,isExploded?1:0):0;
          const position=part.position.map((v,i)=>v+(part.explodedOffset?.[i]??0)*factor) as [number,number,number];
          return [{geometry,position,rotation:part.rotation}];
        });
        if(parts.length!==obj.components.length)return;
        const bounds=measureAssemblyBounds(parts);
        const diagonal=bounds.getSize(new THREE.Vector3()).length();
        const perspective=camera as THREE.PerspectiveCamera;
        const height=2*Math.tan(THREE.MathUtils.degToRad(perspective.fov||45)/2)*Math.max(1,camera.position.length());
        let radius=1;
        for(const part of obj.components)radius=Math.max(radius,Math.hypot(...part.position.map((v,i)=>Math.abs(v)+part.size[i]/2)));
        const parentScale=(obj.defaultScale||1)*(radius>3?2.2/radius:1);
        const scale=height*Math.min(1,perspective.aspect||1)*.78/(diagonal*parentScale);
        if(Number.isFinite(scale)&&scale>0)setFittedScale(scale);
      };
      fitLocal();
      window.addEventListener('resize',fitLocal);
      return ()=>window.removeEventListener('resize',fitLocal);
    }

    if (!containerRef.current) return;

    let rafId: number;

    const measureAndFit = () => {
      if (!containerRef.current) return;

      const fit = calculateAutoFitScale(
        containerRef.current,
        camera,
        targetViewportFraction,
        obj.defaultScale || 1.0
      );

      if (fit.isValid && fit.scale > 0) {
        const finalScale = isMultiObject ? fit.scale * 0.8 : fit.scale;
        setFittedScale(finalScale);
      } else {
        // If geometry is mounting on the initial frame, retry once on next animation frame
        rafId = requestAnimationFrame(() => {
          if (!containerRef.current) return;
          const retry = calculateAutoFitScale(
            containerRef.current,
            camera,
            targetViewportFraction,
            obj.defaultScale || 1.0
          );
          if (retry.isValid && retry.scale > 0) {
            const finalScale = isMultiObject ? retry.scale * 0.8 : retry.scale;
            setFittedScale(finalScale);
          }
        });
      }
    };

    measureAndFit();

    window.addEventListener('resize', measureAndFit);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureAndFit);
    };
  }, [obj.id, camera, isMultiObject, isGltf, isTharRoxx, isExplodedLayout, explodedFactor, isExploded]);

  return (
    <group position={[offsetX, 0, 0]}>
      <group ref={containerRef} scale={[fittedScale, fittedScale, fittedScale]}>
        {children}
      </group>
    </group>
  );
}

export type SpatialMode = 'INSPECTION' | 'SHOWCASE' | 'EXPLODED' | 'DEMO';

interface SpatialObjectEngineProps {
  currentSpatialObject: string | string[] | null;
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  isExploded: boolean;
  isPresentationMode: boolean;
  presentationStep: number;
  spatialMode?: SpatialMode;
  onInteractionStateChange?: (isInteracting: boolean) => void;
  setSelectedComponentId: (id: string | null) => void;
  setHoveredComponentId: (id: string | null) => void;
  handTracking: any;
  setPresentationStep: React.Dispatch<React.SetStateAction<number>>;
  setMessages: React.Dispatch<React.SetStateAction<any[]>>;
  soundEnabled?: boolean;
  isExiting?: boolean;
  showLabels?: boolean;
  componentTransforms?: Record<string, { position: [number, number, number], rotation: [number, number, number], scale: [number, number, number] }>;
  generatedEdits?: Record<string, ModelEditHistory>;
  explodedFactor?: number;
  xrayEnabled?: boolean;
  blueprintEnabled?: boolean;
  highlightedComponentId?: string | null;
  isolatedComponentId?: string | null;
  hiddenComponentIds?: string[];
  tracedFunctionKey?: string | null;
  isKinematicPlaying?: boolean;
  kinematicSpeed?: number;
  kinematicTimeOffset?: number;
  v12Rpm?: number;
  v12Direction?: number;
  v8Rpm?: number;
  isMagnifierFocused?: boolean;
  lodTier?: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  focusedCylinder?: number;
  chargeFlowEnabled?: boolean;
  vectorsEnabled?: boolean;
  isV8KinematicPlaying?: boolean;
  v8KinematicSpeed?: number;
  v8KinematicTimeOffset?: number;
}


// Procedural Renderers
function ElectronCloud() {
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 5000; i++) {
      // Gaussian distribution for probability cloud
      const u = 1 - Math.random(); // Converting [0,1) to (0,1]
      const v = Math.random();
      const radius = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v) * 0.8;
      
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      pts.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
    }
    return new Float32Array(pts);
  }, []);
  
  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.2;
      ref.current.rotation.z = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#06b6d4" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

function HydrogenAtom() {
  const group = useRef<THREE.Group>(null);

  const electronCloud = useMemo(() => {
    const points: number[] = [];
    for (let i = 0; i < 2600; i++) {
      const u = Math.max(1e-6, Math.random());
      const radius = Math.min(2.5, Math.sqrt(-2 * Math.log(u)) * 0.7);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      points.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
      );
    }
    return new Float32Array(points);
  }, []);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = clock.getElapsedTime() * 0.08;
      group.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.18) * 0.06;
    }
  });

  return (
    <group ref={group}>
      {/* Conceptual 1s probability-density volume: translucent shells + sampled density. */}
      <Sphere args={[1.75, 48, 48]}>
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.025} depthWrite={false} />
      </Sphere>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[electronCloud, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.026} color="#22d3ee" transparent opacity={0.32} depthWrite={false} />
      </points>

      {/* Proton is deliberately modeled as a structure, not an opaque red ball. */}
      <group>
        <Sphere args={[0.24, 32, 32]}>
          <meshStandardMaterial color="#b91c1c" metalness={0.1} roughness={0.5} />
        </Sphere>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <Sphere
              key={i}
              args={[0.075, 20, 20]}
              position={[Math.cos(a) * 0.12, Math.sin(a) * 0.12, (i - 1) * 0.035]}
            >
              <meshBasicMaterial color="#fca5a5" />
            </Sphere>
          );
        })}
        <Torus args={[0.31, 0.008, 12, 64]} rotation={[Math.PI / 2, 0.2, 0]}>
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} />
        </Torus>
        <Torus args={[0.34, 0.006, 12, 64]} rotation={[0.2, Math.PI / 2, 0]}>
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.35} />
        </Torus>
      </group>

      {/* Reference rings are visualization aids—not literal planetary electron orbits. */}
      <Torus args={[1.0, 0.007, 12, 96]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} />
      </Torus>
      <Torus args={[1.5, 0.006, 12, 96]} rotation={[0, Math.PI / 2, 0]}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.12} />
      </Torus>

      <Html distanceFactor={8} position={[1.6, 1.15, 0]} center zIndexRange={[60, 0]} style={LABEL_PASSTHROUGH}>
        <div className="px-2 py-1 rounded bg-slate-950/85 border border-cyan-400/40 text-cyan-200 text-[9px] font-mono pointer-events-none">
          1s probability density • conceptual scale
        </div>
      </Html>
    </group>
  );
}

function AtomicNucleus() {
  const nucleons = useMemo(() => {
    const points = [];
    for (let i = 0; i < 12; i++) {
      const isProton = i % 2 === 0;
      const radius = 0.52;
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - ((i + 0.5) / 12) * 2);
      const r = 0.15 + ((i * 0.071) % 0.7) * radius;
      points.push({
        isProton,
        position: [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
        ] as [number, number, number],
      });
    }
    return points;
  }, []);

  return (
    <group>
      {nucleons.map((nucleon, i) => (
        <group key={i} position={nucleon.position}>
          <Sphere args={[0.18, 24, 24]}>
            <meshStandardMaterial
              color={nucleon.isProton ? "#dc2626" : "#64748b"}
              roughness={0.55}
              metalness={0.08}
            />
          </Sphere>
          {/* Internal nucleon markers communicate substructure without implying literal scale. */}
          {[0, 1, 2].map((j) => {
            const a = (j / 3) * Math.PI * 2;
            return (
              <Sphere
                key={j}
                args={[0.04, 12, 12]}
                position={[Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.025 * (j - 1)]}
              >
                <meshBasicMaterial color={nucleon.isProton ? "#fecaca" : "#cbd5e1"} />
              </Sphere>
            );
          })}
        </group>
      ))}

      <Sphere args={[0.72, 32, 32]}>
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.035} depthWrite={false} />
      </Sphere>

      <Html distanceFactor={8} position={[1.0, 0.95, 0]} center zIndexRange={[60, 0]} style={LABEL_PASSTHROUGH}>
        <div className="px-2 py-1 rounded bg-slate-950/85 border border-amber-400/40 text-amber-200 text-[9px] font-mono pointer-events-none">
          Carbon-12 nucleons • conceptual scale
        </div>
      </Html>
    </group>
  );
}

function MagneticField() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.1;
  });
  return (
    <group ref={ref}>
      <Cylinder args={[0.3, 0.3, 2, 16]} rotation={[0, 0, Math.PI/2]}>
        <meshBasicMaterial color="#334155" />
      </Cylinder>
      {[...Array(20)].map((_, i) => (
        <Torus key={i} args={[1.5 + (i * 0.2), 0.01, 16, 64]} rotation={[Math.PI/2, Math.PI * (i/20), 0]}>
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.15} blending={THREE.AdditiveBlending} />
        </Torus>
      ))}
    </group>
  );
}

// --- HIGH FIDELITY PROCEDURAL MODELS ---

const HolographicMaterial = ({ 
  baseColor = '#06b6d4', 
  edgeColor = '#22d3ee',
  opacity = 0.8,
  wireframe = false,
  pulsate = false,
  isHovered = false,
  isSelected = false
}) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.time.value = state.clock.elapsedTime;
      shaderRef.current.uniforms.isHovered.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.isHovered.value,
        isHovered ? 1.0 : 0.0,
        0.1
      );
      shaderRef.current.uniforms.isSelected.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.isSelected.value,
        isSelected ? 1.0 : 0.0,
        0.1
      );
    }
  });

  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      baseColor: { value: new THREE.Color(baseColor) },
      edgeColor: { value: new THREE.Color(edgeColor) },
      globalOpacity: { value: opacity },
      isHovered: { value: isHovered ? 1.0 : 0.0 },
      isSelected: { value: isSelected ? 1.0 : 0.0 },
      pulsate: { value: pulsate ? 1.0 : 0.0 }
    }),
    [baseColor, edgeColor, opacity, pulsate]
  );

  return (
    <shaderMaterial
      ref={shaderRef}
      transparent
      depthWrite={!wireframe}
      wireframe={wireframe}
      blending={THREE.AdditiveBlending}
      side={THREE.DoubleSide}
      uniforms={uniforms}
      vertexShader={`
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          vUv = uv;
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `}
      fragmentShader={`
        uniform float time;
        uniform vec3 baseColor;
        uniform vec3 edgeColor;
        uniform float globalOpacity;
        uniform float isHovered;
        uniform float isSelected;
        uniform float pulsate;

        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        void main() {
          float buildY = (min(time, 3.0) * 2.0) - 3.0;
          if (time < 3.0 && vWorldPos.y > buildY) {
             discard;
          }

          vec3 viewDirection = normalize(-vPosition);
          float fresnelTerm = pow(1.0 - max(dot(vNormal, viewDirection), 0.0), 2.0);
          
          float scanline = sin(vPosition.y * 60.0 - time * 8.0) * 0.5 + 0.5;
          scanline = pow(scanline, 4.0) * 0.15;
          
          float pulse = 0.0;
          if (pulsate > 0.5) {
             pulse = sin(time * 3.0) * 0.5 + 0.5;
          }

          vec3 finalColor = baseColor;
          finalColor = mix(finalColor, edgeColor, fresnelTerm * 1.5);
          finalColor += edgeColor * scanline;
          
          // Selection and hover highlights
          finalColor += vec3(1.0, 1.0, 1.0) * isHovered * 0.3;
          finalColor += vec3(0.0, 1.0, 1.0) * isSelected * (0.5 + pulse * 0.3);

          float alpha = globalOpacity * (0.4 + fresnelTerm * 0.8 + scanline + isHovered * 0.4 + isSelected * 0.5);
          
          gl_FragColor = vec4(finalColor, min(alpha, 1.0));
        }
      `}
    />
  );
};




const QuantumCore = () => {
  const coreRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.scale.setScalar(1.0 + Math.sin(state.clock.elapsedTime * 15.0) * 0.2);
    }
  });
  return (
    <group ref={coreRef}>
      <Sphere args={[0.05, 32, 32]}>
        <HolographicMaterial baseColor="#ffffff" isHovered={false} isSelected={false} opacity={1.0} pulsate={true} />
      </Sphere>
      <pointLight color="#ffffff" intensity={3.0} distance={4.0} />
    </group>
  );
};

const QuantumCloudPoints = () => {
  const pointsRef = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      pointsRef.current.rotation.z = state.clock.elapsedTime * 0.05;
      
      const time = state.clock.elapsedTime;
      const positions = pointsRef.current.geometry.attributes.position.array;
      for(let i=0; i<positions.length; i+=3) {
        // organic fluctuation
        // positions[i] += Math.sin(time + positions[i]*10) * 0.001;
      }
    }
  });

  // Create probability distribution (denser in center)
  const particles = 5000;
  const positions = useMemo(() => {
    const pos = new Float32Array(particles * 3);
    for(let i = 0; i < particles; i++) {
      // Box-Muller transform for normal distribution
      const u = 1 - Math.random(); 
      const v = Math.random();
      const radius = Math.sqrt(-2.0 * Math.log(u)) * 0.25; 
      
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos((Math.random() * 2) - 1);
      
      pos[i*3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i*3+2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#d946ef" size={0.03} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
};


  const TechMaterial = ({ 
    color, 
    metalness = 0.6, 
    roughness = 0.35, 
    transparent = false, 
    opacity = 1.0, 
    isHovered = false, 
    isSelected = false,
    materialType
  }: any) => {
    let m = metalness;
    let r = roughness;
    let op = opacity;
    let trans = transparent;
    let cc = 0.0;
    let cr = 0.0;
    let transmission = 0.0;
    let thickness = 0.0;
    let ior = 1.45;
    let anisotropy = 0.0;
    let sheen = 0.0;

    const mType = (materialType || '').toUpperCase();
    if (mType.includes('METALLIC') || mType.includes('STEEL') || mType.includes('ALUMINUM')) {
      m = 0.86;
      r = 0.27;
      anisotropy = 0.18;
      cc = 0.12;
      cr = 0.14;
    } else if (mType.includes('CHROME')) {
      m = 0.98;
      r = 0.08;
      cc = 0.9;
    } else if (mType.includes('TITANIUM')) {
      m = 0.88;
      r = 0.30;
      anisotropy = 0.16;
    } else if (mType.includes('CARBON')) {
      m = 0.34;
      r = 0.34;
      cc = 0.82;
      cr = 0.10;
      anisotropy = 0.12;
    } else if (mType.includes('RUBBER')) {
      m = 0.02;
      r = 0.90;
      sheen = 0.20;
    } else if (mType.includes('LEATHER')) {
      m = 0.05;
      r = 0.58;
      sheen = 0.18;
    } else if (mType.includes('GLASS') || mType.includes('SAPPHIRE') || mType.includes('OPTICAL')) {
      m = 0.08;
      r = 0.045;
      trans = true;
      transmission = 0.88;
      thickness = 0.12;
      ior = 1.46;
      op = Math.min(op, 0.82);
    } else if (mType.includes('MATTE') || mType.includes('PLASTIC')) {
      m = 0.1;
      r = 0.56;
      sheen = 0.08;
    } else if (mType.includes('COPPER') || mType.includes('BRASS') || mType.includes('GOLD')) {
      m = 0.92;
      r = 0.25;
    }

    return (
      <meshPhysicalMaterial
        color={color || '#334155'}
        emissive={isSelected ? "#0284c7" : (isHovered ? "#06b6d4" : "#000000")}
        emissiveIntensity={isSelected ? 0.18 : (isHovered ? 0.07 : 0)}
        metalness={m}
        roughness={r}
        clearcoat={cc}
        clearcoatRoughness={cr}
        transparent={trans || op < 1.0}
        opacity={op}
        transmission={transmission}
        thickness={thickness}
        ior={ior}
        anisotropy={anisotropy}
        sheen={sheen}
        sheenRoughness={0.42}
        envMapIntensity={1.4}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    );
  };


function EngineeringComponentRenderer({
  comp,
  objectId,
  isHovered,
  isSelected,
  xrayEnabled,
  blueprintEnabled,
  isHighlighted,
  lodTier,
  isMagnifierFocused,
  v12Rpm,
  v12Direction,
  v8Rpm,
  sysTimeRef,
  focusedCylinder,
  crankAngleRef,
  isKinematicPlaying,
  kinematicSpeed,
  generatedGeometry,
  partEdit
}: {
  comp: ComponentMetadata;
  objectId: string;
  isHovered: boolean;
  isSelected: boolean;
  xrayEnabled?: boolean;
  blueprintEnabled?: boolean;
  isHighlighted?: boolean;
  lodTier?: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  isMagnifierFocused?: boolean;
  v12Rpm?: number;
  v12Direction?: number;
  v8Rpm?: number;
  sysTimeRef?: React.MutableRefObject<number> | null;
  focusedCylinder?: number;
  crankAngleRef?: React.MutableRefObject<number> | null;
  isKinematicPlaying?: boolean;
  kinematicSpeed?: number;
  generatedGeometry?: THREE.BufferGeometry;
  partEdit?: PartEdit;
}) {
  const { id, shape, size, color, assetPath, assetScale, cadAssetPath } = comp;

  // For a generated assembly the registered mesh is authoritative. Do not let
  // legacy name-based renderers replace its editable geometry.
  if (generatedGeometry) {
    const pbr = generatedGeometry.userData.pbr ?? {};
    const vertexColors = Boolean(generatedGeometry.attributes.color) && !partEdit?.color;
    return <group>
      <mesh geometry={generatedGeometry}>
        <meshPhysicalMaterial vertexColors={vertexColors} color={partEdit?.color ?? (vertexColors ? '#ffffff' : color || '#475569')}
          roughness={partEdit?.finish?.roughness ?? pbr.roughness ?? .42}
          metalness={partEdit?.finish?.metalness ?? pbr.metalness ?? .22}
          clearcoat={partEdit?.finish?.clearcoat ?? pbr.clearcoat ?? 0}
          clearcoatRoughness={pbr.clearcoatRoughness ?? .3} sheen={pbr.sheen ?? 0} sheenRoughness={.6}
          emissive={pbr.emissive ?? '#000000'} emissiveIntensity={pbr.emissiveIntensity ?? 0}
          envMapIntensity={1.2} wireframe={blueprintEnabled}
          side={generatedGeometry.userData.doubleSided ? THREE.DoubleSide : THREE.FrontSide}
          transparent={Boolean(xrayEnabled)} opacity={xrayEnabled ? .28 : 1} depthWrite={!xrayEnabled}/>
      </mesh>
      {(isHovered || isSelected) && <mesh geometry={generatedGeometry}><meshBasicMaterial color="#22d3ee" wireframe transparent opacity={.22}/></mesh>}
    </group>;
  }

  if (cadAssetPath) {
    return (
      <CadAssetRenderer
        url={cadAssetPath}
        scale={assetScale || 1}
        xrayEnabled={xrayEnabled}
        blueprintEnabled={blueprintEnabled}
        isHovered={isHovered}
        isSelected={isSelected}
        isHighlighted={isHighlighted}
        lodTier={lodTier || 'HIGH'}
        magnifier={Boolean(isMagnifierFocused)}
      />
    );
  }
  
  if (assetPath) {
    const isLargeModel = assetPath.includes('heliomotion');
    return (
      <GLTFErrorBoundary>
        <React.Suspense fallback={
          <group>
            <Box args={size}>
              <meshBasicMaterial color="#22d3ee" wireframe opacity={0.3} transparent />
            </Box>
            <Html center>
              <div className="bg-slate-900/95 text-cyan-300 text-xs px-3 py-1.5 rounded-lg font-mono border border-cyan-500/50 shadow-xl flex items-center gap-2 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
                {isLargeModel ? 'Loading HelioMotion 3D Assembly (94MB)...' : 'Loading 3D Asset...'}
              </div>
            </Html>
          </group>
        }>
          <RealisticGLTFModel 
            url={assetPath} 
            isHovered={isHovered} 
            isSelected={isSelected} 
            scale={assetScale || 1.0} 
            xrayEnabled={xrayEnabled}
            blueprintEnabled={blueprintEnabled}
            isHighlighted={isHighlighted}
          />
        </React.Suspense>
      </GLTFErrorBoundary>
    );
  }

  // Each V12 component now renders its own real geometry group. The outer
  // component ref remains the single authority for selection, hide/show,
  // isolation and exploded transforms.
  if (objectId === 'v12_engine') {
    return (
      <V12UltimateCutawayPart
        partId={id}
        isHovered={isHovered}
        isSelected={isSelected}
        xrayEnabled={xrayEnabled}
        blueprintEnabled={blueprintEnabled}
        v12Rpm={v12Rpm}
        v12Direction={v12Direction}
        focusedCylinder={focusedCylinder}
        crankAngleRef={crankAngleRef}
        sysTimeRef={sysTimeRef}
      />
    );
  }

  // Real multi-component V8 (15 genuine parts: block, crankshaft, per-bank pistons/heads/
  // valve covers, camshaft, intake, per-bank exhaust headers, timing cover, oil pan,
  // accessory drive). Checked BEFORE renderPremiumWholeModel below, which still has a
  // 'v8_engine'+'v8_block' case from the older single-collapsed-block pass -- this hook
  // must win that race or the old crude block silently shadows every one of these parts.
  const v8Precision = renderV8PrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled,
    crankAngleRef,
    isKinematicPlaying,
    kinematicSpeed,
    v8Rpm: v8Rpm ?? 600
  });
  if (v8Precision) return v8Precision;

  const i4Precision = renderI4PrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (i4Precision) return i4Precision;

  const turboPrecision = renderTurboPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (turboPrecision) return turboPrecision;

  const diffPrecision = renderDifferentialPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (diffPrecision) return diffPrecision;

  const gbPrecision = renderGearboxPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (gbPrecision) return gbPrecision;

  const suspPrecision = renderSuspensionPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (suspPrecision) return suspPrecision;

  const steerPrecision = renderSteeringPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (steerPrecision) return steerPrecision;

  const pmsmPrecision = renderPmsmPrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (pmsmPrecision) return pmsmPrecision;

  const jetPrecision = renderJetEnginePrecisionComponent(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (jetPrecision) return jetPrecision;

  // Premium non-V12 procedural presentation. The V12 route above is intentionally untouched.
  const premiumWhole = renderPremiumWholeModel(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (premiumWhole) return premiumWhole;

  // Premium electronics board parts (Arduino, etc.) — one real detail function per
  // individually-selectable/explodable component, not a single collapsed mega-block.
  const premiumElectronics = renderPremiumElectronicsWholeModel(objectId, id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (premiumElectronics) return premiumElectronics;

  // Higher-detail precision layer for the non-V12 hero mechanical assemblies.
  const premiumDetail = renderPremiumEngineeringDetail(id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (premiumDetail) {
    // Keep the existing detailed renderer and add the precision layer over it.
    // This intentionally does not run for v12_engine because that path returned above.
    // The base component renderer remains available for selection/interactions.
  }

  const baseColor = color || '#475569';
  const materialType = (comp as any).materialType || comp.specifications?.['Material'] || (comp as any).engineeringDetails?.material;
  const edgeRadius = Math.max(0.006, Math.min(size[0], size[1], size[2]) * 0.08);


  // 1. PCB and Microcontroller Board Base
  
  // --- ARDUINO UNO R3 ---
  
  // --- PV CELL CRYSTAL ---
  if (id === 'pv_cell_crystal') {
    return (
      <group>
        {/* Silicon Crystal Lattice Structure */}
        {Array.from({ length: 4 }).map((_, x) => (
          Array.from({ length: 3 }).map((_, y) => (
            Array.from({ length: 4 }).map((_, z) => (
              <group key={`atom-${x}-${y}-${z}`} position={[x * 0.2 - 0.3, y * 0.2 - 0.2, z * 0.2 - 0.3]}>
                <Sphere args={[0.04, 16, 16]}>
                  <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.8} />
                </Sphere>
                {/* Bonds */}
                {x < 3 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0.1, 0, 0]} rotation={[0, 0, Math.PI/2]}>
                    <meshStandardMaterial color="#94a3b8" roughness={0.4} />
                  </Cylinder>
                )}
                {y < 2 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0, 0.1, 0]}>
                    <meshStandardMaterial color="#94a3b8" roughness={0.4} />
                  </Cylinder>
                )}
                {z < 3 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0, 0, 0.1]} rotation={[Math.PI/2, 0, 0]}>
                    <meshStandardMaterial color="#94a3b8" roughness={0.4} />
                  </Cylinder>
                )}
              </group>
            ))
          ))
        ))}
      </group>
    );
  }

  // --- PN JUNCTION ---
  if (id === 'pn_junction') {
    return (
      <group>
        {/* N-Type Silicon (Top, thinner) */}
        <Box args={[size[0], size[1]*0.3, size[2]]} position={[0, size[1]*0.35, 0]}>
          <TechMaterial color="#38bdf8" roughness={0.2} metalness={0.5} />
        </Box>
        {/* Depletion Zone (Middle) */}
        <Box args={[size[0], size[1]*0.1, size[2]]} position={[0, size[1]*0.15, 0]}>
          <TechMaterial color="#fbbf24" roughness={0.4} />
        </Box>
        {/* P-Type Silicon (Bottom, thicker) */}
        <Box args={[size[0], size[1]*0.6, size[2]]} position={[0, -size[1]*0.2, 0]}>
          <TechMaterial color="#1d4ed8" roughness={0.3} metalness={0.5} />
        </Box>
        
        {/* Top Contact Fingers (Silver) */}
        {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => (
           <Box key={`finger-${i}`} args={[0.02, 0.01, size[2]]} position={[x, size[1]*0.5 + 0.005, 0]}>
             <TechMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
           </Box>
        ))}
        
        {/* Bottom Contact (Solid Aluminum) */}
        <Box args={[size[0], 0.02, size[2]]} position={[0, -size[1]*0.5 - 0.01, 0]}>
          <TechMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </Box>
      </group>
    );
  }
if (id === 'uno_pcb') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#044530" roughness={0.7} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        {/* Corner Mounting Holes with Copper/Gold Rim */}
        {[-size[0]/2 + 0.15, size[0]/2 - 0.15].map((x, xi) => 
          [-size[2]/2 + 0.15, size[2]/2 - 0.15].map((z, zi) => (
            <group key={`pad-${xi}-${zi}`} position={[x, size[1]/2 + 0.005, z]}>
              <Cylinder args={[0.08, 0.08, 0.01, 16]}>
                <TechMaterial color="#fbbf24" metalness={0.8} roughness={0.4} />
              </Cylinder>
              <Cylinder args={[0.04, 0.04, 0.02, 16]}>
                <meshBasicMaterial color="#000000" />
              </Cylinder>
            </group>
          ))
        )}
        <gridHelper args={[size[0], 20, "#0ea5e9", "#14b8a6"]} position={[0, size[1]/2 + 0.001, 0]} material-opacity={0.3} material-transparent={true} />
      </group>
    );
  }
  if (id === 'uno_atmega') {
    return (
      <group>
        <Box args={[size[0] * 1.05, 0.04, size[2] * 1.1]} position={[0, -0.04, 0]}>
          <TechMaterial color="#111111" roughness={0.8} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={size}>
          <TechMaterial color="#1e293b" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <mesh position={[-size[0]/2 + 0.1, size[1]/2 + 0.005, -size[2]/2 + 0.08]}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 12]} />
          <meshBasicMaterial color="#94a3b8" />
        </mesh>
        {[...Array(14)].map((_, i) => {
          const x = -size[0]/2 + 0.12 + i * ((size[0] - 0.24) / 13);
          return (
            <React.Fragment key={`pin-${i}`}>
              <mesh position={[x, -0.02, -size[2]/2 - 0.04]}>
                <boxGeometry args={[0.03, 0.12, 0.08]} />
                <TechMaterial color="#e2e8f0" metalness={0.9} roughness={0.3} />
              </mesh>
              <mesh position={[x, -0.02, size[2]/2 + 0.04]}>
                <boxGeometry args={[0.03, 0.12, 0.08]} />
                <TechMaterial color="#e2e8f0" metalness={0.9} roughness={0.3} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>
    );
  }
  if (id === 'uno_usb') {
    return (
      <group>
        <Box args={size}>
           <TechMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0]*0.8, size[1]*0.8, 0.05]} position={[0, 0, size[2]/2 + 0.01]}>
           <TechMaterial color="#000000" roughness={0.9} />
        </Box>
      </group>
    );
  }
  if (id === 'uno_dc') {
    return (
      <group>
        <Box args={size}>
           <TechMaterial color="#111111" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Cylinder args={[0.04, 0.04, 0.02, 16]} position={[0, 0, size[2]/2 + 0.01]} rotation={[Math.PI/2, 0, 0]}>
           <TechMaterial color="#cbd5e1" metalness={1} roughness={0.2} />
        </Cylinder>
        <Cylinder args={[0.015, 0.015, 0.03, 16]} position={[0, 0, size[2]/2 + 0.01]} rotation={[Math.PI/2, 0, 0]}>
           <meshBasicMaterial color="#000000" />
        </Cylinder>
      </group>
    );
  }
  if (id === 'uno_headers' || id === 'esp32_headers') {
    return (
      <group>
        <Box args={size}>
           <TechMaterial color="#1f2937" roughness={0.8} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        {Array.from({ length: 20 }).map((_, i) => (
           <Box key={`pin-${i}`} args={[0.02, 0.02, 0.02]} position={[0, size[1]/2 + 0.01, -size[2]/2 + 0.02 + (i * 0.04)]}>
              <TechMaterial color="#cbd5e1" metalness={0.8} roughness={0.4} />
           </Box>
        ))}
      </group>
    );
  }

  // --- ESP32 ---
  if (id === 'esp32_pcb') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#111111" roughness={0.8} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <gridHelper args={[size[0], 20, "#eab308", "#111111"]} position={[0, size[1]/2 + 0.001, 0]} material-opacity={0.15} material-transparent={true} />
      </group>
    );
  }
  if (id === 'esp32_module') {
    return (
      <group>
        <Box args={size}>
           <TechMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0], size[1]*0.5, size[2]*0.3]} position={[0, 0, size[2]/2 - 0.05]}>
           <TechMaterial color="#111111" roughness={0.9} />
        </Box>
        <gridHelper args={[size[0]*0.8, 5, "#eab308", "#eab308"]} position={[0, size[1]/2 + 0.005, size[2]/2 - 0.05]} />
      </group>
    );
  }
  if (id === 'esp32_usb') {
    return (
      <group>
        <Box args={size}>
           <TechMaterial color="#94a3b8" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0]*0.8, size[1]*0.6, 0.05]} position={[0, 0, -size[2]/2 - 0.01]}>
           <TechMaterial color="#000000" roughness={0.9} />
        </Box>
      </group>
    );
  }

  // --- SG90 SERVO ---
  if (id === 'sg90_lower_casing' || id === 'sg90_upper_casing') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#2563eb" roughness={0.5} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        {id === 'sg90_upper_casing' && (
          <group>
            {/* Mounting Ears */}
            <Box args={[size[0] + 0.3, 0.05, size[2]]} position={[0, -size[1]/2 + 0.025, 0]}>
              <TechMaterial color="#2563eb" roughness={0.5} />
            </Box>
            {[-size[0]/2 - 0.08, size[0]/2 + 0.08].map((x, i) => (
               <Cylinder key={`mount-${i}`} args={[0.02, 0.02, 0.06, 16]} position={[x, -size[1]/2 + 0.025, 0]}>
                 <meshBasicMaterial color="#0f172a" />
               </Cylinder>
            ))}
          </group>
        )}
      </group>
    );
  }
  if (id === 'sg90_dc_motor') {
    return (
      <Cylinder args={[size[0]/2, size[0]/2, size[1], 24]} rotation={[0, 0, Math.PI/2]}>
        <TechMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
      </Cylinder>
    );
  }
  if (id === 'sg90_gear_train') {
    return (
      <group>
        {/* Splined Output Shaft */}
        <Cylinder args={[0.04, 0.04, 0.12, 24]} position={[0, 0.06, 0]}>
          <TechMaterial color="#f8fafc" roughness={0.4} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
        <Cylinder args={[0.12, 0.12, 0.08, 24]}>
          <TechMaterial color="#f8fafc" roughness={0.4} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
      </group>
    );
  }
  if (id === 'sg90_pcb') {
    return (
      <Box args={size}>
        <TechMaterial color="#047857" roughness={0.7} isHovered={isHovered} isSelected={isSelected} />
      </Box>
    );
  }

  // --- SOLAR PANEL ---
  if (id === 'sp_glass') {
    return (
      <Box args={size}>
        <meshPhysicalMaterial color="#38bdf8" transmission={0.9} opacity={1} transparent roughness={0} ior={1.5} thickness={0.02} />
      </Box>
    );
  }
  if (id === 'sp_cells') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#020617" metalness={0.7} roughness={0.15} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <gridHelper args={[size[0], 12, "#cbd5e1", "#94a3b8"]} position={[0, size[1]/2 + 0.006, 0]} material-opacity={0.4} material-transparent={true} />
        <gridHelper args={[size[2], 24, "#cbd5e1", "#94a3b8"]} position={[0, size[1]/2 + 0.007, 0]} rotation={[0, Math.PI/2, 0]} material-opacity={0.4} material-transparent={true} />
      </group>
    );
  }
  if (id === 'sp_frame') {
    return (
      <group>
        <Box args={[size[0], size[1], size[2]]}>
          <TechMaterial color="#e2e8f0" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0] - 0.05, size[1] + 0.01, size[2] - 0.05]}>
          <meshBasicMaterial color="#000000" />
        </Box>
      </group>
    );
  }
  if (id === 'sp_backsheet') {
    return (
      <Box args={size}>
        <TechMaterial color="#f8fafc" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
      </Box>
    );
  }
  if (id === 'sp_jbox') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#0f172a" roughness={0.8} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Cylinder args={[0.02, 0.02, 0.05, 16]} position={[-0.05, 0, size[2]/2 + 0.025]} rotation={[Math.PI/2, 0, 0]}>
          <TechMaterial color="#ef4444" roughness={0.6} />
        </Cylinder>
        <Cylinder args={[0.02, 0.02, 0.05, 16]} position={[0.05, 0, size[2]/2 + 0.025]} rotation={[Math.PI/2, 0, 0]}>
          <TechMaterial color="#3b82f6" roughness={0.6} />
        </Cylinder>
      </group>
    );
  }

  // --- LDR SENSOR ---
  if (id === 'ldr_epoxy') {
    return (
      <Sphere args={[size[0]/2, 16, 16]}>
        <meshPhysicalMaterial color="#ffffff" transmission={0.9} opacity={1} transparent roughness={0} ior={1.5} thickness={0.02} />
      </Sphere>
    );
  }
  if (id === 'ldr_track') {
    return (
      <group>
        <Cylinder args={[size[0]/2, size[0]/2, size[1], 24]}>
          <TechMaterial color="#d97706" roughness={0.4} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
        <Box args={[0.02, size[1] + 0.005, size[0]*0.8]} position={[0, 0, 0]}>
          <TechMaterial color="#b45309" roughness={0.5} />
        </Box>
        <Box args={[size[0]*0.6, size[1] + 0.005, 0.02]} position={[0, 0, 0.04]}>
          <TechMaterial color="#b45309" roughness={0.5} />
        </Box>
        <Box args={[size[0]*0.6, size[1] + 0.005, 0.02]} position={[0, 0, -0.04]}>
          <TechMaterial color="#b45309" roughness={0.5} />
        </Box>
      </group>
    );
  }
  if (id === 'ldr_base') {
    return (
      <Cylinder args={[size[0]/2, size[0]/2, size[1], 24]}>
        <TechMaterial color="#e2e8f0" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
      </Cylinder>
    );
  }
  if (id === 'ldr_legs' || id === 'res_leads') {
    return (
      <group>
        <Cylinder args={[0.01, 0.01, size[1], 8]} position={[-size[0]/2 + 0.02, 0, 0]}>
           <TechMaterial color="#94a3b8" metalness={1} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
        <Cylinder args={[0.01, 0.01, size[1], 8]} position={[size[0]/2 - 0.02, 0, 0]}>
           <TechMaterial color="#94a3b8" metalness={1} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
      </group>
    );
  }

  // --- 10K RESISTOR ---
  if (id === 'res_body') {
    return (
      <group>
        <Cylinder args={[size[1]/2, size[1]/2, size[0], 16]} rotation={[0, 0, Math.PI/2]}>
           <TechMaterial color="#e5e5e5" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
        <Sphere args={[size[1]/2, 16, 16]} position={[-size[0]/2, 0, 0]}>
           <TechMaterial color="#e5e5e5" roughness={0.9} />
        </Sphere>
        <Sphere args={[size[1]/2, 16, 16]} position={[size[0]/2, 0, 0]}>
           <TechMaterial color="#e5e5e5" roughness={0.9} />
        </Sphere>
        {/* Color Bands: Brown, Black, Orange, Gold */}
        <Cylinder args={[size[1]/2 + 0.002, size[1]/2 + 0.002, 0.02, 16]} position={[-size[0]/2 + 0.03, 0, 0]} rotation={[0, 0, Math.PI/2]}>
           <TechMaterial color="#78350f" roughness={0.8} />
        </Cylinder>
        <Cylinder args={[size[1]/2 + 0.002, size[1]/2 + 0.002, 0.02, 16]} position={[-size[0]/2 + 0.08, 0, 0]} rotation={[0, 0, Math.PI/2]}>
           <TechMaterial color="#111111" roughness={0.8} />
        </Cylinder>
        <Cylinder args={[size[1]/2 + 0.002, size[1]/2 + 0.002, 0.02, 16]} position={[-size[0]/2 + 0.13, 0, 0]} rotation={[0, 0, Math.PI/2]}>
           <TechMaterial color="#f97316" roughness={0.8} />
        </Cylinder>
        <Cylinder args={[size[1]/2 + 0.002, size[1]/2 + 0.002, 0.02, 16]} position={[size[0]/2 - 0.03, 0, 0]} rotation={[0, 0, Math.PI/2]}>
           <TechMaterial color="#eab308" metalness={0.5} roughness={0.5} />
        </Cylinder>
      </group>
    );
  }
  if (id === 'res_element') {
    return (
      <Box args={size}>
        <TechMaterial color="#475569" roughness={0.8} isHovered={isHovered} isSelected={isSelected} />
      </Box>
    );
  }
if (id === 'pcb' || id === 'esp32_pcb' || id === 'rpi_pcb' || id === 'bb_housing' || id === 'relay_module') {
    return (
      <group>
        <Box args={size}>
          <HolographicMaterial baseColor={baseColor} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        {/* Corner Mounting Holes with Copper/Gold Rim */}
        {[-size[0]/2 + 0.15, size[0]/2 - 0.15].map((x, xi) => 
          [-size[2]/2 + 0.15, size[2]/2 - 0.15].map((z, zi) => (
            <group key={`pad-${xi}-${zi}`} position={[x, size[1]/2 + 0.005, z]}>
              <Cylinder args={[0.08, 0.08, 0.01, 16]}>
                <HolographicMaterial baseColor="#fbbf24" isHovered={isHovered} isSelected={isSelected} />
              </Cylinder>
              <Cylinder args={[0.04, 0.04, 0.02, 16]}>
                <meshBasicMaterial color="#000000" />
              </Cylinder>
            </group>
          ))
        )}
        {/* Copper Trace Silk Overlay */}
        <mesh position={[0, size[1]/2 + 0.002, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[size[0] * 0.9, size[2] * 0.9]} />
          <HolographicMaterial baseColor={baseColor} isHovered={isHovered} isSelected={isSelected} />
        </mesh>
      </group>
    );
  }

  // 2. ATmega328P DIP-28 Microcontroller IC
  if (id === 'atmega328p') {
    return (
      <group>
        <Box args={[size[0] * 1.05, 0.04, size[2] * 1.1]} position={[0, -0.04, 0]}>
          <HolographicMaterial baseColor="#111111" isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={size}>
          <HolographicMaterial baseColor="#1e293b" isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <mesh position={[-size[0]/2 + 0.1, size[1]/2 + 0.005, -size[2]/2 + 0.08]}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 12]} />
          <meshBasicMaterial color="#94a3b8" />
        </mesh>
        {[...Array(14)].map((_, i) => {
          const x = -size[0]/2 + 0.12 + i * ((size[0] - 0.24) / 13);
          return (
            <React.Fragment key={`pin-${i}`}>
              <mesh position={[x, -0.02, -size[2]/2 - 0.04]}>
                <boxGeometry args={[0.03, 0.12, 0.08]} />
                <HolographicMaterial baseColor="#e2e8f0" isHovered={isHovered} isSelected={isSelected} />
              </mesh>
              <mesh position={[x, -0.02, size[2]/2 + 0.04]}>
                <boxGeometry args={[0.03, 0.12, 0.08]} />
                <HolographicMaterial baseColor="#e2e8f0" isHovered={isHovered} isSelected={isSelected} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>
    );
  }

  // 3. ESP32 Metal Shield Module
  if (id === 'esp32_chip') {
    return (
      <group>
        <Box args={size}>
          <HolographicMaterial baseColor="#cbd5e1" isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <mesh position={[0, size[1]/2 + 0.002, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[size[0]*0.8, size[2]*0.8]} />
          <HolographicMaterial baseColor="#475569" isHovered={isHovered} isSelected={isSelected} />
        </mesh>
      </group>
    );
  }

  // 4. USB Ports
  if (id === 'usb_port' || id === 'esp32_usb' || id === 'rpi_usb3') {
    return (
      <group>
        <Box args={size}>
          <HolographicMaterial baseColor="#94a3b8" isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <mesh position={[size[0]/2 - 0.01, 0, 0]}>
          <boxGeometry args={[0.02, size[1]*0.7, size[2]*0.7]} />
          <HolographicMaterial baseColor="#1e293b" isHovered={isHovered} isSelected={isSelected} />
        </mesh>
      </group>
    );
  }


  const advancedModel = renderAdvancedEngineeringModel(id, {
    isHovered,
    isSelected,
    xrayEnabled,
    blueprintEnabled
  });
  if (advancedModel) {
    return (
      <>
        {advancedModel}
        {premiumDetail}
      </>
    );
  }

  const generatorProps = {
    isHovered,
    isSelected,
    xrayEnabled: xrayEnabled || false,
    blueprintEnabled: blueprintEnabled || false,
    sysTimeRef: sysTimeRef || null,
    v12Rpm: typeof v12Rpm === 'number' ? v12Rpm : 600,
    v12Direction: typeof v12Direction === 'number' ? v12Direction : 1,
    focusedCylinder: typeof focusedCylinder === 'number' ? focusedCylinder : 1,
    crankAngleRef: crankAngleRef || null
  };

  if (id === 'v12.engine_block') return <EngineBlockAssembly {...generatorProps} />;
  if (id === 'v12.piston_left_bank') return <PistonAssemblyBank bank="left" {...generatorProps} />;
  if (id === 'v12.piston_right_bank') return <PistonAssemblyBank bank="right" {...generatorProps} />;
  if (id === 'v12.connecting_rods') return <ConnectingRodsAssembly {...generatorProps} />;
  if (id === 'v12.crankshaft') return <CrankshaftAssembly {...generatorProps} />;
  if (id === 'v12.valvetrain') return <ValvetrainAssembly {...generatorProps} />;
  if (id === 'v12.intake_plenum') return <IntakePlenum {...generatorProps} />;
  if (id === 'v12.exhaust_manifold') return <ExhaustManifold {...generatorProps} />;
  if (id === 'v12.cooling_system') return <CoolingSystem {...generatorProps} />;
  if (id === 'v12.lubrication_system') return <LubricationSystem {...generatorProps} />;
  if (id === 'v12.electronics_sensors') return <ElectronicsSensors {...generatorProps} />;

  // 9. Brake Disc & Caliper
  if (id === 'brake_rotor') {
    return (
      <group>
        <Torus args={[size[0]/2, size[2]/2, 16, 48]}>
          <HolographicMaterial baseColor="#334155" isHovered={isHovered} isSelected={isSelected} />
        </Torus>
        <mesh rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[size[0]*0.25, size[0]*0.25, size[2]*1.2, 24]} />
          <HolographicMaterial baseColor="#0f172a" isHovered={isHovered} isSelected={isSelected} />
        </mesh>
        {[...Array(12)].map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r = size[0] * 0.38;
          return (
            <mesh key={`hole-${i}`} position={[Math.cos(angle)*r, Math.sin(angle)*r, 0]}>
              <cylinderGeometry args={[0.02, 0.02, size[2]*1.1, 12]} />
              <meshBasicMaterial color="#000000" />
            </mesh>
          );
        })}
      </group>
    );
  }

  
  // 9.5 Custom Iron Man Parts
  if (id === 'im_helmet') {
    return (
      <group>
        <Sphere args={[size[0]/2, 32, 32]}>
          <HolographicMaterial baseColor="#dc2626" isHovered={isHovered} isSelected={isSelected} />
        </Sphere>
        <mesh position={[0, 0, size[2]/2 + 0.01]}>
          <boxGeometry args={[0.2, 0.1, 0.1]} />
          <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} pulsate={true} />
        </mesh>
      </group>
    );
  }
  if (id === 'im_reactor') {
    return (
      <group>
        <Cylinder args={[size[0]/2, size[0]/2, size[1], 32]} rotation={[Math.PI/2, 0, 0]}>
          <HolographicMaterial baseColor="#ffffff" edgeColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} pulsate={true} opacity={1.0} />
        </Cylinder>
        <Torus args={[size[0]/2 + 0.05, 0.02, 16, 32]} rotation={[Math.PI/2, 0, 0]}>
          <HolographicMaterial baseColor="#94a3b8" isHovered={isHovered} isSelected={isSelected} />
        </Torus>
      </group>
    );
  }
  if (id === 'dna_bases') {
    return (
      <group>
        {[...Array(10)].map((_, i) => {
          const y = -size[1]/2 + i * (size[1]/10);
          const rot = i * 0.5;
          return (
             <mesh key={'base-'+i} position={[0, y, 0]} rotation={[0, rot, 0]}>
               <boxGeometry args={[size[0], 0.05, 0.05]} />
               <HolographicMaterial baseColor={i%2===0 ? "#f43f5e" : "#22d3ee"} isHovered={isHovered} isSelected={isSelected} pulsate={true} />
             </mesh>
          )
        })}
      </group>
    );
  }

  
  // 9.6 Custom Quantum Electron Parts
  if (id === 'q_cloud') {
    return (
      <group>
        <Sphere args={[size[0]/2, 64, 64]}>
          <HolographicMaterial baseColor="#a855f7" isHovered={isHovered} isSelected={isSelected} opacity={0.1} pulsate={true} />
        </Sphere>
        <QuantumCloudPoints />
      </group>
    );
  }
  if (id === 'q_field') {
    return (
      <group>
        <Sphere args={[size[0]/2, 32, 32]}>
          <HolographicMaterial baseColor="#d946ef" isHovered={isHovered} isSelected={isSelected} opacity={0.3} wireframe={true} pulsate={true} />
        </Sphere>
        <Torus args={[size[0]/2 * 0.8, 0.05, 16, 64]} rotation={[Math.PI/4, Math.PI/4, 0]}>
           <HolographicMaterial baseColor="#c026d3" isHovered={isHovered} isSelected={isSelected} opacity={0.6} pulsate={true} />
        </Torus>
        <Torus args={[size[0]/2 * 0.8, 0.05, 16, 64]} rotation={[-Math.PI/4, -Math.PI/4, 0]}>
           <HolographicMaterial baseColor="#c026d3" isHovered={isHovered} isSelected={isSelected} opacity={0.6} pulsate={true} />
        </Torus>
      </group>
    );
  }
  if (id === 'q_core') {
    return <QuantumCore />;
  }
  if (id === 'q_lines') {
    return (
      <group>
        <Sphere args={[size[0]/2, 16, 16]}>
          <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} opacity={0.15} wireframe={true} />
        </Sphere>
        <points>
          <sphereGeometry args={[size[0]/2, 16, 16]} />
          <pointsMaterial color="#22d3ee" size={0.03} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
        </points>
      </group>
    );
  }
  if (id === 'q_grid') {
    return (
      <group>
        <Box args={size}>
          <HolographicMaterial baseColor="#0ea5e9" isHovered={isHovered} isSelected={isSelected} opacity={0.3} wireframe={true} />
        </Box>
        <gridHelper args={[size[0], 20, "#38bdf8", "#0ea5e9"]} />
      </group>
    );
  }

  
  if (id === 'heliomotion.frame') {
    return (
      <group>
        {/* Base Plate Mount */}
        <Box args={[0.8, 0.04, 0.8]} position={[0, -size[1]/2, 0]}>
           <TechMaterial color="#334155" roughness={0.6} />
        </Box>
        {/* Main Pillar Structure */}
        <Cylinder args={[0.15, 0.2, size[1], 32]} position={[0, 0, 0]}>
           <TechMaterial color="#475569" metalness={0.7} roughness={0.4} isHovered={isHovered} isSelected={isSelected} />
        </Cylinder>
        {/* Pan Bearing Ring */}
        <Torus args={[0.18, 0.04, 16, 32]} position={[0, size[1]/2 - 0.1, 0]} rotation={[Math.PI/2, 0, 0]}>
           <TechMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </Torus>
        
        {/* U-Bracket for Tilt */}
        <group position={[0, size[1]/2 + 0.15, 0]}>
          <Box args={[0.4, 0.05, 0.2]}>
             <TechMaterial color="#334155" roughness={0.7} />
          </Box>
          {/* Side arms */}
          <Box args={[0.05, 0.3, 0.2]} position={[-0.175, 0.15, 0]}>
             <TechMaterial color="#334155" roughness={0.7} />
          </Box>
          <Box args={[0.05, 0.3, 0.2]} position={[0.175, 0.15, 0]}>
             <TechMaterial color="#334155" roughness={0.7} />
          </Box>
          {/* Tilt pivot pins */}
          <Cylinder args={[0.03, 0.03, 0.1, 16]} position={[-0.2, 0.25, 0]} rotation={[0, 0, Math.PI/2]}>
             <TechMaterial color="#cbd5e1" metalness={0.8} roughness={0.3} />
          </Cylinder>
          <Cylinder args={[0.03, 0.03, 0.1, 16]} position={[0.2, 0.25, 0]} rotation={[0, 0, Math.PI/2]}>
             <TechMaterial color="#cbd5e1" metalness={0.8} roughness={0.3} />
          </Cylinder>
        </group>
      </group>
    );
  }
  
  // --- RESTORED HELIOMOTION PARTS ---
  if (id === 'heliomotion.arduino') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#044530" roughness={0.7} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <gridHelper args={[size[0], 20, "#0ea5e9", "#14b8a6"]} position={[0, size[1]/2 + 0.001, 0]} material-opacity={0.1} material-transparent={true} />
        <group position={[0.1, size[1]/2 + 0.02, -0.1]}>
          <Box args={[0.35, 0.04, 0.12]}>
             <TechMaterial color="#111111" roughness={0.8} />
          </Box>
        </group>
        <group position={[-0.25, size[1]/2 + 0.1, 0.35]}>
          <Box args={[0.15, 0.12, 0.16]}>
             <TechMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} />
          </Box>
        </group>
        <group position={[-0.25, size[1]/2 + 0.08, -0.35]}>
          <Box args={[0.12, 0.14, 0.18]}>
             <TechMaterial color="#111111" roughness={0.9} />
          </Box>
        </group>
      </group>
    );
  }
  
  if (id === 'heliomotion.panel') {
    return (
      <group>
        <Box args={[size[0] + 0.04, size[1], size[2] + 0.04]}>
          <TechMaterial color="#e2e8f0" metalness={0.9} roughness={0.3} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0] + 0.02, size[1] + 0.02, size[2] + 0.02]}>
          <TechMaterial color="#cbd5e1" metalness={0.8} roughness={0.4} />
        </Box>
        <Box args={[size[0], size[1]*0.8, size[2]]} position={[0, -0.01, 0]}>
          <TechMaterial color="#1e293b" roughness={0.9} />
        </Box>
        <Box args={[size[0] - 0.02, size[1]*1.1, size[2] - 0.02]}>
          <TechMaterial color="#020617" metalness={0.7} roughness={0.15} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <gridHelper args={[size[0] - 0.02, 12, "#cbd5e1", "#94a3b8"]} position={[0, size[1]/2 + 0.006, 0]} material-opacity={0.4} material-transparent={true} />
        <gridHelper args={[size[2] - 0.02, 24, "#cbd5e1", "#94a3b8"]} position={[0, size[1]/2 + 0.007, 0]} rotation={[0, Math.PI/2, 0]} material-opacity={0.4} material-transparent={true} />
      </group>
    );
  }

  if (id === 'heliomotion.servo_pan' || id === 'heliomotion.servo_tilt') {
    return (
      <group>
        <Box args={[size[0], size[1], size[2]]}>
          <TechMaterial color="#2563eb" roughness={0.5} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        <Box args={[size[0], size[1]*0.3, size[2]]} position={[0, -size[1]*0.35, 0]}>
          <TechMaterial color="#1d4ed8" roughness={0.6} />
        </Box>
        <Box args={[size[0] + 0.01, 0.01, size[2] + 0.01]} position={[0, size[1]*0.15, 0]}>
          <TechMaterial color="#0f172a" roughness={0.8} />
        </Box>
        <Cylinder args={[0.04, 0.04, 0.12, 24]} position={[0.15, size[1]/2 + 0.06, 0]}>
          <TechMaterial color="#f8fafc" roughness={0.4} />
        </Cylinder>
      </group>
    );
  }

  if (id === 'heliomotion.ldr_array') {
    return (
      <group>
        <Box args={size}>
          <TechMaterial color="#e2e8f0" roughness={0.9} isHovered={isHovered} isSelected={isSelected} />
        </Box>
        {[-0.05, 0.05].map((x, i) => (
          [-0.05, 0.05].map((z, j) => (
            <group key={`ldr-${i}-${j}`} position={[x, size[1]/2 + 0.02, z]}>
              <Cylinder args={[0.02, 0.02, 0.04, 16]}>
                <TechMaterial color="#d97706" roughness={0.4} />
              </Cylinder>
              <Sphere args={[0.02, 16, 16]} position={[0, 0.02, 0]}>
                 <meshPhysicalMaterial color="#ffffff" transmission={0.9} opacity={1} transparent roughness={0} />
              </Sphere>
            </group>
          ))
        ))}
      </group>
    );
  }

  if (id === 'heliomotion.wiring') {
    return (
      <group>
        {[
          { x: -0.1, rot: 0.2, color: "#ef4444" },
          { x: -0.05, rot: -0.1, color: "#3b82f6" },
          { x: 0, rot: 0.15, color: "#22c55e" },
          { x: 0.05, rot: -0.2, color: "#eab308" },
          { x: 0.1, rot: 0.05, color: "#111111" }
        ].map((wire, i) => (
          <group key={`wire-${i}`} position={[wire.x, 0, 0]}>
             <Cylinder args={[0.012, 0.012, size[0], 16]} rotation={[0, 0, Math.PI/2 + wire.rot]}>
                <TechMaterial color={wire.color} roughness={0.6} isHovered={isHovered} isSelected={isSelected} />
             </Cylinder>
          </group>
        ))}
      </group>
    );
  }
  // 10. Check if there is an autonomous procedural geometry cached in ModelRegistry
  const cachedGeom = ModelRegistry.getGeometry(objectId, id);
  if (cachedGeom) {
    const hasVertexColors = Boolean(cachedGeom.attributes.color);
    const matType = (comp as any).materialType || comp.specifications?.['Material'] || (comp as any).engineeringDetails?.material;
    // Precision-authored components (ProceduralToolkit.merge) stash their intended PBR response
    // (tissue sheen, vessel gloss, glowing conduction fibers…) on geometry.userData.pbr so one
    // generic "metallic engineering part" material doesn't get slapped on an organic model.
    const pbr = (cachedGeom.userData as any)?.pbr as
      | { roughness: number; metalness: number; clearcoat?: number; clearcoatRoughness?: number; sheen?: number; emissive?: string; emissiveIntensity?: number }
      | undefined;
    const pbrSide = (cachedGeom.userData as any)?.doubleSided ? THREE.DoubleSide : THREE.FrontSide;
    return (
      <group>
        <mesh geometry={cachedGeom}>
          {hasVertexColors ? (
            pbr ? (
              <meshPhysicalMaterial
                vertexColors
                roughness={pbr.roughness}
                metalness={pbr.metalness}
                clearcoat={pbr.clearcoat ?? 0}
                clearcoatRoughness={pbr.clearcoatRoughness ?? 0.3}
                sheen={pbr.sheen ?? 0}
                sheenRoughness={0.6}
                emissive={pbr.emissive ?? '#000000'}
                emissiveIntensity={pbr.emissiveIntensity ?? 0}
                envMapIntensity={1.2}
                wireframe={blueprintEnabled}
                side={pbrSide}
              />
            ) : (
              <meshPhysicalMaterial vertexColors roughness={0.28} metalness={0.25} clearcoat={0.18} clearcoatRoughness={0.16} envMapIntensity={1.35} wireframe={blueprintEnabled} />
            )
          ) : (
            <TechMaterial color={baseColor} roughness={0.4} metalness={0.7} isHovered={isHovered} isSelected={isSelected} materialType={matType} />
          )}
        </mesh>
        {(isHovered || isSelected || blueprintEnabled) && (
          <mesh geometry={cachedGeom}>
            <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.35} />
          </mesh>
        )}
      </group>
    );
  }

  // 11. Default / Standard Parametric Component with Bevels and Metallic Finishes
  return (
    <group>
      {shape === 'box' && (
        <group>
          <RoundedBox args={size} radius={edgeRadius} smoothness={6}>
            <TechMaterial color={baseColor} isHovered={isHovered} isSelected={isSelected} materialType={materialType} />
          </RoundedBox>
          <Box args={[size[0]*1.02, size[1]*1.02, size[2]*1.02]}>
            <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} wireframe={true} opacity={0.15} pulsate={true} />
          </Box>
        </group>
      )}
      {shape === 'sphere' && (
        <group>
          <Sphere args={[size[0] / 2, 48, 32]}>
            <TechMaterial color={baseColor} isHovered={isHovered} isSelected={isSelected} materialType={materialType} />
          </Sphere>
          <Sphere args={[(size[0] / 2) * 1.02, 24, 16]}>
            <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} wireframe={true} opacity={0.15} pulsate={true} />
          </Sphere>
        </group>
      )}
      {shape === 'cylinder' && (
        <group>
          <Cylinder args={[size[0] / 2, size[1] / 2, size[2], 48]}>
            <TechMaterial color={baseColor} isHovered={isHovered} isSelected={isSelected} materialType={materialType} />
          </Cylinder>
          <Cylinder args={[(size[0] / 2) * 1.02, (size[1] / 2) * 1.02, size[2] * 1.02, 24]}>
            <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} wireframe={true} opacity={0.15} pulsate={true} />
          </Cylinder>
        </group>
      )}
      {shape === 'torus' && (
        <group>
          <Torus args={[size[0] / 2, size[1] / 6, 24, 72]}>
            <TechMaterial color={baseColor} isHovered={isHovered} isSelected={isSelected} materialType={materialType} />
          </Torus>
          <Torus args={[(size[0] / 2) * 1.02, (size[1] / 6) * 1.02, 8, 24]}>
            <HolographicMaterial baseColor="#22d3ee" isHovered={isHovered} isSelected={isSelected} wireframe={true} opacity={0.15} pulsate={true} />
          </Torus>
        </group>
      )}
    </group>
  );
}



function TargetingBeam({ 
  hoveredComponentId, 
  hoverHitPointRef, 
  pointerRayPosRef 
}: { 
  hoveredComponentId: string | null; 
  hoverHitPointRef: React.RefObject<THREE.Vector3 | null>; 
  pointerRayPosRef: React.RefObject<THREE.Vector3 | null>; 
}) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const reticleGroupRef = useRef<THREE.Group>(null);
  const containerGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const hasTarget = Boolean(hoveredComponentId && hoverHitPointRef.current && pointerRayPosRef.current);
    if (containerGroupRef.current) {
      containerGroupRef.current.visible = hasTarget;
      if (hasTarget && hoverHitPointRef.current && pointerRayPosRef.current) {
        if (reticleGroupRef.current) {
          reticleGroupRef.current.position.copy(hoverHitPointRef.current);
        }
        if (geometryRef.current) {
          const posAttr = geometryRef.current.attributes.position;
          if (posAttr) {
            posAttr.setXYZ(0, pointerRayPosRef.current.x, pointerRayPosRef.current.y, pointerRayPosRef.current.z);
            posAttr.setXYZ(1, hoverHitPointRef.current.x, hoverHitPointRef.current.y, hoverHitPointRef.current.z);
            posAttr.needsUpdate = true;
          }
        }
      }
    }
  });

  return (
    <group ref={containerGroupRef} visible={false}>
      <line>
        <bufferGeometry ref={geometryRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.7} linewidth={1.5} />
      </line>
      <group ref={reticleGroupRef}>
        <mesh>
          <ringGeometry args={[0.08, 0.12, 16]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.04, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    </group>
  );
}

export function SpatialObjectEngine({
  currentSpatialObject,
  selectedComponentId,
  hoveredComponentId,
  isExploded,
  isPresentationMode,
  presentationStep,
  spatialMode,
  onInteractionStateChange,
  setSelectedComponentId,
  setHoveredComponentId,
  handTracking,
  setPresentationStep,
  setMessages,
  soundEnabled = true,
  isExiting = false,
  showLabels = false,
  componentTransforms,
  generatedEdits,
  explodedFactor = 0,
  xrayEnabled = false,
  blueprintEnabled = false,
  highlightedComponentId = null,
  isolatedComponentId = null,
  hiddenComponentIds = [],
  tracedFunctionKey = null,
  isKinematicPlaying = true,
  kinematicSpeed = 1.0,
  kinematicTimeOffset = 0,
  v12Rpm = 600,
  v12Direction = 1,
  v8Rpm = 600,
  isV8KinematicPlaying = true,
  v8KinematicSpeed = 1.0,
  v8KinematicTimeOffset = 0,
  isMagnifierFocused = false,
  lodTier = 'HIGH',
  focusedCylinder = 1,
  chargeFlowEnabled = true,
  vectorsEnabled = false
}: SpatialObjectEngineProps) {
  const gestureState = useGestureEngine();
  const { raycaster, camera, scene } = useThree();
  const mainGroupRef = useRef<THREE.Group>(null);
  const componentRefs = useRef<Record<string, THREE.Object3D>>({});
  const idleRotationRef = useRef(0);

  useEffect(() => {
    const focusComponent = (event: Event) => {
      const componentId = (event as CustomEvent<{ componentId?: string }>).detail?.componentId;
      if (!componentId) return;
      const targetObject = componentRefs.current[componentId];
      if (!targetObject) return;

      targetObject.updateWorldMatrix(true, true);
      const bounds = new THREE.Box3().setFromObject(targetObject);
      if (bounds.isEmpty()) return;

      const center = bounds.getCenter(new THREE.Vector3());
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      window.dispatchEvent(new CustomEvent('advis-focus-world-point', {
        detail: {
          componentId,
          target: [center.x, center.y, center.z] as [number, number, number],
          radius: Math.max(0.15, sphere.radius),
        },
      }));
    };

    window.addEventListener('advis-focus-component', focusComponent);
    return () => window.removeEventListener('advis-focus-component', focusComponent);
  }, []);


  // Transition and Level Of Detail States
  const transitionRef = useRef(0);
  const [lod, setLod] = useState<'FAR' | 'MEDIUM' | 'CLOSE'>('MEDIUM');
  const [matPhase, setMatPhase] = useState<'PULSE' | 'SCAN' | 'WIREFRAME' | 'FINAL'>('FINAL');
  const [matProgress, setMatProgress] = useState(1);
  
  useEffect(() => {
    if (currentSpatialObject) {
      setMatPhase('PULSE');
      setMatProgress(0);
      
      const tl = [
        { phase: 'PULSE', duration: 600 },
        { phase: 'SCAN', duration: 1000 },
        { phase: 'WIREFRAME', duration: 1200 },
        { phase: 'FINAL', duration: 500 }
      ] as const;
      
      let currentIdx = 0;
      let startTime = Date.now();
      let raf: number;
      
      const animate = () => {
        const now = Date.now();
        const step = tl[currentIdx];
        const elapsed = now - startTime;
        
        if (elapsed > step.duration) {
          currentIdx++;
          if (currentIdx >= tl.length) {
             setMatPhase('FINAL');
             setMatProgress(1);
             
              // Speech Confirmation after render
              if (!isPresentationMode && soundEnabled && typeof window !== 'undefined' && window.speechSynthesis && currentSpatialObject) {
                  const rawIds = Array.isArray(currentSpatialObject) ? currentSpatialObject : [currentSpatialObject];
                  const validIds = rawIds.filter(id => Boolean(SPATIAL_LIBRARY[id] || ModelRegistry.getSpatialObject(id)));
                  if (validIds.length > 0) {
                    const firstObj = SPATIAL_LIBRARY[validIds[0]] || ModelRegistry.getSpatialObject(validIds[0]);
                    const speakText = validIds.length > 1 
                      ? `Displaying showcase with ${validIds.map(id => (SPATIAL_LIBRARY[id] || ModelRegistry.getSpatialObject(id))?.name || id).join(', ')}.`
                      : (firstObj ? `Displaying ${firstObj.name}.` : 'Displaying models.');
                    // Check if there is already a speech happening
                    if (!window.speechSynthesis.speaking) {
                       try {
                         const utterance = new SpeechSynthesisUtterance(speakText);
                         utterance.rate = 1.05;
                         utterance.pitch = 0.95;
                         const voices = window.speechSynthesis.getVoices();
                         let bestVoice = voices.find(v => v.name.includes("Daniel"));
                         if (!bestVoice) bestVoice = voices.find(v => v.name.includes("UK English Male"));
                         if (!bestVoice) bestVoice = voices.find(v => v.lang.startsWith("en"));
                         if (bestVoice) utterance.voice = bestVoice;
                         window.speechSynthesis.speak(utterance);
                       } catch (speechErr) {
                         console.warn("Speech synthesis notice:", speechErr);
                       }
                    }
                  }
              }
             
             return;
          }
          startTime = now;
          setMatPhase(tl[currentIdx].phase);
          setMatProgress(0);
          raf = requestAnimationFrame(animate);
        } else {
          setMatProgress(elapsed / step.duration);
          raf = requestAnimationFrame(animate);
        }
      };
      raf = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(raf);
    }
  }, [currentSpatialObject, isPresentationMode, soundEnabled]);
  const currentLod = useRef<'FAR' | 'MEDIUM' | 'CLOSE'>('MEDIUM');
  const velocityRot = useRef<[number, number, number]>([0, 0, 0]);
  

  // Stable refs to prevent closure issues inside useFrame
  const gestureEngine = useGestureEngine();
  const gestureEngineRef = useRef(gestureEngine);
  gestureEngineRef.current = gestureEngine;

  const handTrackingRef = useRef(handTracking);
  handTrackingRef.current = handTracking;

  const hoveredComponentIdRef = useRef(hoveredComponentId);
  const selectedComponentIdRef = useRef(selectedComponentId);
  const isPresentationModeRef = useRef(isPresentationMode);
  const presentationStepRef = useRef(presentationStep);
  const currentSpatialObjectRef = useRef(currentSpatialObject);
  const isExplodedRef = useRef(isExploded);
  const isKinematicPlayingRef = useRef(isKinematicPlaying);
  const kinematicSpeedRef = useRef(kinematicSpeed);
  const kinematicAngleRef = useRef(0);
  const v8KinematicAngleRef = useRef(0);
  const lastV8AngleBroadcastRef = useRef(0);
  const sysTimeRef = useRef<number>(0);
  const v12RpmRef = useRef(v12Rpm);
  v12RpmRef.current = v12Rpm;
  const v12DirectionRef = useRef(v12Direction);
  v12DirectionRef.current = v12Direction;
  const v8RpmRef = useRef(v8Rpm);
  v8RpmRef.current = v8Rpm;
  const isV8KinematicPlayingRef = useRef(isV8KinematicPlaying);
  isV8KinematicPlayingRef.current = isV8KinematicPlaying;
  const v8KinematicSpeedRef = useRef(v8KinematicSpeed);
  v8KinematicSpeedRef.current = v8KinematicSpeed;
  const isMagnifierFocusedRef = useRef(isMagnifierFocused);
  isMagnifierFocusedRef.current = isMagnifierFocused;
  const focusedCylinderRef = useRef(focusedCylinder);
  focusedCylinderRef.current = focusedCylinder;
  const explodedFactorRef = useRef(explodedFactor);
  explodedFactorRef.current = explodedFactor;

  // Render-time Theatre adapter: presentation-only transforms never enter React state.
  useFrame(() => {
    // One authoritative transform path: the old second useFrame also moved these groups
    // toward isExploded while this loop reset them from explodedFactor (normally zero),
    // effectively cancelling almost the entire explosion.
    const manualFactor = THREE.MathUtils.clamp(explodedFactorRef.current || 0, 0, 1);
    const modeFactor = manualFactor > 0 ? manualFactor : (isExplodedRef.current ? 1 : 0);
    const theatreFactor = v12PresentationFrame.active
      ? THREE.MathUtils.clamp(v12PresentationFrame.values.explodedFactor, 0, 1)
      : modeFactor;

    Object.entries(componentRefs.current).forEach(([, object]) => {
      const base = object.userData.__advisBasePosition as [number, number, number] | undefined;
      const offset = object.userData.explodedOffset as [number, number, number] | undefined;
      if (!base || !offset) return;
      // All component offsets flow through this single, testable transform resolver.
      const stage = Number(object.userData.explosionStage) || 0;
      const position = resolveExplodedPosition(base, offset, theatreFactor, stage);
      const target = new THREE.Vector3(position[0], position[1], position[2]);
      object.position.lerp(target, 0.16);
    });
  });

  // Listen for manual crank angle scrubbing from V12 Controller
  useEffect(() => {
    const handleScrub = (e: any) => {
      if (e.detail && typeof e.detail.angleDeg === 'number') {
        const rad = (e.detail.angleDeg * Math.PI) / 180;
        const currentIds = currentSpatialObjectRef.current ? (Array.isArray(currentSpatialObjectRef.current) ? currentSpatialObjectRef.current : [currentSpatialObjectRef.current]) : [];
        const isV8Active = currentIds.includes('v8_engine');
        if (isV8Active) v8KinematicAngleRef.current = rad;
        else kinematicAngleRef.current = rad;
        const currentRpm = isV8Active ? v8RpmRef.current : v12RpmRef.current;
        const direction = isV8Active ? 1 : (v12DirectionRef.current || 1);
        const omega = (currentRpm / 60) * Math.PI * 2 * direction;
        if (omega !== 0) {
          sysTimeRef.current = rad / omega;
        } else {
          sysTimeRef.current = 0;
        }
      }
    };
    window.addEventListener('advis-scrub-crank', handleScrub);

    const handleCameraPreset = (e: any) => {
      const preset = e.detail;
      const gEngine = gestureEngineRef.current;
      if (preset && gEngine && gEngine.spatialCam) {
        if (typeof preset.theta === 'number') gEngine.spatialCam.targetTheta = preset.theta;
        if (typeof preset.phi === 'number') gEngine.spatialCam.targetPhi = preset.phi;
        if (typeof preset.radius === 'number') gEngine.spatialCam.targetRadius = preset.radius;
      }
    };
    window.addEventListener('advis-camera-preset', handleCameraPreset);

    return () => {
      window.removeEventListener('advis-scrub-crank', handleScrub);
      window.removeEventListener('advis-camera-preset', handleCameraPreset);
    };
  }, []);

  // Intent-Based Selection System State Machine
  const selectionStateRef = useRef<'NONE' | 'HOVERING' | 'TARGET CONFIRMED' | 'PINCH SELECT' | 'DETAIL VIEW'>('NONE');
  const targetConfidenceRef = useRef<number>(0);
  const hoverHitPointRef = useRef<THREE.Vector3 | null>(null);
  const pointerRayPosRef = useRef<THREE.Vector3 | null>(null);
  const prevPinchStateRef = useRef<boolean>(false);

  const lastSnapshotLogTimeRef = useRef<number>(0);
  const lastOverlayUpdateRef = useRef<number>(0);
  const raycastTargetSourceRef = useRef<'NONE' | 'COMPONENT_MESH' | 'PARENT_MODEL' | 'BACKGROUND' | 'UNKNOWN'>('NONE');
  const lastTwoHandMetricsRef = useRef<{ x: number; y: number; dist: number } | null>(null);

  const effectiveMode = spatialMode || (isPresentationMode ? 'DEMO' : isExploded ? 'EXPLODED' : 'INSPECTION');
  const spatialModeRef = useRef<SpatialMode>(effectiveMode);
  const isInteractingRef = useRef<boolean>(false);

  hoveredComponentIdRef.current = hoveredComponentId;
  selectedComponentIdRef.current = selectedComponentId;
  isPresentationModeRef.current = isPresentationMode;
  presentationStepRef.current = presentationStep;
  currentSpatialObjectRef.current = currentSpatialObject;
  isExplodedRef.current = isExploded;
  spatialModeRef.current = effectiveMode;
  isKinematicPlayingRef.current = isKinematicPlaying;
  kinematicSpeedRef.current = kinematicSpeed;

  useEffect(() => {
    const ids = currentSpatialObject ? (Array.isArray(currentSpatialObject) ? currentSpatialObject : [currentSpatialObject]) : [];
    const isV8Active = ids.includes('v8_engine');
    const isPlaying = isV8Active ? isV8KinematicPlaying : isKinematicPlaying;
    const angleOffset = isV8Active ? v8KinematicTimeOffset : kinematicTimeOffset;
    if (!isPlaying && angleOffset !== undefined) {
      const rad = angleOffset * (Math.PI / 180);
      if (isV8Active) v8KinematicAngleRef.current = rad;
      else kinematicAngleRef.current = rad;
      const currentRpm = isV8Active ? v8RpmRef.current : v12RpmRef.current;
      const direction = isV8Active ? 1 : (v12DirectionRef.current || 1);
      const omega = (currentRpm / 60) * Math.PI * 2 * direction;
      sysTimeRef.current = omega !== 0 ? rad / omega : 0;
    }
  }, [kinematicTimeOffset, isKinematicPlaying, v8KinematicTimeOffset, isV8KinematicPlaying, currentSpatialObject]);

  useEffect(() => {
    const gEngine = gestureEngineRef.current;
    if (gEngine && gEngine.spatialCam) {
      if (isMagnifierFocused) {
        gEngine.spatialCam.targetRadius = 5.0;
      } else {
        gEngine.spatialCam.targetRadius = 15.0;
      }
    }
  }, [isMagnifierFocused]);

  useEffect(() => {
    if (effectiveMode === 'INSPECTION' || effectiveMode === 'EXPLODED') {
      rotationVelocityRef.current = 0;
    }
  }, [effectiveMode]);

  // Smooth animation interpolation goals - Centralized [0, 0, 0] for true Spatial Mode V2
  const targetPos = useRef<[number, number, number]>([0, 0, 0]);
  const targetRot = useRef<[number, number, number]>([0.2, -0.4, 0]);
  const targetScale = useRef<number>(1.0);

  // Physical Hologram Grab Mode & Safe Clutch System Refs
  const objectPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const objectVelRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const isGrabbingRef = useRef<boolean>(false);
  const grabAnchorHandRef = useRef<THREE.Vector3 | null>(null);
  const grabAnchorObjectRef = useRef<THREE.Vector3 | null>(null);
  const grabAnchorRotRef = useRef<number | null>(null);
  const grabAnchorObjectRotRef = useRef<number | null>(null);

  // Tracking last values to compute delta offsets
  const lastHandsMidpoint = useRef<THREE.Vector3 | null>(null);
  const lastHandsDistance = useRef<number | null>(null);
  const lastHandRotation = useRef<number | null>(null);
  const hasUserInteractedRef = useRef<boolean>(false);
  const rotationVelocityRef = useRef<number>(0);
  const lastHandRotationRef = useRef<number | null>(null);
  const prevPinchPosRef = useRef<{ x: number; y: number } | null>(null);

  // Diagnostic Keyboard Control for Model Transform Isolation Test
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      let handled = false;
      const gEngine = gestureEngineRef.current;
      
      if (e.key === 'ArrowLeft') {
        gEngine.spatialCam.targetTheta -= 0.15;
        handled = true;
      } else if (e.key === 'ArrowRight') {
        gEngine.spatialCam.targetTheta += 0.15;
        handled = true;
      } else if (e.key === 'ArrowUp') {
        gEngine.spatialCam.targetPhi = Math.max(0.15, gEngine.spatialCam.targetPhi - 0.15);
        handled = true;
      } else if (e.key === 'ArrowDown') {
        gEngine.spatialCam.targetPhi = Math.min(Math.PI - 0.15, gEngine.spatialCam.targetPhi + 0.15);
        handled = true;
      } else if (e.key === '+' || e.key === '=') {
        gEngine.spatialCam.targetRadius = Math.max(3.0, gEngine.spatialCam.targetRadius - 1.5);
        handled = true;
      } else if (e.key === '-') {
        gEngine.spatialCam.targetRadius = Math.min(38.0, gEngine.spatialCam.targetRadius + 1.5);
        handled = true;
      } else if (e.key === 'z' || e.key === 'Z') {
        gEngine.spatialCam.targetRadius = Math.max(3.0, gEngine.spatialCam.targetRadius - 5.0);
        handled = true;
      } else if (e.key === 'x' || e.key === 'X') {
        gEngine.spatialCam.targetRadius = Math.min(38.0, gEngine.spatialCam.targetRadius + 5.0);
        handled = true;
      } else if (e.key === 'r' || e.key === 'R') {
        hasUserInteractedRef.current = true;
        idleRotationRef.current += 0.3;
        handled = true;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const previousPrimaryIdRef = useRef<string | null>(null);

  // Sync default scale and auto-frame bounding box on object load
  useEffect(() => {
    const primaryId = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
    const objMeta = primaryId ? (SPATIAL_LIBRARY[primaryId] || ModelRegistry.getSpatialObject(primaryId)) : null;
    
    // Only perform auto-framing if the primary model ID has ACTUALLY changed.
    // Mutations (where ID remains the same) should NOT reset the camera or rescale the object.
    if (primaryId && objMeta && primaryId !== previousPrimaryIdRef.current) {
      previousPrimaryIdRef.current = primaryId;
      if (primaryId.startsWith('model_thar_roxx_automobile_')) idleRotationRef.current = -0.62;
      
      let maxExt = 1.0;
      if (objMeta.components && objMeta.components.length > 0) {
        for (const c of objMeta.components) {
          const sx = c.size ? c.size[0] / 2 : 0.5;
          const sy = c.size ? c.size[1] / 2 : 0.5;
          const sz = c.size ? c.size[2] / 2 : 0.5;
          const px = Math.abs(c.position[0]) + sx;
          const py = Math.abs(c.position[1]) + sy;
          const pz = Math.abs(c.position[2]) + sz;
          const r = Math.sqrt(px * px + py * py + pz * pz);
          if (r > maxExt) maxExt = r;
        }
      }

      // Compute normalized scale so the object sits comfortably in the spatial viewport
      const baseScale = objMeta.defaultScale || 1.0;
      const normalizedFactor = maxExt > 3.0 ? (2.2 / maxExt) : (maxExt < 0.6 ? (1.5 / maxExt) : 1.0);
      const computedScale = baseScale * normalizedFactor;

      const objectIds = Array.isArray(currentSpatialObject) ? currentSpatialObject : (currentSpatialObject ? [currentSpatialObject] : []);
      const scaleMultiplier = objectIds.length > 1 ? computedScale * 0.8 : computedScale;
      targetScale.current = scaleMultiplier;
      
      // Load at center
      targetPos.current = [0, 0, 0];
      targetRot.current = [0.2, -0.4, 0];

      if (mainGroupRef.current) {
        mainGroupRef.current.position.set(0, 0, 0);
        mainGroupRef.current.scale.set(scaleMultiplier, scaleMultiplier, scaleMultiplier);
        mainGroupRef.current.rotation.set(0.2, -0.4, 0);
      }
    }
  }, [currentSpatialObject]);

  // Handle Presentation Step Narrative Speaks
  useEffect(() => {
    const primaryId = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : (currentSpatialObject as string);
    const obj = primaryId ? (SPATIAL_LIBRARY[primaryId] || ModelRegistry.getSpatialObject(primaryId)) : null;
    if (isPresentationMode && obj) {
      // Step 0 is introduction, step 1+ are components
      if (presentationStep === 0) {
        speakNarration(`Initiating spatial presentation of the ${obj.name}, Sir. This is categorized under ${obj.category}. ${obj.description}`);
      } else {
        const compIdx = presentationStep - 1;
        if (compIdx >= 0 && compIdx < obj.components.length) {
          const comp = obj.components[compIdx];
          setSelectedComponentId(comp.id);
          speakNarration(`Highlighting component ${comp.name}. ${comp.description}`);
        }
      }
    }
  }, [presentationStep, isPresentationMode, currentSpatialObject]);

  // Advance presentation steps automatically
  useEffect(() => {
    const primaryId = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : (currentSpatialObject as string);
    const obj = primaryId ? (SPATIAL_LIBRARY[primaryId] || ModelRegistry.getSpatialObject(primaryId)) : null;
    if (!isPresentationMode || !obj) return;
    const totalSteps = obj.components.length + 1;

    const interval = setInterval(() => {
      setPresentationStep(prev => {
        const next = prev + 1;
        if (next >= totalSteps) {
          // Defer speech outside state updater phase
          setTimeout(() => {
            speakNarration(`Spatial demonstration completed, Sir. Returning the system to interactive mode.`);
          }, 0);
          return 0;
        }
        return next;
      });
    }, 6500);

    return () => clearInterval(interval);
  }, [isPresentationMode, currentSpatialObject]);

  const speakNarration = (text: string) => {
    if (!soundEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    // Add to chat feed
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: text,
        timestamp: Date.now()
      }
    ]);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.95;
    
    // Try to find UK Male/Daniel/Natural
    const voices = window.speechSynthesis.getVoices();
    let bestVoice = voices.find(v => v.name.includes("Daniel"));
    if (!bestVoice) bestVoice = voices.find(v => v.name.includes("UK English Male"));
    if (!bestVoice) bestVoice = voices.find(v => v.lang.startsWith("en"));
    if (bestVoice) utterance.voice = bestVoice;
    
    window.speechSynthesis.speak(utterance);
  };

  // Run Three.js Render Loop operations
  useFrame((state, delta) => {
    // A. Smoothly interpolate spatial transition progress
    const targetTransition = (currentSpatialObjectRef.current && !isExiting) ? 1.0 : 0.0;
    transitionRef.current = THREE.MathUtils.lerp(transitionRef.current, targetTransition, 0.06);
    const sTrans = transitionRef.current;

    // B. Calculate Level Of Detail (LOD) based on camera distance
    if (mainGroupRef.current) {
      const dist = camera.position.distanceTo(mainGroupRef.current.position);
      let newLod: 'FAR' | 'MEDIUM' | 'CLOSE' = 'MEDIUM';
      if (dist > 14) {
        newLod = 'FAR';
      } else if (dist < 6) {
        newLod = 'CLOSE';
      }
      if (currentLod.current !== newLod) {
        currentLod.current = newLod;
      }
    }

    

    // Diagnostic logging for Spatial Model Transform Isolation Test
    const gEngine = gestureEngineRef.current;

    // Unconditionally sync Spatial Intent Monitor HUD overlay with gEngine.handsCount
    const nowOverlay = Date.now();
    if (nowOverlay - lastOverlayUpdateRef.current >= 100) {
      lastOverlayUpdateRef.current = nowOverlay;
      const isPinchActive = Boolean(gEngine.isPinch || gEngine.interactionState === 'PINCH_HOLD' || gEngine.interactionState === 'PINCH_START' || gEngine.interactionState === 'PINCH_DRAG' || handTrackingRef.current?.gesture === 'PINCH');
      const isPointingActive = Boolean(gEngine.isPointing || gEngine.interactionState === 'HOVERING');
      const isTargetingComp = hoveredComponentIdRef.current !== null && targetConfidenceRef.current >= 0.2;
      
      let dominantIntent = 'IDLE';
      if (!gEngine.isHandActive || gEngine.handsCount === 0) {
        dominantIntent = 'IDLE';
      } else if (gEngine.handsCount === 2) {
        if (gEngine.zoomDelta < -0.001) dominantIntent = 'TWO_HAND_ZOOM_IN';
        else if (gEngine.zoomDelta > 0.001) dominantIntent = 'TWO_HAND_ZOOM_OUT';
        else dominantIntent = 'TWO_HAND_ORBIT';
      } else if (isPinchActive) {
        dominantIntent = isTargetingComp ? 'SELECTING_COMPONENT' : 'INSPECTION_ROTATION';
      } else if (hoveredComponentIdRef.current !== null) {
        dominantIntent = 'HOVERING_COMPONENT';
      } else if (isPointingActive) {
        dominantIntent = 'HOVERING';
      }
    }
    if (Math.random() < 0.04 && gEngine?.spatialCam) {
      console.log('[SPATIAL TRANSFORM ISOLATION]', {
        cameraTheta: Number((gEngine.spatialCam.theta ?? 0).toFixed(4)),
        cameraPhi: Number((gEngine.spatialCam.phi ?? 0).toFixed(4)),
        cameraRadius: Number((gEngine.spatialCam.radius ?? 0).toFixed(4)),
        mainGroupRotation: mainGroupRef.current ? {
          x: Number(mainGroupRef.current.rotation.x.toFixed(4)),
          y: Number(mainGroupRef.current.rotation.y.toFixed(4)),
          z: Number(mainGroupRef.current.rotation.z.toFixed(4))
        } : null,
        selectedInteractionState: gEngine.interactionState,
        handsCount: gEngine.handsCount,
        isPinch: gEngine.isPinch,
        zoomDelta: Number((gEngine.zoomDelta ?? 0).toFixed(4)),
        orbitDelta: {
          theta: Number(gEngine.orbitDelta?.theta?.toFixed(4) || 0),
          phi: Number(gEngine.orbitDelta?.phi?.toFixed(4) || 0)
        }
      });
    }

    // E. Programmatic Raycasting & Intent-Based Holographic Selection Engine
    const allowRaycast = (spatialModeRef.current !== 'SHOWCASE') || gEngine.isPinch;
    if (allowRaycast && currentSpatialObjectRef.current && gEngine.isHandActive && gEngine.cursorPosition) {
      const isPointerState = 
        gEngine.isPointing || 
        gEngine.isPinch || 
        gEngine.interactionState === 'HOVERING' || 
        gEngine.interactionState === 'PINCH_HOLD' || gEngine.interactionState === 'PINCH_START' || gEngine.interactionState === 'PINCH_DRAG';

      if (isPointerState) {
        const ndcX = (1 - gEngine.cursorPosition.x) * 2 - 1;
        const ndcY = -(gEngine.cursorPosition.y * 2 - 1);

        raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
        
        // 3D laser origin from camera pointer ray
        const rayDir = raycaster.ray.direction.clone().multiplyScalar(5);
        const pointer3DWorld = camera.position.clone().add(rayDir);
        pointerRayPosRef.current = pointer3DWorld;
        
        if (mainGroupRef.current) {
          const intersects = raycaster.intersectObjects(mainGroupRef.current.children, true);
          let foundComponentId: string | null = null;
          let hitPoint: THREE.Vector3 | null = null;
          
          if (intersects.length > 0) {
            let hasCompHit = false;
            for (const hit of intersects) {
              let objNode: THREE.Object3D | null = hit.object;
              while (objNode && objNode !== mainGroupRef.current) {
                if (objNode.userData && objNode.userData.selectableId) {
                  foundComponentId = objNode.userData.selectableId;
                  hitPoint = hit.point.clone();
                  hasCompHit = true;
                  break;
                }
                objNode = objNode.parent;
              }
              if (foundComponentId) break;
            }
            raycastTargetSourceRef.current = hasCompHit ? 'COMPONENT_MESH' : 'PARENT_MODEL';
          } else {
            raycastTargetSourceRef.current = 'BACKGROUND';
          }

          const isPinchActive = gEngine.isPinch || 
                               gEngine.interactionState === 'PINCH_HOLD' || gEngine.interactionState === 'PINCH_START' || gEngine.interactionState === 'PINCH_DRAG' || 
                               handTrackingRef.current?.gesture === 'PINCH';
          const isPinchJustTriggered = isPinchActive && !prevPinchStateRef.current;
          prevPinchStateRef.current = isPinchActive;

          if (foundComponentId && hitPoint) {
            hoverHitPointRef.current = hitPoint;

            if (hoveredComponentIdRef.current !== foundComponentId) {
              hoveredComponentIdRef.current = foundComponentId;
              setHoveredComponentId(foundComponentId);
              targetConfidenceRef.current = 0.3;
            } else {
              targetConfidenceRef.current = Math.min(1.0, targetConfidenceRef.current + 0.05);
            }

            const confidence = targetConfidenceRef.current;

            // INTENT-BASED SELECTION: Pointer movement alone ONLY hovers/targets.
            // Pinch gesture is STRICTLY REQUIRED to select the component!
            if (isPinchActive && (isPinchJustTriggered || confidence >= 0.2)) {
              selectionStateRef.current = 'PINCH SELECT';
              if (selectedComponentIdRef.current !== foundComponentId) {
                selectedComponentIdRef.current = foundComponentId;
                setSelectedComponentId(foundComponentId);
              }
            } else if (selectedComponentIdRef.current === foundComponentId) {
              selectionStateRef.current = 'DETAIL VIEW';
            } else if (confidence >= 0.5) {
              selectionStateRef.current = 'TARGET CONFIRMED';
            } else {
              selectionStateRef.current = 'HOVERING';
            }

          } else {
            // Pointer raycast hit no component -> reset hover state cleanly
            hoverHitPointRef.current = null;
            targetConfidenceRef.current = Math.max(0, targetConfidenceRef.current - 0.1);
            if (targetConfidenceRef.current === 0 && hoveredComponentIdRef.current !== null) {
              hoveredComponentIdRef.current = null;
              setHoveredComponentId(null);
            }
            selectionStateRef.current = selectedComponentIdRef.current ? 'DETAIL VIEW' : 'NONE';
          }

          // SPATIAL INTENT DIAGNOSTICS & CONTROLLED 1000MS LOGGING
          const isTargetingComp = hoveredComponentIdRef.current !== null && targetConfidenceRef.current >= 0.2;
          const pinchDestination = isPinchActive ? (isTargetingComp ? 'COMPONENT_SELECTION' : 'INSPECTION_ROTATION') : 'NONE';

          let dominantAction: 'IDLE' | 'HOVERING' | 'HOVERING_COMPONENT' | 'SELECTING_COMPONENT' | 'INSPECTION_ROTATION' | 'TWO_HAND_ORBIT' | 'TWO_HAND_ZOOM_IN' | 'TWO_HAND_ZOOM_OUT' = 'IDLE';

          if (!gEngine.isHandActive || gEngine.handsCount === 0) {
            dominantAction = 'IDLE';
          } else if (gEngine.handsCount === 2) {
            if (gEngine.zoomDelta < -0.001) {
              dominantAction = 'TWO_HAND_ZOOM_IN';
            } else if (gEngine.zoomDelta > 0.001) {
              dominantAction = 'TWO_HAND_ZOOM_OUT';
            } else {
              dominantAction = 'TWO_HAND_ORBIT';
            }
          } else if (isPinchActive) {
            if (isTargetingComp) {
              dominantAction = 'SELECTING_COMPONENT';
            } else {
              dominantAction = 'INSPECTION_ROTATION';
            }
          } else {
            if (hoveredComponentIdRef.current !== null) {
              dominantAction = 'HOVERING_COMPONENT';
            } else if (gEngine.isPointing || gEngine.interactionState === 'HOVERING') {
              dominantAction = 'HOVERING';
            } else {
              dominantAction = 'IDLE';
            }
          }

          // Compute Two-Hand Midpoint & Deltas for Debug Audit
          const lPos = handTracking?.leftHandPosition;
          const rPos = handTracking?.rightHandPosition;
          const hasTwoHands = Boolean(lPos && rPos);

          let currentHandsDist = 0;
          let previousHandsDist = 0;
          let distanceDelta = 0;
          let midpointX = 0;
          let midpointY = 0;
          let midpointDeltaX = 0;
          let midpointDeltaY = 0;

          if (hasTwoHands && lPos && rPos) {
            midpointX = (lPos.x + rPos.x) / 2;
            midpointY = (lPos.y + rPos.y) / 2;
            currentHandsDist = handTracking?.handsDistance || Math.hypot(lPos.x - rPos.x, lPos.y - rPos.y);

            if (lastTwoHandMetricsRef.current) {
              previousHandsDist = lastTwoHandMetricsRef.current.dist;
              distanceDelta = currentHandsDist - previousHandsDist;
              midpointDeltaX = midpointX - lastTwoHandMetricsRef.current.x;
              midpointDeltaY = midpointY - lastTwoHandMetricsRef.current.y;
            } else {
              previousHandsDist = currentHandsDist;
              distanceDelta = 0;
              midpointDeltaX = 0;
              midpointDeltaY = 0;
            }
            lastTwoHandMetricsRef.current = { x: midpointX, y: midpointY, dist: currentHandsDist };
          } else {
            lastTwoHandMetricsRef.current = null;
          }

          const rotationActive = (isPinchActive && !isTargetingComp) || (gEngine.handsCount === 2 && dominantAction === 'TWO_HAND_ORBIT');
          const zoomActive = gEngine.handsCount === 2 && Math.abs(gEngine.zoomDelta) > 0.001;

          const now = Date.now();
          if (now - lastSnapshotLogTimeRef.current >= 1000) {
            lastSnapshotLogTimeRef.current = now;
            // Removed debug logging
          }
        }
      } else {
        raycastTargetSourceRef.current = 'NONE';
        hoverHitPointRef.current = null;
        targetConfidenceRef.current = 0;
        if (hoveredComponentIdRef.current !== null) {
          hoveredComponentIdRef.current = null;
          setHoveredComponentId(null);
        }
        selectionStateRef.current = selectedComponentIdRef.current ? 'DETAIL VIEW' : 'NONE';
      }
    } else {
      raycastTargetSourceRef.current = 'NONE';
      hoverHitPointRef.current = null;
      targetConfidenceRef.current = 0;
      if (hoveredComponentIdRef.current !== null) {
        hoveredComponentIdRef.current = null;
        setHoveredComponentId(null);
      }
      selectionStateRef.current = selectedComponentIdRef.current ? 'DETAIL VIEW' : 'NONE';
    }

    // F. Spatial Inspection Mode (Iron-Man style spatial inspection)
    if (mainGroupRef.current) {
      const floatUpY = THREE.MathUtils.lerp(-2.8, 0, sTrans);

      // Hologram remains anchored in 3D world space at origin
      objectPosRef.current.set(0, 0, 0);
      objectVelRef.current.set(0, 0, 0);

      mainGroupRef.current.position.x = 0;
      mainGroupRef.current.position.y = floatUpY;
      mainGroupRef.current.position.z = 0;
      mainGroupRef.current.scale.setScalar(sTrans);

      // =========================================================================
      // INTENT SEPARATION & STRICT GESTURE ROTATION CONTROLLER
      // =========================================================================
      // States:
      // - HAND_PRESENT: Hand detected, open palm, stationary -> NO ACTION. Model frozen.
      // - HAND_HOVER: Pointing gesture -> Pointer raycast selection only. Zero model movement.
      // - PINCH_ACTIVE: Single-hand pinch -> Controlled rotation via hand movement DELTA (dx).
      // - TWO_HAND_ROTATE: Explicit two-hand rotation gesture -> Controlled rotation via angle DELTA.
      // =========================================================================

      const currentGesture = handTrackingRef.current?.gesture;
      const rawHandRot = handTrackingRef.current?.handRotation;

      // 1. PINCH_ACTIVE check
      const isSingleHandPinch = gEngine.isHandActive &&
        gEngine.handsCount === 1 &&
        (gEngine.isPinch || gEngine.interactionState === 'PINCH_HOLD' || gEngine.interactionState === 'PINCH_START' || gEngine.interactionState === 'PINCH_DRAG' || currentGesture === 'PINCH') &&
        gEngine.cursorPosition !== null;

      // 2. TWO_HAND_ROTATE check
      const isTwoHandRotate = gEngine.isHandActive &&
        gEngine.handsCount === 2 &&
        (currentGesture === 'TWO HAND ROTATE' ||
         currentGesture === 'TWO FINGER ROTATION' ||
         gEngine.interactionState === 'ROTATING');

      // Intentional manipulation active flag
      const isActivelyInteracting = isSingleHandPinch || isTwoHandRotate;

      if (isInteractingRef.current !== isActivelyInteracting) {
        isInteractingRef.current = isActivelyInteracting;
        if (onInteractionStateChange) {
          onInteractionStateChange(isActivelyInteracting);
        }
      }

      let frameInspectionRotDelta = 0;
      const isTargetingComp = hoveredComponentIdRef.current !== null && targetConfidenceRef.current >= 0.2;

      if (isSingleHandPinch && isTargetingComp) {
        // COMPONENT SELECTION PINCH: Suppress inspection model rotation so object remains stable during component selection
        prevPinchPosRef.current = null;
        isGrabbingRef.current = false;
        rotationVelocityRef.current = 0;
      } else if (isSingleHandPinch && !isTargetingComp && gEngine.cursorPosition) {
        // INSPECTION MANIPULATION PINCH: Single-hand pinch in empty space rotates 3D model
        const cursorX = gEngine.cursorPosition.x;
        const cursorY = gEngine.cursorPosition.y;

        if (prevPinchPosRef.current === null) {
          // Initial pinch grab frame: capture start position without rotation jump
          prevPinchPosRef.current = { x: cursorX, y: cursorY };
          isGrabbingRef.current = true;
          hasUserInteractedRef.current = true;
          rotationVelocityRef.current = 0;
        } else {
          // Hand movement delta
          const dx = cursorX - prevPinchPosRef.current.x;
          prevPinchPosRef.current = { x: cursorX, y: cursorY };

          const DEADZONE_DISPLACEMENT = 0.0015; // Noise deadzone filter
          if (Math.abs(dx) > DEADZONE_DISPLACEMENT) {
            // Directional movement delta induces rotation
            const rotVel = -dx * 2.5;
            rotationVelocityRef.current = THREE.MathUtils.clamp(rotVel, -0.06, 0.06);
            idleRotationRef.current += rotationVelocityRef.current;
            frameInspectionRotDelta = rotVel;
          } else {
            // DEAD STOP REQUIREMENT: Hand stopped moving -> velocity rapidly decays to zero!
            rotationVelocityRef.current *= 0.3;
            if (Math.abs(rotationVelocityRef.current) < 0.0001) {
              rotationVelocityRef.current = 0;
            }
          }
        }
      } else {
        // Reset single-hand pinch state when pinch ends
        if (prevPinchPosRef.current !== null || isGrabbingRef.current) {
          prevPinchPosRef.current = null;
          isGrabbingRef.current = false;
        }
      }

      if (isTwoHandRotate && rawHandRot !== undefined) {
        if (lastHandRotationRef.current === null) {
          lastHandRotationRef.current = rawHandRot;
          rotationVelocityRef.current = 0;
        } else {
          let rotDelta = rawHandRot - lastHandRotationRef.current;
          lastHandRotationRef.current = rawHandRot;

          while (rotDelta < -Math.PI) rotDelta += 2 * Math.PI;
          while (rotDelta > Math.PI) rotDelta -= 2 * Math.PI;

          const DEADZONE_ROTATION = 0.012;
          if (Math.abs(rotDelta) > DEADZONE_ROTATION) {
            hasUserInteractedRef.current = true;
            const rotVel = rotDelta * 0.8;
            rotationVelocityRef.current = THREE.MathUtils.clamp(rotVel, -0.06, 0.06);
            idleRotationRef.current += rotationVelocityRef.current;
          } else {
            // DEAD STOP REQUIREMENT: Hands stopped rotating -> velocity rapidly decays to zero!
            rotationVelocityRef.current *= 0.3;
            if (Math.abs(rotationVelocityRef.current) < 0.0001) {
              rotationVelocityRef.current = 0;
            }
          }
        }
      } else {
        lastHandRotationRef.current = null;
      }

      // If user is not intentionally pinching or two-hand rotating (e.g. HAND_PRESENT or HAND_HOVER)
      if (!isActivelyInteracting) {
        // Dead stop momentum decay
        if (Math.abs(rotationVelocityRef.current) > 0.0001) {
          idleRotationRef.current += rotationVelocityRef.current;
          rotationVelocityRef.current *= 0.5; // Rapid decay to dead stop
        } else {
          rotationVelocityRef.current = 0;
        }
      }

      // =========================================================================
      // ADVIS SPATIAL MODE CONTROLLERS (MODE SEPARATION V2)
      // =========================================================================
      // - SHOWCASE: Museum exhibit, slow cinematic auto rotation ONLY when not manipulating.
      // - EXPLODED: Engineering CAD analysis. Absolutely ZERO auto rotation.
      // - DEMO: Educational presentation. Micro component facing alignment.
      // - INSPECTION (Default): Pure direct manual control. Zero auto rotation.
      // =========================================================================
      const currentMode = spatialModeRef.current;
      const activeObjForDemo = currentSpatialObjectRef.current ? SPATIAL_LIBRARY[Array.isArray(currentSpatialObjectRef.current) ? currentSpatialObjectRef.current[0] : currentSpatialObjectRef.current as string] : null;

      if (!isActivelyInteracting && rotationVelocityRef.current === 0) {
        if (currentMode === 'SHOWCASE') {
          // [SHOWCASE_CONTROLLER]: Smooth cinematic museum exhibition (~2x speed)
          idleRotationRef.current += 0.10 * delta;
        } else if (currentMode === 'EXPLODED') {
          // [EXPLODE_CONTROLLER]: Engineering CAD analysis. Absolutely NO automatic rotation.
        } else if (currentMode === 'DEMO') {
          // [DEMO_CONTROLLER]: Gentle micro-alignment to face the currently highlighted step component
          if (activeObjForDemo && presentationStepRef.current > 0) {
            const compIdx = presentationStepRef.current - 1;
            if (compIdx >= 0 && compIdx < activeObjForDemo.components.length) {
              const comp = activeObjForDemo.components[compIdx];
              const targetAngle = -Math.atan2(comp.position[0], comp.position[2]);
              let diff = targetAngle - idleRotationRef.current;
              while (diff < -Math.PI) diff += 2 * Math.PI;
              while (diff > Math.PI) diff -= 2 * Math.PI;
              idleRotationRef.current += diff * 0.03;
            }
          }
        } else {
          // [INSPECTION_CONTROLLER] (Default): Pure manual inspection. Model stays frozen.
        }
      }

      mainGroupRef.current.rotation.set(0, idleRotationRef.current, 0);

      // Temporary debug logging for rotation
      if (Math.random() < 0.04) {
        console.log('[ROTATION DEBUG]', {
          handsCount: gEngine.handsCount,
          isPinch: gEngine.isPinch,
          twoHand: gEngine.handsCount === 2,
          rotationDelta: Number(frameInspectionRotDelta.toFixed(4)),
          rotationVelocity: Number(rotationVelocityRef.current.toFixed(4)),
          currentRotation: Number(idleRotationRef.current.toFixed(4))
        });
      }

      // [INSPECTION DEBUG] Required logging
      if (Math.random() < 0.06) {
        console.log('[INSPECTION DEBUG]', {
          pinch: isSingleHandPinch,
          rotationDelta: Number(rotationVelocityRef.current.toFixed(4)),
          objectPosition: {
            x: Number(objectPosRef.current.x.toFixed(3)),
            y: Number(objectPosRef.current.y.toFixed(3)),
            z: Number(objectPosRef.current.z.toFixed(3))
          },
          cameraRadius: Number(gEngine.spatialCam.radius.toFixed(2)),
          cameraTheta: Number(gEngine.spatialCam.theta.toFixed(2)),
          cameraPhi: Number(gEngine.spatialCam.phi.toFixed(2))
        });
      }
    }
    
    // G. Explode animations and mechanical reciprocating movements
    const currentObjIds = currentSpatialObjectRef.current 
      ? (Array.isArray(currentSpatialObjectRef.current) ? currentSpatialObjectRef.current : [currentSpatialObjectRef.current])
      : [];

    const isV8ModelActive = currentObjIds.includes('v8_engine');
    const currentRpm = isV8ModelActive ? v8RpmRef.current : v12RpmRef.current;
    const activePlaying = isV8ModelActive ? isV8KinematicPlayingRef.current : isKinematicPlayingRef.current;
    const activeSpeed = isV8ModelActive ? v8KinematicSpeedRef.current : kinematicSpeedRef.current;
    const activeDirection = isV8ModelActive ? 1 : (v12DirectionRef.current || 1);
    const activeCrankAngleRef = isV8ModelActive ? v8KinematicAngleRef : kinematicAngleRef;
    const isEngineActive = activePlaying && currentRpm > 0;

    if (isEngineActive) {
      const crankAngularVelocity = (currentRpm / 60) * Math.PI * 2 * activeDirection * 0.12;
      activeCrankAngleRef.current += delta * crankAngularVelocity * (activeSpeed || 1.0);
      sysTimeRef.current += delta * (activeSpeed || 1.0);
    }
    const kAngle = activeCrankAngleRef.current;
    if (isV8ModelActive && typeof window !== 'undefined' && state.clock.elapsedTime - lastV8AngleBroadcastRef.current >= 0.08) {
      lastV8AngleBroadcastRef.current = state.clock.elapsedTime;
      const angleDeg = ((kAngle * 180 / Math.PI) % 720 + 720) % 720;
      window.dispatchEvent(new CustomEvent('advis-v8-crank-angle', { detail: { angleDeg } }));
    }

    // Real-time Engine Kinematics Telemetry Broadcast
    if (currentObjIds.includes('v12_engine')) {
      const angleDeg = (kinematicAngleRef.current * 180) / Math.PI;
      EngineKinematicsBus.update(
        angleDeg,
        currentRpm,
        kinematicSpeedRef.current,
        isEngineActive,
        focusedCylinderRef.current || 1
      );
    }

    currentObjIds.forEach(objId => {
      const activeObject = SPATIAL_LIBRARY[objId];
      if (activeObject) {
        activeObject.components.forEach(comp => {
          const meshObj = componentRefs.current[comp.id];
          if (meshObj) {
            // Component positions are controlled only by the authoritative explosion interpolator above.
            if (objId === 'human_heart') {
              const heartPulseSpeed = isKinematicPlayingRef.current ? kinematicSpeedRef.current : 0;
              const pulse = 1 + Math.sin(state.clock.elapsedTime * 4.5 * (heartPulseSpeed > 0 ? heartPulseSpeed : 1)) * 0.06;
              meshObj.scale.set(pulse, pulse, pulse);
            }
          }
        });
      }
    });
  });

  const rawObjectIds = Array.isArray(currentSpatialObject) 
    ? currentSpatialObject 
    : (currentSpatialObject ? [currentSpatialObject] : []);

  const objectIds = rawObjectIds.filter(id => Boolean(SPATIAL_LIBRARY[id] || ModelRegistry.getSpatialObject(id)));

  if (objectIds.length === 0) return null;

  return (
    <group
      ref={mainGroupRef}
      position={[0, -2.8, 0]}
      rotation={[0.2, -0.4, 0]}
      scale={[0.001, 0.001, 0.001]}
    >
      {/* Base Holographic Projector (only rendered for abstract holographic models, strictly excluded from V12 mechanical engine) */}
      {!objectIds.includes('v12_engine') && !objectIds.some(id => (SPATIAL_LIBRARY[id] || ModelRegistry.getSpatialObject(id))?.category === 'Automotive') && (
        <group position={[0, -2.8, 0]}>
          <Cylinder args={[0.3, 0.4, 0.1, 32]}>
             <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
          </Cylinder>
          <Cylinder args={[0.25, 0.25, 0.11, 32]}>
             <meshBasicMaterial color="#06b6d4" />
          </Cylinder>
        </group>
      )}

      {/* RENDER THE OBJECT STATUS OR COMPONENTS */}
      <group>
        {objectIds.map((objId, idx) => {
          const obj = SPATIAL_LIBRARY[objId] || ModelRegistry.getSpatialObject(objId);
          if (!obj) return null;
          const generatedRecord = ModelRegistry.getModel(objId);
          const generated = objId.startsWith('model_') && generatedRecord && generatedRecord.category !== 'CANONICAL' && generatedRecord.spatialObject.components.every(part => !part.assetPath && !part.cadAssetPath && Boolean(ModelRegistry.getOwnGeometry(objId, part.id)));
          const edit = generated ? generatedEdits?.[objId]?.present : undefined;

          const visibleComponentIds = SPATIAL_LIBRARY[objId]
            ? resolveVisibleComponentIds(
                SPATIAL_LIBRARY[objId],
                hiddenComponentIds || [],
                isolatedComponentId || null,
              )
            : new Set(
                (obj.components || [])
                  .filter((component) =>
                    !(hiddenComponentIds || []).includes(component.id) &&
                    (!isolatedComponentId || component.id === isolatedComponentId),
                  )
                  .map((component) => component.id),
              );

          const baseSpacing = 6.0;
          const spacing = Math.max(baseSpacing, (obj.defaultScale || 1.0) * 4.5 + (objectIds.length > 2 ? 2.0 : 0));
          const totalWidth = (objectIds.length - 1) * spacing;
          const offsetX = (idx * spacing) - (totalWidth / 2);

          return (
            <ProceduralAssemblyAutoFitter key={objId} obj={obj} offsetX={offsetX} isMultiObject={objectIds.length > 1} explodedFactor={explodedFactor} isExploded={isExploded}>
              {obj.modelStatus === 'AWAITING_ASSET' ? (
                <Html position={[0, 0, 0]} center transform distanceFactor={12}>
                  <div className="flex flex-col items-center justify-center border border-cyan-500/20 bg-cyan-950/30 px-10 py-8 rounded-2xl backdrop-blur-lg shadow-[0_0_30px_rgba(6,182,212,0.1)]">
                    <div className="text-cyan-400 font-mono font-bold tracking-[0.3em] text-[10px] uppercase mb-4 flex items-center gap-3">
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-ping"></div>
                      MODEL REGISTRY
                    </div>
                    <div className="text-cyan-50 font-sans font-light text-xl tracking-wide text-center mb-1">
                      {obj.name}
                    </div>
                    <div className="text-cyan-300/60 font-mono text-xs tracking-widest uppercase mb-6">
                      ASSET STATUS: UNAVAILABLE
                    </div>
                  </div>
                </Html>
              ) : obj.modelStatus === 'UNAVAILABLE' ? (
                <Html center position={[0, 0, 0]}>
                  <div className="flex flex-col items-center justify-center p-8 bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] min-w-[300px]">
                    <div className="w-12 h-12 mb-4 rounded-full border border-dashed border-cyan-400/50 flex items-center justify-center animate-[spin_10s_linear_infinite]">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)] animate-pulse" />
                    </div>
                    <h2 className="text-xl font-sans font-light text-cyan-50 mb-2 tracking-wide text-center">Model Unavailable</h2>
                    <p className="text-cyan-200/60 font-mono text-xs text-center leading-relaxed">
                      The high-fidelity asset for<br/>
                      <span className="text-cyan-400 font-bold">{obj.name}</span><br/>
                      is currently missing from the local repository.
                    </p>
                  </div>
                </Html>
              ) : (
                <group scale={edit?.scale ?? [1,1,1]}>
                  {obj.id === 'v8_engine' && <V8StudioLightRig />}
                  {obj.modelStatus === 'FALLBACK' && (
                    <Html position={[0, 2, 0]} center transform distanceFactor={10}>
                       <div className="px-4 py-2 bg-black/80 backdrop-blur-md border border-cyan-500/50 rounded-lg text-cyan-400 font-mono text-[10px] uppercase tracking-widest shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                          {obj.name.split(' ')[0]} Visualization
                       </div>
                    </Html>
                  )}
                  
                  {obj.id === 'electron' ? <ElectronCloud />
                   : obj.id === 'hydrogen_atom' ? <HydrogenAtom />
                  : obj.id === 'atomic_nucleus' ? <AtomicNucleus />
                  : obj.id === 'magnetic_field' ? <MagneticField />
                  : ScientificModelRegistry.getModel(obj.id) ? (
                    <ScientificSystemScene
                      model={ScientificModelRegistry.getModel(obj.id)!}
                      selectedComponentId={selectedComponentId}
                      onSelectComponent={(id) => setSelectedComponentId(id)}
                      hoveredComponentId={hoveredComponentId}
                      isExploded={isExploded}
                      explodedFactor={explodedFactor}
                      showLabels={showLabels}
                      v12Rpm={v12Rpm}
                      isKinematicPlaying={isKinematicPlaying}
                      isolatedComponentId={isolatedComponentId}
                      highlightedComponentId={highlightedComponentId}
                    />
                  ) : (
                    obj.components.map(comp => {
                      const isHovered = hoveredComponentId === comp.id;
                      const isSelected = selectedComponentId === comp.id;
                      
                      // Function tracing match logic
                      let isFunctionTraced = false;
                      let traceLabel = tracedFunctionKey || '';
                      if (tracedFunctionKey && obj.educationalInformation?.functionalPaths) {
                        for (const [pathName, keywords] of Object.entries(obj.educationalInformation.functionalPaths)) {
                           if (pathName.toLowerCase() === tracedFunctionKey.toLowerCase() || keywords.some(k => k.toLowerCase().includes(tracedFunctionKey.toLowerCase()))) {
                             if (keywords.some(k => comp.id.toLowerCase().includes(k.toLowerCase()) || comp.name.toLowerCase().includes(k.toLowerCase()))) {
                               isFunctionTraced = true;
                               traceLabel = pathName;
                               break;
                             }
                           }
                        }
                      }
                      
                      if (!isFunctionTraced && tracedFunctionKey) {
                        isFunctionTraced = Boolean(
                          (tracedFunctionKey === 'combustion' && (comp.id.includes('piston') || comp.id.includes('valve') || comp.id.includes('spark') || comp.id.includes('combustion'))) ||
                          (tracedFunctionKey === 'fuel' && (comp.id.includes('intake') || comp.id.includes('fuel') || comp.id.includes('injector'))) ||
                          (tracedFunctionKey === 'cooling' && (comp.id.includes('cool') || comp.id.includes('radiator') || comp.id.includes('water'))) ||
                          (tracedFunctionKey === 'crankshaft' && (comp.id.includes('crank') || comp.id.includes('rod') || comp.id.includes('flywheel'))) ||
                          (tracedFunctionKey === 'gears' && (comp.id.includes('gear') || comp.id.includes('pinion') || comp.id.includes('shaft'))) ||
                          (tracedFunctionKey === 'feedback' && (comp.id.includes('potentiometer') || comp.id.includes('encoder') || comp.id.includes('sensor'))) ||
                          (tracedFunctionKey === 'power' && (comp.id.includes('regulator') || comp.id.includes('power') || comp.id.includes('battery'))) ||
                          (tracedFunctionKey === 'mcu' && (comp.id.includes('atmega') || comp.id.includes('processor') || comp.id.includes('mcu') || comp.id.includes('esp32')))
                        );
                      }
                      
                      const isHighlighted = highlightedComponentId === comp.id || isSelected || isFunctionTraced;
                      
                      const isVisibleInAssembly = visibleComponentIds.has(comp.id);
                      const compXray = !isVisibleInAssembly || xrayEnabled;

                      const partEdit = edit?.parts[comp.id];
                      const transform = generated ? partEdit?.transform : componentTransforms?.[comp.id];
                      const basePos = transform ? transform.position : comp.position;
                      // Canonical/user-edited position only. The authoritative scene transform controller
                      // applies explosion displacement so React and useFrame never compete for position.
                      const pos: [number, number, number] = [...basePos];

                      const rot = transform ? transform.rotation : (comp.rotation || [0, 0, 0]);
                      const scl = transform ? transform.scale : [1, 1, 1];
                      
                      return (
                        <group key={comp.id} visible={isVisibleInAssembly} position={pos} rotation={rot as [number, number, number]} scale={scl as [number, number, number]} 
                            ref={(el) => {
                              if (el) componentRefs.current[comp.id] = el;
                              else delete componentRefs.current[comp.id];
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedComponentId(comp.id);
                            }}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              setSelectedComponentId(comp.id);
                              window.dispatchEvent(new CustomEvent('advis-focus-component', { detail: { componentId: comp.id } }));
                            }}
                            onPointerOver={(e) => {
                              e.stopPropagation();
                              setHoveredComponentId(comp.id);
                            }}
                            onPointerOut={(e) => {
                              e.stopPropagation();
                              if (hoveredComponentId === comp.id) {
                                setHoveredComponentId(null);
                              }
                            }}
                            userData={{ 
                              selectableId: comp.id,
                              componentName: comp.name,
                              description: comp.description,
                              category: obj.category,
                              specifications: comp.specifications || obj.educationalInformation?.specifications || { "Status": "Active" },
                              explodedOffset: comp.explodedOffset,
                              explosionStage: comp.explosionStage ?? 0,
                              __advisBasePosition: basePos,
                              interactionEnabled: comp.interactionEnabled !== false
                            }}
                          >
                          <EngineeringComponentRenderer
                            comp={comp}
                            objectId={obj.id}
                            generatedGeometry={generated ? ModelRegistry.getOwnGeometry(obj.id, comp.id) : undefined}
                            partEdit={partEdit}
                            isHovered={isHovered}
                            isSelected={isSelected}
                            xrayEnabled={compXray}
                            blueprintEnabled={blueprintEnabled}
                            isHighlighted={isHighlighted}
                            v12Rpm={v12RpmRef.current}
                            v12Direction={v12DirectionRef.current}
                            v8Rpm={v8RpmRef.current}
                            lodTier={lodTier}
                            isMagnifierFocused={isMagnifierFocused}
                            sysTimeRef={sysTimeRef}
                            focusedCylinder={focusedCylinderRef.current}
                            crankAngleRef={obj.id === 'v8_engine' ? v8KinematicAngleRef : kinematicAngleRef}
                            isKinematicPlaying={obj.id === 'v8_engine' ? isV8KinematicPlayingRef.current : isKinematicPlayingRef.current}
                            kinematicSpeed={obj.id === 'v8_engine' ? v8KinematicSpeedRef.current : kinematicSpeedRef.current}
                          />
                          
                          {/* Function tracing energetic marker badge */}
                          {isFunctionTraced && (
                            <Html distanceFactor={9} position={[0, comp.size[1]/2 + 0.2, 0]} center zIndexRange={[120, 0]} style={LABEL_PASSTHROUGH}>
                              <div className="px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-400 text-[9px] font-mono text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.5)] flex items-center gap-1.5 whitespace-nowrap animate-pulse pointer-events-none">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                TRACING: {traceLabel.toUpperCase()}
                              </div>
                            </Html>
                          )}
                          
                           {(isHovered || isSelected || (showLabels && isVisibleInAssembly)) && (
                            <Html distanceFactor={8} position={[comp.size[0]/2 + 0.5, comp.size[1]/2 + 0.5, 0]} center zIndexRange={[100, 0]} style={LABEL_PASSTHROUGH}>
                              <div className="flex flex-row items-center pointer-events-none animate-fade-in mix-blend-screen transition-opacity duration-300">
                                <div className="w-16 h-[1px] bg-cyan-400/60 shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
                                <div className="flex flex-col pl-3 pt-1 border-l-[1px] border-cyan-400/40 pb-2 bg-slate-950/85 p-3 rounded-r-xl border border-cyan-500/30 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                                  <div className="flex items-center justify-between gap-4">
                                    <span className="font-mono font-bold text-cyan-300 text-[11px] uppercase tracking-[0.2em] drop-shadow-md">
                                      {comp.name}
                                    </span>
                                    <span className="text-[8px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/40">
                                      {isolatedComponentId === comp.id ? 'ISOLATED' : 'OPERATIONAL'}
                                    </span>
                                  </div>
                                  <span className="font-sans font-light text-[9px] text-cyan-50/80 leading-snug w-56 mt-1 tracking-wide">
                                    {comp.description}
                                  </span>
                                  <div className="mt-2 grid grid-cols-2 gap-2 text-[9px] font-mono border-t border-cyan-500/20 pt-1.5">
                                    <div><span className="text-cyan-400/60">Material:</span> <span className="text-cyan-200 font-bold">{comp.engineeringDetails?.material || comp.specifications?.['Material'] || (obj.id === 'v8_engine' ? 'Not specified' : 'Alloy Steel')}</span></div>
                                    <div><span className="text-cyan-400/60">Status:</span> <span className={obj.id === 'v8_engine' ? "text-cyan-300 font-bold" : "text-emerald-400 font-bold"}>{obj.id === 'v8_engine' ? 'Educational model' : 'Verified'}</span></div>
                                    {comp.specifications && Object.entries(comp.specifications).slice(0, 2).map(([k, v]) => (
                                      <div key={k}><span className="text-cyan-400/60">{k}:</span> <span className="text-cyan-200 font-bold">{String(v)}</span></div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </Html>
                          )}
                        </group>
                      );
                    })
                  )}
                </group>
              )}
            </ProceduralAssemblyAutoFitter>
          );
        })}
      </group>

      {/* V12 DYNAMIC OVERLAYS (Combustion Flame, Charge Flow, Vectors) */}
      {objectIds.includes('v12_engine') && (
        <V12VisualOverlays
          chargeFlowEnabled={chargeFlowEnabled}
          vectorsEnabled={vectorsEnabled}
          focusedCylinder={focusedCylinder}
        />
      )}

      {/* 3D HOLOGRAPHIC TARGETING BEAM AND RETICLE */}
      <TargetingBeam 
        hoveredComponentId={hoveredComponentId} 
        hoverHitPointRef={hoverHitPointRef} 
        pointerRayPosRef={pointerRayPosRef} 
      />

      <gridHelper args={[8, 8, '#06b6d4', '#0891b2']} position={[0, -0.5, 0]} material-transparent={true} material-opacity={0.12} />
    </group>
  );
}
