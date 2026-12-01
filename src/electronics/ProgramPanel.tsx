import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Circuit } from './CircuitModel';
import { solveCircuit } from './CircuitSolver';
import { connectPins, sampleTrace, pinComponentId, type PinConnection } from './Sequencer';
import { compileProgram } from './sketch';
import { HexLoader, type LoadedHex } from './HexLoader';
import { formatQuantity } from './benchModel';
import { createRobotPinHistory, publishRobotPinHistory } from './robotBridge';

const TRACE_MS = 4000;

/** One connection per line: "D13 a3 a20" (pin, output hole, ground hole). */
function parseConnections(text: string): PinConnection[] | null {
  const rows = text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => line.split(/\s+/));
  return rows.every((row) => row.length === 3)
    ? rows.map(([pin, hole, groundHole]) => ({ pin: pin.toUpperCase(), hole, groundHole }))
    : null;
}

export function ProgramPanel({ circuit }: { circuit: Circuit }) {
  const [code, setCode] = useState('void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}');
  const [wiring, setWiring] = useState('D13 a1 a20');
  const [probe, setProbe] = useState(pinComponentId('D13'));
  const [timeMs, setTimeMs] = useState(0);
  const [running, setRunning] = useState(false);
  const reducedMotion = useReducedMotion();
  const [hex, setHex] = useState<LoadedHex | null>(null);
  const compiled = useMemo(() => hex?.program ?? compileProgram(code), [hex, code]);
  const connections = useMemo(() => parseConnections(wiring), [wiring]);

  // Publish only a validated, electrically coupled bench program. Robot Templates consumes this
  // bounded local pin timeline; it never receives source code or claims to model real motors.
  useEffect(() => {
    if (compiled.error !== null || !connections) {
      publishRobotPinHistory(null);
      return;
    }
    const checked = connectPins(circuit, connections, compiled.pinsAt(0));
    if (!checked.circuit) {
      publishRobotPinHistory(null);
      return;
    }
    try {
      publishRobotPinHistory(createRobotPinHistory(compiled.pinsAt, compiled.limitMs ?? 10_000));
    } catch {
      publishRobotPinHistory(null);
    }
  }, [compiled, connections, circuit]);

  useEffect(() => {
    if (!running || reducedMotion) return;
    const timer = window.setInterval(() => setTimeMs((t) => t + 100), 100);
    return () => window.clearInterval(timer);
  }, [running, reducedMotion]);

  const view = useMemo(() => {
    if (compiled.error !== null) return { ok: false as const, error: compiled.error };
    if (!connections) return { ok: false as const, error: 'Each connection line needs: pin, output hole, ground hole.' };
    const pins = compiled.pinsAt(timeMs);
    const coupled = connectPins(circuit, connections, pins);
    if (!coupled.circuit) return { ok: false as const, error: coupled.errors[0].message };
    return { ok: true as const, pins, serial: compiled.serialAt(timeMs).slice(-6), limit: compiled.limitMs, result: solveCircuit(coupled.circuit) };
  }, [compiled, connections, circuit, timeMs]);

  // Emulating a .hex takes about as long as the time it covers, so its trace is drawn only on request.
  const [tracedHex, setTracedHex] = useState<LoadedHex | null>(null);
  const traceWaiting = hex !== null && tracedHex !== hex;
  const trace = useMemo(() => (!traceWaiting && compiled.error === null && connections
    ? sampleTrace({ circuit, connections, program: compiled.pinsAt, probe: { componentId: probe }, durationMs: TRACE_MS, stepMs: 20 })
    : null), [traceWaiting, compiled, connections, circuit, probe]);
  const samples = trace && trace.ok ? trace.samples : [];
  const values = samples.flatMap((s) => (s.value === null ? [] : [Math.abs(s.value)]));
  const peak = Math.max(1e-6, ...values);
  // A null sample breaks the line, so unknown readings are never drawn as a value.
  let pen = 'M';
  const path = samples.map((s) => {
    if (s.value === null) { pen = 'M'; return ''; }
    const segment = `${pen}${(s.timeMs / TRACE_MS) * 400} ${60 - (s.value / peak) * 55}`;
    pen = 'L';
    return segment;
  }).join(' ');
  const probes = [...circuit.components.map((c) => c.id), ...(connections ?? []).map((c) => pinComponentId(c.pin))];
  const marker = ((timeMs % TRACE_MS) / TRACE_MS) * 400;

  let readings = null;
  if (view.ok === true) {
    const { result } = view;
    readings = (
      <div className="mt-2 font-mono text-xs">
        <p>Pins HIGH: {Object.keys(view.pins).filter((pin) => view.pins[pin]).join(', ') || 'none'}{view.limit !== null && timeMs > view.limit ? ` (simulation stops at ${view.limit / 1000} s)` : ''}</p>
        {view.serial.length > 0 && <pre className="whitespace-pre-wrap" aria-label="Serial monitor">{view.serial.join('\n')}</pre>}
        {result.solved !== true ? <p>Not solved: {result.diagnostics[0]?.message}</p> : circuit.components.filter((c) => c.type === 'LED').map((led) => {
          const current: number | undefined = result.componentCurrentsA[led.id];
          return <p key={led.id}>{led.id}: {current === undefined ? 'unknown' : current > 1e-9 ? 'lit' : 'off'}, {formatQuantity(current, 'A')}</p>;
        })}
      </div>
    );
  }

  return (
    <details className="advis-panel-subtle p-3 text-sm">
      <summary className="min-h-11 cursor-pointer font-semibold">Program the pins and trace signals</summary>
      <p className="text-xs">Runs a safe subset of Arduino C++ (integers, arrays, if, for, while, functions, pinMode, digitalWrite, digitalRead, delay, millis, Serial) or the step language. It is not a compiler or chip emulator: no floats, libraries, analog pins or interrupts.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <label>Program<textarea rows={6} className="advis-field mt-1 w-full p-2 font-mono" value={code} onChange={(e) => { setCode(e.target.value); setTimeMs(0); }} /></label>
        <label>Pin wiring: pin, hole, ground hole (use empty holes)<textarea rows={6} className="advis-field mt-1 w-full p-2 font-mono" value={wiring} onChange={(e) => setWiring(e.target.value)} /></label>
      </div>
      <HexLoader loaded={hex} onChange={(next) => { setHex(next); setTimeMs(0); setRunning(false); }} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {!reducedMotion && <button type="button" className="advis-button min-h-11" onClick={() => setRunning(!running)}>{running ? 'Pause program' : 'Run program'}</button>}
        <button type="button" className="advis-button min-h-11" onClick={() => { setRunning(false); setTimeMs((t) => t + 100); }}>Step 100 ms</button>
        <button type="button" className="advis-button min-h-11" onClick={() => { setRunning(false); setTimeMs(0); }}>Reset time</button>
        <span className="font-mono">t = {(timeMs / 1000).toFixed(1)} s</span>
      </div>
      {view.ok === false ? <p role="alert" className="mt-2">{view.error}</p> : readings}
      <label className="mt-2 block">Trace current through
        <select className="advis-field ml-2 p-1" value={probe} onChange={(e) => setProbe(e.target.value)}>
          {[...new Set([probe, ...probes])].map((id) => <option key={id}>{id}</option>)}
        </select>
      </label>
      {traceWaiting && <button type="button" className="advis-button mt-1 min-h-11" onClick={() => setTracedHex(hex)}>Draw .hex trace (pauses the screen for a few seconds)</button>}
      {!traceWaiting && (trace && trace.ok === false ? <p role="alert">{trace.error}</p> : (
        <svg viewBox="0 -2 400 124" className="mt-1 block w-full max-w-2xl" role="img" aria-label={`Current of ${probe} over ${TRACE_MS / 1000} seconds, peak ${values.length ? formatQuantity(peak, 'A') : 'unknown'}`}>
          <line x1="0" x2="400" y1="60" y2="60" stroke="var(--advis-text-muted)" />
          <path d={path} fill="none" stroke="var(--advis-red-bright)" strokeWidth="2" />
          <line x1={marker} x2={marker} y1="0" y2="120" stroke="var(--advis-text)" strokeDasharray="3 3" />
        </svg>
      ))}
      <p className="text-xs">First {TRACE_MS / 1000} s of the program; peak {values.length ? formatQuantity(peak, 'A') : '—'}. Each point is a separate DC solve.</p>
    </details>
  );
}
