//! Raw C-ABI shim for WebAssembly hosts (no wasm-bindgen). All `unsafe` in the crate lives here.
//! It is compiled on every target (so it can be unit tested natively) but only used from wasm.
//!
//! Memory protocol: the host calls `advis_alloc(bytes)` (8-byte aligned), writes the program (u16
//! little endian words) into it, calls `advis_avr_new`, and frees the region with `advis_dealloc`
//! (the CPU keeps its own copy). `advis_avr_data` returns a pointer to the CPU's 8448-byte data space
//! (registers, I/O, SRAM; SREG at 95, SP at 93/94) which the host may read and write directly; it stays
//! valid until `advis_avr_free`. Cycles cross the boundary as f64 (exact below 2^53, like avr8js).

use crate::{Cpu, DATA_LEN};
use std::alloc::{alloc, dealloc, Layout};

const ALIGN: usize = 8;

fn layout(bytes: usize) -> Option<Layout> {
    Layout::from_size_align(bytes.max(1), ALIGN).ok()
}

/// Allocate `bytes` (at least 1) bytes aligned to 8. Returns null on failure.
#[no_mangle]
pub extern "C" fn advis_alloc(bytes: usize) -> *mut u8 {
    match layout(bytes) {
        // SAFETY: the layout has non-zero size.
        Some(l) => unsafe { alloc(l) },
        None => std::ptr::null_mut(),
    }
}

/// Free a region from `advis_alloc` given its original byte size.
///
/// # Safety
/// `ptr` must come from `advis_alloc(bytes)` with the same `bytes` and not be freed already.
#[no_mangle]
pub unsafe extern "C" fn advis_dealloc(ptr: *mut u8, bytes: usize) {
    if let (false, Some(l)) = (ptr.is_null(), layout(bytes)) {
        // SAFETY: guaranteed by the caller contract above (same pointer and size as the allocation).
        unsafe { dealloc(ptr, l) }
    }
}

/// Create a CPU from `words` little-endian u16 program words. Returns null for an empty or oversized
/// program or a null pointer.
///
/// # Safety
/// `prog` must be 2-byte aligned and valid for reads of `words` u16 values (or null).
#[no_mangle]
pub unsafe extern "C" fn advis_avr_new(prog: *const u16, words: u32) -> *mut Cpu {
    if prog.is_null() {
        return std::ptr::null_mut();
    }
    // SAFETY: non-null, aligned and valid for `words` u16 per the contract.
    let program = unsafe { std::slice::from_raw_parts(prog, words as usize) };
    match Cpu::new(program) {
        Some(cpu) => Box::into_raw(Box::new(cpu)),
        None => std::ptr::null_mut(),
    }
}

/// Destroy a CPU.
///
/// # Safety
/// `cpu` must come from `advis_avr_new` and not be freed already (or be null).
#[no_mangle]
pub unsafe extern "C" fn advis_avr_free(cpu: *mut Cpu) {
    if !cpu.is_null() {
        // SAFETY: the pointer came from `Box::into_raw` in `advis_avr_new` and is freed once.
        drop(unsafe { Box::from_raw(cpu) });
    }
}

/// Pointer to the CPU's data space (`DATA_LEN` = 8448 bytes).
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_data(cpu: *mut Cpu) -> *mut u8 {
    // SAFETY: `cpu` is live per the contract; the data array is boxed so its address is stable.
    unsafe { (*cpu).data.as_mut_ptr() }
}

/// Size in bytes of the data space.
#[no_mangle]
pub extern "C" fn advis_avr_data_len() -> u32 {
    DATA_LEN as u32
}

/// Execute `count` instructions.
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_step(cpu: *mut Cpu, count: u32) {
    // SAFETY: `cpu` is live and not aliased per the contract.
    let cpu = unsafe { &mut *cpu };
    for _ in 0..count {
        cpu.step();
    }
}

/// Execute until `cycles >= target` (negative or NaN targets run nothing).
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_run_until(cpu: *mut Cpu, target: f64) {
    // SAFETY: `cpu` is live and not aliased per the contract.
    unsafe { &mut *cpu }.run_until(target as u64);
}

/// Program counter in words (`i32::MIN` means JS NaN).
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_pc(cpu: *const Cpu) -> i32 {
    // SAFETY: `cpu` is live per the contract.
    unsafe { &*cpu }.pc
}

/// Set the program counter.
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_set_pc(cpu: *mut Cpu, pc: i32) {
    // SAFETY: `cpu` is live and not aliased per the contract.
    unsafe { &mut *cpu }.pc = pc;
}

/// Clock cycle counter.
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_cycles(cpu: *const Cpu) -> f64 {
    // SAFETY: `cpu` is live per the contract.
    unsafe { &*cpu }.cycles as f64
}

/// Set the clock cycle counter.
///
/// # Safety
/// `cpu` must be a live CPU from `advis_avr_new`.
#[no_mangle]
pub unsafe extern "C" fn advis_avr_set_cycles(cpu: *mut Cpu, cycles: f64) {
    // SAFETY: `cpu` is live and not aliased per the contract.
    unsafe { &mut *cpu }.cycles = cycles as u64;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wasm_shim_roundtrip() {
        let mut prog = vec![0x9a25, 0x9a2d];
        prog.extend([0u16; 8]);
        // SAFETY: pointers come from the shim itself and are used within their contracts.
        unsafe {
            let ptr = advis_alloc(prog.len() * 2).cast::<u16>();
            assert!(!ptr.is_null());
            for (i, w) in prog.iter().enumerate() {
                ptr.add(i).write(*w);
            }
            let cpu = advis_avr_new(ptr, prog.len() as u32);
            advis_dealloc(ptr.cast(), prog.len() * 2);
            assert!(!cpu.is_null());
            advis_avr_step(cpu, 2);
            assert_eq!(advis_avr_pc(cpu), 2);
            assert_eq!(advis_avr_cycles(cpu), 4.0);
            assert_eq!(*advis_avr_data(cpu).add(0x25), 0x20);
            advis_avr_run_until(cpu, 100.0);
            assert!(advis_avr_cycles(cpu) >= 100.0);
            advis_avr_set_pc(cpu, 0);
            advis_avr_set_cycles(cpu, 0.0);
            assert_eq!(advis_avr_pc(cpu), 0);
            advis_avr_free(cpu);
            assert!(advis_avr_new(std::ptr::null(), 4).is_null());
            let empty = [0u16; 1];
            assert!(advis_avr_new(empty.as_ptr(), 0).is_null());
            advis_avr_free(std::ptr::null_mut());
        }
        assert_eq!(advis_avr_data_len(), 8448);
    }
}
