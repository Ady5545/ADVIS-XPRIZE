import { stateAt, type SequenceProgram } from './Sequencer';

export interface RobotTemplate { id: 'car' | 'drone' | 'arm'; title: string; pinMap: Array<[pin: string, role: string]>; program: string }

export const ROBOT_TEMPLATES: RobotTemplate[] = [
  { id: 'car', title: 'Two-wheel robot car', pinMap: [['D5', 'left motor'], ['D6', 'right motor']],
    program: 'LOOP FOREVER\nHIGH D5\nHIGH D6\nWAIT 1500\nLOW D6\nWAIT 600\nLOW D5\nWAIT 300' },
  { id: 'drone', title: 'Quadcopter motor check', pinMap: [['D3', 'front left'], ['D5', 'front right'], ['D9', 'rear left'], ['D10', 'rear right']],
    program: 'LOOP FOREVER\nHIGH D3\nWAIT 500\nHIGH D5\nWAIT 500\nHIGH D9\nWAIT 500\nHIGH D10\nWAIT 1500\nLOW D3\nLOW D5\nLOW D9\nLOW D10\nWAIT 800' },
  { id: 'arm', title: 'Two-joint arm', pinMap: [['D9', 'shoulder raise (else lowers)'], ['D10', 'elbow bend (else straightens)']],
    program: 'LOOP FOREVER\nHIGH D9\nWAIT 1000\nHIGH D10\nWAIT 1000\nLOW D9\nWAIT 1000\nLOW D10\nWAIT 1000' },
];

export interface Pose { pins: Record<string, boolean>; x: number; z: number; heading: number; shoulder: number; elbow: number }

const STEP_MS = 50;
export const MAX_ROBOT_MS = 60_000;

/** Illustrative kinematics replayed from time zero, so the same time always gives the same pose. */
export function poseAt(program: SequenceProgram, timeMs: number): Pose {
  let x = 0, z = 0, heading = 0, shoulder = 0.3, elbow = 0.2;
  const end = Math.min(MAX_ROBOT_MS, timeMs);
  const seconds = STEP_MS / 1000;
  const toward = (angle: number, up: boolean) => Math.max(0, Math.min(1.4, angle + (up ? seconds : -seconds)));
  for (let t = 0; t < end; t += STEP_MS) {
    const { pins } = stateAt(program, t);
    const left = pins.D5 ? 1 : 0;
    const right = pins.D6 ? 1 : 0;
    heading += (right - left) * 1.6 * seconds;
    x += Math.cos(heading) * (left + right) * 0.5 * seconds;
    z -= Math.sin(heading) * (left + right) * 0.5 * seconds;
    shoulder = toward(shoulder, !!pins.D9);
    elbow = toward(elbow, !!pins.D10);
  }
  return { pins: stateAt(program, end).pins, x, z, heading, shoulder, elbow };
}
