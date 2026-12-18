export type EngineGuideResult = {
  reply: string;
  rpm?: number;
  playing?: boolean;
  speed?: number;
  angle?: number;
  step?: number;
  partId?: string;
};

const steps = [
  ['intake', 0, 'Intake stroke: the piston moves down while the intake valve opens and the cylinder fills.'],
  ['compression', 180, 'Compression stroke: both valves close and the piston rises, compressing the charge.'],
  ['power', 360, 'Power stroke: combustion drives the piston down and turns the crankshaft.'],
  ['exhaust', 540, 'Exhaust stroke: the exhaust valve opens and the piston rises to clear the cylinder.'],
] as const;

/** Pure parser for existing engine controls; callers apply the returned state. */
export function engineGuide(text: string, modelId: string, step: number): EngineGuideResult | null {
  const command = text.trim().toLowerCase().replace(/[!?.]+$/, '').replace(/^(?:(?:can|could|would|will) you )?(?:please )?/, '').replace(/,? please$/, '');
  const rpm = /^(?:set|change|adjust) (?:the )?(?:rpm|engine rpm|engine speed|engine) (?:to )?(\d{1,3}(?:,\d{3})+|\d+)(?: rpm)?$/.exec(command);
  const speed = /^(?:set |change )?(?:(?:animation|playback|motion|kinematic) )?speed (?:to )?(\d*\.?\d+)\s*[x×]?$/.exec(command);
  const angle = /^(?:scrub|set (?:the )?crank(?: angle)?|scrub (?:the )?(?:crank|cycle)(?: angle)?) (?:to )?(\d+(?:\.\d+)?)\s*(?:degrees?|°)?$/.exec(command);
  const playback = /^(pause|stop|resume|play|start)(?: (?:the )?(?:engine|animation|simulation|motion|kinematics|playback))?$/.exec(command);
  const walk = /^(?:walk me through|guide me through|show me|start) (?:(?:this|the) )?(?:four[- ]stroke(?: engine)?(?: cycle)?|mechanism|engine cycle|cycle)(?: step by step)?$/.test(command);
  const advance = /^(next|previous) (?:step|stroke|phase)$/.exec(command);
  if (!rpm && !speed && !angle && !playback && !walk && !advance) {
    if (/^(?:set|change|adjust) (?:the )?(?:rpm|engine rpm|engine speed)\b|^scrub\b/.test(command)) return { reply: 'Use a whole RPM value or a crank angle from 0 to 720 degrees.' };
    return null;
  }
  if (!['v8_engine','v12_engine'].includes(modelId)) return { reply: 'This control needs a single V8 or V12 engine. Open one from Engineering first.' };
  if (rpm) {
    const value = Number(rpm[1].replace(/,/g, ''));
    const max = modelId === 'v8_engine' ? 7000 : 9000;
    const min = modelId === 'v8_engine' ? 600 : 0;
    if (value < min || value > max) return { reply: 'The supported range is ' + min + ' to ' + max + ' RPM.' };
    return { rpm: value, reply: 'Illustrative crank speed set to ' + value + ' RPM.' };
  }
  if (speed) {
    const value = Number(speed[1]);
    return [0.25,0.5,1,2].includes(value) ? { speed: value, reply: 'Playback speed set to ' + value + '×.' } : { reply: 'Choose 0.25×, 0.5×, 1× or 2× playback.' };
  }
  if (playback) {
    const playing = !['stop','pause'].includes(playback[1]);
    return { playing, reply: playing ? 'Engine animation resumed.' : 'Engine animation paused.' };
  }
  if (angle) {
    const value = Number(angle[1]);
    return value <= 720 ? { angle: value, playing: false, reply: 'Paused at ' + value + '° of crank rotation.' } : { reply: 'Choose a crank angle from 0 to 720 degrees.' };
  }
  if (advance && step < 0) return { reply: 'Start with “walk me through the four-stroke cycle”.' };
  const index = advance ? (step + (advance[1] === 'next' ? 1 : 3)) % 4 : 0;
  const [, start, explanation] = steps[index];
  const partId = modelId === 'v8_engine' ? 'v8_pistons_a' : 'v12.piston_1';
  return { step: index, angle: start + 90, playing: false, partId,
    reply: (index + 1) + '/4 · ' + explanation + ' Paused at ' + (start + 90) + '°. Illustrative motion in procedural geometry. Say “next step” to continue.' };
}
