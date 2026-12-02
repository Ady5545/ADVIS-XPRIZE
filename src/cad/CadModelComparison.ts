import type { CadModelData } from './CadTypes';
import type { CadPartsCatalogueRow } from './CadComponentCatalog';

export interface CadModelComparisonSummary {
  uniqueNameMatches: number;
  ambiguousNameGroups: number;
  onlyInPrimary: number;
  onlyInSecondary: number;
}

export function getCadModelUnits(format: CadModelData['format']): string {
  return ['STEP', 'STP', 'BREP'].includes(format) ? 'mm' : 'source units (unverified)';
}

export function areCadComparisonUnitsCompatible(primary: CadModelData, secondary: CadModelData): boolean {
  return ['STEP', 'STP', 'BREP'].includes(primary.format)
    && ['STEP', 'STP', 'BREP'].includes(secondary.format);
}

export function getCadComparisonReferenceDimension(
  primary: CadModelData,
  secondary: CadModelData,
): number | null {
  if (!primary.bounds || !secondary.bounds) return null;
  const dimensions = [...primary.bounds.size, ...secondary.bounds.size];
  if (dimensions.some((value) => !Number.isFinite(value) || value < 0)) return null;
  const referenceDimension = Math.max(...dimensions);
  return referenceDimension > 0 ? referenceDimension : null;
}

export function getCadModelSizeDelta(
  primary: CadModelData,
  secondary: CadModelData,
): [number, number, number] | null {
  if (!areCadComparisonUnitsCompatible(primary, secondary) || !primary.bounds || !secondary.bounds) return null;
  return [
    secondary.bounds.size[0] - primary.bounds.size[0],
    secondary.bounds.size[1] - primary.bounds.size[1],
    secondary.bounds.size[2] - primary.bounds.size[2],
  ];
}

function normaliseComponentLabel(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

/**
 * Compares labels only. A match means a unique normalized name on both sides;
 * it does not claim that matched components share geometry or function.
 */
export function summarizeCadModelComparison(
  primary: Array<Pick<CadPartsCatalogueRow, 'name'>>,
  secondary: Array<Pick<CadPartsCatalogueRow, 'name'>>,
): CadModelComparisonSummary {
  const buildIndex = (rows: Array<Pick<CadPartsCatalogueRow, 'name'>>) => {
    const index = new Map<string, Array<Pick<CadPartsCatalogueRow, 'name'>>>();
    for (const row of rows) {
      const key = normaliseComponentLabel(row.name);
      if (!key) continue;
      const current = index.get(key) || [];
      current.push(row);
      index.set(key, current);
    }
    return index;
  };

  const primaryIndex = buildIndex(primary);
  const secondaryIndex = buildIndex(secondary);
  let uniqueNameMatches = 0;
  let ambiguousNameGroups = 0;
  let onlyInPrimary = 0;
  let onlyInSecondary = 0;

  for (const [key, primaryRows] of primaryIndex) {
    const secondaryRows = secondaryIndex.get(key) || [];
    if (!secondaryRows.length) onlyInPrimary += primaryRows.length;
    else if (primaryRows.length === 1 && secondaryRows.length === 1) uniqueNameMatches += 1;
    else ambiguousNameGroups += 1;
  }

  for (const [key, secondaryRows] of secondaryIndex) {
    if (!primaryIndex.has(key)) onlyInSecondary += secondaryRows.length;
  }

  return { uniqueNameMatches, ambiguousNameGroups, onlyInPrimary, onlyInSecondary };
}
