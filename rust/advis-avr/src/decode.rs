//! Opcode decoding. `decode` is a literal transcription of the `if / else if` chain at the top of
//! avr8js's `avrInstruction` (same mask tests, same ORDER, including the overlapping patterns and the
//! `&&` rule for LDD/STD with q = 0). It is evaluated once per opcode into a table, so execution is a
//! single indexed load plus a `match`; parity of the decode is therefore parity of the original chain.

/// Instruction classes. Names follow avr8js's comments; `Ori` is what avr8js labels `SBR`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Op {
    Adc,
    Add,
    Adiw,
    And,
    Andi,
    Asr,
    Bclr,
    Bld,
    Brbc,
    Brbs,
    Bset,
    Bst,
    Call,
    Cbi,
    Com,
    Cp,
    Cpc,
    Cpi,
    Cpse,
    Dec,
    Eicall,
    Eijmp,
    Elpm,
    ElpmReg,
    ElpmInc,
    Eor,
    Fmul,
    Fmuls,
    Fmulsu,
    Icall,
    Ijmp,
    In,
    Inc,
    Jmp,
    Lac,
    Las,
    Lat,
    Ldi,
    Lds,
    Ldx,
    LdxInc,
    LdxDec,
    Ldy,
    LdyInc,
    LdyDec,
    Lddy,
    Ldz,
    LdzInc,
    LdzDec,
    Lddz,
    Lpm,
    LpmReg,
    LpmInc,
    Lsr,
    Mov,
    Movw,
    Mul,
    Muls,
    Mulsu,
    Neg,
    Nop,
    Or,
    Ori,
    Out,
    Pop,
    Push,
    Rcall,
    Ret,
    Reti,
    Rjmp,
    Ror,
    Sbc,
    Sbci,
    Sbi,
    Sbic,
    Sbis,
    Sbiw,
    Sbrc,
    Sbrs,
    Sleep,
    Spm,
    SpmInc,
    Sts,
    Stx,
    StxInc,
    StxDec,
    Sty,
    StyInc,
    StyDec,
    Stdy,
    Stz,
    StzInc,
    StzDec,
    Stdz,
    Sub,
    Subi,
    Swap,
    Wdr,
    Xch,
    /// Matches nothing in avr8js: only `pc = (pc + 1) % length` and `cycles++` happen.
    Undef,
}

/// Index used for "no opcode" (program counter outside program memory): JS `undefined`.
pub const UNDEF_INDEX: usize = 0x10000;

/// The q displacement of LDD/STD (`(op & 7) | ((op & 0xc00) >> 7) | ((op & 0x2000) >> 8)`).
#[inline(always)]
pub fn q_of(op: i32) -> i32 {
    (op & 7) | ((op & 0xc00) >> 7) | ((op & 0x2000) >> 8)
}

/// Literal port of the avr8js decode chain. `opcode` is 0..=0xffff, or 0x10000 for `undefined`.
pub fn decode(opcode: i32) -> Op {
    let o = opcode;
    let q = q_of(o);
    if (o & 0xfc00) == 0x1c00 {
        Op::Adc
    } else if (o & 0xfc00) == 0xc00 {
        Op::Add
    } else if (o & 0xff00) == 0x9600 {
        Op::Adiw
    } else if (o & 0xfc00) == 0x2000 {
        Op::And
    } else if (o & 0xf000) == 0x7000 {
        Op::Andi
    } else if (o & 0xfe0f) == 0x9405 {
        Op::Asr
    } else if (o & 0xff8f) == 0x9488 {
        Op::Bclr
    } else if (o & 0xfe08) == 0xf800 {
        Op::Bld
    } else if (o & 0xfc00) == 0xf400 {
        Op::Brbc
    } else if (o & 0xfc00) == 0xf000 {
        Op::Brbs
    } else if (o & 0xff8f) == 0x9408 {
        Op::Bset
    } else if (o & 0xfe08) == 0xfa00 {
        Op::Bst
    } else if (o & 0xfe0e) == 0x940e {
        Op::Call
    } else if (o & 0xff00) == 0x9800 {
        Op::Cbi
    } else if (o & 0xfe0f) == 0x9400 {
        Op::Com
    } else if (o & 0xfc00) == 0x1400 {
        Op::Cp
    } else if (o & 0xfc00) == 0x400 {
        Op::Cpc
    } else if (o & 0xf000) == 0x3000 {
        Op::Cpi
    } else if (o & 0xfc00) == 0x1000 {
        Op::Cpse
    } else if (o & 0xfe0f) == 0x940a {
        Op::Dec
    } else if o == 0x9519 {
        Op::Eicall
    } else if o == 0x9419 {
        Op::Eijmp
    } else if o == 0x95d8 {
        Op::Elpm
    } else if (o & 0xfe0f) == 0x9006 {
        Op::ElpmReg
    } else if (o & 0xfe0f) == 0x9007 {
        Op::ElpmInc
    } else if (o & 0xfc00) == 0x2400 {
        Op::Eor
    } else if (o & 0xff88) == 0x308 {
        Op::Fmul
    } else if (o & 0xff88) == 0x380 {
        Op::Fmuls
    } else if (o & 0xff88) == 0x388 {
        Op::Fmulsu
    } else if o == 0x9509 {
        Op::Icall
    } else if o == 0x9409 {
        Op::Ijmp
    } else if (o & 0xf800) == 0xb000 {
        Op::In
    } else if (o & 0xfe0f) == 0x9403 {
        Op::Inc
    } else if (o & 0xfe0e) == 0x940c {
        Op::Jmp
    } else if (o & 0xfe0f) == 0x9206 {
        Op::Lac
    } else if (o & 0xfe0f) == 0x9205 {
        Op::Las
    } else if (o & 0xfe0f) == 0x9207 {
        Op::Lat
    } else if (o & 0xf000) == 0xe000 {
        Op::Ldi
    } else if (o & 0xfe0f) == 0x9000 {
        Op::Lds
    } else if (o & 0xfe0f) == 0x900c {
        Op::Ldx
    } else if (o & 0xfe0f) == 0x900d {
        Op::LdxInc
    } else if (o & 0xfe0f) == 0x900e {
        Op::LdxDec
    } else if (o & 0xfe0f) == 0x8008 {
        Op::Ldy
    } else if (o & 0xfe0f) == 0x9009 {
        Op::LdyInc
    } else if (o & 0xfe0f) == 0x900a {
        Op::LdyDec
    } else if (o & 0xd208) == 0x8008 && q != 0 {
        Op::Lddy
    } else if (o & 0xfe0f) == 0x8000 {
        Op::Ldz
    } else if (o & 0xfe0f) == 0x9001 {
        Op::LdzInc
    } else if (o & 0xfe0f) == 0x9002 {
        Op::LdzDec
    } else if (o & 0xd208) == 0x8000 && q != 0 {
        Op::Lddz
    } else if o == 0x95c8 {
        Op::Lpm
    } else if (o & 0xfe0f) == 0x9004 {
        Op::LpmReg
    } else if (o & 0xfe0f) == 0x9005 {
        Op::LpmInc
    } else if (o & 0xfe0f) == 0x9406 {
        Op::Lsr
    } else if (o & 0xfc00) == 0x2c00 {
        Op::Mov
    } else if (o & 0xff00) == 0x100 {
        Op::Movw
    } else if (o & 0xfc00) == 0x9c00 {
        Op::Mul
    } else if (o & 0xff00) == 0x200 {
        Op::Muls
    } else if (o & 0xff88) == 0x300 {
        Op::Mulsu
    } else if (o & 0xfe0f) == 0x9401 {
        Op::Neg
    } else if o == 0 {
        Op::Nop
    } else if (o & 0xfc00) == 0x2800 {
        Op::Or
    } else if (o & 0xf000) == 0x6000 {
        Op::Ori
    } else if (o & 0xf800) == 0xb800 {
        Op::Out
    } else if (o & 0xfe0f) == 0x900f {
        Op::Pop
    } else if (o & 0xfe0f) == 0x920f {
        Op::Push
    } else if (o & 0xf000) == 0xd000 {
        Op::Rcall
    } else if o == 0x9508 {
        Op::Ret
    } else if o == 0x9518 {
        Op::Reti
    } else if (o & 0xf000) == 0xc000 {
        Op::Rjmp
    } else if (o & 0xfe0f) == 0x9407 {
        Op::Ror
    } else if (o & 0xfc00) == 0x800 {
        Op::Sbc
    } else if (o & 0xf000) == 0x4000 {
        Op::Sbci
    } else if (o & 0xff00) == 0x9a00 {
        Op::Sbi
    } else if (o & 0xff00) == 0x9900 {
        Op::Sbic
    } else if (o & 0xff00) == 0x9b00 {
        Op::Sbis
    } else if (o & 0xff00) == 0x9700 {
        Op::Sbiw
    } else if (o & 0xfe08) == 0xfc00 {
        Op::Sbrc
    } else if (o & 0xfe08) == 0xfe00 {
        Op::Sbrs
    } else if o == 0x9588 {
        Op::Sleep
    } else if o == 0x95e8 {
        Op::Spm
    } else if o == 0x95f8 {
        Op::SpmInc
    } else if (o & 0xfe0f) == 0x9200 {
        Op::Sts
    } else if (o & 0xfe0f) == 0x920c {
        Op::Stx
    } else if (o & 0xfe0f) == 0x920d {
        Op::StxInc
    } else if (o & 0xfe0f) == 0x920e {
        Op::StxDec
    } else if (o & 0xfe0f) == 0x8208 {
        Op::Sty
    } else if (o & 0xfe0f) == 0x9209 {
        Op::StyInc
    } else if (o & 0xfe0f) == 0x920a {
        Op::StyDec
    } else if (o & 0xd208) == 0x8208 && q != 0 {
        Op::Stdy
    } else if (o & 0xfe0f) == 0x8200 {
        Op::Stz
    } else if (o & 0xfe0f) == 0x9201 {
        Op::StzInc
    } else if (o & 0xfe0f) == 0x9202 {
        Op::StzDec
    } else if (o & 0xd208) == 0x8200 && q != 0 {
        Op::Stdz
    } else if (o & 0xfc00) == 0x1800 {
        Op::Sub
    } else if (o & 0xf000) == 0x5000 {
        Op::Subi
    } else if (o & 0xfe0f) == 0x9402 {
        Op::Swap
    } else if o == 0x95a8 {
        Op::Wdr
    } else if (o & 0xfe0f) == 0x9204 {
        Op::Xch
    } else {
        Op::Undef
    }
}

/// True for the four 32-bit opcodes (avr8js `isTwoWordInstruction`); `undefined` (0x10000) is not.
#[inline(always)]
pub fn is_two_word(opcode: i32) -> bool {
    (opcode & 0xfe0f) == 0x9000
        || (opcode & 0xfe0f) == 0x9200
        || (opcode & 0xfe0e) == 0x940e
        || (opcode & 0xfe0e) == 0x940c
}
