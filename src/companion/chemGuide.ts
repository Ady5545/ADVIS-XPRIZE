import { readQuarkQuestion } from '../../shared/quark-question.mjs';
import { CHEMISTRY_DATABASE, normalizeChemicalInput, resolveChemicalEntity, type ChemicalEntity } from '../LearnEngine/ChemistryDatabase';
import type { SessionMoleculeContextType } from '../LearnEngine/SessionMoleculeContext';

type Reply = {reply: string; source?: string; status?: boolean; open?: string};
type Session = Pick<SessionMoleculeContextType, 'molecule' | 'analysis' | 'selectedAtomId' | 'selectedBondId' | 'executeStructuredAction'>;
const elements: Record<string, string> = {
  B:'boron', C:'carbon', H:'hydrogen', O:'oxygen', N:'nitrogen', F:'fluorine',
  Cl:'chlorine', Na:'sodium', P:'phosphorus', S:'sulfur',
};
const candidates: Record<string, string> = {
  c2: 'diatomic carbon or a two-carbon compound such as ethane',
  alcohol: 'ethanol, methanol or propan-2-ol',
  sugar: 'glucose, fructose or sucrose',
  salt: 'sodium chloride or potassium chloride',
  c2h6o: 'ethanol or dimethyl ether',
  c6h6: 'benzene or another isomer such as fulvene',
  c6h12o6: 'glucose, fructose or galactose',
  propanol: 'propan-1-ol or propan-2-ol',
  butanol: 'butan-1-ol, butan-2-ol or another isomer',
  xylene: 'o-xylene, m-xylene or p-xylene',
};
const source = (entity: ChemicalEntity) => 'ADVIS chemistry teaching data · ' + entity.name + ' (' + entity.formula + ')';

function describe(entity: ChemicalEntity, text: string) {
  const counts = new Map<string, number>();
  for (const [, symbol, n] of entity.formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    counts.set(symbol, (counts.get(symbol) ?? 0) + Number(n || 1));
  }
  const atoms = [...counts].map(([symbol, n]) => n + ' ' + (elements[symbol] ?? symbol)).join(', ');
  const intro = entity.name + ' (' + entity.formula + ') — ' + atoms + '. ' + entity.bondTypes + '. ';
  if (entity.bondType === 'IONIC') return intro + entity.lewisStructure.description;
  if (entity.vseprClass === 'Diatomic') return intro + 'Two atoms define a straight line. A bond angle needs three atoms, so no bond angle is defined. ' + entity.polarity + '.';
  const shape = entity.molecularGeometry + ' · ' + entity.bondAngles + '. ';
  if (/quick answer|briefly|simple terms/i.test(text)) return intro + shape;
  const details = /why|explain|technical|teach|detail|vsepr/i.test(text) ? ' ' + entity.vseprExplanation : '';
  return intro + shape + 'VSEPR ' + entity.vseprClass + '. Teaching hybridization model: ' + entity.hybridization + '. ' + entity.polarity + '.' + details;
}

function currentGraph(session: Session): Reply {
  const graph = session.molecule!;
  const data = graph.metadata;
  const kind = data?.coordinateType;
  const label = kind === 'local_library_3d' ? 'ADVIS local teaching coordinates'
    : kind === 'source_3d' ? 'Source-supplied conformer'
    : kind === 'generated_3d' ? 'Generated 3D conformer'
    : 'Builder graph with illustrative coordinates';
  const ref = [label, data?.source, data?.sourceUrl].filter(Boolean).join(' · ');
  const names = [...new Set(graph.atoms.map(atom => elements[atom.element] ?? atom.element))];
  const bonds = new Map<string, number>();
  const symbols = new Map(graph.atoms.map(atom => [atom.id, atom.element]));
  for (const bond of graph.bonds) {
    const key = [symbols.get(bond.atomA), symbols.get(bond.atomB)].sort().join('–') + ' ' + bond.type + ' order ' + bond.order;
    bonds.set(key, (bonds.get(key) ?? 0) + 1);
  }
  const links = [...bonds].map(([key, count]) => count + ' × ' + key).join(', ');
  const validation = data?.validation?.valid ? 'Graph validation passed. This does not establish experimental accuracy.' : 'No source validation for this graph.';
  return { reply: graph.atoms.length + ' atoms (' + names.join(', ') + '), ' + graph.bonds.length + ' bonds. ' + links + '. ' + label + '. ' + validation, source: ref };
}

export function chemGuide(input: string, session: Session): Reply | null {
  const { answerOnly } = readQuarkQuestion(input);
  const text = normalizeChemicalInput(input).replace(/[.!?]+$/, '').toLowerCase().replace(/^(?:(?:can|could|would|will) you )?(?:please )?/, '');
  const graph = session.molecule;
  if (graph && /^(?:how (?:do|can) i (?:edit|build|add|change)|help me edit|guide me through (?:the )?(?:builder|molecule))/.test(text) && /atom|bond|molecule|builder/.test(text)) {
    return {reply: 'Select an atom in the builder, then say “add hydrogen”. To change a bond, select it and say “make this bond double”. The builder checks valence before applying either change. ' + (session.analysis?.warnings.join(' ') ?? ''), source: 'ADVIS Molecular Builder · educational valence rules'};
  }
  if (graph && !answerOnly) {
    const add = /^add (?:an? )?(hydrogen|carbon|oxygen|nitrogen|h|c|o|n)(?: atom)?(?: to (?:the )?(?:selected|this) atom)?$/.exec(text);
    const change = /^(?:make|set|change) (?:this|the selected|the) bond (?:to )?(single|double|triple)$/.exec(text);
    if (add || change) {
      if (add && !session.selectedAtomId) return {reply:'Select the atom that should receive the new bond first.'};
      if (change && !session.selectedBondId) return {reply:'Select the bond you want to change first.'};
      const result = add
        ? session.executeStructuredAction({type:'ADD_ATOM',targetElement:add[1][0].toUpperCase(),parentAtomId:session.selectedAtomId!})
        : session.executeStructuredAction({type:'CHANGE_BOND_ORDER',targetBondId:session.selectedBondId!,bondOrder:['','single','double','triple'].indexOf(change![1])});
      return {status:true,reply:(result.message ?? 'Check the current selection in Molecular Builder.') + (result.success ? ' Say “undo molecule edit” to reverse this.' : ''),source:'ADVIS Molecular Builder · educational valence rules'};
    }
  }

  const display = !answerOnly && /^(?:show|display|open|load|draw|render|visuali[sz]e|bring up|let me see) (?:me )?(?:the |a |an )?(?:(?:3d |molecular |chemical )*(?:structure|molecule|compound|model) of )?(.+)$/.exec(text);
  const target = display ? display[1].replace(/(?: and (?:explain|describe|name|tell) .*)$/, '').replace(/ (?:molecular |chemical )?(?:structure|molecule|model|compound)$/, '') : text;
  const topic = target.replace(/^(?:what is|explain|describe|tell me about) (?:the )?/, '');
  if (Object.prototype.hasOwnProperty.call(candidates, topic)) {
    return {reply:'Which compound do you mean — ' + candidates[topic] + '? Please give a specific name or PubChem CID.'};
  }
  if (display) {
    const entity = resolveChemicalEntity(target, true);
    if (!entity) return null;
    return {open:entity.name, reply:describe(entity,text), source:source(entity)};
  }
  const words = ' ' + text.replace(/[,?:]/g,' ') + ' ';
  const named = Object.values(CHEMISTRY_DATABASE).filter(entity =>
    [entity.name,entity.formula,entity.iupacName,entity.name === 'D-Glucose' ? 'glucose' : undefined].some(name => name && words.includes(' ' + name.toLowerCase() + ' ')));
  if (/\b(?:compare|versus|vs|difference between)\b/.test(text) && named.length) {
    if (named.length !== 2) return {reply:'Choose two distinct teaching entries, for example “compare water and ammonia”.'};
    if (/boiling|melting|density|mass|energy/.test(text)) return {reply:'I can compare structure and polarity from these teaching entries. That property is unavailable here.'};
    return {reply:'Structure and bonding comparison. ' + named.map(e => describe(e,'')).join('\n'),source:named.map(source).join(' · ')};
  }
  if (graph && /^(?:check|explain|show) (?:the |my )?(?:valence|valence errors?|valence warnings?)$/.test(text)) {
    return {reply:session.analysis?.warnings.join(' ') || 'No warnings from the current educational valence check. This does not establish stability.',source:'ADVIS Molecular Builder · educational valence rules'};
  }
  const aboutGraph = graph && /\b(this molecule|this structure|current molecule|its atoms|its bonds|its geometry|coordinates|provenance)\b/.test(text);
  if (aboutGraph && (!named.length || /coordinates|provenance/.test(text))) {
    const result = currentGraph(session);
    const entity = graph.metadata?.name && resolveChemicalEntity(graph.metadata.name,true);
    if (entity && /shape|geometry|angles|vsepr|hybridization/.test(text)) {
      return {reply:describe(entity,text),source:source(entity)};
    }
    return result;
  }
  if (named.length === 1 && /\b(?:melting|freezing|boiling|density|pressure|temperature|heat|mass|energy)\b/.test(text)) return null;
  if (named.length === 1 && (answerOnly || /^(?:compare|explain|describe)|\?$/.test(input)) &&
    /atom|bond|geometry|angle|shape|vsepr|hybrid|polar|bent|linear|lone pair|^explain |^describe |^what is |^teach me |^tell me about |^technical detail|^quick answer/.test(text)) {
    return {reply:describe(named[0],text),source:source(named[0])};
  }
  return null;
}
