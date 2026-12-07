import type { Circuit } from './CircuitModel';
import { solveCircuit } from './CircuitSolver';
import { connectPins, SEQUENCER_PINS, type PinConnection } from './Sequencer';
import type { CompiledProgram } from './sketch';
import { playbackLimitMs, whenReady } from './playback';
import { MAX_ROBOT_PIN_HISTORY_MS, ROBOT_PIN_HISTORY_STEP_MS, type RobotPinHistory } from './robotBridge';

interface PreparationOptions {
  signal?: AbortSignal;
  onProgress?: (timeMs: number, durationMs: number) => void;
  yieldControl?: () => Promise<void>;
}

/** Prepare a bounded, validated snapshot. Publication is a separate explicit UI action. */
export async function prepareBenchSignals(
  circuit: Circuit,
  connections: readonly PinConnection[],
  program: CompiledProgram,
  sourceLabel: string,
  options: PreparationOptions = {},
): Promise<RobotPinHistory> {
  if (program.error !== null) throw new Error(program.error);
  if (!connections.length) throw new Error('Connect at least one digital output before sending signals.');
  const durationMs = Math.floor(playbackLimitMs(program, MAX_ROBOT_PIN_HISTORY_MS)!);
  const stepMs = ROBOT_PIN_HISTORY_STEP_MS;
  const frames: RobotPinHistory['frames'] = [];
  const wiredPins = new Set(connections.map(({ pin }) => pin));
  const yieldControl = options.yieldControl ?? (() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  const checkCancelled = () => {
    if (options.signal?.aborted) throw new DOMException('Signal preparation cancelled.', 'AbortError');
  };

  for (let timeMs = 0; ; timeMs = Math.min(durationMs, timeMs + stepMs)) {
    checkCancelled();
    // A .hex is emulated in a worker; wait for it to reach this sample instead of reading a stale state.
    await whenReady(program, timeMs, options.signal);
    checkCancelled();
    const pins = program.pinsAt(timeMs);
    const coupled = connectPins(circuit, connections, pins);
    if (!coupled.circuit) throw new Error(coupled.errors[0].message);
    const result = solveCircuit(coupled.circuit);
    if (!result.solved) throw new Error(`At ${(timeMs / 1000).toFixed(2)} s: ${result.diagnostics[0]?.message ?? 'The connected circuit could not be solved.'}`);
    frames.push({
      timeMs,
      // Unwired outputs never drive the robot merely because the sketch names them.
      pins: Object.fromEntries(SEQUENCER_PINS.map((pin) => [pin, wiredPins.has(pin) && pins[pin] === true])),
    });
    options.onProgress?.(timeMs, durationMs);
    if (timeMs === durationMs) break;
    // HEX emulation and DC solves stay bounded per turn; cancellation works between samples.
    await yieldControl();
  }
  checkCancelled();
  return {
    source: 'electronics-bench', durationMs, stepMs, frames,
    connectedPins: [...wiredPins], sourceLabel: sourceLabel.trim().slice(0, 120) || 'Bench program',
  };
}
