export type EntryMode = 'home' | 'learn' | 'workstation' | 'junior';

export interface HomeEntryProps {
  learnHref: string;
  workstationHref: string;
  juniorHref?: string;
}

export interface LearnEntryProps {
  homeHref: string;
  workstationHref: string;
  juniorHref?: string;
}

/** Keep the deployed workstation as default; only exact mode links open the opt-in slice. */
export function resolveEntryMode(query: string): EntryMode {
  const params = new URLSearchParams(query);
  // Match the existing Junior behavior, including the precedence of the first value.
  if (params.get('junior') === '1') return 'junior';
  const mode = params.get('mode');
  return mode === 'home' || mode === 'learn' ? mode : 'workstation';
}

/** Preserve the deployed base, unrelated query parameters and existing hash. */
export function entryHref(current: URL, mode: EntryMode): string {
  const next = new URL(current.href);
  next.searchParams.delete('mode');
  next.searchParams.delete('junior');
  if (mode === 'junior') next.searchParams.set('junior', '1');
  else if (mode !== 'workstation') next.searchParams.set('mode', mode);
  return next.href;
}
