import { useEffect, useSyncExternalStore } from 'react';

// Only one bench dialog is mounted. Publish changes in available actions,
// never animation frames, simulated readings or program source.
export type BenchState = 'empty' | 'fault' | 'selected-fault' | 'selected' | 'solved' | 'manual' | 'blocked' | 'playable';
let current: BenchState | null = null;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function publish(state: BenchState | null) {
  if (state === current) return;
  current = state;
  listeners.forEach(listener => listener());
}
export function usePublishBenchState(state: BenchState) {
  useEffect(() => { publish(state); }, [state]);
  useEffect(() => () => publish(null), []);
}
export function useBenchState() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

const eventName = 'advis:bench-guide';
type Request = { text: string; reply: string | null };

export function askBench(text: string): string | null {
  const detail: Request = { text, reply: null };
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
  return detail.reply;
}

export function listenForBenchQuestions(answer: (text: string) => string | null) {
  function handle(event: Event) {
    const detail = (event as CustomEvent<Request>).detail;
    if (typeof detail?.text === 'string' && detail.reply === null) detail.reply = answer(detail.text);
  }
  window.addEventListener(eventName, handle);
  return () => window.removeEventListener(eventName, handle);
}
