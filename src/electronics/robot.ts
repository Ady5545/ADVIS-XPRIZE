import type { PinStates } from './Sequencer';
import { clampPlaybackMs } from './playback';

export interface RobotTemplate { id: 'car' | 'drone' | 'arm'; title: string; pinMap: Array<[pin: string, role: string]>; program: string }

export const ROBOT_TEMPLATES: RobotTemplate[] = [
  { id: 'car', title: 'Two-wheel robot car', pinMap: [['D5', 'left motor'], ['D6', 'right motor']],
    program: 'void setup() {\n  pinMode(5, OUTPUT);\n  pinMode(6, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(5, HIGH);\n  digitalWrite(6, HIGH);\n  delay(1500);\n  digitalWrite(6, LOW);\n  delay(600);\n  digitalWrite(5, LOW);\n  delay(300);\n}' },
  { id: 'drone', title: 'Quadcopter motor check', pinMap: [['D3', 'front left'], ['D5', 'front right'], ['D9', 'rear left'], ['D10', 'rear right']],
    program: 'void setup() {\n  pinMode(3, OUTPUT);\n  pinMode(5, OUTPUT);\n  pinMode(9, OUTPUT);\n  pinMode(10, OUTPUT);\n}\n\nvoid loop() {\n  int motors[4] = {3, 5, 9, 10};\n  for (int i = 0; i < 4; i++) {\n    digitalWrite(motors[i], HIGH);\n    delay(500);\n  }\n  delay(1000);\n  for (int i = 0; i < 4; i++) digitalWrite(motors[i], LOW);\n  delay(800);\n}' },
  { id: 'arm', title: 'Two-joint arm', pinMap: [['D9', 'shoulder raise (else lowers)'], ['D10', 'elbow bend (else straightens)']],
    program: 'void setup() {\n  pinMode(9, OUTPUT);\n  pinMode(10, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(9, HIGH);\n  delay(1000);\n  digitalWrite(10, HIGH);\n  delay(1000);\n  digitalWrite(9, LOW);\n  delay(1000);\n  digitalWrite(10, LOW);\n  delay(1000);\n}' },
];

export interface Pose { pins: Record<string, boolean>; x: number; z: number; heading: number; shoulder: number; elbow: number }

const STEP_MS = 50;
export const MAX_ROBOT_MS = 60_000;

/** Illustrative kinematics replayed from time zero, so the same time always gives the same pose. */
export function poseAt(pinsAt: (timeMs: number) => PinStates, timeMs: number): Pose {
  let x = 0, z = 0, heading = 0, shoulder = 0.3, elbow = 0.2;
  const end = clampPlaybackMs(timeMs, MAX_ROBOT_MS);
  for (let t = 0; t < end; t += STEP_MS) {
    const seconds = Math.min(STEP_MS, end - t) / 1000;
    const toward = (angle: number, up: boolean) => Math.max(0, Math.min(1.4, angle + (up ? seconds : -seconds)));
    const pins = pinsAt(t);
    const left = pins.D5 ? 1 : 0;
    const right = pins.D6 ? 1 : 0;
    heading += (right - left) * 1.6 * seconds;
    x += Math.cos(heading) * (left + right) * 0.5 * seconds;
    z -= Math.sin(heading) * (left + right) * 0.5 * seconds;
    shoulder = toward(shoulder, !!pins.D9);
    elbow = toward(elbow, !!pins.D10);
  }
  return { pins: pinsAt(end), x, z, heading, shoulder, elbow };
}
