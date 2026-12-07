//! Rust-side mirror of the cases in `scripts/test-circuit-solver.mjs`. Bit-level parity with the
//! TypeScript solver is checked separately by `npm run test:circuit-parity`.

use advis_circuit::solve_circuit_json;
use serde_json::{json, Value};

fn solve(circuit: &Value, limit: Option<f64>) -> Value {
    serde_json::from_str(&solve_circuit_json(&circuit.to_string(), limit)).expect("result is JSON")
}

fn source(v: f64) -> Value {
    json!({"id": "V1", "type": "SOURCE", "pins": ["T+1", "T-1"], "voltageV": v})
}
fn resistor(id: &str, a: &str, b: &str, ohm: f64) -> Value {
    json!({"id": id, "type": "RESISTOR", "pins": [a, b], "resistanceOhm": ohm})
}
fn led(id: &str, a: &str, b: &str, vf: f64) -> Value {
    json!({"id": id, "type": "LED", "pins": [a, b], "forwardVoltageV": vf})
}
fn circuit(components: Vec<Value>, wires: &[(&str, &str)]) -> Value {
    let wires: Vec<Value> = wires
        .iter()
        .enumerate()
        .map(|(i, (f, t))| json!({"id": format!("W{i}"), "from": f, "to": t}))
        .collect();
    json!({"components": components, "wires": wires})
}
fn codes(r: &Value) -> Vec<&str> {
    r["diagnostics"]
        .as_array()
        .expect("diagnostics")
        .iter()
        .map(|d| d["code"].as_str().expect("code"))
        .collect()
}

#[test]
fn series_circuit() {
    let c = circuit(
        vec![
            source(9.0),
            resistor("R1", "a1", "a5", 1000.0),
            resistor("R2", "b5", "a9", 2000.0),
        ],
        &[("T+2", "b1"), ("b9", "T-2")],
    );
    let r = solve(&c, None);
    assert_eq!(r["solved"], true);
    assert!((r["componentCurrentsA"]["R1"].as_f64().unwrap_or(f64::NAN) - 0.003).abs() < 1e-9);
    assert_eq!(r["diagnostics"], json!([]));
    assert_eq!(r["nodeVoltagesV"]["T+"], json!(9.0));
}

#[test]
fn led_with_resistor_and_reversed_led() {
    let ok = circuit(
        vec![
            source(5.0),
            resistor("R1", "a1", "a5", 330.0),
            led("D1", "b5", "a9", 2.0),
        ],
        &[("T+2", "b1"), ("b9", "T-2")],
    );
    let r = solve(&ok, None);
    assert!(
        (r["componentCurrentsA"]["D1"].as_f64().unwrap_or(f64::NAN) - 3.0 / 330.0).abs() < 1e-9
    );
    let rev = circuit(
        vec![
            source(5.0),
            resistor("R1", "a1", "a5", 330.0),
            led("D1", "a9", "b5", 2.0),
        ],
        &[("T+2", "b1"), ("b9", "T-2")],
    );
    assert_eq!(codes(&solve(&rev, None)), ["REVERSED_LED", "OPEN_CIRCUIT"]);
}

#[test]
fn refusals() {
    let short = circuit(vec![source(5.0)], &[("T+2", "T-2")]);
    assert_eq!(codes(&solve(&short, None)), ["SOURCE_SHORT"]);
    let unlimited = circuit(
        vec![
            source(5.0),
            led("D1", "T+2", "T-2", 2.0),
            resistor("R1", "T+3", "T-3", 100.0),
        ],
        &[],
    );
    assert_eq!(codes(&solve(&unlimited, None)), ["LED_NO_CURRENT_LIMIT"]);
    let ok = circuit(
        vec![
            source(5.0),
            resistor("R1", "a1", "a5", 330.0),
            led("D1", "b5", "a9", 2.0),
        ],
        &[("T+2", "b1"), ("b9", "T-2")],
    );
    assert_eq!(codes(&solve(&ok, Some(0.0))), ["NOT_CONVERGED"]);
    assert_eq!(codes(&solve(&circuit(vec![], &[]), None)), ["OPEN_CIRCUIT"]);
    let r = solve(
        &circuit(vec![source(5.0), resistor("R1", "a1", "a5", 0.0)], &[]),
        None,
    );
    assert_eq!(
        r["diagnostics"][0]["message"],
        "R1: resistanceOhm must be a number from 0.1 to 10000000."
    );
    assert!(r.get("nodeVoltagesV").is_none());
}

#[test]
fn malformed_json_is_a_refused_result() {
    for text in ["", "{", "nul", "[1,", "\u{0}"] {
        let r: Value = serde_json::from_str(&solve_circuit_json(text, None)).expect("JSON out");
        assert_eq!(r["solved"], false, "{text:?}");
        assert_eq!(codes(&r), ["INVALID_STRUCTURE"]);
        assert!(r["diagnostics"][0]["message"]
            .as_str()
            .is_some_and(|m| m.starts_with("The circuit is not valid JSON")));
    }
}

#[test]
fn key_order_matches_typescript() {
    let c = circuit(
        vec![source(5.0), resistor("R1", "a1", "a5", 330.0)],
        &[("T+2", "b1"), ("b5", "T-2")],
    );
    let text = solve_circuit_json(&c.to_string(), None);
    let keys: Vec<usize> = [
        "\"status\"",
        "\"assumptions\"",
        "\"solved\"",
        "\"diagnostics\"",
        "\"nodeVoltagesV\"",
        "\"referenceNetIds\"",
        "\"referenceOfNet\"",
        "\"componentCurrentsA\"",
    ]
    .iter()
    .map(|k| text.find(k).expect("key present"))
    .collect();
    assert!(keys.windows(2).all(|w| w[0] < w[1]));
}
