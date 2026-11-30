/**
 * Emulates an Arduino Uno's ATmega328P running a compiled sketch (Intel HEX), using avr8js.
 * Compile in the Arduino IDE (Sketch > Export Compiled Binary) and load the .hex file; nothing is sent
 * anywhere. Emulated: the CPU, timers 0 to 2, digital outputs on pins 0 to 13 and serial output.
 * Not emulated: inputs, ADC, interrupts from pins, I2C, SPI and EEPROM.
 */
import {
  AVRIOPort, AVRTimer, AVRUSART, CPU, PinState, avrInstruction,
  portBConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config,
} from 'avr8js';
import type { PinStates } from './Sequencer';
import type { CompiledProgram } from './sketch';

const CLOCK_HZ = 16_000_000;
const FLASH_BYTES = 32 * 1024;
export const MAX_HEX_CHARS = 200_000;
export const MAX_EMULATED_MS = 60_000;

function parseHex(text: string): Uint16Array {
  if (text.length > MAX_HEX_CHARS) throw new Error('The HEX file is too large.');
  const flash = new Uint8Array(FLASH_BYTES);
  let loaded = 0;
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (!/^:([0-9a-f]{2}){5,}$/i.test(line)) throw new Error('This is not an Intel HEX file.');
    const bytes = line.slice(1).match(/../g)!.map((b) => parseInt(b, 16));
    const [length, high, low, type] = bytes;
    if (bytes.length !== length + 5 || bytes.reduce((a, b) => a + b, 0) % 256 !== 0) throw new Error('A HEX line has a bad length or checksum.');
    if (type === 1) break;
    if (type !== 0) continue;
    const address = (high << 8) | low;
    if (address + length > FLASH_BYTES) throw new Error('The program does not fit in the Uno\'s 32 KB of flash.');
    flash.set(bytes.slice(4, 4 + length), address);
    loaded += length;
  }
  if (!loaded) throw new Error('The HEX file contains no program.');
  return new Uint16Array(flash.buffer);
}

export function loadHex(text: string): CompiledProgram {
  let program: Uint16Array;
  try {
    program = parseHex(text);
  } catch (error) {
    return { error: (error as Error).message };
  }
  const cpu = new CPU(program);
  for (const config of [timer0Config, timer1Config, timer2Config]) new AVRTimer(cpu, config);
  const portD = new AVRIOPort(cpu, portDConfig);
  const portB = new AVRIOPort(cpu, portBConfig);
  const usart = new AVRUSART(cpu, usart0Config, CLOCK_HZ);
  const now = () => (cpu.cycles / CLOCK_HZ) * 1000;

  // The emulation only moves forward, so pin changes and serial lines are recorded for earlier reads.
  const events: Array<{ t: number; pins: PinStates }> = [];
  const lines: Array<{ t: number; text: string }> = [];
  let pins: PinStates = {};
  let partial = '';
  const watch = (port: AVRIOPort, first: number, count: number) => port.addListener(() => {
    const next = { ...pins };
    for (let bit = 0; bit < count; bit++) next[`D${first + bit}`] = port.pinState(bit) === PinState.High;
    if (Object.keys(next).every((key) => next[key] === pins[key])) return;
    pins = next;
    events.push({ t: now(), pins });
  });
  watch(portD, 0, 8);
  watch(portB, 8, 6);
  usart.onByteTransmit = (byte) => {
    if (byte === 10) {
      if (lines.length < 500) lines.push({ t: now(), text: partial });
      partial = '';
    } else if (byte !== 13 && partial.length < 200) partial += String.fromCharCode(byte);
  };

  const runTo = (timeMs: number) => {
    const target = (Math.min(MAX_EMULATED_MS, Math.max(0, timeMs)) / 1000) * CLOCK_HZ;
    while (cpu.cycles < target) {
      avrInstruction(cpu);
      cpu.tick();
    }
  };

  return {
    error: null,
    limitMs: MAX_EMULATED_MS,
    pinsAt: (timeMs) => {
      runTo(timeMs);
      let low = 0, high = events.length;
      while (low < high) { const middle = (low + high) >> 1; if (events[middle].t <= timeMs) low = middle + 1; else high = middle; }
      return low ? events[low - 1].pins : {};
    },
    serialAt: (timeMs) => {
      runTo(timeMs);
      return lines.filter((line) => line.t <= timeMs).map((line) => line.text);
    },
  };
}
