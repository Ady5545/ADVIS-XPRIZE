import { SPATIAL_LIBRARY, type ObjectMetadata, type ModelCapability } from '../SpatialLibrary';

const capabilityLabels: Record<ModelCapability, string> = {
  inspect: 'inspect the model',
  componentHierarchy: 'browse the component hierarchy',
  hideShow: 'hide and show parts',
  isolate: 'isolate components',
  explode: 'view the assembly exploded',
  transparency: 'use transparency view',
  blueprint: 'use blueprint view',
  sectionPlane: 'use a section plane',
  measure: 'measure dimensions',
  kinematics: 'inspect kinematic motion',
  validatedSimulation: 'run a validated simulation',
  parameterEditing: 'edit model parameters',
  guidedLessons: 'open guided lessons',
  saveProject: 'save a project',
  exportGlb: 'export as GLB',
  exportStep: 'export as STEP',
  deepZoom: 'use deep zoom',
  interiorGeometry: 'inspect interior geometry',
};

const capabilityAliases: Partial<Record<ModelCapability, RegExp>> = {
  measure: /\b(measure|measurements?|dimensions?)\b/i,
  validatedSimulation: /\b(simulat(?:e|ion)|physics|performance prediction)\b/i,
  parameterEditing: /\b(edit|change|adjust) (?:the )?(?:model )?parameters?\b/i,
  explode: /\b(exploded view|explode|separate parts)\b/i,
  kinematics: /\b(motion|kinematics|animation)\b/i,
  hideShow: /\b(hide|show) (?:parts|components|labels)\b/i,
  isolate: /\bisolat(?:e|ion)\b/i,
  transparency: /\b(transparen(?:t|cy)|x.?ray)\b/i,
  blueprint: /\b(blueprint|technical drawing)\b/i,
  sectionPlane: /\b(section plane|cross.?section)\b/i,
  guidedLessons: /\b(lesson|guided learning)\b/i,
  saveProject: /\bsave (?:the )?(?:model|project)\b/i,
  exportGlb: /\bexport\b.*\bglb\b/i,
  exportStep: /\bexport\b.*\bstep\b/i,
  interiorGeometry: /\b(interior|inside)\b/i,
  deepZoom: /\b(deep zoom|zoom in)\b/i,
  componentHierarchy: /\b(parts list|component hierarchy|browse parts)\b/i,
  inspect: /\binspect\b/i,
};

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const shorten = (value: string, limit = 220) => value.length > limit ? `${value.slice(0, limit - 1).trimEnd()}…` : value;

function getModel(id: string): ObjectMetadata | undefined {
  return Object.prototype.hasOwnProperty.call(SPATIAL_LIBRARY, id) ? SPATIAL_LIBRARY[id] : undefined;
}

function answerCapability(text: string, model: ObjectMetadata): string | null {
  const isCapabilityQuestion = /\b(what can|what does|what features|capabilities|support|can i|can it|does it|able to|what is this model for)\b/i.test(text);
  if (!isCapabilityQuestion || !/\b(?:this model|that model|it support|this assembly|this engine|can i|can it|do with (?:this|it)|capabilities)\b/i.test(text)) return null;

  const mentioned = (Object.keys(capabilityLabels) as ModelCapability[]).find(key => capabilityAliases[key]?.test(text));
  if (mentioned) {
    const value = model.capabilities?.[mentioned];
    if (value === true) return `${model.name} supports ${capabilityLabels[mentioned]} according to its catalog metadata.`;
    if (value === false) return `The catalog marks ${capabilityLabels[mentioned]} as unavailable for ${model.name}.`;
    return `The catalog does not confirm whether ${model.name} supports ${capabilityLabels[mentioned]}.`;
  }

  const available = (Object.keys(capabilityLabels) as ModelCapability[])
    .filter(key => model.capabilities?.[key] === true)
    .map(key => capabilityLabels[key]);
  if (!available.length) return `I don’t have confirmed interactive capabilities listed for ${model.name}. ${shorten(model.description)}`;
  return (['v8_engine', 'v12_engine'].includes(model.id) ? 'Geometry is procedural and motion is illustrative. Neither represents measured performance or OEM specifications. ' : '') + `For ${model.name}, the catalog confirms you can ${available.join(', ')}. ${model.capabilities?.validatedSimulation === false ? 'A validated simulation is not available.' : ''}`.trim();
}

function compareModels(current: ObjectMetadata, other: ObjectMetadata): string {
  const shared = (Object.keys(capabilityLabels) as ModelCapability[])
    .filter(key => current.capabilities?.[key] === true && other.capabilities?.[key] === true)
    .map(key => capabilityLabels[key]);
  const onlyCurrent = (Object.keys(capabilityLabels) as ModelCapability[])
    .filter(key => current.capabilities?.[key] === true && other.capabilities?.[key] !== true)
    .map(key => capabilityLabels[key]);
  const onlyOther = (Object.keys(capabilityLabels) as ModelCapability[])
    .filter(key => other.capabilities?.[key] === true && current.capabilities?.[key] !== true)
    .map(key => capabilityLabels[key]);
  const basis = [
    `${current.name}: ${current.category}; ${current.modelKind?.replace(/_/g, ' ').toLowerCase() ?? 'model type not specified'}`,
    `${other.name}: ${other.category}; ${other.modelKind?.replace(/_/g, ' ').toLowerCase() ?? 'model type not specified'}`,
  ];
  const differences = [
    shared.length ? `Both list ${shared.join(', ')}.` : 'No shared interactive capabilities are confirmed in the catalog.',
    onlyCurrent.length ? `Only ${current.name} lists ${onlyCurrent.join(', ')}.` : '',
    onlyOther.length ? `Only ${other.name} lists ${onlyOther.join(', ')}.` : '',
    current.evidence?.simulationStatus !== other.evidence?.simulationStatus
      ? `Their recorded motion/simulation status differs: ${current.evidence?.simulationStatus ?? 'unspecified'} vs ${other.evidence?.simulationStatus ?? 'unspecified'}.`
      : '',
  ].filter(Boolean);
  return `Catalog comparison, based on model category, type, confirmed controls, and recorded simulation status:\n${basis.join('\n')}\n${differences.join(' ')} This compares the available metadata; it does not establish relative real-world performance.`;
}

function compareParts(text: string, model: ObjectMetadata): string | null {
  if (!/\b(compare|comparison|difference|different|versus|\bvs\b)\b/i.test(text)) return null;
  const split = /\b(?:versus|vs|and)\b\.?/i.exec(text);
  if (!split) return null;
  const left = text.slice(0, split.index)
    .replace(/\bcompare\b/ig, ' ')
    .replace(/\bwhat(?:'s| is)\b/ig, ' ')
    .replace(/\bdifference between\b/ig, ' ')
    .replace(/\bthe\b/ig, ' ');
  const right = text.slice(split.index + split[0].length).replace(/\b(the)\b/ig, ' ');
  const resolveSide = (side: string) => {
    const query = normalize(side);
    const matches = model.components.filter(part => {
      const names = [
        normalize(part.name),
        normalize(part.name.replace(/\s*\([^)]*\)\s*$/, '')),
        normalize(part.id),
      ];
      return names.some(name => name && (` ${name} `).includes(` ${query} `))
        || names.some(name => name && name.startsWith(`${query} `));
    });
    return [...new Map(matches.map(part => [part.id, part])).values()];
  };
  const firstMatches = resolveSide(left);
  const secondMatches = resolveSide(right);
  if (!firstMatches.length || !secondMatches.length) return null;
  if (firstMatches.length > 1 || secondMatches.length > 1) {
    const ambiguous = firstMatches.length > 1 ? firstMatches : secondMatches;
    return `That part name matches more than one component in ${model.name}. Specify the full names, such as ${ambiguous.slice(0, 3).map(part => part.name).join(', ')}.`;
  }
  const [first] = firstMatches;
  const [second] = secondMatches;
  if (first.id === second.id) return null;
  const relation = first.parentId === second.parentId && first.parentId
    ? `Both are listed under ${model.components.find(part => part.id === first.parentId)?.name ?? 'the same parent component'}. `
    : '';
  return `In ${model.name}, ${first.name}: ${shorten(first.description, 150)} ${second.name}: ${shorten(second.description, 150)} ${relation}This comparison is based on the catalog descriptions and component hierarchy, not measured physical performance.`;
}

function answerCalculation(text: string, model?: ObjectMetadata): string | null {
  const rpm = /\b([\d,]+(?:\.\d+)?)\s*rpm\b/i.exec(text);
  if (rpm && /\b(convert|per second|how many|calculate|what does|mean|means|how fast)\b/i.test(text)) {
    const value = Number(rpm[1].replace(/,/g, ''));
    if (Number.isFinite(value)) {
      const perSecond = value / 60;
      return `${rpm[1]} RPM ÷ 60 = ${Number(perSecond.toFixed(2))} revolutions per second. This is a unit conversion; it does not predict the model’s torque, power, or durability.`;
    }
  }

  if (model && /\b(calculate|calculation|compute|work out|how much (?:power|torque|output|energy))\b/i.test(text)) {
    const specs = model.educationalInformation?.specifications ?? {};
    const known = Object.entries(specs).filter(([, value]) => !/not specified|not assigned|unknown|unverified/i.test(value));
    if (known.length) {
      return `${model.name} catalog values available for a calculation: ${known.slice(0, 5).map(([key, value]) => `${key}: ${value}`).join('; ')}. Tell me the quantity and assumptions you want to calculate. The catalog does not provide enough validated inputs to infer unlisted performance values.`;
    }
    const limits = model.evidence?.limitations?.[0];
    return `I can explain the calculation method, but the catalog does not provide verified input values for ${model.name}.${limits ? ` ${limits}` : ''}`;
  }

  return null;
}

export function modelAnswer(text: string, modelId: string): string | null {
  if (/\b(?:compare|versus|vs|difference)\b/i.test(text)) {
    const pair = text.replace(/^(?:compare|what is the difference between) /i, '').split(/\s+(?:and|versus|vs\.?|with)\s+/i);
    const named = pair.map(value => /^(?:this|that|it|this model|this engine)$/i.test(value) ? getModel(modelId) : Object.values(SPATIAL_LIBRARY).find(model =>
      model.modelStatus === 'AVAILABLE' && [model.name, model.id, model.id.replace(/_engine$/, '')]
        .some(alias => normalize(alias) === normalize(value).replace(/^the /, ''))));
    if (named.length === 2 && named[0] && named[1] && named[0] !== named[1]) return compareModels(named[0], named[1]);
    if (pair.length === 2 && named.some(Boolean)) return 'I need two distinct available models. Try “compare V8 and V12” or open Compare to browse assemblies.';
  }
  const model = getModel(modelId);
  if (!model) return answerCalculation(text);
  if (!text.trim()) return null;
  if (/^compare .+ (?:and|with|vs|versus) /i.test(text)) {
    return compareParts(text.replace(/ with /i, ' and '), model) ?? 'I couldn’t identify both parts. Use two different names from the assembly list.';
  }
  const torque = /(\d+(?:\.\d+)?)\s*n[· ]?m\b/i.exec(text);
  const speed = /(\d[\d,]*)\s*rpm\b/i.exec(text);
  if (torque && speed && /\bpower\b/i.test(text)) {
    const omega = Number(speed[1].replace(/,/g, '')) * 2 * Math.PI / 60;
    if (Number.isFinite(omega)) return 'Assume steady shaft torque at the stated speed. Angular speed = ' + speed[1] + ' RPM × 2π / 60 = ' + omega.toFixed(2) + ' rad/s. Power = torque × angular speed = ' + torque[1] + ' N·m × ' + omega.toFixed(2) + ' rad/s ≈ ' + (Number(torque[1]) * omega / 1000).toFixed(2) + ' kW. This uses your inputs, without measured engine data or losses.';
  }
  if (/firing interval|degrees between fires|firing spacing/i.test(text) && ['v8_engine','v12_engine'].includes(modelId)) {
    const count = modelId === 'v8_engine' ? 8 : 12;
    return 'Assuming even firing and a four-stroke cycle, two revolutions × 360° = 720°. Divide by ' + count + ' cylinders for ' + 720 / count + '° per firing event. Illustrative timing only.';
  }
  return answerCalculation(text, model)
    ?? compareParts(text, model)
    ?? answerCapability(text, model);
}
