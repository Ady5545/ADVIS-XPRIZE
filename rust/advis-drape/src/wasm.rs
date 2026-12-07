//! Raw C-ABI shim for WebAssembly hosts (no wasm-bindgen). All `unsafe` in the crate lives here.
//! It is compiled on every target (so it can be unit tested natively) but only used from wasm.
//!
//! Memory protocol: the host calls `advis_alloc(bytes)` (8-byte aligned), writes inputs into the
//! returned region of linear memory, calls `advis_drape`, reads the result, then frees every
//! region with `advis_dealloc(ptr, bytes)` using the same byte size it allocated with.
//!
//! `advis_drape` layout (all little-endian, patches concatenated in order):
//! - `positions`: f64, sum(`pos_lens`) values; `pos_lens[p]` = number of f64 of patch p (3 per vertex)
//! - `indices`:   u32, sum(`idx_lens`) values; `idx_lens[p]` = number of u32 of patch p (3 per triangle)
//! - `pos_lens`, `idx_lens`: `patch_count` u32 each
//! - body/options scalars: `pinned_above, waist, hip, hip_depth, depth` (f64), `steps` (u32)
//! - `out_info`: pointer to one u32. On success it receives the result length in f32 values
//!   (= sum(`pos_lens`)) and the return value is a result buffer of that many f32, patches
//!   concatenated, to be freed with `advis_dealloc(ptr, len * 4)`. On failure the return is null and
//!   `out_info` receives an error code: 1 invalid options, 2 bad positions length, 3 bad indices
//!   length, 4 index out of range, 5 non-finite position, 6 too large, 7 bad arguments.

use crate::{drape, DrapeError, DrapeOptions, ElliptBody, Patch};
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

/// Free a region from `advis_alloc` (or a result buffer) given its original byte size.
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

fn code(e: &DrapeError) -> u32 {
    match e {
        DrapeError::InvalidOptions => 1,
        DrapeError::BadPositionsLength { .. } => 2,
        DrapeError::BadIndicesLength { .. } => 3,
        DrapeError::IndexOutOfRange { .. } => 4,
        DrapeError::NonFinitePosition { .. } => 5,
        DrapeError::TooLarge => 6,
    }
}

/// Run the solver on the flat layout documented in the module header.
///
/// # Safety
/// Every pointer must be non-null, 8-byte aligned (as returned by `advis_alloc`) and valid for
/// reads (writes for `out_info`) of the lengths implied by `patch_count`, `pos_lens` and `idx_lens`.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub unsafe extern "C" fn advis_drape(
    positions: *const f64,
    indices: *const u32,
    pos_lens: *const u32,
    idx_lens: *const u32,
    patch_count: u32,
    pinned_above: f64,
    waist_radius: f64,
    hip_radius: f64,
    hip_depth: f64,
    depth: f64,
    steps: u32,
    out_info: *mut u32,
) -> *mut f32 {
    if out_info.is_null() {
        return std::ptr::null_mut();
    }
    let fail = |c: u32| {
        // SAFETY: `out_info` is non-null (checked) and valid for one u32 write per the contract.
        unsafe { out_info.write(c) };
        std::ptr::null_mut()
    };
    if [
        positions.cast::<u8>(),
        indices.cast(),
        pos_lens.cast(),
        idx_lens.cast(),
    ]
    .iter()
    .any(|p| p.is_null())
    {
        return fail(7);
    }
    let n = patch_count as usize;
    // SAFETY: the length arrays hold `patch_count` u32 each, per the contract.
    let (pl, il) = unsafe {
        (
            std::slice::from_raw_parts(pos_lens, n),
            std::slice::from_raw_parts(idx_lens, n),
        )
    };
    let (Some(ptotal), Some(itotal)) = (
        pl.iter()
            .try_fold(0usize, |a, &l| a.checked_add(l as usize)),
        il.iter()
            .try_fold(0usize, |a, &l| a.checked_add(l as usize)),
    ) else {
        return fail(7);
    };
    // SAFETY: the buffers hold sum(lens) elements, per the contract; alignment is 8 from `advis_alloc`.
    let (mut pos, mut idx) = unsafe {
        (
            std::slice::from_raw_parts(positions, ptotal),
            std::slice::from_raw_parts(indices, itotal),
        )
    };
    let mut patches = Vec::with_capacity(n);
    for (&pn, &inn) in pl.iter().zip(il) {
        let (p, rest_p) = pos.split_at(pn as usize);
        let (i, rest_i) = idx.split_at(inn as usize);
        (pos, idx) = (rest_p, rest_i);
        patches.push(Patch {
            positions: p,
            indices: i,
        });
    }
    let opts = DrapeOptions {
        pinned_above,
        body: ElliptBody {
            waist_radius,
            hip_radius,
            hip_depth,
            depth,
        },
        steps,
    };
    let out = match drape(&patches, &opts) {
        Ok(out) => out,
        Err(e) => return fail(code(&e)),
    };
    let Ok(len) = u32::try_from(ptotal) else {
        return fail(6);
    };
    let buf = advis_alloc(ptotal * 4).cast::<f32>();
    if buf.is_null() {
        return fail(6);
    }
    for (k, v) in out.iter().flatten().enumerate() {
        // SAFETY: `buf` has room for `ptotal` f32 and the output holds exactly that many values.
        unsafe { buf.add(k).write(*v) };
    }
    // SAFETY: `out_info` valid for one u32 write per the contract.
    unsafe { out_info.write(len) };
    buf
}
