import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-scientific-catalog-'));
const require = createRequire(import.meta.url);

try {
  await build({
    entryPoints: [
      resolve('src/scientific/ScientificCatalog.ts'),
      resolve('src/LearnEngine/ChemistryDatabase.ts'),
      resolve('src/LearnEngine/MolecularEngine.ts'),
      resolve('src/SpatialLibrary.ts'),
    ],
    outdir: temporaryDirectory,
    outbase: resolve('src'),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    sourcemap: false,
    logLevel: 'silent',
  });

  const catalog = require(join(temporaryDirectory, 'scientific/ScientificCatalog.js'));
  const { CHEMISTRY_DATABASE } = require(join(temporaryDirectory, 'LearnEngine/ChemistryDatabase.js'));
  const { MOLECULE_REGISTRY } = require(join(temporaryDirectory, 'LearnEngine/MolecularEngine.js'));
  const { SPATIAL_LIBRARY } = require(join(temporaryDirectory, 'SpatialLibrary.js'));

  const moleculeKeys = Object.keys(CHEMISTRY_DATABASE);
  const moleculeCatalogKeys = catalog.MOLECULAR_CATALOG.map(entry => entry.id).sort();
  assert.deepEqual(moleculeCatalogKeys, moleculeKeys.slice().sort(), 'Molecular Library must include every current chemistry database record.');
  assert.equal(catalog.MOLECULAR_CATALOG.length, moleculeKeys.length);

  for (const [key, entity] of Object.entries(CHEMISTRY_DATABASE)) {
    const entry = catalog.MOLECULAR_CATALOG.find(item => item.id === key);
    assert.ok(entry, `Molecular Library is missing ${key}.`);
    assert.deepEqual(entry.entity, entity);
    assert.ok(MOLECULE_REGISTRY[entity.formula.toUpperCase()] || MOLECULE_REGISTRY[entity.formula],
      `The current chemistry record ${key} must keep its local 3D teaching-model generator.`);
    assert.equal(entry.hasLocalModel, true, `The catalogue must identify the local model for ${key}.`);
  }

  const expectedMoleculeCategories = [
    'ALL',
    ...Array.from(new Set(Object.values(CHEMISTRY_DATABASE).map(item => item.category))).sort((a, b) => a.localeCompare(b)),
  ];
  assert.deepEqual(catalog.MOLECULAR_CATEGORIES, expectedMoleculeCategories,
    'Molecular Library filters must be derived from the full chemistry database.');
  assert.equal(catalog.getCanonicalMoleculeName('CH4'), 'Methane',
    'Known formula shortcuts must be converted to canonical compound names before resolution.');
  assert.equal(catalog.getCanonicalMoleculeName('methane'), 'Methane');
  assert.equal(catalog.getCanonicalMoleculeName('unknown compound'), 'unknown compound');
  assert.ok(catalog.filterMolecularCatalog('ALL', '').length === moleculeKeys.length);
  assert.ok(catalog.filterMolecularCatalog('Organic', 'ethanol').some(entry => entry.id === 'C2H5OH'));

  const engineeringKeys = Object.keys(SPATIAL_LIBRARY).sort();
  const engineeringCatalogKeys = catalog.ENGINEERING_CATALOG.map(entry => entry.id).sort();
  assert.deepEqual(engineeringCatalogKeys, engineeringKeys,
    'Engineering Lab must include every current SpatialLibrary record.');
  assert.equal(catalog.ENGINEERING_CATALOG.length, engineeringKeys.length);

  const expectedEngineeringCategories = [
    'ALL',
    ...Array.from(new Set(Object.values(SPATIAL_LIBRARY).map(item => item.category))).sort((a, b) => a.localeCompare(b)),
  ];
  assert.deepEqual(catalog.ENGINEERING_CATEGORIES, expectedEngineeringCategories,
    'Engineering Lab filters must expose every category present in SpatialLibrary.');
  assert.ok(catalog.ENGINEERING_CATEGORIES.includes('Astronomy'),
    'Engineering Lab must expose the Astronomy category instead of hiding it behind a hardcoded filter list.');
  assert.ok(catalog.filterEngineeringCatalog('Astronomy', 'solar').some(entry => entry.id === 'solar_system'));

  console.log('Scientific catalog tests passed: all current molecule records, local models, engineering models, and derived categories are present.');
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
