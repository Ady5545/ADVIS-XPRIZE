import type { CadModelComponent, CadSourceFormat } from './CadTypes';

export type CadIdentityConfidence = 'source-name' | 'name-derived' | 'unknown' | 'user-defined';

export interface CadComponentIdentity {
  sourceName: string;
  displayName: string;
  category: string;
  confidence: CadIdentityConfidence;
}

export interface CadPartsCatalogueRow {
  itemNumber: number;
  componentId: string;
  name: string;
  sourceName: string;
  category: string;
  identificationConfidence: CadIdentityConfidence;
  segmentation: CadModelComponent['segmentation'];
  geometryConfidence: CadModelComponent['confidence'];
  vertices: number;
  triangles: number;
  bounds: [number, number, number] | null;
  units: string;
}

const CATEGORY_RULES: Array<{ category: string; tokens: string[] }> = [
  { category: 'Powertrain', tokens: ['engine', 'piston', 'crankshaft', 'crank', 'conrod', 'connecting rod', 'cylinder', 'camshaft', 'valve', 'turbo', 'gearbox', 'transmission'] },
  { category: 'Wheels & Tyres', tokens: ['wheel', 'tire', 'tyre', 'rim', 'hub'] },
  { category: 'Braking', tokens: ['brake', 'caliper', 'rotor', 'disc'] },
  { category: 'Body & Structure', tokens: ['body', 'chassis', 'frame', 'panel', 'bumper', 'door', 'hood', 'bonnet', 'roof', 'fender', 'undertray'] },
  { category: 'Aerodynamics', tokens: ['wing', 'spoiler', 'diffuser', 'splitter', 'aero'] },
  { category: 'Interior', tokens: ['seat', 'dashboard', 'steering', 'interior', 'console'] },
  { category: 'Lighting', tokens: ['headlight', 'taillight', 'lamp', 'light'] },
];

function normaliseSourceName(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_.\\/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCase(value: string): string {
  return value.replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

function containsToken(name: string, token: string): boolean {
  const paddedName = ' ' + name.toLowerCase() + ' ';
  return paddedName.includes(' ' + token.toLowerCase() + ' ');
}

export function identifyCadComponent(
  component: Pick<CadModelComponent, 'name'>,
  index: number,
  override?: string,
): CadComponentIdentity {
  const sourceName = component.name.trim();
  const normalised = normaliseSourceName(sourceName);
  const genericName = !normalised || /^(mesh|object|group|node|component|part|shape|solid|unnamed)(?:\s*#?\s*\d+)?$/i.test(normalised);
  const matchedCategory = CATEGORY_RULES.find(({ tokens }) => tokens.some((token) => containsToken(normalised, token)))?.category;
  const displayName = override?.trim()
    ? override.trim()
    : genericName
      ? 'Component ' + String(index + 1).padStart(3, '0')
      : titleCase(normalised);

  return {
    sourceName,
    displayName,
    category: matchedCategory || (genericName ? 'Unclassified' : 'Other'),
    confidence: override?.trim() ? 'user-defined' : genericName ? 'unknown' : matchedCategory ? 'name-derived' : 'source-name',
  };
}

function componentBounds(component: CadModelComponent): [number, number, number] | null {
  const positions = component.mesh.positions;
  if (!positions || positions.length < 3) return null;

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

  if (![minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite)) return null;
  return [maxX - minX, maxY - minY, maxZ - minZ];
}

export function buildCadPartsCatalogue(
  components: CadModelComponent[],
  format: CadSourceFormat,
  overrides: Record<string, string> = {},
): CadPartsCatalogueRow[] {
  const units = ['STEP', 'STP', 'BREP'].includes(format) ? 'mm' : 'source units (unverified)';
  return components.map((component, index) => {
    const identity = identifyCadComponent(component, index, overrides[component.id]);
    return {
      itemNumber: index + 1,
      componentId: component.id,
      name: identity.displayName,
      sourceName: identity.sourceName,
      category: identity.category,
      identificationConfidence: identity.confidence,
      segmentation: component.segmentation,
      geometryConfidence: component.confidence,
      vertices: component.mesh.vertexCount ?? Math.floor(component.mesh.positions.length / 3),
      triangles: component.mesh.triangleCount ?? Math.floor(component.mesh.indices.length / 3),
      bounds: componentBounds(component),
      units,
    };
  });
}

export function serialiseCadPartsCatalogueCsv(rows: CadPartsCatalogueRow[]): string {
  const headers = [
    'Item', 'Component ID', 'Display Name', 'Source Name', 'Category',
    'Identification Confidence', 'Segmentation', 'Geometry Confidence',
    'Vertices', 'Triangles', 'X Size', 'Y Size', 'Z Size', 'Units',
  ];
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  return [
    headers.map(escape).join(','),
    ...rows.map((row) => [
      row.itemNumber, row.componentId, row.name, row.sourceName, row.category,
      row.identificationConfidence, row.segmentation, row.geometryConfidence,
      row.vertices, row.triangles,
      row.bounds?.[0] ?? '', row.bounds?.[1] ?? '', row.bounds?.[2] ?? '', row.units,
    ].map(escape).join(',')),
  ].join('\r\n');
}
