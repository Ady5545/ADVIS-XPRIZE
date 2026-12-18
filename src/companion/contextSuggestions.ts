import type { ObjectMetadata } from '../SpatialLibrary';
import type { BenchState } from './benchGuide';

export type SuggestionInput = {
  view: string;
  bench: BenchState | null;
  cad: 'import' | 'loaded' | 'selected';
  workshop: boolean;
  lesson: 'step' | 'inspect' | 'chemistry' | null;
  model?: ObjectMetadata;
  selectedId: string | null;
  filtered: boolean;
  exploded: boolean;
  guideStep: number;
  playing: boolean;
  editable: boolean;
  canUndo: boolean;
  editor: boolean;
  molecule: boolean;
  moleculeEdited: boolean;
  spatial: boolean;
};

type Step = [label: string, command: string];
const home: Step[] = [
  ['Browse engineering systems', 'Open Engineering'],
  ['Open molecular library', 'Open Molecular Library'],
  ['Open Learning Studio', 'Open Learning Studio'],
  ['Load a V8 engine', 'Open V8 engine'],
];
const tools: Record<string, Step[]> = {
  compare: [['Compare V8 and V12', 'compare V8 and V12'], ['Find assemblies', 'open engineering']],
  demonstration: [['Physics examples', 'open physics explainers'], ['Flow examples', 'open flow explainer']],
  'pattern-studio': [['Open CAD Reference Lab', 'open CAD Reference Lab'], ['Explore design tools', 'open Innovation Lab']],
  gestures: [['Open settings', 'open settings']],
  telemetry: [['Gesture controls', 'open gesture control']],
  settings: [['Gesture controls', 'open gesture control'], ['View telemetry', 'open telemetry']],
  about: [['Explore demonstrations', 'open demonstrations'], ['Browse lessons', 'open Learning Studio']],
  engineering: [['Find engines', 'find engines'], ['Find electronics', 'find electronics']],
  molecules: [['Inspect water', 'show water'], ['Compare water and ammonia', 'compare water and ammonia']],
  'innovation-lab': [['Explain inputs', 'Explain experiment inputs'], ['Summarize results', 'Summarize experiment results']],
  'physics-explainers': [['Beam equation', 'Explain the beam equation'], ['Tank equation', 'Explain the cone tank equation']],
  'flow-explainer': [['Flow equation', 'Explain the continuity equation'], ['Quiz on flow', 'Quiz me on hydraulics']],
  lessons: [['Open Practice', 'open practice'], ['Study from notes', 'open study to visual']],
  practice: [['Give me a hint', 'hint'], ['Check my answer', 'check my answer']],
  study: [['Open Practice', 'open practice'], ['Browse lessons', 'open learning studio']],
};

function toolSteps(ctx: SuggestionInput): Step[] {
  const {view, bench} = ctx;
  if (view === 'electronics-bench') {
    const solver: Step = ['Solver assumptions', 'Explain solver assumptions'];
    const part: Step = ['Identify selection', 'Identify this component'];
    const diagnose: Step = ['Explain diagnostics', 'Explain circuit diagnostics'];
    const pins: Step = ['Check pin activity', 'Which pins are high?'];
    switch (bench) {
      case 'empty': return [['Wire an LED', 'How do I wire an LED circuit?'], solver];
      case 'fault': return [diagnose, solver];
      case 'selected-fault': return [diagnose, part];
      case 'selected': return [part, ['Read current', 'Read current'], ['Terminal voltages', 'Read voltage']];
      case 'solved': return [['Probe voltage', 'Read voltage'], pins, solver];
      default: return [solver];
    }
  }
  if (view === 'robot-templates') {
    const motion: Step = ['Explain motion', 'Explain robot motion'];
    if (bench === 'manual' || !bench) return [motion];
    if (bench === 'blocked') return [['Check program', 'Explain program error'], ['Open Electronics Bench', 'open electronics bench']];
    return [motion, ['Inspect pins', 'Which pins are high?']];
  }
  if (view === 'cad-lab') {
    if (ctx.cad === 'import') return [['Import guidance', 'How do I import CAD files?'], ['Compare files', 'How do I compare two CAD files?']];
    return [ctx.cad === 'selected' ? ['Describe selection', 'Describe selected part'] : ['Describe model', 'Describe this model'],
      ['Measure distance', 'measure distance'], ['Last measurement', 'What is the last measurement?']];
  }
  return tools[view] ?? [];
}

export function contextSuggestions(ctx: SuggestionInput): Step[] {
  if (ctx.editor) return [['Edit dimensions', 'edit help'], ['Close editor', 'close this']];
  if (ctx.workshop) return [...tools['innovation-lab'], ['Close workshop', 'close this']];
  if (ctx.view !== 'home') {
    const steps = toolSteps(ctx);
    return steps.length < 3 ? [...steps, ['Go back', 'go back'], ['Workstation home', 'return home']] : [...steps, ['Go back', 'go back']];
  }
  if (ctx.lesson === 'inspect') return [['Return to lesson', 'go back'], ['Give me a hint', 'hint']];
  if (ctx.lesson === 'step') return [['Give me a hint', 'hint'], ['Explain this step', 'explain this step'], ['Quiz me', 'quiz me'], ['Close lesson', 'close this']];
  if (ctx.lesson === 'chemistry') return [['Open molecular library', 'open molecular library'], ['Close lesson', 'close this']];
  const close: Step = ['Close model', 'close this'];
  if (ctx.editable) return [
    ctx.canUndo ? ['Undo edit', 'undo model edit'] : ['Editing help', 'edit help'],
    ['Review assumptions', 'Which dimensions were supplied or inferred?'], ['Edit model', 'open model editor'], close,
  ];
  if (ctx.molecule) return [
    ['Atoms and bonds', 'Describe this molecule'], ['Coordinate source', 'Where did these coordinates come from?'],
    ctx.moleculeEdited ? ['Undo molecule edit', 'undo molecule edit'] : ['Builder help', 'How can I edit this molecule?'], ['Close molecule', 'close this'],
  ];
  const model = ctx.model;
  if (!model) return ctx.spatial ? [close] : home;

  const options: Step[] = [];
  const engine = model.id === 'v8_engine' || model.id === 'v12_engine';
  const mechanism = model.id === 'sg90_servo' || model.id === 'heliomotion';
  const selected = model.components.find(part => part.id === ctx.selectedId);
  if (ctx.filtered) options.push(['Show all parts', 'show all parts']);
  if (ctx.exploded && model.capabilities?.explode) options.push(['Reassemble', 'reassemble']);
  if (ctx.guideStep >= 0 && (engine || mechanism)) options.push([engine ? 'Next stroke' : 'Next step', 'next step']);
  if (selected) {
    options.push(['Explain this part', 'What does this part do?']);
    if (!ctx.filtered && model.capabilities?.isolate && selected.interactionEnabled !== false) options.push(['Isolate selection', 'isolate this part']);
  }
  if (ctx.guideStep < 0) {
    if (engine) options.push(['Four-stroke tour', 'walk me through the four-stroke cycle'], ['Inspect crankshaft', 'select crankshaft']);
    if (mechanism) options.push(['Trace mechanism', 'walk me through this mechanism']);
  }
  if (engine) options.push(ctx.playing ? ['Pause engine', 'pause engine'] : ['Resume engine', 'resume engine']);
  if (!ctx.exploded && model.capabilities?.explode) options.push(['Explode model', 'explode the model']);
  options.push(['Model capabilities', 'What can I do with this model?'], ['Compare assemblies', 'open compare']);
  return [...options.slice(0, 3), close];
}
