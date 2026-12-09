//! Native reference throughput: BLINK for 10 s of emulated time at 16 MHz, median of 5.
use advis_avr::Cpu;
use std::time::Instant;

const WAIT: [u16; 7] = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];

fn main() {
    let mut prog = vec![0x9a25, 0x9a2d];
    prog.extend(WAIT);
    prog.push(0x982d);
    prog.extend(WAIT);
    prog.push(0xcfef);
    let target = 16_000_000u64 * 10;
    let mut runs = Vec::new();
    for _ in 0..5 {
        let mut cpu = Cpu::new(&prog).expect("program");
        let t = Instant::now();
        cpu.run_until(target);
        let s = t.elapsed().as_secs_f64();
        std::hint::black_box(&cpu);
        runs.push(cpu.cycles as f64 / s);
    }
    runs.sort_by(f64::total_cmp);
    println!("native BLINK cycles/s (median of 5): {:.0}", runs[2]);
}
