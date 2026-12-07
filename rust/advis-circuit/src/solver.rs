//! DC operating point by modified nodal analysis. Port of `src/electronics/CircuitSolver.ts`.
//! A circuit that cannot be solved yields diagnostics and no numbers.

use indexmap::IndexMap;
use serde::Serialize;
use serde_json::Value;

use crate::error::CircuitError;
use crate::model::{
    build_netlist, group_connected, validate_circuit, CircuitDiagnostic, DiagnosticCode, Kind, Part,
};

pub const CIRCUIT_ASSUMPTIONS: [&str; 7] = [
    "DC steady state only; no timing, capacitance, inductance or temperature effects.",
    "Wires, breadboard contacts and closed buttons have zero resistance; open buttons and blocking LEDs pass no current.",
    "Sources are ideal: no internal resistance or current limit.",
    "An LED conducts only forward, with a fixed forward voltage; the solver ignores current ratings and reverse breakdown.",
    "The solver ignores resistor power ratings.",
    "The push button is modelled with two pins; each power rail is continuous with 30 holes.",
    "This ideal model does not confirm that real hardware is safe to build.",
];

const STATUS: &str = "ANALYTICAL_EDUCATIONAL_APPROXIMATION";
/// Used only while searching LED states, never for reported numbers.
const OFF_LED_SIEMENS: f64 = 1e-10;
const CURRENT_EPSILON_A: f64 = 1e-9;
const VOLTAGE_EPSILON_V: f64 = 1e-6;

/// A circuit that could not be solved. Key order matches the TypeScript object literal.
#[derive(Debug, Serialize)]
pub struct Refused {
    pub status: &'static str,
    pub assumptions: &'static [&'static str],
    pub solved: bool,
    pub diagnostics: Vec<CircuitDiagnostic>,
}

/// Maps are keyed by net id / component id in insertion order (observable in the JSON key order).
#[derive(Debug, Serialize)]
pub struct Solved {
    pub status: &'static str,
    pub assumptions: &'static [&'static str],
    pub solved: bool,
    pub diagnostics: Vec<CircuitDiagnostic>,
    /// Undetermined nets are absent.
    #[serde(rename = "nodeVoltagesV")]
    pub node_voltages_v: IndexMap<String, f64>,
    #[serde(rename = "referenceNetIds")]
    pub reference_net_ids: Vec<String>,
    /// Optional in the TypeScript type, but always set by its implementation.
    #[serde(rename = "referenceOfNet")]
    pub reference_of_net: IndexMap<String, String>,
    /// Floating parts are absent.
    #[serde(rename = "componentCurrentsA")]
    pub component_currents_a: IndexMap<String, f64>,
}

#[derive(Debug, Serialize)]
#[serde(untagged)]
pub enum CircuitResult {
    Refused(Refused),
    Solved(Box<Solved>),
}

impl CircuitResult {
    pub fn refused(diagnostics: Vec<CircuitDiagnostic>) -> Self {
        Self::Refused(Refused {
            status: STATUS,
            assumptions: &CIRCUIT_ASSUMPTIONS,
            solved: false,
            diagnostics,
        })
    }
}

/// Gaussian elimination with partial pivoting on an augmented matrix; `None` when singular.
fn gaussian_solve(rows: &mut [Vec<f64>]) -> Option<Vec<f64>> {
    let n = rows.len();
    for column in 0..n {
        let mut pivot = column;
        for row in column + 1..n {
            if rows[row][column].abs() > rows[pivot][column].abs() {
                pivot = row;
            }
        }
        #[allow(clippy::neg_cmp_op_on_partial_ord)] // deliberate: `!(x > e)` is also true for NaN
        if !(rows[pivot][column].abs() > 1e-12) {
            return None;
        }
        rows.swap(column, pivot);
        for row in column + 1..n {
            let (head, tail) = rows.split_at_mut(row);
            let (source, target) = (&head[column], &mut tail[0]);
            let factor = target[column] / source[column];
            // `if (factor)` in JS is false for 0, -0 and NaN.
            if factor != 0.0 && !factor.is_nan() {
                for k in column..=n {
                    target[k] -= factor * source[k];
                }
            }
        }
    }
    let mut x = vec![0.0; n];
    for row in (0..n).rev() {
        let mut sum = rows[row][n];
        for k in row + 1..n {
            sum -= rows[row][k] * x[k];
        }
        x[row] = sum / rows[row][row];
    }
    x.iter().all(|v| v.is_finite()).then_some(x)
}

/// Result of one linear solve. Vectors indexed by net or part are noted per field.
struct State {
    /// Nets of the active parts in first-use order (the TypeScript `Set` order, which orders the output).
    nets: Vec<usize>,
    /// Voltage per net index; `None` for nets without a determined voltage.
    voltage: Vec<Option<f64>>,
    /// Current per part index; every part has an entry, 0 unless the solve set it.
    current: Vec<f64>,
    references: Vec<usize>,
    /// (net, reference net) for each determined net, in `nets` order.
    reference_of_net: Vec<(usize, usize)>,
}

fn add(rows: &mut [Vec<f64>], row: Option<usize>, column: Option<usize>, value: f64) {
    if let (Some(row), Some(column)) = (row, column) {
        rows[row][column] += value;
    }
}

/// Solves with the given LEDs conducting. With `leak`, other LEDs become tiny conductances so no node is isolated.
fn solve_state(parts: &[Part], net_count: usize, on: &[bool], leak: bool) -> Option<State> {
    let active: Vec<usize> = (0..parts.len())
        .filter(|&i| match parts[i].component.kind {
            Kind::Button { closed } => closed,
            Kind::Led { .. } => leak || on[i],
            _ => true,
        })
        .collect();
    let island_of = group_connected(net_count, active.iter().map(|&i| parts[i].nets));

    // One reference net per island: a source's negative pin where there is one.
    let mut reference: IndexMap<usize, usize> = IndexMap::new();
    let mut powered = vec![false; net_count];
    for &i in &active {
        if matches!(parts[i].component.kind, Kind::Source { .. }) {
            let [positive, negative] = parts[i].nets;
            let island = island_of.find(positive);
            powered[island] = true;
            reference.entry(island).or_insert(negative);
        }
    }
    let mut seen = vec![false; net_count];
    let mut nets = Vec::new();
    for &i in &active {
        for net in parts[i].nets {
            if !std::mem::replace(&mut seen[net], true) {
                nets.push(net);
            }
        }
    }
    for &net in &nets {
        reference.entry(island_of.find(net)).or_insert(net);
    }

    let mut is_reference = vec![false; net_count];
    let mut references = Vec::new();
    for &net in reference.values() {
        if !std::mem::replace(&mut is_reference[net], true) {
            references.push(net);
        }
    }
    let mut node_index: Vec<Option<usize>> = vec![None; net_count];
    let mut node_count = 0;
    for &net in nets.iter().filter(|&&net| !is_reference[net]) {
        node_index[net] = Some(node_count);
        node_count += 1;
    }
    let branches: Vec<usize> = active
        .iter()
        .copied()
        .filter(|&i| match parts[i].component.kind {
            Kind::Source { .. } | Kind::Button { .. } => true,
            Kind::Led { .. } => on[i],
            Kind::Resistor { .. } => false,
        })
        .collect();
    let size = node_count + branches.len();
    let mut rows = vec![vec![0.0; size + 1]; size];

    for &i in &active {
        let [a, b] = parts[i].nets;
        let siemens = match parts[i].component.kind {
            Kind::Resistor { resistance_ohm } => 1.0 / resistance_ohm,
            Kind::Led { .. } if !on[i] => OFF_LED_SIEMENS,
            _ => 0.0,
        };
        if siemens == 0.0 {
            continue;
        }
        let (ia, ib) = (node_index[a], node_index[b]);
        add(&mut rows, ia, ia, siemens);
        add(&mut rows, ib, ib, siemens);
        add(&mut rows, ia, ib, -siemens);
        add(&mut rows, ib, ia, -siemens);
    }
    // Each branch adds an unknown current from pin 0 to pin 1 and the constraint V0 - V1 = E.
    for (offset, &i) in branches.iter().enumerate() {
        let k = node_count + offset;
        let [a, b] = parts[i].nets;
        for (net, sign) in [(a, 1.0), (b, -1.0)] {
            add(&mut rows, node_index[net], Some(k), sign);
            add(&mut rows, Some(k), node_index[net], sign);
        }
        rows[k][size] = match parts[i].component.kind {
            Kind::Source { voltage_v } => voltage_v,
            Kind::Led { forward_voltage_v } => forward_voltage_v,
            _ => 0.0,
        };
    }

    let x = gaussian_solve(&mut rows)?;
    let mut voltage = vec![None; net_count];
    for &net in nets.iter().filter(|&&net| powered[island_of.find(net)]) {
        voltage[net] = Some(node_index[net].map_or(0.0, |index| x[index]));
    }
    let mut current = vec![0.0; parts.len()];
    for &i in &active {
        let [a, b] = parts[i].nets;
        if let (Kind::Resistor { resistance_ohm }, Some(va)) = (parts[i].component.kind, voltage[a])
        {
            current[i] = (va - voltage[b].unwrap_or(f64::NAN)) / resistance_ohm;
        }
    }
    for (offset, &i) in branches.iter().enumerate() {
        let branch = x[node_count + offset];
        current[i] = if matches!(parts[i].component.kind, Kind::Source { .. }) {
            -branch
        } else {
            branch
        };
    }
    let reference_of_net = nets
        .iter()
        .filter(|&&net| voltage[net].is_some())
        .map(|&net| {
            (
                net,
                reference.get(&island_of.find(net)).copied().unwrap_or(net),
            )
        })
        .collect();
    references.retain(|&net| powered[island_of.find(net)]);
    Some(State {
        nets,
        voltage,
        current,
        references,
        reference_of_net,
    })
}

struct Edge {
    from: usize,
    to: usize,
    gain: f64,
    /// Part index.
    part: usize,
    reverses_led: bool,
}

/// Zero-resistance paths as voltage gains. An LED is traversed backwards only if it already carries current.
fn ideal_edges(parts: &[Part], conducting: &[bool]) -> Vec<Edge> {
    let mut edges = Vec::new();
    for (part, p) in parts.iter().enumerate() {
        let [a, b] = p.nets;
        let mut edge = |from, to, gain, reverses_led| {
            edges.push(Edge {
                from,
                to,
                gain,
                part,
                reverses_led,
            })
        };
        match p.component.kind {
            Kind::Source { voltage_v } => {
                edge(b, a, voltage_v, false);
                edge(a, b, -voltage_v, false);
            }
            Kind::Button { closed: true } => {
                edge(a, b, 0.0, false);
                edge(b, a, 0.0, false);
            }
            Kind::Led { forward_voltage_v } => {
                edge(a, b, -forward_voltage_v, false);
                if conducting[part] {
                    edge(b, a, forward_voltage_v, true);
                }
            }
            _ => {}
        }
    }
    edges
}

struct Paths {
    gain: Vec<Option<f64>>,
    /// Index of the edge that last improved each net.
    via: Vec<Option<usize>>,
    unbounded: Option<usize>,
    passes: usize,
}

/// Bellman-Ford longest path. `unbounded` is set when a net still improves after |nets| passes: a positive cycle.
fn longest_paths(
    edges: &[Edge],
    starts: impl IntoIterator<Item = usize>,
    net_count: usize,
) -> Paths {
    let mut gain = vec![None; net_count];
    for net in starts {
        gain[net] = Some(0.0);
    }
    let mut via = vec![None; net_count];
    let mut in_edges = vec![false; net_count];
    for edge in edges {
        in_edges[edge.from] = true;
        in_edges[edge.to] = true;
    }
    let passes = in_edges.iter().filter(|&&used| used).count();
    let mut unbounded = None;
    for _ in 0..=passes {
        unbounded = None;
        for (index, edge) in edges.iter().enumerate() {
            let Some(from) = gain[edge.from] else {
                continue;
            };
            if from + edge.gain <= gain[edge.to].unwrap_or(f64::NEG_INFINITY) + 1e-9 {
                continue;
            }
            gain[edge.to] = Some(from + edge.gain);
            via[edge.to] = Some(index);
            unbounded = Some(edge.to);
        }
        if unbounded.is_none() {
            break;
        }
    }
    Paths {
        gain,
        via,
        unbounded,
        passes,
    }
}

/// The edge that last improved `net`; `via.get(net)!` in the TypeScript.
fn predecessor<'a>(edges: &'a [Edge], paths: &Paths, net: usize) -> Result<&'a Edge, CircuitError> {
    paths.via[net]
        .map(|index| &edges[index])
        .ok_or(CircuitError::BrokenPredecessorChain)
}

/// A resistance-free loop whose source voltage exceeds its LED drops would carry unlimited current.
fn find_unlimited_loop(
    parts: &[Part],
    net_count: usize,
) -> Result<Option<CircuitDiagnostic>, CircuitError> {
    let edges = ideal_edges(parts, &vec![false; parts.len()]);
    let paths = longest_paths(&edges, edges.iter().map(|e| e.from), net_count);
    let Some(start) = paths.unbounded else {
        return Ok(None);
    };
    let mut net = start;
    for _ in 0..paths.passes {
        net = predecessor(&edges, &paths, net)?.from; // walk back until inside the cycle
    }
    let mut ids: Vec<usize> = Vec::new();
    let mut at = net;
    for _ in 0..=paths.passes {
        let edge = predecessor(&edges, &paths, at)?;
        if !ids.contains(&edge.part) {
            ids.push(edge.part);
        }
        at = edge.from;
        if at == net {
            break;
        }
    }
    let has_led = ids
        .iter()
        .any(|&i| matches!(parts[i].component.kind, Kind::Led { .. }));
    let (code, message) = if has_led {
        (
            DiagnosticCode::LedNoCurrentLimit,
            "An LED is connected across a source with no resistor to limit its current.",
        )
    } else {
        (
            DiagnosticCode::SourceShort,
            "A source is short-circuited, or joined directly to a source of a different voltage.",
        )
    };
    let ids = ids
        .into_iter()
        .map(|i| parts[i].component.id.clone())
        .collect();
    Ok(Some(CircuitDiagnostic::error(code, message, ids)))
}

/// The part index of a dark LED that could take over a lit LED's current without changing any voltage, if any.
fn find_ambiguous_led(
    parts: &[Part],
    net_count: usize,
    conducting: &[bool],
) -> Result<Option<usize>, CircuitError> {
    let edges = ideal_edges(parts, conducting);
    for (index, part) in parts.iter().enumerate() {
        let Kind::Led { forward_voltage_v } = part.component.kind else {
            continue;
        };
        if conducting[index] {
            continue;
        }
        let [anode, cathode] = part.nets;
        let paths = longest_paths(&edges, [cathode], net_count);
        let Some(back) = paths.gain[anode] else {
            continue;
        };
        if (back - forward_voltage_v).abs() > VOLTAGE_EPSILON_V {
            continue;
        }
        let mut at = anode;
        let mut step = 0;
        while at != cathode && step < edges.len() {
            let edge = predecessor(&edges, &paths, at)?;
            if edge.reverses_led {
                return Ok(Some(index));
            }
            at = edge.from;
            step += 1;
        }
    }
    Ok(None)
}

fn singular(ids: Vec<String>) -> CircuitDiagnostic {
    CircuitDiagnostic::error(
        DiagnosticCode::SingularSystem,
        "The ideal model has no unique answer here (for example identical parts in parallel with no resistance between them).",
        ids,
    )
}

/// Solves an untrusted circuit value. `max_iterations` overrides the LED search limit (`4 * parts + 8`).
pub fn solve_circuit(
    input: &Value,
    max_iterations: Option<f64>,
) -> Result<CircuitResult, CircuitError> {
    let circuit = match validate_circuit(input) {
        Ok(circuit) => circuit,
        Err(errors) => return Ok(CircuitResult::refused(errors)),
    };
    let netlist = build_netlist(&circuit);
    let (parts, net_count) = (&netlist.parts[..], netlist.net_names.len());
    let refuse = |diagnostic| Ok(CircuitResult::refused(vec![diagnostic]));
    if !parts
        .iter()
        .any(|p| matches!(p.component.kind, Kind::Source { .. }))
    {
        return refuse(CircuitDiagnostic::error(
            DiagnosticCode::OpenCircuit,
            "Add a source: there is nothing to drive a current.",
            Vec::new(),
        ));
    }
    if let Some(unlimited) = find_unlimited_loop(parts, net_count)? {
        return refuse(unlimited);
    }

    // LED states: start all off and flip one disagreeing LED at a time until every state matches its solution.
    let mut on = vec![false; parts.len()];
    let mut state: Option<State> = None;
    let mut settled = false;
    let limit = max_iterations.unwrap_or((4 * parts.len() + 8) as f64);
    let mut iteration = 0.0;
    while iteration < limit && !settled {
        let Some(current) = solve_state(parts, net_count, &on, true) else {
            return refuse(singular(Vec::new()));
        };
        let (mut forward, mut backward, mut excess) = (None, None, VOLTAGE_EPSILON_V);
        for (index, part) in parts.iter().enumerate() {
            let Kind::Led { forward_voltage_v } = part.component.kind else {
                continue;
            };
            let [a, b] = part.nets;
            if on[index] {
                if current.current[index] < -CURRENT_EPSILON_A {
                    backward = Some(index);
                }
            } else if let Some(va) = current.voltage[a] {
                let over = va - current.voltage[b].unwrap_or(f64::NAN) - forward_voltage_v;
                if over > excess {
                    forward = Some(index);
                    excess = over;
                }
            }
        }
        if let Some(index) = backward {
            on[index] = false;
        } else if let Some(index) = forward {
            on[index] = true;
        } else {
            settled = true;
        }
        state = Some(current);
        iteration += 1.0;
    }
    let search = match state {
        Some(state) if settled => state,
        _ => {
            return refuse(CircuitDiagnostic::error(
                DiagnosticCode::NotConverged,
                "LED states did not settle within the iteration limit.",
                Vec::new(),
            ))
        }
    };

    let conducting: Vec<bool> = (0..parts.len())
        .map(|i| on[i] && search.current[i] > CURRENT_EPSILON_A)
        .collect();
    let Some(last) = solve_state(parts, net_count, &conducting, false) else {
        return refuse(singular(Vec::new()));
    };
    if let Some(ambiguous) = find_ambiguous_led(parts, net_count, &conducting)? {
        return refuse(singular(vec![parts[ambiguous].component.id.clone()]));
    }

    // Floating: a pin alone on its net, or no connection (through any LED or closed part) to a source.
    let mut terminals = vec![0u32; net_count];
    for part in parts {
        for net in part.nets {
            terminals[net] += 1;
        }
    }
    let is_open_button =
        |part: &Part| matches!(part.component.kind, Kind::Button { closed: false });
    let joined = group_connected(
        net_count,
        parts.iter().filter(|p| !is_open_button(p)).map(|p| p.nets),
    );
    let mut source_group = vec![false; net_count];
    for part in parts
        .iter()
        .filter(|p| matches!(p.component.kind, Kind::Source { .. }))
    {
        source_group[joined.find(part.nets[0])] = true;
    }
    let floating: Vec<bool> = parts
        .iter()
        .map(|part| {
            part.nets.iter().any(|&net| terminals[net] < 2)
                || (!is_open_button(part) && !source_group[joined.find(part.nets[0])])
        })
        .collect();
    let ids_where = |keep: &dyn Fn(usize, &Part) -> bool| -> Vec<String> {
        parts
            .iter()
            .enumerate()
            .filter(|&(i, p)| keep(i, p))
            .map(|(_, p)| p.component.id.clone())
            .collect()
    };

    let mut diagnostics = Vec::new();
    if floating.contains(&true) {
        diagnostics.push(CircuitDiagnostic::warning(
            DiagnosticCode::FloatingPart,
            "Some parts are not fully connected to a powered circuit.",
            ids_where(&|i, _| floating[i]),
        ));
    }
    // The search solution is used for polarity only, because it also covers nodes isolated by blocking LEDs.
    let reversed = ids_where(&|i, p| {
        let [a, b] = p.nets;
        matches!(p.component.kind, Kind::Led { .. })
            && !floating[i]
            && search.voltage[a]
                .is_some_and(|va| va - search.voltage[b].unwrap_or(f64::NAN) < -VOLTAGE_EPSILON_V)
    });
    if !reversed.is_empty() {
        diagnostics.push(CircuitDiagnostic::warning(
            DiagnosticCode::ReversedLed,
            "An LED is reverse-biased and blocks current. Check its direction.",
            reversed,
        ));
    }
    let idle = ids_where(&|i, p| {
        matches!(p.component.kind, Kind::Source { .. })
            && last.current[i].abs() <= CURRENT_EPSILON_A
    });
    if !idle.is_empty() {
        diagnostics.push(CircuitDiagnostic::warning(
            DiagnosticCode::OpenCircuit,
            "No current leaves this source.",
            idle,
        ));
    }

    let name = |net: usize| netlist.net_names[net].clone();
    Ok(CircuitResult::Solved(Box::new(Solved {
        status: STATUS,
        assumptions: &CIRCUIT_ASSUMPTIONS,
        solved: true,
        diagnostics,
        node_voltages_v: last
            .nets
            .iter()
            .filter_map(|&net| last.voltage[net].map(|v| (net, v)))
            .map(|(net, v)| (name(net), v))
            .collect(),
        reference_net_ids: last.references.iter().map(|&net| name(net)).collect(),
        reference_of_net: last
            .reference_of_net
            .iter()
            .map(|&(net, reference)| (name(net), name(reference)))
            .collect(),
        component_currents_a: parts
            .iter()
            .enumerate()
            .filter(|&(i, _)| !floating[i])
            .map(|(i, p)| (p.component.id.clone(), last.current[i]))
            .collect(),
    })))
}
