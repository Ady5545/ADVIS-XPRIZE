//! Deterministic position-based Verlet cloth solver: a bit-exact port of `src/pattern/drape.ts`
//! (with the production elliptical body profile of `drape.worker.ts`). Coincident vertices of
//! different patches are welded, which sews the seams. Operation order is kept identical to the
//! TypeScript so that the f32 output matches V8 bit for bit; do not "improve" it.

use std::collections::{HashMap, HashSet};
use std::fmt;

pub mod wasm;

const WELD: f64 = 0.05;
const GRAVITY: f64 = 0.06;
const DAMPING: f64 = 0.9;
const ITERATIONS: usize = 6;

/// Elliptical body profile used by the worker: radius blends from waist to hip over `hip_depth`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct ElliptBody {
    pub waist_radius: f64,
    pub hip_radius: f64,
    pub hip_depth: f64,
    pub depth: f64,
}

impl ElliptBody {
    /// Half-width (x) and half-depth (z) of the body at height `y` (same op order as the worker).
    fn at(&self, y: f64) -> (f64, f64) {
        let t = js_max(0.0, js_min(1.0, -y / self.hip_depth));
        let radius = self.waist_radius + (self.hip_radius - self.waist_radius) * t;
        (radius, self.depth * radius)
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DrapeOptions {
    /// Vertices at or above this height stay where the pattern puts them.
    pub pinned_above: f64,
    pub body: ElliptBody,
    pub steps: u32,
}

impl DrapeOptions {
    pub fn new(pinned_above: f64, body: ElliptBody) -> Self {
        Self {
            pinned_above,
            body,
            steps: 120,
        }
    }
}

/// One pattern patch: flat xyz positions and triangle indices.
#[derive(Clone, Copy, Debug)]
pub struct Patch<'a> {
    pub positions: &'a [f64],
    pub indices: &'a [u32],
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum DrapeError {
    /// `positions.len()` is not a multiple of 3.
    BadPositionsLength {
        patch: usize,
    },
    /// `indices.len()` is not a multiple of 3.
    BadIndicesLength {
        patch: usize,
    },
    IndexOutOfRange {
        patch: usize,
        index: u32,
    },
    NonFinitePosition {
        patch: usize,
    },
    /// A non-finite option, or a non-positive radius / depth / hip depth (the worker rejects these too).
    InvalidOptions,
    /// Input too large for the 32-bit layout.
    TooLarge,
}

impl fmt::Display for DrapeError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::BadPositionsLength { patch } => {
                write!(f, "patch {patch}: positions length is not a multiple of 3")
            }
            Self::BadIndicesLength { patch } => {
                write!(f, "patch {patch}: indices length is not a multiple of 3")
            }
            Self::IndexOutOfRange { patch, index } => {
                write!(f, "patch {patch}: index {index} is out of range")
            }
            Self::NonFinitePosition { patch } => write!(f, "patch {patch}: position is not finite"),
            Self::InvalidOptions => f.write_str("invalid drape options"),
            Self::TooLarge => f.write_str("input too large"),
        }
    }
}

impl std::error::Error for DrapeError {}

// wasm32 uses std (compiler-builtins' vendored libm) because Vercel has no C toolchain to build the libm crate's build script.
#[cfg(target_arch = "wasm32")]
fn sin(x: f64) -> f64 {
    x.sin()
}
#[cfg(not(target_arch = "wasm32"))]
fn sin(x: f64) -> f64 {
    libm::sin(x)
}
#[cfg(target_arch = "wasm32")]
fn atan2(y: f64, x: f64) -> f64 {
    y.atan2(x)
}
#[cfg(not(target_arch = "wasm32"))]
fn atan2(y: f64, x: f64) -> f64 {
    libm::atan2(y, x)
}

// JS `Math.min` / `Math.max` semantics for NaN (propagates) — Rust's f64::min/max ignore NaN.
fn js_min(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if b < a {
        b
    } else {
        a
    }
}

fn js_max(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if b > a {
        b
    } else {
        a
    }
}

/// JS `Math.round`: half rounds toward +infinity (`f64::round` rounds half away from zero).
fn js_round(v: f64) -> f64 {
    let r = v.floor();
    if v - r >= 0.5 {
        r + 1.0
    } else {
        r
    }
}

/// One weld-grid coordinate. `+ 0.0` turns -0 into 0, as the string key "0" does in JS.
fn weld_cell(v: f64) -> u64 {
    (js_round(v / WELD) + 0.0).to_bits()
}

/// V8's `Math.hypot` for three arguments (scaled, Kahan-compensated sum of squares).
fn hypot3(x: f64, y: f64, z: f64) -> f64 {
    let v = [x.abs(), y.abs(), z.abs()];
    if v.iter().any(|a| a.is_infinite()) {
        return f64::INFINITY;
    }
    if v.iter().any(|a| a.is_nan()) {
        return f64::NAN;
    }
    let max = v.iter().fold(0.0_f64, |m, &a| if a > m { a } else { m });
    if max == 0.0 {
        return 0.0;
    }
    let (mut sum, mut compensation) = (0.0_f64, 0.0_f64);
    for a in v {
        let n = a / max;
        let summand = n * n - compensation;
        let preliminary = sum + summand;
        compensation = (preliminary - sum) - summand;
        sum = preliminary;
    }
    sum.sqrt() * max
}

fn validate(patches: &[Patch], opts: &DrapeOptions) -> Result<(), DrapeError> {
    let b = &opts.body;
    let finite = [
        opts.pinned_above,
        b.waist_radius,
        b.hip_radius,
        b.hip_depth,
        b.depth,
    ]
    .iter()
    .all(|v| v.is_finite());
    if !finite
        || b.waist_radius <= 0.0
        || b.hip_radius <= 0.0
        || b.hip_depth <= 0.0
        || b.depth <= 0.0
    {
        return Err(DrapeError::InvalidOptions);
    }
    for (patch, p) in patches.iter().enumerate() {
        if p.positions.len() % 3 != 0 {
            return Err(DrapeError::BadPositionsLength { patch });
        }
        if p.indices.len() % 3 != 0 {
            return Err(DrapeError::BadIndicesLength { patch });
        }
        if !p.positions.iter().all(|v| v.is_finite()) {
            return Err(DrapeError::NonFinitePosition { patch });
        }
        let verts = p.positions.len() / 3;
        if let Some(&index) = p.indices.iter().find(|&&i| i as usize >= verts) {
            return Err(DrapeError::IndexOutOfRange { patch, index });
        }
    }
    Ok(())
}

/// Drape the patches; returns, per patch, the f32 xyz of every original vertex.
pub fn drape(patches: &[Patch], opts: &DrapeOptions) -> Result<Vec<Vec<f32>>, DrapeError> {
    validate(patches, opts)?;
    let (pinned_above, body, steps) = (opts.pinned_above, &opts.body, opts.steps);

    // Weld coincident vertices; ids are assigned in first-seen order.
    let mut ids: HashMap<[u64; 3], u32> = HashMap::new();
    let mut start: Vec<f64> = Vec::new();
    let mut maps: Vec<Vec<u32>> = Vec::with_capacity(patches.len());
    for p in patches {
        let mut map = Vec::with_capacity(p.positions.len() / 3);
        // `validate` guarantees the length is a multiple of 3, so no remainder.
        let (verts, tail) = p.positions.as_chunks::<3>();
        debug_assert!(tail.is_empty());
        for v in verts {
            let key = [weld_cell(v[0]), weld_cell(v[1]), weld_cell(v[2])];
            let next = u32::try_from(start.len() / 3).map_err(|_| DrapeError::TooLarge)?;
            let id = *ids.entry(key).or_insert_with(|| {
                start.extend_from_slice(v);
                next
            });
            map.push(id);
        }
        maps.push(map);
    }

    // Unique edges in first-seen order (the order matters for Gauss-Seidel relaxation).
    let count = start.len() / 3;
    let mut seen: HashSet<u64> = HashSet::new();
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut rest: Vec<f64> = Vec::new();
    for (p, map) in patches.iter().zip(&maps) {
        // `validate` guarantees the length is a multiple of 3, so no remainder.
        let (tris, tail) = p.indices.as_chunks::<3>();
        debug_assert!(tail.is_empty());
        for tri in tris {
            for k in 0..3 {
                let a = map[tri[k] as usize] as usize;
                let b = map[tri[(k + 1) % 3] as usize] as usize;
                if a == b || !seen.insert(a.min(b) as u64 * count as u64 + a.max(b) as u64) {
                    continue;
                }
                edges.push((a, b));
                rest.push(hypot3(
                    start[3 * a] - start[3 * b],
                    start[3 * a + 1] - start[3 * b + 1],
                    start[3 * a + 2] - start[3 * b + 2],
                ));
            }
        }
    }

    let mut pos = start.clone();
    let pinned: Vec<bool> = (0..count)
        .map(|i| start[3 * i + 1] >= pinned_above)
        .collect();
    for i in (0..count).filter(|&i| !pinned[i]) {
        // A fixed ripple that grows towards the hem gives gravity somewhere to start folds.
        let angle = atan2(start[3 * i + 2], start[3 * i]);
        let ripple =
            1.0 + 0.05 * js_min(1.0, (pinned_above - start[3 * i + 1]) / 40.0) * sin(angle * 11.0);
        pos[3 * i] *= ripple;
        pos[3 * i + 2] *= ripple;
    }
    let mut previous = pos.clone();

    for _ in 0..steps {
        for i in (0..count).filter(|&i| !pinned[i]) {
            for axis in 0..3 {
                let j = 3 * i + axis;
                let velocity = (pos[j] - previous[j]) * DAMPING;
                previous[j] = pos[j];
                pos[j] += velocity - if axis == 1 { GRAVITY } else { 0.0 };
            }
        }
        for _ in 0..ITERATIONS {
            for (&(a, b), &rest_len) in edges.iter().zip(&rest) {
                let wa = if pinned[a] { 0.0 } else { 1.0 };
                let wb = if pinned[b] { 0.0 } else { 1.0 };
                if wa == 0.0 && wb == 0.0 {
                    continue;
                }
                let dx = pos[3 * b] - pos[3 * a];
                let dy = pos[3 * b + 1] - pos[3 * a + 1];
                let dz = pos[3 * b + 2] - pos[3 * a + 2];
                let mut length = (dx * dx + dy * dy + dz * dz).sqrt();
                if length == 0.0 || length.is_nan() {
                    length = 1e-9; // JS `|| 1e-9`
                }
                let k = (length - rest_len) / length / (wa + wb);
                pos[3 * a] += dx * k * wa;
                pos[3 * a + 1] += dy * k * wa;
                pos[3 * a + 2] += dz * k * wa;
                pos[3 * b] -= dx * k * wb;
                pos[3 * b + 1] -= dy * k * wb;
                pos[3 * b + 2] -= dz * k * wb;
            }
            // Collision last in each pass, so cloth never ends inside the body.
            for i in (0..count).filter(|&i| !pinned[i]) {
                let (a, b) = body.at(pos[3 * i + 1]);
                let nx = pos[3 * i] / a;
                let nz = pos[3 * i + 2] / b;
                let d = (nx * nx + nz * nz).sqrt();
                if d < 1.0 && d > 1e-6 {
                    pos[3 * i] /= d;
                    pos[3 * i + 2] /= d;
                }
            }
        }
    }

    Ok(maps
        .iter()
        .map(|map| {
            map.iter()
                .flat_map(|&id| {
                    pos[3 * id as usize..3 * id as usize + 3]
                        .iter()
                        .map(|&v| v as f32)
                })
                .collect()
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    const ROWS: usize = 20;
    const COLS: usize = 30;

    fn half(side: f64) -> (Vec<f64>, Vec<u32>) {
        let (mut positions, mut indices) = (Vec::new(), Vec::new());
        for r in 0..=ROWS {
            for c in 0..=COLS {
                let angle = side * std::f64::consts::PI * (c as f64 / COLS as f64);
                let radius = 14.0 + (30.0 * r as f64) / ROWS as f64;
                positions.extend([
                    radius * angle.cos(),
                    -(60.0 * r as f64) / ROWS as f64,
                    radius * angle.sin(),
                ]);
            }
        }
        for r in 0..ROWS {
            for c in 0..COLS {
                let a = (r * (COLS + 1) + c) as u32;
                let b = a + COLS as u32 + 1;
                indices.extend([a, b, a + 1, a + 1, b, b + 1]);
            }
        }
        (positions, indices)
    }

    fn body12() -> ElliptBody {
        ElliptBody {
            waist_radius: 12.0,
            hip_radius: 12.0,
            hip_depth: 1.0,
            depth: 1.0,
        }
    }

    fn skirt() -> Vec<Vec<f32>> {
        let (p1, i1) = half(1.0);
        let (p2, i2) = half(-1.0);
        let patches = [
            Patch {
                positions: &p1,
                indices: &i1,
            },
            Patch {
                positions: &p2,
                indices: &i2,
            },
        ];
        drape(&patches, &DrapeOptions::new(-0.1, body12())).unwrap()
    }

    fn at(p: &[f32], r: usize, c: usize) -> [f32; 3] {
        let o = 3 * (r * (COLS + 1) + c);
        [p[o], p[o + 1], p[o + 2]]
    }

    fn hyp(v: [f64; 3]) -> f64 {
        v[0].hypot(v[1]).hypot(v[2])
    }

    #[test]
    fn skirt_scenario() {
        let out = skirt();
        let (front, back) = (&out[0], &out[1]);
        assert!(front.iter().all(|v| v.is_finite()));
        assert!(at(front, 0, 10)[1].abs() < 1e-6, "waist stays pinned");
        for r in 0..=ROWS {
            assert_eq!(at(front, r, 0), at(back, r, 0), "seam sewn");
        }
        let hem: Vec<f64> = (0..=COLS)
            .map(|c| (at(front, ROWS, c)[0] as f64).hypot(at(front, ROWS, c)[2] as f64))
            .collect();
        let mean = hem.iter().sum::<f64>() / hem.len() as f64;
        assert!(mean < 40.0, "hem should hang inward, got {mean}");
        let (mx, mn) = hem
            .iter()
            .fold((f64::MIN, f64::MAX), |(a, b), &v| (a.max(v), b.min(v)));
        assert!(mx - mn > 1.0, "hem should fold");
        let (front_verts, tail) = front.as_chunks::<3>();
        assert!(tail.is_empty(), "front is xyz triples");
        for v in front_verts.iter().filter(|v| v[1] < -0.1) {
            assert!(
                (v[0] as f64).hypot(v[2] as f64) >= 11.99,
                "outside the body"
            );
        }
        let mut worst = 0.0_f64;
        for r in 0..ROWS {
            let (p, q) = (at(front, r, 5), at(front, r + 1, 5));
            worst = worst.max(hyp([
                (p[0] - q[0]) as f64,
                (p[1] - q[1]) as f64,
                (p[2] - q[2]) as f64,
            ]));
        }
        assert!(worst < 3.0_f64.hypot(1.5) * 1.15, "stretch {worst}");
    }

    #[test]
    fn deterministic() {
        assert_eq!(skirt(), skirt());
    }

    #[test]
    fn js_round_matches_spec() {
        assert_eq!(js_round(-2.5), -2.0);
        assert_eq!(js_round(2.5), 3.0);
        assert_eq!(js_round(-0.5), 0.0);
        assert_eq!(js_round(0.49999999999999994), 0.0);
        assert_eq!(weld_cell(-0.0), weld_cell(0.0));
    }

    /// (x, y, z, expected) as f64 bit patterns; expected generated with node's `Math.hypot`.
    #[rustfmt::skip]
    const HYPOT_TABLE: &[(u64, u64, u64, u64)] = &[
        (0x4008000000000000, 0x4010000000000000, 0x0000000000000000, 0x4014000000000000),
        (0x0000000000000000, 0x0000000000000000, 0x0000000000000000, 0x0000000000000000),
        (0x3ff0000000000000, 0x3ff0000000000000, 0x3ff0000000000000, 0x3ffbb67ae8584caa),
        (0xbff0000000000000, 0x4000000000000000, 0xc008000000000000, 0x400deeea11683f48),
        (0x01a56e1fc2f8f359, 0x01a56e1fc2f8f359, 0x01a56e1fc2f8f359, 0x01b28f1f70999505),
        (0x7e37e43c8800759c, 0x7e37e43c8800759c, 0x7e37e43c8800759c, 0x7e44b0d0eea55018),
        (0x6974e718d7d7625a, 0xe974e718d7d7625a, 0x16687e92154ef7ac, 0x697d8f9811335b57),
        (0x0000000000000001, 0x0000000000000001, 0x0000000000000001, 0x0000000000000002),
        (0x0000000000000001, 0x0000000000000000, 0x0000000000000000, 0x0000000000000001),
        (0x0000000000000000, 0x0000000000000000, 0xc01e000000000000, 0x401e000000000000),
        (0x1eb67e9c127b6e74, 0x1eb67e9c127b6e74, 0x1eb67e9c127b6e74, 0x1ec37b1a2d484744),
        (0x6126c2d4256ffcc3, 0x6136c2d4256ffcc3, 0xe136c2d4256ffcc3, 0x6141121f1c13fd92),
        (0x3fb999999999999a, 0x3fc999999999999a, 0x3fd3333333333333, 0x3fd7f254dab9cc3b),
        (0x3ff0000000000000, 0x3e45798ee2308c3a, 0x3e45798ee2308c3a, 0x3ff0000000000000),
        (0x4197d78400000000, 0x3ff0000000000000, 0x3ff0000000000000, 0x4197d78400000000),
        (0x7fefffffffffffff, 0x7fefffffffffffff, 0x7fefffffffffffff, 0x7ff0000000000000),
        (0x0010000000000000, 0x000012688b70e62b, 0x0000000000000000, 0x0010000a96eeeaa3),
        (0x8000000000000000, 0x0000000000000000, 0x8000000000000000, 0x0000000000000000),
        (0x4029000000000000, 0xbf9999999999999a, 0x4040a66666666666, 0x4041c8cef0f2b580),
        (0x3fa9999999999999, 0x3fa999999999999a, 0x3fa999999999999a, 0x3fb62b9586ad0a22),
        (0x7ff0000000000000, 0x7ff8000000000000, 0x3ff0000000000000, 0x7ff0000000000000),
        (0x7ff8000000000000, 0x3ff0000000000000, 0x4000000000000000, 0x7ff8000000000000),
        (0xc3228f8c81010473, 0x4343fb875a9e0deb, 0xc2c47e5bf54f0757, 0x434483adc57fc2fa),
        (0xbc0483d51284627c, 0xc3cdebef2c048417, 0x4012e98605a00000, 0x43cdebef2c048417),
        (0xbfdecfa599000000, 0x42039081afb3a28e, 0x3efd5727f3b645a1, 0x42039081afb3a28e),
        (0xc282d6c2d85f4156, 0xbf8c2ada1b333334, 0xc1b8527b7ba63180, 0x4282d6c2dc4c1a13),
        (0x3e966d8965f5275f, 0xc3c648c95a7d916c, 0xbf6ef5d8b6666667, 0x43c648c95a7d916c),
        (0xbc5424693f9b5b2f, 0xc0ae277d29a8c000, 0x3c4929fcde157bc0, 0x40ae277d29a8c000),
        (0x4342c0a3955da671, 0xc06d48b6e7b00000, 0xbe194ca0ec1e4bc6, 0x4342c0a3955da671),
        (0x4133054c576e4400, 0xbce122b5b194a3ae, 0x40e244b5701e6000, 0x4133077daea4c6cc),
        (0xc3b0bfa0188a200b, 0xbcdbd03f3da5ed5c, 0xc321801e9fcb719a, 0x43b0bfa261b228fb),
        (0x3f82050f1999999a, 0xbf354e7f36c8b439, 0xbbae5bd6863557e2, 0x3f8208350084ca83),
        (0x41dc8e8ac4314936, 0xc00c6cdb75800000, 0x42eb7ffb3d5104df, 0x42eb7ffb3d54b9ce),
        (0xbeeafb4507c84b5d, 0x4274229ca2c887a0, 0x3f37b984cccccccd, 0x4274229ca2c887a0),
        (0x438fb84b6b1400cf, 0xc2e3f5802cf60084, 0xbdf420441ae20396, 0x438fb84bcf8c3f45),
        (0x4185714fd96bcec0, 0xbc157cbcc3481a1e, 0xc27dffd82cd3b4bb, 0x427dffd82cf25be8),
    ];

    #[test]
    fn hypot_matches_node_table() {
        let mut differs_from_sqrt = 0;
        for &(x, y, z, e) in HYPOT_TABLE {
            let (x, y, z, e) = (
                f64::from_bits(x),
                f64::from_bits(y),
                f64::from_bits(z),
                f64::from_bits(e),
            );
            let got = hypot3(x, y, z);
            assert!(
                got.to_bits() == e.to_bits() || (got.is_nan() && e.is_nan()),
                "hypot({x:e},{y:e},{z:e}) = {got:e}, node {e:e}"
            );
            let naive = (x * x + y * y + z * z).sqrt();
            if naive.to_bits() != e.to_bits() && !(naive.is_nan() && e.is_nan()) {
                differs_from_sqrt += 1;
            }
        }
        assert!(HYPOT_TABLE.len() >= 30);
        println!(
            "hypot table: {} triples, {} differ from plain sqrt",
            HYPOT_TABLE.len(),
            differs_from_sqrt
        );
        assert!(differs_from_sqrt >= 10);
    }

    #[test]
    fn hypot_matches_known_v8_values() {
        assert_eq!(hypot3(3.0, 4.0, 0.0), 5.0);
        assert_eq!(hypot3(0.0, 0.0, 0.0), 0.0);
        assert_eq!(hypot3(f64::NAN, f64::INFINITY, 1.0), f64::INFINITY);
    }

    #[test]
    fn empty_inputs() {
        let o = DrapeOptions::new(0.0, body12());
        assert_eq!(drape(&[], &o).unwrap(), Vec::<Vec<f32>>::new());
        let p = [Patch {
            positions: &[],
            indices: &[],
        }];
        assert_eq!(drape(&p, &o).unwrap(), vec![Vec::<f32>::new()]);
        let pos = [1.0, 2.0, 3.0];
        let p = [Patch {
            positions: &pos,
            indices: &[],
        }];
        assert_eq!(drape(&p, &o).unwrap()[0].len(), 3);
    }

    #[test]
    fn error_cases() {
        let o = DrapeOptions::new(0.0, body12());
        let pos = [0.0; 6];
        let run = |positions: &[f64], indices: &[u32]| {
            drape(&[Patch { positions, indices }], &o).unwrap_err()
        };
        assert_eq!(
            run(&pos[..5], &[]),
            DrapeError::BadPositionsLength { patch: 0 }
        );
        assert_eq!(
            run(&pos, &[0, 1]),
            DrapeError::BadIndicesLength { patch: 0 }
        );
        assert_eq!(
            run(&pos, &[0, 1, 2]),
            DrapeError::IndexOutOfRange { patch: 0, index: 2 }
        );
        assert_eq!(
            run(&[0.0, f64::NAN, 0.0], &[]),
            DrapeError::NonFinitePosition { patch: 0 }
        );
        let mut bad = o;
        bad.body.hip_depth = 0.0;
        assert_eq!(drape(&[], &bad).unwrap_err(), DrapeError::InvalidOptions);
        bad = o;
        bad.pinned_above = f64::INFINITY;
        assert_eq!(drape(&[], &bad).unwrap_err(), DrapeError::InvalidOptions);
        assert!(!DrapeError::TooLarge.to_string().is_empty());
    }

    #[test]
    fn wasm_shim_roundtrip() {
        let (pos, idx) = half(1.0);
        let native = drape(
            &[Patch {
                positions: &pos,
                indices: &idx,
            }],
            &DrapeOptions::new(-0.1, body12()),
        )
        .unwrap();
        let (pl, il) = ([pos.len() as u32], [idx.len() as u32]);
        let mut out = 0u32;
        // SAFETY: all pointers come from live local buffers whose lengths match the declared counts.
        let ptr = unsafe {
            wasm::advis_drape(
                pos.as_ptr(),
                idx.as_ptr(),
                pl.as_ptr(),
                il.as_ptr(),
                1,
                -0.1,
                12.0,
                12.0,
                1.0,
                1.0,
                120,
                &mut out,
            )
        };
        assert!(!ptr.is_null());
        assert_eq!(out as usize, native[0].len());
        // SAFETY: on success `ptr` is a buffer of `out` f32 allocated by the shim; freed with its matching size.
        let got = unsafe { std::slice::from_raw_parts(ptr, out as usize) }.to_vec();
        unsafe { wasm::advis_dealloc(ptr.cast(), out as usize * 4) };
        assert_eq!(got, native[0]);
        // Error path: a null return and a status code.
        let bad = [5u32];
        let ptr = unsafe {
            wasm::advis_drape(
                pos.as_ptr(),
                idx.as_ptr(),
                pl.as_ptr(),
                bad.as_ptr(),
                1,
                -0.1,
                12.0,
                12.0,
                1.0,
                1.0,
                120,
                &mut out,
            )
        };
        assert!(ptr.is_null());
        assert_eq!(out, 3);
    }
}
