import { CHEMISTRY_DATABASE } from '../LearnEngine/ChemistryDatabase';
import { MOLECULE_REGISTRY } from '../LearnEngine/MolecularEngine';
import { SPATIAL_LIBRARY } from '../SpatialLibrary';

export interface MolecularCatalogEntry {
  id: string;
  entity: (typeof CHEMISTRY_DATABASE)[string];
  hasLocalModel: boolean;
}

export interface EngineeringCatalogEntry {
  id: string;
  model: (typeof SPATIAL_LIBRARY)[string];
}

function buildCategoryOptions(values: string[]): string[] {
  return ['ALL', ...Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))];
}

/** Derived views over canonical registries: new records appear without manual category lists. */
export const MOLECULAR_CATALOG: MolecularCatalogEntry[] = Object.entries(CHEMISTRY_DATABASE).map(
  ([id, entity]) => ({
    id,
    entity,
    hasLocalModel: Boolean(
      MOLECULE_REGISTRY[entity.formula.toUpperCase()] || MOLECULE_REGISTRY[entity.formula],
    ),
  }),
);

export const MOLECULAR_CATEGORIES = buildCategoryOptions(
  MOLECULAR_CATALOG.map(({ entity }) => entity.category),
);

/**
 * Read the spatial registry when requested, not just when this module is first
 * imported. ModelRegistry.registerModel() adds generated models to this same
 * object during a session.
 */
export function getEngineeringCatalog(): EngineeringCatalogEntry[] {
  return Object.entries(SPATIAL_LIBRARY).map(([id, model]) => ({ id, model }));
}

export const ENGINEERING_CATALOG: EngineeringCatalogEntry[] = getEngineeringCatalog();

export function getEngineeringCategories(
  catalog: EngineeringCatalogEntry[] = getEngineeringCatalog(),
): string[] {
  return buildCategoryOptions(catalog.map(({ model }) => model.category));
}

export const ENGINEERING_CATEGORIES = getEngineeringCategories(ENGINEERING_CATALOG);

/**
 * UI shortcuts may use a known local formula/key. Convert exact local identities only;
 * arbitrary formula queries remain untouched so resolver ambiguity protection is preserved.
 */
export function getCanonicalMoleculeName(query: string): string {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return query;

  const formulaMatch = MOLECULAR_CATALOG.find(({ id, entity }) =>
    id.trim().toLowerCase() === normalized || entity.formula.trim().toLowerCase() === normalized,
  );
  if (formulaMatch) return formulaMatch.entity.name;

  const nameMatches = MOLECULAR_CATALOG.filter(({ entity }) =>
    entity.name.trim().toLowerCase() === normalized ||
    (entity.iupacName || '').trim().toLowerCase() === normalized,
  );
  return nameMatches.length === 1 ? nameMatches[0].entity.name : query;
}

export function filterMolecularCatalog(category: string = 'ALL', searchQuery: string = ''): MolecularCatalogEntry[] {
  const query = searchQuery.trim().toLowerCase();
  return MOLECULAR_CATALOG.filter(({ id, entity }) => {
    if (category !== 'ALL' && entity.category !== category) return false;
    if (!query) return true;

    const searchableText = [
      id,
      entity.name,
      entity.iupacName,
      entity.formula,
      entity.category,
      entity.description,
      entity.geometry,
      entity.molecularGeometry,
      entity.hybridization,
      entity.vseprClass,
      entity.vseprExplanation,
      entity.lewisStructure?.diagram,
      entity.lewisStructure?.description,
    ].filter(Boolean).join(' ').toLowerCase();

    return searchableText.includes(query);
  });
}

export function filterEngineeringCatalog(
  category: string = 'ALL',
  searchQuery: string = '',
  catalog: EngineeringCatalogEntry[] = getEngineeringCatalog(),
): EngineeringCatalogEntry[] {
  const query = searchQuery.trim().toLowerCase();
  return catalog.filter(({ id, model }) => {
    if (category !== 'ALL' && model.category !== category) return false;
    if (!query) return true;

    const componentText = (model.components || []).map(component => [
      component.id, component.name, component.description, component.category, component.subsystemId,
    ].filter(Boolean).join(' ')).join(' ');
    const specificationText = Object.entries(model.educationalInformation?.specifications || {})
      .map(([key, value]) => `${key} ${String(value)}`).join(' ');
    const searchableText = [
      id, model.name, model.category, model.description, model.modelKind, model.modelStatus,
      model.educationalInformation?.overview,
      model.educationalInformation?.workingPrinciple,
      componentText,
      specificationText,
    ].filter(Boolean).join(' ').toLowerCase();

    return searchableText.includes(query);
  });
}
