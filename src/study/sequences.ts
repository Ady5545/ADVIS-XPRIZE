export interface NoteSequence { source: string; steps: string[] }

/** Only explicit arrows establish a direction. Keep the unmodified source line for review. */
export function findNoteSequences(text: string): NoteSequence[] {
  const sequences: NoteSequence[] = [];
  for (const line of text.slice(0, 100_000).split(/\r?\n/)) {
    const source = line.trim();
    const steps = source.split(/(?:->|→)/).map((step) => step.trim());
    if (steps.length < 2 || steps.length > 12 || steps.some((step) => !step || step.length > 120)) continue;
    sequences.push({ source, steps });
    if (sequences.length === 8) break;
  }
  return sequences;
}
