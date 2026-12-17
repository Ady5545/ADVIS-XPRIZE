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
  sourceHierarchy: string[];
  materialNames: string[];
  color: string | null;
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
      sourceHierarchy: component.sourceHierarchy || [],
      materialNames: (Array.isArray(component.material) ? component.material : component.material ? [component.material] : [])
        .map((material) => material.name.trim())
        .filter(Boolean),
      color: component.color || null,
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
    'Item', 'Component ID', 'Display Name', 'Source Name', 'Parent Path', 'Materials', 'Color', 'Category',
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
      row.itemNumber, row.componentId, row.name, row.sourceName, row.sourceHierarchy.join(' / '), row.materialNames.join(' | '), row.color ?? '', row.category,
      row.identificationConfidence, row.segmentation, row.geometryConfidence,
      row.vertices, row.triangles,
      row.bounds?.[0] ?? '', row.bounds?.[1] ?? '', row.bounds?.[2] ?? '', row.units,
    ].map(escape).join(',')),
  ].join('\r\n');
}

export type CadComponentQueryResult =
  | { status: 'matched'; componentId: string; componentName: string }
  | { status: 'ambiguous'; candidates: Array<{ id: string; name: string; category: string }> }
  | { status: 'not-found' | 'not-command' };

function componentQueryTokens(value: string): string[] {
  const aliases: Record<string, string> = {
    tyres: 'tire',
    tyre: 'tire',
    wheels: 'wheel',
    rims: 'rim',
    brakes: 'brake',
  };
  return value
    .toLowerCase()
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\bcrank\s+shaft\b/g, 'crankshaft')
    .replace(/\bconnecting\s+rods?\b/g, 'connectingrod')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => aliases[token] || token);
}

/**
 * Resolves an explicit natural-language selection command only when its target
 * is unique. It uses source/user labels, derived categories and IDs; it never
 * infers a component ID or silently chooses between equally plausible parts.
 */
export function resolveCadComponentQuery(
  query: string,
  candidates: Array<{ id: string; name: string; sourceName?: string; category?: string }>,
  requireAllTerms = false,
): CadComponentQueryResult {
  const command = query.trim().match(/^(?:please\s+)?(?:(?:select|highlight|focus|find|locate)\s+(?:the\s+)?|show\s+me\s+(?:the\s+)?|take\s+me\s+to\s+(?:the\s+)?|bring\s+me\s+to\s+(?:the\s+)?|zoom\s+to\s+(?:the\s+)?|where\s+is\s+(?:the\s+)?|where(?:'s|\s+is)\s+(?:the\s+)?)(.+?)\s*[?.!]*$/i);
  if (!command) return { status: 'not-command' };

  const ignored = new Set(['a', 'an', 'the', 'this', 'that', 'component', 'part', 'object', 'assembly', 'model', 'please', 'me', 'for']);
  const queryTokens = componentQueryTokens(command[1]).filter((token) => !ignored.has(token));
  if (!queryTokens.length) return { status: 'not-found' };
  const queryText = queryTokens.join(' ');

  const ranked = candidates.map((candidate) => {
    const fields = [candidate.name, candidate.sourceName || '', candidate.category || '', candidate.id]
      .map((field) => componentQueryTokens(field).join(' '))
      .filter(Boolean);
    const candidateTokens = new Set(fields.flatMap((field) => field.split(' ')));
    const matchedTokens = queryTokens.filter((token) => candidateTokens.has(token));
    const exact = fields.some((field) => field === queryText);
    const contains = fields.some((field) => field.includes(queryText) || queryText.includes(field));
    const coverage = matchedTokens.length / queryTokens.length;
    const score = (exact ? 100 : 0) + (contains ? 20 : 0) + matchedTokens.length * 10 + coverage * 10;
    return { candidate, score, exact, coverage, matched: matchedTokens.length };
  }).filter((entry) => entry.exact || (entry.matched > 0 && entry.coverage >= (requireAllTerms ? 1 : 0.66)))
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return { status: 'not-found' };
  if (ranked.length > 1 && ranked[0].score === ranked[1].score) {
    const candidatesForChoice = ranked
      .filter((entry) => entry.score === ranked[0].score)
      .slice(0, 8)
      .map(({ candidate }) => ({
        id: candidate.id,
        name: candidate.name,
        category: candidate.category || 'Unclassified',
      }));
    return { status: 'ambiguous', candidates: candidatesForChoice };
  }

  const best = ranked[0];
  if (!best.exact && best.matched < Math.min(2, queryTokens.length)) return { status: 'not-found' };
  return {
    status: 'matched',
    componentId: best.candidate.id,
    componentName: best.candidate.name,
  };
}
