/**
 * Runs a safe subset of Arduino C++ in simulated time, without eval and without a compiler.
 * Supported: #define constants, int/long/bool/byte/unsigned/const variables and 1-D int arrays,
 * void/int/bool functions, if/else, for, while, return, integer arithmetic and logic,
 * pinMode, digitalWrite, digitalRead, delay, millis and Serial.begin/print/println.
 * Not supported (reported as errors): floats, other libraries, analog I/O, interrupts, pointers, classes.
 * It is not an AVR emulator: timing and integer widths differ from real hardware.
 */
import { parseProgramText, stateAt, type PinStates } from './Sequencer';

export const SKETCH_LIMITS = { maxChars: 8192, maxOps: 200_000, maxMs: 60_000, maxCallDepth: 32, maxSerialLines: 500, maxArray: 64, maxNesting: 40 } as const;

/**
 * Present only on programs computed off the main thread (a .hex on the emulated chip). Reads past the
 * frontier return the state at the frontier, so callers check isReady(t) and show a pending state first.
 */
export interface ProgramProgress {
  frontierMs: () => number;
  isReady: (timeMs: number) => boolean;
  subscribe: (listener: () => void) => () => void;
}

export type CompiledProgram =
  | { error: string }
  | {
    error: null; pinsAt: (timeMs: number) => PinStates; serialAt: (timeMs: number) => string[]; limitMs: number | null;
    progress?: ProgramProgress;
    /** Stops background work when the program is replaced or its screen closes. */
    dispose?: () => void;
  };

class SketchError extends Error {}
const fail = (line: number, message: string): never => { throw new SketchError(`Line ${line}: ${message}`); };

interface Token { text: string; line: number; kind: 'num' | 'id' | 'str' | 'op' | 'end' }

function tokenize(source: string): Token[] {
  const defines = new Map<string, Token[]>();
  const pattern = /(\s+)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\d+)|([A-Za-z_]\w*)|("(?:[^"\\\n]|\\.)*")|(\+\+|--|\+=|-=|\*=|\/=|==|!=|<=|>=|&&|\|\||[-+*/%<>=!(){}[\];,.])/y;
  const out: Token[] = [];
  let line = 1;
  const lex = (text: string, push: (token: Token) => void) => {
    let at = 0;
    while (at < text.length) {
      pattern.lastIndex = at;
      const m = pattern.exec(text);
      if (!m) fail(line, `unsupported character "${text[at]}".`);
      const [whole, space, comment, num, id, str, op] = m!;
      if (num) push({ text: num, line, kind: 'num' });
      else if (id) push({ text: id, line, kind: 'id' });
      else if (str) push({ text: str, line, kind: 'str' });
      else if (op) push({ text: op, line, kind: 'op' });
      if (space || comment) line += whole.split('\n').length - 1;
      at += whole.length;
    }
  };
  const body = source.replace(/\r/g, '').split('\n').map((raw) => {
    const define = /^\s*#\s*define\s+([A-Za-z_]\w*)\s+(.+?)\s*(?:\/\/.*)?$/.exec(raw);
    if (!define) return raw;
    const tokens: Token[] = [];
    lex(define[2], (t) => tokens.push(t));
    defines.set(define[1], tokens);
    return '';
  }).join('\n');
  line = 1;
  lex(body, (token) => {
    const replacement = token.kind === 'id' ? defines.get(token.text) : undefined;
    if (replacement) out.push(...replacement.map((t) => ({ ...t, line: token.line })));
    else out.push(token);
  });
  out.push({ text: '<end>', line, kind: 'end' });
  return out;
}

type Value = number | number[];
type Expr = (env: Env) => number;
/** A statement returns undefined to continue, or the value of a return. */
type Stmt = (env: Env) => number | undefined;
interface Fn { params: string[]; body: Stmt; line: number }
interface Env { scopes: Array<Map<string, Value>>; depth: number }

const TYPES = new Set(['void', 'int', 'long', 'bool', 'boolean', 'byte', 'unsigned', 'const', 'static']);
const CONSTANTS = new Map<string, number>([['HIGH', 1], ['LOW', 0], ['OUTPUT', 1], ['INPUT', 0], ['INPUT_PULLUP', 2], ['LED_BUILTIN', 13], ['true', 1], ['false', 0]]);
const PRECEDENCE: string[][] = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];

class Halt {}

class Machine {
  time = 0;
  ops = 0;
  pins: PinStates = {};
  events: Array<{ t: number; pins: PinStates }> = [];
  serial: Array<{ t: number; text: string }> = [];
  private partial = '';
  tick(line: number) {
    if (++this.ops > SKETCH_LIMITS.maxOps) fail(line, 'the sketch ran too long without reaching the time limit (check for a loop without delay).');
  }
  write(pin: number, high: boolean) {
    this.pins = { ...this.pins, [`D${pin}`]: high };
    const last = this.events[this.events.length - 1];
    if (last && last.t === this.time) last.pins = this.pins;
    else this.events.push({ t: this.time, pins: this.pins });
  }
  delay(ms: number) {
    this.time += ms;
    if (this.time > SKETCH_LIMITS.maxMs) throw new Halt();
  }
  print(text: string, newline: boolean) {
    this.partial = (this.partial + text).slice(0, 200);
    if (newline) {
      if (this.serial.length < SKETCH_LIMITS.maxSerialLines) this.serial.push({ t: this.time, text: this.partial });
      this.partial = '';
    }
  }
}

function parse(tokens: Token[], machine: Machine) {
  let at = 0;
  let nesting = 0;
  const peek = (offset = 0) => tokens[at + offset];
  const next = () => tokens[at++];
  const is = (text: string) => peek().text === text;
  const eat = (text: string) => (is(text) ? (at++, true) : false);
  const expect = (text: string) => { if (!eat(text)) fail(peek().line, `expected "${text}" but found "${peek().text}".`); };
  const name = () => { const t = next(); if (t.kind !== 'id') fail(t.line, `expected a name but found "${t.text}".`); return t.text; };
  const deeper = <T>(build: () => T): T => {
    if (++nesting > SKETCH_LIMITS.maxNesting) fail(peek().line, 'the code is nested too deeply.');
    const result = build();
    nesting--;
    return result;
  };

  const functions = new Map<string, Fn>();
  const globals = new Map<string, Value>();

  const lookup = (env: Env, id: string, line: number): Map<string, Value> => {
    for (let i = env.scopes.length - 1; i >= 0; i--) if (env.scopes[i].has(id)) return env.scopes[i];
    return fail(line, `"${id}" is not declared.`);
  };
  const element = (value: Value, index: number, line: number, id: string): number[] => {
    if (!Array.isArray(value)) fail(line, `"${id}" is not an array.`);
    if (index < 0 || index >= (value as number[]).length) fail(line, `array index ${index} is outside "${id}".`);
    return value as number[];
  };
  const pinNumber = (value: number, line: number) => (value >= 0 && value <= 13 ? value : fail(line, `pin ${value} does not exist; use digital pins 0 to 13.`));

  function call(id: string, args: Expr[], line: number): Expr {
    const builtin: Record<string, [number, (values: number[]) => number]> = {
      pinMode: [2, ([pin]) => (pinNumber(pin, line), 0)],
      digitalWrite: [2, ([pin, value]) => (machine.write(pinNumber(pin, line), value !== 0), 0)],
      digitalRead: [1, ([pin]) => (machine.pins[`D${pinNumber(pin, line)}`] ? 1 : 0)],
      delay: [1, ([ms]) => (ms >= 0 ? (machine.delay(ms), 0) : fail(line, 'delay cannot be negative.'))],
      millis: [0, () => machine.time],
    };
    if (Object.prototype.hasOwnProperty.call(builtin, id)) {
      const [arity, run] = builtin[id];
      if (args.length !== arity) fail(line, `${id} takes ${arity} argument(s).`);
      return (env) => { machine.tick(line); return run(args.map((a) => a(env))); };
    }
    return (env) => {
      machine.tick(line);
      const fn = functions.get(id) ?? fail(line, `"${id}" is not a supported function.`);
      if (fn.params.length !== args.length) fail(line, `${id} takes ${fn.params.length} argument(s).`);
      if (env.depth >= SKETCH_LIMITS.maxCallDepth) fail(line, 'function calls are nested too deep.');
      const locals = new Map<string, Value>(fn.params.map((p, i) => [p, args[i](env)]));
      return fn.body({ scopes: [globals, locals], depth: env.depth + 1 }) ?? 0;
    };
  }

  function primary(): Expr {
    const t = next();
    const { line } = t;
    if (t.kind === 'num') { const v = Number(t.text); return () => v; }
    if (t.text === '(') { const inner = expression(); expect(')'); return inner; }
    if (t.text === '!') { const v = deeper(primary); return (env) => (v(env) ? 0 : 1); }
    if (t.text === '-') { const v = deeper(primary); return (env) => -v(env); }
    if (t.kind !== 'id') return fail(line, `unexpected "${t.text}".`);
    if (eat('(')) {
      const args: Expr[] = [];
      if (!eat(')')) { do args.push(expression()); while (eat(',')); expect(')'); }
      return call(t.text, args, line);
    }
    if (eat('[')) {
      const index = expression();
      expect(']');
      return (env) => { const i = index(env); return element(lookup(env, t.text, line).get(t.text)!, i, line, t.text)[i]; };
    }
    const constant = CONSTANTS.get(t.text);
    if (constant !== undefined) return () => constant;
    return (env) => {
      const value = lookup(env, t.text, line).get(t.text)!;
      return typeof value === 'number' ? value : fail(line, `"${t.text}" is an array; add an index.`);
    };
  }

  function binary(level: number): Expr {
    if (level === PRECEDENCE.length) return primary();
    let left = binary(level + 1);
    while (PRECEDENCE[level].includes(peek().text)) {
      const op = next();
      const a = left;
      const b = binary(level + 1);
      const apply = (x: number, y: number): number => {
        switch (op.text) {
          case '==': return +(x === y); case '!=': return +(x !== y);
          case '<': return +(x < y); case '>': return +(x > y); case '<=': return +(x <= y); case '>=': return +(x >= y);
          case '+': return x + y; case '-': return x - y; case '*': return x * y;
          default: return y === 0 ? fail(op.line, 'division by zero.') : op.text === '/' ? Math.trunc(x / y) : x % y;
        }
      };
      if (op.text === '||') left = (env) => +(!!a(env) || !!b(env));
      else if (op.text === '&&') left = (env) => +(!!a(env) && !!b(env));
      else left = (env) => apply(a(env), b(env)) | 0;
    }
    return left;
  }
  const expression = (): Expr => deeper(() => binary(0));

  /** An assignment, ++/--, declaration or call, without the trailing semicolon. */
  function simple(): Stmt {
    const { line } = peek();
    if (peek().kind === 'id' && TYPES.has(peek().text)) {
      while (TYPES.has(peek().text)) next();
      const declarations: Stmt[] = [];
      do declarations.push(declarator(name(), line)); while (eat(','));
      return (env) => { declarations.forEach((d) => d(env)); return undefined; };
    }
    if (is('Serial')) {
      next(); expect('.');
      const method = name();
      expect('(');
      if (method === 'begin') { expression(); expect(')'); return () => undefined; }
      if (method !== 'print' && method !== 'println') fail(line, `Serial.${method} is not supported.`);
      let text: (env: Env) => string = () => '';
      if (peek().kind === 'str') {
        const literal = next().text.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' || c === 't' ? ' ' : c));
        text = () => literal;
      } else if (!is(')')) { const value = expression(); text = (env) => String(value(env)); }
      expect(')');
      return (env) => { machine.tick(line); machine.print(text(env), method === 'println'); return undefined; };
    }
    if (is('++') || is('--')) {
      const op = next().text;
      return assign(name(), undefined, op === '++' ? '+=' : '-=', () => 1, line);
    }
    if (peek().kind === 'id') {
      const start = at;
      const id = name();
      let index: Expr | undefined;
      if (eat('[')) { index = expression(); expect(']'); }
      if (['=', '+=', '-=', '*=', '/='].includes(peek().text)) {
        const op = next().text;
        return assign(id, index, op, expression(), line);
      }
      if (is('++') || is('--')) return assign(id, index, next().text === '++' ? '+=' : '-=', () => 1, line);
      at = start;
    }
    const value = expression();
    return (env) => { value(env); return undefined; };
  }

  function declarator(id: string, line: number): Stmt {
    if (eat('[')) {
      const size = is(']') ? undefined : expression();
      expect(']');
      const items: Expr[] = [];
      if (eat('=')) { expect('{'); if (!eat('}')) { do items.push(expression()); while (eat(',')); expect('}'); } }
      return (env) => {
        const length = size ? size(env) : items.length;
        if (length < 1 || length > SKETCH_LIMITS.maxArray || items.length > length) fail(line, `array "${id}" needs 1 to ${SKETCH_LIMITS.maxArray} elements.`);
        env.scopes[env.scopes.length - 1].set(id, Array.from({ length }, (_, i) => (items[i] ? items[i](env) : 0)));
        return undefined;
      };
    }
    const initial = eat('=') ? expression() : undefined;
    return (env) => { env.scopes[env.scopes.length - 1].set(id, initial ? initial(env) : 0); return undefined; };
  }

  function assign(id: string, index: Expr | undefined, op: string, value: Expr, line: number): Stmt {
    return (env) => {
      machine.tick(line);
      const scope = lookup(env, id, line);
      const i = index ? index(env) : 0;
      const array = index ? element(scope.get(id)!, i, line, id) : undefined;
      const old = array ? array[i] : scope.get(id);
      if (typeof old !== 'number') fail(line, `"${id}" is an array; add an index.`);
      const x = old as number;
      const y = value(env);
      if (op === '/=' && y === 0) fail(line, 'division by zero.');
      const result = (op === '=' ? y : op === '+=' ? x + y : op === '-=' ? x - y : op === '*=' ? x * y : Math.trunc(x / y)) | 0;
      if (array) array[i] = result; else scope.set(id, result);
      return undefined;
    };
  }

  const scoped = (env: Env, run: (inner: Env) => number | undefined) => run({ scopes: [...env.scopes, new Map()], depth: env.depth });

  function block(): Stmt {
    expect('{');
    const body: Stmt[] = [];
    while (!eat('}')) body.push(statement());
    return (env) => scoped(env, (inner) => {
      for (const s of body) { const result = s(inner); if (result !== undefined) return result; }
      return undefined;
    });
  }

  function statement(): Stmt {
    return deeper(() => {
      const { line, text } = peek();
      if (text === '{') return block();
      if (eat(';')) return () => undefined;
      if (eat('if')) {
        expect('('); const test = expression(); expect(')');
        const then = statement();
        const other = eat('else') ? statement() : undefined;
        return (env: Env) => { machine.tick(line); return scoped(env, (inner) => (test(inner) ? then(inner) : other?.(inner))); };
      }
      if (text === 'while' || text === 'for') {
        next(); expect('(');
        let init: Stmt | undefined, test: Expr | undefined, step: Stmt | undefined;
        if (text === 'for') {
          if (!is(';')) init = simple();
          expect(';');
          if (!is(';')) test = expression();
          expect(';');
          if (!is(')')) step = simple();
        } else test = expression();
        expect(')');
        const body = statement();
        return (env: Env) => scoped(env, (inner) => {
          init?.(inner);
          for (;;) {
            machine.tick(line);
            if (test && !test(inner)) return undefined;
            const result = scoped(inner, body);
            if (result !== undefined) return result;
            step?.(inner);
          }
        });
      }
      if (eat('return')) {
        const value = is(';') ? undefined : expression();
        expect(';');
        return (env: Env) => (value ? value(env) : 0);
      }
      const s = simple();
      expect(';');
      return s;
    });
  }

  const globalInit: Stmt[] = [];
  while (peek().kind !== 'end') {
    const { line } = peek();
    if (!TYPES.has(peek().text)) fail(line, `expected a declaration but found "${peek().text}".`);
    let offset = 0;
    while (TYPES.has(peek(offset).text)) offset++;
    if (peek(offset + 1).text === '(') {
      at += offset;
      const id = name();
      expect('(');
      const params: string[] = [];
      if (!eat(')')) {
        do { while (TYPES.has(peek().text)) next(); if (!is(')')) params.push(name()); } while (eat(','));
        expect(')');
      }
      functions.set(id, { params, body: block(), line });
    } else {
      globalInit.push(simple());
      expect(';');
    }
  }
  return { functions, globals, globalInit, call };
}

function runSketch(source: string): CompiledProgram {
  const machine = new Machine();
  let limitMs: number | null = null;
  try {
    const { functions, globals, globalInit, call } = parse(tokenize(source), machine);
    for (const required of ['setup', 'loop']) if (!functions.has(required)) return { error: `The sketch needs a void ${required}() function.` };
    const env: Env = { scopes: [globals], depth: 0 };
    try {
      globalInit.forEach((s) => s(env));
      call('setup', [], functions.get('setup')!.line)(env);
      for (;;) {
        const before = machine.time;
        call('loop', [], functions.get('loop')!.line)(env);
        // A loop() that never waits would repeat forever at one instant; its state is already settled.
        if (machine.time === before) break;
      }
    } catch (error) {
      if (error instanceof Halt) limitMs = SKETCH_LIMITS.maxMs;
      // Long-running sketches with short delays stop here; what already ran is still valid.
      else if (error instanceof SketchError && /ran too long/.test(error.message) && machine.time >= 1000) limitMs = machine.time;
      else throw error;
    }
  } catch (error) {
    if (error instanceof SketchError) return { error: error.message };
    return { error: 'This sketch could not be run.' };
  }
  const { events, serial } = machine;
  return {
    error: null,
    limitMs,
    pinsAt: (timeMs) => {
      let low = 0, high = events.length;
      while (low < high) { const middle = (low + high) >> 1; if (events[middle].t <= timeMs) low = middle + 1; else high = middle; }
      return low ? events[low - 1].pins : {};
    },
    serialAt: (timeMs) => serial.filter((line) => line.t <= timeMs).map((line) => line.text),
  };
}

/** Accepts either an Arduino-style sketch or the small step language. */
export function compileProgram(source: string): CompiledProgram {
  if (source.length > SKETCH_LIMITS.maxChars) return { error: `Programs can be at most ${SKETCH_LIMITS.maxChars} characters.` };
  if (/\bvoid\s+(setup|loop)\b|\bsetup\s*\(|[{;]/.test(source)) return runSketch(source);
  const parsed = parseProgramText(source);
  if (!parsed.program) return { error: parsed.error ?? 'Invalid program.' };
  const program = parsed.program;
  return { error: null, limitMs: null, serialAt: () => [], pinsAt: (timeMs) => stateAt(program, timeMs).pins };
}
