import { listenForBenchQuestions } from '../companion/benchGuide';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Circuit } from './CircuitModel';
import { solveCircuit } from './CircuitSolver';
import { connectPins, sampleTrace, pinComponentId, type PinConnection } from './Sequencer';
import { compileProgram } from './sketch';
import { HexLoader, type LoadedHex } from './HexLoader';
import { formatQuantity } from './benchModel';
import { publishRobotPinHistory, readRobotPinHistory, ROBOT_PIN_HISTORY_STEP_MS } from './robotBridge';
import { prepareBenchSignals } from './BenchSignals';
import { clampPlaybackMs, isReadyAt, playbackLimitMs } from './playback';
import { useDelayedFlag, useProgramReady } from './useProgramReady';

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
  const activeLimit = playbackLimitMs(compiled) ?? 0;
  const publicationDraft = useMemo(() => ({ compiled, connections, circuit }), [compiled, connections, circuit]);
  const draftRef = useRef(publicationDraft);
  draftRef.current = publicationDraft;
  const preparationRef = useRef<AbortController | null>(null);
  const [sending, setSending] = useState(false);
  const [sendMessage, setSendMessage] = useState('');
  const [sendError, setSendError] = useState(false);
  const [sentHistory, setSentHistory] = useState(readRobotPinHistory);
  const [sentDraft, setSentDraft] = useState<object | null>(null);

  // A .hex is emulated in a worker: reads past its frontier wait instead of returning stale data.
  const ready = useProgramReady(compiled, timeMs);
  useEffect(() => () => hex?.program.dispose?.(), [hex]);
  const view = useMemo(() => {
    if (compiled.error !== null) return { ok: false as const, error: compiled.error };
    if (!connections) return { ok: false as const, error: 'Each connection line needs: pin, output hole, ground hole.' };
    if (!connections.length) return { ok: false as const, error: 'Connect at least one digital output to run this program.' };
    if (!ready) return { ok: true as const, pending: true as const, limit: compiled.limitMs };
    const pins = compiled.pinsAt(timeMs);
    const coupled = connectPins(circuit, connections, pins);
    if (!coupled.circuit) return { ok: false as const, error: coupled.errors[0].message };
    return { ok: true as const, pending: false as const, pins, serial: compiled.serialAt(timeMs).slice(-6), limit: compiled.limitMs, result: solveCircuit(coupled.circuit) };
  }, [compiled, connections, circuit, timeMs, ready]);
  useEffect(() => listenForBenchQuestions(text => {
    if (!/\b(program|sketch|pins?|hex|robot|playback|arduino)\b/i.test(text)) return null;
    if (!view.ok) return view.error;
    if (view.pending) return 'Preparing the program frame. No pin readings yet.';
    if (!view.result.solved) return view.result.diagnostics.map(item => item.message).join(' ') || 'Circuit unsolved.';
    const states = Object.entries(view.pins).map(([pin,high]) => pin + (high ? ' HIGH' : ' LOW'));
    return 'Bounded digital playback at ' + timeMs + ' ms · ' + (states.join(', ') || 'No pin activity') +
      '. Use “Send signals to Robot Templates” for up to 10 seconds of wired outputs, sampled every ' + ROBOT_PIN_HISTORY_STEP_MS +
      ' ms. Short pulses can be missed. Robot motion is illustrative. This does not emulate all hardware peripherals.' + (sendMessage ? ' ' + sendMessage : '');
  }), [view, timeMs, sendMessage]);
  const canPlay = view.ok && (view.pending || view.result.solved) && activeLimit > 0;
  const showPending = useDelayedFlag(view.ok && view.pending);

  useEffect(() => {
    setRunning(false);
    setTimeMs(0);
    const pending = preparationRef.current;
    if (pending) {
      pending.abort();
      preparationRef.current = null;
      setSending(false);
      setSendMessage('Sending cancelled because the experiment changed. Previously sent signals are unchanged.');
      setSendError(false);
    }
  }, [publicationDraft]);
  useEffect(() => () => {
    preparationRef.current?.abort();
    preparationRef.current = null;
  }, []);
  useEffect(() => {
    if (timeMs > activeLimit) setTimeMs(activeLimit);
    if (!canPlay || reducedMotion || timeMs >= activeLimit) setRunning(false);
  }, [activeLimit, canPlay, reducedMotion, timeMs]);
  useEffect(() => {
    if (!running || !canPlay || reducedMotion) return;
    const timer = window.setInterval(() => setTimeMs((t) => {
      const next = clampPlaybackMs(t + 100, activeLimit);
      // Playback waits for the emulation to catch up, then carries on.
      return isReadyAt(compiled, next) ? next : t;
    }), 100);
    return () => window.clearInterval(timer);
  }, [activeLimit, canPlay, compiled, running, reducedMotion]);

  const sendSignals = async () => {
    if (!canPlay || !connections || sending) return;
    const draft = publicationDraft;
    const controller = new AbortController();
    preparationRef.current = controller;
    setRunning(false);
    setSending(true);
    setSendError(false);
    setSendMessage('Preparing the connected digital outputs…');
    try {
      const history = await prepareBenchSignals(circuit, connections, compiled, hex ? hex.name : 'Bench program', {
        signal: controller.signal,
        onProgress: (time, duration) => {
          if (time % 1000 === 0 && preparationRef.current === controller) {
            setSendMessage(`Preparing signals: ${(time / 1000).toFixed(1)} / ${(duration / 1000).toFixed(1)} s…`);
          }
        },
      });
      if (controller.signal.aborted || draftRef.current !== draft || preparationRef.current !== controller) return;
      const persisted = publishRobotPinHistory(history);
      setSentHistory(history);
      setSentDraft(draft);
      setSendMessage(`Sent ${(history.durationMs / 1000).toFixed(1)} s to Robot Templates.${persisted ? '' : ' Browser storage is unavailable; the sequence is available in this session.'}`);
    } catch (error) {
      if (preparationRef.current !== controller) return;
      setSendError(!controller.signal.aborted);
      setSendMessage(controller.signal.aborted
        ? 'Sending cancelled. Previously sent signals are unchanged.'
        : `Not sent: ${error instanceof Error ? error.message : 'The signal sequence could not be prepared.'} Previously sent signals are unchanged.`);
    } finally {
      if (preparationRef.current === controller) {
        preparationRef.current = null;
        setSending(false);
      }
    }
  };

  // A .hex is emulated in the background; its trace is drawn on request, once the emulation has covered it.
  const [tracedHex, setTracedHex] = useState<LoadedHex | null>(null);
  const traceWaiting = hex !== null && tracedHex !== hex;
  const traceDurationMs = Math.min(TRACE_MS, activeLimit);
  // Asking for the trace's end is what makes the emulation run that far, so only ask once it is requested.
  const traceReady = useProgramReady(compiled, traceWaiting ? 0 : traceDurationMs);
  const showTracePending = useDelayedFlag(!traceWaiting && !traceReady);
  const trace = useMemo(() => (!traceWaiting && traceReady && compiled.error === null && connections
    ? sampleTrace({ circuit, connections, program: compiled.pinsAt, probe: { componentId: probe }, durationMs: traceDurationMs, stepMs: 20 })
    : null), [traceWaiting, traceReady, compiled, connections, circuit, probe, traceDurationMs]);
  const samples = trace && trace.ok ? trace.samples : [];
  const values = samples.flatMap((s) => (s.value === null ? [] : [Math.abs(s.value)]));
  const peak = Math.max(1e-6, ...values);
  // A null sample breaks the line, so unknown readings are never drawn as a value.
  let pen = 'M';
  const path = samples.map((s) => {
    if (s.value === null) { pen = 'M'; return ''; }
    const segment = `${pen}${(traceDurationMs > 0 ? s.timeMs / traceDurationMs : 0) * 400} ${60 - (s.value / peak) * 55}`;
    pen = 'L';
    return segment;
  }).join(' ');
  const probes = [...circuit.components.map((c) => c.id), ...(connections ?? []).map((c) => pinComponentId(c.pin))];
  const marker = traceDurationMs > 0 ? (Math.min(timeMs, traceDurationMs) / traceDurationMs) * 400 : 0;

  let readings = null;
  if (view.ok === true && view.pending) {
    readings = <p role="status" aria-live="polite" aria-busy="true" className="mt-2 font-mono text-xs" style={{ visibility: showPending ? 'visible' : 'hidden', color: 'var(--advis-text-muted)' }}>Simulating the chip… the reading appears when the emulation reaches t = {(timeMs / 1000).toFixed(1)} s.</p>;
  } else if (view.ok === true) {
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
        <label>Program<textarea rows={6} disabled={hex !== null} className="advis-field mt-1 w-full p-2 font-mono" value={code} onChange={(e) => { setRunning(false); setCode(e.target.value); setTimeMs(0); }} /></label>
        <label>Pin wiring: pin, hole, ground hole (use empty holes)<textarea rows={6} className="advis-field mt-1 w-full p-2 font-mono" value={wiring} onChange={(e) => setWiring(e.target.value)} /></label>
      </div>
      <HexLoader loaded={hex} onChange={(next) => { setHex(next); setTimeMs(0); setRunning(false); }} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {!reducedMotion && <button type="button" disabled={!canPlay || sending} className="advis-button min-h-11" onClick={() => { if (!running && timeMs >= activeLimit) setTimeMs(0); setRunning(!running); }}>{running ? 'Pause program' : 'Run program'}</button>}
        <button type="button" disabled={!canPlay || sending || timeMs >= activeLimit} className="advis-button min-h-11" onClick={() => { setRunning(false); setTimeMs((t) => clampPlaybackMs(t + 100, activeLimit)); }}>Step 100 ms</button>
        <button type="button" className="advis-button min-h-11" onClick={() => { setRunning(false); setTimeMs(0); }}>Reset time</button>
        <span className="font-mono">t = {(timeMs / 1000).toFixed(1)} s (limit {(activeLimit / 1000).toFixed(1)} s)</span>
      </div>
      {view.ok === false ? <p role="alert" className="mt-2">{view.error}</p> : readings}
      <section className="advis-panel-subtle mt-3 space-y-2 p-3" aria-label="Send signals to Robot Templates">
        <h3 className="font-semibold">Connect this experiment to a robot</h3>
        <p className="text-xs">Send up to 10 seconds of wired digital outputs, sampled every {ROBOT_PIN_HISTORY_STEP_MS} ms. Each sample must have a solvable ideal circuit. Unwired pins stay LOW; short pulses between samples may be missed.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="advis-button min-h-11" disabled={!canPlay || sending} onClick={() => void sendSignals()}>Send signals to Robot Templates</button>
          {sending && <button type="button" className="advis-button min-h-11" onClick={() => preparationRef.current?.abort()}>Cancel sending</button>}
        </div>
        {sendMessage && <p role={sendError ? 'alert' : 'status'} className="text-xs">{sendMessage}</p>}
        {sentHistory && <p className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>
          Available in Robot Templates: {sentHistory.sourceLabel ?? 'saved bench program'}, {(sentHistory.durationMs / 1000).toFixed(1)} s.
          {sentDraft !== publicationDraft ? ' This draft has not been sent; the saved sequence stays unchanged.' : ' This draft matches the last send.'}
        </p>}
      </section>
      <label className="mt-2 block">Trace current through
        <select className="advis-field ml-2 p-1" value={probe} onChange={(e) => setProbe(e.target.value)}>
          {[...new Set([probe, ...probes])].map((id) => <option key={id}>{id}</option>)}
        </select>
      </label>
      {traceWaiting && <button type="button" className="advis-button mt-1 min-h-11" onClick={() => setTracedHex(hex)}>Draw .hex trace (the chip is simulated in the background)</button>}
      {!traceWaiting && !traceReady && <p role="status" aria-live="polite" aria-busy="true" className="mt-1 text-xs" style={{ visibility: showTracePending ? 'visible' : 'hidden', color: 'var(--advis-text-muted)' }}>Simulating the chip… the trace is drawn when the first {traceDurationMs / 1000} s have been emulated.</p>}
      {!traceWaiting && traceReady && (trace && trace.ok === false ? <p role="alert">{trace.error}</p> : (
        <svg viewBox="0 -2 400 124" className="mt-1 block w-full max-w-2xl" role="img" aria-label={`Current of ${probe} over ${traceDurationMs / 1000} seconds, peak ${values.length ? formatQuantity(peak, 'A') : 'unknown'}`}>
          <line x1="0" x2="400" y1="60" y2="60" stroke="var(--advis-text-muted)" />
          <path d={path} fill="none" stroke="var(--advis-red-bright)" strokeWidth="2" />
          <line x1={marker} x2={marker} y1="0" y2="120" stroke="var(--advis-text)" strokeDasharray="3 3" />
        </svg>
      ))}
      <p className="text-xs">First {traceDurationMs / 1000} s of the program; peak {values.length ? formatQuantity(peak, 'A') : '—'}. Each point is a separate DC solve.</p>
    </details>
  );
}
