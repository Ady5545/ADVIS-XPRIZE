//! ATmega328P CPU core: a behaviour-exact port of avr8js 0.21.1 (`cpu/instruction.ts`, `cpu/cpu.ts`).
//! Parity with avr8js is the contract, including its quirks (see PORTING.md): flag formulas are copied
//! expression by expression with JS int32 semantics (`i32` here), and out-of-range reads/writes behave
//! like JS typed arrays (reads give 0, writes are ignored). `Cpu::new` is the bare CPU (I/O space is plain memory);
//! `Cpu::new_uno` attaches avrCore's peripherals (timers 0-2, ports D/B, USART0) with the avr8js interrupt queue
//! and clock events (`periph.rs`).
#![deny(unsafe_code)]

mod decode;
mod periph;
pub use periph::{
    Recorder, CLOCK_HZ, MAX_EMULATED_MS, MAX_PIN_EVENTS, MAX_SERIAL_LINES, MAX_SERIAL_LINE_CHARS,
};
#[allow(unsafe_code)]
pub mod wasm;

use decode::{decode, is_two_word, q_of, Op, UNDEF_INDEX};
use periph::{Periph, HOOK_READ, HOOK_WRITE};
use std::sync::OnceLock;

/// Data space of `new CPU(progMem)` in avr8js: 8192 bytes of SRAM plus 0x100 register/I/O space.
pub const DATA_LEN: usize = 8192 + 0x100;
/// `cpu.pc` after a RET/RETI that read outside data memory: JS computes `NaN` and the CPU is stuck.
pub const PC_NAN: i32 = i32::MIN;
/// Maximum program size in words: avr8js enables 22-bit program counters above 128 KiB; not ported.
pub const MAX_PROG_WORDS: usize = 0x10000;

const SREG: usize = 95;
const SPL: usize = 93;

static TABLE: OnceLock<Vec<Op>> = OnceLock::new();

fn table() -> &'static [Op] {
    TABLE.get_or_init(|| {
        let mut t = Vec::with_capacity(UNDEF_INDEX + 1);
        for opcode in 0..=UNDEF_INDEX as i32 {
            t.push(decode(opcode));
        }
        debug_assert_eq!(t.len(), UNDEF_INDEX + 1);
        t
    })
}

#[inline(always)]
fn bit(c: bool, v: i32) -> i32 {
    if c {
        v
    } else {
        0
    }
}

/// `sreg |= ((sreg >> 2) & 1) ^ ((sreg >> 3) & 1) ? 0x10 : 0` (S = N xor V from the partly built sreg).
#[inline(always)]
fn s_flag(sreg: i32) -> i32 {
    bit((((sreg >> 2) & 1) ^ ((sreg >> 3) & 1)) != 0, 0x10)
}

pub struct Cpu {
    /// Registers (0..32), I/O and SRAM; SREG at 95, SP at 93/94 like avr8js.
    pub data: Box<[u8; DATA_LEN]>,
    prog: Vec<u16>,
    len: i32,
    /// Program counter in words; may be negative (JS `%` keeps the sign) or `PC_NAN`.
    pub pc: i32,
    /// Clock cycle counter.
    pub cycles: u64,
    table: &'static [Op],
    /// Per I/O address (0..256): HOOK_READ / HOOK_WRITE bits; all zero for the bare CPU.
    flags: Box<[u8; 256]>,
    /// Cycle of the earliest clock event (`u64::MAX` when none).
    next_event: u64,
    p: Periph,
}

impl Cpu {
    /// Returns `None` for an empty or oversized (> 128 KiB) program.
    pub fn new(prog: &[u16]) -> Option<Cpu> {
        if prog.is_empty() || prog.len() > MAX_PROG_WORDS {
            return None;
        }
        let mut cpu = Cpu {
            data: Box::new([0; DATA_LEN]),
            prog: prog.to_vec(),
            len: prog.len() as i32,
            pc: 0,
            cycles: 0,
            table: table(),
            flags: Box::new([0; 256]),
            next_event: u64::MAX,
            p: Periph::new(),
        };
        cpu.reset();
        Some(cpu)
    }

    /// avr8js `reset()` without interrupts/clock events: SP = last data byte, pc = 0 (cycles and data kept).
    pub fn reset(&mut self) {
        self.set16(SPL, (DATA_LEN - 1) as i32);
        self.pc = 0;
    }

    #[inline(always)]
    fn get16(&self, a: usize) -> i32 {
        i32::from(u16::from_le_bytes([self.data[a], self.data[a + 1]]))
    }

    #[inline(always)]
    fn set16(&mut self, a: usize, v: i32) {
        let b = (v as u16).to_le_bytes();
        self.data[a] = b[0];
        self.data[a + 1] = b[1];
    }

    /// `cpu.readData(addr)`: hooks apply to I/O addresses >= 32; out of range reads `undefined`, which every use turns into 0.
    #[inline(always)]
    fn rd(&mut self, addr: i32) -> i32 {
        if (addr as u32) < 256 && addr >= 32 && self.flags[addr as usize] & HOOK_READ != 0 {
            return self.read_hook(addr as usize);
        }
        self.rd_raw(addr)
    }

    /// `cpu.data[addr]` read without hooks.
    #[inline(always)]
    fn rd_raw(&self, addr: i32) -> i32 {
        if (addr as u32) < DATA_LEN as u32 {
            i32::from(self.data[addr as usize])
        } else {
            0
        }
    }

    /// `cpu.writeData(addr, value, mask)`: a write hook may consume the store.
    #[inline(always)]
    fn wr_mask(&mut self, addr: i32, v: i32, mask: i32) {
        if (addr as u32) < 256 && self.flags[addr as usize] & HOOK_WRITE != 0 {
            let old = i32::from(self.data[addr as usize]);
            if self.write_hook(addr as usize, v & 0xff, old, mask) {
                return;
            }
        }
        self.wr_raw(addr, v);
    }

    #[inline(always)]
    fn wr(&mut self, addr: i32, v: i32) {
        self.wr_mask(addr, v, 0xff);
    }

    /// `cpu.data[addr] = v` without hooks: out-of-range typed-array writes are ignored.
    #[inline(always)]
    fn wr_raw(&mut self, addr: i32, v: i32) {
        if (addr as u32) < DATA_LEN as u32 {
            self.data[addr as usize] = v as u8;
        }
    }

    /// `cpu.progMem[i]` (JS `undefined` outside the array becomes 0x10000, which matches no opcode).
    #[inline(always)]
    fn prog_at(&self, i: i32) -> i32 {
        if (i as u32) < self.len as u32 {
            i32::from(self.prog[i as usize])
        } else {
            UNDEF_INDEX as i32
        }
    }

    /// `cpu.progBytes[i]` (little endian view of progMem); outside the array it is 0.
    #[inline(always)]
    fn prog_byte(&self, i: i32) -> i32 {
        let w = (i >> 1) as u32;
        if i >= 0 && (w as usize) < self.prog.len() {
            i32::from(self.prog[w as usize].to_le_bytes()[(i & 1) as usize])
        } else {
            0
        }
    }

    /// Logic ops (AND/ANDI/EOR/OR/ORI): store the result and set Z, N, S; V cleared, C and H kept.
    #[inline(always)]
    fn logic(&mut self, dst: usize, res: i32, sreg0: i32) {
        self.data[dst] = res as u8;
        let mut sreg = sreg0 & 0xe1;
        sreg |= bit(res == 0, 2);
        sreg |= bit(128 & res != 0, 4);
        sreg |= s_flag(sreg);
        self.data[SREG] = sreg as u8;
    }

    /// Flags of SUB/SUBI/CP/CPI (`res = val1 - val2` unreduced, as in avr8js).
    #[inline(always)]
    fn sub_flags(&mut self, val1: i32, val2: i32, res: i32, sreg0: i32) {
        let mut sreg = sreg0 & 0xc0;
        sreg |= bit(res == 0, 2);
        sreg |= bit(128 & res != 0, 4);
        sreg |= bit((val1 ^ val2) & (val1 ^ res) & 128 != 0, 8);
        sreg |= s_flag(sreg);
        sreg |= bit(val2 > val1, 1);
        sreg |= bit(
            1 & ((!val1 & val2) | (val2 & res) | (res & !val1)) != 0,
            0x20,
        );
        self.data[SREG] = sreg as u8;
    }

    /// Flags of SBC/SBCI; `sreg0` is the SREG before the instruction (Z only stays set if it was).
    #[inline(always)]
    fn sbc_flags(&mut self, val1: i32, val2: i32, res: i32, sreg0: i32) {
        let mut sreg = (sreg0 & 0xc0)
            | bit(res == 0 && (sreg0 >> 1) & 1 != 0, 2)
            | bit(val2 + (sreg0 & 1) > val1, 1);
        sreg |= bit(128 & res != 0, 4);
        sreg |= bit((val1 ^ val2) & (val1 ^ res) & 128 != 0, 8);
        sreg |= s_flag(sreg);
        sreg |= bit(
            1 & ((!val1 & val2) | (val2 & res) | (res & !val1)) != 0,
            0x20,
        );
        self.data[SREG] = sreg as u8;
    }

    /// Push a 16-bit return address as CALL/RCALL/ICALL do (`size` bytes of stack are reserved).
    #[inline(always)]
    fn push_ret(&mut self, ret: i32, size: i32) {
        let sp = self.get16(SPL);
        self.wr_raw(sp, ret & 255);
        self.wr_raw(sp - 1, (ret >> 8) & 255);
        self.set16(SPL, sp - size);
    }

    /// `pc = (data[i-1] << 8) + data[i] - 1` of RET/RETI, with the NaN case for `i` outside data.
    #[inline(always)]
    fn pop_ret(&mut self) {
        let i = self.get16(SPL) + 2;
        self.set16(SPL, i);
        self.pc = if (i as u32) < DATA_LEN as u32 {
            (i32::from(self.data[(i - 1) as usize]) << 8) + i32::from(self.data[i as usize]) - 1
        } else {
            PC_NAN
        };
    }

    #[inline(always)]
    fn skip(&mut self) {
        let next = self.prog_at(self.pc.wrapping_add(1));
        let size = if is_two_word(next) { 2 } else { 1 };
        self.pc = self.pc.wrapping_add(size);
        self.cycles += size as u64;
    }

    /// Run instructions until `cycles >= target` (avr8js: `while (cpu.cycles < target) { avrInstruction; tick }`).
    /// The bare CPU has nothing to tick, so this is the phase 1 loop for it.
    pub fn run_until(&mut self, target: u64) {
        while self.cycles < target {
            self.step();
            self.tick();
        }
    }

    /// Execute exactly one instruction (`avrInstruction(cpu)`).
    #[inline]
    pub fn step(&mut self) {
        let pc = self.pc;
        let opcode = if (pc as u32) < self.len as u32 {
            i32::from(self.prog[pc as usize])
        } else {
            UNDEF_INDEX as i32
        };
        let o = opcode;
        let d_reg = ((o & 0x1f0) >> 4) as usize;
        let r_reg = ((o & 0xf) | ((o & 0x200) >> 5)) as usize;
        let dh = (((o & 0xf0) >> 4) + 16) as usize;
        let k8 = (o & 0xf) | ((o & 0xf00) >> 4);
        let sreg0 = i32::from(self.data[SREG]);
        match self.table[opcode as usize] {
            Op::Adc => {
                let d = i32::from(self.data[d_reg]);
                let r = i32::from(self.data[r_reg]);
                let sum = d + r + (sreg0 & 1);
                let res = sum & 255;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xc0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit((res ^ r) & (d ^ res) & 128 != 0, 8);
                sreg |= s_flag(sreg);
                sreg |= bit(sum & 256 != 0, 1);
                sreg |= bit(1 & ((d & r) | (r & !res) | (!res & d)) != 0, 0x20);
                self.data[SREG] = sreg as u8;
            }
            Op::Add => {
                let d = i32::from(self.data[d_reg]);
                let r = i32::from(self.data[r_reg]);
                let res = (d + r) & 255;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xc0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit((res ^ r) & (res ^ d) & 128 != 0, 8);
                sreg |= s_flag(sreg);
                sreg |= bit((d + r) & 256 != 0, 1);
                sreg |= bit(1 & ((d & r) | (r & !res) | (!res & d)) != 0, 0x20);
                self.data[SREG] = sreg as u8;
            }
            Op::Adiw => {
                let addr = (2 * ((o & 0x30) >> 4) + 24) as usize;
                let value = self.get16(addr);
                let res = (value + ((o & 0xf) | ((o & 0xc0) >> 2))) & 0xffff;
                self.set16(addr, res);
                let mut sreg = sreg0 & 0xe0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(0x8000 & res != 0, 4);
                sreg |= bit(!value & res & 0x8000 != 0, 8);
                sreg |= s_flag(sreg);
                sreg |= bit(!res & value & 0x8000 != 0, 1);
                self.data[SREG] = sreg as u8;
                self.cycles += 1;
            }
            Op::And => {
                let res = i32::from(self.data[d_reg]) & i32::from(self.data[r_reg]);
                self.logic(d_reg, res, sreg0);
            }
            Op::Andi => {
                let res = i32::from(self.data[dh]) & k8;
                self.logic(dh, res, sreg0);
            }
            Op::Eor => {
                let res = i32::from(self.data[d_reg]) ^ i32::from(self.data[r_reg]);
                self.logic(d_reg, res, sreg0);
            }
            Op::Or => {
                let res = i32::from(self.data[d_reg]) | i32::from(self.data[r_reg]);
                self.logic(d_reg, res, sreg0);
            }
            Op::Ori => {
                let res = i32::from(self.data[dh]) | k8;
                self.logic(dh, res, sreg0);
            }
            Op::Asr => {
                let value = i32::from(self.data[d_reg]);
                let res = (value >> 1) | (128 & value);
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xe0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= value & 1;
                sreg |= bit((((sreg >> 2) & 1) ^ (sreg & 1)) != 0, 8);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Bclr => {
                self.data[SREG] &= !(1u8 << ((o & 0x70) >> 4));
            }
            Op::Bld => {
                let b = o & 7;
                let d = d_reg;
                self.data[d] =
                    ((!(1 << b) & i32::from(self.data[d])) | (((sreg0 >> 6) & 1) << b)) as u8;
            }
            Op::Brbc => {
                if sreg0 & (1 << (o & 7)) == 0 {
                    self.pc = self
                        .pc
                        .wrapping_add(((o & 0x1f8) >> 3) - if o & 0x200 != 0 { 0x40 } else { 0 });
                    self.cycles += 1;
                }
            }
            Op::Brbs => {
                if sreg0 & (1 << (o & 7)) != 0 {
                    self.pc = self
                        .pc
                        .wrapping_add(((o & 0x1f8) >> 3) - if o & 0x200 != 0 { 0x40 } else { 0 });
                    self.cycles += 1;
                }
            }
            Op::Bset => {
                self.data[SREG] |= 1u8 << ((o & 0x70) >> 4);
            }
            Op::Bst => {
                let d = i32::from(self.data[d_reg]);
                let b = o & 7;
                self.data[SREG] = ((sreg0 & 0xbf) | if (d >> b) & 1 != 0 { 0x40 } else { 0 }) as u8;
            }
            Op::Call => {
                let k = (self.prog_at(pc.wrapping_add(1)) & 0xffff)
                    | ((o & 1) << 16)
                    | ((o & 0x1f0) << 13);
                let ret = pc.wrapping_add(2);
                self.push_ret(ret, 2);
                self.pc = k - 1;
                self.cycles += 3;
            }
            Op::Cbi => {
                let a = ((o & 0xf8) >> 3) + 32;
                let mask = 1 << (o & 7);
                let r = self.rd(a);
                self.wr_mask(a, r & !mask, mask);
            }
            Op::Com => {
                let res = 255 - i32::from(self.data[d_reg]);
                self.data[d_reg] = res as u8;
                let mut sreg = (sreg0 & 0xe1) | 1;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Cp => {
                let (v1, v2) = (i32::from(self.data[d_reg]), i32::from(self.data[r_reg]));
                self.sub_flags(v1, v2, v1 - v2, sreg0);
            }
            Op::Cpi => {
                let v1 = i32::from(self.data[dh]);
                self.sub_flags(v1, k8, v1 - k8, sreg0);
            }
            Op::Cpc => {
                let arg1 = i32::from(self.data[d_reg]);
                let arg2 = i32::from(self.data[r_reg]);
                let res = arg1 - arg2 - (sreg0 & 1);
                let mut sreg = (sreg0 & 0xc0)
                    | bit(res == 0 && (sreg0 >> 1) & 1 != 0, 2)
                    | bit(arg2 + (sreg0 & 1) > arg1, 1);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit((arg1 ^ arg2) & (arg1 ^ res) & 128 != 0, 8);
                sreg |= s_flag(sreg);
                sreg |= bit(
                    1 & ((!arg1 & arg2) | (arg2 & res) | (res & !arg1)) != 0,
                    0x20,
                );
                self.data[SREG] = sreg as u8;
            }
            Op::Cpse => {
                if self.data[d_reg] == self.data[r_reg] {
                    self.skip();
                }
            }
            Op::Dec => {
                let value = i32::from(self.data[d_reg]);
                let res = value - 1;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xe1;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit(value == 128, 8);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Eicall => {
                let ret_addr = pc.wrapping_add(1);
                let sp = self.get16(SPL);
                let eind = i32::from(self.data[0x5c]);
                self.wr_raw(sp, ret_addr & 255);
                self.wr_raw(sp - 1, (ret_addr >> 8) & 255);
                self.wr_raw(sp - 2, (ret_addr >> 16) & 255);
                self.set16(SPL, sp - 3);
                self.pc = ((eind << 16) | self.get16(30)) - 1;
                self.cycles += 3;
            }
            Op::Eijmp => {
                let eind = i32::from(self.data[0x5c]);
                self.pc = ((eind << 16) | self.get16(30)) - 1;
                self.cycles += 1;
            }
            Op::Elpm => {
                let rampz = i32::from(self.data[0x5b]);
                self.data[0] = self.prog_byte((rampz << 16) | self.get16(30)) as u8;
                self.cycles += 2;
            }
            Op::ElpmReg => {
                let rampz = i32::from(self.data[0x5b]);
                self.data[d_reg] = self.prog_byte((rampz << 16) | self.get16(30)) as u8;
                self.cycles += 2;
            }
            Op::ElpmInc => {
                let rampz = i32::from(self.data[0x5b]);
                let i = self.get16(30);
                self.data[d_reg] = self.prog_byte((rampz << 16) | i) as u8;
                self.set16(30, i + 1);
                if i == 0xffff {
                    // JS: (rampz + 1) % (progBytes.length >> 16); a 64 KiB-or-smaller flash gives `x % 0` = NaN, stored as 0.
                    let m = (self.prog.len() * 2) >> 16;
                    self.data[0x5b] = if m == 0 {
                        0
                    } else {
                        ((rampz + 1) % m as i32) as u8
                    };
                }
                self.cycles += 2;
            }
            Op::Fmul => {
                let v1 = i32::from(self.data[dh_mul(o)]);
                let v2 = i32::from(self.data[((o & 7) + 16) as usize]);
                let res = (v1 * v2) << 1;
                self.set16(0, res);
                self.data[SREG] = ((sreg0 & 0xfc)
                    | bit(0xffff & res == 0, 2)
                    | bit((v1 * v2) & 0x8000 != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Fmuls => {
                let v1 = i32::from(self.data[dh_mul(o)] as i8);
                let v2 = i32::from(self.data[((o & 7) + 16) as usize] as i8);
                let res = (v1 * v2) << 1;
                self.set16(0, res);
                self.data[SREG] = ((sreg0 & 0xfc)
                    | bit(0xffff & res == 0, 2)
                    | bit((v1 * v2) & 0x8000 != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Fmulsu => {
                let v1 = i32::from(self.data[dh_mul(o)] as i8);
                let v2 = i32::from(self.data[((o & 7) + 16) as usize]);
                let res = (v1 * v2) << 1;
                self.set16(0, res);
                // avr8js sets Z when the result is NOT zero here (inverted); kept for parity.
                self.data[SREG] = ((sreg0 & 0xfc)
                    | bit(0xffff & res != 0, 2)
                    | bit((v1 * v2) & 0x8000 != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Icall => {
                let ret_addr = pc.wrapping_add(1);
                self.push_ret(ret_addr, 2);
                self.pc = self.get16(30) - 1;
                self.cycles += 2;
            }
            Op::Ijmp => {
                self.pc = self.get16(30) - 1;
                self.cycles += 1;
            }
            Op::In => {
                let i = self.rd(((o & 0xf) | ((o & 0x600) >> 5)) + 32);
                self.data[d_reg] = i as u8;
            }
            Op::Inc => {
                let d = i32::from(self.data[d_reg]);
                let res = (d + 1) & 255;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xe1;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit(d == 127, 8);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Jmp => {
                self.pc = ((self.prog_at(pc.wrapping_add(1)) & 0xffff)
                    | ((o & 1) << 16)
                    | ((o & 0x1f0) << 13))
                    - 1;
                self.cycles += 2;
            }
            Op::Lac => {
                let clear = i32::from(self.data[d_reg]);
                let z = self.get16(30);
                let value = self.rd(z);
                self.wr(z, value & (255 - clear));
                self.data[d_reg] = value as u8;
            }
            Op::Las => {
                let set = i32::from(self.data[d_reg]);
                let z = self.get16(30);
                let value = self.rd(z);
                self.wr(z, value | set);
                self.data[d_reg] = value as u8;
            }
            Op::Lat => {
                let r = i32::from(self.data[d_reg]);
                let z = self.get16(30);
                let res = self.rd(z);
                self.wr(z, r ^ res);
                self.data[d_reg] = res as u8;
            }
            Op::Ldi => {
                self.data[dh] = k8 as u8;
            }
            Op::Lds => {
                self.cycles += 1;
                let addr = self.prog_at(pc.wrapping_add(1));
                let value = self.rd(addr);
                self.data[d_reg] = value as u8;
                self.pc = self.pc.wrapping_add(1);
            }
            Op::Ldx => {
                self.cycles += 1;
                self.data[d_reg] = self.rd(self.get16(26)) as u8;
            }
            Op::LdxInc => {
                let x = self.get16(26);
                self.cycles += 1;
                self.data[d_reg] = self.rd(x) as u8;
                self.set16(26, x + 1);
            }
            Op::LdxDec => {
                let x = self.get16(26) - 1;
                self.set16(26, x);
                self.cycles += 1;
                self.data[d_reg] = self.rd(x) as u8;
            }
            Op::Ldy => {
                self.cycles += 1;
                self.data[d_reg] = self.rd(self.get16(28)) as u8;
            }
            Op::LdyInc => {
                let y = self.get16(28);
                self.cycles += 1;
                self.data[d_reg] = self.rd(y) as u8;
                self.set16(28, y + 1);
            }
            Op::LdyDec => {
                let y = self.get16(28) - 1;
                self.set16(28, y);
                self.cycles += 1;
                self.data[d_reg] = self.rd(y) as u8;
            }
            Op::Lddy => {
                self.cycles += 1;
                self.data[d_reg] = self.rd(self.get16(28) + q_of(o)) as u8;
            }
            Op::Ldz => {
                self.cycles += 1;
                self.data[d_reg] = self.rd(self.get16(30)) as u8;
            }
            Op::LdzInc => {
                let z = self.get16(30);
                self.cycles += 1;
                self.data[d_reg] = self.rd(z) as u8;
                self.set16(30, z + 1);
            }
            Op::LdzDec => {
                let z = self.get16(30) - 1;
                self.set16(30, z);
                self.cycles += 1;
                self.data[d_reg] = self.rd(z) as u8;
            }
            Op::Lddz => {
                self.cycles += 1;
                self.data[d_reg] = self.rd(self.get16(30) + q_of(o)) as u8;
            }
            Op::Lpm => {
                self.data[0] = self.prog_byte(self.get16(30)) as u8;
                self.cycles += 2;
            }
            Op::LpmReg => {
                self.data[d_reg] = self.prog_byte(self.get16(30)) as u8;
                self.cycles += 2;
            }
            Op::LpmInc => {
                let i = self.get16(30);
                self.data[d_reg] = self.prog_byte(i) as u8;
                self.set16(30, i + 1);
                self.cycles += 2;
            }
            Op::Lsr => {
                let value = i32::from(self.data[d_reg]);
                let res = value >> 1;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xe0;
                sreg |= bit(res == 0, 2);
                sreg |= value & 1;
                sreg |= bit((((sreg >> 2) & 1) ^ (sreg & 1)) != 0, 8);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Mov => {
                self.data[d_reg] = self.data[r_reg];
            }
            Op::Movw => {
                let r2 = (2 * (o & 0xf)) as usize;
                let d2 = (2 * ((o & 0xf0) >> 4)) as usize;
                self.data[d2] = self.data[r2];
                self.data[d2 + 1] = self.data[r2 + 1];
            }
            Op::Mul => {
                let res = i32::from(self.data[d_reg]) * i32::from(self.data[r_reg]);
                self.set16(0, res);
                self.data[SREG] =
                    ((sreg0 & 0xfc) | bit(0xffff & res == 0, 2) | bit(0x8000 & res != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Muls => {
                let res = i32::from(self.data[(((o & 0xf0) >> 4) + 16) as usize] as i8)
                    * i32::from(self.data[((o & 0xf) + 16) as usize] as i8);
                self.set16(0, res);
                self.data[SREG] =
                    ((sreg0 & 0xfc) | bit(0xffff & res == 0, 2) | bit(0x8000 & res != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Mulsu => {
                let res = i32::from(self.data[dh_mul(o)] as i8)
                    * i32::from(self.data[((o & 7) + 16) as usize]);
                self.set16(0, res);
                self.data[SREG] =
                    ((sreg0 & 0xfc) | bit(0xffff & res == 0, 2) | bit(0x8000 & res != 0, 1)) as u8;
                self.cycles += 1;
            }
            Op::Neg => {
                let value = i32::from(self.data[d_reg]);
                let res = 0 - value;
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xc0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                // avr8js tests `128 === R` (R is -value here, never 128): V is never set. Kept for parity.
                sreg |= bit(res == 128, 8);
                sreg |= s_flag(sreg);
                sreg |= bit(res != 0, 1);
                sreg |= bit(1 & (res | value) != 0, 0x20);
                self.data[SREG] = sreg as u8;
            }
            Op::Nop | Op::Sleep | Op::Spm | Op::SpmInc | Op::Wdr | Op::Undef => {}
            Op::Out => {
                self.wr(
                    ((o & 0xf) | ((o & 0x600) >> 5)) + 32,
                    i32::from(self.data[d_reg]),
                );
            }
            Op::Pop => {
                let value = self.get16(SPL) + 1;
                self.set16(SPL, value);
                self.data[d_reg] = self.rd_raw(value) as u8;
                self.cycles += 1;
            }
            Op::Push => {
                let value = self.get16(SPL);
                self.wr_raw(value, i32::from(self.data[d_reg]));
                self.set16(SPL, value - 1);
                self.cycles += 1;
            }
            Op::Rcall => {
                let k = (o & 0x7ff) - if o & 0x800 != 0 { 0x800 } else { 0 };
                let ret_addr = pc.wrapping_add(1);
                self.push_ret(ret_addr, 2);
                self.pc = self.pc.wrapping_add(k);
                self.cycles += 2;
            }
            Op::Ret => {
                self.pop_ret();
                self.cycles += 3;
            }
            Op::Reti => {
                self.pop_ret();
                self.cycles += 3;
                self.data[SREG] |= 0x80;
            }
            Op::Rjmp => {
                self.pc = self
                    .pc
                    .wrapping_add((o & 0x7ff) - if o & 0x800 != 0 { 0x800 } else { 0 });
                self.cycles += 1;
            }
            Op::Ror => {
                let d = i32::from(self.data[d_reg]);
                let res = (d >> 1) | ((sreg0 & 1) << 7);
                self.data[d_reg] = res as u8;
                let mut sreg = sreg0 & 0xe0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(128 & res != 0, 4);
                sreg |= bit(1 & d != 0, 1);
                sreg |= bit((((sreg >> 2) & 1) ^ (sreg & 1)) != 0, 8);
                sreg |= s_flag(sreg);
                self.data[SREG] = sreg as u8;
            }
            Op::Sbc => {
                let (v1, v2) = (i32::from(self.data[d_reg]), i32::from(self.data[r_reg]));
                let res = v1 - v2 - (sreg0 & 1);
                self.data[d_reg] = res as u8;
                self.sbc_flags(v1, v2, res, sreg0);
            }
            Op::Sbci => {
                let v1 = i32::from(self.data[dh]);
                let res = v1 - k8 - (sreg0 & 1);
                self.data[dh] = res as u8;
                self.sbc_flags(v1, k8, res, sreg0);
            }
            Op::Sbi => {
                let target = ((o & 0xf8) >> 3) + 32;
                let mask = 1 << (o & 7);
                let v = self.rd(target) | mask;
                self.wr_mask(target, v, mask);
                self.cycles += 1;
            }
            Op::Sbic => {
                let value = self.rd(((o & 0xf8) >> 3) + 32);
                if value & (1 << (o & 7)) == 0 {
                    self.skip();
                }
            }
            Op::Sbis => {
                let value = self.rd(((o & 0xf8) >> 3) + 32);
                if value & (1 << (o & 7)) != 0 {
                    self.skip();
                }
            }
            Op::Sbiw => {
                let i = (2 * ((o & 0x30) >> 4) + 24) as usize;
                let a = self.get16(i);
                let l = (o & 0xf) | ((o & 0xc0) >> 2);
                let res = a - l;
                self.set16(i, res);
                let mut sreg = sreg0 & 0xc0;
                sreg |= bit(res == 0, 2);
                sreg |= bit(0x8000 & res != 0, 4);
                sreg |= bit(a & !res & 0x8000 != 0, 8);
                sreg |= s_flag(sreg);
                sreg |= bit(l > a, 1);
                sreg |= bit(1 & ((!a & l) | (l & res) | (res & !a)) != 0, 0x20);
                self.data[SREG] = sreg as u8;
                self.cycles += 1;
            }
            Op::Sbrc => {
                if i32::from(self.data[d_reg]) & (1 << (o & 7)) == 0 {
                    self.skip();
                }
            }
            Op::Sbrs => {
                if i32::from(self.data[d_reg]) & (1 << (o & 7)) != 0 {
                    self.skip();
                }
            }
            Op::Sts => {
                let value = i32::from(self.data[d_reg]);
                let addr = self.prog_at(pc.wrapping_add(1));
                self.wr(addr, value);
                self.pc = self.pc.wrapping_add(1);
                self.cycles += 1;
            }
            Op::Stx => {
                self.wr(self.get16(26), i32::from(self.data[d_reg]));
                self.cycles += 1;
            }
            Op::StxInc => {
                let x = self.get16(26);
                self.wr(x, i32::from(self.data[d_reg]));
                self.set16(26, x + 1);
                self.cycles += 1;
            }
            Op::StxDec => {
                let i = i32::from(self.data[d_reg]);
                let x = self.get16(26) - 1;
                self.set16(26, x);
                self.wr(x, i);
                self.cycles += 1;
            }
            Op::Sty => {
                self.wr(self.get16(28), i32::from(self.data[d_reg]));
                self.cycles += 1;
            }
            Op::StyInc => {
                let i = i32::from(self.data[d_reg]);
                let y = self.get16(28);
                self.wr(y, i);
                self.set16(28, y + 1);
                self.cycles += 1;
            }
            Op::StyDec => {
                let i = i32::from(self.data[d_reg]);
                let y = self.get16(28) - 1;
                self.set16(28, y);
                self.wr(y, i);
                self.cycles += 1;
            }
            Op::Stdy => {
                self.wr(self.get16(28) + q_of(o), i32::from(self.data[d_reg]));
                self.cycles += 1;
            }
            Op::Stz => {
                self.wr(self.get16(30), i32::from(self.data[d_reg]));
                self.cycles += 1;
            }
            Op::StzInc => {
                let z = self.get16(30);
                self.wr(z, i32::from(self.data[d_reg]));
                self.set16(30, z + 1);
                self.cycles += 1;
            }
            Op::StzDec => {
                let i = i32::from(self.data[d_reg]);
                let z = self.get16(30) - 1;
                self.set16(30, z);
                self.wr(z, i);
                self.cycles += 1;
            }
            Op::Stdz => {
                self.wr(self.get16(30) + q_of(o), i32::from(self.data[d_reg]));
                self.cycles += 1;
            }
            Op::Sub => {
                let (v1, v2) = (i32::from(self.data[d_reg]), i32::from(self.data[r_reg]));
                self.data[d_reg] = (v1 - v2) as u8;
                self.sub_flags(v1, v2, v1 - v2, sreg0);
            }
            Op::Subi => {
                let v1 = i32::from(self.data[dh]);
                self.data[dh] = (v1 - k8) as u8;
                self.sub_flags(v1, k8, v1 - k8, sreg0);
            }
            Op::Swap => {
                let i = i32::from(self.data[d_reg]);
                self.data[d_reg] = (((15 & i) << 4) | ((240 & i) >> 4)) as u8;
            }
            Op::Xch => {
                let val1 = i32::from(self.data[d_reg]);
                let z = self.get16(30);
                let val2 = self.rd_raw(z);
                self.wr_raw(z, val1);
                self.data[d_reg] = val2 as u8;
            }
        }
        // cpu.pc = (cpu.pc + 1) % cpu.progMem.length; cpu.cycles++
        let n = self.pc.wrapping_add(1);
        self.pc = if (n as u32) < self.len as u32 {
            n
        } else if self.pc == PC_NAN {
            PC_NAN
        } else {
            n % self.len
        };
        self.cycles += 1;
    }
}

/// `((opcode & 0x70) >> 4) + 16`: the d field of the 3-bit multiply family.
#[inline(always)]
fn dh_mul(o: i32) -> usize {
    (((o & 0x70) >> 4) + 16) as usize
}

#[cfg(test)]
mod tests;
