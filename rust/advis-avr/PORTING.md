# advis-avr: port of the avr8js CPU core to Rust/WebAssembly

Status: PHASE 1 only (CPU core + differential harness + speed gate). No peripherals yet. Not wired into the app.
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

## Boundary (raw C ABI, no wasm-bindgen)

`src/wasm.rs` holds every `unsafe` (all with SAFETY comments); the rest of the crate is `#![deny(unsafe_code)]`.
Exports: `advis_alloc/advis_dealloc`, `advis_avr_new(prog, words)`, `advis_avr_free`, `advis_avr_data` (pointer to the 8448-byte
data space the host reads/writes in place), `advis_avr_data_len`, `advis_avr_step(cpu, n)`, `advis_avr_run_until(cpu, target_cycles)`,
`advis_avr_pc/set_pc`, `advis_avr_cycles/set_cycles` (f64).

## Verification

- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (unit tests: decode, BLINK cycle counts,
  quirks, negative/NaN pc, out-of-range memory, shim round trip), `cargo build --release --target wasm32-unknown-unknown`.
- `node scripts/test-avr-rust-parity.mjs` builds the wasm (`scripts/build-avr-wasm.mjs` to `pkg/advis_avr.wasm`, git-ignored),
  single-steps avr8js (`avrInstruction; tick`) and the Rust CPU in lockstep on BLINK, SERIAL and seeded random streams and compares
  pc, cycles and the whole data space after EVERY instruction; then runs the speed gate.
