import React, { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { OfflineStudioEnvironment } from '../OfflineStudioEnvironment';
import * as THREE from 'three';
import { DEFAULT_STUDY_PARAMS, STUDY_STORAGE_KEY, parseStudyProject, createStudyProject, type StudyParams } from './StudyProject';
import { RotateCcw, Lightbulb, Gauge, Cog, Ruler, Download, Undo2, Redo2, Save, Upload, GitCompare } from 'lucide-react';

function Gear({ radius, teeth, thickness, y, color }: { radius: number; teeth: number; thickness: number; y: number; color: string }) {
  return (
    <group rotation={[Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <mesh>
        <cylinderGeometry args={[radius, radius, thickness, 72]} />
        <meshPhysicalMaterial color={color} metalness={0.88} roughness={0.24} clearcoat={0.22} />
      </mesh>
      {Array.from({ length: teeth }).map((_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * (radius + 0.045), 0, Math.sin(a) * (radius + 0.045)]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.07, thickness, 0.055]} />
            <meshPhysicalMaterial color={color} metalness={0.9} roughness={0.22} />
          </mesh>
        );
      })}
    </group>
  );
}

function PlanetaryPreview({ params }: { params: StudyParams }) {
  const derived = useMemo(() => {
    const ringTeeth = params.sunTeeth + params.planetTeeth * 2;
    const sunPitch = params.sunTeeth * params.moduleMm;
    const planetPitch = params.planetTeeth * params.moduleMm;
    const ringPitch = ringTeeth * params.moduleMm;
    const ratio = 1 + ringTeeth / params.sunTeeth;
    return { ringTeeth, sunPitch, planetPitch, ringPitch, ratio };
  }, [params]);

  const scale = Math.max(0.012, params.moduleMm / 6);

  return (
    <group scale={scale}>
      <Gear radius={derived.ringPitch / 20} teeth={Math.min(72, derived.ringTeeth)} thickness={0.22} y={0} color="#4b5563" />
      <Gear radius={derived.sunPitch / 20} teeth={Math.min(48, params.sunTeeth)} thickness={0.30} y={0.18} color="#d1d5db" />
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        const orbit = (derived.sunPitch + derived.planetPitch) / 40;
        return (
          <group key={i} position={[Math.cos(a) * orbit, -0.02, Math.sin(a) * orbit]}>
            <Gear radius={derived.planetPitch / 20} teeth={Math.min(48, params.planetTeeth)} thickness={0.24} y={0} color="#9ca3af" />
          </group>
        );
      })}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[Math.max(0.08, derived.sunPitch / 65), Math.max(0.08, derived.sunPitch / 65), 0.42, 32]} />
        <meshPhysicalMaterial color="#64748b" metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
}

export function ParametricInnovationLab() {
  const [params, setParams] = useState<StudyParams>(DEFAULT_STUDY_PARAMS);
  const [history, setHistory] = useState<StudyParams[]>([]);
  const [future, setFuture] = useState<StudyParams[]>([]);
  const [baseline, setBaseline] = useState<StudyParams>(DEFAULT_STUDY_PARAMS);
  const [compareOpen, setCompareOpen] = useState(false);
  const [notice, setNotice] = useState('');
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
      setBaseline(params);
      setNotice('Study saved on this device');
    } catch {
      setNotice('Local save unavailable in this browser');
    }
  };

  const loadLocally = () => {
    try {
      const raw = window.localStorage.getItem(STUDY_STORAGE_KEY);
      if (!raw) { setNotice('No saved study on this device'); return; }
      const parameters = parseStudyProject(raw);
      if (!parameters) { setNotice('Saved study is invalid; current work was kept'); return; }
      commitParams(parameters);
      setBaseline(parameters);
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
    const parameters = parseStudyProject(await file.text());
    if (!parameters) { setNotice('Import rejected: unsupported or out-of-range study data'); return; }
    commitParams(parameters);
    setNotice('Study imported');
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
      <div className="flex items-start justify-between gap-3 border-b border-blue-200/20 pb-3">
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
          <button onClick={() => { setBaseline(params); setNotice('Current design marked as comparison baseline'); }} className="px-2.5 py-2 rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-200 text-xs">
            MARK BASELINE
          </button>
          <button onClick={() => setCompareOpen((open) => !open)} aria-expanded={compareOpen} className="px-2.5 py-2 rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-200 text-xs flex items-center gap-1.5">
            <GitCompare size={13} /> COMPARE
          </button>
          <button onClick={() => importRef.current?.click()} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs flex items-center gap-1.5">
            <Upload size={13} /> IMPORT
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" className="hidden" aria-label="Import study JSON" onChange={importStudy} />
          <button onClick={reset} className="px-2.5 py-2 rounded-lg border border-blue-200/30 bg-white/70 text-blue-700 text-xs flex items-center gap-1.5">
            <RotateCcw size={13} /> RESET
          </button>
          <button onClick={exportStudy} className="px-2.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs flex items-center gap-1.5">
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
            <div className="text-[9px] text-violet-200/70">{label}</div>
            <div className="text-xs text-slate-800">{params[key]} <span className="text-violet-700/70">← baseline {baseline[key]}</span></div>
          </div>
        ))}
      </div>}

      <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr_300px] gap-3 flex-1 min-h-0">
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
            Ring teeth is constrained by the planetary relation: <span className="text-blue-800">Nr = Ns + 2Np</span>.
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-blue-200/20 bg-white min-h-[380px]">
          <Canvas camera={{ position: [2.8, 2.4, 3.5], fov: 42 }} dpr={[1, 1.7]}>
            <color attach="background" args={['#020617']} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 6, 3]} intensity={2} />
            <directionalLight position={[-3, 2, -4]} intensity={0.8} />
            <OfflineStudioEnvironment />
            <PlanetaryPreview params={params} />
            <gridHelper args={[5, 20, '#0e7490', '#164e63']} position={[0, -0.8, 0]} />
            <ContactShadows position={[0, -0.8, 0]} opacity={0.4} scale={7} blur={2.2} far={4} />
            <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
          </Canvas>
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

          <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-[10px] text-amber-200/80 leading-relaxed">
            <div className="flex items-center gap-1.5 text-amber-300 font-bold mb-1">
              <Gauge size={12} />
              WHAT CHANGED?
            </div>
            Increasing module scales the pitch diameters. Changing tooth counts changes the ratio and therefore the output speed/torque relationship in this simplified study.
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-blue-200/10 bg-white/60 p-2">
              <div className="text-[9px] text-blue-700 flex items-center gap-1"><Cog size={11} /> TOPOLOGY</div>
              <div className="text-[10px] text-blue-800 mt-1">{derived.ringTeeth + params.sunTeeth + params.planetTeeth * 3} visible tooth elements</div>
            </div>
            <div className="rounded-lg border border-blue-200/10 bg-white/60 p-2">
              <div className="text-[9px] text-blue-700 flex items-center gap-1"><Ruler size={11} /> SCALE</div>
              <div className="text-[10px] text-blue-800 mt-1">{(derived.ringPitchDiameterMm / 10).toFixed(1)} visual units</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
