/** DC operating point by modified nodal analysis. A circuit that cannot be solved yields diagnostics and no numbers. */
import { buildNetlist, groupConnected, validateCircuit } from './CircuitModel';
import type { Circuit, CircuitDiagnostic, DiagnosticCode, Netlist } from './CircuitModel';

export const CIRCUIT_ASSUMPTIONS: readonly string[] = [
  'DC steady state only; no timing, capacitance, inductance or temperature effects.',
  'Wires, breadboard contacts and closed buttons have zero resistance; open buttons and blocking LEDs pass no current.',
  'Sources are ideal: no internal resistance or current limit.',
  'An LED conducts only forward, with a fixed forward voltage; the solver ignores current ratings and reverse breakdown.',
  'The solver ignores resistor power ratings.',
  'The push button is modelled with two pins; each power rail is continuous with 30 holes.',
  'This ideal model does not confirm that real hardware is safe to build.',
];

type ResultBase = {
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: readonly string[];
  diagnostics: CircuitDiagnostic[];
};

export type CircuitResult =
  | (ResultBase & { solved: false })
  | (ResultBase & {
    solved: true;
    /** Keyed by net id (see netAtHole). Undetermined nets are absent. Relative to the nets in referenceNetIds. */
    nodeVoltagesV: Record<string, number>;
    referenceNetIds: string[];
    /** The reference of each determined net. Separate islands have incomparable voltage origins. */
    referenceOfNet?: Record<string,string>;
    /** Positive: from pins[0] to pins[1]. SOURCE positive: delivering from its + pin. Floating parts are absent. */
    componentCurrentsA: Record<string, number>;
  });

const OFF_LED_SIEMENS = 1e-10; // used only while searching LED states, never for reported numbers
const CURRENT_EPSILON_A = 1e-9;
const VOLTAGE_EPSILON_V = 1e-6;

type NetPart = Netlist['parts'][number];

/** Gaussian elimination with partial pivoting on an augmented matrix; null when singular. */
function gaussianSolve(rows: number[][]): number[] | null {
  const n = rows.length;
  for (let column = 0; column < n; column++) {
    let pivot = column;
    for (let row = column + 1; row < n; row++) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    if (!(Math.abs(rows[pivot][column]) > 1e-12)) return null;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = column + 1; row < n; row++) {
      const factor = rows[row][column] / rows[column][column];
      if (factor) for (let k = column; k <= n; k++) rows[row][k] -= factor * rows[column][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = rows[row][n];
    for (let k = row + 1; k < n; k++) sum -= rows[row][k] * x[k];
    x[row] = sum / rows[row][row];
  }
  return x.every(Number.isFinite) ? x : null;
}

/** Solves with the given LEDs conducting. With `leak`, other LEDs become tiny conductances so no node is isolated. */
function solveState(parts: NetPart[], on: Set<string>, leak: boolean) {
  const active = parts.filter(({ component: c }) =>
    c.type === 'BUTTON' ? c.closed : c.type !== 'LED' || leak || on.has(c.id));
  const islandOf = groupConnected(active.map((part) => part.nets));

  // One reference net per island: a source's negative pin where there is one.
  const reference = new Map<string, string>();
  const powered = new Set<string>();
  for (const { component, nets } of active) {
    if (component.type !== 'SOURCE') continue;
    const island = islandOf(nets[0]);
    powered.add(island);
    if (!reference.has(island)) reference.set(island, nets[1]);
  }
  const nets = [...new Set(active.flatMap((part) => part.nets))];
  for (const net of nets) if (!reference.has(islandOf(net))) reference.set(islandOf(net), net);

  const references = new Set(reference.values());
  const nodeIndex = new Map(nets.filter((net) => !references.has(net)).map((net, i) => [net, i]));
  const branches = active.filter(({ component: c }) =>
    c.type === 'SOURCE' || c.type === 'BUTTON' || (c.type === 'LED' && on.has(c.id)));
  const size = nodeIndex.size + branches.length;
  const rows = Array.from({ length: size }, () => new Array<number>(size + 1).fill(0));
  const add = (row: number | undefined, column: number | undefined, value: number) => {
    if (row !== undefined && column !== undefined) rows[row][column] += value;
  };

  for (const { component, nets: [a, b] } of active) {
    let siemens = 0;
    if (component.type === 'RESISTOR') siemens = 1 / component.resistanceOhm;
    else if (component.type === 'LED' && !on.has(component.id)) siemens = OFF_LED_SIEMENS;
    if (!siemens) continue;
    const i = nodeIndex.get(a);
    const j = nodeIndex.get(b);
    add(i, i, siemens); add(j, j, siemens); add(i, j, -siemens); add(j, i, -siemens);
  }
  // Each branch adds an unknown current from pin 0 to pin 1 and the constraint V0 - V1 = E.
  branches.forEach(({ component, nets: [a, b] }, offset) => {
    const k = nodeIndex.size + offset;
    for (const [net, sign] of [[a, 1], [b, -1]] as const) {
      add(nodeIndex.get(net), k, sign);
      add(k, nodeIndex.get(net), sign);
    }
    rows[k][size] = component.type === 'SOURCE' ? component.voltageV
      : component.type === 'LED' ? component.forwardVoltageV : 0;
  });

  const x = gaussianSolve(rows);
  if (!x) return null;
  const voltages = new Map<string, number>();
  for (const net of nets) {
    if (!powered.has(islandOf(net))) continue;
    const index = nodeIndex.get(net);
    voltages.set(net, index === undefined ? 0 : x[index]);
  }
  const currents = new Map<string, number>(parts.map(({ component }) => [component.id, 0]));
  for (const { component, nets: [a, b] } of active) {
    if (component.type === 'RESISTOR' && voltages.has(a)) {
      currents.set(component.id, (voltages.get(a)! - voltages.get(b)!) / component.resistanceOhm);
    }
  }
  branches.forEach(({ component }, offset) => {
    const current = x[nodeIndex.size + offset];
    currents.set(component.id, component.type === 'SOURCE' ? -current : current);
  });
  return { voltages, currents, references: [...references].filter((net) => powered.has(islandOf(net))), referenceOfNet: Object.fromEntries([...voltages.keys()].map(net=>[net,reference.get(islandOf(net))!])) };
}

type Edge = { from: string; to: string; gain: number; id: string; reversesLed: boolean };

/** Zero-resistance paths as voltage gains. An LED is traversed backwards only if it already carries current. */
function idealEdges(parts: NetPart[], conducting: Set<string>): Edge[] {
  const edges: Edge[] = [];
  for (const { component: c, nets: [a, b] } of parts) {
    const edge = (from: string, to: string, gain: number, reversesLed = false) =>
      edges.push({ from, to, gain, id: c.id, reversesLed });
    if (c.type === 'SOURCE') { edge(b, a, c.voltageV); edge(a, b, -c.voltageV); }
    if (c.type === 'BUTTON' && c.closed) { edge(a, b, 0); edge(b, a, 0); }
    if (c.type === 'LED') {
      edge(a, b, -c.forwardVoltageV);
      if (conducting.has(c.id)) edge(b, a, c.forwardVoltageV, true);
    }
  }
  return edges;
}

/** Bellman-Ford longest path. `unbounded` is set when a net still improves after |nets| passes: a positive cycle. */
function longestPaths(edges: Edge[], starts: string[]) {
  const gain = new Map(starts.map((net) => [net, 0]));
  const via = new Map<string, Edge>();
  const passes = new Set(edges.flatMap((e) => [e.from, e.to])).size;
  let unbounded: string | null = null;
  for (let pass = 0; pass <= passes; pass++) {
    unbounded = null;
    for (const edge of edges) {
      const from = gain.get(edge.from);
      if (from === undefined || from + edge.gain <= (gain.get(edge.to) ?? -Infinity) + 1e-9) continue;
      gain.set(edge.to, from + edge.gain);
      via.set(edge.to, edge);
      unbounded = edge.to;
    }
    if (!unbounded) break;
  }
  return { gain, via, unbounded, passes };
}

function error(code: DiagnosticCode, message: string, componentIds: string[] = []): CircuitDiagnostic {
  return { code, severity: 'ERROR', message, componentIds };
}

function warning(code: DiagnosticCode, message: string, componentIds: string[]): CircuitDiagnostic {
  return { code, severity: 'WARNING', message, componentIds };
}

/** A resistance-free loop whose source voltage exceeds its LED drops would carry unlimited current. */
function findUnlimitedLoop(parts: NetPart[]): CircuitDiagnostic | null {
  const edges = idealEdges(parts, new Set());
  const { via, unbounded, passes } = longestPaths(edges, edges.map((e) => e.from));
  if (!unbounded) return null;
  let net: string = unbounded;
  for (let i = 0; i < passes; i++) net = via.get(net)!.from; // walk back until inside the cycle
  const ids = new Set<string>();
  for (let at = net, i = 0; i <= passes; i++) {
    const edge = via.get(at)!;
    ids.add(edge.id);
    at = edge.from;
    if (at === net) break;
  }
  const hasLed = parts.some((p) => p.component.type === 'LED' && ids.has(p.component.id));
  return error(
    hasLed ? 'LED_NO_CURRENT_LIMIT' : 'SOURCE_SHORT',
    hasLed ? 'An LED is connected across a source with no resistor to limit its current.'
      : 'A source is short-circuited, or joined directly to a source of a different voltage.',
    [...ids],
  );
}

/** The id of a dark LED that could take over a lit LED's current without changing any voltage, if there is one. */
function findAmbiguousLed(parts: NetPart[], conducting: Set<string>): string | null {
  const edges = idealEdges(parts, conducting);
  for (const { component, nets: [anode, cathode] } of parts) {
    if (component.type !== 'LED' || conducting.has(component.id)) continue;
    const { gain, via } = longestPaths(edges, [cathode]);
    const back = gain.get(anode);
    if (back === undefined || Math.abs(back - component.forwardVoltageV) > VOLTAGE_EPSILON_V) continue;
    for (let at = anode, i = 0; at !== cathode && i < edges.length; i++) {
      const edge: Edge = via.get(at)!;
      if (edge.reversesLed) return component.id;
      at = edge.from;
    }
  }
  return null;
}

export function solveCircuit(input: Circuit, maxIterations?: number): CircuitResult {
  const base = { status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION' as const, assumptions: CIRCUIT_ASSUMPTIONS };
  const refuse = (...diagnostics: CircuitDiagnostic[]): CircuitResult => ({ ...base, solved: false, diagnostics });

  const checked = validateCircuit(input);
  if (!checked.circuit) return refuse(...checked.errors);
  const { parts } = buildNetlist(checked.circuit);
  if (!parts.some((p) => p.component.type === 'SOURCE')) {
    return refuse(error('OPEN_CIRCUIT', 'Add a source: there is nothing to drive a current.'));
  }
  const unlimited = findUnlimitedLoop(parts);
  if (unlimited) return refuse(unlimited);

  const singular = (componentIds: string[] = []) => error('SINGULAR_SYSTEM',
    'The ideal model has no unique answer here (for example identical parts in parallel with no resistance between them).',
    componentIds);

  // LED states: start all off and flip one disagreeing LED at a time until every state matches its solution.
  const on = new Set<string>();
  let state: ReturnType<typeof solveState> = null;
  let settled = false;
  const limit = maxIterations ?? 4 * parts.length + 8;
  for (let iteration = 0; iteration < limit && !settled; iteration++) {
    state = solveState(parts, on, true);
    if (!state) return refuse(singular());
    let forward = '';
    let excess = VOLTAGE_EPSILON_V;
    let backward = '';
    for (const { component: c, nets: [a, b] } of parts) {
      if (c.type !== 'LED') continue;
      if (on.has(c.id)) {
        if (state.currents.get(c.id)! < -CURRENT_EPSILON_A) backward = c.id;
      } else if (state.voltages.has(a)) {
        const over = state.voltages.get(a)! - state.voltages.get(b)! - c.forwardVoltageV;
        if (over > excess) { forward = c.id; excess = over; }
      }
    }
    if (backward) on.delete(backward);
    else if (forward) on.add(forward);
    else settled = true;
  }
  if (!settled || !state) return refuse(error('NOT_CONVERGED', 'LED states did not settle within the iteration limit.'));

  const search = state;
  const conducting = new Set([...on].filter((id) => search.currents.get(id)! > CURRENT_EPSILON_A));
  const final = solveState(parts, conducting, false);
  if (!final) return refuse(singular());
  const ambiguous = findAmbiguousLed(parts, conducting);
  if (ambiguous) return refuse(singular([ambiguous]));

  // Floating: a pin alone on its net, or no connection (through any LED or closed part) to a source.
  const terminals = new Map<string, number>();
  for (const part of parts) for (const net of part.nets) terminals.set(net, (terminals.get(net) || 0) + 1);
  const isOpenButton = ({ component: c }: NetPart) => c.type === 'BUTTON' && !c.closed;
  const joined = groupConnected(parts.filter((part) => !isOpenButton(part)).map((part) => part.nets));
  const sourceGroups = new Set(parts.filter((p) => p.component.type === 'SOURCE').map((p) => joined(p.nets[0])));
  const floating = parts
    .filter((part) => part.nets.some((net) => terminals.get(net)! < 2) ||
      (!isOpenButton(part) && !sourceGroups.has(joined(part.nets[0]))))
    .map((p) => p.component.id);

  const diagnostics: CircuitDiagnostic[] = [];
  if (floating.length) {
    diagnostics.push(warning('FLOATING_PART', 'Some parts are not fully connected to a powered circuit.', floating));
  }
  // The search solution is used for polarity only, because it also covers nodes isolated by blocking LEDs.
  const reversed = parts
    .filter(({ component: c, nets: [a, b] }) => c.type === 'LED' && !floating.includes(c.id) &&
      search.voltages.has(a) && search.voltages.get(a)! - search.voltages.get(b)! < -VOLTAGE_EPSILON_V)
    .map((p) => p.component.id);
  if (reversed.length) {
    diagnostics.push(warning('REVERSED_LED', 'An LED is reverse-biased and blocks current. Check its direction.', reversed));
  }
  const idle = parts
    .filter((p) => p.component.type === 'SOURCE' && Math.abs(final.currents.get(p.component.id)!) <= CURRENT_EPSILON_A)
    .map((p) => p.component.id);
  if (idle.length) diagnostics.push(warning('OPEN_CIRCUIT', 'No current leaves this source.', idle));

  return {
    ...base,
    solved: true,
    diagnostics,
    nodeVoltagesV: Object.fromEntries(final.voltages),
    referenceNetIds: final.references,
    referenceOfNet: final.referenceOfNet,
    componentCurrentsA: Object.fromEntries([...final.currents].filter(([id]) => !floating.includes(id))),
  };
}
