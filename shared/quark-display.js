module.exports = function resolveDisplay(lower, synonyms, registry) {
  // Only complete display requests may resolve aliases. Every named target must match.
  const display = /^(?:(?:can|could|would|will) you )?(?:please )?(show|open|display|project|load|render|visuali[sz]e|present|demonstrate|bring up) (?:me )?(.+?),?(?: please)?[.!?]*$/.exec(lower);
  if (!display) return null;
  const ids = [];
  for (const target of display[2].split(/\s+and\s+|,\s*/)) {
    const name = target.trim().replace(/^(?:the|an?) /, '').replace(/^(?:3d )?model of /, '').replace(/ (?:3d )?model$/, '');
    const match = Object.entries(synonyms).find(([, aliases]) => aliases.includes(name));
    if (!match || registry[match[0]] !== 'AVAILABLE') return null;
    if (!ids.includes(match[0])) ids.push(match[0]);
  }
  const present = ['present', 'demonstrate'].includes(display[1]);
  return {
    type: present ? 'PRESENT' : 'DISPLAY',
    objectIds: ids.length > 1 ? ids : undefined,
    objectId: ids.length === 1 ? ids[0] : undefined,
    mode: present ? 'DEMO' : undefined
  };
};
