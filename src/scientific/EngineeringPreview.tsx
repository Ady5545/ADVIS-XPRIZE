import React, {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { Box, Cylinder, OrbitControls, Sphere, Torus, useGLTF } from '@react-three/drei';
import {
  AlertTriangle,
  Box as BoxIcon,
  Layers,
  RotateCcw,
  RotateCw,
  RefreshCw,
  Scissors,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as THREE from 'three';

import '../AutonomousModelEngine/precision/bootstrap';
import { ModelRegistry } from '../AutonomousModelEngine/ModelRegistry';
import { SPATIAL_LIBRARY, type ComponentMetadata, type ObjectMetadata } from '../SpatialLibrary';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import { resolveExplodedPosition } from '../models/assemblies/ExplosionMath';
import { resolveVisibleComponentIds } from '../models/assemblies/ComponentHierarchy';
import { ScientificModelRegistry } from './ScientificModelRegistry';
import { HierarchicalComponentRenderer } from './HierarchicalComponentRenderer';
import type { ScientificSystemModel } from './ScientificSchema';
import { CadAssetRenderer } from '../cad/CadAssetRenderer';
import { RoundedBox } from '../generators/SharedRoundedBox';
import { renderAdvancedEngineeringModel } from '../generators/AdvancedEngineeringModels';
import { renderPremiumWholeModel } from '../generators/PremiumEngineeringDetails';
import { renderPremiumElectronicsWholeModel } from '../generators/PremiumElectronicsDetails';
import { renderV8PrecisionComponent, V8StudioLightRig } from '../generators/V8Precision';
import { renderI4PrecisionComponent } from '../generators/Inline4Precision';
import { renderTurboPrecisionComponent } from '../generators/TurboPrecision';
import { renderDifferentialPrecisionComponent } from '../generators/DifferentialPrecision';
import { renderGearboxPrecisionComponent } from '../generators/GearboxPrecision';
import { renderSuspensionPrecisionComponent } from '../generators/SuspensionPrecision';
import { renderSteeringPrecisionComponent } from '../generators/SteeringPrecision';
import { renderPmsmPrecisionComponent } from '../generators/PmsmPrecision';
import { renderJetEnginePrecisionComponent } from '../generators/JetEnginePrecision';
import { V12UltimateCutawayPart } from '../generators/V12UltimateCutaway';
import {
  CoolingSystem,
  ConnectingRodsAssembly,
  CrankshaftAssembly,
  ElectronicsSensors,
  EngineBlockAssembly,
  ExhaustManifold,
  IntakePlenum,
  LubricationSystem,
  PistonAssemblyBank,
  ValvetrainAssembly,
} from '../generators/MechanicalGenerator';

import './engineering-preview.css';

const GLTF_URL_PATTERN = /\.(glb|gltf)(\?|$)/i;
const CAD_URL_PATTERN = /\.(step|stp|brep|iges|igs|stl|obj|3mf|ply)(\?|$)/i;
const ABSTRACT_PARTICLE_IDS = new Set([
  'electron',
  'hydrogen_atom',
  'atomic_nucleus',
  'magnetic_field',
  'quantum_particle',
]);
const BLUEPRINT_WIRE_COLOR = '#1e3a8a';
const SELECTION_EMISSIVE_COLOR = '#4338ca';
const DEFAULT_VIEW_DIR = new THREE.Vector3(0.68, 0.44, 0.92).normalize();

interface SelectedPartInfo {
  id: string;
  name: string;
  detail?: string;
}

interface AssetBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

class AssetErrorBoundary extends Component<AssetBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface CanvasBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onError?: () => void;
}

class CanvasErrorBoundary extends Component<CanvasBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

function hasNonZeroOffset(offset?: [number, number, number]): boolean {
  if (!offset) return false;
  return Math.hypot(offset[0] || 0, offset[1] || 0, offset[2] || 0) > 0.001;
}

function disposeClonedMaterials(root: THREE.Object3D) {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m?.dispose());
    } else {
      mat.dispose();
    }
  });
}

function GltfModelMesh({
  url,
  scale = 1,
  isSelected,
  blueprintEnabled,
  onLoaded,
}: {
  url: string;
  scale?: number;
  isSelected: boolean;
  blueprintEnabled: boolean;
  onLoaded: () => void;
}) {
  const { scene } = useGLTF(url);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const clonedMaterials = materials.map((mat) => {
        const next = mat.clone();
        const std = next as THREE.MeshStandardMaterial;
        next.userData.__epOrig = {
          wireframe: 'wireframe' in next ? Boolean((next as THREE.MeshBasicMaterial).wireframe) : false,
          color: std.color ? std.color.clone() : null,
          emissive: std.emissive ? std.emissive.clone() : null,
          emissiveIntensity: typeof std.emissiveIntensity === 'number' ? std.emissiveIntensity : 0,
          opacity: next.opacity,
          transparent: next.transparent,
        };
        return next;
      });
      mesh.material = Array.isArray(mesh.material) ? clonedMaterials : clonedMaterials[0];
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    onLoaded();
  }, [cloned, onLoaded]);

  useEffect(() => {
    cloned.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of materials) {
        const orig = mat.userData.__epOrig;
        const std = mat as THREE.MeshStandardMaterial;
        if (blueprintEnabled) {
          std.wireframe = true;
          if (std.color) std.color.set(BLUEPRINT_WIRE_COLOR);
          std.transparent = true;
          std.opacity = 0.65;
        } else if (orig) {
          std.wireframe = orig.wireframe;
          if (orig.color && std.color) std.color.copy(orig.color);
          mat.transparent = orig.transparent;
          mat.opacity = orig.opacity;
        }
        if (std.emissive) {
          if (isSelected) {
            std.emissive.set(SELECTION_EMISSIVE_COLOR);
            std.emissiveIntensity = 0.32;
          } else if (orig?.emissive) {
            std.emissive.copy(orig.emissive);
            std.emissiveIntensity = orig.emissiveIntensity;
          }
        }
        mat.needsUpdate = true;
      }
    });
  }, [cloned, blueprintEnabled, isSelected]);

  useEffect(() => () => disposeClonedMaterials(cloned), [cloned]);

  return (
    <group scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

function PreviewPbrMaterial({
  color,
  metalness = 0.55,
  roughness = 0.35,
  isSelected,
  blueprintEnabled,
  transparent = false,
  opacity = 1,
}: {
  color: string;
  metalness?: number;
  roughness?: number;
  isSelected: boolean;
  blueprintEnabled: boolean;
  transparent?: boolean;
  opacity?: number;
}) {
  if (blueprintEnabled) {
    return <meshBasicMaterial color={BLUEPRINT_WIRE_COLOR} wireframe transparent opacity={0.55} />;
  }
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={metalness}
      roughness={roughness}
      clearcoat={0.16}
      clearcoatRoughness={0.22}
      transparent={transparent || opacity < 1}
      opacity={opacity}
      envMapIntensity={1.35}
      emissive={isSelected ? SELECTION_EMISSIVE_COLOR : '#000000'}
      emissiveIntensity={isSelected ? 0.3 : 0}
    />
  );
}

function renderSpecialCatalogPart(
  objectId: string,
  comp: ComponentMetadata,
  isSelected: boolean,
  blueprintEnabled: boolean,
): ReactNode | null {
  const { id, size, color } = comp;
  const baseColor = color || '#475569';

  if (id === 'pv_cell_crystal') {
    return (
      <group>
        {Array.from({ length: 4 }).map((_, x) =>
          Array.from({ length: 3 }).map((__, y) =>
            Array.from({ length: 4 }).map((___, z) => (
              <group key={`${x}-${y}-${z}`} position={[x * 0.2 - 0.3, y * 0.2 - 0.2, z * 0.2 - 0.3]}>
                <Sphere args={[0.04, 16, 16]}>
                  <PreviewPbrMaterial color="#0284c7" metalness={0.75} roughness={0.22} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
                </Sphere>
                {x < 3 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <PreviewPbrMaterial color="#94a3b8" roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
                  </Cylinder>
                )}
                {y < 2 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0, 0.1, 0]}>
                    <PreviewPbrMaterial color="#94a3b8" roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
                  </Cylinder>
                )}
                {z < 3 && (
                  <Cylinder args={[0.01, 0.01, 0.2, 8]} position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                    <PreviewPbrMaterial color="#94a3b8" roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
                  </Cylinder>
                )}
              </group>
            )),
          ),
        )}
      </group>
    );
  }

  if (id === 'pn_junction') {
    return (
      <group>
        <Box args={[size[0], size[1] * 0.3, size[2]]} position={[0, size[1] * 0.35, 0]}>
          <PreviewPbrMaterial color="#38bdf8" roughness={0.25} metalness={0.45} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Box args={[size[0], size[1] * 0.1, size[2]]} position={[0, size[1] * 0.15, 0]}>
          <PreviewPbrMaterial color="#f59e0b" roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Box args={[size[0], size[1] * 0.6, size[2]]} position={[0, -size[1] * 0.2, 0]}>
          <PreviewPbrMaterial color="#1d4ed8" roughness={0.3} metalness={0.45} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => (
          <Box key={i} args={[0.02, 0.01, size[2]]} position={[x, size[1] * 0.5 + 0.005, 0]}>
            <PreviewPbrMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
          </Box>
        ))}
        <Box args={[size[0], 0.02, size[2]]} position={[0, -size[1] * 0.5 - 0.01, 0]}>
          <PreviewPbrMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
      </group>
    );
  }

  if (id === 'sg90_lower_casing' || id === 'sg90_upper_casing') {
    return (
      <group>
        <Box args={size}>
          <PreviewPbrMaterial color="#2563eb" roughness={0.48} metalness={0.12} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        {id === 'sg90_upper_casing' && (
          <Box args={[size[0] + 0.3, 0.05, size[2]]} position={[0, -size[1] / 2 + 0.025, 0]}>
            <PreviewPbrMaterial color="#2563eb" roughness={0.48} metalness={0.12} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
          </Box>
        )}
      </group>
    );
  }

  if (id === 'sg90_dc_motor') {
    return (
      <Cylinder args={[size[0] / 2, size[0] / 2, size[1], 24]} rotation={[0, 0, Math.PI / 2]}>
        <PreviewPbrMaterial color="#cbd5e1" metalness={0.9} roughness={0.28} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Cylinder>
    );
  }

  if (id === 'sg90_gear_train') {
    return (
      <group>
        <Cylinder args={[0.04, 0.04, 0.12, 24]} position={[0, 0.06, 0]}>
          <PreviewPbrMaterial color="#f8fafc" roughness={0.4} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Cylinder>
        <Cylinder args={[0.12, 0.12, 0.08, 24]}>
          <PreviewPbrMaterial color="#f8fafc" roughness={0.4} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Cylinder>
      </group>
    );
  }

  if (id === 'sg90_pcb') {
    return (
      <Box args={size}>
        <PreviewPbrMaterial color="#047857" roughness={0.65} metalness={0.15} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Box>
    );
  }

  if (id === 'sp_glass') {
    return (
      <Box args={size}>
        <PreviewPbrMaterial color="#38bdf8" roughness={0.1} metalness={0.1} transparent opacity={0.42} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Box>
    );
  }

  if (id === 'sp_cells') {
    return (
      <Box args={size}>
        <PreviewPbrMaterial color="#0f172a" metalness={0.7} roughness={0.2} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Box>
    );
  }

  if (id === 'sp_frame' || id === 'sp_backsheet' || id === 'sp_jbox') {
    return (
      <Box args={size}>
        <PreviewPbrMaterial color={baseColor} metalness={id === 'sp_frame' ? 0.85 : 0.15} roughness={0.35} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Box>
    );
  }

  if (id === 'heliomotion.frame') {
    return (
      <group>
        <Box args={[0.8, 0.04, 0.8]} position={[0, -size[1] / 2, 0]}>
          <PreviewPbrMaterial color="#334155" roughness={0.55} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Cylinder args={[0.15, 0.2, size[1], 32]}>
          <PreviewPbrMaterial color="#475569" metalness={0.7} roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Cylinder>
        <Torus args={[0.18, 0.04, 16, 32]} position={[0, size[1] / 2 - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <PreviewPbrMaterial color="#94a3b8" metalness={0.9} roughness={0.22} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Torus>
      </group>
    );
  }

  if (id === 'heliomotion.arduino') {
    return (
      <group>
        <Box args={size}>
          <PreviewPbrMaterial color="#044530" roughness={0.65} metalness={0.15} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Box args={[0.35, 0.04, 0.12]} position={[0.1, size[1] / 2 + 0.02, -0.1]}>
          <PreviewPbrMaterial color="#111111" roughness={0.75} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
      </group>
    );
  }

  if (id === 'heliomotion.panel') {
    return (
      <group>
        <Box args={[size[0] + 0.04, size[1], size[2] + 0.04]}>
          <PreviewPbrMaterial color="#cbd5e1" metalness={0.85} roughness={0.3} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Box args={[size[0] - 0.02, size[1] * 1.1, size[2] - 0.02]}>
          <PreviewPbrMaterial color="#0f172a" metalness={0.7} roughness={0.18} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
      </group>
    );
  }

  if (id === 'heliomotion.servo_pan' || id === 'heliomotion.servo_tilt') {
    return (
      <group>
        <Box args={size}>
          <PreviewPbrMaterial color="#2563eb" roughness={0.5} metalness={0.12} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Box>
        <Cylinder args={[0.04, 0.04, 0.12, 20]} position={[0.15, size[1] / 2 + 0.06, 0]}>
          <PreviewPbrMaterial color="#f8fafc" roughness={0.4} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Cylinder>
      </group>
    );
  }

  if (id === 'heliomotion.ldr_array') {
    return (
      <Box args={size}>
        <PreviewPbrMaterial color="#e2e8f0" roughness={0.75} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Box>
    );
  }

  if (id === 'heliomotion.wiring') {
    return (
      <group>
        {['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#1e293b'].map((wireColor, i) => (
          <Cylinder
            key={wireColor}
            args={[0.012, 0.012, size[0], 14]}
            position={[(i - 2) * 0.04, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <PreviewPbrMaterial color={wireColor} roughness={0.6} metalness={0.1} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
          </Cylinder>
        ))}
      </group>
    );
  }

  if (id === 'dna_bases') {
    return (
      <group>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[0, -size[1] / 2 + i * (size[1] / 10), 0]} rotation={[0, i * 0.5, 0]}>
            <boxGeometry args={[size[0], 0.05, 0.05]} />
            <PreviewPbrMaterial
              color={i % 2 === 0 ? '#e11d48' : '#0284c7'}
              roughness={0.35}
              metalness={0.2}
              isSelected={isSelected}
              blueprintEnabled={blueprintEnabled}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (objectId === 'hydrogen_atom' && id === 'proton_nucleus') {
    return (
      <group>
        <Sphere args={[0.24, 32, 32]}>
          <PreviewPbrMaterial color="#b91c1c" metalness={0.1} roughness={0.45} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Sphere>
        <Torus args={[1.0, 0.012, 12, 72]} rotation={[Math.PI / 2, 0, 0]}>
          <PreviewPbrMaterial color="#0284c7" metalness={0.2} roughness={0.35} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Torus>
        <Torus args={[1.45, 0.01, 12, 72]} rotation={[0, Math.PI / 2, 0]}>
          <PreviewPbrMaterial color="#3730a3" metalness={0.2} roughness={0.35} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Torus>
      </group>
    );
  }

  if (objectId === 'magnetic_field' && id === 'magnet_bar') {
    return (
      <group>
        <Cylinder args={[0.26, 0.26, 1.6, 20]} rotation={[0, 0, Math.PI / 2]}>
          <PreviewPbrMaterial color="#334155" metalness={0.65} roughness={0.35} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
        </Cylinder>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Torus key={i} args={[1.25 + i * 0.18, 0.014, 12, 64]} rotation={[Math.PI / 2, Math.PI * (i / 6), 0]}>
            <PreviewPbrMaterial color="#1d4ed8" metalness={0.2} roughness={0.4} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
          </Torus>
        ))}
      </group>
    );
  }

  return null;
}

function CatalogComponentMesh({
  comp,
  objectId,
  isSelected,
  blueprintEnabled,
  onAssetLoaded,
  onAssetError,
}: {
  comp: ComponentMetadata;
  objectId: string;
  isSelected: boolean;
  blueprintEnabled: boolean;
  onAssetLoaded: () => void;
  onAssetError: () => void;
}) {
  const { id, shape, size, color, assetPath, assetScale, cadAssetPath } = comp;

  if (cadAssetPath && CAD_URL_PATTERN.test(cadAssetPath)) {
    return (
      <AssetErrorBoundary onError={onAssetError}>
        <CadAssetRenderer
          url={cadAssetPath}
          scale={assetScale || 1}
          blueprintEnabled={blueprintEnabled}
          isSelected={isSelected}
          lodTier="HIGH"
        />
      </AssetErrorBoundary>
    );
  }

  if (assetPath && GLTF_URL_PATTERN.test(assetPath)) {
    return (
      <AssetErrorBoundary onError={onAssetError}>
        <Suspense fallback={null}>
          <GltfModelMesh
            url={assetPath}
            scale={assetScale || 1}
            isSelected={isSelected}
            blueprintEnabled={blueprintEnabled}
            onLoaded={onAssetLoaded}
          />
        </Suspense>
      </AssetErrorBoundary>
    );
  }

  if (objectId === 'v12_engine') {
    return (
      <V12UltimateCutawayPart
        partId={id}
        isSelected={isSelected}
        blueprintEnabled={blueprintEnabled}
      />
    );
  }

  const builderState = {
    isHovered: false,
    isSelected,
    xrayEnabled: false,
    blueprintEnabled,
  };

  const precision =
    renderV8PrecisionComponent(objectId, id, builderState) ??
    renderI4PrecisionComponent(objectId, id, builderState) ??
    renderTurboPrecisionComponent(objectId, id, builderState) ??
    renderDifferentialPrecisionComponent(objectId, id, builderState) ??
    renderGearboxPrecisionComponent(objectId, id, builderState) ??
    renderSuspensionPrecisionComponent(objectId, id, builderState) ??
    renderSteeringPrecisionComponent(objectId, id, builderState) ??
    renderPmsmPrecisionComponent(objectId, id, builderState) ??
    renderJetEnginePrecisionComponent(objectId, id, builderState) ??
    renderPremiumWholeModel(objectId, id, builderState) ??
    renderPremiumElectronicsWholeModel(objectId, id, builderState) ??
    renderAdvancedEngineeringModel(id, builderState);

  if (precision) return <>{precision}</>;

  if (id === 'v12.engine_block') return <EngineBlockAssembly {...builderState} />;
  if (id === 'v12.piston_left_bank') return <PistonAssemblyBank bank="left" {...builderState} />;
  if (id === 'v12.piston_right_bank') return <PistonAssemblyBank bank="right" {...builderState} />;
  if (id === 'v12.connecting_rods') return <ConnectingRodsAssembly {...builderState} />;
  if (id === 'v12.crankshaft') return <CrankshaftAssembly {...builderState} />;
  if (id === 'v12.valvetrain') return <ValvetrainAssembly {...builderState} />;
  if (id === 'v12.intake_plenum') return <IntakePlenum {...builderState} />;
  if (id === 'v12.exhaust_manifold') return <ExhaustManifold {...builderState} />;
  if (id === 'v12.cooling_system') return <CoolingSystem {...builderState} />;
  if (id === 'v12.lubrication_system') return <LubricationSystem {...builderState} />;
  if (id === 'v12.electronics_sensors') return <ElectronicsSensors {...builderState} />;

  const special = renderSpecialCatalogPart(objectId, comp, isSelected, blueprintEnabled);
  if (special) return <>{special}</>;

  const cachedGeom = ModelRegistry.getGeometry(objectId, id);
  if (cachedGeom) {
    const hasVertexColors = Boolean(cachedGeom.attributes.color);
    const pbr = (cachedGeom.userData as { pbr?: Record<string, any> } | undefined)?.pbr;
    const doubleSided = Boolean((cachedGeom.userData as { doubleSided?: boolean } | undefined)?.doubleSided);
    return (
      <mesh geometry={cachedGeom} castShadow receiveShadow>
        {blueprintEnabled ? (
          <meshBasicMaterial
            color={BLUEPRINT_WIRE_COLOR}
            wireframe
            transparent
            opacity={0.55}
            side={doubleSided ? THREE.DoubleSide : THREE.FrontSide}
          />
        ) : (
          <meshPhysicalMaterial
            vertexColors={hasVertexColors}
            color={hasVertexColors ? '#ffffff' : color || '#475569'}
            roughness={pbr?.roughness ?? 0.34}
            metalness={pbr?.metalness ?? 0.25}
            clearcoat={pbr?.clearcoat ?? 0.16}
            clearcoatRoughness={pbr?.clearcoatRoughness ?? 0.25}
            sheen={pbr?.sheen ?? 0}
            sheenRoughness={0.55}
            emissive={isSelected ? SELECTION_EMISSIVE_COLOR : (pbr?.emissive ?? '#000000')}
            emissiveIntensity={isSelected ? 0.28 : (pbr?.emissiveIntensity ?? 0)}
            envMapIntensity={1.25}
            side={doubleSided ? THREE.DoubleSide : THREE.FrontSide}
          />
        )}
      </mesh>
    );
  }

  const baseColor = color || '#475569';
  const edgeRadius = Math.max(0.006, Math.min(size[0], size[1], size[2]) * 0.08);

  if (shape === 'sphere') {
    return (
      <Sphere args={[size[0] / 2, 40, 28]} castShadow receiveShadow>
        <PreviewPbrMaterial color={baseColor} metalness={0.35} roughness={0.38} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Sphere>
    );
  }
  if (shape === 'cylinder') {
    return (
      <Cylinder args={[size[0] / 2, size[1] / 2, size[2], 40]} castShadow receiveShadow>
        <PreviewPbrMaterial color={baseColor} metalness={0.55} roughness={0.34} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Cylinder>
    );
  }
  if (shape === 'torus') {
    return (
      <Torus args={[size[0] / 2, Math.max(0.03, size[1] / 6), 20, 64]} castShadow receiveShadow>
        <PreviewPbrMaterial color={baseColor} metalness={0.55} roughness={0.34} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
      </Torus>
    );
  }

  return (
    <RoundedBox args={size} radius={edgeRadius} smoothness={4} castShadow receiveShadow>
      <PreviewPbrMaterial color={baseColor} metalness={0.45} roughness={0.38} isSelected={isSelected} blueprintEnabled={blueprintEnabled} />
    </RoundedBox>
  );
}

function ScientificSceneContent({
  scientificModel,
  exploded,
  selectedPartId,
  onSelectPart,
}: {
  scientificModel: ScientificSystemModel;
  exploded: boolean;
  selectedPartId: string | null;
  onSelectPart: (part: SelectedPartInfo | null) => void;
}) {
  const { invalidate } = useThree();
  const isHumanAnatomy = scientificModel.id === 'human_anatomy_scientific';

  const rootComponents = useMemo(() => {
    const all = Object.values(scientificModel.components).filter((c) => c && c.parentId === null);
    if (!isHumanAnatomy) return all;
    return all.filter((c) => c.id.startsWith('body_'));
  }, [scientificModel, isHumanAnatomy]);

  const emptySet = useMemo(() => new Set<string>(), []);
  const emptyVars = useMemo(() => ({}), []);

  useEffect(() => {
    invalidate();
  }, [invalidate, exploded, selectedPartId, scientificModel.id]);

  const handleSelect = useCallback(
    (compId: string | null) => {
      if (!compId) {
        onSelectPart(null);
        return;
      }
      const comp = scientificModel.components[compId];
      if (!comp) return;
      onSelectPart({
        id: comp.id,
        name: comp.name,
        detail: comp.scientificName || comp.category,
      });
    },
    [scientificModel, onSelectPart],
  );

  return (
    <group>
      {rootComponents.map((comp) => (
        <HierarchicalComponentRenderer
          key={comp.id}
          component={comp}
          allComponents={scientificModel.components}
          explosionFactor={exploded ? 0.85 : 0}
          selectedComponentId={selectedPartId}
          highlightedDriverIds={emptySet}
          highlightedDrivenIds={emptySet}
          isolatedSubsystemId={null}
          hiddenComponentIds={emptySet}
          onSelectComponent={handleSelect}
          simulationVariables={emptyVars}
        />
      ))}
    </group>
  );
}

function SectionAndBlueprintApplier({
  rootRef,
  sectionEnabled,
  blueprintEnabled,
  scientificBlueprintOverride,
  selectedPartId,
  epoch,
}: {
  rootRef: React.RefObject<THREE.Group | null>;
  sectionEnabled: boolean;
  blueprintEnabled: boolean;
  scientificBlueprintOverride: boolean;
  selectedPartId: string | null;
  epoch: number;
}) {
  const { invalidate } = useThree();
  const savedStateRef = useRef<
    Map<
      THREE.Material,
      {
        clippingPlanes: THREE.Plane[] | null;
        clipShadows: boolean;
        side: THREE.Side;
        wireframe: boolean;
        colorHex: number | null;
        opacity: number;
        transparent: boolean;
      }
    >
  >(new Map());

  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const saved = savedStateRef.current;

    if (sectionEnabled) {
      root.updateWorldMatrix(true, true);
      const bounds = new THREE.Box3().setFromObject(root);
      const center = bounds.isEmpty() ? new THREE.Vector3() : bounds.getCenter(new THREE.Vector3());
      clipPlane.set(new THREE.Vector3(0, -1, 0), center.y + 0.02);
    }

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

      for (const mat of mats) {
        if (!saved.has(mat)) {
          const basic = mat as THREE.MeshBasicMaterial;
          saved.set(mat, {
            clippingPlanes: mat.clippingPlanes ? [...mat.clippingPlanes] : null,
            clipShadows: mat.clipShadows,
            side: mat.side,
            wireframe: 'wireframe' in mat ? Boolean(basic.wireframe) : false,
            colorHex: basic.color ? basic.color.getHex() : null,
            opacity: mat.opacity,
            transparent: mat.transparent,
          });
        }
        const orig = saved.get(mat)!;

        if (sectionEnabled) {
          mat.clippingPlanes = [clipPlane];
          mat.clipShadows = true;
          mat.side = THREE.DoubleSide;
        } else {
          mat.clippingPlanes = orig.clippingPlanes;
          mat.clipShadows = orig.clipShadows;
          mat.side = orig.side;
        }

        if (scientificBlueprintOverride) {
          const basic = mat as THREE.MeshBasicMaterial;
          if (blueprintEnabled) {
            if ('wireframe' in mat) basic.wireframe = true;
            if (basic.color) basic.color.set(BLUEPRINT_WIRE_COLOR);
            mat.transparent = true;
            mat.opacity = 0.6;
          } else {
            if ('wireframe' in mat) basic.wireframe = orig.wireframe;
            if (orig.colorHex !== null && basic.color) basic.color.setHex(orig.colorHex);
            mat.transparent = orig.transparent;
            mat.opacity = orig.opacity;
          }
        }

        mat.needsUpdate = true;
      }
    });

    invalidate();

    return () => {
      for (const [mat, orig] of saved.entries()) {
        mat.clippingPlanes = orig.clippingPlanes;
        mat.clipShadows = orig.clipShadows;
        mat.side = orig.side;
        if (scientificBlueprintOverride) {
          const basic = mat as THREE.MeshBasicMaterial;
          if ('wireframe' in mat) basic.wireframe = orig.wireframe;
          if (orig.colorHex !== null && basic.color) basic.color.setHex(orig.colorHex);
          mat.transparent = orig.transparent;
          mat.opacity = orig.opacity;
        }
        mat.needsUpdate = true;
      }
      saved.clear();
    };
  }, [rootRef, sectionEnabled, blueprintEnabled, scientificBlueprintOverride, selectedPartId, clipPlane, epoch, invalidate]);

  return null;
}

function FitBoundsCamera({
  rootRef,
  controlsRef,
  modelKey,
  exploded,
  fitEpoch,
  resetSignal,
  rotateSignal,
  zoomSignal,
}: {
  rootRef: React.RefObject<THREE.Group | null>;
  controlsRef: React.RefObject<ComponentRef<typeof OrbitControls> | null>;
  modelKey: string;
  exploded: boolean;
  fitEpoch: number;
  resetSignal: number;
  rotateSignal: { seq: number; deltaRad: number };
  zoomSignal: { seq: number; factor: number };
}) {
  const { camera, size, invalidate } = useThree();
  const fittedCenterRef = useRef(new THREE.Vector3());

  const fitToBounds = useCallback(() => {
    const root = rootRef.current;
    const controls = controlsRef.current;
    if (!root || !controls) return false;
    if (size.width <= 0 || size.height <= 0) return false;

    root.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(root);
    if (box.isEmpty()) return false;

    const boxSize = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z);
    if (!Number.isFinite(maxDim) || maxDim <= 0.0001) return false;

    const center = box.getCenter(new THREE.Vector3());
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 0.12);
    fittedCenterRef.current.copy(center);

    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.25, size.width / size.height);
    const halfV = Math.tan(THREE.MathUtils.degToRad((persp.fov || 36) / 2));
    const halfH = halfV * aspect;
    const fill = 0.91;
    const distance = Math.max((radius / fill) / halfV, (radius / fill) / halfH);

    persp.near = Math.max(0.01, distance * 0.02);
    persp.far = Math.max(120, distance * 14);
    persp.updateProjectionMatrix();

    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(DEFAULT_VIEW_DIR, distance);
    controls.minDistance = Math.max(0.15, radius * 0.55);
    controls.maxDistance = Math.max(6, distance * 4);
    controls.update();
    controls.saveState();
    invalidate();
    return true;
  }, [rootRef, controlsRef, camera, size.width, size.height, invalidate]);

  useLayoutEffect(() => {
    let rafId = 0;
    if (!fitToBounds()) {
      rafId = requestAnimationFrame(() => {
        fitToBounds();
      });
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [fitToBounds, modelKey, exploded, fitEpoch]);

  useEffect(() => {
    if (resetSignal > 0) {
      fitToBounds();
    }
  }, [resetSignal, fitToBounds]);

  useEffect(() => {
    if (rotateSignal.seq === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotateSignal.deltaRad);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    invalidate();
  }, [rotateSignal, camera, controlsRef, invalidate]);

  useEffect(() => {
    if (zoomSignal.seq === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    if (currentDist <= 0.0001) return;
    const nextDist = THREE.MathUtils.clamp(
      currentDist * zoomSignal.factor,
      controls.minDistance || 0.2,
      controls.maxDistance || 40,
    );
    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    invalidate();
  }, [zoomSignal, camera, controlsRef, invalidate]);

  return null;
}

function HonestFallback({
  eyebrow,
  title,
  message,
}: {
  eyebrow: string;
  title: string;
  message: string;
}) {
  return (
    <div className="ep-fallback" role="region" aria-label={title}>
      <div className="ep-fallback-card">
        <span className="ep-fallback-eyebrow">
          <AlertTriangle size={13} aria-hidden="true" />
          {eyebrow}
        </span>
        <p className="ep-fallback-title">{title}</p>
        <p className="ep-fallback-copy">{message}</p>
      </div>
    </div>
  );
}

export function EngineeringPreview({ id }: { id: string }) {
  const model: ObjectMetadata | undefined = useMemo(
    () => SPATIAL_LIBRARY[id] ?? ModelRegistry.getSpatialObject(id),
    [id],
  );
  const scientificModel = useMemo(
    () => (model ? ScientificModelRegistry.getModel(model.id) : undefined),
    [model],
  );

  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [blueprint, setBlueprint] = useState(false);
  const [section, setSection] = useState(false);
  const [selectedPart, setSelectedPart] = useState<SelectedPartInfo | null>(null);
  const [fitEpoch, setFitEpoch] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [rotateSignal, setRotateSignal] = useState({ seq: 0, deltaRad: 0 });
  const [zoomSignal, setZoomSignal] = useState({ seq: 0, factor: 1 });

  const modelRootRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setAssetError(false);
    setContextLost(false);
    setCanvasFailed(false);
    setExploded(false);
    setBlueprint(false);
    setSection(false);
    setSelectedPart(null);
    setFitEpoch((n) => n + 1);
  }, [id]);

  useEffect(() => {
    if (!canvasEl) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
      setFitEpoch((n) => n + 1);
    };
    canvasEl.addEventListener('webglcontextlost', onLost);
    canvasEl.addEventListener('webglcontextrestored', onRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onLost);
      canvasEl.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [canvasEl]);

  const visibleComponents = useMemo(() => {
    if (!model || !Array.isArray(model.components)) return [];
    const visibleIds = resolveVisibleComponentIds(model, [], null);
    return model.components.filter((c) => visibleIds.has(c.id));
  }, [model]);

  const hasRenderableCatalogGeometry = useMemo(() => {
    if (!model) return false;
    if (model.modelStatus === 'UNAVAILABLE' || model.modelStatus === 'AWAITING_ASSET') return false;
    if (scientificModel) return Object.keys(scientificModel.components).length > 0;
    if (visibleComponents.length > 0) return true;
    if (model.assetPath && GLTF_URL_PATTERN.test(model.assetPath)) return true;
    if (model.cadAssetPath && CAD_URL_PATTERN.test(model.cadAssetPath)) return true;
    return false;
  }, [model, scientificModel, visibleComponents]);

  const supportsExplode = useMemo(() => {
    if (!model || model.capabilities?.explode === false) return false;
    if (scientificModel) {
      if (scientificModel.id === 'human_anatomy_scientific') return false;
      return Object.values(scientificModel.components).some((c) => hasNonZeroOffset(c.geometry.explodedOffset));
    }
    if (visibleComponents.length <= 1) return false;
    return visibleComponents.some((c) => hasNonZeroOffset(c.explodedOffset));
  }, [model, scientificModel, visibleComponents]);

  const supportsBlueprint = useMemo(() => {
    if (!model) return false;
    return model.capabilities?.blueprint !== false;
  }, [model]);

  const supportsSection = useMemo(() => {
    if (!model) return false;
    if (model.capabilities?.sectionPlane === false) return false;
    if (model.capabilities?.interiorGeometry === false) return false;
    if (ABSTRACT_PARTICLE_IDS.has(model.id)) return false;
    return true;
  }, [model]);

  const handleAssetLoaded = useCallback(() => {
    setFitEpoch((n) => n + 1);
  }, []);

  const handleAssetError = useCallback(() => {
    setAssetError(true);
  }, []);

  const handlePartClick = useCallback((event: ThreeEvent<MouseEvent>, comp: ComponentMetadata) => {
    if (event.delta >= 5) return;
    event.stopPropagation();
    setSelectedPart((prev) =>
      prev?.id === comp.id
        ? null
        : {
            id: comp.id,
            name: comp.name,
            detail: comp.engineeringDetails?.material || comp.category || comp.description,
          },
    );
  }, []);

  const handleRotate = useCallback((deltaRad: number) => {
    setRotateSignal((prev) => ({ seq: prev.seq + 1, deltaRad }));
  }, []);

  const handleZoom = useCallback((factor: number) => {
    setZoomSignal((prev) => ({ seq: prev.seq + 1, factor }));
  }, []);

  const handleReset = useCallback(() => {
    setExploded(false);
    setBlueprint(false);
    setSection(false);
    setSelectedPart(null);
    setResetSignal((n) => n + 1);
  }, []);

  if (!model) {
    return (
      <div className="ep-root">
        <HonestFallback
          eyebrow="Catalog unavailable"
          title="Model not found"
          message={`No catalog entry matches "${id}". Select an available engineering model to inspect.`}
        />
      </div>
    );
  }

  if (!hasRenderableCatalogGeometry || assetError) {
    return (
      <div className="ep-root">
        <HonestFallback
          eyebrow={model.modelStatus === 'AWAITING_ASSET' ? 'Asset pending' : 'Geometry unavailable'}
          title={model.name}
          message={
            assetError
              ? 'The 3D asset for this model failed to load from the local catalog.'
              : 'This catalog entry does not currently include verified 3D geometry.'
          }
        />
      </div>
    );
  }

  if (!webglSupported || contextLost || canvasFailed) {
    return (
      <div className="ep-root">
        <HonestFallback
          eyebrow="3D preview unavailable"
          title={model.name}
          message={
            contextLost
              ? 'WebGL rendering context was lost. Reload or reset the viewport when graphics resources are free.'
              : 'Interactive 3D preview requires WebGL support in this browser.'
          }
        />
      </div>
    );
  }

  const webglFallbackNode = (
    <HonestFallback
      eyebrow="3D preview unavailable"
      title={model.name}
      message="Interactive 3D preview could not initialize WebGL in this browser."
    />
  );

  return (
    <div className="ep-root" data-model-id={model.id}>
      <div className="ep-viewport" role="region" aria-label={`Interactive 3D preview of ${model.name}`}>
        <CanvasErrorBoundary fallback={webglFallbackNode} onError={() => setCanvasFailed(true)}>
          <Canvas
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{ position: [2.8, 1.8, 3.6], fov: 36 }}
            gl={{ alpha: true, antialias: true, localClippingEnabled: true, powerPreference: 'high-performance' }}
            fallback={webglFallbackNode}
            onPointerMissed={() => setSelectedPart(null)}
            onCreated={({ gl }) => {
              setCanvasEl(gl.domElement);
            }}
          >
            <OfflineStudioEnvironment intensity={0.95} />
            <hemisphereLight args={['#f8fafc', '#64748b', 0.85]} />
            <directionalLight position={[4.5, 6.5, 5.2]} color="#fffaf2" intensity={1.75} />
            <directionalLight position={[-4.5, 3.2, -3.6]} color="#dbeafe" intensity={0.95} />
            {model.id === 'v8_engine' && <V8StudioLightRig />}

            <group key={model.id} ref={modelRootRef}>
              {scientificModel ? (
                <ScientificSceneContent
                  scientificModel={scientificModel}
                  exploded={exploded}
                  selectedPartId={selectedPart?.id ?? null}
                  onSelectPart={setSelectedPart}
                />
              ) : (
                visibleComponents.map((comp) => {
                  const pos = resolveExplodedPosition(
                    comp.position,
                    comp.explodedOffset || [0, 0, 0],
                    exploded ? 1 : 0,
                    comp.explosionStage ?? 0,
                  );
                  const rot = (comp.rotation || [0, 0, 0]) as [number, number, number];
                  return (
                    <group
                      key={comp.id}
                      position={pos}
                      rotation={rot}
                      onClick={(e) => handlePartClick(e, comp)}
                    >
                      <CatalogComponentMesh
                        comp={comp}
                        objectId={model.id}
                        isSelected={selectedPart?.id === comp.id}
                        blueprintEnabled={blueprint}
                        onAssetLoaded={handleAssetLoaded}
                        onAssetError={handleAssetError}
                      />
                    </group>
                  );
                })
              )}
            </group>

            <SectionAndBlueprintApplier
              rootRef={modelRootRef}
              sectionEnabled={section}
              blueprintEnabled={blueprint}
              scientificBlueprintOverride={Boolean(scientificModel)}
              selectedPartId={selectedPart?.id ?? null}
              epoch={fitEpoch}
            />

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enableDamping={false}
              enablePan={false}
              enableZoom
              enableRotate
            />

            <FitBoundsCamera
              rootRef={modelRootRef}
              controlsRef={controlsRef}
              modelKey={model.id}
              exploded={exploded}
              fitEpoch={fitEpoch}
              resetSignal={resetSignal}
              rotateSignal={rotateSignal}
              zoomSignal={zoomSignal}
            />
          </Canvas>
        </CanvasErrorBoundary>

        {selectedPart && (
          <div className="ep-caption" role="status" aria-live="polite">
            <div className="ep-caption-text">
              <span className="ep-caption-title">{selectedPart.name}</span>
              {selectedPart.detail && <span className="ep-caption-detail">{selectedPart.detail}</span>}
            </div>
            <button
              type="button"
              className="ep-caption-clear"
              aria-label="Clear selected part"
              title="Clear selection"
              onClick={() => setSelectedPart(null)}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="ep-toolbar" role="toolbar" aria-label={`3D preview controls for ${model.name}`}>
        <div className="ep-group">
          <button
            type="button"
            className="ep-btn ep-btn-icon"
            aria-label="Rotate left"
            title="Rotate left"
            onClick={() => handleRotate(-Math.PI / 6)}
          >
            <RotateCcw aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ep-btn ep-btn-icon"
            aria-label="Rotate right"
            title="Rotate right"
            onClick={() => handleRotate(Math.PI / 6)}
          >
            <RotateCw aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ep-btn ep-btn-icon"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={() => handleZoom(0.82)}
          >
            <ZoomIn aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ep-btn ep-btn-icon"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={() => handleZoom(1.22)}
          >
            <ZoomOut aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ep-btn ep-btn-icon"
            aria-label="Reset view"
            title="Reset view"
            onClick={handleReset}
          >
            <RefreshCw aria-hidden="true" />
          </button>
        </div>

        {(supportsExplode || supportsBlueprint || supportsSection) && (
          <div className="ep-group">
            {supportsExplode && (
              <button
                type="button"
                className="ep-btn"
                aria-pressed={exploded}
                aria-label={exploded ? 'Switch to assembled view' : 'Switch to exploded view'}
                onClick={() => setExploded((prev) => !prev)}
              >
                <Layers aria-hidden="true" />
                <span>{exploded ? 'Assembled' : 'Explode'}</span>
              </button>
            )}
            {supportsBlueprint && (
              <button
                type="button"
                className="ep-btn"
                aria-pressed={blueprint}
                aria-label="Toggle blueprint wireframe"
                onClick={() => setBlueprint((prev) => !prev)}
              >
                <BoxIcon aria-hidden="true" />
                <span>Blueprint</span>
              </button>
            )}
            {supportsSection && (
              <button
                type="button"
                className="ep-btn"
                aria-pressed={section}
                aria-label="Toggle section cut"
                onClick={() => setSection((prev) => !prev)}
              >
                <Scissors aria-hidden="true" />
                <span>Section</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
