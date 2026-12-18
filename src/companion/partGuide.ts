import { SPATIAL_LIBRARY } from '../SpatialLibrary';

type Action = 'select' | 'highlight' | 'isolate' | 'hide' | 'restore' | 'label' | 'focus' | 'restoreAll';
type Result = { reply: string; action?: Action; partId?: string };

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function partGuide(text: string, modelId: string, selected: string | null): Result | null {
  const model = Object.prototype.hasOwnProperty.call(SPATIAL_LIBRARY, modelId) ? SPATIAL_LIBRARY[modelId] : undefined;
  if (!model?.components.length) return null;

  const input = text.trim().replace(/[.!?]+$/, '').replace(/^please\s+/i, '');
  const command = /^(select|highlight|isolate|hide|restore|label|focus(?:\s+on)?)\s+(.+)$/i.exec(input);
  const question = /^(explain|describe|where (?:is|are)|what (?:is|are|does))\s+(.+)$/i.exec(input);
  if (!command && !question) return null;

  const [, verb, target] = (command ?? question)!;
  const action = command ? normalize(verb).split(' ')[0] as Action : undefined;
  const name = normalize(target).replace(/^(?:the|a) /, '').replace(/ do$/, '');
  if (action === 'restore' && /^(?:all|all parts|all components|everything)$/.test(name)) {
    return { reply: `Restore all parts in ${model.name}.`, action: 'restoreAll' };
  }

  const reference = /^(?:it|this|that|(?:this|that|selected|current) (?:part|component))$/.test(name);
  const aliases = model.components.map(part => ({
    part,
    names: [normalize(part.name), normalize(part.name.replace(/\s*\([^)]*\)\s*$/, '')), normalize(part.id), normalize(part.id.split('.').slice(-1)[0] ?? part.id)],
  }));
  const exact = reference ? [] : aliases.filter(({ names }) => names.includes(name));
  const matches = reference
    ? aliases.filter(({ part }) => part.id === selected)
    : exact.length > 0 ? exact : aliases.filter(({ names }) => names.some(alias => ` ${alias} `.includes(` ${name} `)));

  if (matches.length === 0) {
    if (reference) return { reply: 'Select a part first, or tell me its name.' };
    if (action) return { reply: `I couldn’t find “${target}” in ${model.name}. Try a name from the parts list.` };
    return null;
  }
  if (matches.length > 1) {
    return { reply: `Which part do you mean? Try ${matches.slice(0, 4).map(({ part }) => part.name).join(', ')}.` };
  }
  const { part } = matches[0];
  const parent = model.components.find(component => component.id === part.parentId);
  if (!action) {
    const functionText = /crankshaft/i.test(part.name) ? 'The connecting rods drive this shaft below the cylinder banks, turning piston travel into rotation. '
      : /piston/i.test(part.name) ? 'Inside the cylinder bore, the piston compresses the charge and transmits force to the connecting rod. '
      : /camshaft/i.test(part.name) ? 'Rotating lobes time the opening of the valves. ' : '';
    return { reply: functionText + `${part.name} in ${model.name}. ${parent ? `It belongs to ${parent.name}. ` : ''}${part.description}` + ' Model position (x, y, z): ' + part.position.join(', ') };
  }
  if ((action === 'isolate' && !model.capabilities?.isolate) ||
      (['hide','restore'].includes(action) && !model.capabilities?.hideShow)) {
    return { reply: 'That action is unavailable for this assembly.' };
  }
  if (part.interactionEnabled === false) return { reply: `${part.name} is documented, but it cannot be controlled individually in this model.` };
  return { reply: `${verb[0].toUpperCase()}${verb.slice(1).toLowerCase()} ${part.name}.`, action, partId: part.id };
}

const paths: Record<string, [string, string][]> = {
  sg90_servo: [
    ['sg90_pcb', 'The controller reads the command pulse and drives the motor toward the requested angle.'],
    ['sg90_dc_motor', 'The motor converts electrical energy into rotation.'],
    ['sg90_gear_train', 'The gears reduce speed and increase the torque available at the output.'],
  ],
  heliomotion: [
    ['heliomotion.ldr_array', 'Uneven illumination on the sensors indicates a pointing error.'],
    ['heliomotion.arduino', 'The controller compares the sensor readings and requests a correction.'],
    ['heliomotion.servo_pan', 'Pan changes the compass direction of the panel.'],
    ['heliomotion.servo_tilt', 'Tilt adjusts its elevation.'],
    ['heliomotion.panel', 'The panel faces the light more directly. The sensors can now check the alignment again.'],
  ],
};

export function componentTour(command: string, modelId: string, previous: number) {
  const path = paths[modelId];
  if (!path) return null;
  const advance = /^(next|previous) step$/.exec(command);
  if (!advance && !/^(?:walk me through|guide me through|show me) (?:(?:this|the) )?(?:mechanism|model|assembly)(?: step by step)?$/.test(command)) return null;
  if (advance && previous < 0) return { reply: 'Say “walk me through this mechanism” to begin.' };
  const step = advance ? (previous + (advance[1] === 'next' ? 1 : path.length - 1)) % path.length : 0;
  const [partId, explanation] = path[step];
  const part = SPATIAL_LIBRARY[modelId].components.find(item => item.id === partId && item.interactionEnabled !== false);
  if (!part) return { reply: 'This step has no available component.' };
  return { partId, step, reply: (step + 1) + '/' + path.length + ' · ' + part.name + '. ' + explanation + (step + 1 < path.length ? ' Say “next step”.' : ' End of walkthrough.') };
}
