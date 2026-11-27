const ACTION_PREFIX = /^(?:(?:please|can you|could you|would you|i want you to|i'd like you to)\s+)*(?:show|display|visuali[sz]e|render|draw|project|load|open|bring up|let me see)\s+(?:me\s+)?/i;
const STRUCTURE_LANGUAGE = /\b(?:molecule|molecular|chemical|compound|structure|ring|pubchem)\b/i;

function cleanTarget(value) {
  let target = String(value || '').trim();
  target = target.replace(/[?!.]+$/g, '').trim();
  target = target.replace(/^(?:(?:the|a|an)\s+)?(?:(?:3d|chemical|molecular)\s+)*(?:molecule|compound|structure)\s+of\s+/i, '');
  target = target.replace(/^(?:the|a|an)\s+/i, '');
  target = target.replace(/\s+(?:molecular|chemical)\s+(?:structure|model|diagram)$/i, '');
  target = target.replace(/\s+(?:molecule|compound|structure|ring)$/i, '');
  return target.replace(/[?!.]+$/g, '').trim();
}

function isTypedStructureIdentifier(value) {
  const normalized = String(value || '').normalize('NFKC').replace(/[₀-₉]/g, digit => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digit))).trim();
  if (/^(?:(?:pubchem\s+)?cid\s*:?\s*\d+|smiles\s*:|inchi\s*=|[A-Z]{14}-[A-Z]{10}-[A-Z])$/i.test(normalized)) return true;
  if (/^(?:[A-Z][a-z]?\d*)+[+-]?$/.test(normalized)) return true;
  return false;
}

function hasChemicalLocants(value) {
  return /^(?:\([0-9]+[RS](?:,[0-9]+[RS])*\)-)?[0-9]+(?:,[0-9]+)*(?:-[a-z][a-z0-9-]*)+/i.test(value);
}

/**
 * Extract explicit molecular display requests while leaving ordinary spatial
 * model commands and chemistry questions in the existing assistant pipeline.
 * The caller may pass its canonical local compound matcher.
 */
export function extractChemistryDisplayTarget(message, isKnownCompound = () => false) {
  const input = String(message || '').trim();
  const action = ACTION_PREFIX.exec(input);
  if (!action) return null;

  const rawTarget = input.slice(action[0].length).trim();
  if (!rawTarget) return null;
  const target = cleanTarget(rawTarget);
  if (!target || target.length > 220) return null;

  const hasStructureLanguage = STRUCTURE_LANGUAGE.test(rawTarget);
  const hasTypedIdentifier = isTypedStructureIdentifier(target);
  const containsChemicalLocants = hasChemicalLocants(target);
  let knownCompound = false;
  try {
    knownCompound = Boolean(isKnownCompound(target));
  } catch {
    knownCompound = false;
  }

  if (!hasStructureLanguage && !hasTypedIdentifier && !containsChemicalLocants && !knownCompound) return null;
  return target;
}
