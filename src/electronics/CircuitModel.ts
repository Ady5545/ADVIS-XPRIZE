/** Half breadboard, circuit parts, netlist and save/load. Pure logic: no UI, no storage. */

export const CIRCUIT_SCHEMA_VERSION = 1;
export const BREADBOARD_COLUMNS = 30;
export const MAX_CIRCUIT_COMPONENTS = 64;
export const MAX_CIRCUIT_WIRES = 128;
export const MAX_CIRCUIT_IMPORT_CHARS = 64 * 1024;

/** Accepted [min, max] values; anything outside is rejected as invalid. */
export const CIRCUIT_VALUE_LIMITS = {
  voltageV: [0.1, 48],
  resistanceOhm: [0.1, 1e7],
  forwardVoltageV: [0.1, 10],
} as const;

/** Terminal strips "1T".."30T" (a-e), "1B".."30B" (f-j); rails "T+", "T-", "B+", "B-". */
export type StripId = string;
/** "a1".."j30", or a rail hole "T+1".."B-30". */
export type HoleId = string;

type Part<T extends string> = { id: string; type: T; pins: [HoleId, HoleId] };
/** Pin order: SOURCE [positive, negative]; LED [anode, cathode]. */
export type CircuitComponent =
  | (Part<'SOURCE'> & { voltageV: number })
  | (Part<'RESISTOR'> & { resistanceOhm: number })
  | (Part<'LED'> & { forwardVoltageV: number })
  | (Part<'BUTTON'> & { closed: boolean });

export interface CircuitWire { id: string; from: HoleId; to: HoleId }
export interface Circuit { components: CircuitComponent[]; wires: CircuitWire[] }

export type DiagnosticCode =
  | 'INVALID_STRUCTURE' | 'INVALID_VALUE' | 'INVALID_HOLE' | 'OCCUPIED_HOLE'
  | 'SOURCE_SHORT' | 'LED_NO_CURRENT_LIMIT' | 'SINGULAR_SYSTEM' | 'NOT_CONVERGED'
  | 'REVERSED_LED' | 'OPEN_CIRCUIT' | 'FLOATING_PART';

export interface CircuitDiagnostic {
  code: DiagnosticCode;
  severity: 'ERROR' | 'WARNING';
  message: string;
  componentIds: string[];
}

export function stripOfHole(hole: HoleId): StripId | null {
  const match = /^(?:([a-j])|([TB][+-]))([1-9]\d?)$/.exec(hole);
  if (!match || Number(match[3]) > BREADBOARD_COLUMNS) return null;
  return match[2] || `${match[3]}${match[1] <= 'e' ? 'T' : 'B'}`;
}

const VALUE_KEYS = new Map([
  ['SOURCE', 'voltageV'], ['RESISTOR', 'resistanceOhm'], ['LED', 'forwardVoltageV'], ['BUTTON', 'closed'],
] as const);

/** Validates untrusted input and returns a clean copy (unknown fields dropped), or the reasons it is invalid. */
export function validateCircuit(value: unknown):
  { circuit: Circuit; errors: CircuitDiagnostic[] } | { circuit: null; errors: CircuitDiagnostic[] } {
  const errors: CircuitDiagnostic[] = [];
  const fail = (code: DiagnosticCode, message: string, ...componentIds: string[]) => {
    errors.push({ code, severity: 'ERROR', message, componentIds });
  };
  const input = value as { components?: unknown; wires?: unknown } | null;
  if (!input || typeof input !== 'object' || !Array.isArray(input.components) || !Array.isArray(input.wires) ||
      input.components.length > MAX_CIRCUIT_COMPONENTS || input.wires.length > MAX_CIRCUIT_WIRES) {
    fail('INVALID_STRUCTURE', `A circuit needs component and wire lists (at most ${MAX_CIRCUIT_COMPONENTS} and ${MAX_CIRCUIT_WIRES}).`);
    return { circuit: null, errors };
  }

  const ids = new Set<string>();
  const occupied = new Set<string>();
  const claimId = (entry: Record<string, unknown> | null): entry is Record<string, unknown> & { id: string } => {
    const id = entry?.id;
    if (typeof id !== 'string' || !/^[A-Za-z][\w-]{0,63}$/.test(id) || ids.has(id)) {
      fail('INVALID_STRUCTURE', 'Every part and wire needs a unique, simple id.');
      return false;
    }
    ids.add(id);
    return true;
  };
  const claimHole = (hole: unknown, owner: string) => {
    if (typeof hole !== 'string' || !stripOfHole(hole)) fail('INVALID_HOLE', `${owner} uses a hole that does not exist.`, owner);
    else if (occupied.has(hole)) fail('OCCUPIED_HOLE', `Hole ${hole} already holds another lead.`, owner);
    else occupied.add(hole);
  };

  const circuit: Circuit = { components: [], wires: [] };
  for (const part of input.components as Array<Record<string, unknown> | null>) {
    if (!claimId(part)) continue;
    const { id, pins } = part;
    const type = part.type as CircuitComponent['type'];
    const key = VALUE_KEYS.get(type);
    if (!key || !Array.isArray(pins) || pins.length !== 2) {
      fail('INVALID_STRUCTURE', `${id} has an unknown type or does not have two pins.`, id);
      continue;
    }
    claimHole(pins[0], id);
    claimHole(pins[1], id);
    const setting = part[key];
    if (key === 'closed') {
      if (typeof setting !== 'boolean') fail('INVALID_VALUE', `${id}: closed must be true or false.`, id);
    } else {
      const [minimum, maximum] = CIRCUIT_VALUE_LIMITS[key];
      if (typeof setting !== 'number' || !Number.isFinite(setting) || setting < minimum || setting > maximum) {
        fail('INVALID_VALUE', `${id}: ${key} must be a number from ${minimum} to ${maximum}.`, id);
      }
    }
    circuit.components.push({ id, type, pins: [pins[0], pins[1]], [key]: setting } as CircuitComponent);
  }
  for (const wire of input.wires as Array<Record<string, unknown> | null>) {
    if (!claimId(wire)) continue;
    claimHole(wire.from, wire.id);
    claimHole(wire.to, wire.id);
    circuit.wires.push({ id: wire.id, from: wire.from as string, to: wire.to as string });
  }
  return errors.length ? { circuit: null, errors } : { circuit, errors };
}

/** Union-find over string keys; returns the representative lookup. */
export function groupConnected(links: ReadonlyArray<readonly [string, string]>): (key: string) => string {
  const parent = new Map<string, string>();
  const find = (key: string): string => {
    let root = key;
    while (parent.has(root)) root = parent.get(root)!;
    return root;
  };
  for (const [a, b] of links) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) parent.set(rootB, rootA);
  }
  return find;
}

export interface Netlist {
  /** Maps any strip to its net id (a strip id) after wires are applied. */
  netOfStrip: (strip: StripId) => string;
  parts: Array<{ component: CircuitComponent; nets: [string, string] }>;
}

/** Expects a circuit that passed validateCircuit. Only wires merge strips; buttons are handled by the solver. */
export function buildNetlist(circuit: Circuit): Netlist {
  const netOfStrip = groupConnected(circuit.wires.map((wire) => [stripOfHole(wire.from)!, stripOfHole(wire.to)!] as const));
  return {
    netOfStrip,
    parts: circuit.components.map((component) => ({
      component,
      nets: component.pins.map((hole) => netOfStrip(stripOfHole(hole)!)) as [string, string],
    })),
  };
}

export function netAtHole(netlist: Netlist, hole: HoleId): string | null {
  const strip = stripOfHole(hole);
  return strip && netlist.netOfStrip(strip);
}

/** Throws RangeError rather than saving a circuit that could not be loaded again. */
export function serializeCircuit(circuit: Circuit): string {
  const checked = validateCircuit(circuit);
  if (!checked.circuit) throw new RangeError(checked.errors[0].message);
  return JSON.stringify({ schemaVersion: CIRCUIT_SCHEMA_VERSION, ...checked.circuit });
}

export function parseCircuit(content: string): { ok: true; circuit: Circuit } | { ok: false; error: string } {
  if (content.length > MAX_CIRCUIT_IMPORT_CHARS) return { ok: false, error: 'Circuit file exceeds the 64 KB import limit.' };
  let value: unknown;
  try {
    value = JSON.parse(content);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  if ((value as { schemaVersion?: unknown } | null)?.schemaVersion !== CIRCUIT_SCHEMA_VERSION) {
    return { ok: false, error: 'Unsupported circuit schema version.' };
  }
  const checked = validateCircuit(value);
  return checked.circuit ? { ok: true, circuit: checked.circuit } : { ok: false, error: checked.errors[0].message };
}
