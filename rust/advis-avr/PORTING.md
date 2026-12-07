# advis-avr: port of the avr8js ATmega328P emulation (as avrCore wires it) to Rust/WebAssembly

Status: phases 1 and 2 done. CPU core, interrupts, clock events, timers 0-2, GPIO ports D/B, USART0 TX, all behaviour-exact against avr8js.
Wired into the worker behind an explicit, default-OFF switch (see Integration).
Source of truth is avr8js 0.21.1 (`node_modules/avr8js/dist/esm/cpu/{instruction,cpu,interrupt}.js`), not the datasheet.

## Item correspondence

| avr8js | Rust |
| --- | --- |
| `avrInstruction(cpu)` | `Cpu::step` (`src/lib.rs`) |
| the `if / else if` decode chain | `decode::decode` (literal, same order) evaluated once per opcode into a 65537-entry table; `step` does one indexed load + `match` |
| `cpu.data` (Uint8Array, 8192 + 0x100) | `Cpu::data: Box<[u8; 8448]>`; registers, SREG (95), SP (93/94) live in it like in avr8js |
| `cpu.progMem` / `progBytes` | `prog: Vec<u16>` / `prog_byte` (little-endian view) |
| `cpu.pc`, `cpu.cycles` | `pc: i32` (may be negative, or `PC_NAN`), `cycles: u64` |
| `cpu.readData/writeData` | `rd/wr`, no hooks yet (phase 2) |
| `isTwoWordInstruction` | `decode::is_two_word` |

## Exact-behaviour decisions (parity contract)

- All arithmetic is `i32` mirroring JS int32 semantics; SREG expressions are copied term for term, including avr8js
  quirks: the H flag of SUB/SBC/CP/NEG/SBIW etc. uses `1 & (...)` (bit 0, not bit 3), NEG's V flag tests `128 === R`
  (never true), FMULSU sets Z when the result is NON-zero, SBC/SBCI/CPC use the pre-instruction SREG for Z, `DEC` on 0
  stores 0xff with Z clear, SBR is really ORI, no extra cycle for CBI (SBI has one).
- `pc = (pc + 1) % progMem.length` uses JS remainder: a branch below 0 leaves a NEGATIVE pc, whose fetch is `undefined`
  (matches no opcode) and which walks up to 0 one instruction at a time. `Op::Undef` models this (also for BREAK and every
  opcode avr8js does not decode).
- Typed-array semantics: reads outside data (`>= 8448` or negative) give 0, writes there are ignored; byte stores truncate
  (`as u8`), 16-bit stores wrap. LPM/ELPM outside flash read 0.
- RET/RETI with the stack pointer so high that `data[i]` is outside data makes JS compute `NaN`: `pc` becomes `PC_NAN`
  (`i32::MIN`) and stays there, executing nothing but `cycles++`.
- 22-bit PC mode (flash > 128 KiB) is not ported: `Cpu::new` rejects programs over 65536 words. The ATmega328P has 16384.
- Known out-of-scope edge: LDS/STS in the very last flash word (the JS reads `progMem[length]` = `undefined`); the Rust
  treats the address as out of range. The harness never generates it.
- `WDR`, `SLEEP`, `SPM` are no-ops as in avr8js (no watchdog attached).

## Phase 2: peripherals (src/periph.rs)

| avr8js | Rust (`periph.rs`) |
| --- | --- |
| `cpu.pendingInterrupts / nextInterrupt / maxInterrupt`, `setInterruptFlag`, `updateInterruptEnable`, `queueInterrupt`, `clearInterrupt`, `clearInterruptByFlag` | `Periph::{irqs, pending, next_irq, max_irq}` and the same-named `Cpu` methods. Interrupt objects are an `Irq` table (timers 0-2 OVF/OCFA/OCFB, USART RXC/UDRE/TXC, INT0/INT1, PCINT0/PCINT2, plus the two `constant: true` objects `checkExternalInterrupts` queues) addressed by index, so identity-dependent behaviour (INT0/INT1 `constant` mutated in `toggleInterrupt`) is kept |
| clock-event linked list + `addClockEvent/updateClockEvent/clearClockEvent` | `Periph::events: Vec<(cycle, EventKind)>` sorted, inserted before the first event that is not strictly earlier; `EventKind::{Timer(n), UsartTx}`; `next_event` caches the head cycle |
| `cpu.tick()` | `Cpu::tick`: at most one due clock event, then the lowest pending interrupt if SREG.I (`take_interrupt` = `avrInterrupt`) |
| `readHooks / writeHooks` | `flags[256]` (HOOK_READ/HOOK_WRITE per I/O address) checked inline for addresses < 256; the cold `read_hook` / `write_hook` dispatch on the address. A hook returning truthy (store handled) is `true`, falsy (value is then stored) is `false` |
| `AVRTimer` (timer0Config/timer1Config/timer2Config) | `Timer` + `TCFG`, `timer_count`, `phase_pwm_count`, `timer_updated`, `update_wgm_config`, `check_force_compare`, `update_comp_pin`, the WGM tables |
| `AVRIOPort` D and B (`portDConfig`, `portBConfig`), INT0/INT1, PCINT0/PCINT2 | `Port`, `write_gpio`, `update_pin_register`, `toggle_interrupt`, `check_external_interrupts`, `timer_override_pin`; the avrCore `watch` listener is inlined in `write_gpio` (`record_pin_change`) |
| `AVRUSART(cpu, usart0Config, 16 MHz)` | USART hooks in `write_hook`/`read_hook`, `usart_write_udr`, `cycles_per_char` |
| avrCore listeners / `onByteTransmit` / limits | `Recorder`: pin changes as (f64 ms, u16 mask), serial lines as (f64 ms, text bytes), `MAX_PIN_EVENTS` (4,000,000), `MAX_SERIAL_LINES` (500), `MAX_SERIAL_LINE_CHARS` (200), `MAX_EMULATED_MS` (60,000) enforced in Rust with identical truncation: once the cap is hit `truncated` stops the run loop after the current instruction exactly as `runTo` does, and `done` follows avrCore's `take()` |
| `runTo(timeMs)` | `Cpu::run_to_ms` (same clamp and `cycles < target` test; `target.ceil()` makes the integer compare identical) |

### Quirks kept (peripherals)

- `TIFR` write hook stores the raw value, so writing 0 to a flag bit also clears it (avr8js does not implement write-1-to-clear
  by masking); the pending-interrupt entry is only cleared for bits written 1.
- `PCMSK` hooks call `updateInterruptEnable(PCINT, value)` with the PCMSK value (not PCICR); there is no PCICR hook.
- `EIFR` ("flag") writes do not store into data; `PCIFR` writes never store (flag clearing only).
- `UCSRB` write: `setInterruptFlag(UDRE)` on TXEN rising uses the OLD enable bits (data[UCSRB] is stored after).
- `UCSRA` write keeps only U2X and MPCM, so it clears UDRE/TXC bits in data (pending interrupts are cleared by `clearInterruptByFlag` for TXC only).
- Timer0/2 `TCCRB` writes run `checkForceCompare` BEFORE `updateWGMConfig` (so FOC acts with the previous mode) and mask FOCA/FOCB
  out of the stored value; timer1 FOC bits come from `TCCRC` writes (stored unmasked). `compToOverride(0)` is `Enable`, so a
  FOC with COM = 0 re-enables the pin override.
- The phase-correct counter captures `ocrA/ocrB/TOP/MAX/tcntUpdated` once before its loop; `TOP` in `count()` is evaluated before
  `phasePwmCount` (which may change OCR at TOP); `value & MAX` truncates to int32 first.
- `count()`'s reschedule/`updateDivider` handling, the `external` clock path (INT-like callbacks from `updatePinRegister` with
  re-entrancy into `timerOverridePin`), and ELPM/`rampz` quirks from phase 1 are unchanged.
- A NaN `pc` is pushed as 0 when an interrupt is taken (JS `NaN & 0xff`), which also un-sticks the CPU.
- `XCH`, `PUSH`, `POP`, CALL/RCALL/ICALL/EICALL stack traffic and the interrupt push use RAW data access (no hooks), exactly as
  avr8js; `IN/OUT/LD/ST/LDS/STS/CBI/SBI/SBIC/SBIS/LAC/LAS/LAT` go through the hooks (SBI/CBI pass their bit mask, which only the PIN hook uses).
- Out of scope (as in avrCore): receiving (RXC is wired but nothing feeds the receiver; UDR reads return 0), ADC, SPI, TWI, EEPROM,
  watchdog, port C, the 16-bit timer input capture (no ICP source) and OCRC (timers have none).

### Interfaces added for the host (`src/wasm.rs`)

`advis_avr_new_uno`, `advis_avr_run_to_ms`, `advis_avr_step_tick`, `advis_avr_time_ms`, `advis_avr_done`, `advis_avr_truncated`,
`advis_avr_pin_len/pin_times/pin_masks` (f64 ms / u16 mask), `advis_avr_lines_len/lines` (records: f64 ms, u16 length, bytes),
`advis_avr_drain`, and `advis_avr_debug` (flattened internal state for the lockstep harness only). The pointers returned are into the
Rust vectors: copy them out before the next run or drain.

## Integration (default OFF)

- `src/electronics/avrRust.ts`: `createRustEmulator(wasm, program)` with the shape of avrCore's `createEmulator` (`runTo/take/timeMs`).
  `avrCore.createRunner` and `runChunked` take an optional factory (default `createEmulator`).
- `src/electronics/avr.ts`: `ADVIS_AVR_ENGINE: 'js' | 'rust'` read once from `localStorage['advis_avr_engine']` (default `'js'`), posted with the
  program. `avr.worker.ts` only loads the wasm (`import wasmUrl from '.../advis_avr.wasm?url'`, fetched lazily) when `engine === 'rust'`; if
  the fetch, compile or CPU creation fails it uses avr8js for that program and logs one console warning. With the flag unset nothing changes.
- Build: `npm run build:avr-wasm` (in `dev` and `build`, after the drape wasm). The wasm is emitted into `dist/assets` by the `?url` import and
  is therefore in `precache-manifest.json` through the existing `assets/*.wasm` rule in `vite.config.ts` (verified in a real build).

## Verification (commands and real results)

Toolchain: `rust-toolchain.toml` pins Rust 1.100.1 (with clippy, rustfmt and the wasm32 target), matching CI and `scripts/vercel-install.sh`.

All from `/home/user/ADVIS-NCSC`; cargo 1.97.0, node 22.23.5.

- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` (also `--target wasm32-unknown-unknown`), `cargo test` (11 passed),
  `cargo build --release --target wasm32-unknown-unknown`.
- `node scripts/test-avr-rust-parity.mjs --parity-only` (phase 1, bare CPU).
- `node scripts/test-avr-rust-peripherals-parity.mjs` (the full Uno, lockstep): see the numbers in the audit report; includes
  per-peripheral and per-WGM/prescaler coverage.
- `node scripts/test-avr-engine-parity.mjs` (batch-for-batch equality of the two engines through avrCore's chunk loop and `createRunner`).
- Mutation sensitivity (temporary bugs in `periph.rs`, reverted): prescaler `>=` to `>`; event insertion `>=` to `>`; frame symbols without the
  start bit (wrong UDRE timing); timer event scheduled without reschedule; external-clock edge inverted; `timerUpdated` overflow `>=`;
  interrupt entry 3 cycles instead of 2; timer modulo `top + 2`; phase-correct direction flipped; all detected. Equivalent mutant (not detectable): setting TXC
  before UDRE (both flags end up set and queued by address). Not reachable in lockstep: `MAX_PIN_EVENTS` boundary, covered by the RAPID cap case in the engine test.
- `node scripts/bench-avr-engine.mjs`, `node scripts/bench-avr-engine-browser.mjs`: see the audit report.

## Results (this machine: 4 cores, node 22.23.5, Chromium 1243 headless)

Lockstep (peripherals): 4,130,000 instructions (BLINK, SERIAL, RAPID + 800 random programs, seed 20260608), 0 mismatches; second seed (777, 600
programs) 1,560,000 instructions, 0 mismatches; every WGM (timer0/2: 0-7, timer1: 0-15) and every prescaler selection 1-7 exercised while running.
Phase 1 CPU lockstep: 3,405,192 instructions, 0 mismatches. Engine batches: 14 programs / 627 batches equal (`--full`, BLINK and SERIAL to 60 s).

Time to emulate (p50 / p95 ms, 30 iterations each, warm-up excluded; reduction = 1 - rust/js):

| Where | Program | avr8js p50 / p95 | Rust p50 / p95 | reduction p50 / p95 |
| --- | --- | --- | --- | --- |
| node, createRunner loop | BLINK 60 s | 20382 / 21884 | 4927 / 5741 | 75.8% / 73.8% |
| node | SERIAL 60 s | 11957 / 12630 | 2407 / 2643 | 79.9% / 79.1% |
| node | RAPID to the 4M pin cap | 893 / 1219 | 152 / 249 | 83.0% / 79.6% |
| Chromium, real Worker (`loadHex`) | BLINK 60 s | 15130 / 16323 | 6236 / 6626 | 58.8% / 59.4% |
| Chromium | SERIAL 60 s | 9457 / 10694 | 3902 / 4340 | 58.7% / 59.4% |
| Chromium | RAPID | 527 / 685 | 196 / 246 | 62.8% / 64.1% |
