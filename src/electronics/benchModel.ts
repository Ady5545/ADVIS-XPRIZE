/** Pure helpers for the bench UI: hole geometry, keyboard movement, naming and example circuits. */
import type { CircuitResult } from './CircuitSolver';
import { BREADBOARD_COLUMNS, buildNetlist, netAtHole, stripOfHole } from './CircuitModel';
import type { Circuit, CircuitComponent, HoleId } from './CircuitModel';

/** Rows in the order they are drawn, top to bottom. */
export const BOARD_ROWS = ['T+', 'T-', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'B+', 'B-'] as const;
const ROW_Y = [18, 42, 82, 106, 130, 154, 178, 226, 250, 274, 298, 322, 362, 386];

export const HOLE_PITCH = 24;
const FIRST_COLUMN_X = 40;
export const BOARD_WIDTH = FIRST_COLUMN_X + BREADBOARD_COLUMNS * HOLE_PITCH;
export const BOARD_HEIGHT = 404;

export const columnX = (column: number) => FIRST_COLUMN_X + (column - 1) * HOLE_PITCH;
export const rowY = (row: number) => ROW_Y[row];

export const BOARD_HOLES: HoleId[] = BOARD_ROWS.flatMap((row) =>
  Array.from({ length: BREADBOARD_COLUMNS }, (_, i) => `${row}${i + 1}`));

function splitHole(hole: HoleId): { row: number; column: number } {
  const digits = hole.search(/\d/);
  return { row: (BOARD_ROWS as readonly string[]).indexOf(hole.slice(0, digits)), column: Number(hole.slice(digits)) };
}

export function holePosition(hole: HoleId): { x: number; y: number } {
  const { row, column } = splitHole(hole);
  return { x: columnX(column), y: rowY(row) };
}

/** The hole a navigation key leads to (clamped at the edges), or null for any other key. */
export function moveHole(hole: HoleId, key: string): HoleId | null {
  let { row, column } = splitHole(hole);
  if (key === 'ArrowLeft') column--;
  else if (key === 'ArrowRight') column++;
  else if (key === 'ArrowUp') row--;
  else if (key === 'ArrowDown') row++;
  else if (key === 'Home') column = 1;
  else if (key === 'End') column = BREADBOARD_COLUMNS;
  else return null;
  row = Math.min(BOARD_ROWS.length - 1, Math.max(0, row));
  column = Math.min(BREADBOARD_COLUMNS, Math.max(1, column));
  return `${BOARD_ROWS[row]}${column}`;
}

const RAIL_NAMES: Record<string, string> = {
  'T+': 'top plus rail', 'T-': 'top minus rail', 'B+': 'bottom plus rail', 'B-': 'bottom minus rail',
};

export function describeStrip(hole: HoleId): string {
  const strip = stripOfHole(hole)!;
  return RAIL_NAMES[strip] ?? `column ${strip.slice(0, -1)}, rows ${strip.endsWith('T') ? 'a to e' : 'f to j'}`;
}

export type PartType = CircuitComponent['type'];

export const PART_INFO: Record<PartType, { name: string; prefix: string; pins: [string, string] }> = {
  SOURCE: { name: 'Source', prefix: 'V', pins: ['positive (+)', 'negative (−)'] },
  RESISTOR: { name: 'Resistor', prefix: 'R', pins: ['first lead', 'second lead'] },
  LED: { name: 'LED', prefix: 'D', pins: ['anode (+)', 'cathode (−)'] },
  BUTTON: { name: 'Push button', prefix: 'S', pins: ['first lead', 'second lead'] },
};

/** Copper connectivity through strips and wires, never through component internals. */
export function traceConnectedNet(circuit: Circuit, probe: HoleId) {
  const netlist = buildNetlist(circuit);
  const net = netAtHole(netlist, probe);
  return {
    holes: new Set(net === null ? [] : BOARD_HOLES.filter((hole) => netAtHole(netlist, hole) === net)),
    terminals: netlist.parts.flatMap(({ component, nets }) => component.pins.flatMap((hole, index) =>
      nets[index] === net ? [{ hole, componentId: component.id, label: `${component.id} · ${PART_INFO[component.type].pins[index]} · ${hole}` }] : [])),
  };
}

export function newPart(type: PartType, id: string, pins: [HoleId, HoleId]): CircuitComponent {
  if (type === 'SOURCE') return { id, type, pins, voltageV: 5 };
  if (type === 'RESISTOR') return { id, type, pins, resistanceOhm: 330 };
  if (type === 'LED') return { id, type, pins, forwardVoltageV: 2 };
  return { id, type, pins, closed: false };
}

/** First unused id with this prefix; parts and wires share one id space. */
export function nextId(circuit: Circuit, prefix: string): string {
  const used = new Set([...circuit.components, ...circuit.wires].map((entry) => entry.id));
  let n = 1;
  while (used.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

/** What holds the lead in this hole, if anything. */
export function occupantOf(circuit: Circuit, hole: HoleId): { id: string; label: string } | null {
  for (const part of circuit.components) {
    const pin = part.pins.indexOf(hole);
    if (pin >= 0) return { id: part.id, label: `${part.id} ${PART_INFO[part.type].name}, ${PART_INFO[part.type].pins[pin]}` };
  }
  const wire = circuit.wires.find((entry) => entry.from === hole || entry.to === hole);
  return wire ? { id: wire.id, label: `${wire.id} wire from ${wire.from} to ${wire.to}` } : null;
}

/** A dash for unknown: a missing solver value must never read as zero. */
export function formatQuantity(value: number | undefined, unit: 'V' | 'A'): string {
  if (value === undefined) return '—';
  const clean = Math.abs(value) < 1e-12 ? 0 : value;
  const milli = unit === 'A';
  return `${Number((milli ? clean * 1000 : clean).toPrecision(3))} ${milli ? 'mA' : unit}`;
}

const wires = (...pairs: Array<[HoleId, HoleId]>) => pairs.map(([from, to], i) => ({ id: `W${i + 1}`, from, to }));

export const EXAMPLE_CIRCUITS: ReadonlyArray<{ name: string; circuit: Circuit }> = [
  {
    name: 'Series resistors',
    circuit: {
      components: [
        { id: 'V1', type: 'SOURCE', pins: ['T+1', 'T-1'], voltageV: 9 },
        { id: 'R1', type: 'RESISTOR', pins: ['a3', 'a9'], resistanceOhm: 1000 },
        { id: 'R2', type: 'RESISTOR', pins: ['b9', 'b15'], resistanceOhm: 2000 },
      ],
      wires: wires(['T+3', 'c3'], ['c15', 'T-15']),
    },
  },
  {
    name: 'Parallel resistors',
    circuit: {
      components: [
        { id: 'V1', type: 'SOURCE', pins: ['T+1', 'T-1'], voltageV: 5 },
        { id: 'R1', type: 'RESISTOR', pins: ['b5', 'b12'], resistanceOhm: 1000 },
        { id: 'R2', type: 'RESISTOR', pins: ['d5', 'd12'], resistanceOhm: 2200 },
      ],
      wires: wires(['T+5', 'a5'], ['a12', 'T-12']),
    },
  },
  {
    name: 'LED, resistor and button',
    circuit: {
      components: [
        { id: 'V1', type: 'SOURCE', pins: ['T+1', 'T-1'], voltageV: 5 },
        { id: 'S1', type: 'BUTTON', pins: ['b4', 'b9'], closed: false },
        { id: 'R1', type: 'RESISTOR', pins: ['c9', 'c15'], resistanceOhm: 330 },
        { id: 'D1', type: 'LED', pins: ['d15', 'd20'], forwardVoltageV: 2 },
      ],
      wires: wires(['T+4', 'a4'], ['a20', 'T-20']),
    },
  },
];

// Typical beginner-kit ratings. A real part's datasheet may allow more or less.
export const TYPICAL_LED_MAX_A = 0.02;
export const TYPICAL_RESISTOR_MAX_W = 0.25;

/** Warns when solved currents exceed typical ratings. An empty list does not mean the parts are safe. */
export function ratingWarnings(circuit: Circuit, result: CircuitResult): string[] {
  if (result.solved !== true) return [];
  return circuit.components.flatMap((part) => {
    const current: number | undefined = result.componentCurrentsA[part.id];
    if (current === undefined) return [];
    if (part.type === 'LED' && current > TYPICAL_LED_MAX_A + 1e-9) {
      return [`${part.id}: ${formatQuantity(current, 'A')} is above the typical 20 mA LED limit. Use a larger resistor.`];
    }
    if (part.type === 'RESISTOR') {
      const watts = current * current * part.resistanceOhm;
      if (watts > TYPICAL_RESISTOR_MAX_W + 1e-9) return [`${part.id}: ${Number(watts.toPrecision(3))} W is above a typical 1/4 W resistor rating.`];
    }
    return [];
  });
}
