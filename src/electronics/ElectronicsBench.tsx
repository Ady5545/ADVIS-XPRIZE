import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { listenForBenchQuestions, usePublishBenchState } from '../companion/benchGuide';
import {
  CIRCUIT_VALUE_LIMITS, MAX_CIRCUIT_IMPORT_CHARS, buildNetlist, netAtHole, parseCircuit, serializeCircuit, validateCircuit,
} from './CircuitModel';
import type { Circuit, CircuitComponent, HoleId } from './CircuitModel';
import { ProgramPanel } from './ProgramPanel';
import { CIRCUIT_ASSUMPTIONS, solveCircuit } from './CircuitSolver';
import { BreadboardView, diagnosticsFor, ledState } from './BreadboardView';
import { Bench3DView } from './Bench3DView';
import { BenchInstrumentPanel } from './BenchInstrumentPanel';
import {
  EXAMPLE_CIRCUITS, PART_INFO, describeStrip, formatQuantity, newPart, nextId, occupantOf, ratingWarnings, traceConnectedNet } from './benchModel';
import type { PartType } from './benchModel';

const STORAGE_KEY = 'advis.electronics-bench.v1';
const SINGULAR_HELP = 'No unique answer (SINGULAR_SYSTEM): the ideal model cannot decide how current divides. For example, with identical LEDs in parallel on one resistor it cannot split the current between them. Give each LED its own resistor.';

type Tool = 'INSPECT' | PartType | 'WIRE';
const TOOLS: Array<[Tool, string]> = [
  ['INSPECT', 'Inspect'], ['SOURCE', 'Source (battery / 5 V)'], ['RESISTOR', 'Resistor'],
  ['LED', 'LED'], ['BUTTON', 'Push button'], ['WIRE', 'Wire'],
];

const empty = (): Circuit => ({ components: [], wires: [] });
const isEmpty = (circuit: Circuit) => !circuit.components.length && !circuit.wires.length;

// Survives closing the bench even when storage is blocked.
let remembered: Circuit | null = null;

function restore(): { circuit: Circuit; error: string } {
  if (remembered) return { circuit: remembered, error: '' };
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      const parsed = parseCircuit(stored);
      if (parsed.ok) return { circuit: parsed.circuit, error: '' };
      return { circuit: empty(), error: `The circuit saved in this browser could not be loaded: ${parsed.error}` };
    }
  } catch {
    return { circuit: empty(), error: 'Browser storage is unavailable. Export the circuit to keep it after a reload.' };
  }
  return { circuit: empty(), error: '' };
}

function promptFor(tool: Tool, pending: HoleId | null): string {
  if (tool === 'INSPECT') return 'Inspect: pick a hole to read its voltage or select what is in it.';
  const [first, second] = tool === 'WIRE' ? ['first end', 'second end'] : PART_INFO[tool].pins;
  const name = tool === 'WIRE' ? 'Wire' : PART_INFO[tool].name;
  return pending
    ? `${name}: ${first} is at ${pending}. Now pick the hole for the ${second}. Escape cancels.`
    : `${name}: first pick the hole for the ${first}, then the ${second}.`;
}

function ValueInput({ part, onCommit }: {
  part: Exclude<CircuitComponent, { type: 'BUTTON' }>;
  onCommit: (value: number) => void;
}) {
  const [key, value, text] = part.type === 'SOURCE' ? ['voltageV', part.voltageV, 'Voltage (V)'] as const
    : part.type === 'RESISTOR' ? ['resistanceOhm', part.resistanceOhm, 'Resistance (Ω)'] as const
    : ['forwardVoltageV', part.forwardVoltageV, 'Forward voltage (V)'] as const;
  const [min, max] = CIRCUIT_VALUE_LIMITS[key];
  const [draft, setDraft] = useState(String(value));
  const valid = (raw: string) => raw.trim() !== '' && Number(raw) >= min && Number(raw) <= max;
  return (
    <label className="block text-xs">
      {text}
      <input
        type="number" inputMode="decimal" step="any" min={min} max={max} value={draft}
        aria-label={`${part.id} ${text}`}
        aria-invalid={!valid(draft)}
        className="advis-field mt-1 min-h-11 px-3 text-sm"
        onChange={(event) => {
          setDraft(event.target.value);
          if (valid(event.target.value)) onCommit(Number(event.target.value));
        }}
        onBlur={() => { if (!valid(draft)) setDraft(String(value)); }}
      />
      {!valid(draft) && <span style={{ color: 'var(--advis-red-bright)' }}>Not applied. Enter {min} to {max}.</span>}
    </label>
  );
}

export function ElectronicsBench({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [initial] = useState(restore);
  const [circuit, setCircuit] = useState(initial.circuit);
  const [error, setError] = useState(initial.error);
  const [tool, setTool] = useState<Tool>('INSPECT');
  const [pending, setPending] = useState<HoleId | null>(null);
  const [cursor, setCursor] = useState<HoleId>('a1');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  // Remounts the value inputs when the whole circuit is replaced, since ids can repeat.
  const [revision, setRevision] = useState(0);
  const result = useMemo(() => solveCircuit(circuit), [circuit]);
  const netlist = useMemo(() => buildNetlist(circuit), [circuit]);
  const [traceEnabled, setTraceEnabled] = useState(false);
  const [boardView,setBoardView]=useState<'2d'|'3d'>('2d');
  const copperTrace = useMemo(() => traceConnectedNet(circuit, cursor), [circuit, cursor]);
  const part = circuit.components.find(component => component.id === selectedId);
  const benchGuidance = result.diagnostics.map(diagnostic => diagnostic.message).join(' ') ||
    (circuit.components.length === 0 ? 'Start with the LED example or place a source and build a closed loop.' :
      result.solved ? 'The DC solver found an operating point. Use the probes to compare two nodes.' :
        'The bench has no solved operating point. Check for a source and a closed loop.');

  const hasIssue = error || !result.solved || result.diagnostics.length > 0;
  usePublishBenchState(isEmpty(circuit) && !error ? 'empty'
    : hasIssue ? (part ? 'selected-fault' : 'fault') : (part ? 'selected' : 'solved'));
  useEffect(() => listenForBenchQuestions(text => {
    if (!dialogRef.current?.open || /\b(program|sketch|pins?|hex|robot)\b/i.test(text)) return null;
    if (/\b(?:solver|assumptions?|limits?)\b/i.test(text)) return result.assumptions.join(' ');
    if (/\b(?:identify|which part|this component|selected part|this part)\b/i.test(text)) {
      return part ? part.id + ' · ' + PART_INFO[part.type].name + '. ' + part.pins.map((hole,i) => PART_INFO[part.type].pins[i] + ' at ' + hole).join(', ') + '.' : 'Select a component in the parts list first.';
    }
    if (/\b(?:set up|start|wire|build|connect)\b.*\b(?:led|circuit|resistor|battery)\b/i.test(text)) return 'Load an LED example below the board, or connect a DC source through a series resistor and the LED back to the negative terminal. Inspect each hole to check its voltage. This is an ideal DC model.';
    if (/\b(?:errors?|diagnostics?|troubleshoot|wrong)\b/i.test(text)) return error || benchGuidance;
    if (/\b(?:voltage|current)\b/i.test(text) && (!part || /what is (?:voltage|current)/i.test(text))) {
      return 'Voltage is potential difference. Current is charge flow per second. Hole ' + cursor + ' relative to its circuit reference: ' + voltageAt(cursor) + '. Select a part for simulated current.';
    }
    if (/\b(?:current|voltage|reading)\b/i.test(text) && part) {
      if (!result.solved) return benchGuidance;
      const current = formatQuantity(result.componentCurrentsA[part.id], 'A');
      if (/\bvoltage\b/i.test(text)) return 'Terminal potentials relative to their reference: ' + part.pins.map(hole => hole + ' ' + voltageAt(hole)).join(', ') + '. Subtract only within the same reference network.';
      return current === '—' ? `The solver has no current reading for ${part.id}.` : `The simulated current through ${part.id} is ${current}.`;
    }
    if (/\b(?:led|circuit|bench|ground|short|breadboard|resistor|battery|power)\b/i.test(text)) return benchGuidance;
    return null;
  }), [benchGuidance, part, result, cursor, error, netlist]);

  // A modal <dialog> supplies the focus trap, Escape handling and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const voltageAt = (hole: HoleId) => {
    const net = netAtHole(netlist, hole);
    return formatQuantity(result.solved && net ? result.nodeVoltagesV[net] : undefined, 'V');
  };
  const describeHole = (hole: HoleId) => {
    const voltage = voltageAt(hole);
    return `Hole ${hole}, ${describeStrip(hole)}. ${occupantOf(circuit, hole)?.label ?? 'Empty'}. Voltage ${voltage === '—' ? 'unknown' : voltage}.`;
  };

  const [history, setHistory] = useState<Circuit[]>([]);
  const commit = (next: Circuit, record = true) => {
    if (record) setHistory((past) => [...past.slice(-49), circuit]);
    remembered = next;
    setCircuit(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeCircuit(next));
      setError('');
    } catch {
      setError('Could not save in this browser. Export the circuit to keep it after a reload.');
    }
  };

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    commit(previous, false);
    setHistory(history.slice(0, -1));
    setPending(null);
    setSelectedId(null);
    setRevision((n) => n + 1);
    setAnnouncement('Undid the last change.');
  };

  const cancelPending = () => {
    setPending(null);
    setAnnouncement('Placement cancelled.');
  };

  const moveCursor = (hole: HoleId) => {
    setCursor(hole);
    setAnnouncement(describeHole(hole));
  };

  const pick = (hole: HoleId) => {
    const occupant = occupantOf(circuit, hole);
    if (tool === 'INSPECT') {
      setSelectedId(occupant?.id ?? null);
      setAnnouncement(`${describeHole(hole)}${occupant ? ` ${occupant.id} selected.` : ''}`);
      return;
    }
    if (occupant) {
      setAnnouncement(`Refused: hole ${hole} is occupied by ${occupant.label}.`);
      return;
    }
    if (!pending) {
      setPending(hole);
      setAnnouncement(promptFor(tool, hole));
      return;
    }
    if (pending === hole) {
      setAnnouncement(`Refused: pick a different hole from ${pending}.`);
      return;
    }
    const id = nextId(circuit, tool === 'WIRE' ? 'W' : PART_INFO[tool].prefix);
    const checked = validateCircuit(tool === 'WIRE'
      ? { ...circuit, wires: [...circuit.wires, { id, from: pending, to: hole }] }
      : { ...circuit, components: [...circuit.components, newPart(tool, id, [pending, hole])] });
    setPending(null);
    if (!checked.circuit) {
      setAnnouncement(`Refused: ${checked.errors[0].message}`);
      return;
    }
    commit(checked.circuit);
    setSelectedId(id);
    setAnnouncement(`Added ${id} from ${pending} to ${hole}.`);
  };

  const remove = (id: string) => {
    commit({
      components: circuit.components.filter((part) => part.id !== id),
      wires: circuit.wires.filter((wire) => wire.id !== id),
    });
    setSelectedId(null);
    setAnnouncement(`Deleted ${id}.`);
  };

  const update = (next: CircuitComponent) =>
    commit({ ...circuit, components: circuit.components.map((part) => (part.id === next.id ? next : part)) });

  const replace = (next: Circuit, message: string, question: string) => {
    // `remembered` is current even after the await in importFile.
    if (!isEmpty(remembered ?? circuit) && !window.confirm(question)) return;
    commit(next);
    setPending(null);
    setSelectedId(null);
    setRevision((n) => n + 1);
    setAnnouncement(message);
  };

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([serializeCircuit(circuit)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'advis-circuit.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > MAX_CIRCUIT_IMPORT_CHARS) {
      setError('Import failed: the file exceeds the 64 KB import limit. Your circuit is unchanged.');
      return;
    }
    let content: string;
    try {
      content = await file.text();
    } catch {
      setError('Import failed: the file could not be read. Your circuit is unchanged.');
      return;
    }
    const parsed = parseCircuit(content);
    if (parsed.ok === false) {
      setError(`Import failed: ${parsed.error} Your circuit is unchanged.`);
      return;
    }
    replace(parsed.circuit, 'Circuit imported.', 'Replace the current circuit with the imported file?');
  };

  const muted = { color: 'var(--advis-text-muted)' };
  const severityColor = (severity: 'ERROR' | 'WARNING') => (severity === 'ERROR' ? '#ff9aa8' : '#f6d28a');
  const probeOccupant = occupantOf(circuit, cursor);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="electronics-bench-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        // Keeps the app's window-level shortcuts from acting behind the dialog.
        event.stopPropagation();
        // preventDefault here stops the dialog's cancel event, so the bench stays open.
        if (event.key === 'Escape' && pending) {
          event.preventDefault();
          cancelPending();
        }
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto overflow-x-hidden border-0 p-3 sm:p-4"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto max-w-[100rem] space-y-2">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="electronics-bench-title" className="text-xl font-semibold">Electronics bench</h2>
            <p className="text-xs" style={{ color: '#f6d28a' }}>
              Ideal model only: it does not confirm that real hardware is safe to build. LED current and resistor power are compared only with typical ratings, not your parts’ datasheets.
            </p>
          </div>
          <button type="button" className="advis-button min-h-11" onClick={onClose}>Close</button>
        </header>

        <details className="advis-surface p-2">
          <summary className="cursor-pointer font-semibold">Quark circuit guide</summary>
          <p className="mt-1 text-sm">{benchGuidance}</p>
        </details>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0 space-y-2">
            <div role="group" aria-label="Tool" className="flex flex-wrap gap-2">
              {TOOLS.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={tool === value}
                  className={`advis-button min-h-11 text-sm ${tool === value ? 'advis-button-primary' : ''}`}
                  onClick={() => { setTool(value); setPending(null); setAnnouncement(promptFor(value, null)); }}>
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 basis-60 text-sm">{promptFor(tool, pending)}</p>
              {pending && <button type="button" className="advis-button min-h-11" onClick={cancelPending}>Cancel placement</button>}
            </div>
            <div role="group" aria-label="Bench view" className="flex flex-wrap gap-2">
              <button type="button" className="advis-button min-h-11" aria-pressed={boardView==='2d'} onClick={()=>setBoardView('2d')}>2D wiring</button>
              <button type="button" className="advis-button min-h-11" aria-pressed={boardView==='3d'} onClick={()=>setBoardView('3d')}>3D bench</button>
            </div>
            {boardView==='3d'?<Bench3DView circuit={circuit} result={result} cursor={cursor} pending={pending} selectedId={selectedId}
              traced={traceEnabled?copperTrace.holes:undefined} onPick={hole=>{moveCursor(hole);pick(hole);}}/>:<BreadboardView
              circuit={circuit} result={result} cursor={cursor} pending={pending} selectedId={selectedId}
              tracedHoles={traceEnabled ? copperTrace.holes : undefined}
              onCursor={moveCursor} onPick={pick}
              onDelete={(hole) => {
                const occupant = occupantOf(circuit, hole);
                if (occupant) { setPending(null); remove(occupant.id); }
              }}
            />}
            <p role="status" aria-live="polite" className="min-h-10 text-sm" style={{ color: 'var(--advis-text-secondary)' }}>{announcement}</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_CIRCUITS.map((example) => (
                <button key={example.name} type="button" className="advis-button min-h-11 text-sm"
                  onClick={() => replace(example.circuit, `Loaded example: ${example.name}.`, `Replace the current circuit with the example "${example.name}"?`)}>
                  Example: {example.name}
                </button>
              ))}
              <button type="button" className="advis-button min-h-11 text-sm" disabled={!history.length} onClick={undo}>Undo</button>
              <button type="button" className="advis-button min-h-11 text-sm" onClick={exportFile}>Export JSON</button>
              <button type="button" className="advis-button min-h-11 text-sm" onClick={() => fileRef.current?.click()}>Import file</button>
              <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={importFile} />
              <button type="button" className="advis-button min-h-11 text-sm" disabled={isEmpty(circuit)}
                onClick={() => replace(empty(), 'Circuit cleared.', 'Clear the whole circuit? You can undo this while the bench stays open.')}>
                Clear circuit
              </button>
            </div>
            {error && <p role="alert" className="text-sm" style={{ color: 'var(--advis-red-bright)' }}>{error}</p>}
            <ProgramPanel circuit={circuit} />
          </div>

          <aside aria-label="Results, parts and limitations" className="min-w-0 space-y-4 break-words text-sm">
            <section aria-live="polite">
              <h3 className="font-semibold">{isEmpty(circuit) ? 'Start an experiment' : result.solved ? 'Solved' : 'Not solved: no readings are shown'}</h3>
              {isEmpty(circuit) && <p className="mt-1" style={muted}>Load an example below the board, or choose a part and place its two leads. Inspect a hole to measure voltage and trace its connections.</p>}
              <ul className="mt-1 space-y-1">
                {(!isEmpty(circuit) ? result.diagnostics : []).map((diagnostic, i) => (
                  <li key={i} className="border-l-2 pl-2" style={{ borderColor: severityColor(diagnostic.severity) }}>
                    <strong>{diagnostic.severity === 'ERROR' ? 'Error' : 'Warning'}
                      {diagnostic.componentIds.length ? ` (${diagnostic.componentIds.join(', ')})` : ''}:</strong>{' '}
                    {diagnostic.message}
                    {diagnostic.code === 'SINGULAR_SYSTEM' && <span className="block">{SINGULAR_HELP}</span>}
                  </li>
                ))}
                {ratingWarnings(circuit, result).map((warning) => (
                  <li key={warning} className="border-l-2 pl-2" style={{ borderColor: severityColor('WARNING') }}>
                    <strong>Rating warning:</strong> {warning}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="font-semibold">Hole probe: {cursor}</h3>
              <p style={muted}>{describeStrip(cursor)}. {probeOccupant?.label ?? 'Empty'}.</p>
              <p className="text-lg">{voltageAt(cursor)}</p>
              <button type="button" aria-pressed={traceEnabled} className="advis-button my-2 min-h-11"
                onClick={() => setTraceEnabled((value) => !value)}>Trace connected holes</button>
              {traceEnabled && <div className="space-y-1" aria-label="Copper connections">
                <p className="text-xs">{copperTrace.holes.size} holes connected by board strips and wires. Component internals are not included.</p>
                {copperTrace.terminals.length ? <div className="flex flex-wrap gap-1" aria-label="Connected terminals">
                  {copperTrace.terminals.map(({ hole, componentId, label }) => <button type="button" key={hole}
                    className="advis-button min-h-11 text-xs" onClick={() => {
                      moveCursor(hole); setSelectedId(componentId);
                    }}>{label}</button>)}
                </div> : <p className="text-xs">No component leads on this path.</p>}
              </div>}
              <p className="text-xs" style={muted}>
                Measured from a reference net (a source’s − terminal where possible). Separately powered circuits each have their own reference. — means unknown.
              </p>
            </section>

            <BenchInstrumentPanel circuit={circuit} result={result} cursor={cursor}/>
            <section>
              <h3 className="font-semibold">Parts and wires</h3>
              {isEmpty(circuit) && <p style={muted}>Nothing placed yet. Choose a tool or load an example.</p>}
              <ul>
                {circuit.components.map((part) => (
                  <li key={`${revision}-${part.id}`} className="space-y-1 border-b border-l-2 py-2 pl-2"
                    style={{ borderBottomColor: 'var(--advis-border)', borderLeftColor: part.id === selectedId ? 'var(--advis-red-bright)' : 'transparent' }}>
                    <div className="flex items-center justify-between gap-2">
                      <span><strong>{part.id}</strong> {PART_INFO[part.type].name}</span>
                      <button type="button" className="advis-button min-h-11 text-xs" aria-label={`Delete ${part.id}`}
                        onClick={() => { setPending(null); remove(part.id); }}>Delete</button>
                    </div>
                    <p className="text-xs" style={muted}>
                      {PART_INFO[part.type].pins[0]} {part.pins[0]}, {PART_INFO[part.type].pins[1]} {part.pins[1]}
                    </p>
                    {part.type === 'BUTTON' ? (
                      <button type="button" className="advis-button min-h-11 text-xs" aria-pressed={part.closed}
                        aria-label={`${part.id} closed`} onClick={() => update({ ...part, closed: !part.closed })}>
                        {part.closed ? 'Closed (press to open)' : 'Open (press to close)'}
                      </button>
                    ) : (
                      <ValueInput part={part} onCommit={(value) => update(
                        part.type === 'SOURCE' ? { ...part, voltageV: value }
                          : part.type === 'RESISTOR' ? { ...part, resistanceOhm: value }
                          : { ...part, forwardVoltageV: value })} />
                    )}
                    <p>
                      Current: {formatQuantity(result.solved ? result.componentCurrentsA[part.id] : undefined, 'A')}
                      {part.type === 'LED' && ` · LED ${{ lit: 'lit', off: 'not lit', unknown: 'state unknown' }[ledState(result, part.id)]}`}
                    </p>
                    {diagnosticsFor(result, part.id).map((diagnostic, i) => (
                      <p key={i} className="text-xs" style={{ color: severityColor(diagnostic.severity) }}>
                        {diagnostic.severity === 'ERROR' ? '✕ Error' : '⚠ Warning'}: {diagnostic.message}
                      </p>
                    ))}
                  </li>
                ))}
                {circuit.wires.map((wire) => (
                  <li key={wire.id} className="flex items-center justify-between gap-2 border-b border-l-2 py-1 pl-2"
                    style={{ borderBottomColor: 'var(--advis-border)', borderLeftColor: wire.id === selectedId ? 'var(--advis-red-bright)' : 'transparent' }}>
                    <span><strong>{wire.id}</strong> Wire {wire.from} to {wire.to}</span>
                    <button type="button" className="advis-button min-h-11 text-xs" aria-label={`Delete ${wire.id}`}
                      onClick={() => { setPending(null); remove(wire.id); }}>Delete</button>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs" style={muted}>
                Positive current flows from the first listed pin to the second. For a source, positive means it is delivering from its + pin.
              </p>
            </section>

            <details style={{ color: 'var(--advis-text-secondary)' }}>
              <summary className="min-h-11 cursor-pointer font-semibold">Assumptions and limitations</summary>
              <p className="mt-1 font-mono text-xs">Analytical educational approximation</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {CIRCUIT_ASSUMPTIONS.map((item) => <li key={item}>{item}</li>)}
                <li>Rating warnings assume a 20 mA LED and a 1/4 W resistor. No warning does not mean the parts are safe.</li>
                <li>{SINGULAR_HELP}</li>
              </ul>
            </details>
          </aside>
        </div>
      </div>
    </dialog>
  );
}
