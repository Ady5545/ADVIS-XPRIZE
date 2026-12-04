import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import { compileProgram } from './sketch';
import { HexLoader, type LoadedHex } from './HexLoader';
import { MAX_ROBOT_MS, ROBOT_TEMPLATES, poseAt, type Pose, type RobotTemplate } from './robot';
import { readRobotPinHistory, robotPinsAt, subscribeRobotPinHistory, type RobotPinHistory } from './robotBridge';

const color = (on: boolean) => (on ? '#ff426f' : '#4b4d5a');
const wrap = (value: number) => (((value + 3) % 6) + 6) % 6 - 3;

function Box({ at, size, tint = '#c9cbd4' }: { at: [number, number, number]; size: [number, number, number]; tint?: string }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={tint} /></mesh>;
}

function Wheel({ at, on }: { at: [number, number, number]; on: boolean }) {
  return <mesh position={at} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.18, 24]} /><meshStandardMaterial color={color(on)} /></mesh>;
}

function Robot({ id, pose }: { id: RobotTemplate['id']; pose: Pose }) {
  const { pins } = pose;
  if (id === 'car') return (
    // Wrapped so the car stays on the visible floor however long it runs.
    <group position={[wrap(pose.x), 0.3, wrap(pose.z)]} rotation={[0, pose.heading, 0]}>
      <Box at={[0, 0.15, 0]} size={[1.4, 0.2, 0.8]} />
      <Box at={[0.1, 0.38, 0]} size={[0.6, 0.15, 0.5]} tint="#1f6f8b" />
      <Box at={[0.75, 0.3, 0]} size={[0.12, 0.2, 0.5]} tint="#3a3c49" />
      <Wheel at={[-0.3, 0, -0.52]} on={!!pins.D5} />
      <Wheel at={[-0.3, 0, 0.52]} on={!!pins.D6} />
    </group>
  );
  if (id === 'drone') return (
    <group position={[0, 0.8, 0]}>
      <Box at={[0, 0, 0]} size={[0.7, 0.22, 0.7]} tint="#3a3c49" />
      {([['D3', 1, -1], ['D5', 1, 1], ['D9', -1, -1], ['D10', -1, 1]] as const).map(([pin, x, z]) => (
        <group key={pin}>
          <mesh position={[x * 0.5, 0, z * 0.5]} rotation={[0, Math.atan2(-z, x), 0]}><boxGeometry args={[1.1, 0.08, 0.1]} /><meshStandardMaterial color="#c9cbd4" /></mesh>
          <mesh position={[x * 0.9, 0.12, z * 0.9]}><cylinderGeometry args={[0.38, 0.38, 0.04, 32]} /><meshStandardMaterial color={color(!!pins[pin])} transparent opacity={0.75} /></mesh>
        </group>
      ))}
    </group>
  );
  return (
    <group>
      <Box at={[0, 0.15, 0]} size={[0.9, 0.3, 0.9]} tint="#3a3c49" />
      <group position={[0, 0.35, 0]} rotation={[0, 0, -pose.shoulder]}>
        <Box at={[0, 0.6, 0]} size={[0.22, 1.2, 0.22]} tint={color(!!pins.D9)} />
        <group position={[0, 1.2, 0]} rotation={[0, 0, -pose.elbow]}>
          <Box at={[0, 0.45, 0]} size={[0.16, 0.9, 0.16]} tint={color(!!pins.D10)} />
          <Box at={[0, 0.95, 0]} size={[0.35, 0.1, 0.2]} />
        </group>
      </group>
    </group>
  );
}

export function RobotTemplates({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const [template, setTemplate] = useState(ROBOT_TEMPLATES[0]);
  const [code, setCode] = useState(template.program);
  const [timeMs, setTimeMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [hex, setHex] = useState<LoadedHex | null>(null);
  const [benchHistory, setBenchHistory] = useState<RobotPinHistory | null>(null);
  const [driveFromBench, setDriveFromBench] = useState(false);
  const compiled = useMemo(() => hex?.program ?? compileProgram(code), [hex, code]);
  const activeLimit = driveFromBench && benchHistory
    ? Math.min(MAX_ROBOT_MS, benchHistory.durationMs)
    : MAX_ROBOT_MS;
  const pose = useMemo(() => {
    if (driveFromBench) return benchHistory ? poseAt((time) => robotPinsAt(benchHistory, time), timeMs) : null;
    return compiled.error === null ? poseAt(compiled.pinsAt, timeMs) : null;
  }, [benchHistory, compiled, driveFromBench, timeMs]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  useEffect(() => {
    setBenchHistory(readRobotPinHistory());
    return subscribeRobotPinHistory(setBenchHistory);
  }, []);
  useEffect(() => {
    if (!benchHistory && driveFromBench) {
      setDriveFromBench(false);
      setTimeMs(0);
      setRunning(false);
    }
  }, [benchHistory, driveFromBench]);
  useEffect(() => {
    if (timeMs > activeLimit) setTimeMs(activeLimit);
    if (running && (reducedMotion || timeMs >= activeLimit)) setRunning(false);
  }, [activeLimit, reducedMotion, running, timeMs]);
  useEffect(() => {
    if (!running || reducedMotion) return;
    const timer = window.setInterval(() => setTimeMs((t) => Math.min(activeLimit, t + 100)), 100);
    return () => window.clearInterval(timer);
  }, [activeLimit, running, reducedMotion]);

  const restart = () => { setRunning(false); setTimeMs(0); };

  return (
    <dialog ref={dialogRef} aria-labelledby="robot-templates-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }} onKeyDown={(e) => e.stopPropagation()}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 p-4"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}>
      <div className="mx-auto max-w-6xl space-y-3 text-sm">
        <header className="flex items-start justify-between gap-3">
          <h2 id="robot-templates-title" className="text-xl font-semibold">Robot templates</h2>
          <button type="button" className="advis-button min-h-11" onClick={onClose}>Close</button>
        </header>
        <p className="text-xs">Illustrative signal-level animation only. No motor electronics, propulsion, flight dynamics or real hardware are simulated.</p>
        <section className="advis-panel-subtle space-y-2 p-3" aria-label="Electronics Bench connection">
          <label className="flex min-h-11 items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={driveFromBench}
              disabled={!benchHistory}
              onChange={(event) => { setDriveFromBench(event.target.checked); restart(); }}
            />
            Drive from the latest Electronics Bench pin program
          </label>
          <p role="status" aria-live="polite" className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>
            {benchHistory
              ? `A validated ${(benchHistory.durationMs / 1000).toFixed(1)}-second pin timeline is available from the Electronics Bench. This uses digital HIGH/LOW signals only.`
              : 'No valid bench pin timeline is available. Open Electronics Bench and run a valid program with valid pin-to-hole wiring; the latest signal sequence will be saved locally.'}
          </p>
          {driveFromBench && benchHistory && (
            <button type="button" className="advis-button min-h-11" onClick={restart}>Restart bench-driven animation</button>
          )}
        </section>
        <div role="group" aria-label="Template" className="flex flex-wrap gap-2">
          {ROBOT_TEMPLATES.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === template.id} className={`advis-button min-h-11 ${t.id === template.id ? 'advis-button-primary' : ''}`}
              onClick={() => { setTemplate(t); setCode(t.program); setHex(null); restart(); }}>{t.title}</button>
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="h-[46dvh] min-h-64" aria-hidden="true">
            <Canvas camera={{ position: [4, 3.2, 4], fov: 40 }} frameloop="demand">
              <ambientLight intensity={1.2} />
              <directionalLight position={[3, 6, 4]} intensity={1.5} />
              <gridHelper args={[7, 14, '#4b4d5a', '#2a2c36']} />
              {pose && <Robot id={template.id} pose={pose} />}
              <OrbitControls enableZoom={false} enablePan={false} />
            </Canvas>
          </div>
          <div className="space-y-2">
            <label className="block">Arduino sketch (subset)
              <textarea rows={14} spellCheck={false} className="advis-field mt-1 w-full p-2 font-mono" value={code} onChange={(e) => { setCode(e.target.value); restart(); }} />
            </label>
            {!driveFromBench && compiled.error !== null && <p role="alert">{compiled.error}</p>}
            {driveFromBench && <p className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>The local sketch editor is paused while Electronics Bench pin signals drive this model.</p>}
            <HexLoader loaded={hex} onChange={(next) => { setHex(next); restart(); }} />
            <ul className="font-mono text-xs">
              {template.pinMap.map(([pin, role]) => <li key={pin}>{pin} {role}: {pose?.pins[pin] ? 'HIGH' : 'LOW'}</li>)}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!reducedMotion && <button type="button" className="advis-button min-h-11" onClick={() => { if (!running && timeMs >= activeLimit) setTimeMs(0); setRunning((value) => !value); }}>{running ? 'Pause' : 'Run'}</button>}
          <button type="button" className="advis-button min-h-11" onClick={() => { setRunning(false); setTimeMs((t) => Math.min(activeLimit, t + 500)); }}>Step 0.5 s</button>
          <button type="button" className="advis-button min-h-11" onClick={restart}>Reset</button>
          <span className="font-mono">t = {(timeMs / 1000).toFixed(1)} s (limit {activeLimit / 1000} s)</span>
        </div>
      </div>
    </dialog>
  );
}
