import { FLOW_SCENARIOS } from '../explainers/flow/scenarios';
import { CONE_TANK_MODEL, SIMPLY_SUPPORTED_BEAM_MODEL } from '../explainers/physics/models';

// Deterministic and local: keywords pick a built-in visual, labelled numbers fill its inputs.
// The text is untrusted data. Only fixed ids and range-checked numbers leave as parameters.

export const MAX_STUDY_BYTES = 100_000;
export const MAX_PDF_FILE_BYTES = 20_000_000;

/** Decides from name and size alone, so a rejected file is never read. */
export function checkStudyFile({ name, size }: { name: string; size: number }): string | null {
  if (!/\.(txt|md|pdf)$/i.test(name)) return 'Only .txt, .md and .pdf files are supported. Word and other formats are not read.';
  if (size === 0) return 'This file is empty.';
  const limit = /\.pdf$/i.test(name) ? MAX_PDF_FILE_BYTES : MAX_STUDY_BYTES;
  if (size > limit) return `This file is too large. The limit is ${limit / 1000} kB.`;
  return null;
}

export interface Evidence {
  /** Converted to the parameter's unit. */
  value: number;
  raw: string;
  sentence: string;
}

export interface StudyField {
  key: string;
  label: string;
  unit: string;
  defaultValue: number;
  min: number;
  max: number;
  status: 'found' | 'default' | 'ambiguous' | 'out-of-range';
  evidence: Evidence[];
}

export type StudyMatch =
  | { kind: 'physics'; modelId: string; title: string; topicSentence: string; fields: StudyField[]; parameters: Record<string, number> }
  | { kind: 'flow'; scenarioId: string; title: string; topicSentence: string };

type Dimension = 'length' | 'force' | 'flow';

const UNITS: Array<[Dimension, number, string]> = [
  ['flow', 1, 'm(?:³|\\^3|3)\\s?/\\s?s|(?:cubic met(?:re|er)s?) per second'],
  ['flow', 1 / 60, 'm(?:³|\\^3|3)\\s?/\\s?min|(?:cubic met(?:re|er)s?) per minute'],
  ['flow', 0.001, '[Ll]\\s?/\\s?s|(?:lit(?:re|er)s?) per second'],
  ['flow', 0.001 / 60, '[Ll]\\s?/\\s?min|(?:lit(?:re|er)s?) per minute'],
  ['force', 1000, 'kN|[Kk]ilonewtons?'],
  ['force', 1, 'N|[Nn]ewtons?'],
  ['length', 0.001, 'mm|[Mm]illimet(?:re|er)s?'],
  ['length', 0.01, 'cm|[Cc]entimet(?:re|er)s?'],
  ['length', 1000, 'km|[Kk]ilomet(?:re|er)s?'],
  ['length', 1, 'm|[Mm]et(?:re|er)s?'],
];

// Units are case-sensitive (mN is not N). The lookbehind skips exponents, fractions and pieces of
// other numbers; the lookahead skips compound units such as kN/m, N·m and m².
const QUANTITY = new RegExp(
  '(?<![\\w.,^/])([-−]?(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?)[ \\t-]{0,2}' +
    `(?:${UNITS.map(([, , pattern]) => `(${pattern})`).join('|')})` +
    '(?![\\w²³^/·*×]|[.-]\\w| per\\b)',
  'g',
);

interface Rule {
  key: string;
  dimension: Dimension;
  /** "<label> [symbol] [is|=|:] <value>" */
  before?: string;
  /** "<value> <label>" */
  after?: string;
  /** Words earlier in the clause that mean the value is something else. */
  veto?: RegExp;
}

const BEAM_RULES: Rule[] = [
  { key: 'spanM', dimension: 'length', before: 'span(?: length)?|beam (?:of )?length|length of the beam', after: '(?:long )?(?:simply[- ]supported )?(?:span|beam)|long (?:span|beam)' },
  { key: 'loadN', dimension: 'force', before: '(?:point |concentrated |moving )?(?:load|force)', after: '(?:point |concentrated |moving )?(?:load|force)', veto: /distributed|\budl\b|reaction|self[- ]weight/i },
];
const CONE_RULES: Rule[] = [
  { key: 'radiusM', dimension: 'length', before: '(?:top )?radius', after: '(?:top )?radius|in radius' },
  { key: 'tankHeightM', dimension: 'length', before: '(?<!(?:water|liquid) )height', after: 'high\\b|tall\\b|in height', veto: /\b(?:water|liquid) (?:is |level )/i },
  // A volume rate is unambiguous by its unit, so it needs no label.
  { key: 'flowM3ps', dimension: 'flow', veto: /outflow|leak|drain|flows? out|empt/i },
];

interface Found { dimension: Dimension; value: number; raw: string; sentence: string }

function extract(sentences: string[], rules: Rule[]): Map<string, Found[]> {
  const found = new Map<string, Found[]>(rules.map((rule) => [rule.key, []]));
  for (const sentence of sentences) {
    let previousEnd = 0;
    for (const match of sentence.matchAll(QUANTITY)) {
      const start = match.index;
      const end = start + match[0].length;
      const before = sentence.slice(Math.max(previousEnd, start - 80), start);
      const clause = before.split(/[,;]/).pop() ?? '';
      const after = sentence.slice(end, end + 60);
      previousEnd = end;
      // The second half of a range or product ("5 to 10 m", "2 × 3 m") is not a single value.
      if (/\d\s*(?:to|or|and|–|—|-|×|x)\s*$/i.test(sentence.slice(Math.max(0, start - 12), start))) continue;
      const unit = match.findIndex((group, index) => index > 1 && group !== undefined) - 2;
      const [dimension, factor] = UNITS[unit];
      const usable = rules.filter((rule) => rule.dimension === dimension && !rule.veto?.test(clause));
      // A label in front wins; the trailing label is only read when nothing in front claimed the value.
      const rule =
        usable.find((candidate) => !candidate.before && !candidate.after) ??
        usable.find((candidate) => candidate.before && new RegExp(
          `\\b(?:${candidate.before})(?: of the (?:beam|tank|cone))?(?: [A-Za-z])?\\s*(?:is\\b|of\\b|=|:|equals\\b)?\\s*(?:(?:a|about)\\s+)?$`, 'i',
        ).test(before)) ??
        usable.find((candidate) => candidate.after && new RegExp(`^[\\s-]{0,2}(?:${candidate.after})\\b`, 'i').test(after));
      if (!rule) continue;
      const number = Number(match[1].replace(/,/g, '').replace('−', '-'));
      found.get(rule.key)!.push({
        dimension,
        // Rounding hides binary noise such as 150 × 0.01.
        value: Number((number * factor).toPrecision(12)),
        raw: match[0],
        sentence: sentence.length > 240 ? `…${sentence.slice(Math.max(0, start - 100), end + 100)}…` : sentence,
      });
    }
  }
  return found;
}

function physicsMatch(
  model: typeof CONE_TANK_MODEL,
  topicSentence: string,
  sentences: string[],
  rules: Rule[],
): StudyMatch {
  const found = extract(sentences, rules);
  const parameters: Record<string, number> = {};
  const fields = Object.entries(model.simulation.parameterDefinitions ?? {}).map(([key, definition]): StudyField => {
    const evidence = (found.get(key) ?? []).map(({ value, raw, sentence }) => ({ value, raw, sentence }));
    const distinct = [...new Set(evidence.map((item) => item.value))];
    const min = definition.min ?? -Number.MAX_VALUE;
    const max = definition.max ?? Number.MAX_VALUE;
    const status = distinct.length === 0 ? 'default'
      : distinct.length > 1 ? 'ambiguous'
      : distinct[0] >= min && distinct[0] <= max ? 'found'
      : 'out-of-range';
    if (status === 'found') parameters[key] = distinct[0];
    return { key, label: definition.name, unit: definition.unit ?? '', defaultValue: model.simulation.parameters[key], min, max, status, evidence };
  });
  return { kind: 'physics', modelId: model.id, title: model.name, topicSentence, fields, parameters };
}

const words = (text: string) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

// Extra phrasings. Every scenario, including new ones, also matches on its own title.
const FLOW_ALIASES: Record<string, string[]> = {
  'publish-subscribe': ['pub sub', 'publish and subscribe', 'publisher subscriber'],
  'work-queue': ['job queue', 'task queue', 'competing consumers'],
  'database-replication': ['read replica', 'read replicas', 'primary replica replication'],
  'hydraulic-pump-flow': ['hydraulic pump', 'hydraulic pumps'],
};

// shortcut: keyword rules do not understand negation ("not a simply supported beam"); the user's
// confirmation step covers it. Revisit if more built-in visuals make keywords collide.
export function matchStudyText(input: string): StudyMatch[] {
  const text = input.slice(0, MAX_STUDY_BYTES);
  const sentences = text.split(/\r?\n|(?<=[.!?])\s+/).map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const first = (pattern: RegExp) => sentences.find((sentence) => pattern.test(sentence));
  const matches: StudyMatch[] = [];

  const supported = first(/simply[- ]supported/i);
  const otherBeam = /cantilever|fixed[- ](?:end|beam)|continuous beam/i.test(text);
  const beamTopic = /\bbeams?\b/i.test(text)
    ? supported ?? (otherBeam ? undefined : first(/(?:point|concentrated) load/i))
    : undefined;
  if (beamTopic) matches.push(physicsMatch(SIMPLY_SUPPORTED_BEAM_MODEL, beamTopic, sentences, BEAM_RULES));

  // The cone and the vessel must be named together; only filling is modelled.
  const coneTopic = first(/\bcon(?:e|ical)(?:[- ]shaped)?[- ](?:\w+ )?(?:tank|vessel|reservoir|container)\b|\b(?:tank|vessel|reservoir|container) (?:is |shaped like |in the shape of )(?:a |an )?(?:inverted )?con(?:e|ical)/i);
  if (coneTopic && /\bfill|pour|inflow|flows? in|pumped in/i.test(text)) {
    matches.push(physicsMatch(CONE_TANK_MODEL, coneTopic, sentences, CONE_RULES));
  }

  for (const scenario of FLOW_SCENARIOS) {
    const phrases = [scenario.title, ...(FLOW_ALIASES[scenario.id] ?? [])].map(words);
    const topic = sentences.find((sentence) => phrases.some((phrase) => words(sentence).includes(phrase)));
    if (topic) matches.push({ kind: 'flow', scenarioId: scenario.id, title: scenario.title, topicSentence: topic.slice(0, 240) });
  }
  return matches;
}
