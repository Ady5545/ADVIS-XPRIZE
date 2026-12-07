import { useEffect, useState, useSyncExternalStore } from 'react';
import type { CompiledProgram } from './sketch';

const never = () => () => undefined;
const zero = () => 0;

/**
 * True when the program can answer a read at atMs. Programs computed on the main thread are always ready; a
 * .hex on the worker becomes ready when the emulation passes atMs. Re-renders only when that changes (or when
 * the playable limit changes), not on every batch.
 */
export function useProgramReady(program: CompiledProgram | null, atMs: number): boolean {
  const progress = program && program.error === null ? program.progress : undefined;
  const limit = program && program.error === null ? program.limitMs ?? 0 : 0;
  const snapshot = useSyncExternalStore(
    progress ? progress.subscribe : never,
    progress ? () => Math.floor(limit) * 2 + (progress.isReady(atMs) ? 1 : 0) : zero,
  );
  return progress ? snapshot % 2 === 1 : true;
}

/** Turns a pending flag into a visible one only after it has lasted a moment, so brief waits never flash. */
export function useDelayedFlag(flag: boolean, delayMs = 400): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!flag) { setShown(false); return; }
    const timer = window.setTimeout(() => setShown(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [flag, delayMs]);
  return flag && shown;
}
