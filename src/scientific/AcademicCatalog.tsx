import React, { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import {
  MOLECULAR_CATALOG, MOLECULAR_CATEGORIES, filterEngineeringCatalog,
  filterMolecularCatalog, getEngineeringCatalog, getEngineeringCategories,
  type EngineeringCatalogEntry, type MolecularCatalogEntry,
} from './ScientificCatalog';
import './academic.css';

const Molecule = lazy(() => import('./MoleculePreview').then(m => ({ default: m.MoleculePreview })));
const Assembly = lazy(() => import('./EngineeringPreview').then(m => ({ default: m.EngineeringPreview })));
type Entry = MolecularCatalogEntry | EngineeringCatalogEntry;
const recordOf = (entry: Entry) => 'entity' in entry ? entry.entity : entry.model;
const canOpen = (entry: Entry) => 'entity' in entry || ['AVAILABLE', 'FALLBACK'].includes(entry.model.modelStatus);
const geometries = [...new Set(MOLECULAR_CATALOG.map(e => e.entity.geometry))].sort();

function Notes({ entry }: { entry: Entry }) {
  if ('entity' in entry) {
    const m = entry.entity;
    const lewis = m.lewisStructure;
    return <>
      <h3>Structure</h3>
      <dl>
        <dt>Formula</dt><dd>{m.formula}</dd>
        <dt>Geometry</dt><dd>{m.geometry}</dd>
        {m.bondAngles && <><dt>Bond angles</dt><dd>{m.bondAngles}</dd></>}
        {m.hybridization && <><dt>Hybridization</dt><dd>{m.hybridization}</dd></>}
        <dt>Polarity</dt><dd>{m.dipoleMoment && parseFloat(m.dipoleMoment) > 0 ? 'Polar (' + m.dipoleMoment + ')' : m.polarity}</dd>
      </dl>
      <h3>Field notes</h3>
      <p>{m.description || m.vseprExplanation}</p>
      {lewis && <><h3>Lewis structure</h3><pre>{typeof lewis === 'string' ? lewis : lewis.diagram || lewis.description}</pre></>}
    </>;
  }
  const { model } = entry;
  const info = model.educationalInformation;
  return <>
    <h3>Operating principle</h3>
    <p>{info?.workingPrinciple || model.description}</p>
    {model.modelStatus !== 'AVAILABLE' && <p>{model.modelStatus.replace(/_/g, ' ')}</p>}
    {!!model.evidence?.limitations?.length && <details>
      <summary>Model limitations</summary>
      {model.evidence.limitations.map(note => <p key={note}>{note}</p>)}
    </details>}
    {info?.specifications && <>
      <h3>Specifications</h3>
      <dl>{Object.entries(info.specifications).map(([key, value]) =>
        <React.Fragment key={key}><dt>{key}</dt><dd>{String(value)}</dd></React.Fragment>)}</dl>
    </>}
    {!!model.components?.length && <>
      <h3>Components · {model.components.length}</h3>
      {model.components.map(c => <details key={c.id}><summary>{c.name}</summary><p>{c.description}</p></details>)}
    </>}
  </>;
}

interface Props {
  kind: 'molecules' | 'engineering';
  onInspect: (id: string, mode: 'INSPECTION' | 'EXPLODED') => void;
  onBuild: (name: string) => void;
}

export function AcademicCatalog({ kind, onInspect, onBuild }: Props) {
  const chemistry = kind === 'molecules';
  const [category, setCategory] = useState('ALL');
  const [geometry, setGeometry] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(chemistry ? MOLECULAR_CATALOG.find(e => e.entity.name === 'Water')?.id : 'v12_engine');
  const models = chemistry ? [] : getEngineeringCatalog();
  const categories = chemistry ? MOLECULAR_CATEGORIES : getEngineeringCategories(models);
  const all: Entry[] = chemistry ? MOLECULAR_CATALOG : models;
  const results: Entry[] = chemistry
    ? filterMolecularCatalog(category, query).filter(e => !geometry || e.entity.geometry === geometry)
    : filterEngineeringCatalog(category, query, models);
  const active = results.find(e => e.id === selected) ?? results[0];
  const inspect = (entry: Entry) => onInspect('entity' in entry ? entry.entity.name : entry.id, 'INSPECTION');

  return <div className="academic">
    <div className="ac-filters">
      <label><Search size={17}/><input type="search" aria-label="Search catalog" placeholder={chemistry ? 'Name or formula' : 'Find a model'} value={query} onChange={e => setQuery(e.target.value)}/></label>
      <div role="group" aria-label="Categories">
        {categories.map(c => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      {chemistry && <select aria-label="Molecular geometry" value={geometry} onChange={e => setGeometry(e.target.value)}>
        <option value="">All geometries</option>
        {geometries.map(g => <option key={g}>{g}</option>)}
      </select>}
    </div>
    <section className="ac-index">
      <h2 id="advis-module-title">{chemistry ? 'MOLECULAR LIBRARY' : 'ENGINEERING CATALOG'}</h2>
      <span aria-live="polite">{results.length} / {all.length}</span>
      <div key={JSON.stringify([query, category, geometry])}>
        {results.map(entry => {
          const { name } = recordOf(entry);
          return <div key={entry.id} className="ac-row" data-active={entry === active}>
            <button aria-label={'Preview ' + name} aria-pressed={entry === active} onClick={() => setSelected(entry.id)}>
              {name}<small>{'entity' in entry ? entry.entity.formula : entry.model.category}</small>
            </button>
            <button disabled={!canOpen(entry)} aria-label={'Inspect ' + name + ' 3D model'} title="Open in 3D" onClick={() => inspect(entry)}><ArrowUpRight size={17}/></button>
          </div>;
        })}
      </div>
    </section>
    {active ? <>
      <figure className="ac-plate">
        <figcaption aria-live="polite">
          <span>Plate {String(all.findIndex(e => e.id === active.id) + 1).padStart(2, '0')} &nbsp; / &nbsp; {recordOf(active).category}</span>
          <h3>{recordOf(active).name}</h3>
        </figcaption>
        <div className="ac-stage">
          <Suspense fallback={<p role="status">Loading preview…</p>}>
            {'entity' in active ? <Molecule key={active.id} formula={active.entity.formula}/> : <Assembly id={active.id}/>}
          </Suspense>
        </div>
      </figure>
      <article className="ac-notes" aria-label={recordOf(active).name}>
        <div key={active.id}><Notes entry={active}/></div>
        <footer>
          {'entity' in active ? <button onClick={() => onBuild(active.entity.name)}>Open molecular builder <ArrowUpRight size={17}/></button> :
            <>
              <button disabled={!canOpen(active)} onClick={() => inspect(active)}>Inspect in 3D <ArrowUpRight size={17}/></button>
              {active.model.capabilities?.explode !== false && <button disabled={!canOpen(active)} onClick={() => onInspect(active.id, 'EXPLODED')}>Open exploded view</button>}
            </>}
        </footer>
      </article>
    </> : <div className="ac-empty"><p>No matching entries</p><button onClick={() => { setCategory('ALL'); setGeometry(''); setQuery(''); }}>Clear filters</button></div>}
  </div>;
}
