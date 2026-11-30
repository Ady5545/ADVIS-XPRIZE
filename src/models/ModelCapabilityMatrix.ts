import type { ModelCapability, ObjectMetadata } from '../SpatialLibrary';

export type ModelCapabilityState = 'SUPPORTED' | 'NOT_SUPPORTED' | 'NOT_DECLARED';

export interface ModelCapabilityMatrixRow {
  modelId: string;
  modelName: string;
  modelKind: string;
  dimensionsStatus: string;
  simulationStatus: string;
  capabilities: Record<ModelCapability, ModelCapabilityState>;
  warnings: string[];
}

export const ALL_MODEL_CAPABILITIES: ModelCapability[] = [
  'inspect',
  'componentHierarchy',
  'hideShow',
  'isolate',
  'explode',
  'transparency',
  'blueprint',
  'sectionPlane',
  'measure',
  'kinematics',
  'validatedSimulation',
  'parameterEditing',
  'guidedLessons',
  'saveProject',
  'exportGlb',
  'exportStep',
  'deepZoom',
  'interiorGeometry',
];

export function resolveModelCapabilityMatrix(
  catalog: Record<string, ObjectMetadata>,
): ModelCapabilityMatrixRow[] {
  return Object.entries(catalog).map(([catalogId, object]) => {
    const capabilities = {} as Record<ModelCapability, ModelCapabilityState>;
    for (const key of ALL_MODEL_CAPABILITIES) {
      const value = object.capabilities?.[key];
      capabilities[key] = value === true
        ? 'SUPPORTED'
        : value === false
          ? 'NOT_SUPPORTED'
          : 'NOT_DECLARED';
    }
    const warnings: string[] = [];
    if (object.capabilities?.validatedSimulation === true &&
        object.evidence?.simulationStatus !== 'BENCHMARK_VALIDATED') {
      warnings.push('Validated simulation is advertised without benchmark-validation metadata.');
    }
    if (object.capabilities?.exportStep === true &&
        object.evidence?.geometryAuthority !== 'SOURCE_CAD') {
      warnings.push('STEP export is advertised without a source-CAD geometry declaration.');
    }
    if (object.capabilities?.sectionPlane === true &&
        object.capabilities?.interiorGeometry === false) {
      warnings.push('Section plane is enabled but the model explicitly declares no interior geometry; review whether clipping is only a presentation plane.');
    }
    if (catalogId !== object.id) {
      warnings.push('Catalog key does not match the stable model ID.');
    }
    return {
      modelId: object.id,
      modelName: object.name,
      modelKind: object.modelKind || 'NOT_DECLARED',
      dimensionsStatus: object.evidence?.dimensionsStatus || 'NOT_DECLARED',
      simulationStatus: object.evidence?.simulationStatus || 'NOT_DECLARED',
      capabilities,
      warnings,
    };
  }).sort((a, b) => a.modelName.localeCompare(b.modelName));
}


// Compatibility adapter for the accessibility/authoring panel reconstructed from
// the earlier capability UI. The canonical matrix remains resolveModelCapabilityMatrix.
export type CapabilityStatus = 'SUPPORTED' | 'UNSUPPORTED' | 'UNKNOWN';

export interface CapabilityMatrixCompatibilityRow {
  id: string;
  name: string;
  domain: string;
  geometrySource: string;
  simulationStatus: string;
  dimensionsStatus: string;
  componentCount: number;
  hasLesson: boolean;
  capabilities: Record<string, CapabilityStatus>;
  limitations: string[];
}

export interface CapabilityMatrixCompatibilityIssue {
  severity: 'WARNING' | 'ERROR';
  modelId: string;
  message: string;
}

export function buildModelCapabilityMatrix(
  catalog: Record<string, ObjectMetadata>,
  lessons: Array<{ modelId?: string | null }>,
): CapabilityMatrixCompatibilityRow[] {
  return resolveModelCapabilityMatrix(catalog).map((row) => {
    const source = catalog[row.modelId];
    const capabilities = Object.fromEntries(
      Object.entries(row.capabilities).map(([key, state]) => [
        key,
        state === 'SUPPORTED' ? 'SUPPORTED' : state === 'NOT_SUPPORTED' ? 'UNSUPPORTED' : 'UNKNOWN',
      ]),
    ) as Record<string, CapabilityStatus>;
    return {
      id: row.modelId,
      name: row.modelName,
      domain: row.modelKind,
      geometrySource: source.evidence?.geometryAuthority || 'NOT_DECLARED',
      simulationStatus: row.simulationStatus,
      dimensionsStatus: row.dimensionsStatus,
      componentCount: source.components?.length || 0,
      hasLesson: lessons.some((lesson) => lesson.modelId === row.modelId),
      capabilities,
      limitations: [...row.warnings],
    };
  });
}

export function validateModelCapabilityMatrix(
  catalog: Record<string, ObjectMetadata>,
  lessons: Array<{ modelId?: string | null }>,
): CapabilityMatrixCompatibilityIssue[] {
  return buildModelCapabilityMatrix(catalog, lessons).flatMap((row) =>
    row.limitations.map((message) => ({
      severity: 'WARNING' as const,
      modelId: row.id,
      message,
    })),
  );
}
