/**
 * A small step sequencer for virtual Arduino-style digital pins. It does NOT run, compile or emulate
 * Arduino C++: it only sets pins HIGH or LOW and waits in simulated time. Pure logic: no UI, no timers.
 */
import { buildNetlist, groupConnected, netAtHole, stripOfHole, validateCircuit, BREADBOARD_COLUMNS } from './CircuitModel';
import type { Circuit, CircuitComponent, CircuitDiagnostic, DiagnosticCode, HoleId } from './CircuitModel';
import { solveCircuit } from './CircuitSolver';

export const SEQUENCER_PINS: readonly string[] = Array.from({ length: 14 }, (_, i) => `D${i}`);
export const SEQUENCER_LIMITS = {
  maxSteps: 200, // all steps, including nested ones; a REPEAT counts as one
  maxDepth: 3, // nested REPEAT blocks
  maxRepeatCount: 1000,
  maxWaitMs: 60_000,
  maxTextChars: 8 * 1024,
  maxSamples: 2000,
} as const;

export type SequenceStep =
  | { op: 'SET'; pin: string; high: boolean }
  | { op: 'WAIT'; ms: number }
  | { op: 'REPEAT'; count: number; steps: SequenceStep[] };
export interface SequenceProgram { steps: SequenceStep[]; loopForever: boolean }
export type ProgramResult = { program: SequenceProgram; error: null } | { program: null; error: string };
/** A pin that is absent is LOW. */
export type PinStates = Record<string, boolean>;

const isWhole = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** Validates untrusted input and returns a clean copy. */
export function validateProgram(value: unknown): ProgramResult {
  const { maxSteps, maxDepth, maxRepeatCount, maxWaitMs } = SEQUENCER_LIMITS;
  let total = 0;
  let error = '';
  const copy = (list: unknown, depth: number): SequenceStep[] => {
    const out: SequenceStep[] = [];
    if (!Array.isArray(list)) {
      error ||= 'Steps must be a list.';
      return out;
    }
    for (const step of list) {
      if (error) break;
      if (++total > maxSteps) error = `A program can have at most ${maxSteps} steps.`;
      else if (step?.op === 'SET' && SEQUENCER_PINS.includes(step.pin) && typeof step.high === 'boolean') {
        out.push({ op: 'SET', pin: step.pin, high: step.high });
      } else if (step?.op === 'WAIT' && isWhole(step.ms, 0, maxWaitMs)) {
        out.push({ op: 'WAIT', ms: step.ms });
      } else if (step?.op === 'REPEAT' && isWhole(step.count, 1, maxRepeatCount)) {
        if (depth >= maxDepth) error = `REPEAT blocks can be nested at most ${maxDepth} deep.`;
        else out.push({ op: 'REPEAT', count: step.count, steps: copy(step.steps, depth + 1) });
      } else error = 'A step is unknown or has a value outside the allowed range.';
    }
    return out;
  };
  const input = value as { steps?: unknown; loopForever?: unknown } | null;
  if (typeof input?.loopForever !== 'boolean') return { program: null, error: 'A program needs steps and a loopForever flag.' };
  const steps = copy(input.steps, 0);
  return error ? { program: null, error } : { program: { steps, loopForever: input.loopForever }, error: null };
}

/**
 * Text form, one instruction per line, case-insensitive, "#" starts a comment:
 * HIGH D13 | LOW D13 | WAIT <ms> | REPEAT <count> ... END | LOOP FOREVER (first instruction only).
 */
export function parseProgramText(text: string): ProgramResult {
  const { maxSteps, maxDepth, maxRepeatCount, maxWaitMs, maxTextChars } = SEQUENCER_LIMITS;
  if (typeof text !== 'string' || text.length > maxTextChars) {
    return { program: null, error: `Program text must be at most ${maxTextChars} characters.` };
  }
  const program: SequenceProgram = { steps: [], loopForever: false };
  const open: Array<{ steps: SequenceStep[]; line: number }> = [{ steps: program.steps, line: 0 }];
  let total = 0;
  let seen = 0;
  for (const [index, raw] of text.split('\n').entries()) {
    const line = raw.replace(/#.*/, '').trim().toUpperCase().replace(/\s+/g, ' ');
    if (!line) continue;
    const fail = (message: string): ProgramResult => ({ program: null, error: `Line ${index + 1}: ${message}` });
    const first = !seen++;
    if (line === 'LOOP FOREVER') {
      if (!first) return fail('LOOP FOREVER must be the first instruction.');
      program.loopForever = true;
      continue;
    }
    if (line === 'END') {
      if (open.length === 1) return fail('END has no matching REPEAT.');
      open.pop();
      continue;
    }
    const [word, argument = '', extra] = line.split(' ');
    const number = /^\d+$/.test(argument) ? Number(argument) : NaN;
    let step: SequenceStep;
    if (extra !== undefined) return fail('Too many words.');
    if (word === 'HIGH' || word === 'LOW') {
      if (!SEQUENCER_PINS.includes(argument)) return fail(`${word} needs a pin from D0 to D13.`);
      step = { op: 'SET', pin: argument, high: word === 'HIGH' };
    } else if (word === 'WAIT') {
      if (!isWhole(number, 0, maxWaitMs)) return fail(`WAIT needs whole milliseconds from 0 to ${maxWaitMs}.`);
      step = { op: 'WAIT', ms: number };
    } else if (word === 'REPEAT') {
      if (!isWhole(number, 1, maxRepeatCount)) return fail(`REPEAT needs a count from 1 to ${maxRepeatCount}.`);
      if (open.length > maxDepth) return fail(`REPEAT blocks can be nested at most ${maxDepth} deep.`);
      step = { op: 'REPEAT', count: number, steps: [] };
    } else return fail('Unknown instruction. Use HIGH, LOW, WAIT, REPEAT, END or LOOP FOREVER.');
    if (++total > maxSteps) return fail(`A program can have at most ${maxSteps} steps.`);
    open[open.length - 1].steps.push(step);
    if (step.op === 'REPEAT') open.push({ steps: step.steps, line: index + 1 });
  }
  if (open.length > 1) return { program: null, error: `Line ${open[open.length - 1].line}: REPEAT has no matching END.` };
  return { program, error: null };
}

/** Throws RangeError for an invalid program. Comments are not preserved. */
export function formatProgramText(program: SequenceProgram): string {
  const checked = validateProgram(program);
  if (!checked.program) throw new RangeError(checked.error!);
  const lines = (steps: SequenceStep[], pad: string): string[] => steps.flatMap((step) =>
    step.op === 'SET' ? [`${pad}${step.high ? 'HIGH' : 'LOW'} ${step.pin}`]
      : step.op === 'WAIT' ? [`${pad}WAIT ${step.ms}`]
        : [`${pad}REPEAT ${step.count}`, ...lines(step.steps, `${pad}  `), `${pad}END`]);
  return [...(checked.program.loopForever ? ['LOOP FOREVER'] : []), ...lines(checked.program.steps, '')].join('\n');
}

const totalWaitMs = (steps: SequenceStep[]): number => steps.reduce((sum, step) =>
  sum + (step.op === 'WAIT' ? step.ms : step.op === 'REPEAT' ? step.count * totalWaitMs(step.steps) : 0), 0);

/** Pin effect of one or more complete passes: SET is absolute, so N passes leave the same pins as one. */
function applyAll(steps: SequenceStep[], pins: PinStates): void {
  for (const step of steps) {
    if (step.op === 'SET') pins[step.pin] = step.high;
    else if (step.op === 'REPEAT') applyAll(step.steps, pins);
  }
}

/** Runs until a WAIT outlasts the remaining time (returns null), else returns the time left over. */
function run(steps: SequenceStep[], time: number, pins: PinStates): number | null {
  for (const step of steps) {
    if (step.op === 'SET') pins[step.pin] = step.high;
    else if (step.op === 'WAIT') {
      if (time < step.ms) return null;
      time -= step.ms;
    } else {
      const left = repeat(step.steps, step.count, time, pins);
      if (left === null) return null;
      time = left;
    }
  }
  return time;
}

/** Skips whole passes arithmetically, so the work never depends on repeat counts or elapsed time. */
function repeat(steps: SequenceStep[], count: number, time: number, pins: PinStates): number | null {
  const pass = totalWaitMs(steps);
  if (time >= pass * count) {
    applyAll(steps, pins);
    return time - pass * count;
  }
  if (time >= pass) applyAll(steps, pins);
  return run(steps, time % pass, pins);
}

/**
 * Pin states at a simulated time, after every step due at or before it. Pins start LOW.
 * A LOOP FOREVER program with no waiting settles at the end of one pass (its changes take no time).
 * Throws RangeError for an invalid program or time.
 */
export function stateAt(program: SequenceProgram, timeMs: number): { pins: PinStates; finished: boolean } {
  const checked = validateProgram(program);
  if (!checked.program) throw new RangeError(checked.error!);
  if (!Number.isFinite(timeMs) || timeMs < 0) throw new RangeError('Time must be zero or more milliseconds.');
  const { steps, loopForever } = checked.program;
  const pins: PinStates = {};
  if (!loopForever) return { pins, finished: run(steps, timeMs, pins) !== null };
  repeat(steps, totalWaitMs(steps) ? Infinity : 1, timeMs, pins);
  return { pins, finished: false };
}

export interface PinConnection { pin: string; hole: HoleId; groundHole: HoleId }

const PIN_VOLTAGE_V = 5;
export const pinComponentId = (pin: string): string => `ARDUINO_${pin}`;

/**
 * Returns a copy of the circuit with every connected pin driving [hole, groundHole] as an ideal output.
 * HIGH: one 5 V SOURCE, ARDUINO_<pin>, from hole (+) to groundHole.
 * LOW: an output held at 0 V, which can sink current. The solver has no 0 V source (minimum 0.1 V), and a
 * closed BUTTON would leave a circuit with no SOURCE unsolved, so LOW is two opposed 5 V sources in series:
 * ARDUINO_<pin> (hole to a private strip) and ARDUINO_<pin>_REF (groundHole to the same strip). Their
 * difference is exactly 0 V with zero resistance. The private strip is an unused terminal strip; it is a
 * modelling device, not wiring. Solver node voltages may be relative to it, so use only voltage
 * differences. In both states the current of ARDUINO_<pin> is the current leaving the pin's hole
 * (negative while sinking). Solve the copy; never draw or save its extra parts.
 * A connected pin is always an output: there is no input or high-impedance mode.
 */
export function connectPins(circuit: Circuit, connections: readonly PinConnection[], pins: PinStates):
  { circuit: Circuit; errors: CircuitDiagnostic[] } | { circuit: null; errors: CircuitDiagnostic[] } {
  const refuse = (code: DiagnosticCode, message: string) =>
    ({ circuit: null, errors: [{ code, severity: 'ERROR' as const, message, componentIds: [] }] });
  const base = validateCircuit(circuit);
  if (!base.circuit) return base;
  const names = new Set<string>();
  if (!Array.isArray(connections) || !connections.every((c) =>
    c && SEQUENCER_PINS.includes(c.pin) && !names.has(c.pin) && names.add(c.pin))) {
    return refuse('INVALID_STRUCTURE', 'Each connection needs a different pin from D0 to D13.');
  }

  const used = new Set([
    ...base.circuit.components.flatMap((part) => part.pins),
    ...base.circuit.wires.flatMap((wire) => [wire.from, wire.to]),
    ...connections.flatMap((c) => [c.hole, c.groundHole]),
  ].map((hole) => stripOfHole(String(hole))));
  const free: Array<[number, 'T' | 'B']> = [];
  for (let column = BREADBOARD_COLUMNS; column > 0; column--) {
    for (const side of ['B', 'T'] as const) if (!used.has(`${column}${side}`)) free.push([column, side]);
  }

  const components: CircuitComponent[] = [...base.circuit.components];
  const source = (id: string, a: HoleId, b: HoleId) =>
    components.push({ id, type: 'SOURCE', pins: [a, b], voltageV: PIN_VOLTAGE_V });
  for (const { pin, hole, groundHole } of connections) {
    const id = pinComponentId(pin);
    if (pins[pin] === true) {
      source(id, hole, groundHole);
      continue;
    }
    const strip = free.shift();
    if (!strip) return refuse('INVALID_STRUCTURE', 'No unused terminal strip is left to model a LOW pin.');
    const [column, side] = strip;
    source(id, hole, `${side === 'T' ? 'a' : 'f'}${column}`);
    source(`${id}_REF`, groundHole, `${side === 'T' ? 'b' : 'g'}${column}`);
  }
  // Checks hole names, hole occupancy, id clashes and the part limit (a LOW pin counts as two parts).
  return validateCircuit({ components, wires: base.circuit.wires });
}

/** Voltage of holes[0] minus holes[1], or the current of a part (use pinComponentId for a pin). */
export type TraceProbe = { holes: [HoleId, HoleId] } | { componentId: string };
export interface TraceSample { timeMs: number; value: number | null }
export interface TraceRequest {
  circuit: Circuit;
  connections: readonly PinConnection[];
  /** A step program, or the pin states at a time (used for sketches). */
  program: SequenceProgram | ((timeMs: number) => PinStates);
  probe: TraceProbe;
  durationMs: number;
  stepMs: number;
}

/** Null when unsolved, undetermined, or the two nets have no common voltage reference. */
function readProbe(circuit: Circuit, probe: TraceProbe): number | null {
  const result = solveCircuit(circuit);
  if (result.solved !== true) return null;
  const { nodeVoltagesV: volts, componentCurrentsA: amps } = result;
  if ('componentId' in probe) {
    return Object.prototype.hasOwnProperty.call(amps, probe.componentId) ? amps[probe.componentId] : null;
  }
  const netlist = buildNetlist(circuit);
  const [a, b] = probe.holes.map((hole) => netAtHole(netlist, hole)!);
  if (!(a in volts) || !(b in volts)) return null;
  // Matches the solver's islands: open buttons and blocking LEDs join nothing.
  const islandOf = groupConnected(netlist.parts.filter(({ component: c }) =>
    c.type === 'BUTTON' ? c.closed : c.type !== 'LED' || amps[c.id] > 1e-9).map((part) => part.nets));
  return islandOf(a) === islandOf(b) ? volts[a] - volts[b] : null;
}

/**
 * Samples at 0, stepMs, 2*stepMs ... up to durationMs. Each sample is a DC operating point, and pin
 * changes shorter than stepMs can be missed.
 */
export function sampleTrace(request: TraceRequest):
  { ok: true; samples: TraceSample[] } | { ok: false; error: string } {
  const { circuit, connections, probe, durationMs, stepMs } = request;
  let pinsAt: (timeMs: number) => PinStates;
  if (typeof request.program === 'function') pinsAt = request.program;
  else {
    const checked = validateProgram(request.program);
    if (!checked.program) return { ok: false, error: checked.error! };
    const program = checked.program;
    pinsAt = (timeMs) => stateAt(program, timeMs).pins;
  }
  const count = Math.floor(durationMs / stepMs) + 1;
  if (!(durationMs >= 0) || !(stepMs > 0) || !(count <= SEQUENCER_LIMITS.maxSamples)) {
    return { ok: false, error: `Use a positive step and at most ${SEQUENCER_LIMITS.maxSamples} samples.` };
  }
  if ('holes' in probe && !probe.holes.every((hole) => stripOfHole(hole))) {
    return { ok: false, error: 'A probe uses a hole that does not exist.' };
  }
  const solvedStates = new Map<string, number | null>();
  const samples: TraceSample[] = [];
  for (let i = 0; i < count; i++) {
    const timeMs = i * stepMs;
    const pins = pinsAt(timeMs);
    const key = SEQUENCER_PINS.map((pin) => (pins[pin] ? '1' : '0')).join('');
    let value = solvedStates.get(key);
    if (value === undefined) {
      const coupled = connectPins(circuit, connections, pins);
      if (!coupled.circuit) return { ok: false, error: coupled.errors[0].message };
      value = readProbe(coupled.circuit, probe);
      solvedStates.set(key, value);
    }
    samples.push({ timeMs, value });
  }
  return { ok: true, samples };
}
