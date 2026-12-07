//! Circuit data model, validation of untrusted input, union-find grouping and netlist building.
//! Port of the parts of `src/electronics/CircuitModel.ts` that `CircuitSolver.ts` needs.

use std::collections::{HashMap, HashSet};

use serde::Serialize;
use serde_json::Value;

use crate::jsnum::js_number_to_string;

pub const BREADBOARD_COLUMNS: u32 = 30;
pub const MAX_CIRCUIT_COMPONENTS: usize = 64;
pub const MAX_CIRCUIT_WIRES: usize = 128;

/// Accepted `[min, max]` values per setting; anything outside is rejected as invalid.
const VOLTAGE_V: (f64, f64) = (0.1, 48.0);
const RESISTANCE_OHM: (f64, f64) = (0.1, 1e7);
const FORWARD_VOLTAGE_V: (f64, f64) = (0.1, 10.0);

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum DiagnosticCode {
    InvalidStructure,
    InvalidValue,
    InvalidHole,
    OccupiedHole,
    SourceShort,
    LedNoCurrentLimit,
    SingularSystem,
    NotConverged,
    ReversedLed,
    OpenCircuit,
    FloatingPart,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum Severity {
    Error,
    Warning,
}

/// Field order is the key order of the TypeScript object literal.
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CircuitDiagnostic {
    pub code: DiagnosticCode,
    pub severity: Severity,
    pub message: String,
    pub component_ids: Vec<String>,
}

impl CircuitDiagnostic {
    pub fn error(code: DiagnosticCode, message: impl Into<String>, ids: Vec<String>) -> Self {
        Self {
            code,
            severity: Severity::Error,
            message: message.into(),
            component_ids: ids,
        }
    }

    pub fn warning(code: DiagnosticCode, message: impl Into<String>, ids: Vec<String>) -> Self {
        Self {
            code,
            severity: Severity::Warning,
            message: message.into(),
            component_ids: ids,
        }
    }
}

/// Pin order: `Source` [positive, negative]; `Led` [anode, cathode].
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Kind {
    Source { voltage_v: f64 },
    Resistor { resistance_ohm: f64 },
    Led { forward_voltage_v: f64 },
    Button { closed: bool },
}

#[derive(Clone, Debug, PartialEq)]
pub struct Component {
    pub id: String,
    pub pins: [String; 2],
    pub kind: Kind,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Wire {
    pub id: String,
    pub from: String,
    pub to: String,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Circuit {
    pub components: Vec<Component>,
    pub wires: Vec<Wire>,
}

/// Terminal strip of a hole: `"1T"`..`"30T"` (a-e), `"1B"`..`"30B"` (f-j); rails `"T+"`, `"T-"`, `"B+"`, `"B-"`.
/// Equivalent of `/^(?:([a-j])|([TB][+-]))([1-9]\d?)$/` plus the column limit.
pub fn strip_of_hole(hole: &str) -> Option<String> {
    let bytes = hole.as_bytes();
    let (rail, column) = match *bytes {
        [b'T' | b'B', b'+' | b'-', ref rest @ ..] => (Some(&hole[..2]), rest),
        [b'a'..=b'j', ref rest @ ..] => (None, rest),
        _ => return None,
    };
    let number = match *column {
        [d @ b'1'..=b'9'] => u32::from(d - b'0'),
        [d @ b'1'..=b'9', u @ b'0'..=b'9'] => u32::from(d - b'0') * 10 + u32::from(u - b'0'),
        _ => return None,
    };
    if number > BREADBOARD_COLUMNS {
        return None;
    }
    Some(match rail {
        Some(rail) => rail.to_owned(),
        None => format!("{number}{}", if bytes[0] <= b'e' { 'T' } else { 'B' }),
    })
}

/// `^[A-Za-z][\w-]{0,63}$`
fn is_simple_id(id: &str) -> bool {
    let bytes = id.as_bytes();
    bytes.len() <= 64
        && bytes.first().is_some_and(u8::is_ascii_alphabetic)
        && bytes
            .iter()
            .all(|b| b.is_ascii_alphanumeric() || *b == b'_' || *b == b'-')
}

struct Validator<'a> {
    errors: Vec<CircuitDiagnostic>,
    ids: HashSet<&'a str>,
    occupied: HashSet<&'a str>,
}

impl<'a> Validator<'a> {
    fn fail(&mut self, code: DiagnosticCode, message: String, ids: Vec<String>) {
        self.errors
            .push(CircuitDiagnostic::error(code, message, ids));
    }

    fn claim_id(&mut self, entry: &'a Value) -> Option<&'a str> {
        let id = entry.get("id").and_then(Value::as_str);
        match id {
            Some(id) if is_simple_id(id) && self.ids.insert(id) => Some(id),
            _ => {
                let message = "Every part and wire needs a unique, simple id.".to_owned();
                self.fail(DiagnosticCode::InvalidStructure, message, Vec::new());
                None
            }
        }
    }

    /// Returns the hole when it exists and was free.
    fn claim_hole(&mut self, hole: Option<&'a Value>, owner: &str) -> Option<&'a str> {
        match hole.and_then(Value::as_str) {
            Some(hole) if strip_of_hole(hole).is_some() => {
                if self.occupied.insert(hole) {
                    return Some(hole);
                }
                let message = format!("Hole {hole} already holds another lead.");
                self.fail(
                    DiagnosticCode::OccupiedHole,
                    message,
                    vec![owner.to_owned()],
                );
            }
            _ => {
                let message = format!("{owner} uses a hole that does not exist.");
                self.fail(DiagnosticCode::InvalidHole, message, vec![owner.to_owned()]);
            }
        }
        None
    }
}

fn limited_number(setting: Option<&Value>, (minimum, maximum): (f64, f64)) -> Option<f64> {
    let setting = setting.and_then(Value::as_f64)?;
    (setting.is_finite() && !(setting < minimum || setting > maximum)).then_some(setting)
}

/// Validates untrusted input and returns a clean copy (unknown fields dropped), or the reasons it is invalid.
pub fn validate_circuit(value: &Value) -> Result<Circuit, Vec<CircuitDiagnostic>> {
    let lists = value.as_object().and_then(|input| {
        let components = input.get("components")?.as_array()?;
        let wires = input.get("wires")?.as_array()?;
        (components.len() <= MAX_CIRCUIT_COMPONENTS && wires.len() <= MAX_CIRCUIT_WIRES)
            .then_some((components, wires))
    });
    let Some((components, wires)) = lists else {
        let message = format!(
            "A circuit needs component and wire lists (at most {} and {}).",
            js_number_to_string(MAX_CIRCUIT_COMPONENTS as f64),
            js_number_to_string(MAX_CIRCUIT_WIRES as f64),
        );
        return Err(vec![CircuitDiagnostic::error(
            DiagnosticCode::InvalidStructure,
            message,
            Vec::new(),
        )]);
    };

    let mut v = Validator {
        errors: Vec::new(),
        ids: HashSet::new(),
        occupied: HashSet::new(),
    };
    let mut circuit = Circuit::default();
    for part in components {
        let Some(id) = v.claim_id(part) else { continue };
        let pins = part
            .get("pins")
            .and_then(Value::as_array)
            .filter(|pins| pins.len() == 2);
        let key = match part.get("type").and_then(Value::as_str) {
            Some("SOURCE") => "voltageV",
            Some("RESISTOR") => "resistanceOhm",
            Some("LED") => "forwardVoltageV",
            Some("BUTTON") => "closed",
            _ => "",
        };
        let Some(pins) = pins.filter(|_| !key.is_empty()) else {
            let message = format!("{id} has an unknown type or does not have two pins.");
            v.fail(
                DiagnosticCode::InvalidStructure,
                message,
                vec![id.to_owned()],
            );
            continue;
        };
        let first = v.claim_hole(pins.first(), id);
        let second = v.claim_hole(pins.get(1), id);
        let setting = part.get(key);
        let kind = if key == "closed" {
            let closed = setting.and_then(Value::as_bool);
            if closed.is_none() {
                v.fail(
                    DiagnosticCode::InvalidValue,
                    format!("{id}: closed must be true or false."),
                    vec![id.to_owned()],
                );
            }
            closed.map(|closed| Kind::Button { closed })
        } else {
            let limits = match key {
                "voltageV" => VOLTAGE_V,
                "resistanceOhm" => RESISTANCE_OHM,
                _ => FORWARD_VOLTAGE_V,
            };
            let number = limited_number(setting, limits);
            if number.is_none() {
                let message = format!(
                    "{id}: {key} must be a number from {} to {}.",
                    js_number_to_string(limits.0),
                    js_number_to_string(limits.1),
                );
                v.fail(DiagnosticCode::InvalidValue, message, vec![id.to_owned()]);
            }
            number.map(|number| match key {
                "voltageV" => Kind::Source { voltage_v: number },
                "resistanceOhm" => Kind::Resistor {
                    resistance_ohm: number,
                },
                _ => Kind::Led {
                    forward_voltage_v: number,
                },
            })
        };
        // A part with any problem leaves errors behind, so the circuit is never returned: no need to keep it.
        if let (Some(a), Some(b), Some(kind)) = (first, second, kind) {
            circuit.components.push(Component {
                id: id.to_owned(),
                pins: [a.to_owned(), b.to_owned()],
                kind,
            });
        }
    }
    for wire in wires {
        let Some(id) = v.claim_id(wire) else { continue };
        let from = v.claim_hole(wire.get("from"), id);
        let to = v.claim_hole(wire.get("to"), id);
        if let (Some(from), Some(to)) = (from, to) {
            circuit.wires.push(Wire {
                id: id.to_owned(),
                from: from.to_owned(),
                to: to.to_owned(),
            });
        }
    }
    if v.errors.is_empty() {
        Ok(circuit)
    } else {
        Err(v.errors)
    }
}

/// Union-find over dense indices. Unlike path-compressing variants it keeps the exact representative the
/// TypeScript `groupConnected` picks (`parent.set(rootB, rootA)`), which names the nets in results.
pub struct UnionFind {
    parent: Vec<usize>,
}

impl UnionFind {
    pub fn new(size: usize) -> Self {
        Self {
            parent: (0..size).collect(),
        }
    }

    pub fn find(&self, key: usize) -> usize {
        let mut root = key;
        while self.parent[root] != root {
            root = self.parent[root];
        }
        root
    }

    pub fn union(&mut self, a: usize, b: usize) {
        let (root_a, root_b) = (self.find(a), self.find(b));
        if root_a != root_b {
            self.parent[root_b] = root_a;
        }
    }
}

/// `groupConnected` over net indices below `size`.
pub fn group_connected(size: usize, links: impl IntoIterator<Item = [usize; 2]>) -> UnionFind {
    let mut groups = UnionFind::new(size);
    for [a, b] in links {
        groups.union(a, b);
    }
    groups
}

pub struct Part<'a> {
    pub component: &'a Component,
    /// Indices into `Netlist::net_names`, numbered by first use over parts and pins.
    pub nets: [usize; 2],
}

pub struct Netlist<'a> {
    /// The net id (a strip id after wires are applied) of each net index.
    pub net_names: Vec<String>,
    pub parts: Vec<Part<'a>>,
}

/// Expects a circuit that passed `validate_circuit`. Only wires merge strips; buttons are handled by the solver.
pub fn build_netlist(circuit: &Circuit) -> Netlist<'_> {
    let mut strips: HashMap<String, usize> = HashMap::new();
    let mut strip_names: Vec<String> = Vec::new();
    let mut intern = |hole: &str| -> usize {
        let strip = strip_of_hole(hole).unwrap_or_default();
        *strips.entry(strip).or_insert_with_key(|name| {
            strip_names.push(name.clone());
            strip_names.len() - 1
        })
    };
    let links: Vec<[usize; 2]> = circuit
        .wires
        .iter()
        .map(|wire| [intern(&wire.from), intern(&wire.to)])
        .collect();
    let pin_strips: Vec<[usize; 2]> = circuit
        .components
        .iter()
        .map(|c| [intern(&c.pins[0]), intern(&c.pins[1])])
        .collect();
    let groups = group_connected(strip_names.len(), links);

    let mut net_of_root: HashMap<usize, usize> = HashMap::new();
    let mut net_names = Vec::new();
    let mut net_of = |strip: usize| -> usize {
        let root = groups.find(strip);
        *net_of_root.entry(root).or_insert_with(|| {
            net_names.push(strip_names[root].clone());
            net_names.len() - 1
        })
    };
    let parts = circuit
        .components
        .iter()
        .zip(pin_strips)
        .map(|(component, [a, b])| Part {
            component,
            nets: [net_of(a), net_of(b)],
        })
        .collect();
    Netlist { net_names, parts }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn strips_match_the_regex() {
        assert_eq!(strip_of_hole("a7"), strip_of_hole("e7"));
        assert_eq!(strip_of_hole("f7"), strip_of_hole("j7"));
        assert_ne!(strip_of_hole("e7"), strip_of_hole("f7"));
        assert_eq!(strip_of_hole("T+1"), strip_of_hole("T+30"));
        assert_eq!(strip_of_hole("c12").as_deref(), Some("12T"));
        assert_eq!(strip_of_hole("g9").as_deref(), Some("9B"));
        assert_eq!(strip_of_hole("B-30").as_deref(), Some("B-"));
        for bad in [
            "k1",
            "a0",
            "a31",
            "a01",
            "T1",
            "",
            "A1",
            "__proto__",
            "a1\n",
            "a100",
            "T+",
            "a",
            "é1",
        ] {
            assert_eq!(strip_of_hole(bad), None, "{bad:?}");
        }
    }

    #[test]
    fn union_find_keeps_first_root() {
        let groups = group_connected(4, [[2, 1], [1, 0], [3, 3]]);
        assert_eq!(
            (
                groups.find(0),
                groups.find(1),
                groups.find(2),
                groups.find(3)
            ),
            (2, 2, 2, 3)
        );
    }

    #[test]
    fn rejects_bad_structure_with_messages() {
        let err = validate_circuit(&json!(null)).unwrap_err();
        assert_eq!(
            err[0].message,
            "A circuit needs component and wire lists (at most 64 and 128)."
        );
        let err = validate_circuit(&json!({
            "components": [{"id": "R1", "type": "RESISTOR", "pins": ["a1", "a1"], "resistanceOhm": 1e12}],
            "wires": []
        }))
        .unwrap_err();
        let messages: Vec<_> = err.iter().map(|d| d.message.as_str()).collect();
        assert_eq!(
            messages,
            [
                "Hole a1 already holds another lead.",
                "R1: resistanceOhm must be a number from 0.1 to 10000000."
            ]
        );
    }
}
