import React, { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import { PlanetaryStudyPreview, type GearPart } from './PlanetaryStudyPreview';
import { DEFAULT_STUDY_PARAMS, STUDY_STORAGE_KEY, readStudyProject, createStudyProject, type StudyParams } from './StudyProject';
import { RotateCcw, Lightbulb, Gauge, Cog, Ruler, Download, Undo2, Redo2, Save, Upload, GitCompare } from 'lucide-react';
import { listenForExperiment } from '../workshop/ExperimentGuide';

export function ParametricInnovationLab() {
  const [params, setParams] = useState<StudyParams>(DEFAULT_STUDY_PARAMS);
  const [history, setHistory] = useState<StudyParams[]>([]);
  const [future, setFuture] = useState<StudyParams[]>([]);
  const [baseline, setBaseline] = useState<StudyParams>(DEFAULT_STUDY_PARAMS);
  const [compareOpen, setCompareOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<GearPart>('sun');
  const [isolated, setIsolated] = useState(false);
  const [separation, setSeparation] = useState(0);
  const importRef = useRef<HTMLInputElement>(null);

  const derived = useMemo(() => {
    const ringTeeth = params.sunTeeth + params.planetTeeth * 2;
    const ratio = 1 + ringTeeth / params.sunTeeth;
    const carrierRpm = params.inputRpm / ratio;
    const idealCarrierTorque = params.inputTorqueNm * ratio;
    const approximatePitchDiameterMm = params.sunTeeth * params.moduleMm;
    const ringPitchDiameterMm = ringTeeth * params.moduleMm;
    const centerDistanceMm = (params.sunTeeth + params.planetTeeth) * params.moduleMm / 2;

    return {
      ringTeeth,
      ratio,
      carrierRpm,
      idealCarrierTorque,
      approximatePitchDiameterMm,
      ringPitchDiameterMm,
      centerDistanceMm,
    };
  }, [params]);

  React.useLayoutEffect(() => listenForExperiment(() => {
    const referenceRatio = 1 + (baseline.sunTeeth + 2 * baseline.planetTeeth) / baseline.sunTeeth;
    return [
      'With the ring fixed, change one tooth count or the input speed and compare carrier speed to the baseline. Larger ratios reduce speed and increase ideal torque.',
      'Inputs · sun ' + params.sunTeeth + ' teeth, planet ' + params.planetTeeth + ' teeth, module ' + params.moduleMm + ' mm, ' + params.inputRpm + ' RPM, ' + params.inputTorqueNm + ' N·m.',
      'Ratio = 1 + ring teeth / sun teeth = ' + derived.ratio.toFixed(3) + '. Carrier speed = input RPM / ratio = ' + derived.carrierRpm.toFixed(1) + ' RPM (baseline ' + (baseline.inputRpm/referenceRatio).toFixed(1) + ' RPM). Ideal torque ' + derived.idealCarrierTorque.toFixed(2) + ' N·m.',
      'These are calculations without losses or strength validation. Use Undo to reverse a change.',
    ].join('\n');
  }), [baseline, derived, params]);

  const commitParams = (next: StudyParams) => {
    setHistory((items) => [...items.slice(-49), params]);
    setFuture([]);
    setParams(next);
    setNotice('Unsaved changes');
  };

  const setValue = <K extends keyof StudyParams>(key: K, value: StudyParams[K]) => {
    const next = { ...params, [key]: value };
    if (next[key] === params[key]) return;
    commitParams(next);
  };

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setFuture((items) => [params, ...items].slice(0, 50));
    setHistory((items) => items.slice(0, -1));
    setParams(previous);
    setNotice('Change undone');
  };

  const redo = () => {
    const next = future[0];
    if (!next) return;
    setHistory((items) => [...items.slice(-49), params]);
    setFuture((items) => items.slice(1));
    setParams(next);
    setNotice('Change restored');
  };

  const reset = () => commitParams(DEFAULT_STUDY_PARAMS);

  const saveLocally = () => {
    try {
      window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(createStudyProject(params, baseline)));
      setNotice('Study saved on this device');
    } catch {
      setNotice('Local save unavailable in this browser');
    }
  };

  const loadLocally = () => {
    try {
      const raw = window.localStorage.getItem(STUDY_STORAGE_KEY);
      if (!raw) { setNotice('No saved study on this device'); return; }
      const project = readStudyProject(raw);
      if (!project) { setNotice('Saved study is invalid; current work was kept'); return; }
      commitParams(project.parameters);
      setBaseline(project.baseline);
      setNotice('Saved study loaded');
    } catch {
      setNotice('Could not read saved study; current work was kept');
    }
  };

  const importStudy = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) { setNotice('Import rejected: file exceeds 1 MB'); return; }
    try {
      const project = readStudyProject(await file.text());
      if (!project) { setNotice('Import rejected: unsupported or out-of-range study data'); return; }
      commitParams(project.parameters);
      setBaseline(project.baseline);
      setNotice('Study imported');
    } catch {
      setNotice('Could not read study file; current work was kept');
    }
  };

  const exportStudy = () => {
    const payload = {
      ...createStudyProject(params, baseline),
      derived,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'advis-planetary-design-study.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col gap-4 h-full min-h-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-200/20 pb-3">
        <div>
          <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
            <Lightbulb size={18} />
            INNOVATION LAB // PARAMETRIC PLANETARY STUDY
          </h3>
          <p className="text-xs text-blue-700 font-mono mt-1 max-w-3xl">
            Change a design variable, watch the geometry update, and see the resulting kinematic relationship. This is the bridge from viewing a model to experimenting with one.
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button onClick={undo} disabled={!history.length} aria-label="Undo last parameter change" className="px-2 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs disabled:opacity-30 disabled:cursor-not-allowed">
            <Undo2 size={14} />
          </button>
          <button onClick={redo} disabled={!future.length} aria-label="Redo parameter change" className="px-2 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs disabled:opacity-30 disabled:cursor-not-allowed">
            <Redo2 size={14} />
          </button>
          <button onClick={saveLocally} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs flex items-center gap-1.5">
            <Save size={13} /> SAVE
          </button>
          <button onClick={loadLocally} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs">
            LOAD
          </button>
          <button onClick={() => { setBaseline(params); setNotice('Current design marked as comparison baseline'); }} className="px-2.5 py-2 rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-700 text-xs">
            MARK BASELINE
          </button>
          <button onClick={() => setCompareOpen((open) => !open)} aria-expanded={compareOpen} className="px-2.5 py-2 rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-700 text-xs flex items-center gap-1.5">
            <GitCompare size={13} /> COMPARE
          </button>
          <button onClick={() => importRef.current?.click()} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs flex items-center gap-1.5">
            <Upload size={13} /> IMPORT
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" className="hidden" aria-label="Import study JSON" onChange={importStudy} />
          <button onClick={reset} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs flex items-center gap-1.5">
            <RotateCcw size={13} /> RESET
          </button>
          <button onClick={exportStudy} className="px-2.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 text-xs flex items-center gap-1.5">
            <Download size={13} /> EXPORT
          </button>
        </div>
      </div>
      {notice && <div role="status" aria-live="polite" className="text-[11px] font-mono text-blue-800">{notice}</div>}
      {compareOpen && <div className="grid grid-cols-2 md:grid-cols-5 gap-2" aria-label="Current design compared with baseline">
        {([
          ['Sun teeth', 'sunTeeth'], ['Planet teeth', 'planetTeeth'], ['Module (mm)', 'moduleMm'],
          ['Input RPM', 'inputRpm'], ['Input torque (N·m)', 'inputTorqueNm']
        ] as const).map(([label, key]) => (
          <div key={key} className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-2">
            <div className="text-[9px] text-violet-700/70">{label}</div>
            <div className="text-xs text-slate-800">{params[key]} <span className="text-violet-700/70">← baseline {baseline[key]}</span></div>
          </div>
        ))}
      </div>}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(140px,0.7fr)_minmax(280px,2fr)_minmax(160px,0.8fr)] gap-3 flex-1 min-h-0">
        <div className="rounded-xl border border-blue-200/20 bg-white/75 p-4 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-widest text-blue-700 mb-3">Design variables</div>
          {[
            { key: 'sunTeeth', label: 'Sun teeth', min: 12, max: 40, step: 2 },
            { key: 'planetTeeth', label: 'Planet teeth', min: 8, max: 30, step: 1 },
            { key: 'moduleMm', label: 'Module (mm)', min: 0.5, max: 5, step: 0.1 },
            { key: 'inputRpm', label: 'Input RPM', min: 100, max: 10000, step: 100 },
            { key: 'inputTorqueNm', label: 'Input torque (N·m)', min: 10, max: 1000, step: 10 },
          ].map((control) => (
            <label key={control.key} className="block mb-4">
              <div className="flex justify-between text-[10px] font-mono text-blue-700 mb-1.5">
                <span>{control.label}</span>
                <span>{String(params[control.key as keyof StudyParams])}</span>
              </div>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={params[control.key as keyof StudyParams]}
                onChange={(event) => setValue(control.key as keyof StudyParams, Number(event.target.value) as never)}
                className="w-full accent-blue-600"
              />
            </label>
          ))}
          <div className="pt-3 border-t border-blue-200/10 text-[10px] leading-relaxed text-blue-700">
            Ring teeth follows <span className="text-blue-800">Nr = Ns + 2Np</span>. Calculations assume a fixed ring, sun input and carrier output, with no friction or other losses.
          </div>
        </div>

        <div className="flex flex-col rounded-xl overflow-hidden border border-blue-200/20 bg-slate-950">
          <div className="min-h-[280px] h-[34vh] flex-auto">
          <Canvas frameloop="demand" camera={{ position: [2.8, 2.4, 3.5], fov: 42 }} dpr={[1, 1.7]}>
            <color attach="background" args={['#020617']} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 6, 3]} intensity={2} />
            <directionalLight position={[-3, 2, -4]} intensity={0.8} />
            <OfflineStudioEnvironment />
            <PlanetaryStudyPreview params={params} selected={selected} isolated={isolated} separation={separation} onSelect={setSelected} />
            <gridHelper args={[5, 20, '#0e7490', '#164e63']} position={[0, -0.8, 0]} />
            <ContactShadows position={[0, -0.8, 0]} opacity={0.4} scale={7} blur={2.2} far={4} />
            <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
          </Canvas>
          </div>
          <div className="grid gap-3 bg-slate-900 px-3 py-3 text-xs text-slate-100">
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Gear inspection">
              {(['sun', 'planet', 'ring'] as const).map(part => <button key={part} type="button"
                aria-pressed={part === selected} onClick={() => setSelected(part)}
                className={part === selected ? 'rounded bg-cyan-200 px-2 py-1 font-semibold text-slate-950' : 'rounded border border-slate-500 px-2 py-1 text-slate-100'}>
                {{sun: 'Sun', planet: 'Planets', ring: 'Ring'}[part]}
              </button>)}
              <button type="button" aria-pressed={isolated} onClick={() => setIsolated(value => !value)}
                className="ml-auto rounded border border-cyan-300 px-2 py-1 text-cyan-100">{isolated ? 'Show assembly' : 'Isolate selection'}</button>
            </div>
            <label className="flex items-center gap-3">Explode
              <input className="min-w-0 flex-1 accent-cyan-300" type="range" min="0" max="100" value={Math.round(separation * 100)}
                onChange={event => setSeparation(Number(event.target.value) / 100)} />
              <output>{Math.round(separation * 100)}%</output>
            </label>
            <p className="text-[11px] leading-relaxed text-slate-300">Preview normalized to fit. Read the pitch dimensions in millimetres. Tooth profiles and three-planet spacing are schematic; this is not a manufacturing model.</p>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200/20 bg-white/75 p-4 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-widest text-blue-700 mb-3">Calculated consequences</div>
          <div className="space-y-2">
            {[
              ['Ring teeth', derived.ringTeeth.toFixed(0), 'teeth'],
              ['Speed ratio', derived.ratio.toFixed(3), ':1'],
              ['Carrier speed', derived.carrierRpm.toFixed(1), 'RPM'],
              ['Ideal carrier torque', derived.idealCarrierTorque.toFixed(1), 'N·m'],
              ['Sun pitch diameter', derived.approximatePitchDiameterMm.toFixed(2), 'mm'],
              ['Ring pitch diameter', derived.ringPitchDiameterMm.toFixed(2), 'mm'],
              ['Center distance', derived.centerDistanceMm.toFixed(2), 'mm'],
            ].map(([label, value, unit]) => (
              <div key={label} className="rounded-lg bg-white/80 border border-blue-200/10 px-3 py-2">
                <div className="text-[9px] text-blue-700 uppercase">{label}</div>
                <div className="text-sm text-slate-800 font-bold mt-0.5">{value} <span className="text-[10px] text-blue-700">{unit}</span></div>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-[10px] text-amber-800 leading-relaxed">
            <div className="flex items-center gap-1.5 text-amber-800 font-bold mb-1">
              <Gauge size={12} />
              WHAT CHANGED?
            </div>
            Increasing module scales the pitch diameters. Changing tooth counts changes the ratio and therefore the output speed/torque relationship in this simplified study.
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-blue-200/10 bg-white/60 p-2">
              <div className="text-[9px] text-blue-700 flex items-center gap-1"><Cog size={11} /> TOPOLOGY</div>
              <div className="text-[10px] text-blue-800 mt-1">{derived.ringTeeth + params.sunTeeth + params.planetTeeth * 3} schematic teeth</div>
            </div>
            <div className="rounded-lg border border-blue-200/10 bg-white/60 p-2">
              <div className="text-[9px] text-blue-700 flex items-center gap-1"><Ruler size={11} /> SCALE</div>
              <div className="text-[10px] text-blue-800 mt-1">{derived.ringPitchDiameterMm.toFixed(1)} mm ring pitch</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
