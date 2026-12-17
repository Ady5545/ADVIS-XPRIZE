import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Line, OrbitControls, TransformControls } from '@react-three/drei';
import {
  Minimize2, Move3D, Rotate3D, Scaling, Download, RotateCcw,
  Pencil, Eye, EyeOff, Palette, ChevronDown, ChevronUp, Check, Trash2, Crosshair, Undo2, Copy, Ruler, BookOpen, ScanEye, MessageCircle, Sparkles,
} from 'lucide-react';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import * as THREE from 'three';
import type { CadAIModelEvidenceContext, CadMeshData, CadModelComponent, CadModelData } from './CadTypes';
import { inspectCad, type CadGuideEvent } from './cadGuide';
import { resolveCadExplosionOffset, type CadVector3 } from './CadExplosionMath';
import { buildCadPartsCatalogue, identifyCadComponent, serialiseCadPartsCatalogueCsv, type CadPartsCatalogueRow } from './CadComponentCatalog';
import { measureCadAngle, measureCadDistance, type CadPoint3 } from './CadMeasurement';

type TransformMode = 'translate' | 'rotate' | 'scale';
type CadMeasurementMode = 'distance' | 'angle';

interface CadMeasurementRecord {
  id: number;
  kind: CadMeasurementMode;
  value: number;
  units: 'viewer units' | 'degrees';
  points: CadPoint3[];
  componentIds: string[];
  componentNames: string[];
}

const DEFAULT_PART_COLOR = '#cbd5e1';

function requestAdvisAboutCad(prompt: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('advis:cad-ask-message', { detail: { prompt } }));
}

function meshBounds(mesh: CadMeshData) {
  const positions = mesh.positions;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let index = 0; index + 2 < positions.length; index += 3) {
    const x = positions[index];
    const y = positions[index + 1];
    const z = positions[index + 2];
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
    maxZ = Math.max(maxZ, z);
  }
  if (![minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite)) return new THREE.Box3();
  return new THREE.Box3(
    new THREE.Vector3(minX, minY, minZ),
    new THREE.Vector3(maxX, maxY, maxZ),
  );
}

function makeGeometry(mesh: CadMeshData, center: THREE.Vector3, scale: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  if (mesh.normals?.length) geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
  if (mesh.uvs?.length) geometry.setAttribute('uv', new THREE.BufferAttribute(mesh.uvs, 2));
  else if (mesh.primitive !== 'points') geometry.computeVertexNormals();
  if (mesh.indices?.length) geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.scale(scale, scale, scale);
  geometry.computeBoundingSphere();
  return geometry;
}

function CadPart({
  component,
  explosionOffset,
  center,
  scale,
  color,
  wireframe,
  sectionEnabled,
  sectionOffset,
  sectionAxis,
  xrayEnabled,
  measurementMode,
  selected,
  visible,
  displayName,
  componentRefs,
  onSelect,
  onMeasurePoint,
}: {
  component: CadModelComponent;
  explosionOffset: CadVector3;
  center: THREE.Vector3;
  scale: number;
  color: string;
  wireframe: boolean;
  sectionEnabled: boolean;
  sectionOffset: number;
  sectionAxis: 'x' | 'y' | 'z';
  xrayEnabled: boolean;
  measurementMode: CadMeasurementMode | null;
  selected: boolean;
  visible: boolean;
  displayName: string;
  componentRefs: React.MutableRefObject<Map<string, THREE.Group>>;
  onSelect: (id: string) => void;
  onMeasurePoint: (point: CadPoint3, componentId: string) => void;
}) {
  const geometry = useMemo(
    () => makeGeometry(component.mesh, center, scale),
    [component, center, scale],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const clippingPlane = useMemo(() => {
    const normal = new THREE.Vector3(
      sectionAxis === 'x' ? 1 : 0,
      sectionAxis === 'y' ? 1 : 0,
      sectionAxis === 'z' ? 1 : 0,
    );
    return new THREE.Plane(normal, sectionOffset);
  }, [sectionAxis, sectionOffset]);

  const displayMaterial = useMemo(() => {
    const cloneOne = (source?: THREE.Material) => {
      const material = source?.clone() ?? new THREE.MeshStandardMaterial({ metalness: 0.62, roughness: 0.28 });
      if ('color' in material) (material as THREE.MeshStandardMaterial).color.set(color);
      if (material instanceof THREE.MeshStandardMaterial) {
        material.wireframe = wireframe;
        material.side = THREE.DoubleSide;
        material.clippingPlanes = sectionEnabled ? [clippingPlane] : [];
        material.clipShadows = sectionEnabled;
        if (xrayEnabled) {
          material.transparent = true;
          material.opacity = Math.min(material.opacity, 0.22);
          material.depthWrite = false;
        }
        material.emissive.set(selected ? color : '#000000');
        material.emissiveIntensity = selected ? 0.12 : 0;
      }
      return material;
    };
    return Array.isArray(component.material) ? component.material.map(cloneOne) : cloneOne(component.material);
  }, [component.material, color, wireframe, sectionEnabled, clippingPlane, selected, xrayEnabled]);
  useEffect(() => () => {
    (Array.isArray(displayMaterial) ? displayMaterial : [displayMaterial]).forEach((material) => material.dispose());
  }, [displayMaterial]);

  return (
    <group position={explosionOffset}>
      <group
        ref={(node) => {
          if (node) componentRefs.current.set(component.id, node);
          else componentRefs.current.delete(component.id);
        }}
        visible={visible}
        name={displayName}
      >
        {component.mesh.primitive === 'points' ? (
          <points
            geometry={geometry}
            onClick={(event) => {
              event.stopPropagation();
              if (measurementMode) onMeasurePoint([event.point.x, event.point.y, event.point.z], component.id);
              else onSelect(component.id);
            }}
          >
            <pointsMaterial color={color} size={0.025} sizeAttenuation transparent={xrayEnabled} opacity={xrayEnabled ? 0.24 : 1} />
          </points>
        ) : (
          <mesh
            geometry={geometry}
            onClick={(event) => {
              event.stopPropagation();
              if (measurementMode) onMeasurePoint([event.point.x, event.point.y, event.point.z], component.id);
              else onSelect(component.id);
            }}
          >
            <primitive object={displayMaterial} attach="material" />
          </mesh>
        )}
      </group>
    </group>
  );
}

function ModelScene({
  model,
  components,
  colors,
  selectedId,
  onSelect,
  sectionEnabled,
  sectionOffset,
  sectionAxis,
  xrayEnabled,
  measurementMode,
  measurementDraft,
  measurementRecords,
  onMeasurePoint,
  editing,
  mode,
  wireframe,
  gridVisible,
  groupRef,
  componentRefs,
  hiddenIds,
  deletedIds,
  isolateId,
  partNames,
  syncTransformDraft,
  explosionFactor,
  orbitControlsRef,
}: {
  model: CadModelData;
  components: CadModelComponent[];
  colors: Record<string, string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  sectionEnabled: boolean;
  sectionOffset: number;
  sectionAxis: 'x' | 'y' | 'z';
  xrayEnabled: boolean;
  measurementMode: CadMeasurementMode | null;
  measurementDraft: Array<{ point: CadPoint3; componentId: string }>;
  measurementRecords: CadMeasurementRecord[];
  onMeasurePoint: (point: CadPoint3, componentId: string) => void;
  editing: boolean;
  mode: TransformMode;
  wireframe: boolean;
  gridVisible: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
  componentRefs: React.MutableRefObject<Map<string, THREE.Group>>;
  hiddenIds: string[];
  deletedIds: string[];
  isolateId: string | null;
  partNames: Record<string, string>;
  syncTransformDraft: () => void;
  explosionFactor: number;
  orbitControlsRef: React.MutableRefObject<any>;
}) {
  const hiddenIdSet = useMemo(() => new Set(hiddenIds), [hiddenIds]);
  const deletedIdSet = useMemo(() => new Set(deletedIds), [deletedIds]);
  const bounds = useMemo(() => meshBounds(model.mesh), [model.mesh]);
  const center = useMemo(() => bounds.getCenter(new THREE.Vector3()), [bounds]);
  const radius = useMemo(() => {
    const sphere = new THREE.Sphere();
    bounds.getBoundingSphere(sphere);
    return sphere.radius || 1;
  }, [bounds]);
  const scale = 1.8 / radius;
  const componentCenters = useMemo(
    () => components.map((component) => meshBounds(component.mesh).getCenter(new THREE.Vector3())),
    [components],
  );
  const explosionOffsets = useMemo(() => new Map(components.map((component, index) => {
    const partCenter = componentCenters[index];
    const offset = resolveCadExplosionOffset(
      [partCenter.x, partCenter.y, partCenter.z],
      [center.x, center.y, center.z],
      radius * scale * 0.55,
      index,
      components.length,
      explosionFactor,
    );
    return [component.id, offset] as const;
  })), [components, componentCenters, center, radius, scale, explosionFactor]);
  const selectedObject = selectedId ? componentRefs.current.get(selectedId) : undefined;

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} />
      <directionalLight position={[-4, 2, -2]} intensity={0.65} />
      <OfflineStudioEnvironment />
      <group ref={groupRef}>
          {components.filter((component) => !deletedIdSet.has(component.id)).map((component) => (
            <CadPart
              key={component.id}
              component={component}
              explosionOffset={explosionOffsets.get(component.id) ?? [0, 0, 0]}
              center={center}
              scale={scale}
              color={colors[component.id] || component.color || DEFAULT_PART_COLOR}
              wireframe={wireframe}
              sectionEnabled={sectionEnabled}
              sectionOffset={sectionOffset}
              sectionAxis={sectionAxis}
              xrayEnabled={xrayEnabled}
              measurementMode={measurementMode}
              selected={selectedId === component.id}
              visible={!hiddenIdSet.has(component.id) && (!isolateId || isolateId === component.id)}
              displayName={partNames[component.id] || component.name}
              componentRefs={componentRefs}
              onSelect={onSelect}
              onMeasurePoint={onMeasurePoint}
            />
          ))}
        </group>
      {editing && selectedObject && <TransformControls object={selectedObject} mode={mode} size={0.8} onMouseUp={syncTransformDraft} />}
      {measurementDraft.map((entry, index) => (
        <mesh key={'draft-' + index} position={entry.point}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color="#22d3ee" depthTest={false} />
        </mesh>
      ))}
      {measurementRecords.map((record) => (
        <group key={'measurement-' + record.id}>
          {record.points.map((point, index) => (
            <mesh key={index} position={point}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshBasicMaterial color="#22d3ee" depthTest={false} />
            </mesh>
          ))}
          {record.kind === 'distance' ? (
            <Line points={record.points} color="#22d3ee" lineWidth={2} />
          ) : (
            <>
              <Line points={[record.points[0], record.points[1]]} color="#22d3ee" lineWidth={2} />
              <Line points={[record.points[1], record.points[2]]} color="#22d3ee" lineWidth={2} />
            </>
          )}
        </group>
      ))}
      {gridVisible && <gridHelper args={[6, 24, '#28547a', '#17324b']} position={[0, -1.0, 0]} />}
      <OrbitControls
        ref={orbitControlsRef}
        makeDefault
        enabled={!editing}
        enableDamping
        dampingFactor={0.08}
        zoomSpeed={2.2}
        minDistance={Math.max(radius * scale * 0.02, 0.025)}
        maxDistance={Math.max(radius * scale * 18, 20)}
      />
    </>
  );
}

function CanvasCameraZoom({ request, resetRequest, controlsRef }: { request: number; resetRequest: number; controlsRef: React.MutableRefObject<any> }) {
  const { camera, invalidate } = useThree();
  const previousRequest = useRef(request);
  const previousResetRequest = useRef(resetRequest);
  useEffect(() => {
    if (resetRequest !== previousResetRequest.current) {
      previousResetRequest.current = resetRequest;
      camera.position.set(4.8, 3.8, 5.6);
      controlsRef.current?.target?.set?.(0, 0, 0);
      controlsRef.current?.update?.();
      camera.updateProjectionMatrix();
      invalidate();
      previousRequest.current = request;
      return;
    }
    if (request === previousRequest.current) return;
    const zoomingIn = request > previousRequest.current;
    previousRequest.current = request;
    const target = controlsRef.current?.target?.clone?.() || new THREE.Vector3();
    const offset = camera.position.clone().sub(target);
    const distance = offset.length();
    const nextDistance = THREE.MathUtils.clamp(distance * (zoomingIn ? 0.62 : 1.6), 0.02, 500);
    if (distance > 0) offset.setLength(nextDistance);
    else offset.set(0, 0, nextDistance);
    camera.position.copy(target).add(offset);
    controlsRef.current?.update?.();
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, controlsRef, invalidate, request]);
  return null;
}

function CanvasViewportSync() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    if (!size.width || !size.height) return;
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  return null;
}

export function CadModelCanvas({
  model,
  sectionEnabled = false,
  sectionOffset = 0,
  sectionAxis = 'x',
  fullscreen = false,
}: {
  model: CadModelData;
  sectionEnabled?: boolean;
  sectionOffset?: number;
  sectionAxis?: 'x' | 'y' | 'z';
  fullscreen?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [mode, setMode] = useState<TransformMode>('translate');
  const [wireframe, setWireframe] = useState(false);
  const [gridVisible, setGridVisible] = useState(true);
  const [xrayEnabled, setXrayEnabled] = useState(false);
  const [cameraZoomRequest, setCameraZoomRequest] = useState(0);
  const [cameraResetRequest, setCameraResetRequest] = useState(0);
  const [explosionFactor, setExplosionFactor] = useState(0);
  const [componentsOpen, setComponentsOpen] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [catalogueRows, setCatalogueRows] = useState<CadPartsCatalogueRow[]>([]);
  const [catalogueScrollTop, setCatalogueScrollTop] = useState(0);
  const [explorerScrollTop, setExplorerScrollTop] = useState(0);
  const [componentSearch, setComponentSearch] = useState('');
  const [selectionSuggestions, setSelectionSuggestions] = useState<Array<{ id: string; name: string; category: string }>>([]);
  const explorerViewportRef = useRef<HTMLDivElement>(null);
  const catalogueViewportRef = useRef<HTMLDivElement>(null);
  const [measurementMode, setMeasurementMode] = useState<CadMeasurementMode | null>(null);
  const [measurementDraft, setMeasurementDraft] = useState<Array<{ point: CadPoint3; componentId: string }>>([]);
  const [measurementRecords, setMeasurementRecords] = useState<CadMeasurementRecord[]>([]);
  const measurementSequence = useRef(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [colors, setColors] = useState<Record<string, string>>({});
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [lastDeletedId, setLastDeletedId] = useState<string | null>(null);
  const [isolateId, setIsolateId] = useState<string | null>(null);
  const [partNames, setPartNames] = useState<Record<string, string>>({});
  const [extraComponents, setExtraComponents] = useState<CadModelComponent[]>([]);
  const duplicateCounter = useRef(0);
  const [transformDraft, setTransformDraft] = useState({ position: [0, 0, 0], rotation: [0, 0, 0], dimensions: [0, 0, 0] });
  const componentRefs = useRef<Map<string, THREE.Group>>(new Map());
  const groupRef = useRef<THREE.Group>(null);
  const orbitControlsRef = useRef<any>(null);

  const baseComponents = useMemo<CadModelComponent[]>(() => (
    model.components?.length
      ? model.components
      : [{ id: 'whole-model', name: model.name, mesh: model.mesh, color: DEFAULT_PART_COLOR, segmentation: 'whole-mesh', confidence: 'unsplit' }]
  ), [model]);
  const components = useMemo(() => [...baseComponents, ...extraComponents], [baseComponents, extraComponents]);

  useEffect(() => {
    setColors(Object.fromEntries(baseComponents.map((part) => [part.id, part.color || DEFAULT_PART_COLOR])));
    setSelectedId(baseComponents[0]?.id ?? null);
    setComponentsOpen(false);
    setComponentSearch('');
    setEditing(false);
    setExplosionFactor(0);
    setHiddenIds([]);
    setDeletedIds([]);
    setLastDeletedId(null);
    setIsolateId(null);
    setPartNames(Object.fromEntries(baseComponents.map((part) => [part.id, part.name])));
    setExtraComponents([]);
    duplicateCounter.current = 0;
  }, [baseComponents]);

  const setCameraView = useCallback((view: string) => {
    const controls = orbitControlsRef.current;
    const camera = controls?.object as THREE.Camera | undefined;
    const target = controls?.target as THREE.Vector3 | undefined;
    if (!camera || !target || !(camera instanceof THREE.PerspectiveCamera)) return;
    const currentDistance = Math.max(camera.position.distanceTo(target), 0.05);
    const directions: Record<string, [number, number, number]> = {
      iso: [1, 0.78, 1], front: [0, 0, 1], back: [0, 0, -1],
      left: [-1, 0, 0], right: [1, 0, 0], top: [0, 1, 0], bottom: [0, -1, 0],
    };
    const direction = new THREE.Vector3(...(directions[view] || directions.iso)).normalize();
    camera.up.set(0, 1, 0);
    if (view === 'top') camera.up.set(0, 0, -1);
    if (view === 'bottom') camera.up.set(0, 0, 1);
    camera.position.copy(target).addScaledVector(direction, currentDistance);
    controls.update();
  }, []);

  const resetTransform = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.scale.set(1, 1, 1);
    setExplosionFactor(0);
    componentRefs.current.forEach((part) => {
      part.position.set(0, 0, 0);
      part.rotation.set(0, 0, 0);
      part.scale.set(1, 1, 1);
      part.updateMatrixWorld(true);
    });
    group.updateMatrixWorld(true);
  }, []);

  const deletedIdSet = useMemo(() => new Set(deletedIds), [deletedIds]);
  const hiddenIdSet = useMemo(() => new Set(hiddenIds), [hiddenIds]);
  const visibleComponents = useMemo(() => components.filter((part) => !deletedIdSet.has(part.id)), [components, deletedIdSet]);
  const componentIdentityMap = useMemo(() => new Map(components.map((part, index) => {
    const manualName = partNames[part.id] && partNames[part.id] !== part.name ? partNames[part.id] : undefined;
    return [part.id, identifyCadComponent(part, index, manualName)] as const;
  })), [components, partNames]);
  const searchTerm = componentSearch.trim().toLowerCase();
  const filteredComponents = visibleComponents.filter((part) => {
    if (!searchTerm) return true;
    const identity = componentIdentityMap.get(part.id);
    return [
      partNames[part.id] || part.name,
      identity?.sourceName,
      identity?.displayName,
      identity?.category,
      part.id,
      part.sourceHierarchy?.join(' / '),
    ].filter(Boolean).join(' ').toLowerCase().includes(searchTerm);
  });
  const explorerRowHeight = 42;
  const explorerStartIndex = Math.max(0, Math.floor(explorerScrollTop / explorerRowHeight) - 4);
  const explorerEndIndex = Math.min(filteredComponents.length, explorerStartIndex + 20);
  const explorerRows = filteredComponents.slice(explorerStartIndex, explorerEndIndex);
  const selectedExplorerIndex = filteredComponents.findIndex((part) => part.id === selectedId);
  useEffect(() => {
    if (!componentsOpen || selectedExplorerIndex < 0) return;
    const top = Math.max(0, selectedExplorerIndex * explorerRowHeight - explorerRowHeight * 4);
    setExplorerScrollTop(top);
    if (explorerViewportRef.current) explorerViewportRef.current.scrollTop = top;
  }, [componentsOpen, selectedExplorerIndex]);
  // Picking a part in the viewport changes selection only. The Component
  // Editor is an explicit tool and must stay closed until its button is used.
  const selectComponent = useCallback((id: string) => {
    setSelectedId(id);
    setSelectionSuggestions([]);
    setCatalogueOpen(false);
  }, []);
  const catalogueRowHeight = 58;
  const catalogueStartIndex = Math.max(0, Math.floor(catalogueScrollTop / catalogueRowHeight) - 3);
  const catalogueEndIndex = Math.min(catalogueRows.length, catalogueStartIndex + 18);
  const catalogueVisibleRows = catalogueRows.slice(catalogueStartIndex, catalogueEndIndex);
  const canExplode = visibleComponents.length > 1;
  const selectedComponent = visibleComponents.find((part) => part.id === selectedId) || null;
  const selectedIdentity = selectedComponent ? componentIdentityMap.get(selectedComponent.id) : undefined;
  const selectedGroup = selectedId ? componentRefs.current.get(selectedId) : undefined;
  const componentContextCandidates = useMemo(() => {
    const candidates = components.slice(0, 60).map((part, index) => {
      const identity = componentIdentityMap.get(part.id) || identifyCadComponent(part, index);
      const size = meshBounds(part.mesh).getSize(new THREE.Vector3());
      return {
        id: part.id,
        name: identity.displayName,
        sourceName: identity.sourceName,
        category: identity.category,
        identificationConfidence: identity.confidence,
        segmentation: part.segmentation,
        bounds: [size.x, size.y, size.z] as [number, number, number],
        vertices: part.mesh.vertexCount ?? Math.floor(part.mesh.positions.length / 3),
        triangles: part.mesh.triangleCount ?? Math.floor(part.mesh.indices.length / 3),
      };
    });
    if (selectedComponent && !candidates.some((candidate) => candidate.id === selectedComponent.id) && selectedIdentity) {
      candidates.push({
        id: selectedComponent.id,
        name: selectedIdentity.displayName,
        sourceName: selectedIdentity.sourceName,
        category: selectedIdentity.category,
        identificationConfidence: selectedIdentity.confidence,
        segmentation: selectedComponent.segmentation,
        bounds: (() => {
          const size = meshBounds(selectedComponent.mesh).getSize(new THREE.Vector3());
          return [size.x, size.y, size.z] as [number, number, number];
        })(),
        vertices: selectedComponent.mesh.vertexCount ?? Math.floor(selectedComponent.mesh.positions.length / 3),
        triangles: selectedComponent.mesh.triangleCount ?? Math.floor(selectedComponent.mesh.indices.length / 3),
      });
    }
    return candidates;
  }, [components, componentIdentityMap, selectedComponent, selectedIdentity]);
  const isExactCadFormat = ['STEP', 'STP', 'BREP'].includes(model.format);
  const aiModelEvidence = useMemo<CadAIModelEvidenceContext>(() => ({
    id: 'user-imported-cad-model',
    name: model.name,
    category: 'Imported CAD / 3D Model',
    description: 'A user-imported model. Component labels and geometry are available for inspection; physical functions and material properties are not verified unless supplied by the source.',
    modelKind: isExactCadFormat
      ? (components.length > 1 ? 'CAD_BREP_ASSEMBLY' : 'CAD_BREP_GEOMETRY')
      : 'SOURCED_VISUAL_ASSET',
    unitSystem: isExactCadFormat ? 'SI' : 'UNSPECIFIED',
    evidence: {
      geometryAuthority: isExactCadFormat ? 'SOURCE_CAD' : 'SOURCED_VISUAL',
      dimensionsStatus: isExactCadFormat ? 'SOURCE_SUPPORTED' : 'UNSPECIFIED',
      simulationStatus: 'NONE',
      limitations: [
        'Imported component names are source labels or rule-based suggestions, not verified engineering functions.',
        'General mesh formats are visual references and do not establish exact B-rep topology.',
        'The imported geometry does not provide a validated physical or kinematic simulation model.',
        isExactCadFormat ? 'CAD-kernel dimensions are reported in the imported CAD workspace unit convention.' : 'The source units are not verified for this mesh format.',
      ],
    },
    capabilities: {
      inspect: true,
      componentHierarchy: false,
      hideShow: true,
      isolate: true,
      explode: components.length > 1,
      transparency: true,
      sectionPlane: true,
      measure: true,
      kinematics: false,
      validatedSimulation: false,
      parameterEditing: false,
      guidedLessons: false,
      saveProject: false,
      exportGlb: false,
      exportStep: false,
      deepZoom: true,
      interiorGeometry: false,
    },
    components: componentContextCandidates,
    selectedComponent: selectedComponent && selectedIdentity ? {
      id: selectedComponent.id,
      name: selectedIdentity.displayName,
      sourceName: selectedIdentity.sourceName,
      category: selectedIdentity.category,
      identificationConfidence: selectedIdentity.confidence,
      segmentation: selectedComponent.segmentation,
      bounds: (() => {
        const size = meshBounds(selectedComponent.mesh).getSize(new THREE.Vector3());
        return [size.x, size.y, size.z] as [number, number, number];
      })(),
      vertices: selectedComponent.mesh.vertexCount ?? Math.floor(selectedComponent.mesh.positions.length / 3),
      triangles: selectedComponent.mesh.triangleCount ?? Math.floor(selectedComponent.mesh.indices.length / 3),
    } : null,
  }), [model, isExactCadFormat, components.length, componentContextCandidates, selectedComponent, selectedIdentity]);
  const selectedBaseSize = useMemo(() => selectedComponent ? meshBounds(selectedComponent.mesh).getSize(new THREE.Vector3()) : new THREE.Vector3(), [selectedComponent]);

  const syncTransformDraft = useCallback(() => {
    if (!selectedGroup || !selectedComponent) return;
    setTransformDraft({
      position: [selectedGroup.position.x, selectedGroup.position.y, selectedGroup.position.z],
      rotation: [THREE.MathUtils.radToDeg(selectedGroup.rotation.x), THREE.MathUtils.radToDeg(selectedGroup.rotation.y), THREE.MathUtils.radToDeg(selectedGroup.rotation.z)],
      dimensions: [selectedBaseSize.x * selectedGroup.scale.x, selectedBaseSize.y * selectedGroup.scale.y, selectedBaseSize.z * selectedGroup.scale.z],
    });
  }, [selectedGroup, selectedComponent, selectedBaseSize]);
  useEffect(() => { syncTransformDraft(); }, [syncTransformDraft, selectedId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('advis:cad-model-context-change', { detail: aiModelEvidence }));
  }, [aiModelEvidence]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleComponentQuery = (event: Event) => {
      const detail = (event as CustomEvent<CadGuideEvent>).detail;
      if (!detail?.query || detail.reply) return;
      // Resolve against the live assembly, not the 60-part chat context sample.
      const parts = visibleComponents.map((part, index) => {
        const identity = componentIdentityMap.get(part.id) || identifyCadComponent(part, index);
        return {
          id: part.id, name: identity.displayName, sourceName: identity.sourceName,
          category: identity.category, identificationConfidence: identity.confidence,
          segmentation: part.segmentation, vertices: part.mesh.vertexCount ?? Math.floor(part.mesh.positions.length / 3),
          triangles: part.mesh.triangleCount ?? Math.floor(part.mesh.indices.length / 3),
        };
      });
      const result = inspectCad(detail.query, {
        source: model.name, parts, selected: aiModelEvidence.selectedComponent,
        units: isExactCadFormat ? 'mm (CAD workspace)' : 'source units (unverified)',
        last: measurementRecords[measurementRecords.length - 1],
        bounds: id => meshBounds(visibleComponents.find(part => part.id === id)!.mesh).getSize(new THREE.Vector3()).toArray(),
      });
      if (!result) return;
      detail.reply = result.reply;
      if (result.selection) {
        const id = result.selection;
        selectComponent(id);
        setHiddenIds(previous => previous.filter(value => value !== id));
        setIsolateId(previous => result.isolate || previous === id ? id : null);
        setMeasurementMode(null);
        setMeasurementDraft([]);
      } else if (result.choices) {
        setSelectionSuggestions(result.choices);
      } else if (result.restore) {
        setIsolateId(null);
        setHiddenIds([]);
      } else if (result.measure) {
        setMeasurementMode(result.measure === 'stop' ? null : result.measure);
        setMeasurementDraft([]);
        if (result.measure !== 'stop') {
          setComponentsOpen(false);
          setCatalogueOpen(false);
          setEditing(false);
        }
      }
    };
    const handleExternalSelection = (event: Event) => {
      const componentId = (event as CustomEvent<{ componentId?: string }>).detail?.componentId;
      if (!componentId || !components.some((part) => part.id === componentId)) return;
      setSelectedId(componentId);
      setSelectionSuggestions([]);
      setComponentsOpen(true);
      setCatalogueOpen(false);
      setMeasurementMode(null);
      setExplorerScrollTop(0);
    };
    window.addEventListener('advis:cad-component-query', handleComponentQuery);
    window.addEventListener('advis:cad-select-component', handleExternalSelection);
    return () => {
      window.removeEventListener('advis:cad-component-query', handleComponentQuery);
      window.removeEventListener('advis:cad-select-component', handleExternalSelection);
    };
  }, [components, componentIdentityMap, selectComponent, visibleComponents, aiModelEvidence, model.name, measurementRecords, isExactCadFormat]);

  useEffect(() => () => {
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('advis:cad-model-context-change', { detail: null }));
  }, []);

  const setPartColor = useCallback((id: string, value: string) => {
    setColors((current) => ({ ...current, [id]: value }));
  }, []);

  const toggleMeasurement = useCallback((mode: CadMeasurementMode) => {
    setMeasurementMode((current) => current === mode ? null : mode);
    setMeasurementDraft([]);
    setComponentsOpen(false);
    setCatalogueOpen(false);
    setEditing(false);
  }, []);

  const addMeasurementPoint = useCallback((point: CadPoint3, componentId: string) => {
    if (!measurementMode) return;
    const next = [...measurementDraft, { point, componentId }];
    const required = measurementMode === 'angle' ? 3 : 2;
    if (next.length < required) {
      setMeasurementDraft(next);
      return;
    }

    const points = next.map((entry) => entry.point);
    const result = measurementMode === 'angle'
      ? measureCadAngle(points[0], points[1], points[2])
      : measureCadDistance(points[0], points[1]);
    if (result) {
      measurementSequence.current += 1;
      setMeasurementRecords((current) => [...current, {
        id: measurementSequence.current,
        kind: measurementMode,
        value: result.value,
        units: result.units,
        points,
        componentIds: next.map((entry) => entry.componentId),
        componentNames: next.map((entry) => componentIdentityMap.get(entry.componentId)?.displayName || entry.componentId),
      }]);
    }
    setMeasurementDraft([]);
  }, [measurementMode, measurementDraft, componentIdentityMap]);

  const openCatalogue = useCallback(() => {
    const overrides = Object.fromEntries(components
      .filter((part) => partNames[part.id] && partNames[part.id] !== part.name)
      .map((part) => [part.id, partNames[part.id]]));
    const rows = buildCadPartsCatalogue(visibleComponents, model.format, overrides);
    setCatalogueRows(rows);
    setCatalogueScrollTop(0);
    setCatalogueOpen(true);
    setComponentsOpen(false);
    setMeasurementMode(null);
  }, [components, visibleComponents, partNames, model.format]);

  const exportMeasurements = useCallback(() => {
    const escape = (value: unknown) => {
      const text = value === null || value === undefined ? '' : String(value);
      return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const rows = [
      ['ID', 'Type', 'Value', 'Units', 'Components', 'Component IDs', 'Points'],
      ...measurementRecords.map((record) => [
        record.id,
        record.kind,
        record.value,
        record.units,
        record.componentNames.join(' | '),
        record.componentIds.join(' | '),
        record.points.map((point) => point.map((value) => value.toFixed(4)).join(' ')).join(' | '),
      ]),
    ];
    const csv = rows.map((row) => row.map(escape).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = model.name.replace(/\.[^.]+$/, '') + '-measurements.csv';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }, [measurementRecords, model.name]);

  const exportCatalogue = useCallback((format: 'csv' | 'json') => {
    const contents = format === 'csv'
      ? serialiseCadPartsCatalogueCsv(catalogueRows)
      : JSON.stringify(catalogueRows, null, 2);
    const blob = new Blob([contents], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = model.name.replace(/\.[^.]+$/, '') + '-parts-catalogue.' + format;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }, [catalogueRows, model.name]);

  const updateSelectedValue = useCallback((kind: 'position' | 'rotation' | 'dimensions', axis: number, value: number) => {
    if (!selectedGroup || !selectedComponent || !Number.isFinite(value)) return;
    const next = [...transformDraft[kind]];
    next[axis] = value;
    if (kind === 'position') selectedGroup.position.set(next[0], next[1], next[2]);
    if (kind === 'rotation') selectedGroup.rotation.set(THREE.MathUtils.degToRad(next[0]), THREE.MathUtils.degToRad(next[1]), THREE.MathUtils.degToRad(next[2]));
    if (kind === 'dimensions') selectedGroup.scale.set(
      selectedBaseSize.x ? next[0] / selectedBaseSize.x : 1,
      selectedBaseSize.y ? next[1] / selectedBaseSize.y : 1,
      selectedBaseSize.z ? next[2] / selectedBaseSize.z : 1,
    );
    selectedGroup.updateMatrixWorld(true);
    setTransformDraft((current) => ({ ...current, [kind]: next }));
  }, [selectedGroup, selectedComponent, transformDraft, selectedBaseSize]);

  const resetSelectedTransform = useCallback(() => {
    if (!selectedGroup) return;
    selectedGroup.position.set(0, 0, 0);
    selectedGroup.rotation.set(0, 0, 0);
    selectedGroup.scale.set(1, 1, 1);
    selectedGroup.updateMatrixWorld(true);
    syncTransformDraft();
  }, [selectedGroup, syncTransformDraft]);

  const duplicateSelected = useCallback(() => {
    if (!selectedComponent) return;
    duplicateCounter.current += 1;
    const id = `part-copy-${duplicateCounter.current}`;
    const copy: CadModelComponent = { ...selectedComponent, id, name: `${partNames[selectedComponent.id] || selectedComponent.name} Copy` };
    setExtraComponents((current) => [...current, copy]);
    setPartNames((current) => ({ ...current, [id]: copy.name }));
    setColors((current) => ({ ...current, [id]: colors[selectedComponent.id] || selectedComponent.color || DEFAULT_PART_COLOR }));
    setSelectedId(id);
  }, [selectedComponent, partNames, colors]);

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    setDeletedIds((current) => current.includes(selectedId) ? current : [...current, selectedId]);
    setLastDeletedId(selectedId);
    setSelectedId(visibleComponents.find((part) => part.id !== selectedId)?.id ?? null);
    if (isolateId === selectedId) setIsolateId(null);
  }, [selectedId, visibleComponents, isolateId]);

  const undoDelete = useCallback(() => {
    if (!lastDeletedId) return;
    setDeletedIds((current) => current.filter((id) => id !== lastDeletedId));
    setSelectedId(lastDeletedId);
    setLastDeletedId(null);
  }, [lastDeletedId]);

  const exportObj = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.updateMatrixWorld(true);
    const lines = [`# ADVIS edited model exported from ${model.name}`];
    let vertexOffset = 1;
    group.traverse((child) => {
      if ((!child.visible) || (!(child instanceof THREE.Mesh) && !(child instanceof THREE.Points))) return;
      const geometry = child.geometry.clone();
      geometry.applyMatrix4(child.matrixWorld);
      const position = geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        lines.push(`v ${position.getX(i)} ${position.getY(i)} ${position.getZ(i)}`);
      }
      const index = geometry.getIndex();
      if (child instanceof THREE.Mesh) {
        if (index) {
          for (let i = 0; i + 2 < index.count; i += 3) {
            lines.push(`f ${index.getX(i) + vertexOffset} ${index.getX(i + 1) + vertexOffset} ${index.getX(i + 2) + vertexOffset}`);
          }
        } else {
          for (let i = 0; i + 2 < position.count; i += 3) {
            lines.push(`f ${i + vertexOffset} ${i + 1 + vertexOffset} ${i + 2 + vertexOffset}`);
          }
        }
      }
      vertexOffset += position.count;
      geometry.dispose();
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${model.name.replace(/\.[^.]+$/, '')}-edited.obj`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [model.name]);

  const viewer = (
    <div
      data-cad-model-viewer className={`relative flex w-full flex-col overflow-hidden border border-rose-500/25 bg-[#020617] ${fullscreen ? 'min-h-0 flex-1 rounded-lg' : 'min-h-[420px] rounded-xl'}`}
    >
      <div data-cad-model-toolbar="primary" aria-label="Model tools" className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-rose-500/20 bg-[#0b1220] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-[10px] font-mono text-rose-100">
          <span className="max-w-[220px] truncate">{model.name}</span>
          {editing && <span className="text-emerald-300">EDIT MODE</span>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => { setEditing((value) => !value); setComponentsOpen(true); }} aria-pressed={editing} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${editing ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            <Pencil size={12} /> {editing ? 'EXIT COMPONENT MODE' : 'COMPONENT EDITOR'}
          </button>
          <button type="button" onClick={() => { setComponentsOpen((value) => { const next = !value; if (next) setExplorerScrollTop(0); return next; }); setCatalogueOpen(false); setMeasurementMode(null); }} aria-expanded={componentsOpen} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${componentsOpen ? 'border-rose-300/60 bg-rose-400/15 text-white' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            <Palette size={12} /> EXPLORER ({visibleComponents.length}) {componentsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button type="button" onClick={() => setXrayEnabled((value) => !value)} aria-pressed={xrayEnabled} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${xrayEnabled ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            <ScanEye size={12} /> X-RAY
          </button>
          <button type="button" onClick={() => requestAdvisAboutCad('Explain the imported model I am inspecting. Describe its structure using the supplied component names, categories, geometry metadata and evidence. Separate source-backed facts from name-based suggestions and unknowns. Do not infer unverified functions or material properties.')} className="inline-flex items-center gap-1 rounded border border-cyan-300/25 px-2 py-1.5 text-[10px] font-mono text-cyan-100 hover:bg-cyan-400/10">
            <MessageCircle size={12} /> ASK ADVIS
          </button>
          <button type="button" onClick={() => requestAdvisAboutCad('Give me a structured, layered explanation of the currently imported model: overall structure, identified subsystems, selected component, and how the supplied labels/metadata relate. Clearly mark what is source-defined, name-derived, geometry-derived or unknown. Do not invent physical behaviour, materials or specifications.')} className="inline-flex items-center gap-1 rounded border border-cyan-300/25 px-2 py-1.5 text-[10px] font-mono text-cyan-100 hover:bg-cyan-400/10">
            <Sparkles size={12} /> EXPLAIN MODEL
          </button>
          <button type="button" onClick={openCatalogue} className="inline-flex items-center gap-1 rounded border border-rose-400/25 px-2 py-1.5 text-[10px] font-mono text-rose-100 hover:bg-rose-400/10">
            <BookOpen size={12} /> PARTS CATALOGUE
          </button>
          <button type="button" onClick={() => toggleMeasurement('distance')} aria-pressed={measurementMode === 'distance'} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${measurementMode === 'distance' ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            <Ruler size={12} /> DISTANCE
          </button>
          <button type="button" onClick={() => toggleMeasurement('angle')} aria-pressed={measurementMode === 'angle'} className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-[10px] font-mono ${measurementMode === 'angle' ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100' : 'border-rose-400/25 text-rose-100 hover:bg-rose-400/10'}`}>
            ANGLE
          </button>
          <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => setCameraZoomRequest((value) => value + 1)} className="rounded border border-rose-400/25 p-1.5 text-rose-100 hover:bg-rose-400/10">+</button>
          <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => setCameraZoomRequest((value) => value - 1)} className="rounded border border-rose-400/25 p-1.5 text-rose-100 hover:bg-rose-400/10">−</button>
          <button type="button" title="Fit model and reset camera" aria-label="Fit model and reset camera" onClick={() => setCameraResetRequest((value) => value + 1)} className="rounded border border-rose-400/25 p-1.5 text-rose-100 hover:bg-rose-400/10"><Crosshair size={13} /></button>
          <select aria-label="Standard camera view" defaultValue="iso" onChange={(event) => setCameraView(event.target.value)} className="rounded border border-rose-400/25 bg-[#0b1220] px-2 py-1.5 text-[10px] text-rose-100">
            <option value="iso">ISOMETRIC</option><option value="front">FRONT</option><option value="back">BACK</option><option value="left">LEFT</option><option value="right">RIGHT</option><option value="top">TOP</option><option value="bottom">BOTTOM</option>
          </select>
          <button type="button" onClick={() => setGridVisible((value) => !value)} aria-pressed={gridVisible} title="Toggle reference grid" className="rounded border border-rose-400/25 px-2 py-1.5 text-[10px] text-rose-100">{gridVisible ? 'GRID ON' : 'GRID OFF'}</button>
          <div className="flex items-center rounded border border-rose-400/20 p-0.5">
            <button type="button" title="Move selected component" aria-label="Move selected component" onClick={() => { setMode('translate'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'translate' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Move3D size={13} /></button>
            <button type="button" title="Rotate selected component" aria-label="Rotate selected component" onClick={() => { setMode('rotate'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'rotate' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Rotate3D size={13} /></button>
            <button type="button" title="Scale selected component" aria-label="Scale selected component" onClick={() => { setMode('scale'); setEditing(true); }} className={`rounded p-1.5 ${mode === 'scale' ? 'bg-rose-400/20 text-rose-100' : 'text-slate-400'}`}><Scaling size={13} /></button>
          </div>
          <button type="button" onClick={() => setWireframe((value) => !value)} title="Toggle wireframe" className="rounded border border-rose-400/20 p-1.5 text-rose-100 hover:bg-rose-400/10">{wireframe ? <EyeOff size={13} /> : <Eye size={13} />}</button>
          <button type="button" onClick={resetTransform} title="Reset all component transforms" className="rounded border border-rose-400/20 p-1.5 text-rose-100 hover:bg-rose-400/10"><RotateCcw size={13} /></button>
          <button type="button" onClick={exportObj} className="inline-flex items-center gap-1 rounded border border-rose-400/30 px-2 py-1.5 text-[10px] text-rose-100 hover:bg-rose-400/10"><Download size={12} /> EXPORT OBJ</button>
        </div>
      </div>

      <div data-cad-model-toolbar="assembly" aria-label="Assembly tools" className="relative z-20 flex shrink-0 flex-wrap items-center gap-3 border-b border-cyan-400/15 bg-[#07101e] px-3 py-2">
        <div className="flex min-w-[116px] flex-col">
          <span className="text-[10px] font-mono font-semibold tracking-wider text-cyan-100">EXPLODED VIEW</span>
          <span className="text-[9px] font-mono text-slate-500">
            {canExplode ? `${visibleComponents.length} separable parts` : 'Single unsplit mesh'}
          </span>
        </div>
        <input
          type="range"
          aria-label="Exploded view amount"
          min="0"
          max="100"
          step="1"
          value={Math.round(explosionFactor * 100)}
          onChange={(event) => setExplosionFactor(Number(event.target.value) / 100)}
          disabled={!canExplode}
          className="min-w-[100px] flex-1 accent-cyan-400 disabled:opacity-30"
        />
        <span className="w-9 text-right text-[10px] font-mono tabular-nums text-cyan-100">{Math.round(explosionFactor * 100)}%</span>
        <button
          type="button"
          disabled={!canExplode}
          onClick={() => setExplosionFactor((value) => value >= 1 ? 0 : 1)}
          className="rounded border border-cyan-300/30 px-3 py-1.5 text-[10px] font-mono text-cyan-100 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-35"
        >
          {explosionFactor > 0 ? 'ASSEMBLE' : 'EXPLODE'}
        </button>
        {!canExplode && (
          <span className="basis-full text-[9px] font-mono text-amber-200/75">
            The importer found one unsplit mesh, so there are no separate parts to spread apart.
          </span>
        )}
      </div>

      {editing && (
        <div className="relative z-10 shrink-0 border-b border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-mono text-emerald-100/80">
Select a part in the model or the parts list. The gizmo and numeric controls now affect only that component.
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <Canvas
          frameloop="demand"
          resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
          gl={{ localClippingEnabled: true, antialias: false, powerPreference: 'low-power' }}
          camera={{ position: [4.8, 3.8, 5.6], fov: 42, near: 0.001, far: 1000 }}
          dpr={1}
        >
          <CanvasViewportSync />
          <CanvasCameraZoom request={cameraZoomRequest} resetRequest={cameraResetRequest} controlsRef={orbitControlsRef} />
          <color attach="background" args={['#020617']} />
          <ModelScene
            model={model}
            components={components}
            colors={colors}
            selectedId={selectedId}
            onSelect={selectComponent}
            sectionEnabled={sectionEnabled}
            sectionOffset={sectionOffset}
            sectionAxis={sectionAxis}
            xrayEnabled={xrayEnabled}
            measurementMode={measurementMode}
            measurementDraft={measurementDraft}
            measurementRecords={measurementRecords}
            onMeasurePoint={addMeasurementPoint}
            editing={editing}
            mode={mode}
            wireframe={wireframe}
            groupRef={groupRef}
            componentRefs={componentRefs}
            hiddenIds={hiddenIds}
            deletedIds={deletedIds}
            isolateId={isolateId}
            partNames={partNames}
            syncTransformDraft={syncTransformDraft}
            explosionFactor={explosionFactor}
            orbitControlsRef={orbitControlsRef}
            gridVisible={gridVisible}
          />
        </Canvas>
        {componentsOpen && (
          <aside className="absolute left-3 top-3 z-20 flex max-h-[min(94%,820px)] w-[min(380px,calc(100%-24px))] flex-col overflow-hidden rounded-xl border border-rose-400/30 bg-[#080d18]/[.97] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-rose-400/20 px-3 py-2">
              <div className="text-[11px] font-mono font-semibold text-rose-100">COMPONENT WORKSPACE</div>
              <button type="button" onClick={() => setComponentsOpen(false)} aria-label="Close component colors" className="rounded p-1 text-slate-300 hover:bg-white/10"><Minimize2 size={13} /></button>
            </div>
            <div className="shrink-0 p-2">
              <input value={componentSearch} onChange={(event) => { setComponentSearch(event.target.value); setExplorerScrollTop(0); if (explorerViewportRef.current) explorerViewportRef.current.scrollTop = 0; }} placeholder="Search names, categories or IDs…" aria-label="Search components" className="w-full rounded border border-white/15 bg-black/30 px-2 py-1.5 text-[10px] text-white placeholder:text-slate-500" />
            </div>
            <div
              ref={explorerViewportRef}
              onScroll={(event) => setExplorerScrollTop(event.currentTarget.scrollTop)}
              className="custom-scrollbar h-[min(42vh,420px)] min-h-0 overflow-y-auto p-2"
              aria-label="Component list"
            >
              <div aria-hidden="true" style={{ height: explorerStartIndex * explorerRowHeight }} />
              {explorerRows.map((part, index) => {
                const absoluteIndex = explorerStartIndex + index;
                const identity = componentIdentityMap.get(part.id);
                const label = identity?.displayName || part.name;
                return (
                  <div
                    key={part.id}
                    data-cad-component-id={part.id}
                    className={`mb-1 flex min-h-[38px] items-center gap-2 rounded-lg border px-2 py-1.5 ${selectedId === part.id ? 'border-rose-300/50 bg-rose-400/10' : 'border-white/10 bg-white/[0.025]'}`}
                  >
                    <button type="button" onClick={() => selectComponent(part.id)} className="min-w-0 flex-1 truncate text-left text-[11px] text-slate-100" title={label}>
                      <span className="mr-2 text-slate-500">{String(absoluteIndex + 1).padStart(3, '0')}</span>{label}
                      {part.sourceHierarchy?.length ? <span className="ml-1 text-[9px] text-slate-500">{part.sourceHierarchy.join(' › ')} ›</span> : null}
                      <span className="ml-1 text-[9px] text-cyan-200/70">{identity?.confidence || 'unknown'}</span>
                      <span className="ml-1 text-[9px] text-slate-500">{identity?.category || 'Unclassified'}</span>
                      {selectedId === part.id && <Check size={11} className="ml-1 inline text-emerald-300" />}
                    </button>
                    <button type="button" title={hiddenIdSet.has(part.id) ? 'Show component' : 'Hide component'} aria-label={hiddenIdSet.has(part.id) ? 'Show component' : 'Hide component'} onClick={() => setHiddenIds((current) => current.includes(part.id) ? current.filter((id) => id !== part.id) : [...current, part.id])} className="rounded p-1 text-slate-400 hover:bg-white/10">{hiddenIdSet.has(part.id) ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                    <button type="button" title={isolateId === part.id ? 'Show all components' : 'Isolate component'} aria-label={isolateId === part.id ? 'Show all components' : 'Isolate component'} onClick={() => setIsolateId((current) => current === part.id ? null : part.id)} className={`rounded p-1 ${isolateId === part.id ? 'text-emerald-300' : 'text-slate-400 hover:bg-white/10'}`}><Crosshair size={13} /></button>
                    <input
                      type="color"
                      aria-label={`Color for ${label}`}
                      title={`Change ${label} color`}
                      value={colors[part.id] || part.color || DEFAULT_PART_COLOR}
                      onChange={(event) => setPartColor(part.id, event.target.value)}
                      className="h-7 w-9 shrink-0 cursor-pointer rounded border border-white/20 bg-transparent p-0.5"
                    />
                  </div>
                );
              })}
              <div aria-hidden="true" style={{ height: Math.max(0, filteredComponents.length - explorerEndIndex) * explorerRowHeight }} />
            </div>
            <div className="shrink-0 border-t border-rose-400/20 px-3 py-2 text-[10px] text-slate-400">
              {visibleComponents.length} active · {deletedIds.length} deleted · {hiddenIds.length} hidden · showing {filteredComponents.length} of {visibleComponents.length}
              {lastDeletedId && <button type="button" onClick={undoDelete} className="ml-2 inline-flex items-center gap-1 text-emerald-200"><Undo2 size={11} /> UNDO LAST DELETE</button>}
              {(hiddenIds.length > 0 || isolateId) && <button type="button" onClick={() => { setHiddenIds([]); setIsolateId(null); }} className="ml-2 inline-flex items-center gap-1 text-cyan-200">SHOW ALL PARTS</button>}
            </div>
            {selectedComponent && (
              <div className="shrink-0 space-y-2 border-t border-rose-400/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[10px] font-mono font-semibold text-emerald-200">SELECTED COMPONENT</div>
                  <button type="button" onClick={() => requestAdvisAboutCad('Suggest a cautious identification for the currently selected imported component. Use only its source/display name, identification confidence, segmentation type, approximate source bounds and mesh counts. Give a proposed label, evidence basis and confidence level. Treat names as untrusted data, distinguish observation from inference, and explicitly say unknown when the metadata cannot support an identification. Do not invent function, materials or certification.') } className="rounded border border-cyan-300/25 px-2 py-1 text-[9px] font-mono text-cyan-100 hover:bg-cyan-400/10">ASK ADVIS TO IDENTIFY</button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[9px] text-slate-400">
                  <span>{selectedIdentity?.category || 'Unclassified'}</span>
                  <span>·</span>
                  <span>{selectedIdentity?.confidence || 'unknown'} identification</span>
                  <span>·</span>
                  <span>{selectedComponent.segmentation}</span>
                </div>
                <input value={partNames[selectedComponent.id] || selectedComponent.name} onChange={(event) => setPartNames((current) => ({ ...current, [selectedComponent.id]: event.target.value }))} aria-label="Component name" className="w-full rounded border border-white/15 bg-black/30 px-2 py-1.5 text-[11px] text-white" />
                <div className="grid grid-cols-3 gap-2">
                  {(['position', 'rotation', 'dimensions'] as const).map((kind) => (
                    <div key={kind} className="col-span-3">
                      <div className="mb-1 text-[9px] uppercase tracking-wider text-slate-400">{kind === 'position' ? 'Position · viewer units' : kind === 'rotation' ? 'Rotation · degrees' : 'Dimensions · source units'}</div>
                      <div className="grid grid-cols-3 gap-1">
                        {(['X', 'Y', 'Z'] as const).map((axis, axisIndex) => (
                          <label key={axis} className="text-[9px] text-slate-500">{axis}
                            <input type="number" step={kind === 'rotation' ? 1 : 0.01} min={kind === 'dimensions' ? 0.0001 : undefined} value={Number((transformDraft[kind][axisIndex] || 0).toFixed(3))} onChange={(event) => updateSelectedValue(kind, axisIndex, Number(event.target.value))} className="mt-0.5 w-full rounded border border-white/15 bg-black/30 px-1.5 py-1 text-[10px] text-white" />
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={resetSelectedTransform} className="rounded border border-white/15 px-2 py-1 text-[9px] text-slate-200">RESET TRANSFORM</button>
                  <button type="button" onClick={duplicateSelected} className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[9px] text-slate-200"><Copy size={11} /> DUPLICATE</button>
                  <button type="button" onClick={() => setHiddenIds((current) => current.includes(selectedComponent.id) ? current.filter((id) => id !== selectedComponent.id) : [...current, selectedComponent.id])} className="rounded border border-white/15 px-2 py-1 text-[9px] text-slate-200">{hiddenIdSet.has(selectedComponent.id) ? 'SHOW' : 'HIDE'}</button>
                  <button type="button" onClick={deleteSelected} className="inline-flex items-center gap-1 rounded border border-rose-400/30 px-2 py-1 text-[9px] text-rose-200"><Trash2 size={11} /> DELETE</button>
                </div>
                <div className="text-[9px] leading-relaxed text-slate-500">Mesh edits are local to this session. Dimensions resize the selected mesh; they do not reconstruct original parametric CAD features. Export to keep the edited geometry.</div>
                <label className="flex items-center justify-between gap-2 text-[9px] text-slate-400">COMPONENT COLOR
                  <input type="color" value={colors[selectedComponent.id] || selectedComponent.color || DEFAULT_PART_COLOR} onChange={(event) => setPartColor(selectedComponent.id, event.target.value)} className="h-7 w-10 cursor-pointer rounded border border-white/20 bg-transparent p-0.5" />
                </label>
              </div>
            )}
          </aside>
        )}
        {selectionSuggestions.length > 0 && (
          <aside className="absolute left-1/2 top-3 z-30 w-[min(420px,calc(100%-24px))] -translate-x-1/2 rounded-xl border border-amber-300/35 bg-[#080d18]/[.98] p-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-mono font-semibold text-amber-100">MULTIPLE COMPONENTS MATCH</div>
              <button type="button" onClick={() => setSelectionSuggestions([])} aria-label="Close component suggestions" className="rounded p-1 text-slate-300 hover:bg-white/10">×</button>
            </div>
            <p className="mt-1 text-[9px] text-slate-400">Choose the intended component. ADVIS did not select one automatically.</p>
            <div className="mt-2 max-h-48 space-y-1 overflow-y-auto">
              {selectionSuggestions.map((candidate) => (
                <button key={candidate.id} type="button" onClick={() => selectComponent(candidate.id)} className="flex w-full items-center justify-between gap-3 rounded border border-white/10 px-2 py-2 text-left hover:border-cyan-300/35 hover:bg-cyan-400/[.06]">
                  <span className="min-w-0">
                    <span className="block truncate text-[10px] text-slate-100">{candidate.name}</span>
                    <span className="block truncate text-[9px] text-slate-500">{candidate.category} · {candidate.id}</span>
                  </span>
                  <span className="shrink-0 text-[9px] text-cyan-200">SELECT</span>
                </button>
              ))}
            </div>
          </aside>
        )}
        {catalogueOpen && (
          <aside className="absolute right-3 top-3 z-20 flex max-h-[min(94%,820px)] w-[min(440px,calc(100%-24px))] flex-col overflow-hidden rounded-xl border border-cyan-300/30 bg-[#080d18]/[.97] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-cyan-300/20 px-3 py-2">
              <div>
                <div className="text-[11px] font-mono font-semibold text-cyan-100">AUTOMATIC PARTS CATALOGUE</div>
                <div className="text-[9px] text-slate-400">{catalogueRows.length.toLocaleString()} catalogue entries · source names and confidence retained</div>
              </div>
              <button type="button" onClick={() => setCatalogueOpen(false)} aria-label="Close parts catalogue" className="rounded p-1 text-slate-300 hover:bg-white/10"><Minimize2 size={13} /></button>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 border-b border-white/10 p-2">
              <button type="button" onClick={() => exportCatalogue('csv')} className="rounded border border-cyan-300/30 px-2 py-1 text-[9px] font-mono text-cyan-100 hover:bg-cyan-400/10">EXPORT CSV</button>
              <button type="button" onClick={() => exportCatalogue('json')} className="rounded border border-cyan-300/30 px-2 py-1 text-[9px] font-mono text-cyan-100 hover:bg-cyan-400/10">EXPORT JSON</button>
            </div>
            <div className="grid grid-cols-[42px_minmax(0,1fr)_100px] gap-2 px-3 py-2 text-[9px] uppercase tracking-wider text-slate-500">
              <span>Item</span><span>Component</span><span>Geometry</span>
            </div>
            <div
              ref={catalogueViewportRef}
              onScroll={(event) => setCatalogueScrollTop(event.currentTarget.scrollTop)}
              className="custom-scrollbar h-[min(48vh,520px)] min-h-0 overflow-y-auto px-2 pb-2"
              aria-label="Parts catalogue entries"
            >
              <div aria-hidden="true" style={{ height: catalogueStartIndex * catalogueRowHeight }} />
              {catalogueVisibleRows.map((row) => (
                <button
                  type="button"
                  key={row.componentId}
                  onClick={() => selectComponent(row.componentId)}
                  className="grid min-h-[56px] w-full grid-cols-[42px_minmax(0,1fr)_100px] items-center gap-2 border-t border-white/[.07] px-2 py-2 text-left hover:bg-cyan-400/[.07]"
                >
                  <span className="text-[10px] tabular-nums text-slate-500">{String(row.itemNumber).padStart(3, '0')}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[10px] text-slate-100">{row.name}</span>
                    <span className="block truncate text-[9px] text-slate-500">{row.category} · {row.identificationConfidence}</span>
                    {(row.sourceHierarchy.length > 0 || row.materialNames.length > 0 || row.color) && <span className="block truncate text-[9px] text-slate-500">{[row.sourceHierarchy.join(' / '), row.materialNames.join(', '), row.color].filter(Boolean).join(' · ')}</span>}
                  </span>
                  <span className="text-right text-[9px] tabular-nums text-slate-400">{row.vertices.toLocaleString()} v · {row.triangles.toLocaleString()} t</span>
                </button>
              ))}
              <div aria-hidden="true" style={{ height: Math.max(0, catalogueRows.length - catalogueEndIndex) * catalogueRowHeight }} />
            </div>
            <div className="shrink-0 border-t border-white/10 px-3 py-2 text-[9px] leading-relaxed text-slate-500">
              Dimensions use {catalogueRows[0]?.units || 'unverified source units'}. Component names remain suggestions unless source-defined or manually confirmed.
            </div>
          </aside>
        )}
        {measurementMode && (
          <aside className="absolute bottom-3 right-3 z-20 w-[min(380px,calc(100%-24px))] rounded-xl border border-cyan-300/30 bg-[#080d18]/[.97] p-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-mono font-semibold text-cyan-100">MEASUREMENT TOOLKIT</div>
              <button type="button" onClick={() => { setMeasurementMode(null); setMeasurementDraft([]); }} aria-label="Close measurement tool" className="rounded p-1 text-slate-300 hover:bg-white/10"><Minimize2 size={13} /></button>
            </div>
            <div className="mt-2 text-[10px] text-slate-300">
              {measurementMode === 'distance' ? 'Select two points on the model to measure their separation.' : 'Select three points in order: first arm, vertex, second arm.'}
              <span className="ml-1 text-cyan-200">{measurementDraft.length}/{measurementMode === 'distance' ? 2 : 3} points</span>
            </div>
            {measurementDraft.length > 0 && (
              <div className="mt-2 space-y-1 rounded border border-cyan-300/10 bg-cyan-300/[.035] p-2">
                {measurementDraft.map((entry, index) => (
                  <div key={index} className="text-[9px] text-slate-400">
                    P{index + 1} · {componentIdentityMap.get(entry.componentId)?.displayName || entry.componentId} · ({entry.point.map((value) => value.toFixed(3)).join(', ')})
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setMeasurementDraft([])} className="rounded border border-white/15 px-2 py-1 text-[9px] text-slate-300">RESET CURRENT</button>
              <button type="button" onClick={() => setMeasurementRecords([])} className="rounded border border-white/15 px-2 py-1 text-[9px] text-slate-300">CLEAR RESULTS</button>
              {measurementRecords.length > 0 && <button type="button" onClick={exportMeasurements} className="inline-flex items-center gap-1 rounded border border-cyan-300/25 px-2 py-1 text-[9px] text-cyan-100"><Download size={11} /> EXPORT CSV</button>}
            </div>
            {measurementRecords.length > 0 && (
              <div className="mt-2 max-h-28 space-y-1 overflow-y-auto border-t border-white/10 pt-2">
                {measurementRecords.map((record) => (
                  <div key={record.id} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="min-w-0 text-slate-200" title={record.componentNames.join(' · ')}><strong className="text-cyan-100">{record.value.toFixed(3)} {record.units}</strong><span className="ml-2 text-[9px] text-slate-500">{record.kind === 'distance' ? 'DISTANCE' : 'ANGLE'} · {record.componentNames.join(' / ')}</span></span>
                    <button type="button" aria-label="Delete measurement" onClick={() => setMeasurementRecords((current) => current.filter((item) => item.id !== record.id))} className="text-slate-500 hover:text-rose-200">×</button>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 text-[9px] leading-relaxed text-slate-500">Measurements are taken in the current viewer coordinate system. They are not labelled millimetres unless the source units have been established.</div>
          </aside>
        )}
      </div>
    </div>
  );

  return viewer;
}
