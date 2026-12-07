use super::*;
use decode::decode;

const WAIT: [u16; 7] = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];

fn blink() -> Vec<u16> {
    let mut p = vec![0x9a25, 0x9a2d];
    p.extend(WAIT);
    p.push(0x982d);
    p.extend(WAIT);
    p.push(0xcfef);
    p
}

#[test]
fn decode_known_opcodes() {
    assert_eq!(decode(0x0000), Op::Nop);
    assert_eq!(decode(0x9a25), Op::Sbi);
    assert_eq!(decode(0xe024), Op::Ldi);
    assert_eq!(decode(0xf7e1), Op::Brbc);
    assert_eq!(decode(0x940e), Op::Call);
    // LDD with q = 0 is LDY/LDZ (matched earlier), STD with q = 0 is STY/STZ.
    assert_eq!(decode(0x8008), Op::Ldy);
    assert_eq!(decode(0x8009), Op::Lddy);
    assert_eq!(decode(0x8000), Op::Ldz);
    assert_eq!(decode(0x8001), Op::Lddz);
    assert_eq!(decode(0x8208), Op::Sty);
    assert_eq!(decode(0x8209), Op::Stdy);
    // Not implemented by avr8js (BREAK) and the JS `undefined` opcode match nothing.
    assert_eq!(decode(0x9598), Op::Undef);
    assert_eq!(decode(0x10000), Op::Undef);
    // Every 16-bit opcode decodes without panicking.
    assert!((0..=0xffff).all(|o| decode(o) as usize <= Op::Undef as usize));
}

#[test]
fn blink_cycle_counts() {
    let mut cpu = Cpu::new(&blink()).unwrap();
    // sbi, sbi (2 cycles each), then the 100 ms wait.
    cpu.step();
    cpu.step();
    assert_eq!((cpu.pc, cpu.cycles), (2, 4));
    assert_eq!(cpu.data[0x25], 0x20);
    // The wait loop: 3 ldi + 320000 x (subi, sbci, sbci, brne taken = 5 cycles) - 1 on the last pass.
    cpu.run_until(4 + 3 + 5 * 320_000 - 1);
    assert_eq!(cpu.pc, 9);
    assert_eq!(cpu.cycles, 4 + 3 + 5 * 320_000 - 1);
}

#[test]
fn flags_and_quirks() {
    // LDI r16,0x80; DEC r16 -> 0x7f with V set (avr8js: value === 128).
    let mut cpu = Cpu::new(&[0xe800, 0x950a]).unwrap();
    cpu.step();
    cpu.step();
    assert_eq!(cpu.data[16], 0x7f);
    assert_eq!(cpu.data[95] & 0x08, 0x08);
    // NEG never sets V in avr8js (it compares R, not the operand, with 128).
    let mut cpu = Cpu::new(&[0xe800, 0x9501]).unwrap();
    cpu.step();
    cpu.step();
    assert_eq!(cpu.data[16], 0x80);
    assert_eq!(cpu.data[95] & 0x08, 0);
    // FMULSU sets Z when the product is non-zero (inverted in avr8js).
    let mut cpu = Cpu::new(&[0x0389]).unwrap();
    cpu.data[16] = 1;
    cpu.data[17] = 1;
    cpu.step();
    assert_eq!(cpu.data[95] & 2, 2);
}

#[test]
fn negative_pc_and_nan_pc() {
    // RJMP -2 from pc 0 lands on a negative pc: JS `%` keeps the sign, the CPU walks up to 0 executing nothing.
    let mut cpu = Cpu::new(&[0xcffe, 0, 0, 0]).unwrap();
    cpu.step();
    assert_eq!(cpu.pc, -1); // (0 + (-2) + 1) % 4 = -1 in JS
    cpu.step();
    assert_eq!(cpu.pc, 0);
    // RET with SP at the top of data reads outside it: pc becomes NaN and stays NaN.
    let mut cpu = Cpu::new(&[0x9508, 0, 0]).unwrap();
    cpu.step();
    assert_eq!(cpu.pc, PC_NAN);
    cpu.step();
    assert_eq!(cpu.pc, PC_NAN);
    assert_eq!(cpu.cycles, 3 + 1 + 1);
}

#[test]
fn out_of_range_memory_matches_typed_arrays() {
    // LDI r30,0xff; LDI r31,0xff; LD r0,Z (reads outside data: 0); ST Z,r16 (ignored); XCH Z,r16.
    let mut cpu = Cpu::new(&[0xefef, 0xefff, 0x8000, 0x8300, 0x9304]).unwrap();
    cpu.data[0] = 9;
    for _ in 0..5 {
        cpu.step();
    }
    assert_eq!(cpu.data[0], 0);
}

#[test]
fn rejects_bad_programs() {
    assert!(Cpu::new(&[]).is_none());
    assert!(Cpu::new(&vec![0; MAX_PROG_WORDS + 1]).is_none());
    assert!(Cpu::new(&vec![0; MAX_PROG_WORDS]).is_some());
}

fn ldi(d: u16, k: u16) -> u16 {
    0xe000 | ((k & 0xf0) << 4) | ((d - 16) << 4) | (k & 0xf)
}

fn out(addr: u16, r: u16) -> u16 {
    0xb800 | (((addr - 0x20) & 0x30) << 5) | (r << 4) | ((addr - 0x20) & 0xf)
}

fn sts(r: u16, addr: u16) -> [u16; 2] {
    [0x9200 | (r << 4), addr]
}

fn run_ticks(cpu: &mut Cpu, instructions: usize) {
    for _ in 0..instructions {
        cpu.step();
        cpu.tick();
    }
}

#[test]
fn timer0_overflow_interrupt_runs_the_vector() {
    // Vector 0x20 (timer 0 overflow): inc r15; reti. Main: TCCR0B = 1 (no prescaler), TOIE0, sei, spin.
    let mut prog = vec![0u16; 64];
    prog[0x20] = 0x94f3; // inc r15
    prog[0x21] = 0x9518; // reti
    let main: Vec<u16> = [
        vec![ldi(16, 1), out(0x45, 16), ldi(16, 1)],
        sts(16, 0x6e).to_vec(),
        vec![0x9478, 0xcfff],
    ]
    .concat();
    prog[..main.len()].copy_from_slice(&main);
    let mut cpu = Cpu::new_uno(&prog).unwrap();
    run_ticks(&mut cpu, 1500);
    // 256-cycle overflows over roughly 1500+ cycles: several interrupts ran and I is set again after each RETI.
    assert!(cpu.data[15] >= 3, "r15 = {}", cpu.data[15]);
    assert_eq!(cpu.data[0x6e], 1);
    assert_eq!(
        cpu.data[0x35] & 1,
        0,
        "the flag is cleared when the interrupt is taken"
    );
}

#[test]
fn usart_line_is_recorded_and_udre_returns_after_one_frame() {
    // UCSR0B = TXEN; UDR = 'H'; UDR = '\n'.
    let main: Vec<u16> = [
        vec![ldi(16, 8)],
        sts(16, 0xc1).to_vec(),
        vec![ldi(17, 0x48)],
        sts(17, 0xc6).to_vec(),
        vec![ldi(17, 0x0a)],
        sts(17, 0xc6).to_vec(),
        vec![0xcfff],
    ]
    .concat();
    let mut cpu = Cpu::new_uno(&main).unwrap();
    run_ticks(&mut cpu, 9);
    let lines = cpu.line_bytes().to_vec();
    let stamp = f64::from_le_bytes(lines[..8].try_into().unwrap());
    assert!(stamp > 0.0 && stamp <= cpu.time_ms());
    assert_eq!(u16::from_le_bytes([lines[8], lines[9]]), 1);
    assert_eq!(&lines[10..], b"H");
    // One 8N1 frame at UBRR = 0 is 16 * 10 = 160 cycles; after it UDRE and TXC are set again.
    assert_eq!(cpu.data[0xc0] & 0x60, 0);
    cpu.run_until(cpu.cycles + 400);
    assert_eq!(cpu.data[0xc0] & 0x60, 0x60);
}

#[test]
fn pin_changes_are_recorded_with_the_seen_bit() {
    // DDRB5 output, PB5 high then low.
    let prog = [0x9a25, 0x9a2d, 0x982d, 0xcfff];
    let mut cpu = Cpu::new_uno(&prog).unwrap();
    run_ticks(&mut cpu, 3);
    assert_eq!(cpu.pin_masks(), &[0x8000, 0x8000 | (1 << 13), 0x8000]);
    assert_eq!(cpu.pin_times().len(), 3);
    cpu.drain_records();
    assert!(cpu.pin_times().is_empty());
}

#[test]
fn run_to_ms_clamps_and_reports_done() {
    let mut cpu = Cpu::new_uno(&[0xcfff]).unwrap();
    cpu.run_to_ms(f64::NAN);
    assert_eq!(cpu.cycles, 0);
    cpu.run_to_ms(-5.0);
    assert_eq!(cpu.cycles, 0);
    cpu.run_to_ms(1.0);
    assert_eq!(cpu.cycles, 16_000);
    assert!(!cpu.is_done());
    // Clamped to the 60 s limit.
    cpu.run_to_ms(1e12);
    assert_eq!(cpu.cycles, 960_000_000);
    assert!(cpu.is_done());
    assert!(!cpu.truncated());
}
