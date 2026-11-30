import { calculateConeTankFill, calculateSimplySupportedBeam } from '../../domains/AnalyticalModels';
import type { ScientificSystemModel, SimulationParameterDefinition } from '../../scientific/ScientificSchema';

// The engine owns only the clock (load position or fill time) and the inputs.
// Scene, graph and readouts derive everything else from that one state through AnalyticalModels.

const BEAM_CROSSING_SECONDS = 10;

/** Upper end of each model's clock for the current inputs. */
export const clockLimit: Record<string, (parameters: Record<string, number>) => number> = {
  'physics-simply-supported-beam': (p) => p.spanM,
  'physics-cone-tank': (p) =>
    calculateConeTankFill({ radiusM: p.radiusM, tankHeightM: p.tankHeightM, flowM3ps: p.flowM3ps, timeS: 0 }).fillTimeS,
};

type Input = SimulationParameterDefinition & { value: number; min: number; max: number };

function defineModel(
  id: string,
  name: string,
  domain: ScientificSystemModel['domain'],
  clock: { id: string; name: string; unit: string },
  inputs: Record<string, Input>,
  advance: (value: number, dt: number, parameters: Record<string, number>) => number,
  assumptions: string[],
  limitations: string[],
): ScientificSystemModel {
  return {
    id,
    name,
    scientificTitle: name,
    domain,
    description: name,
    subsystems: [],
    components: {},
    relationships: [],
    diagrams: [],
    simulation: {
      variables: {
        [clock.id]: { ...clock, defaultValue: 0, min: 0, isDynamic: true, description: clock.name },
      },
      parameters: Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, input.value])),
      parameterDefinitions: inputs,
      validation: { level: 'ANALYTICAL', assumptions, limitations },
      stepFunction: (state, dt, parameters) => ({
        [clock.id]: Math.min(clockLimit[id](parameters), advance(state[clock.id], dt, parameters)),
      }),
    },
  };
}

export const SIMPLY_SUPPORTED_BEAM_MODEL = defineModel(
  'physics-simply-supported-beam',
  'Load crossing a simply supported beam',
  'PHYSICS',
  { id: 'positionM', name: 'Load position a', unit: 'm' },
  {
    spanM: { name: 'Span L', unit: 'm', value: 8, min: 1, max: 100, description: 'Distance between supports.' },
    loadN: { name: 'Point load P', unit: 'N', value: 1000, min: 0, max: 1e9, description: 'Downward point load.' },
  },
  (positionM, dt, p) => positionM + dt * p.spanM / BEAM_CROSSING_SECONDS,
  calculateSimplySupportedBeam({ spanM: 8, loadN: 1000, positionM: 0 }).assumptions,
  [
    'Playback speed is illustrative: one crossing takes 10 s whatever the span.',
    'Educational statics only. It is not a structural design or safety check.',
  ],
);

export const CONE_TANK_MODEL = defineModel(
  'physics-cone-tank',
  'Filling a cone-shaped tank',
  'FLUID_MECHANICS',
  { id: 'timeS', name: 'Fill time t', unit: 's' },
  {
    radiusM: { name: 'Top radius R', unit: 'm', value: 1, min: 0.1, max: 10, description: 'Radius of the open top.' },
    tankHeightM: { name: 'Tank height H', unit: 'm', value: 2, min: 0.1, max: 10, description: 'Apex to rim.' },
    flowM3ps: { name: 'Inflow Q', unit: 'm³/s', value: 0.1, min: 0.001, max: 10, description: 'Constant inflow.' },
  },
  (timeS, dt) => timeS + dt,
  calculateConeTankFill({ radiusM: 1, tankHeightM: 2, flowM3ps: 0.1, timeS: 0 }).assumptions,
  [
    'The rise rate dh/dt is undefined at h = 0 (the surface area is zero), so it shows a dash.',
    'No fluid dynamics are simulated. The water surface is geometry only.',
  ],
);
