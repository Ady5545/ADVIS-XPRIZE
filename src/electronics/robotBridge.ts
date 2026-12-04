import { SEQUENCER_PINS } from './Sequencer';
import type { PinStates } from './Sequencer';

export const ROBOT_PIN_HISTORY_KEY = 'advis.electronics.robot-pin-history.v1';
export const ROBOT_PIN_HISTORY_EVENT = 'advis:robot-pin-history';
export const MAX_ROBOT_PIN_HISTORY_MS = 10_000;
export const ROBOT_PIN_HISTORY_STEP_MS = 100;
const MIN_ROBOT_PIN_STEP_MS = 50;
const MAX_ROBOT_PIN_FRAMES = Math.floor(MAX_ROBOT_PIN_HISTORY_MS / MIN_ROBOT_PIN_STEP_MS) + 1;
let sessionHistory: RobotPinHistory | null | undefined;

export interface RobotPinFrame {
  timeMs: number;
  pins: PinStates;
}

export interface RobotPinHistory {
  source: 'electronics-bench';
  durationMs: number;
  stepMs: number;
  frames: RobotPinFrame[];
  sourceLabel?: string;
  connectedPins?: string[];
}

function normalizePins(value: unknown): PinStates | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (Object.keys(input).some((pin) => !SEQUENCER_PINS.includes(pin))) return null;
  if (Object.values(input).some((state) => typeof state !== 'boolean')) return null;
  return Object.fromEntries(SEQUENCER_PINS.map((pin) => [pin, input[pin] === true]));
}

/** Samples the bench program into a small, deterministic timeline safe to store in local browser storage. */
export function createRobotPinHistory(
  pinsAt: (timeMs: number) => PinStates,
  durationMs: number,
  stepMs = ROBOT_PIN_HISTORY_STEP_MS,
): RobotPinHistory {
  if (!Number.isFinite(durationMs) || durationMs < 0 ||
      !Number.isFinite(stepMs) || stepMs < MIN_ROBOT_PIN_STEP_MS || stepMs > 1000) {
    throw new RangeError('The robot pin timeline has an invalid duration or sample interval.');
  }
  const duration = Math.min(MAX_ROBOT_PIN_HISTORY_MS, Math.floor(durationMs));
  const frames: RobotPinFrame[] = [];
  for (let timeMs = 0; timeMs <= duration; timeMs += stepMs) {
    const pins = normalizePins(pinsAt(timeMs));
    if (!pins) throw new TypeError('The bench program returned invalid digital pin states.');
    frames.push({ timeMs, pins });
  }
  if (frames[frames.length - 1].timeMs !== duration) {
    const pins = normalizePins(pinsAt(duration));
    if (!pins) throw new TypeError('The bench program returned invalid digital pin states.');
    frames.push({ timeMs: duration, pins });
  }
  return { source: 'electronics-bench', durationMs: duration, stepMs, frames };
}

/** Validates data read from localStorage or another tab before it enters the robot workspace. */
export function sanitizeRobotPinHistory(value: unknown): RobotPinHistory | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (input.source !== 'electronics-bench' ||
      !Number.isInteger(input.durationMs) || (input.durationMs as number) < 0 ||
      (input.durationMs as number) > MAX_ROBOT_PIN_HISTORY_MS ||
      !Number.isInteger(input.stepMs) || (input.stepMs as number) < MIN_ROBOT_PIN_STEP_MS ||
      (input.stepMs as number) > 1000 ||
      !Array.isArray(input.frames) || input.frames.length < 1 ||
      input.frames.length > MAX_ROBOT_PIN_FRAMES) return null;

  const frames: RobotPinFrame[] = [];
  let previousTime = -1;
  for (const raw of input.frames) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const frame = raw as Record<string, unknown>;
    if (!Number.isInteger(frame.timeMs) || (frame.timeMs as number) < 0 ||
        (frame.timeMs as number) > (input.durationMs as number) ||
        (frame.timeMs as number) <= previousTime) return null;
    const pins = normalizePins(frame.pins);
    if (!pins) return null;
    previousTime = frame.timeMs as number;
    frames.push({ timeMs: previousTime, pins });
  }
  if (frames[0].timeMs !== 0 || frames[frames.length - 1].timeMs !== input.durationMs) return null;
  if (input.sourceLabel !== undefined && (typeof input.sourceLabel !== 'string' ||
      !input.sourceLabel.trim() || input.sourceLabel.length > 120)) return null;
  if (input.connectedPins !== undefined && (!Array.isArray(input.connectedPins) ||
      input.connectedPins.length < 1 || input.connectedPins.length > SEQUENCER_PINS.length ||
      input.connectedPins.some((pin) => typeof pin !== 'string' || !SEQUENCER_PINS.includes(pin)) ||
      new Set(input.connectedPins).size !== input.connectedPins.length)) return null;
  return {
    source: 'electronics-bench',
    durationMs: input.durationMs as number,
    stepMs: input.stepMs as number,
    frames,
    ...(input.sourceLabel === undefined ? {} : { sourceLabel: input.sourceLabel as string }),
    ...(input.connectedPins === undefined ? {} : { connectedPins: [...input.connectedPins as string[]] }),
  };
}

/** Returns the last known digital pin state at or before the requested simulated time. */
export function robotPinsAt(history: RobotPinHistory, timeMs: number): PinStates {
  const target = Math.max(0, Math.min(history.durationMs, Number.isFinite(timeMs) ? timeMs : 0));
  let low = 0;
  let high = history.frames.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (history.frames[middle].timeMs <= target) low = middle;
    else high = middle - 1;
  }
  return { ...history.frames[low].pins };
}

export function readRobotPinHistory(): RobotPinHistory | null {
  if (typeof window === 'undefined') return null;
  if (sessionHistory !== undefined) return sessionHistory;
  try {
    const serialized = window.localStorage.getItem(ROBOT_PIN_HISTORY_KEY);
    return serialized ? sanitizeRobotPinHistory(JSON.parse(serialized)) : null;
  } catch {
    return null;
  }
}

export function publishRobotPinHistory(history: RobotPinHistory | null): boolean {
  if (typeof window === 'undefined') return false;
  let persisted = true;
  try {
    if (history) window.localStorage.setItem(ROBOT_PIN_HISTORY_KEY, JSON.stringify(history));
    else window.localStorage.removeItem(ROBOT_PIN_HISTORY_KEY);
    sessionHistory = undefined;
  } catch {
    sessionHistory = history;
    persisted = false;
  }
  window.dispatchEvent(new CustomEvent(ROBOT_PIN_HISTORY_EVENT, { detail: history }));
  return persisted;
}

export function subscribeRobotPinHistory(listener: (history: RobotPinHistory | null) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onCustom = (event: Event) => {
    listener(sanitizeRobotPinHistory((event as CustomEvent<unknown>).detail));
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ROBOT_PIN_HISTORY_KEY) return;
    sessionHistory = undefined;
    try {
      listener(event.newValue ? sanitizeRobotPinHistory(JSON.parse(event.newValue)) : null);
    } catch {
      listener(null);
    }
  };
  window.addEventListener(ROBOT_PIN_HISTORY_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(ROBOT_PIN_HISTORY_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
