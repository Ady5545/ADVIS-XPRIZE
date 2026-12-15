export type EntryMode = 'welcome' | 'home' | 'learn' | 'workstation' | 'junior';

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

/** Explicit mode links bypass the front door. Unknown legacy modes still use Workstation. */
export function resolveEntryMode(query: string): EntryMode {
  const params = new URLSearchParams(query);
  // Match the existing Junior behavior, including the precedence of the first value.
  const junior = params.get('junior');
  if (junior === '1') return 'junior';
  const mode = params.get('mode');
  if (mode === null) return junior === '0' ? 'workstation' : 'welcome';
  if (mode === 'welcome') return 'welcome';
  return mode === 'home' || mode === 'learn' ? mode : 'workstation';
}

/** Preserve the deployed base, unrelated query parameters and existing hash. */
export function entryHref(current: URL, mode: EntryMode): string {
  const next = new URL(current.href);
  next.searchParams.delete('mode');
  next.searchParams.delete('junior');
  if (mode === 'junior') next.searchParams.set('junior', '1');
  else if (mode !== 'welcome') next.searchParams.set('mode', mode);
  return next.href;
}
