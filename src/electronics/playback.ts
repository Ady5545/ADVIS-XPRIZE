import type { CompiledProgram } from './sketch';

export const MAX_PLAYBACK_MS = 60_000;

/** An invalid program has no playable time; finite interpreters own their shorter limit. */
export function playbackLimitMs(program: CompiledProgram, maximum = MAX_PLAYBACK_MS): number | null {
  if (program.error !== null) return null;
  return Math.max(0, Math.min(maximum, program.limitMs ?? maximum));
}

export function clampPlaybackMs(timeMs: number, limitMs: number): number {
  return Math.max(0, Math.min(limitMs, Number.isFinite(timeMs) ? timeMs : 0));
}
