import type { StudyField } from './matcher';

/** User-reviewed values remain bounded by the selected model, with source evidence kept separately. */
export function reviewStudyValues(fields: StudyField[], parameters: Record<string, number>, edits: Record<string, string>) {
  const values: Record<string, number> = {};
  const invalid: string[] = [];
  for (const field of fields) {
    const raw = edits[field.key] ?? String(parameters[field.key] ?? field.defaultValue);
    const value = Number(raw);
    if (!raw.trim() || !Number.isFinite(value) || value < field.min || value > field.max) invalid.push(field.key);
    else values[field.key] = value;
  }
  return { values, invalid };
}
