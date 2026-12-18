import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { listenForBenchQuestions, usePublishBenchState } from '../companion/benchGuide';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import { compileProgram } from './sketch';
import { HexLoader, type LoadedHex } from './HexLoader';
import { MAX_ROBOT_MS, ROBOT_TEMPLATES, poseAt, type Pose, type RobotTemplate } from './robot';
import { readRobotPinHistory, robotPinsAt, subscribeRobotPinHistory, type RobotPinHistory } from './robotBridge';
import { clampPlaybackMs, isReadyAt, playbackLimitMs } from './playback';
import { useDelayedFlag, useProgramReady } from './useProgramReady';

const color = (on: boolean) => (on ? '#ff426f' : '#4b4d5a');
const wrap = (value: number) => (((value + 3) % 6) + 6) % 6 - 3;

function Box({ at, size, tint = '#c9cbd4' }: { at: [number, number, number]; size: [number, number, number]; tint?: string }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={tint} /></mesh>;
}

function Wheel({ at, on }: { at: [number, number, number]; on: boolean }) {
  return <mesh position={at} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.18, 24]} /><meshStandardMaterial color={color(on)} /></mesh>;
}

function RobotCameraControls({ resetKey }: { resetKey: number }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate, size } = useThree();
  // Narrow canvases need more distance to keep the fully extended arm in view.
  const fitScale = Math.max(1, 1.1 * size.height / Math.max(size.width, 1));
  useEffect(() => {
    camera.position.set(4 * fitScale, 0.9 + 2.3 * fitScale, 4 * fitScale);
    controls.current?.target.set(0, 0.9, 0);
    controls.current?.update();
    invalidate();
  }, [camera, invalidate, resetKey, fitScale]);
  return <OrbitControls ref={controls} target={[0, 0.9, 0]} minDistance={1.1} maxDistance={12} />;
}

function Pivot({ radius }: { radius: number }) {
  return <group rotation={[Math.PI / 2, 0, 0]}>
    <mesh><cylinderGeometry args={[radius, radius, 0.31, 32]} /><meshStandardMaterial color="#67798e" metalness={0.65} roughness={0.35} /></mesh>
    <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[radius * 0.48, radius * 0.48, 0.04, 6]} /><meshStandardMaterial color="#dbe3eb" metalness={0.6} roughness={0.38} /></mesh>
  </group>;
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
      {[-0.34, 0.34].flatMap((x) => [-0.34, 0.34].map((z) => (
        <mesh key={x + ',' + z} position={[x, 0.31, z]}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 6]} />
          <meshStandardMaterial color="#c4d0db" metalness={0.55} roughness={0.35} />
        </mesh>
      )))}
      <Box at={[0, 0.15, 0]} size={[0.9, 0.3, 0.9]} tint="#3a3c49" />
      <group position={[0, 0.35, 0]} rotation={[0, 0, -pose.shoulder]}>
        <Pivot radius={0.21} />
        <Box at={[0, 0.6, 0]} size={[0.22, 1.2, 0.22]} tint={color(!!pins.D9)} />
        {[-0.13, 0.13].map((z) => <Box key={z} at={[0, 0.6, z]} size={[0.12, 0.89, 0.035]} tint="#9baebc" />)}
        <group position={[0, 1.2, 0]} rotation={[0, 0, -pose.elbow]}>
          <Pivot radius={0.15} />
          <Box at={[0, 0.45, 0]} size={[0.16, 0.9, 0.16]} tint={color(!!pins.D10)} />
          {[-0.095, 0.095].map((z) => <Box key={z} at={[0, 0.45, z]} size={[0.09, 0.6, 0.03]} tint="#9baebc" />)}
          <Box at={[0, 0.95, 0]} size={[0.35, 0.1, 0.2]} />
          {[-0.14, 0.14].map((x) => <Box key={x} at={[x, 1.08, 0]} size={[0.07, 0.22, 0.15]} tint="#8293a8" />)}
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
  const [manualJoints, setManualJoints] = useState<{ shoulder: number; elbow: number } | null>(null);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const manualMode = template.id === 'arm' && manualJoints !== null;
  const compiled = useMemo(() => hex?.program ?? compileProgram(code), [hex, code]);
  const activeLimit = driveFromBench && benchHistory
    ? Math.min(MAX_ROBOT_MS, benchHistory.durationMs)
    : playbackLimitMs(compiled) ?? 0;
  // A .hex is emulated in a worker: until it reaches timeMs the last pose stays and a calm status shows.
  const hexReady = useProgramReady(compiled, timeMs);
  const pending = !driveFromBench && !hexReady;
  useEffect(() => () => hex?.program.dispose?.(), [hex]);
  const computedPose = useMemo(() => {
    if (driveFromBench) return benchHistory ? poseAt((time) => robotPinsAt(benchHistory, time), timeMs) : null;
    if (!hexReady) return undefined;
    return compiled.error === null ? poseAt(compiled.pinsAt, timeMs) : null;
  }, [benchHistory, compiled, driveFromBench, timeMs, hexReady]);
  const lastPose = useRef<Pose | null>(null);
  if (computedPose !== undefined) lastPose.current = computedPose;
  const signalPose = computedPose === undefined ? lastPose.current : computedPose;
  const showPending = useDelayedFlag(pending);
  const pose: Pose | null = manualMode ? { ...manualJoints, x: 0, z: 0, heading: 0, pins: {} } : signalPose;
  const canPlay = signalPose !== null && activeLimit > 0 && !manualMode;
  const source = driveFromBench ? 'Bench trace' : hex ? 'HEX program' : 'Arduino sketch';
  const robotGuidance = manualMode ? 'Manual arm controls drive the pose. Reset to return to the program.' :
    showPending ? `${source} is preparing the requested frame.` :
      !driveFromBench && compiled.error ? `The program cannot run: ${compiled.error}` :
        !canPlay ? 'There is no playable signal. Load a valid program or send a trace from the Electronics bench.' :
          `${source} drives this example. Use Step to watch how the pin signals change the robot’s pose.`;

  usePublishBenchState(manualMode ? 'manual' : canPlay && !pending ? 'playable' : 'blocked');
  useEffect(() => listenForBenchQuestions(text => {
    if (!dialogRef.current?.open || !/\b(?:robot|arm|rover|drone|motor|pins?|arduino|sketch|hex|motion|trace|program|playback|error)\b/i.test(text)) return null;
    if (/\bpins?\b/i.test(text) && pose && !manualMode && !pending) {
      const pins = Object.entries(pose.pins).map(([number, value]) => `pin ${number}: ${value}`).join(', ');
      if (pins) return `${source} at ${timeMs} ms: ${pins}.`;
    }
    return robotGuidance + ' The pose illustrates template motion driven by digital signals. It does not verify hardware or simulate loads.';
  }), [manualMode, pending, pose, robotGuidance, source, timeMs]);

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
    if (running && (!canPlay || reducedMotion || timeMs >= activeLimit)) setRunning(false);
  }, [activeLimit, canPlay, reducedMotion, running, timeMs]);
  useEffect(() => {
    if (!running || !canPlay || reducedMotion) return;
    const timer = window.setInterval(() => setTimeMs((t) => {
      const next = clampPlaybackMs(t + 100, activeLimit);
      // Playback waits for the emulation to catch up, then carries on.
      return driveFromBench || isReadyAt(compiled, next) ? next : t;
    }), 100);
    return () => window.clearInterval(timer);
  }, [activeLimit, canPlay, compiled, driveFromBench, running, reducedMotion]);

  const restart = () => { setRunning(false); setTimeMs(0); setManualJoints(null); };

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
        <details className="advis-surface p-2">
          <summary className="cursor-pointer font-semibold">Quark robotics guide</summary>
          <p className="mt-1">{robotGuidance}</p>
        </details>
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
              ? `${benchHistory.sourceLabel ?? 'Saved bench program'}: ${(benchHistory.durationMs / 1000).toFixed(1)} seconds, sampled every ${benchHistory.stepMs} ms. Digital HIGH/LOW signals only.${benchHistory.connectedPins ? ` Wired outputs: ${benchHistory.connectedPins.join(', ')}.` : ''}`
              : 'No bench sequence has been sent. Open Electronics Bench, connect the digital outputs, then choose “Send signals to Robot Templates”.'}
          </p>
          {driveFromBench && benchHistory && (
            <button type="button" className="advis-button min-h-11" onClick={restart}>Restart bench-driven animation</button>
          )}
          {driveFromBench && benchHistory?.connectedPins && template.pinMap.some(([pin]) => !benchHistory.connectedPins!.includes(pin)) && (
            <p className="text-xs">This template uses {template.pinMap.map(([pin]) => pin).join(', ')}. Outputs absent from the sent wiring stay LOW.</p>
          )}
        </section>
        <div role="group" aria-label="Template" className="flex flex-wrap gap-2">
          {ROBOT_TEMPLATES.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === template.id} className={`advis-button min-h-11 ${t.id === template.id ? 'advis-button-primary' : ''}`}
              onClick={() => { setTemplate(t); setCode(t.program); setHex(null); setCameraResetKey((key) => key + 1); restart(); }}>{t.title}</button>
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-2">
          <div className="h-[46dvh] min-h-64" aria-hidden="true">
            <Canvas camera={{ position: [4, 3.2, 4], fov: 40 }} frameloop="demand">
              <ambientLight intensity={1.2} />
              <directionalLight position={[3, 6, 4]} intensity={1.5} />
              <gridHelper args={[7, 14, '#4b4d5a', '#2a2c36']} />
              {pose && <Robot id={template.id} pose={pose} />}
              <RobotCameraControls resetKey={cameraResetKey} />
            </Canvas>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>Drag to orbit · scroll or pinch to zoom · right-drag to pan</span>
            <button type="button" className="advis-button min-h-11" onClick={() => setCameraResetKey((key) => key + 1)}>Reset camera</button>
          </div>
          {!pose && !pending && <p role="status">No pose is available. Correct the program to resume signal playback.</p>}
          {pending && <p role="status" aria-live="polite" aria-busy="true" className="text-xs" style={{ visibility: showPending ? 'visible' : 'hidden', color: 'var(--advis-text-muted)' }}>Simulating the chip… the pose appears when the emulation reaches t = {(timeMs / 1000).toFixed(1)} s.</p>}
          </div>
          <div className="space-y-2">
            <label className="block">Arduino sketch (subset)
              <textarea rows={14} spellCheck={false} disabled={driveFromBench || manualMode || hex !== null} className="advis-field mt-1 w-full p-2 font-mono" value={code} onChange={(e) => { setCode(e.target.value); restart(); }} />
            </label>
            {!driveFromBench && !manualMode && compiled.error !== null && <p role="alert">{compiled.error}</p>}
            {driveFromBench && <p className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>The local sketch editor is paused while Electronics Bench pin signals drive this model.</p>}
            {!driveFromBench && !manualMode && <HexLoader loaded={hex} onChange={(next) => { setHex(next); restart(); }} />}
            {template.id === 'arm' && <fieldset className="advis-panel-subtle space-y-2 p-3">
              <legend className="px-1 font-semibold">Arm joints</legend>
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={manualMode} onChange={(event) => {
                  setRunning(false);
                  if (event.target.checked) {
                    setDriveFromBench(false);
                    setManualJoints({ shoulder: signalPose?.shoulder ?? 0.3, elbow: signalPose?.elbow ?? 0.2 });
                  } else setManualJoints(null);
                }} />
                Explore joints manually
              </label>
              {manualMode && <p className="text-xs">Manual pose: signal playback is paused. These angles do not simulate a servo or a physical joint limit.</p>}
              {(['shoulder', 'elbow'] as const).map((joint) => {
                const degrees = Math.round((pose?.[joint] ?? 0) * 180 / Math.PI);
                return <label key={joint} className="block capitalize">{joint} · {pose ? `${degrees}°` : 'unavailable'}
                  <input type="range" min={0} max={80} step={1} value={Math.min(80, degrees)} disabled={!manualMode}
                    aria-label={joint + ' angle'} aria-valuetext={`${degrees} degrees`} className="block w-full" onChange={(event) => {
                      const value = Number(event.target.value) * Math.PI / 180;
                      setManualJoints((current) => current ? { ...current, [joint]: value } : current);
                    }} />
                </label>;
              })}
            </fieldset>}
            <ul className="font-mono text-xs">
              {template.pinMap.map(([pin, role]) => <li key={pin}>{pin} {role}: {manualMode ? 'manual pose' : !signalPose ? 'unavailable' : signalPose.pins[pin] ? 'HIGH' : 'LOW'}</li>)}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex w-full items-center gap-3">
            Playback position
            <input type="range" min={0} max={activeLimit} step={50} value={timeMs} disabled={!canPlay}
              aria-valuetext={(timeMs / 1000).toFixed(2) + ' seconds'} className="min-w-0 flex-1"
              onChange={(event) => { setRunning(false); setTimeMs(clampPlaybackMs(Number(event.target.value), activeLimit)); }} />
          </label>
          {!reducedMotion && <button type="button" className="advis-button min-h-11" disabled={!canPlay} onClick={() => { if (!running && timeMs >= activeLimit) setTimeMs(0); setRunning((value) => !value); }}>{running ? 'Pause' : 'Run'}</button>}
          <button type="button" className="advis-button min-h-11" disabled={!canPlay || timeMs >= activeLimit} onClick={() => { setRunning(false); setTimeMs((t) => clampPlaybackMs(t + 500, activeLimit)); }}>Step 0.5 s</button>
          <button type="button" className="advis-button min-h-11" onClick={restart}>Reset</button>
          <span className="font-mono">t = {(timeMs / 1000).toFixed(1)} s (limit {activeLimit / 1000} s)</span>
        </div>
      </div>
    </dialog>
  );
}
