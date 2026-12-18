import { readQuarkQuestion } from '../../shared/quark-question.mjs';
import { menuItems } from '../navigation';
import { MOLECULAR_CATALOG, getEngineeringCatalog } from '../scientific/ScientificCatalog';

export type NavigationMatch = { id: string; kind: 'view' | 'model' | 'molecule'; label: string; description: string };
type CatalogEntry = NavigationMatch & { aliases: string[]; keywords: string };

const viewNames: Record<string, [string, string]> = {
  home: ['Workstation home', 'home|dashboard'],
  engineering: ['Engineering', 'engineering systems|engineering library|mechanical systems'],
  molecules: ['Molecular Library', 'molecules|chemistry library|molecular models|chemistry'],
  lessons: ['Learning Studio', 'lessons|guided learning|lesson library'],
  'cad-lab': ['CAD Reference Lab', 'cad lab|cad|step import|import step|reference models'],
  'innovation-lab': ['Innovation Lab', 'innovation workshop|parametric design|parametric modeling'],
  compare: ['Compare', 'comparison|compare systems|compare models'],
  demonstration: ['Demonstrations', 'demos|demo|demonstration'],
  'physics-explainers': ['Physics Explainers', 'physics explainer|physics|beam|tank|mechanics'],
  'flow-explainer': ['Flow Explainer', 'flow|fluid dynamics|hydraulics|pump'],
  practice: ['Practice', 'practice index|exercises|worksheet'],
  study: ['Study to Visual', 'study visualizer|study|notes|pdf'],
  'electronics-bench': ['Electronics Bench', 'electronics|electrical engineering|circuits|circuit simulator|breadboard|design circuits'],
  'robot-templates': ['Robot Templates', 'robots|robotics|robot builder'],
  'pattern-studio': ['Pattern Studio', 'sewing|pattern drafting|garment design'],
};

const toolsAndMolecules: CatalogEntry[] = [
  ...menuItems.filter(item => item.id !== 'junior').map(item => {
    const [label, aliases = ''] = viewNames[item.id] ?? [item.label];
    return { id: item.id, kind: 'view' as const, label, description: item.description ?? item.section ?? item.orb ?? item.label, aliases: [item.id, item.label, label, ...aliases.split('|').filter(Boolean)], keywords: item.section ?? item.orb ?? item.label };
  }),
  ...MOLECULAR_CATALOG.filter(entry => entry.hasLocalModel).map(({ id, entity }) => ({
    id, kind: 'molecule' as const, label: entity.name, description: `${entity.formula} · ${entity.category}`,
    aliases: [id, entity.name, entity.formula, entity.iupacName ?? ''],
    keywords: [entity.category, entity.description, entity.geometry, entity.molecularGeometry, entity.hybridization, entity.vseprClass, 'chemistry molecule'].join(' '),
  })),
];

function catalog(): CatalogEntry[] {
  return [...toolsAndMolecules, ...getEngineeringCatalog().filter(({ model }) => model.modelStatus === 'AVAILABLE').map(({ model }) => ({
    id: model.id, kind: 'model' as const, label: model.name, description: model.category,
    aliases: [model.id, model.name, ...(model.id === 'v8_engine' ? ['v8', 'v8 engine'] : model.id === 'v12_engine' ? ['v12', 'v12 engine'] : [])],
    keywords: [model.category, model.description, ...Object.entries(model.capabilities ?? {}).filter(([, enabled]) => enabled === true).map(([key]) => key)].join(' '),
  }))];
}

type NavigationIntent =
  | { kind: 'none' }
  | { kind: 'control'; command: 'back' | 'close' | 'home' }
  | { kind: 'match'; match: NavigationMatch }
  | { kind: 'choices'; choices: NavigationMatch[] };

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const fillers = new Set(['a', 'an', 'the', 'me', 'for', 'about', 'on', 'with', 'in', 'of', 'to', 'and', 'can', 'i', 'model', 'models', 'tool', 'tools']);
const singular = (word: string) => word.length > 4 ? word.replace(/(?:ies|s)$/, ending => ending === 'ies' ? 'y' : '') : word;
const tokens = (value: string) => normalize(value).split(' ').filter(word => word && !fillers.has(word)).map(singular);

function searchCatalog(query: string) {
  const words = tokens(query);
  return catalog().flatMap(entry => {
    const names = new Set(tokens(entry.aliases.join(' ')));
    const details = new Set(tokens(entry.keywords));
    if (!words.length || !words.every(word => names.has(word) || details.has(word))) return [];
    return [{ entry, score: words.filter(word => names.has(word)).length }];
  }).sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label)).map(({ entry }) => entry);
}

export function resolveNavigationIntent(input: string): NavigationIntent {
  if (readQuarkQuestion(input).answerOnly) return { kind: 'none' };
  const text = normalize(input).replace(/^(?:(?:can|could|would|will) you )?(?:please )?/, '').replace(/ please$/, '');
  if (/^(?:go back|back|previous workspace)$/.test(text)) return { kind: 'control', command: 'back' };
  if (/^(?:close|close this|close it|close workspace|exit this|close module)$/.test(text)) return { kind: 'control', command: 'close' };
  if (/^(?:(?:go|return|back) (?:to )?)?(?:workstation )?home$/.test(text)) return { kind: 'control', command: 'home' };
  const search = text.match(/^(?:find|look for|search(?: the (?:workstation )?catalog)?(?: for)?) (.+)$/);
  if (search) return { kind: 'choices', choices: searchCatalog(search[1]) };
  const command = text.match(/^(?:open|show|load|display|render|visualize|visualise|launch|browse|navigate to|go to|bring up|take me to) (?:me )?(?:the |a |an )?(.+)$/);
  if (!command) return { kind: 'none' };
  const exact = catalog().filter(entry => entry.aliases.some(alias => normalize(alias) === command[1] || (entry.kind === 'model' && normalize(alias) === command[1].replace(/ (?:3d )?model$/, ''))));
  if (exact.length === 1) return { kind: 'match', match: exact[0] };
  return exact.length ? { kind: 'choices', choices: exact } : { kind: 'none' };
}
