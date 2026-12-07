//! Rust port of the ADVIS DC circuit solver (`CircuitModel.ts` + `CircuitSolver.ts`).
//!
//! The WebAssembly boundary is JSON text in, JSON text out ([`solve_circuit_json`]); the C-ABI shim lives
//! in the `ffi` module (wasm32 only). Malformed JSON, which the TypeScript API cannot receive, yields a
//! refused result with one `INVALID_STRUCTURE` diagnostic instead of an error or a panic.
//!
//! Numbers: the solver never produces NaN or infinity (inputs are range-checked and a non-finite
//! solution is rejected as singular). Were one ever serialised it would become `null`, as in
//! `JSON.stringify`.

#![deny(unsafe_code)]
#![cfg_attr(
    not(test),
    deny(clippy::unwrap_used, clippy::expect_used, clippy::panic)
)]

pub mod error;
#[cfg(target_arch = "wasm32")]
#[allow(unsafe_code)]
mod ffi;
pub mod jsnum;
pub mod model;
pub mod solver;

pub use error::CircuitError;
pub use model::{CircuitDiagnostic, DiagnosticCode, Severity};
pub use solver::{solve_circuit, CircuitResult, CIRCUIT_ASSUMPTIONS};

use model::CircuitDiagnostic as Diagnostic;

/// Returned if serialisation itself fails (not reachable: every key is a string, every float serialises).
const FALLBACK_JSON: &str = r#"{"status":"ANALYTICAL_EDUCATIONAL_APPROXIMATION","assumptions":[],"solved":false,"diagnostics":[{"code":"INVALID_STRUCTURE","severity":"ERROR","message":"Internal serialisation error.","componentIds":[]}]}"#;

/// Solves the circuit in `json` and returns the `CircuitResult` as JSON. Never panics, never fails:
/// any [`CircuitError`] is reported as a refused result.
pub fn solve_circuit_json(json: &str, max_iterations: Option<f64>) -> String {
    let result = serde_json::from_str::<serde_json::Value>(json)
        .map_err(CircuitError::from)
        .and_then(|value| solve_circuit(&value, max_iterations))
        .unwrap_or_else(|error| {
            CircuitResult::refused(vec![Diagnostic::error(
                DiagnosticCode::InvalidStructure,
                error.to_string(),
                Vec::new(),
            )])
        });
    serde_json::to_string(&result).unwrap_or_else(|_| FALLBACK_JSON.to_owned())
}
