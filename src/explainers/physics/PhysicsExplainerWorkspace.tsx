import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { calculateConeTankFill, calculateSimplySupportedBeam } from '../../domains/AnalyticalModels';
import type { ScientificSystemModel, SimulationParameterDefinition } from '../../scientific/ScientificSchema';
import { SimulationEngine } from '../../scientific/SimulationEngine';
import { canRecordVideo, recordVideo } from './recordVideo';
import { BeamDiagram, ConeDiagram, format } from './PhysicsDiagrams';
import { CONE_TANK_MODEL, SIMPLY_SUPPORTED_BEAM_MODEL, clockLimit } from './models';

interface View {
  diagram: ReactNode;
  readouts: Array<[label: string, value: string]>;
  step: string;
}

type Describe = (clock: number, parameters: Record<string, number>) => View;

const describeBeam: Describe = (positionM, { spanM, loadN }) => {
  const input = { spanM, loadN, positionM };
  const result = calculateSimplySupportedBeam(input);
  const middle = spanM / 2;
  return {
    diagram: <BeamDiagram input={input} />,
    readouts: [
      ['a', `${format(positionM)} m`],
      ['R1 = P(L−a)/L', `${format(result.reaction1N)} N`],
      ['R2 = Pa/L', `${format(result.reaction2N)} N`],
      ['M = Pa(L−a)/L', `${format(result.momentUnderLoadNm)} N·m`],
    ],
    step: positionM <= 0 ? 'The load is over the left support. R1 carries all of it and the beam has no bending moment.'
      : positionM >= spanM ? 'The load is over the right support. R2 carries all of it and the bending moment is zero again.'
      : Math.abs(positionM - middle) <= spanM * 0.02 ? 'Near midspan the reactions are about equal and the moment under the load reaches its peak, PL/4.'
      : positionM < middle ? 'The load is nearer the left support, so R1 is larger. The moment under the load is still rising.'
      : 'Past midspan, R2 is larger. The moment under the load is falling.',
  };
};

const describeCone: Describe = (timeS, { radiusM, tankHeightM, flowM3ps }) => {
  const input = { radiusM, tankHeightM, flowM3ps, timeS };
  const result = calculateConeTankFill(input);
  return {
    diagram: <ConeDiagram input={input} />,
    readouts: [
      ['t', `${format(timeS)} s`],
      ['V = Qt', `${format(result.volumeM3)} m³`],
      ['h = ∛(3VH²/πR²)', `${format(result.depthM)} m`],
      ['dh/dt = Q/π(Rh/H)²', result.riseRateMps === null ? '—' : `${format(result.riseRateMps)} m/s`],
    ],
    step: result.isFull ? 'The tank is full. Inflow has stopped, so the level no longer changes.'
      : result.depthM === 0 ? 'The tank is empty. The surface area is zero, so dh/dt is undefined at this instant.'
      : result.depthM < tankHeightM / 2 ? 'The water surface is small, so each cubic metre raises the level a lot.'
      : 'The surface has widened. Inflow is unchanged, but the level now rises more slowly.',
  };
};

function NumberInput({ id, definition, value, onCommit }: {
  id: string;
  definition: SimulationParameterDefinition;
  value: number;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const min = definition.min ?? 0;
  const max = definition.max ?? Number.MAX_VALUE;
  const parsed = draft.trim() === '' ? NaN : Number(draft);
  const invalid = !(parsed >= min && parsed <= max);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">{definition.name} ({definition.unit})</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="any"
        min={min}
        max={max}
        value={draft}
        aria-invalid={invalid}
        aria-describedby={`${id}-range`}
        className="advis-field min-h-11 px-3"
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const number = Number(next);
          if (next.trim() !== '' && number >= min && number <= max) onCommit(number);
        }}
        onBlur={() => { if (invalid) setDraft(String(value)); }}
      />
      <p id={`${id}-range`} className="mt-1 text-xs" style={{ color: invalid ? 'var(--advis-red-bright)' : 'var(--advis-text-muted)' }}>
        {invalid ? `Not applied. Enter ${min} to ${max}.` : `${min} to ${max}`}
      </p>
    </div>
  );
}

export interface PhysicsExplainerInitial {
  modelId: string;
  parameters: Record<string, number>;
}

/** The model's defaults, overridden only by known parameters that are within range. */
function startingParameters(model: ScientificSystemModel, initial?: PhysicsExplainerInitial) {
  const parameters = { ...model.simulation.parameters };
  if (initial?.modelId !== model.id) return parameters;
  for (const [key, definition] of Object.entries(model.simulation.parameterDefinitions ?? {})) {
    const value = initial.parameters[key];
    if (Number.isFinite(value) && value >= (definition.min ?? -Infinity) && value <= (definition.max ?? Infinity)) {
      parameters[key] = value;
    }
  }
  return parameters;
}

function Explainer({ model, describe, active, initial }: { model: ScientificSystemModel; describe: Describe; active: boolean; initial?: PhysicsExplainerInitial }) {
  const clock = Object.values(model.simulation.variables)[0];
  const reducedMotion = useReducedMotion();
  const engineRef = useRef<SimulationEngine | null>(null);
  // Read once at mount: later changes to the prop must not reset the user's inputs.
  const [initialParameters] = useState(() => startingParameters(model, initial));
  const [state, setState] = useState(() => ({
    clock: clock.defaultValue,
    parameters: initialParameters,
    running: false,
    error: null as string | null,
  }));

  useEffect(() => {
    const engine = new SimulationEngine(model);
    engineRef.current = engine;
    Object.entries(initialParameters).forEach(([key, value]) => engine.setParameter(key, value));
    const unsubscribe = engine.subscribe((variables) => {
      const parameters = engine.getParameters();
      if (engine.getIsRunning() && variables[clock.id] >= clockLimit[model.id](parameters)) {
        engine.pause(); // notifies again with the stopped state
        return;
      }
      setState({ clock: variables[clock.id], parameters, running: engine.getIsRunning(), error: engine.getLastError() });
    });
    return () => {
      unsubscribe();
      engine.dispose();
    };
  }, [model, clock.id, initialParameters]);

  useEffect(() => {
    if (!active || reducedMotion) engineRef.current?.pause();
  }, [active, reducedMotion]);

  // With narration on, playing the visual works as a spoken video explanation.
  const [narrate, setNarrate] = useState(false);
  const [reference, setReference] = useState<{ readouts: Map<string, string>; inputs: string } | null>(null);
  const spoken = narrate && active ? describe(state.clock, state.parameters).step : '';
  useEffect(() => {
    if (!spoken || !('speechSynthesis' in window)) return;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(spoken));
    return () => window.speechSynthesis.cancel();
  }, [spoken]);

  const limit = clockLimit[model.id](state.parameters);
  const view = describe(state.clock, state.parameters);
  const seek = (value: number) => {
    engineRef.current?.pause();
    engineRef.current?.setVariable(clock.id, value);
  };
  const pinReading = () => {
    engineRef.current?.pause();
    const inputs = Object.entries(model.simulation.parameterDefinitions ?? {}).map(([key, definition]) =>
      `${definition.name} ${format(state.parameters[key])} ${definition.unit}`
    ).join(' · ');
    setReference({ readouts: new Map(view.readouts), inputs });
  };
  const togglePlay = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!engine.getIsRunning() && state.clock >= limit) engine.setVariable(clock.id, 0);
    engine.togglePlay();
  };
  const stageRef = useRef<HTMLElement>(null);
  const [video, setVideo] = useState<'idle' | 'recording' | 'failed'>('idle');
  const downloadVideo = async () => {
    if (!stageRef.current) return;
    const resumeAt = state.clock;
    setVideo('recording');
    try {
      const blob = await recordVideo(stageRef.current, (fraction) => seek(fraction * limit));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${model.id}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setVideo('idle');
    } catch {
      setVideo('failed');
    }
    seek(resumeAt);
  };
  const setInput = (key: string, value: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    // "Constant inflow" only holds if the whole fill uses one set of inputs.
    if (model === CONE_TANK_MODEL) seek(0);
    engine.setParameter(key, value);
  };

  return (
    <div hidden={!active} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section ref={stageRef} inert={video === 'recording'} aria-label={`${model.name}: diagram and values`} className="min-w-0 space-y-3">
        {view.diagram}
        {/* Not announced while playing, which would flood a screen reader. */}
        <p data-caption aria-live={state.running || video === 'recording' ? 'off' : 'polite'} className="border-l-2 pl-3 text-sm" style={{ borderColor: 'var(--advis-red)' }}>
          {view.step}
        </p>
        <div className="flex flex-wrap gap-2">
          {!reducedMotion && (
            <button type="button" className="advis-button min-h-11" onClick={togglePlay}>
              {state.running ? 'Pause' : 'Play'}
            </button>
          )}
          <button type="button" className="advis-button min-h-11" disabled={state.clock <= 0} onClick={() => seek(Math.max(0, state.clock - limit / 10))}>
            Step back
          </button>
          <button type="button" className="advis-button min-h-11" disabled={state.clock >= limit} onClick={() => seek(Math.min(limit, state.clock + limit / 10))}>
            Step forward
          </button>
          <button type="button" className="advis-button min-h-11" onClick={() => seek(0)}>Reset</button>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={narrate} onChange={(event) => setNarrate(event.target.checked)} />
            Narrate explanation
          </label>
          {!reducedMotion && canRecordVideo() && (
            <button type="button" className="advis-button min-h-11" onClick={downloadVideo}>Download video</button>
          )}
        </div>
        <p role="status" className="text-sm">
          {video === 'recording' ? 'Recording a captioned video without sound. This takes from 10 seconds to about a minute, depending on the device.' : video === 'failed' ? 'The video could not be recorded in this browser.' : ''}
        </p>
        {reducedMotion && (
          <p className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>
            Reduced motion is on, so automatic playback is off. Use the step buttons or the slider.
          </p>
        )}
        <label className="block text-sm">
          {clock.name}: {format(state.clock)} {clock.unit}
          <input
            type="range"
            className="block h-11 w-full"
            min={0}
            max={1000}
            step={1}
            value={Math.round((state.clock / limit) * 1000)}
            aria-valuetext={`${format(state.clock)} ${clock.unit}`}
            onChange={(event) => seek((Number(event.target.value) / 1000) * limit)}
          />
        </label>
        <section className="advis-panel-subtle p-3" aria-label="Measurement comparison">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Measurements</h3>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="advis-button min-h-11 text-sm" onClick={pinReading}>
                {reference ? 'Replace pinned reading' : 'Pin current reading'}
              </button>
              {reference && <button type="button" className="advis-button min-h-11 text-sm" onClick={() => setReference(null)}>Clear pin</button>}
            </div>
          </div>
          {reference && <p className="mb-2 text-xs" style={{ color: 'var(--advis-text-secondary)' }}>Pinned inputs · {reference.inputs}</p>}
          <table aria-label="Model measurements" className="w-full text-left text-sm tabular-nums">
            <thead style={{ color: 'var(--advis-text-secondary)' }}>
              <tr><th scope="col">Quantity</th><th scope="col">Current</th>{reference && <th scope="col">Pinned</th>}</tr>
            </thead>
            <tbody>{view.readouts.map(([label, value]) => (
              <tr key={label} className="border-t" style={{ borderColor: 'var(--advis-border)' }}>
                <th scope="row" className="py-1.5 pr-1 font-mono text-xs font-normal">{label}</th>
                <td>{value}</td>{reference && <td>{reference.readouts.get(label)}</td>}
              </tr>
            ))}</tbody>
          </table>
        </section>
        {state.error && <p role="alert" className="text-sm" style={{ color: 'var(--advis-red-bright)' }}>{state.error}</p>}
      </section>
      <aside aria-label="Inputs and limitations" className="space-y-4">
        <fieldset className="space-y-3">
          <legend className="mb-2 font-semibold">Inputs</legend>
          {Object.entries(model.simulation.parameterDefinitions ?? {}).map(([key, definition]) => (
            <NumberInput
              key={key}
              id={`${model.id}-${key}`}
              definition={definition}
              value={state.parameters[key]}
              onCommit={(value) => setInput(key, value)}
            />
          ))}
        </fieldset>
        <div className="text-sm" style={{ color: 'var(--advis-text-secondary)' }}>
          <h3 className="font-semibold">Assumptions and limitations</h3>
          <p className="mt-1 font-mono text-xs">Analytical educational approximation</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {[...(model.simulation.validation?.assumptions ?? []), ...(model.simulation.validation?.limitations ?? [])].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

const EXPLAINERS = [
  { model: SIMPLY_SUPPORTED_BEAM_MODEL, describe: describeBeam },
  { model: CONE_TANK_MODEL, describe: describeCone },
];

export function PhysicsExplainerWorkspace({ onClose, initial }: { onClose: () => void; initial?: PhysicsExplainerInitial }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeId, setActiveId] = useState(
    () => (EXPLAINERS.find(({ model }) => model.id === initial?.modelId) ?? EXPLAINERS[0]).model.id,
  );

  // A modal <dialog> supplies the focus trap, Escape handling and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="physics-explainer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      // Keeps the app's window-level shortcuts from acting behind the dialog.
      onKeyDown={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 p-4 sm:p-6"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto max-w-6xl space-y-4">
        <header className="flex items-start justify-between gap-3">
          <h2 id="physics-explainer-title" className="text-xl font-semibold">Physics explainers</h2>
          <button type="button" className="advis-button min-h-11" onClick={onClose}>Close</button>
        </header>
        <nav aria-label="Choose an explainer" className="flex flex-wrap gap-2">
          {EXPLAINERS.map(({ model }) => (
            <button
              key={model.id}
              type="button"
              aria-pressed={model.id === activeId}
              className="min-h-11 border-b-2 px-2 py-2 text-left text-sm"
              style={{ borderColor: model.id === activeId ? 'var(--advis-red-bright)' : 'transparent' }}
              onClick={() => setActiveId(model.id)}
            >
              {model.name}
            </button>
          ))}
        </nav>
        {/* Both stay mounted so each keeps its inputs and position when switching. */}
        {EXPLAINERS.map(({ model, describe }) => (
          <Explainer key={model.id} model={model} describe={describe} active={model.id === activeId} initial={initial} />
        ))}
      </div>
    </dialog>
  );
}
