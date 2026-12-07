//! Minimal C-ABI shim for wasm32 (no wasm-bindgen). All `unsafe` in the crate lives in this file.
//!
//! Protocol: the host calls `alloc(len)`, writes the UTF-8 JSON circuit there, calls
//! `solve_circuit(ptr, len)` (or `solve_circuit_with_limit`), reads the packed result
//! `(ptr << 32) | len` as UTF-8 JSON, then calls `dealloc` on both the input and the result buffer.
//! wasm32 pointers are 32 bits, so the packing is lossless.

use crate::solve_circuit_json;

/// Allocates `len` zeroed bytes owned by the host until it passes them back to [`dealloc`].
#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    Box::into_raw(vec![0u8; len].into_boxed_slice()).cast::<u8>()
}

/// Frees a buffer from [`alloc`] or a result of `solve_circuit`.
///
/// # Safety
/// `ptr`/`len` must be exactly a pair returned by this module and not yet freed.
#[no_mangle]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    if ptr.is_null() {
        return;
    }
    // SAFETY: the caller guarantees `ptr`/`len` came from `Box<[u8]>::into_raw` with this length (see
    // `alloc` and `pack`), and is freed once, so rebuilding the box reclaims the same allocation.
    drop(unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(ptr, len)) });
}

fn pack(json: String) -> u64 {
    let bytes = json.into_bytes().into_boxed_slice();
    let len = bytes.len() as u64;
    let ptr = Box::into_raw(bytes).cast::<u8>() as usize as u64;
    (ptr << 32) | len
}

/// # Safety
/// `ptr`/`len` must describe a live, initialised buffer from [`alloc`].
unsafe fn solve(ptr: *const u8, len: usize, limit: Option<f64>) -> u64 {
    // SAFETY: the caller guarantees `ptr` is valid for reads of `len` initialised bytes for this call.
    let bytes = unsafe { std::slice::from_raw_parts(ptr, len) };
    let json = String::from_utf8_lossy(bytes);
    pack(solve_circuit_json(&json, limit))
}

/// Solves the JSON circuit at `ptr`/`len` with the default LED search limit.
///
/// # Safety
/// `ptr`/`len` must describe a live buffer from [`alloc`].
#[no_mangle]
pub unsafe extern "C" fn solve_circuit(ptr: *const u8, len: usize) -> u64 {
    // SAFETY: forwarded caller contract.
    unsafe { solve(ptr, len, None) }
}

/// As [`solve_circuit`] with an explicit LED search iteration limit (`maxIterations` of the TypeScript API).
///
/// # Safety
/// `ptr`/`len` must describe a live buffer from [`alloc`].
#[no_mangle]
pub unsafe extern "C" fn solve_circuit_with_limit(
    ptr: *const u8,
    len: usize,
    max_iterations: f64,
) -> u64 {
    // SAFETY: forwarded caller contract.
    unsafe { solve(ptr, len, Some(max_iterations)) }
}
