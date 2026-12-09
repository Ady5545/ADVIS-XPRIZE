//! Peripherals of the ATmega328P exactly as avrCore wires them from avr8js: the CPU interrupt queue and clock-event
//! list (`cpu/cpu.ts`), timers 0/1/2 (`peripherals/timer.ts`), GPIO ports D and B (`peripherals/gpio.ts`) and USART0
//! (`peripherals/usart.ts`). Everything is a literal port, quirks included (see PORTING.md); the control flow of every
//! hook mirrors the JS closure it replaces. Callbacks into JS become records: pin changes (time, mask) and completed
//! serial lines, with avrCore's limits applied here.

use crate::{Cpu, DATA_LEN, PC_NAN};

pub const CLOCK_HZ: f64 = 16_000_000.0;
pub const MAX_EMULATED_MS: f64 = 60_000.0;
pub const MAX_SERIAL_LINES: u32 = 500;
pub const MAX_SERIAL_LINE_CHARS: usize = 200;
pub const MAX_PIN_EVENTS: u32 = 4_000_000;

pub(crate) const HOOK_READ: u8 = 1;
pub(crate) const HOOK_WRITE: u8 = 2;

// ---- interrupts ------------------------------------------------------------------------------------------------

/// An avr8js `AVRInterruptConfig`. `constant` is mutable state (INT0/INT1 flip it in `toggleInterrupt`).
#[derive(Clone, Copy, Debug)]
pub(crate) struct Irq {
    address: u8,
    flag_reg: u16,
    flag_mask: u8,
    en_reg: u16,
    en_mask: u8,
    constant: bool,
}

const fn irq(
    address: u8,
    flag_reg: u16,
    flag_mask: u8,
    en_reg: u16,
    en_mask: u8,
    constant: bool,
) -> Irq {
    Irq {
        address,
        flag_reg,
        flag_mask,
        en_reg,
        en_mask,
        constant,
    }
}

const IRQ_RXC: usize = 9;
const IRQ_UDRE: usize = 10;
const IRQ_TXC: usize = 11;
const IRQ_INT0: usize = 12; // INT1 = 13 (portD externalInts[2], [3])
const IRQ_PCINT_B: usize = 14; // PCINT0
const IRQ_PCINT_D: usize = 15; // PCINT2
const IRQ_FRESH_INT0: usize = 16; // the `constant: true` objects checkExternalInterrupts queues (INT1 = 17)
const NO_IRQ: u8 = 0xff;

fn irq_table() -> [Irq; 18] {
    let mut t = [irq(0, 0, 0, 0, 0, false); 18];
    // (ovf, compA, compB addresses), TIFR, TIMSK per timer.
    let timers = [
        (0x20, 0x1c, 0x1e, 0x35, 0x6e),
        (0x1a, 0x16, 0x18, 0x36, 0x6f),
        (0x12, 0x0e, 0x10, 0x37, 0x70),
    ];
    for (i, (ovf, a, b, tifr, timsk)) in timers.into_iter().enumerate() {
        t[i * 3] = irq(ovf, tifr, 1, timsk, 1, false);
        t[i * 3 + 1] = irq(a, tifr, 2, timsk, 2, false);
        t[i * 3 + 2] = irq(b, tifr, 4, timsk, 4, false);
    }
    t[IRQ_RXC] = irq(0x24, 0xc0, 0x80, 0xc1, 0x80, true);
    t[IRQ_UDRE] = irq(0x26, 0xc0, 0x20, 0xc1, 0x20, false);
    t[IRQ_TXC] = irq(0x28, 0xc0, 0x40, 0xc1, 0x40, false);
    t[IRQ_INT0] = irq(2, 0x3c, 1, 0x3d, 1, false);
    t[IRQ_INT0 + 1] = irq(4, 0x3c, 2, 0x3d, 2, false);
    t[IRQ_PCINT_B] = irq(6, 0x3b, 1, 0x68, 1, false);
    t[IRQ_PCINT_D] = irq(10, 0x3b, 4, 0x68, 4, false);
    t[IRQ_FRESH_INT0] = irq(2, 0x3c, 1, 0x3d, 1, true);
    t[IRQ_FRESH_INT0 + 1] = irq(4, 0x3c, 2, 0x3d, 2, true);
    t
}

// ---- clock events ------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum EventKind {
    /// `timer.count` of timer 0/1/2.
    Timer(u8),
    /// The closure `UDR` writes schedule: sets UDRE and TXC.
    UsartTx,
}

// ---- timers --------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(crate) enum Mode {
    Normal,
    PwmPhaseCorrect,
    Ctc,
    FastPwm,
    PwmPhaseFrequencyCorrect,
    Reserved,
}
use Mode::{Ctc, FastPwm, Normal, PwmPhaseCorrect, PwmPhaseFrequencyCorrect, Reserved};

const OCR_IMMEDIATE: u8 = 0;
const OCR_TOP: u8 = 1;
const OCR_BOTTOM: u8 = 2;
const TOV_MAX: u8 = 0;
const TOV_TOP: u8 = 1;
const TOV_BOTTOM: u8 = 2;
const TOP_OCRA: i64 = 1;
const TOP_ICR: i64 = 2;
const OC_TOGGLE: u8 = 1;

type Wgm = (Mode, i64, u8, u8, u8);
const WGM8: [Wgm; 8] = [
    (Normal, 0xff, OCR_IMMEDIATE, TOV_MAX, 0),
    (PwmPhaseCorrect, 0xff, OCR_TOP, TOV_BOTTOM, 0),
    (Ctc, TOP_OCRA, OCR_IMMEDIATE, TOV_MAX, 0),
    (FastPwm, 0xff, OCR_BOTTOM, TOV_MAX, 0),
    (Reserved, 0xff, OCR_IMMEDIATE, TOV_MAX, 0),
    (PwmPhaseCorrect, TOP_OCRA, OCR_TOP, TOV_BOTTOM, OC_TOGGLE),
    (Reserved, 0xff, OCR_IMMEDIATE, TOV_MAX, 0),
    (FastPwm, TOP_OCRA, OCR_BOTTOM, TOV_TOP, OC_TOGGLE),
];
const WGM16: [Wgm; 16] = [
    (Normal, 0xffff, OCR_IMMEDIATE, TOV_MAX, 0),
    (PwmPhaseCorrect, 0x00ff, OCR_TOP, TOV_BOTTOM, 0),
    (PwmPhaseCorrect, 0x01ff, OCR_TOP, TOV_BOTTOM, 0),
    (PwmPhaseCorrect, 0x03ff, OCR_TOP, TOV_BOTTOM, 0),
    (Ctc, TOP_OCRA, OCR_IMMEDIATE, TOV_MAX, 0),
    (FastPwm, 0x00ff, OCR_BOTTOM, TOV_TOP, 0),
    (FastPwm, 0x01ff, OCR_BOTTOM, TOV_TOP, 0),
    (FastPwm, 0x03ff, OCR_BOTTOM, TOV_TOP, 0),
    (PwmPhaseFrequencyCorrect, TOP_ICR, OCR_BOTTOM, TOV_BOTTOM, 0),
    (
        PwmPhaseFrequencyCorrect,
        TOP_OCRA,
        OCR_BOTTOM,
        TOV_BOTTOM,
        OC_TOGGLE,
    ),
    (PwmPhaseCorrect, TOP_ICR, OCR_TOP, TOV_BOTTOM, 0),
    (PwmPhaseCorrect, TOP_OCRA, OCR_TOP, TOV_BOTTOM, OC_TOGGLE),
    (Ctc, TOP_ICR, OCR_IMMEDIATE, TOV_MAX, 0),
    (Reserved, 0xffff, OCR_IMMEDIATE, TOV_MAX, 0),
    (FastPwm, TOP_ICR, OCR_BOTTOM, TOV_TOP, OC_TOGGLE),
    (FastPwm, TOP_OCRA, OCR_BOTTOM, TOV_TOP, OC_TOGGLE),
];

// PinOverrideMode
const PO_NONE: u8 = 0;
const PO_ENABLE: u8 = 1;
const PO_SET: u8 = 2;
const PO_CLEAR: u8 = 3;
const PO_TOGGLE: u8 = 4;

fn comp_to_override(comp: i32) -> u8 {
    match comp {
        1 => PO_TOGGLE,
        2 => PO_CLEAR,
        3 => PO_SET,
        _ => PO_ENABLE,
    }
}

const FOCA: i32 = 1 << 7;
const FOCB: i32 = 1 << 6;

/// Port indices into `Periph::ports`.
const PORT_D: usize = 0;
const PORT_B: usize = 1;

struct TimerCfg {
    bits16: bool,
    max: i64,
    tifr: usize,
    ocra: usize,
    ocrb: usize,
    icr: usize,
    tcnt: usize,
    tccra: usize,
    tccrb: usize,
    tccrc: usize,
    timsk: usize,
    dividers: [i64; 8],
    port_a: usize,
    pin_a: u8,
    port_b: usize,
    pin_b: u8,
    /// Pin of port D used as external clock (timer 0: PD4, timer 1: PD5), if any.
    ext_pin: Option<usize>,
}

const DIV01: [i64; 8] = [0, 1, 8, 64, 256, 1024, 0, 0];
static TCFG: [TimerCfg; 3] = [
    TimerCfg {
        bits16: false,
        max: 0xff,
        tifr: 0x35,
        ocra: 0x47,
        ocrb: 0x48,
        icr: 0,
        tcnt: 0x46,
        tccra: 0x44,
        tccrb: 0x45,
        tccrc: 0,
        timsk: 0x6e,
        dividers: DIV01,
        port_a: PORT_D,
        pin_a: 6,
        port_b: PORT_D,
        pin_b: 5,
        ext_pin: Some(4),
    },
    TimerCfg {
        bits16: true,
        max: 0xffff,
        tifr: 0x36,
        ocra: 0x88,
        ocrb: 0x8a,
        icr: 0x86,
        tcnt: 0x84,
        tccra: 0x80,
        tccrb: 0x81,
        tccrc: 0x82,
        timsk: 0x6f,
        dividers: DIV01,
        port_a: PORT_B,
        pin_a: 1,
        port_b: PORT_B,
        pin_b: 2,
        ext_pin: Some(5),
    },
    TimerCfg {
        bits16: false,
        max: 0xff,
        tifr: 0x37,
        ocra: 0xb3,
        ocrb: 0xb4,
        icr: 0,
        tcnt: 0xb2,
        tccra: 0xb0,
        tccrb: 0xb1,
        tccrc: 0,
        timsk: 0x70,
        dividers: [0, 1, 8, 32, 64, 128, 256, 1024],
        port_a: PORT_B,
        pin_a: 3,
        port_b: PORT_D,
        pin_b: 3,
        ext_pin: None,
    },
];

#[derive(Clone, Debug)]
pub(crate) struct Timer {
    last_cycle: i64,
    ocr_a: i64,
    next_ocr_a: i64,
    ocr_b: i64,
    next_ocr_b: i64,
    ocr_update: u8,
    tov_update: u8,
    icr: i64,
    tcnt: i64,
    tcnt_next: i64,
    tcnt_updated: bool,
    update_divider: bool,
    counting_up: bool,
    divider: i64,
    ext_rising: bool,
    high_temp: i64,
    mode: Mode,
    top_value: i64,
    comp_a: i32,
    comp_b: i32,
    /// `this.externalClockPort` has been resolved.
    ext_port_set: bool,
}

impl Timer {
    fn new() -> Timer {
        Timer {
            last_cycle: 0,
            ocr_a: 0,
            next_ocr_a: 0,
            ocr_b: 0,
            next_ocr_b: 0,
            ocr_update: OCR_IMMEDIATE,
            tov_update: TOV_MAX,
            icr: 0,
            tcnt: 0,
            tcnt_next: 0,
            tcnt_updated: false,
            update_divider: false,
            counting_up: true,
            divider: 0,
            ext_rising: false,
            high_temp: 0,
            mode: Normal,
            top_value: 0xff,
            comp_a: 0,
            comp_b: 0,
            ext_port_set: false,
        }
    }
}

// ---- GPIO ---------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug)]
pub(crate) struct Port {
    pin_reg: usize,
    ddr_reg: usize,
    port_reg: usize,
    pin_value: i32,
    override_mask: i32,
    override_value: i32,
    last_value: i32,
    last_ddr: i32,
    last_pin: i32,
    /// `externalClockListeners[pin]`: the timer whose `externalClockCallback` is registered.
    ext_listener: [i8; 8],
    /// avrCore's `watch(port, first, count, seen)`.
    first_bit: u32,
    count: u32,
    seen: u16,
}

impl Port {
    fn new(pin_reg: usize, first_bit: u32, count: u32, seen: u16) -> Port {
        Port {
            pin_reg,
            ddr_reg: pin_reg + 1,
            port_reg: pin_reg + 2,
            pin_value: 0,
            override_mask: 0xff,
            override_value: 0,
            last_value: 0,
            last_ddr: 0,
            last_pin: 0,
            ext_listener: [-1; 8],
            first_bit,
            count,
            seen,
        }
    }
}

// ---- recording -------------------------------------------------------------------------------------------------------

/// What avrCore's listeners and `onByteTransmit` accumulate between `take()` calls (plus the cumulative limits).
#[derive(Default)]
pub struct Recorder {
    mask: u16,
    total_events: u32,
    pub(crate) truncated: bool,
    pub(crate) times: Vec<f64>,
    pub(crate) masks: Vec<u16>,
    partial: Vec<u8>,
    total_lines: u32,
    /// Completed lines: f64 time (ms, LE), u16 length (LE), bytes; repeated.
    pub(crate) lines: Vec<u8>,
}

pub(crate) struct Periph {
    irqs: [Irq; 18],
    pending: [u8; 128],
    pub(crate) next_irq: i32,
    max_irq: i32,
    pub(crate) events: Vec<(u64, EventKind)>,
    pub(crate) timers: [Timer; 3],
    pub(crate) ports: [Port; 2],
    pub(crate) rec: Recorder,
}

impl Periph {
    pub(crate) fn new() -> Periph {
        Periph {
            irqs: irq_table(),
            pending: [NO_IRQ; 128],
            next_irq: -1,
            max_irq: 0,
            events: Vec::new(),
            timers: [Timer::new(), Timer::new(), Timer::new()],
            ports: [
                Port::new(0x29, 0, 8, 1 << 14),
                Port::new(0x23, 8, 6, 1 << 15),
            ],
            rec: Recorder::default(),
        }
    }
}

fn now_ms(cycles: u64) -> f64 {
    (cycles as f64 / CLOCK_HZ) * 1000.0
}

/// Addresses that carry hooks (see `read_hook` / `write_hook`).
pub(crate) fn hook_flags() -> Box<[u8; 256]> {
    let mut f = Box::new([0u8; 256]);
    for a in [0x46, 0x84, 0xb2, 0xc6] {
        f[a] |= HOOK_READ;
    }
    let mut writes = vec![
        0x29, 0x2a, 0x2b, 0x23, 0x24, 0x25, 0x69, 0x3d, 0x3c, 0x3b, 0x6d, 0x6b, 0xc0, 0xc1, 0xc2,
        0xc4, 0xc5, 0xc6,
    ];
    for c in &TCFG {
        writes.extend([c.tccra, c.tccrb, c.tcnt, c.ocra, c.ocrb, c.tifr, c.timsk]);
        if c.bits16 {
            writes.extend([
                c.tccrc,
                c.icr,
                c.tcnt + 1,
                c.ocra + 1,
                c.ocrb + 1,
                c.icr + 1,
            ]);
        }
    }
    for a in writes {
        f[a] |= HOOK_WRITE;
    }
    f
}

impl Cpu {
    // ---- interrupt queue (cpu.ts) ----------------------------------------------------------------------------

    fn set_interrupt_flag(&mut self, i: usize) {
        let q = self.p.irqs[i];
        self.data[q.flag_reg as usize] |= q.flag_mask;
        if self.data[q.en_reg as usize] & q.en_mask != 0 {
            self.queue_interrupt(i);
        }
    }

    fn update_interrupt_enable(&mut self, i: usize, register_value: i32) {
        let q = self.p.irqs[i];
        if register_value & i32::from(q.en_mask) != 0 {
            if self.data[q.flag_reg as usize] & q.flag_mask != 0 {
                self.queue_interrupt(i);
            }
        } else {
            self.clear_interrupt(i, false);
        }
    }

    fn queue_interrupt(&mut self, i: usize) {
        let address = i32::from(self.p.irqs[i].address);
        self.p.pending[address as usize] = i as u8;
        if self.p.next_irq == -1 || self.p.next_irq > address {
            self.p.next_irq = address;
        }
        if address > self.p.max_irq {
            self.p.max_irq = address;
        }
    }

    fn clear_interrupt(&mut self, i: usize, clear_flag: bool) {
        let q = self.p.irqs[i];
        if clear_flag {
            self.data[q.flag_reg as usize] &= !q.flag_mask;
        }
        let address = i32::from(q.address);
        if self.p.pending[address as usize] == NO_IRQ {
            return;
        }
        self.p.pending[address as usize] = NO_IRQ;
        if self.p.next_irq == address {
            self.p.next_irq = -1;
            for j in address + 1..=self.p.max_irq {
                if self.p.pending[j as usize] != NO_IRQ {
                    self.p.next_irq = j;
                    break;
                }
            }
        }
    }

    fn clear_interrupt_by_flag(&mut self, i: usize, register_value: i32) {
        let q = self.p.irqs[i];
        if register_value & i32::from(q.flag_mask) != 0 {
            self.data[q.flag_reg as usize] &= !q.flag_mask;
            self.clear_interrupt(i, true);
        }
    }

    // ---- clock events (cpu.ts) ---------------------------------------------------------------------------------

    fn sync_next_event(&mut self) {
        self.next_event = self.p.events.first().map_or(u64::MAX, |e| e.0);
    }

    fn add_clock_event(&mut self, kind: EventKind, cycles: i64) {
        let at = self.cycles + cycles.max(1) as u64;
        // Inserted before the first event that is not strictly earlier (so equal times keep newest first).
        let pos = self
            .p
            .events
            .iter()
            .position(|e| e.0 >= at)
            .unwrap_or(self.p.events.len());
        self.p.events.insert(pos, (at, kind));
        self.sync_next_event();
    }

    fn clear_clock_event(&mut self, kind: EventKind) -> bool {
        match self.p.events.iter().position(|e| e.1 == kind) {
            Some(pos) => {
                self.p.events.remove(pos);
                self.sync_next_event();
                true
            }
            None => false,
        }
    }

    fn update_clock_event(&mut self, kind: EventKind, cycles: i64) -> bool {
        if self.clear_clock_event(kind) {
            self.add_clock_event(kind, cycles);
            true
        } else {
            false
        }
    }

    /// `cpu.tick()`: at most one due clock event, then the lowest pending interrupt if I is set.
    #[inline]
    pub fn tick(&mut self) {
        if self.next_event <= self.cycles {
            self.run_clock_event();
        }
        if self.p.next_irq >= 0 && self.data[95] & 0x80 != 0 {
            self.take_interrupt();
        }
    }

    #[cold]
    #[inline(never)]
    fn run_clock_event(&mut self) {
        let kind = self.p.events[0].1;
        match kind {
            EventKind::Timer(t) => self.timer_count(usize::from(t), true, false),
            EventKind::UsartTx => {
                self.set_interrupt_flag(IRQ_UDRE);
                self.set_interrupt_flag(IRQ_TXC);
            }
        }
        // Everything a callback schedules lands after the head (it is strictly later than `cycles`).
        self.p.events.remove(0);
        self.sync_next_event();
    }

    #[cold]
    #[inline(never)]
    fn take_interrupt(&mut self) {
        let i = self.p.pending[self.p.next_irq as usize] as usize;
        let q = self.p.irqs[i];
        // avrInterrupt: JS `NaN & 0xff` is 0, so a NaN pc is pushed as 0.
        let pc = if self.pc == PC_NAN { 0 } else { self.pc };
        let sp = self.get16(93);
        self.wr_raw(sp, pc & 0xff);
        self.wr_raw(sp - 1, (pc >> 8) & 0xff);
        self.set16(93, sp - 2);
        self.data[95] &= 0x7f;
        self.cycles += 2;
        self.pc = i32::from(q.address);
        if !q.constant {
            self.clear_interrupt(i, true);
        }
    }

    // ---- hooks -------------------------------------------------------------------------------------------------

    /// `readHooks[addr]` for addr >= 32: TCNT low bytes and UDR.
    #[cold]
    #[inline(never)]
    pub(crate) fn read_hook(&mut self, addr: usize) -> i32 {
        for (t, cfg) in TCFG.iter().enumerate() {
            if addr == cfg.tcnt {
                self.timer_count(t, false, false);
                if cfg.bits16 {
                    self.data[addr + 1] = (self.p.timers[t].tcnt >> 8) as u8;
                }
                let v = (self.p.timers[t].tcnt & 0xff) as u8;
                self.data[addr] = v;
                return i32::from(v);
            }
        }
        // UDR: rxByte is never set (nothing feeds the receiver), so the result is always 0.
        self.clear_interrupt(IRQ_RXC, true);
        0
    }

    /// `writeHooks[addr]`; returns true when the hook handled the store itself (the JS hook returned a truthy value).
    #[cold]
    #[inline(never)]
    pub(crate) fn write_hook(&mut self, addr: usize, value: i32, old: i32, mask: i32) -> bool {
        for t in 0..3 {
            if let Some(handled) = self.timer_write_hook(t, addr, value) {
                return handled;
            }
        }
        for p in 0..2 {
            let (pin, ddr, port) = (
                self.p.ports[p].pin_reg,
                self.p.ports[p].ddr_reg,
                self.p.ports[p].port_reg,
            );
            if addr == ddr {
                let port_value = i32::from(self.data[port]);
                self.data[ddr] = value as u8;
                self.write_gpio(p, port_value, value);
                self.update_pin_register(p, value);
                return true;
            }
            if addr == port {
                let ddr_mask = i32::from(self.data[ddr]);
                self.data[port] = value as u8;
                self.write_gpio(p, value, ddr_mask);
                self.update_pin_register(p, ddr_mask);
                return true;
            }
            if addr == pin {
                // Writing 1 to a PIN bit toggles the PORT bit.
                let old_port = i32::from(self.data[port]);
                let ddr_mask = i32::from(self.data[ddr]);
                let port_value = old_port ^ (value & mask);
                self.data[port] = port_value as u8;
                self.write_gpio(p, port_value, ddr_mask);
                self.update_pin_register(p, ddr_mask);
                return true;
            }
        }
        match addr {
            0x69 => {
                self.data[addr] = value as u8;
                self.external_interrupt_register(0, value);
                true
            }
            0x3d => {
                self.data[addr] = value as u8;
                self.external_interrupt_register(1, value);
                true
            }
            0x3c => {
                self.external_interrupt_register(2, value);
                true
            }
            0x3b => {
                // PCIFR: every port with a pin-change interrupt, in creation order (D, then B).
                self.clear_interrupt_by_flag(IRQ_PCINT_D, value);
                self.clear_interrupt_by_flag(IRQ_PCINT_B, value);
                true
            }
            0x6d | 0x6b => {
                self.data[addr] = value as u8;
                self.update_interrupt_enable(IRQ_PCINT_D, value);
                self.update_interrupt_enable(IRQ_PCINT_B, value);
                true
            }
            0xc0 => {
                self.data[0xc0] = (value & 0x03) as u8;
                self.clear_interrupt_by_flag(IRQ_TXC, value);
                true
            }
            0xc1 => {
                self.update_interrupt_enable(IRQ_RXC, value);
                self.update_interrupt_enable(IRQ_UDRE, value);
                self.update_interrupt_enable(IRQ_TXC, value);
                if value & 0x10 != 0 && old & 0x10 != 0 {
                    self.clear_interrupt(IRQ_RXC, true);
                }
                if value & 0x08 != 0 && old & 0x08 == 0 {
                    // Enabling the transmitter marks UDR empty (using the OLD enable bits, as avr8js does).
                    self.set_interrupt_flag(IRQ_UDRE);
                }
                self.data[0xc1] = value as u8;
                true
            }
            0xc2 | 0xc4 | 0xc5 => {
                self.data[addr] = value as u8;
                true
            }
            0xc6 => {
                self.usart_write_udr(value);
                false
            }
            _ => false,
        }
    }

    /// attachInterruptHook for EICR (kind 0, "other"), EIMSK (1, "mask") and EIFR (2, "flag").
    fn external_interrupt_register(&mut self, kind: u8, value: i32) {
        // gpioPorts order: D (INT0, INT1), then B (none); each port is followed by its checkExternalInterrupts.
        for e in [IRQ_INT0, IRQ_INT0 + 1] {
            if kind == 1 {
                self.update_interrupt_enable(e, value);
            }
            if kind == 2 && !self.p.irqs[e].constant {
                self.clear_interrupt_by_flag(e, value);
            }
        }
        self.check_external_interrupts();
    }

    // ---- GPIO (gpio.ts) ------------------------------------------------------------------------------------------

    fn write_gpio(&mut self, p: usize, value: i32, ddr: i32) {
        let port = &mut self.p.ports[p];
        let new_value =
            (((value & port.override_mask) | port.override_value) & ddr) | (value & !ddr);
        if new_value != port.last_value || ddr != port.last_ddr {
            port.last_value = new_value;
            port.last_ddr = ddr;
            self.record_pin_change(p);
        }
    }

    /// avrCore's `watch` listener: rebuild the packed pin mask from `pinState` and record a change.
    fn record_pin_change(&mut self, p: usize) {
        let port = &self.p.ports[p];
        let ddr = i32::from(self.data[port.ddr_reg]);
        let mut next = self.p.rec.mask | port.seen;
        for bit in 0..port.count {
            let flag = 1u16 << (port.first_bit + bit);
            // PinState.High: an output pin whose driven value is 1 (openCollector is 0).
            if ddr & (1 << bit) != 0 && port.last_value & (1 << bit) != 0 {
                next |= flag;
            } else {
                next &= !flag;
            }
        }
        let rec = &mut self.p.rec;
        if next == rec.mask {
            return;
        }
        rec.mask = next;
        if rec.total_events >= MAX_PIN_EVENTS {
            rec.truncated = true;
            return;
        }
        rec.total_events += 1;
        rec.times.push(now_ms(self.cycles));
        rec.masks.push(next);
    }

    fn update_pin_register(&mut self, p: usize, ddr: i32) {
        let port = &self.p.ports[p];
        let new_pin = (port.pin_value & !ddr) | (port.last_value & ddr);
        let pin_reg = port.pin_reg;
        self.data[pin_reg] = new_pin as u8;
        if self.p.ports[p].last_pin != new_pin {
            for index in 0..8 {
                if (new_pin & (1 << index)) != (self.p.ports[p].last_pin & (1 << index)) {
                    let value = new_pin & (1 << index) != 0;
                    self.toggle_interrupt(p, index, value);
                    let listener = self.p.ports[p].ext_listener[index];
                    if listener >= 0 {
                        self.external_clock_callback(listener as usize, value);
                    }
                }
            }
            self.p.ports[p].last_pin = new_pin;
        }
    }

    fn toggle_interrupt(&mut self, p: usize, pin: usize, rising_edge: bool) {
        if p == PORT_D && (pin == 2 || pin == 3) {
            let e = IRQ_INT0 + pin - 2;
            let index = pin - 2;
            if self.data[0x3d] & (1 << index) != 0 {
                let configuration = (self.data[0x69] >> (index * 2)) & 3;
                self.p.irqs[e].constant = configuration == 0;
                let generate = match configuration {
                    0 | 2 => !rising_edge,
                    1 => true,
                    _ => rising_edge,
                };
                if generate {
                    self.set_interrupt_flag(e);
                } else if self.p.irqs[e].constant {
                    self.clear_interrupt(e, true);
                }
            }
        }
        let (pcmsk, pc_irq) = if p == PORT_D {
            (0x6d, IRQ_PCINT_D)
        } else {
            (0x6b, IRQ_PCINT_B)
        };
        if self.data[pcmsk] & (1 << pin) != 0 {
            self.set_interrupt_flag(pc_irq);
        }
    }

    fn check_external_interrupts(&mut self) {
        for pin in 2..4usize {
            let index = pin - 2;
            let pin_value = self.p.ports[PORT_D].last_pin & (1 << pin) != 0;
            if self.data[0x3d] & (1 << index) == 0 || pin_value {
                continue;
            }
            if (self.data[0x69] >> (index * 2)) & 3 == 0 {
                self.queue_interrupt(IRQ_FRESH_INT0 + index);
            }
        }
    }

    fn timer_override_pin(&mut self, p: usize, pin: u8, mode: u8) {
        let pin_mask = 1i32 << pin;
        let port_reg = self.p.ports[p].port_reg;
        let ddr_reg = self.p.ports[p].ddr_reg;
        let port_value = i32::from(self.data[port_reg]);
        {
            let port = &mut self.p.ports[p];
            if mode == PO_NONE {
                port.override_mask |= pin_mask;
                port.override_value &= !pin_mask;
            } else {
                port.override_mask &= !pin_mask;
                match mode {
                    PO_ENABLE => {
                        port.override_value &= !pin_mask;
                        port.override_value |= port_value & pin_mask;
                    }
                    PO_SET => port.override_value |= pin_mask,
                    PO_CLEAR => port.override_value &= !pin_mask,
                    PO_TOGGLE => port.override_value ^= pin_mask,
                    _ => {}
                }
            }
        }
        let ddr_mask = i32::from(self.data[ddr_reg]);
        self.write_gpio(p, port_value, ddr_mask);
        self.update_pin_register(p, ddr_mask);
    }

    // ---- timers (timer.ts) ---------------------------------------------------------------------------------------

    fn timer_top(&self, t: usize) -> i64 {
        let tm = &self.p.timers[t];
        match tm.top_value {
            TOP_OCRA => tm.ocr_a,
            TOP_ICR => tm.icr,
            v => v,
        }
    }

    fn ocr_mask(&self, t: usize) -> i64 {
        match self.p.timers[t].top_value {
            TOP_OCRA | TOP_ICR => 0xffff,
            v => v,
        }
    }

    fn latch_ocr(&mut self, t: usize) {
        let tm = &mut self.p.timers[t];
        tm.ocr_a = tm.next_ocr_a;
        tm.ocr_b = tm.next_ocr_b;
    }

    /// Hook of timer `t` at `addr`: `Some(handled)` if the address belongs to it.
    fn timer_write_hook(&mut self, t: usize, addr: usize, value: i32) -> Option<bool> {
        let cfg = &TCFG[t];
        let value64 = i64::from(value);
        if addr == cfg.tcnt {
            let tm = &mut self.p.timers[t];
            tm.tcnt_next = (tm.high_temp << 8) | value64;
            tm.counting_up = true;
            tm.tcnt_updated = true;
            self.update_clock_event(EventKind::Timer(t as u8), 0);
            if self.p.timers[t].divider != 0 {
                let next = self.p.timers[t].tcnt_next;
                self.timer_updated(t, next, next);
            }
            return Some(false);
        }
        if addr == cfg.ocra {
            let tm = &mut self.p.timers[t];
            tm.next_ocr_a = (tm.high_temp << 8) | value64;
            if tm.ocr_update == OCR_IMMEDIATE {
                tm.ocr_a = tm.next_ocr_a;
            }
            return Some(false);
        }
        if addr == cfg.ocrb {
            let tm = &mut self.p.timers[t];
            tm.next_ocr_b = (tm.high_temp << 8) | value64;
            if tm.ocr_update == OCR_IMMEDIATE {
                tm.ocr_b = tm.next_ocr_b;
            }
            return Some(false);
        }
        if cfg.bits16 {
            if addr == cfg.icr {
                let tm = &mut self.p.timers[t];
                tm.icr = (tm.high_temp << 8) | value64;
                return Some(false);
            }
            if addr == cfg.tcnt + 1 || addr == cfg.icr + 1 {
                self.p.timers[t].high_temp = value64;
                return Some(false);
            }
            if addr == cfg.ocra + 1 || addr == cfg.ocrb + 1 {
                let high = value64 & (self.ocr_mask(t) >> 8);
                self.p.timers[t].high_temp = high;
                self.data[addr] = high as u8;
                return Some(true);
            }
            if addr == cfg.tccrc {
                self.check_force_compare(t, value);
                return Some(false);
            }
        }
        if addr == cfg.tccra {
            self.data[addr] = value as u8;
            self.update_wgm_config(t);
            return Some(true);
        }
        if addr == cfg.tccrb {
            let mut value = value;
            if cfg.tccrc == 0 {
                self.check_force_compare(t, value);
                value &= !(FOCA | FOCB);
            }
            self.data[addr] = value as u8;
            self.p.timers[t].update_divider = true;
            self.clear_clock_event(EventKind::Timer(t as u8));
            self.add_clock_event(EventKind::Timer(t as u8), 0);
            self.update_wgm_config(t);
            return Some(true);
        }
        if addr == cfg.tifr {
            self.data[addr] = value as u8;
            for k in 0..3 {
                self.clear_interrupt_by_flag(t * 3 + k, value);
            }
            return Some(true);
        }
        if addr == cfg.timsk {
            for k in 0..3 {
                self.update_interrupt_enable(t * 3 + k, value);
            }
            return Some(false);
        }
        None
    }

    fn update_wgm_config(&mut self, t: usize) {
        let cfg = &TCFG[t];
        let tccra = i32::from(self.data[cfg.tccra]);
        let tccrb = i32::from(self.data[cfg.tccrb]);
        let mask = if cfg.bits16 { 0x18 } else { 0x8 };
        let wgm = (((tccrb & mask) >> 1) | (tccra & 3)) as usize;
        let (mode, top, ocr_update, tov_update, flags) =
            if cfg.bits16 { WGM16[wgm] } else { WGM8[wgm] };
        {
            let tm = &mut self.p.timers[t];
            tm.mode = mode;
            tm.top_value = top;
            tm.ocr_update = ocr_update;
            tm.tov_update = tov_update;
        }
        let pwm_mode = matches!(mode, FastPwm | PwmPhaseCorrect | PwmPhaseFrequencyCorrect);
        let prev_a = self.p.timers[t].comp_a;
        let mut comp_a = (tccra >> 6) & 3;
        if comp_a == 1 && pwm_mode && flags & OC_TOGGLE == 0 {
            comp_a = 0;
        }
        self.p.timers[t].comp_a = comp_a;
        if (prev_a != 0) != (comp_a != 0) {
            self.timer_override_pin(
                cfg.port_a,
                cfg.pin_a,
                if comp_a != 0 { PO_ENABLE } else { PO_NONE },
            );
        }
        let prev_b = self.p.timers[t].comp_b;
        let mut comp_b = (tccra >> 4) & 3;
        if comp_b == 1 && pwm_mode {
            comp_b = 0;
        }
        self.p.timers[t].comp_b = comp_b;
        if (prev_b != 0) != (comp_b != 0) {
            self.timer_override_pin(
                cfg.port_b,
                cfg.pin_b,
                if comp_b != 0 { PO_ENABLE } else { PO_NONE },
            );
        }
    }

    fn check_force_compare(&mut self, t: usize, value: i32) {
        if matches!(
            self.p.timers[t].mode,
            FastPwm | PwmPhaseCorrect | PwmPhaseFrequencyCorrect
        ) {
            return;
        }
        if value & FOCA != 0 {
            let c = self.p.timers[t].comp_a;
            self.update_comp_pin(t, c, false, false);
        }
        if value & FOCB != 0 {
            let c = self.p.timers[t].comp_b;
            self.update_comp_pin(t, c, true, false);
        }
    }

    fn update_comp_pin(&mut self, t: usize, comp: i32, is_b: bool, bottom: bool) {
        let inverting = comp == 3;
        let is_set = self.p.timers[t].counting_up == inverting;
        let new_value = match self.p.timers[t].mode {
            Normal | Ctc => comp_to_override(comp),
            FastPwm => {
                if comp == 1 {
                    if bottom {
                        PO_NONE
                    } else {
                        PO_TOGGLE
                    }
                } else if inverting != bottom {
                    PO_SET
                } else {
                    PO_CLEAR
                }
            }
            PwmPhaseCorrect | PwmPhaseFrequencyCorrect => {
                if comp == 1 {
                    PO_TOGGLE
                } else if is_set {
                    PO_SET
                } else {
                    PO_CLEAR
                }
            }
            Reserved => PO_NONE,
        };
        if new_value != PO_NONE {
            let cfg = &TCFG[t];
            let (port, pin) = if is_b {
                (cfg.port_b, cfg.pin_b)
            } else {
                (cfg.port_a, cfg.pin_a)
            };
            self.timer_override_pin(port, pin, new_value);
        }
    }

    fn timer_updated(&mut self, t: usize, value: i64, prev: i64) {
        let (ocr_a, ocr_b) = (self.p.timers[t].ocr_a, self.p.timers[t].ocr_b);
        let overflow = prev > value;
        if ((prev < ocr_a || overflow) && value >= ocr_a) || (prev < ocr_a && overflow) {
            self.set_interrupt_flag(t * 3 + 1);
            let c = self.p.timers[t].comp_a;
            if c != 0 {
                self.update_comp_pin(t, c, false, false);
            }
        }
        if ((prev < ocr_b || overflow) && value >= ocr_b) || (prev < ocr_b && overflow) {
            self.set_interrupt_flag(t * 3 + 2);
            let c = self.p.timers[t].comp_b;
            if c != 0 {
                self.update_comp_pin(t, c, true, false);
            }
        }
    }

    fn phase_pwm_count(&mut self, t: usize, mut value: i64, mut delta: i64) -> i64 {
        // `const {ocrA, ocrB, TOP, MAX, tcntUpdated} = this`: captured once, before the loop.
        let (ocr_a, ocr_b) = (self.p.timers[t].ocr_a, self.p.timers[t].ocr_b);
        let top = self.timer_top(t);
        let max = TCFG[t].max;
        let tcnt_updated = self.p.timers[t].tcnt_updated;
        if value == 0 && top == 0 {
            delta = 0;
            if self.p.timers[t].ocr_update == OCR_TOP {
                self.latch_ocr(t);
            }
        }
        while delta > 0 {
            if self.p.timers[t].counting_up {
                value += 1;
                if value == top && !tcnt_updated {
                    self.p.timers[t].counting_up = false;
                    if self.p.timers[t].ocr_update == OCR_TOP {
                        self.latch_ocr(t);
                    }
                }
            } else {
                value -= 1;
                if value == 0 && !tcnt_updated {
                    self.p.timers[t].counting_up = true;
                    self.set_interrupt_flag(t * 3);
                    if self.p.timers[t].ocr_update == OCR_BOTTOM {
                        self.latch_ocr(t);
                    }
                }
            }
            if !tcnt_updated {
                if value == ocr_a {
                    self.set_interrupt_flag(t * 3 + 1);
                    let c = self.p.timers[t].comp_a;
                    if c != 0 {
                        self.update_comp_pin(t, c, false, false);
                    }
                }
                if value == ocr_b {
                    self.set_interrupt_flag(t * 3 + 2);
                    let c = self.p.timers[t].comp_b;
                    if c != 0 {
                        self.update_comp_pin(t, c, true, false);
                    }
                }
            }
            delta -= 1;
        }
        // JS `value & MAX` truncates to int32 first.
        i64::from(value as i32) & max
    }

    /// `timer.count(reschedule, external)`.
    fn timer_count(&mut self, t: usize, reschedule: bool, external: bool) {
        let cfg = &TCFG[t];
        let (divider, last_cycle) = (self.p.timers[t].divider, self.p.timers[t].last_cycle);
        let cycles = self.cycles as i64;
        let delta = cycles - last_cycle;
        if (divider != 0 && delta >= divider) || external {
            let counter_delta = if external { 1 } else { delta / divider };
            self.p.timers[t].last_cycle += counter_delta * divider;
            let val = self.p.timers[t].tcnt;
            let mode = self.p.timers[t].mode;
            let top = self.timer_top(t);
            let phase_pwm = matches!(mode, PwmPhaseCorrect | PwmPhaseFrequencyCorrect);
            let new_val = if phase_pwm {
                self.phase_pwm_count(t, val, counter_delta)
            } else {
                (val + counter_delta) % (top + 1)
            };
            let overflow = val + counter_delta > top;
            if !self.p.timers[t].tcnt_updated {
                self.p.timers[t].tcnt = new_val;
                if !phase_pwm {
                    self.timer_updated(t, new_val, val);
                }
            }
            if !phase_pwm {
                if mode == FastPwm && overflow {
                    let (ca, cb) = (self.p.timers[t].comp_a, self.p.timers[t].comp_b);
                    if ca != 0 {
                        self.update_comp_pin(t, ca, false, true);
                    }
                    if cb != 0 {
                        self.update_comp_pin(t, cb, true, true);
                    }
                }
                if self.p.timers[t].ocr_update == OCR_BOTTOM && overflow {
                    self.latch_ocr(t);
                }
                if overflow && (self.p.timers[t].tov_update == TOV_TOP || top == cfg.max) {
                    self.set_interrupt_flag(t * 3);
                }
            }
        }
        if self.p.timers[t].tcnt_updated {
            let tm = &mut self.p.timers[t];
            tm.tcnt = tm.tcnt_next;
            tm.tcnt_updated = false;
            let tcnt = tm.tcnt;
            let update = tm.ocr_update;
            let top = self.timer_top(t);
            if (tcnt == 0 && update == OCR_BOTTOM) || (tcnt == top && update == OCR_TOP) {
                self.latch_ocr(t);
            }
        }
        if self.p.timers[t].update_divider {
            let cs = (self.data[cfg.tccrb] & 7) as usize;
            let new_divider = cfg.dividers[cs];
            self.p.timers[t].last_cycle = if new_divider != 0 {
                self.cycles as i64
            } else {
                0
            };
            self.p.timers[t].update_divider = false;
            self.p.timers[t].divider = new_divider;
            if cfg.ext_pin.is_some() && !self.p.timers[t].ext_port_set {
                self.p.timers[t].ext_port_set = true;
            }
            if let (Some(pin), true) = (cfg.ext_pin, self.p.timers[t].ext_port_set) {
                self.p.ports[PORT_D].ext_listener[pin] = -1;
            }
            if new_divider != 0 {
                let last = self.p.timers[t].last_cycle;
                self.add_clock_event(
                    EventKind::Timer(t as u8),
                    last + new_divider - self.cycles as i64,
                );
            } else if let (Some(pin), true) = (cfg.ext_pin, cs == 6 || cs == 7) {
                self.p.ports[PORT_D].ext_listener[pin] = t as i8;
                self.p.timers[t].ext_rising = cs == 7;
            }
            return;
        }
        if reschedule && divider != 0 {
            let last = self.p.timers[t].last_cycle;
            self.add_clock_event(
                EventKind::Timer(t as u8),
                last + divider - self.cycles as i64,
            );
        }
    }

    fn external_clock_callback(&mut self, t: usize, value: bool) {
        if value == self.p.timers[t].ext_rising {
            self.timer_count(t, false, true);
        }
    }

    // ---- USART0 (usart.ts) ---------------------------------------------------------------------------------------

    fn usart_write_udr(&mut self, value: i32) {
        // onByteTransmit (avrCore): assemble lines, applying MAX_SERIAL_LINES / MAX_SERIAL_LINE_CHARS.
        let now = now_ms(self.cycles);
        let rec = &mut self.p.rec;
        if value == 10 {
            if rec.total_lines < MAX_SERIAL_LINES {
                rec.total_lines += 1;
                rec.lines.extend_from_slice(&now.to_le_bytes());
                rec.lines
                    .extend_from_slice(&(rec.partial.len() as u16).to_le_bytes());
                rec.lines.extend_from_slice(&rec.partial);
            }
            rec.partial.clear();
        } else if value != 13 && rec.partial.len() < MAX_SERIAL_LINE_CHARS {
            rec.partial.push(value as u8);
        }
        let cycles = self.cycles_per_char();
        self.add_clock_event(EventKind::UsartTx, cycles);
        self.clear_interrupt(IRQ_TXC, true);
        self.clear_interrupt(IRQ_UDRE, true);
    }

    fn cycles_per_char(&self) -> i64 {
        let ucsrc = i32::from(self.data[0xc2]);
        let ucsz = ((ucsrc & 6) >> 1) | (i32::from(self.data[0xc1]) & 4);
        let bits = match ucsz {
            0 => 5,
            1 => 6,
            2 => 7,
            3 => 8,
            _ => 9,
        };
        let stop = if ucsrc & 8 != 0 { 2 } else { 1 };
        let parity = i64::from(ucsrc & 0x20 != 0);
        let symbols = 1 + bits + stop + parity;
        let ubrr = (i64::from(self.data[0xc5]) << 8) | i64::from(self.data[0xc4]);
        let multiplier = if self.data[0xc0] & 2 != 0 { 8 } else { 16 };
        (ubrr + 1) * multiplier * symbols
    }

    /// USART `reset()`, run once when avrCore constructs the peripheral.
    pub(crate) fn usart_reset(&mut self) {
        self.data[0xc0] = 0x20;
        self.data[0xc1] = 0;
        self.data[0xc2] = 0x06;
    }

    // ---- debugging / harness ---------------------------------------------------------------------------------------

    /// Flattened internal state for the lockstep harness (layout documented in scripts/test-avr-rust-parity.mjs).
    pub fn debug_state(&self) -> Vec<f64> {
        let p = &self.p;
        let mut v = vec![f64::from(p.next_irq), f64::from(p.max_irq)];
        let pending: Vec<_> = (0..=p.max_irq as usize)
            .filter(|&a| p.pending[a] != NO_IRQ)
            .collect();
        v.push(pending.len() as f64);
        for a in pending {
            v.push(a as f64);
            v.push(f64::from(u8::from(p.irqs[p.pending[a] as usize].constant)));
        }
        v.push(p.events.len() as f64);
        for (c, k) in &p.events {
            v.push(*c as f64);
            v.push(match k {
                EventKind::Timer(t) => f64::from(*t),
                EventKind::UsartTx => 3.0,
            });
        }
        for tm in &p.timers {
            let mode = match tm.mode {
                Normal => 0,
                PwmPhaseCorrect => 1,
                Ctc => 2,
                FastPwm => 3,
                PwmPhaseFrequencyCorrect => 4,
                Reserved => 5,
            };
            v.extend([
                tm.last_cycle as f64,
                tm.ocr_a as f64,
                tm.next_ocr_a as f64,
                tm.ocr_b as f64,
                tm.next_ocr_b as f64,
                tm.icr as f64,
                tm.tcnt as f64,
                tm.tcnt_next as f64,
                f64::from(u8::from(tm.tcnt_updated)),
                f64::from(u8::from(tm.update_divider)),
                f64::from(u8::from(tm.counting_up)),
                tm.divider as f64,
                f64::from(tm.ocr_update),
                f64::from(tm.tov_update),
                f64::from(mode),
                tm.top_value as f64,
                f64::from(tm.comp_a),
                f64::from(tm.comp_b),
                tm.high_temp as f64,
                f64::from(u8::from(tm.ext_rising)),
            ]);
        }
        for port in &p.ports {
            v.extend([
                f64::from(port.pin_value),
                f64::from(port.override_mask),
                f64::from(port.override_value),
                f64::from(port.last_value),
                f64::from(port.last_ddr),
                f64::from(port.last_pin),
            ]);
            v.extend(port.ext_listener.iter().map(|&l| f64::from(l)));
        }
        v.push(f64::from(u8::from(p.irqs[IRQ_INT0].constant)));
        v.push(f64::from(u8::from(p.irqs[IRQ_INT0 + 1].constant)));
        v.extend([
            f64::from(p.rec.mask),
            f64::from(p.rec.total_events),
            f64::from(u8::from(p.rec.truncated)),
            p.rec.partial.len() as f64,
            f64::from(p.rec.total_lines),
        ]);
        v
    }

    /// Build a CPU with avrCore's peripherals attached (timers 0-2, ports D and B, USART0 at 16 MHz).
    pub fn new_uno(prog: &[u16]) -> Option<Cpu> {
        let mut cpu = Cpu::new(prog)?;
        cpu.flags = hook_flags();
        cpu.p = Periph::new();
        for t in 0..3 {
            cpu.update_wgm_config(t);
        }
        cpu.usart_reset();
        debug_assert_eq!(DATA_LEN, 8448);
        Some(cpu)
    }

    /// `now()` of avrCore in milliseconds.
    pub fn time_ms(&self) -> f64 {
        now_ms(self.cycles)
    }

    /// avrCore `runTo(timeMs)`: clamp, then `while (cycles < target && !truncated) { avrInstruction; tick }`.
    pub fn run_to_ms(&mut self, time_ms: f64) {
        if time_ms.is_nan() {
            return;
        }
        let target = (time_ms.clamp(0.0, MAX_EMULATED_MS) / 1000.0) * CLOCK_HZ;
        let limit = target.ceil() as u64; // cycles < target  <=>  cycles < ceil(target)
        while self.cycles < limit && !self.p.rec.truncated {
            self.step();
            self.tick();
        }
    }

    /// avrCore's `done` flag.
    pub fn is_done(&self) -> bool {
        self.p.rec.truncated || self.cycles as f64 >= (MAX_EMULATED_MS / 1000.0) * CLOCK_HZ
    }

    pub fn truncated(&self) -> bool {
        self.p.rec.truncated
    }

    /// Drop everything recorded so far (after the host has copied it out), keeping the cumulative limits.
    pub fn drain_records(&mut self) {
        self.p.rec.times.clear();
        self.p.rec.masks.clear();
        self.p.rec.lines.clear();
    }

    pub fn pin_times(&self) -> &[f64] {
        &self.p.rec.times
    }

    pub fn pin_masks(&self) -> &[u16] {
        &self.p.rec.masks
    }

    pub fn line_bytes(&self) -> &[u8] {
        &self.p.rec.lines
    }
}
