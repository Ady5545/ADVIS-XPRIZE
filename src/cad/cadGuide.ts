import type { CadAIComponentCandidate, CadAIModelEvidenceContext } from './CadTypes';
import { resolveCadComponentQuery } from './CadComponentCatalog';

const importHelp = 'In CAD Reference Lab choose Import Model. STEP/STP and BREP/BRP use CAD-kernel tessellation with workspace dimensions in mm. GLB, GLTF, OBJ, STL, FBX, PLY, 3MF, DAE, AMF, 3DS, USDZ and VTK are visual imports with unverified source units. ZIP packages are accepted. In the component editor you can rename, recolor, move, rotate or scale parts in the viewer. This does not edit the source feature tree. Reset transforms restores the transform settings for all parts.';

export type CadGuideEvent = { query: string; reply?: string };

export function cadGuide(text: string, context: CadAIModelEvidenceContext | null, view: string): string | null {
  const inLab = view === 'cad-lab';
  if (/\b(?:import(?:ing|s)?|file formats?|supported formats?|upload(?:ing|s)?|supported file types?)\b/i.test(text) &&
      (inLab || /\b(?:cad|3d files?|step(?: files?)?|stp|brep|glb|gltf|obj|stl)\b/i.test(text)) &&
      !/\b(?:imported|importing) (?:part|component|model)\b/i.test(text)) return importHelp;
  if (!inLab) return null;
  if (/\b(?:which units|what units|after import|how (?:do|can) i edit|what can i edit)\b/i.test(text)) return importHelp;
  if (/\b(?:compare (?:two )?(?:cad )?(?:models|files|assemblies)|compare with another)\b/i.test(text)) {
    return 'Import your first reference, then choose Compare With and pick the second file. Check the units on both models before interpreting size differences.';
  }
  if (!context) return /^(?:select|isolate|measure|compare|highlight)\b/i.test(text.trim()) ? 'Import a reference in CAD Reference Lab first.' : null;
  const detail: CadGuideEvent = { query: text };
  window.dispatchEvent(new CustomEvent('advis:cad-component-query', { detail }));
  return detail.reply ?? null;
}

type Part = CadAIComponentCandidate;
type Inspection = {
  parts: Part[];
  selected: Part | null;
  bounds: (id: string) => number[];
  units: string;
  source: string;
  last?: { kind: string; value: number; units: string };
};
type Result = {
  reply: string;
  selection?: string;
  isolate?: boolean;
  restore?: boolean;
  measure?: 'distance' | 'angle' | 'stop';
  choices?: Array<{ id: string; name: string; category: string }>;
};

/** Pure interpretation. Only explicit commands return a canvas mutation. */
export function inspectCad(text: string, ctx: Inspection): Result | null {
  const input = text.trim().replace(/[?.!]+$/, '').replace(/^(?:(?:can|could|would) you )?(?:please )?/i, '');
  const source = 'Source: ' + ctx.source + ' · imported mesh, before viewer edits.';
  const dimensions = (part: Part) => ctx.bounds(part.id).map(n => Number(n.toPrecision(5))).join(' × ') + ' ' + ctx.units;
  const describe = (part: Part) => part.name + ' (' + (part.identificationConfidence ?? 'unknown label origin') + '). Approximate X × Y × Z bounds: ' + dimensions(part) + '.';

  if (/^(?:show all (?:parts|components)|restore all(?: parts| components)?|clear isolation|unisolate)$/i.test(input)) return { restore: true, reply: 'Restoring visibility for all remaining components.' };
  if (/^(?:stop measuring|stop measurement|exit measurement mode)$/i.test(input)) return { measure: 'stop', reply: 'Leaving measurement mode.' };
  const mode = /^(?:measure(?: the)?|start measuring|start) (?:an? )?(distance|angle)(?: measurement)?$/i.exec(input);
  if (mode || /^measure distance between .+ and .+$/i.test(input)) {
    const angle = mode?.[1].toLowerCase() === 'angle';
    return { measure: angle ? 'angle' : 'distance', reply: (angle ? 'Pick three points with the vertex second for an angle in degrees.' : 'Pick two surface points for a distance in viewer units. This includes current transforms.') + ' Say “stop measuring” to exit.' };
  }
  if (/\b(?:last|latest|current) measurement\b/i.test(input)) return { reply: ctx.last ? 'Recorded viewer ' + ctx.last.kind + ': ' + ctx.last.value.toFixed(3) + ' ' + ctx.last.units + '. Source: CAD measurement log, at the time of picking.' : 'No measurement recorded. Say “measure distance” or “measure angle”.' };
  if (/^how (?:can|do) i (?:measure|compare|isolate|select)/i.test(input)) return { reply: 'Use part names from Explorer. Try “isolate [name]”, “show all parts”, “measure distance”, “measure angle” or “compare [name] and [name]”.' };
  if (/^(?:explain the imported model|give me a structured, layered explanation of the currently imported model|what can i do with this model|describe this model)/i.test(input)) {
    return { reply: ctx.parts.length + ' components. Labels include ' + ctx.parts.slice(0, 5).map(p => p.name).join(', ') + '. ' + (ctx.selected ? describe(ctx.selected) : '') + ' Use Explorer to select or isolate a part. Say “measure distance” to pick points. Labels do not establish engineering function. ' + source };
  }
  const resolve = (name: string): Part | Result => {
    if (/^(?:the )?(?:this|it|that|selected|current|(?:this|that|selected|current) (?:imported )?(?:component|part))$/i.test(name)) return ctx.selected ?? { reply: 'Select a component in Explorer first.' };
    const exact = ctx.parts.find(p => p.id === name);
    if (exact) return exact;
    const result = resolveCadComponentQuery('select ' + name, ctx.parts, true);
    if (result.status === 'matched') return ctx.parts.find(p => p.id === result.componentId)!;
    if (result.status === 'ambiguous') return { choices: result.candidates, reply: 'Which part? ' + result.candidates.map(p => p.name + ' (' + p.id + ')').join(', ') + '. Use the full ID.' };
    return { reply: 'No matching imported part for “' + name + '”. Check the labels in Explorer.' };
  };
  const pair = /^(?:compare|what is the difference between) (.+?) (?:and|with|vs\.?|versus) (.+)$/i.exec(input);
  if (pair) {
    const left = resolve(pair[1]), right = resolve(pair[2]);
    if ('reply' in left) return { reply: left.reply };
    if ('reply' in right) return { reply: right.reply };
    return { reply: left.id === right.id ? 'Both names identify the same part.' : describe(left) + ' ' + describe(right) + ' ' + source };
  }
  const command = /^(select|highlight|isolate|locate|find|show me|measure|describe|explain) (?:the )?(.+)$/i.exec(input);
  const aboutSelected = /\b(?:selected|this|that|current) (?:imported )?(?:component|part)\b|^what (?:is|does) it\b/i.test(input);
  if (!command && !aboutSelected) return null;
  const verb = command?.[1].toLowerCase();
  const act = verb && !['measure', 'describe', 'explain'].includes(verb);
  if (verb === 'show me' && /^(how|what|why|where|when)\b/i.test(command![2])) return null;
  const part = resolve(aboutSelected && !act ? 'selected' : command![2]);
  if ('reply' in part) return act ? part : { reply: part.reply };
  if (act) return { selection: part.id, isolate: verb === 'isolate', reply: (verb === 'isolate' ? 'Isolating ' : 'Selecting ') + part.name + '. Say “show all parts” to restore visibility.' };
  return { reply: describe(part) + (part.segmentation ? ' Segmentation: ' + part.segmentation + '.' : '') +
    (part.vertices != null ? ' Vertices: ' + part.vertices + '.' : '') + (part.triangles != null ? ' Triangles: ' + part.triangles + '.' : '') +
    ' Labels and geometry cannot verify function, material or performance. ' + source };
}
