export interface OhmsLawResult {
  voltageV: number;
  currentA: number;
  resistanceOhm: number;
  powerW: number;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateOhmsLaw(voltageV: number, currentA: number): OhmsLawResult {
  if (!Number.isFinite(voltageV) || voltageV < 0 || voltageV > 100000) {
    throw new RangeError('Voltage must be a finite value between 0 and 100,000 V.');
  }
  if (!Number.isFinite(currentA) || currentA <= 0 || currentA > 100000) {
    throw new RangeError('Current must be finite, greater than zero, and no more than 100,000 A.');
  }
  const resistanceOhm = voltageV / currentA;
  const powerW = voltageV * currentA;
  return {
    voltageV,
    currentA,
    resistanceOhm,
    powerW,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Uses V = I R and P = V I for a lumped element.',
      'Treats inputs as steady-state values; it does not model temperature, parasitics, or circuit transients.',
      'Does not model or validate a physical circuit board or connected hardware.',
    ],
  };
}

export interface CantileverBeamInput {
  lengthM: number;
  widthM: number;
  heightM: number;
  youngsModulusPa: number;
  endLoadN: number;
}

export interface CantileverBeamResult {
  secondMomentOfAreaM4: number;
  tipDeflectionM: number;
  maxBendingStressPa: number;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateCantileverBeam(input: CantileverBeamInput): CantileverBeamResult {
  const { lengthM, widthM, heightM, youngsModulusPa, endLoadN } = input;
  if (![lengthM, widthM, heightM, youngsModulusPa, endLoadN].every(Number.isFinite)) {
    throw new RangeError('Beam inputs must all be finite numbers.');
  }
  if (lengthM <= 0 || lengthM > 100 ||
      widthM <= 0 || widthM > 10 ||
      heightM <= 0 || heightM > 10 ||
      youngsModulusPa <= 0 || youngsModulusPa > 2e12 ||
      endLoadN < 0 || endLoadN > 1e9) {
    throw new RangeError('Beam inputs are outside the supported educational calculation range.');
  }
  const secondMomentOfAreaM4 = widthM * Math.pow(heightM, 3) / 12;
  const tipDeflectionM = (endLoadN * Math.pow(lengthM, 3)) /
    (3 * youngsModulusPa * secondMomentOfAreaM4);
  const maxBendingStressPa = (endLoadN * lengthM * (heightM / 2)) / secondMomentOfAreaM4;
  if (![secondMomentOfAreaM4, tipDeflectionM, maxBendingStressPa].every(Number.isFinite)) {
    throw new RangeError('Beam calculation overflowed the supported numeric range.');
  }
  return {
    secondMomentOfAreaM4,
    tipDeflectionM,
    maxBendingStressPa,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Straight prismatic rectangular cantilever with a point load at its free end.',
      'Linear elastic, homogeneous material; small deflection Euler–Bernoulli beam theory.',
      'No stress concentrations, shear deflection, buckling, fatigue, nonlinear behavior, or finite-element analysis.',
      'Results are not a design approval and do not validate the materials or dimensions of any catalog model.',
    ],
  };
}

export interface BernoulliInput {
  area1M2: number;
  area2M2: number;
  velocity1Mps: number;
  pressure1Pa: number;
  densityKgM3: number;
}

export interface BernoulliResult {
  velocity2Mps: number;
  pressure2Pa: number;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateContinuityBernoulli(input: BernoulliInput): BernoulliResult {
  const { area1M2, area2M2, velocity1Mps, pressure1Pa, densityKgM3 } = input;
  if (![area1M2, area2M2, velocity1Mps, pressure1Pa, densityKgM3].every(Number.isFinite)) {
    throw new RangeError('Fluid inputs must all be finite numbers.');
  }
  if (area1M2 <= 0 || area1M2 > 1e6 ||
      area2M2 <= 0 || area2M2 > 1e6 ||
      velocity1Mps < 0 || velocity1Mps > 10000 ||
      pressure1Pa < 0 || pressure1Pa > 1e12 ||
      densityKgM3 <= 0 || densityKgM3 > 100000) {
    throw new RangeError('Fluid inputs are outside the supported educational calculation range.');
  }
  const velocity2Mps = velocity1Mps * area1M2 / area2M2;
  const pressure2Pa = pressure1Pa + 0.5 * densityKgM3 * (velocity1Mps ** 2 - velocity2Mps ** 2);
  if (!Number.isFinite(velocity2Mps) || !Number.isFinite(pressure2Pa) || pressure2Pa < 0) {
    throw new RangeError('The simplified result is outside its valid pressure range; check inputs and assumptions.');
  }
  return {
    velocity2Mps,
    pressure2Pa,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Steady incompressible flow through a single streamtube.',
      'Same elevation at both locations; no pump work, friction, or other head losses between points.',
      'Not CFD and not a prediction of the internal flow in the catalog hydraulic pump.',
    ],
  };
}

export interface DynamicPressureResult {
  mach: number;
  dynamicPressurePa: number;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateMachAndDynamicPressure(
  speedMps: number,
  speedOfSoundMps: number,
  densityKgM3: number,
): DynamicPressureResult {
  if (![speedMps, speedOfSoundMps, densityKgM3].every(Number.isFinite) ||
      speedMps < 0 || speedMps > 20000 ||
      speedOfSoundMps <= 0 || speedOfSoundMps > 20000 ||
      densityKgM3 < 0 || densityKgM3 > 1000) {
    throw new RangeError('Aerospace inputs are outside the supported finite numeric range.');
  }
  return {
    mach: speedMps / speedOfSoundMps,
    dynamicPressurePa: 0.5 * densityKgM3 * speedMps * speedMps,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Mach uses the supplied local speed of sound; no atmospheric model is inferred.',
      'Dynamic pressure uses q = 0.5 rho v².',
      'No aerodynamic coefficient, compressible-flow solver, CFD, flight safety assessment, or vehicle performance prediction is performed.',
    ],
  };
}

export interface PlanarLinkageResult {
  endXMetres: number;
  endYMetres: number;
  status: 'KINEMATIC_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculatePlanarTwoLinkKinematics(
  link1M: number,
  link2M: number,
  joint1Rad: number,
  joint2Rad: number,
): PlanarLinkageResult {
  if (![link1M, link2M, joint1Rad, joint2Rad].every(Number.isFinite) ||
      link1M <= 0 || link1M > 100 ||
      link2M <= 0 || link2M > 100 ||
      Math.abs(joint1Rad) > 2 * Math.PI ||
      Math.abs(joint2Rad) > 2 * Math.PI) {
    throw new RangeError('Link lengths must be positive and joint angles must be within ±2π radians.');
  }
  return {
    endXMetres: link1M * Math.cos(joint1Rad) + link2M * Math.cos(joint1Rad + joint2Rad),
    endYMetres: link1M * Math.sin(joint1Rad) + link2M * Math.sin(joint1Rad + joint2Rad),
    status: 'KINEMATIC_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Planar two-link rigid mechanism with angles measured in radians.',
      'No joint dynamics, motor torque, backlash, collisions, structural compliance, or hardware calibration is included.',
      'This result does not certify the real hardware geometry or safe motion limits.',
    ],
  };
}

export interface SimplySupportedBeamInput {
  spanM: number;
  loadN: number;
  /** Distance of the point load from the left support. */
  positionM: number;
}

export interface SimplySupportedBeamResult {
  reaction1N: number;
  reaction2N: number;
  momentUnderLoadNm: number;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateSimplySupportedBeam(input: SimplySupportedBeamInput): SimplySupportedBeamResult {
  const { spanM, loadN, positionM } = input;
  if (![spanM, loadN, positionM].every(Number.isFinite) ||
      spanM <= 0 || spanM > 100 ||
      loadN < 0 || loadN > 1e9 ||
      positionM < 0 || positionM > spanM) {
    throw new RangeError('Span must be above 0 up to 100 m, load 0 to 1e9 N, and load position within the span.');
  }
  const reaction1N = loadN * (spanM - positionM) / spanM;
  return {
    reaction1N,
    reaction2N: loadN * positionM / spanM,
    momentUnderLoadNm: reaction1N * positionM,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Straight beam on a pin and a roller support, with one vertical point load.',
      'Static equilibrium at each load position; moving-load dynamics, impact and vibration are ignored.',
      'Self-weight is neglected; sagging bending moment is positive.',
      'No deflection, stress, shear capacity, buckling or design-code check is performed.',
    ],
  };
}

/** Bending moment at distance xM from the left support (sagging positive). */
export function beamBendingMomentNm(input: SimplySupportedBeamInput, xM: number): number {
  const { reaction1N } = calculateSimplySupportedBeam(input);
  if (!Number.isFinite(xM) || xM < 0 || xM > input.spanM) {
    throw new RangeError('Section position must be within the span.');
  }
  return reaction1N * xM - (xM > input.positionM ? input.loadN * (xM - input.positionM) : 0);
}

export interface ConeTankInput {
  /** Radius of the open top of the cone (apex down). */
  radiusM: number;
  tankHeightM: number;
  flowM3ps: number;
  timeS: number;
}

export interface ConeTankResult {
  volumeM3: number;
  depthM: number;
  surfaceRadiusM: number;
  /** null at zero depth, where Q / area is undefined; 0 once full because inflow has stopped. */
  riseRateMps: number | null;
  fillTimeS: number;
  isFull: boolean;
  status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION';
  assumptions: string[];
}

export function calculateConeTankFill(input: ConeTankInput): ConeTankResult {
  const { radiusM, tankHeightM, flowM3ps, timeS } = input;
  if (![radiusM, tankHeightM, flowM3ps, timeS].every(Number.isFinite) ||
      radiusM <= 0 || radiusM > 100 ||
      tankHeightM <= 0 || tankHeightM > 100 ||
      flowM3ps <= 0 || flowM3ps > 10000 ||
      timeS < 0) {
    throw new RangeError('Tank dimensions must be above 0 up to 100 m, flow above 0 up to 10,000 m³/s, and time 0 or later.');
  }
  const capacityM3 = Math.PI * radiusM ** 2 * tankHeightM / 3;
  const fillTimeS = capacityM3 / flowM3ps;
  const isFull = timeS >= fillTimeS;
  const volumeM3 = isFull ? capacityM3 : flowM3ps * timeS;
  // Height from volume avoids integrating dh/dt through its singularity at h = 0.
  const depthM = isFull ? tankHeightM : Math.cbrt(3 * volumeM3 * tankHeightM ** 2 / (Math.PI * radiusM ** 2));
  const surfaceRadiusM = radiusM * depthM / tankHeightM;
  return {
    volumeM3,
    depthM,
    surfaceRadiusM,
    riseRateMps: isFull ? 0 : depthM > 0 ? flowM3ps / (Math.PI * surfaceRadiusM ** 2) : null,
    fillTimeS,
    isFull,
    status: 'ANALYTICAL_EDUCATIONAL_APPROXIMATION',
    assumptions: [
      'Rigid right circular cone with its apex down, empty at t = 0.',
      'Constant volumetric inflow of an incompressible liquid with a flat, level surface.',
      'Inflow stops when the tank is full; no leaks, overflow, splashing or evaporation.',
    ],
  };
}
