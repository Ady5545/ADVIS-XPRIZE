//! Errors the Rust core can report where the TypeScript original would throw or never be called.

use std::fmt;

/// A failure that has no TypeScript counterpart in the returned `CircuitResult`.
///
/// At the JSON boundary every variant becomes a refused result carrying one
/// `INVALID_STRUCTURE` error diagnostic whose message is the `Display` text.
#[derive(Debug)]
pub enum CircuitError {
    /// The input text was not valid JSON (TypeScript callers pass objects, never text).
    Json(serde_json::Error),
    /// A predecessor chain was missing where the TypeScript code uses `via.get(at)!`
    /// and would throw a `TypeError`. Not reachable for validated circuits.
    BrokenPredecessorChain,
}

impl fmt::Display for CircuitError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Json(error) => write!(f, "The circuit is not valid JSON: {error}."),
            Self::BrokenPredecessorChain => {
                f.write_str("Internal solver error: a longest-path predecessor was missing.")
            }
        }
    }
}

impl std::error::Error for CircuitError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::Json(error) => Some(error),
            Self::BrokenPredecessorChain => None,
        }
    }
}

impl From<serde_json::Error> for CircuitError {
    fn from(error: serde_json::Error) -> Self {
        Self::Json(error)
    }
}
