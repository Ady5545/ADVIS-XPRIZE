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

export const isReadyAt = (program: CompiledProgram, timeMs: number): boolean =>
  program.error !== null || !program.progress || program.progress.isReady(timeMs);

/** Resolves when the program can answer a read at timeMs (immediately for main-thread programs). */
export function whenReady(program: CompiledProgram, timeMs: number, signal?: AbortSignal): Promise<void> {
  if (isReadyAt(program, timeMs)) return Promise.resolve();
  const progress = program.error === null ? program.progress! : null;
  return new Promise((resolve, reject) => {
    const unsubscribe = progress!.subscribe(() => {
      if (signal?.aborted) { unsubscribe(); reject(new DOMException('Signal preparation cancelled.', 'AbortError')); }
      else if (progress!.isReady(timeMs)) { unsubscribe(); resolve(); }
    });
    signal?.addEventListener('abort', () => { unsubscribe(); reject(new DOMException('Signal preparation cancelled.', 'AbortError')); }, { once: true });
  });
}
