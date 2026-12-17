import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Play, Pause, StepForward, RotateCcw, X, AlertTriangle } from 'lucide-react';
import { FourStrokeEngineModel } from '../scientific/FourStrokeEngineModel';
import { SimulationEngine } from '../scientific/SimulationEngine';
import { listenForExperiment } from '../workshop/ExperimentGuide';

const PARAMETER_KEYS = ['rpm', 'throttle', 'compressionRatio', 'sparkAdvance'] as const;

export function CadVirtualExperimentPanel({ onClose }: { onClose: () => void }) {
  const engine = useMemo(() => new SimulationEngine(FourStrokeEngineModel), []);
  const [variables, setVariables] = useState<Record<string, number>>(() => engine.getVariables());
  const [parameters, setParameters] = useState<Record<string, number>>(() => engine.getParameters());
  const [phaseName, setPhaseName] = useState('Intake Stroke (Induction)');
  const [isRunning, setIsRunning] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = engine.subscribe((nextVariables, phase) => {
      setVariables(nextVariables);
      setPhaseName(phase?.name || 'No active phase');
      setIsRunning(engine.getIsRunning());
      setEngineError(engine.getLastError());
    });
    return () => {
      unsubscribe();
      engine.pause();
      engine.dispose();
    };
  }, [engine]);

  const setParameter = (key: string, value: number) => {
    const accepted = engine.setParameter(key, value);
    setParameters(engine.getParameters());
    setVariables(engine.getVariables());
    setEngineError(accepted ? null : engine.getLastError());
  };

  const toggleRun = () => {
    if (engine.getIsRunning()) engine.pause();
    else engine.start();
    setIsRunning(engine.getIsRunning());
    setEngineError(engine.getLastError());
  };

  const stepOnce = () => {
    const accepted = engine.step(1 / 60);
    setIsRunning(engine.getIsRunning());
    setEngineError(accepted ? null : engine.getLastError());
  };

  const reset = () => {
    engine.reset();
    setParameters(engine.getParameters());
    setVariables(engine.getVariables());
    setEngineError(null);
  };

  const phase = FourStrokeEngineModel.simulation.validation;
  const definitions = FourStrokeEngineModel.simulation.parameterDefinitions || {};
  const outputs = [
    { key: 'crankAngle', label: 'Crank angle', unit: 'deg', precision: 1 },
    { key: 'camAngle', label: 'Cam angle', unit: 'deg', precision: 1 },
    { key: 'pistonHeight_cyl1', label: 'Piston position', unit: 'scene units', precision: 3 },
    { key: 'intakeValveLift', label: 'Intake valve lift', unit: 'model units', precision: 2 },
    { key: 'exhaustValveLift', label: 'Exhaust valve lift', unit: 'model units', precision: 2 },
    { key: 'cylinderPressure', label: 'Cycle indicator', unit: 'relative index · not pressure', precision: 2 },
  ];

  useEffect(() => listenForExperiment(() => {
    const readings = outputs.map(({key,label,unit,precision}) => label + ': ' +
      (Number.isFinite(variables[key]) ? variables[key].toFixed(precision) + ' ' + unit : 'unavailable'));
    return [
      'Set RPM for crank speed. Use Step or Play to watch the piston and valves over 720°. The cycle indicator is illustrative, not measured pressure.',
      'Inputs · ' + PARAMETER_KEYS.map(key => key + ' ' + parameters[key] + ' ' + (definitions[key]?.unit ?? '')).join(', '),
      engineError || ((isRunning ? 'Running' : 'Current frame') + ' · ' + phaseName + '. ' + readings.join(', ')),
    ].join('\n');
  }), [isRunning, parameters, phaseName, variables, engineError]);

  return (
    <section data-cad-experiment="true" className="flex max-h-[46dvh] min-h-[280px] shrink-0 flex-col overflow-hidden rounded-xl border border-emerald-300/25 bg-[#07101e] text-slate-100">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-emerald-300/15 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Activity size={17} className="text-emerald-200" />
          <div className="min-w-0">
            <div className="truncate text-[11px] font-mono font-semibold text-emerald-100">VIRTUAL EXPERIMENT · KINEMATICS</div>
            <div className="truncate text-[9px] text-slate-500">{FourStrokeEngineModel.scientificTitle}</div>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close virtual experiment" className="rounded border border-white/15 p-1.5 text-slate-300 hover:bg-white/10"><X size={14} /></button>
      </div>

      <div className="m-3 rounded-lg border border-amber-300/25 bg-amber-300/[.055] p-3">
        <div className="flex items-start gap-2 text-[10px] font-semibold text-amber-100">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          Reference experiment — not connected to the imported mesh
        </div>
        <p className="mt-1 text-[9px] leading-relaxed text-amber-100/70">
          This is ADVIS's authored educational kinematic engine model. It demonstrates a simplified slider-crank motion and illustrative valve timing. It does not simulate the physical behaviour of the imported model and is not an OEM or thermodynamic solver.
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,.8fr)]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={toggleRun} className="inline-flex items-center gap-2 rounded border border-emerald-300/35 bg-emerald-400/10 px-3 py-2 text-[10px] font-mono text-emerald-100 hover:bg-emerald-400/20">
              {isRunning ? <Pause size={13} /> : <Play size={13} />}{isRunning ? 'PAUSE' : 'RUN'}
            </button>
            <button type="button" onClick={stepOnce} disabled={isRunning} className="inline-flex items-center gap-2 rounded border border-white/15 px-3 py-2 text-[10px] font-mono text-slate-200 hover:bg-white/10 disabled:opacity-40"><StepForward size={13} /> STEP</button>
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded border border-white/15 px-3 py-2 text-[10px] font-mono text-slate-200 hover:bg-white/10"><RotateCcw size={13} /> RESET</button>
            <span className="ml-auto text-[9px] uppercase tracking-wider text-slate-400">{isRunning ? 'RUNNING' : 'PAUSED'}</span>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[.025] p-3">
            <div className="text-[9px] uppercase tracking-wider text-slate-500">Current cycle phase</div>
            <div className="mt-1 text-sm font-semibold text-emerald-100">{phaseName}</div>
            <div className="mt-3 h-2 overflow-hidden rounded bg-white/10">
              <div className="h-full rounded bg-emerald-300 transition-[width]" style={{ width: ((variables.crankAngle || 0) / 720 * 100) + '%' }} />
            </div>
            <div className="mt-1 flex justify-between text-[8px] tabular-nums text-slate-500"><span>0°</span><span>720° cycle</span></div>
          </div>

          <div className="space-y-3 rounded-lg border border-white/10 p-3">
            <div className="text-[10px] font-mono font-semibold text-slate-200">EXPERIMENT PARAMETERS</div>
            {PARAMETER_KEYS.map((key) => {
              const definition = definitions[key];
              if (!definition) return null;
              const value = parameters[key] ?? FourStrokeEngineModel.simulation.parameters[key];
              return (
                <label key={key} className="block">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[9px]">
                    <span className="text-slate-300">{definition.name}</span>
                    <span className="tabular-nums text-emerald-100">{value} {definition.unit || ''}</span>
                  </div>
                  <input
                    type="range"
                    min={definition.min ?? 0}
                    max={definition.max ?? 100}
                    step={definition.step ?? 1}
                    value={value}
                    disabled={isRunning}
                    onChange={(event) => setParameter(key, Number(event.target.value))}
                    className="w-full accent-emerald-300 disabled:opacity-45"
                    aria-label={definition.name}
                  />
                  <div className="text-[8px] leading-relaxed text-slate-500">{definition.description}</div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg border border-white/10 p-3">
            <div className="mb-2 text-[10px] font-mono font-semibold text-slate-200">LIVE MODEL OUTPUTS</div>
            <div className="grid grid-cols-2 gap-2">
              {outputs.map((output) => (
                <div key={output.key} className="rounded border border-white/[.08] bg-white/[.025] p-2">
                  <div className="text-[8px] text-slate-500">{output.label}</div>
                  <div className="mt-1 text-sm font-semibold tabular-nums text-emerald-100">{(variables[output.key] ?? 0).toFixed(output.precision)}</div>
                  <div className="text-[8px] text-slate-500">{output.unit}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 p-3">
            <div className="text-[10px] font-mono font-semibold text-slate-200">MODEL VALIDATION LEVEL</div>
            <div className="mt-1 text-xs font-semibold text-amber-100">{phase?.level || 'UNSPECIFIED'}</div>
            <div className="mt-2 space-y-2 text-[9px] leading-relaxed text-slate-400">
              {phase?.assumptions.slice(0, 4).map((item) => <p key={item}>• {item}</p>)}
            </div>
            <div className="mt-3 border-t border-white/10 pt-2 text-[9px] leading-relaxed text-slate-500">
              {phase?.limitations?.slice(0, 4).join(' ') || 'No additional limitations supplied.'}
            </div>
          </div>
          {engineError && <div role="alert" className="rounded border border-rose-300/30 bg-rose-300/5 p-2 text-[9px] text-rose-100">{engineError}</div>}
        </div>
      </div>
    </section>
  );
}
