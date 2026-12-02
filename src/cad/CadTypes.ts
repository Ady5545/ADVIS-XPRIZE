export type CadSourceFormat = 'STEP' | 'STP' | 'BREP' | 'IGES' | 'IGS' | 'GLB' | 'GLTF' | 'OBJ' | 'STL' | 'FBX' | 'PLY' | '3MF' | 'DAE' | 'AMF' | '3DS' | 'USDZ' | 'VTK';

export interface CadMeshData {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  uvs?: Float32Array;
  vertexCount?: number;
  triangleCount?: number;
  primitive?: 'triangles' | 'points';
}

export interface CadModelComponent {
  id: string;
  name: string;
  /** Named source groups above this component; empty when the format has no hierarchy. */
  sourceHierarchy?: string[];
  mesh: CadMeshData;
  color?: string;
  /** Original imported material, including texture maps. Kept local to this browser session. */
  material?: import('three').Material | import('three').Material[];
  segmentation: 'scene-object' | 'material-group' | 'connected-island' | 'whole-mesh';
  confidence: 'source-defined' | 'geometry-derived' | 'unsplit';
}

export interface CadAIComponentCandidate {
  id: string;
  name: string;
  sourceName?: string;
  category?: string;
  identificationConfidence?: 'source-name' | 'name-derived' | 'unknown' | 'user-defined';
  segmentation?: CadModelComponent['segmentation'];
  bounds?: [number, number, number];
  vertices?: number;
  triangles?: number;
}

export interface CadAIModelEvidenceContext {
  id: string;
  name: string;
  category: string;
  description: string;
  modelKind: 'CAD_BREP_ASSEMBLY' | 'CAD_BREP_GEOMETRY' | 'SOURCED_VISUAL_ASSET';
  unitSystem: 'SI' | 'IMPERIAL' | 'MIXED' | 'UNSPECIFIED';
  evidence: {
    geometryAuthority: 'SOURCE_CAD' | 'SOURCED_VISUAL';
    dimensionsStatus: 'SOURCE_SUPPORTED' | 'UNSPECIFIED';
    simulationStatus: 'NONE';
    limitations: string[];
  };
  capabilities: Record<string, boolean>;
  components: CadAIComponentCandidate[];
  selectedComponent: CadAIComponentCandidate | null;
}

export interface CadModelData {
  name: string;
  format: CadSourceFormat;
  mesh: CadMeshData;
  components: CadModelComponent[];
  volume: number | null;
  surfaceArea: number | null;
  bounds: {
    min: [number, number, number];
    max: [number, number, number];
    size: [number, number, number];
  } | null;
}

export interface CadImportProgress {
  phase: 'LOADING_KERNEL' | 'READING_FILE' | 'TESSELLATING' | 'PARSING_MODEL' | 'COMPLETE';
  progress: number;
  detail: string;
}

export interface CadImportOptions {
  linearDeflection?: number;
  angularDeflection?: number;
}

export interface ParametricPlanetaryState {
  sunTeeth: number;
  planetTeeth: number;
  moduleMm: number;
  inputRpm: number;
  inputTorqueNm: number;
}
