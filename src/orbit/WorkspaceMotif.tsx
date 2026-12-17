import type { ReactNode } from 'react';

type Pt = [number, number];
type MotifLayers = [ReactNode, ReactNode, ReactNode];

const n = (v: number) => Math.round(v * 10) / 10;

function pt(r: number, deg: number, cx = 0, cy = 0): Pt {
  const rad = (deg * Math.PI) / 180;
  return [n(cx + r * Math.cos(rad)), n(cy + r * Math.sin(rad))];
}

function arc(r: number, a0: number, a1: number, cx = 0, cy = 0): string {
  const [x0, y0] = pt(r, a0, cx, cy);
  const [x1, y1] = pt(r, a1, cx, cy);
  const d = a1 - a0;
  return `M${x0} ${y0}A${n(r)} ${n(r)} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d >= 0 ? 1 : 0} ${x1} ${y1}`;
}

function poly(pts: Pt[], close = true): string {
  return (
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${n(x)} ${n(y)}`).join('') +
    (close ? 'Z' : '')
  );
}

function segs(list: Array<[number, number, number, number]>): string {
  return list
    .map(([x0, y0, x1, y1]) => `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`)
    .join('');
}

function ticks(r0: number, r1: number, degs: number[], cx = 0, cy = 0): string {
  return segs(
    degs.map((d) => {
      const [x0, y0] = pt(r0, d, cx, cy);
      const [x1, y1] = pt(r1, d, cx, cy);
      return [x0, y0, x1, y1];
    }),
  );
}

function range(start: number, end: number, step: number): number[] {
  const out: number[] = [];
  for (let v = start; v <= end + 1e-6; v += step) out.push(n(v));
  return out;
}

function arrow(x: number, y: number, deg: number, len = 5.5, spread = 26): string {
  const [x0, y0] = pt(len, deg + 180 - spread, x, y);
  const [x1, y1] = pt(len, deg + 180 + spread, x, y);
  return `M${x0} ${y0}L${n(x)} ${n(y)}L${x1} ${y1}`;
}

function hatch(x: number, y: number, w: number, h: number, step = 5.5): string {
  const list: Array<[number, number, number, number]> = [];
  for (let d = step; d < w + h - 0.5; d += step) {
    const sx = d <= h ? 0 : d - h;
    const sy = d <= h ? d : h;
    const ex = d <= w ? d : w;
    const ey = d <= w ? 0 : d - w;
    list.push([x + sx, y + sy, x + ex, y + ey]);
  }
  return segs(list);
}

function sample(x0: number, x1: number, steps: number, fn: (x: number, t: number) => number): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    pts.push([n(x), n(fn(x, t))]);
  }
  return poly(pts, false);
}

function coil(x0: number, y0: number, x1: number, y1: number, turns: number, amp: number): string {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const pts: Pt[] = [[x0, y0]];
  const lead = 0.14;
  pts.push([x0 + dx * lead, y0 + dy * lead]);
  const span = 1 - lead * 2;
  const count = turns * 2;
  for (let i = 0; i < count; i++) {
    const t = lead + (span * (i + 0.5)) / count;
    const side = i % 2 === 0 ? amp : -amp;
    pts.push([x0 + dx * t + nx * side, y0 + dy * t + ny * side]);
  }
  pts.push([x0 + dx * (1 - lead), y0 + dy * (1 - lead)], [x1, y1]);
  return poly(pts, false);
}

function gearPath(cx: number, cy: number, rIn: number, rOut: number, teeth: number, rot = 0): string {
  const pts: Pt[] = [];
  const step = 360 / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = rot + i * step;
    pts.push(
      pt(rIn, a + step * 0.1, cx, cy),
      pt(rOut, a + step * 0.28, cx, cy),
      pt(rOut, a + step * 0.56, cx, cy),
      pt(rIn, a + step * 0.74, cx, cy),
    );
  }
  return poly(pts, true);
}

function streamline(psi: number, x0: number, x1: number, rCyl: number, steps = 42): string {
  const pts: Pt[] = [];
  const sgn = psi >= 0 ? 1 : -1;
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const x2 = x * x;
    const r2 = rCyl * rCyl;
    let y = sgn * Math.max(Math.abs(psi), Math.sqrt(Math.max(0, r2 - x2)) + Math.abs(psi) * 0.5 + 3);
    for (let k = 0; k < 7; k++) {
      const d2 = x2 + y * y;
      const f = y * (1 - r2 / d2) - psi;
      const df = 1 - (r2 * (x2 - y * y)) / (d2 * d2);
      y -= f / df;
    }
    pts.push([n(x), n(y)]);
  }
  return poly(pts, false);
}

function dimLine(x0: number, y0: number, x1: number, y1: number, deg0: number, deg1: number): string {
  return `${segs([[x0, y0, x1, y1]])}${arrow(x0, y0, deg0, 5, 22)}${arrow(x1, y1, deg1, 5, 22)}`;
}

function doubleBond(x0: number, y0: number, x1: number, y1: number, offset = 2.4): string {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * offset;
  const ny = (dx / len) * offset;
  return segs([
    [x0 + nx, y0 + ny, x1 + nx, y1 + ny],
    [x0 - nx, y0 - ny, x1 - nx, y1 - ny],
  ]);
}

function pLobe(cx: number, cy: number, deg: number, len = 13, w = 4.2): string {
  const [x1, y1] = pt(len, deg, cx, cy);
  const [x2, y2] = pt(len, deg + 180, cx, cy);
  const [lx1, ly1] = pt(w, deg + 90, cx + (x1 - cx) * 0.65, cy + (y1 - cy) * 0.65);
  const [rx1, ry1] = pt(w, deg - 90, cx + (x1 - cx) * 0.65, cy + (y1 - cy) * 0.65);
  const [lx2, ly2] = pt(w, deg + 90, cx + (x2 - cx) * 0.65, cy + (y2 - cy) * 0.65);
  const [rx2, ry2] = pt(w, deg - 90, cx + (x2 - cx) * 0.65, cy + (y2 - cy) * 0.65);
  return `M${n(cx)} ${n(cy)}C${lx1} ${ly1} ${x1} ${y1} ${x1} ${y1}C${x1} ${y1} ${rx1} ${ry1} ${n(cx)} ${n(cy)}C${lx2} ${ly2} ${x2} ${y2} ${x2} ${y2}C${x2} ${y2} ${rx2} ${ry2} ${n(cx)} ${n(cy)}`;
}

// 1. Molecules: aromatic bicyclic core unfolding into stereochemical & orbital chains
function molecules(): MotifLayers {
  const hexPts = [30, 90, 150, 210, 270, 330].map((d) => pt(46, d));
  const radialPts = [30, 90, 150, 210, 270, 330].map((d) => pt(62, d));
  const innerEdges: Array<[number, number, number, number]> = [0, 2, 4].map((i) => {
    const sx = hexPts[i][0] * 0.84;
    const sy = hexPts[i][1] * 0.84;
    const ex = hexPts[i + 1][0] * 0.84;
    const ey = hexPts[i + 1][1] * 0.84;
    return [sx + (ex - sx) * 0.1, sy + (ey - sy) * 0.1, ex - (ex - sx) * 0.1, ey - (ey - sy) * 0.1];
  });
  // 5-membered fused heterocycle on left (-39.8, ±23)
  const f5: Pt[] = [
    hexPts[2],
    [-68, 32],
    [-86, 0],
    [-68, -32],
    hexPts[3],
  ];
  // Right trigonal carbonyl chain + coupled hexyl ring
  const rChain: Pt[] = [hexPts[5], [66, -38], [94, -22], [116, -36]];
  const rRing: Pt[] = [[58, 34], [78, 18], [102, 24], [108, 46], [86, 62], [64, 54]];
  return [
    <>
      <path d={poly(hexPts)} />
      <path d={segs(innerEdges)} strokeWidth={0.95} />
      <circle cx={0} cy={0} r={39} strokeDasharray="3 3" strokeWidth={0.8} strokeOpacity={0.55} />
      <path d={segs(hexPts.map(([x, y], i) => [x, y, radialPts[i][0], radialPts[i][1]]))} strokeWidth={1.05} />
    </>,
    <>
      <path d={poly(f5, false)} />
      <path d={doubleBond(-68, -32, -88, -56, 2.3)} />
      <path d={segs([[-86, 0, -108, -12], [-108, -12, -126, 6]])} />
      <path d={segs([[-108, -12, -124, -34]])} strokeDasharray="2.5 2.5" strokeWidth={1.05} />
      <path d={poly([[-68, 32], [-86, 56], [-108, 44]], false)} />
      <path d={poly(rChain, false)} />
      <path d={doubleBond(66, -38, 66, -64, 2.3)} />
      <path d={segs([[hexPts[0][0], hexPts[0][1], 58, 34]])} />
      <path d={poly(rRing, true)} />
      {/* Stereochemical solid wedge */}
      <path d={poly([[102, 24], [122, 8], [125, 14]], true)} fill="currentColor" stroke="none" />
      {([[-68, -32], [-86, 0], [66, -38], [94, -22], [102, 24]] as Pt[]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.1} fill="currentColor" stroke="none" />
      ))}
      {([[-88, -56], [66, -64], [116, -36], [-108, 44]] as Pt[]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.8} strokeWidth={1.1} />
      ))}
    </>,
    <>
      <path d={pLobe(-88, -56, -40, 12, 3.6)} strokeWidth={0.85} strokeOpacity={0.7} />
      <path d={pLobe(66, -64, 0, 12, 3.6)} strokeWidth={0.85} strokeOpacity={0.7} />
      <path d={segs([[-124, -34, -138, -20], [116, -36, 134, -22], [108, 46, 128, 58]])} strokeDasharray="2.5 3" strokeWidth={0.85} strokeOpacity={0.6} />
      <path d={arc(15, 22, 152, 94, -22)} strokeWidth={0.75} strokeOpacity={0.6} />
      <path d={`${arc(132, -28, 28)}${arc(132, 152, 208)}`} strokeDasharray="4 4" strokeWidth={0.75} strokeOpacity={0.4} />
    </>,
  ];
}

// 2. Engineering: exploded drivetrain shaft, spur gear, bearing & piston assembly
function engineering(): MotifLayers {
  return [
    <>
      <path d={segs([[-138, 0, -39, 0], [39, 0, 138, 0]])} strokeDasharray="8 3 2 3" strokeWidth={0.8} strokeOpacity={0.6} />
      {/* Inner bearing housings & stepped collars */}
      <path d={segs([
        [-54, -20, -40, -20], [-40, -20, -40, 20], [-40, 20, -54, 20],
        [40, -20, 54, -20], [40, -20, 40, 20], [40, 20, 54, 20],
        [-56, -10, -42, -10], [-56, 10, -42, 10],
        [42, -10, 56, -10], [42, 10, 56, 10],
      ])} />
      {([-47, 47] as number[]).flatMap((x) => [-25, 25].map((y) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={3.6} strokeWidth={1.05} />
      )))}
    </>,
    <>
      {/* Left: exploded spur gear + circlip + sleeve */}
      <path d={gearPath(-86, 0, 23, 29, 14, 6)} />
      <circle cx={-86} cy={0} r={12} strokeWidth={1} />
      <circle cx={-86} cy={0} r={6} strokeWidth={1} />
      <path d={segs([[-60, -16, -60, 16], [-56, -16, -60, -16], [-56, 16, -60, 16]])} strokeWidth={1.1} />
      {/* Right: wrist pin + connecting rod + piston with 3 ring grooves */}
      <circle cx={65} cy={0} r={7.5} />
      <path d={poly([[77, -26], [108, -26], [108, 26], [77, 26], [77, 14], [84, 14], [84, -14], [77, -14]])} />
      <path d={segs([[89, -26, 89, 26], [95, -26, 95, 26], [101, -26, 101, 26]])} strokeWidth={0.95} />
      <path d={segs([[65, -7.5, 84, -12], [65, 7.5, 84, 12]])} strokeWidth={1} />
    </>,
    <>
      {/* Outer exploded hex locknut, washer, flange & explosion trace lines */}
      <path d={poly([[-130, -15], [-121, -15], [-118, -7], [-118, 7], [-121, 15], [-130, 15]])} />
      <path d={segs([[-124, -15, -124, 15], [-113, -18, -113, 18]])} strokeWidth={1} />
      <path d={poly([[122, -22], [130, -22], [130, 22], [122, 22]])} />
      <path d={segs([[130, -10, 137, -10], [130, 10, 137, 10], [137, -10, 137, 10]])} />
      <path d={segs([[-110, -38, -56, -38], [56, -38, 118, -38], [-110, 38, -56, 38], [56, 38, 118, 38]])} strokeDasharray="3 3" strokeWidth={0.8} strokeOpacity={0.55} />
      <path d={dimLine(-108, -58, 108, -58, 180, 0)} strokeWidth={0.8} strokeOpacity={0.65} />
      {(() => {
        const [ax, ay] = pt(36, -50, -86, 0);
        return <path d={`${arc(36, -50, 35, -86, 0)}${arrow(ax, ay, -140, 4.5)}`} strokeWidth={0.85} strokeOpacity={0.75} />;
      })()}
    </>,
  ];
}

// 3. Compare: split-field optical comparator & twin differential specimen reticles
function compare(): MotifLayers {
  const specA: Pt[] = [[-98, 14], [-86, -24], [-64, -18], [-56, 12], [-76, 28]];
  const specB: Pt[] = [[98, 18], [88, -28], [62, -14], [56, 16], [78, 26]];
  const specAGhost: Pt[] = specA.map(([x, y]) => [-x, y]);
  const gridSegs = (x0: number): Array<[number, number, number, number]> => [
    ...[0, 1, 2, 3, 4].map((i): [number, number, number, number] => [x0 + i * 14, -36, x0 + i * 14, 36]),
    ...[0, 1, 2, 3, 4].map((i): [number, number, number, number] => [x0, -36 + i * 18, x0 + 56, -36 + i * 18]),
  ];
  return [
    <>
      <path d={segs([[0, -76, 0, -40], [0, 40, 0, 76]])} strokeDasharray="4 2.5" strokeWidth={0.95} />
      <path d={poly([[0, -46], [5, -40], [0, -38], [-5, -40]])} strokeWidth={0.9} />
      <path d={poly([[0, 46], [5, 40], [0, 38], [-5, 40]])} strokeWidth={0.9} />
      <path d={poly([[-48, -28], [-39, -20], [-39, 20], [-48, 28]], false)} />
      <path d={poly([[48, -28], [39, -20], [39, 20], [48, 28]], false)} />
    </>,
    <>
      <path d={segs(gridSegs(-106))} strokeWidth={0.65} strokeOpacity={0.3} />
      <path d={segs(gridSegs(50))} strokeWidth={0.65} strokeOpacity={0.3} />
      <path d={poly(specA)} />
      <path d={poly(specAGhost)} strokeDasharray="3 2.5" strokeWidth={0.9} strokeOpacity={0.5} />
      <path d={poly(specB)} />
      {[...specA, ...specB].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.8} fill="currentColor" stroke="none" />
      ))}
    </>,
    <>
      <path d={segs([[-106, -56, -16, -56], [16, -56, 106, -56], [-106, 56, -16, 56], [16, 56, 106, 56]])} strokeWidth={0.9} />
      <path d={segs(range(-70, -22, 6).map((x) => [x, -56, x, -51]))} strokeWidth={0.75} strokeOpacity={0.65} />
      <path d={segs(range(22, 70, 6).map((x) => [x, -56, x, -51]))} strokeWidth={0.75} strokeOpacity={0.65} />
      <path d={dimLine(-86, -44, 88, -44, 180, 0)} strokeDasharray="2 2" strokeWidth={0.8} strokeOpacity={0.6} />
      <path d={`${arc(124, 152, 208)}${arc(124, -28, 28)}`} strokeWidth={0.9} strokeOpacity={0.7} />
      <path d={ticks(124, 131, [160, 170, 180, 190, 200, -20, -10, 0, 10, 20])} strokeWidth={0.8} strokeOpacity={0.65} />
    </>,
  ];
}

// 4. Demonstration: kinematic strobe-phase linkage & coupled harmonic apparatus
function demonstration(): MotifLayers {
  return [
    <>
      <circle cx={0} cy={0} r={42} strokeDasharray="6 4" strokeWidth={0.9} strokeOpacity={0.7} />
      <path d={ticks(42, 47, range(-150, -30, 15).concat(range(30, 150, 15)))} strokeWidth={0.8} strokeOpacity={0.6} />
      <circle cx={-44} cy={0} r={3.5} />
      <circle cx={44} cy={0} r={3.5} />
    </>,
    <>
      {/* Left 3 strobe frames of articulated arm */}
      <path d={poly([[-44, 0], [-74, -28], [-102, -8]], false)} strokeOpacity={0.35} strokeWidth={1} />
      <path d={poly([[-44, 0], [-82, -2], [-110, 18]], false)} strokeOpacity={0.65} strokeWidth={1.15} />
      <path d={poly([[-44, 0], [-74, 28], [-102, 48]], false)} />
      {/* Right coupled linkage + damper coil */}
      <path d={poly([[44, 0], [74, 28], [102, 8]], false)} strokeOpacity={0.35} strokeWidth={1} />
      <path d={poly([[44, 0], [82, 2], [110, -18]], false)} strokeOpacity={0.65} strokeWidth={1.15} />
      <path d={poly([[44, 0], [74, -28], [102, -48]], false)} />
      <path d={coil(52, 20, 88, 38, 4, 4)} strokeWidth={1} />
      {([[-74, 28], [-102, 48], [74, -28], [102, -48]] as Pt[]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="currentColor" stroke="none" />
      ))}
    </>,
    <>
      {/* Strobe trajectory arcs & phase velocity vectors */}
      <path d={arc(64, 150, 210, -44, 0)} strokeDasharray="3 3" strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={arc(64, -30, 30, 44, 0)} strokeDasharray="3 3" strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={`${segs([[-102, 48, -118, 60]])}${arrow(-118, 60, 143, 5)}`} strokeWidth={1} />
      <path d={`${segs([[102, -48, 118, -60]])}${arrow(118, -60, -37, 5)}`} strokeWidth={1} />
      <path d={sample(-124, -40, 24, (x) => -62 + Math.sin((x + 124) * 0.12) * 8)} strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={sample(40, 124, 24, (x) => 62 - Math.sin((x - 40) * 0.12) * 8)} strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={segs([[-134, -66, -124, -66], [-134, -66, -134, -56], [134, 66, 124, 66], [134, 66, 134, 56]])} strokeWidth={0.9} strokeOpacity={0.6} />
    </>,
  ];
}

// 5. Lessons: multi-leaf architectural folio & curriculum progression spine
function lessons(): MotifLayers {
  return [
    <>
      <path d={arc(44, -128, -52)} strokeWidth={1.1} />
      <path d={arc(44, 52, 128)} strokeWidth={1.1} />
      <path d={segs([[-41, -34, -41, 34], [41, -34, 41, 34]])} />
      <path d={poly([[0, -39], [6, -54], [0, -49], [-6, -54]])} strokeWidth={0.95} />
      <path d={poly([[0, 39], [5, 56], [-5, 56]])} strokeWidth={0.95} />
    </>,
    <>
      {/* Left fanned folio pages + miniature geometric figure */}
      <path d={poly([[-44, -36], [-94, -48], [-94, 42], [-44, 36]])} />
      <path d={poly([[-94, -42], [-105, -45], [-105, 46], [-94, 42]], false)} strokeOpacity={0.65} />
      <circle cx={-69} cy={-14} r={12} strokeWidth={0.95} />
      <path d={poly([[-69, -24], [-78, -8], [-60, -8]])} strokeWidth={0.9} />
      <path d={segs([[-83, 10, -55, 10], [-83, 18, -58, 18], [-83, 26, -64, 26]])} strokeWidth={0.9} strokeOpacity={0.75} />
      {/* Right fanned folio pages + curve figure */}
      <path d={poly([[44, -36], [94, -48], [94, 42], [44, 36]])} />
      <path d={poly([[94, -42], [105, -45], [105, 46], [94, 42]], false)} strokeOpacity={0.65} />
      <path d={segs([[56, -2, 84, -2], [56, -28, 56, -2]])} strokeWidth={0.9} />
      <path d={sample(56, 83, 14, (_, t) => -4 - Math.sin(t * Math.PI * 0.85) * 20)} strokeWidth={1.05} />
      <path d={segs([[56, 10, 84, 10], [56, 18, 80, 18], [56, 26, 74, 26]])} strokeWidth={0.9} strokeOpacity={0.75} />
    </>,
    <>
      {/* Stepped outer chapter index tabs & curriculum milestone rails */}
      <path d={segs([
        [-105, -28, -118, -28], [-118, -28, -118, -14], [-118, -14, -105, -14],
        [-105, -6, -122, -6], [-122, -6, -122, 8], [-122, 8, -105, 8],
        [-105, 16, -116, 16], [-116, 16, -116, 30], [-116, 30, -105, 30],
        [105, -28, 118, -28], [118, -28, 118, -14], [118, -14, 105, -14],
        [105, -6, 122, -6], [122, -6, 122, 8], [122, 8, 105, 8],
        [105, 16, 116, 16], [116, 16, 116, 30], [116, 30, 105, 30],
      ])} strokeWidth={0.95} />
      <path d={`${arc(130, 148, 212)}${arc(130, -32, 32)}`} strokeWidth={0.8} strokeOpacity={0.55} />
      {[-24, -8, 8, 24, 156, 172, 188, 204].map((d, i) => {
        const [x, y] = pt(130, d);
        return <circle key={i} cx={x} cy={y} r={2.3} fill={i % 2 === 0 ? 'currentColor' : 'none'} />;
      })}
    </>,
  ];
}

// 6. Physics Explainers: refraction prism, dipole flux lobes & damped harmonic oscillation
function physicsExplainers(): MotifLayers {
  return [
    <>
      <circle cx={0} cy={0} r={41} strokeDasharray="3 3" strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={segs([[-70, 0, -39, 0], [39, 0, 70, 0], [0, -72, 0, -39], [0, 39, 0, 72]])} strokeWidth={0.85} strokeOpacity={0.6} />
      <path d={segs([[-60, -3, -60, 3], [-50, -3, -50, 3], [50, -3, 50, 3], [60, -3, 60, 3], [-3, -60, 3, -60], [-3, -50, 3, -50], [-3, 50, 3, 50], [-3, 60, 3, 60]])} strokeWidth={0.75} strokeOpacity={0.55} />
      <path d={segs([[0, -45, 0, -58], [0, 45, 0, 58]])} />
      <path d={`${arrow(0, -58, -90, 4.5)}${arrow(0, 58, 90, 4.5)}`} />
    </>,
    <>
      {/* Left: optical dispersion prism + projectile parabola */}
      <path d={poly([[-82, -46], [-102, -10], [-62, -10]])} />
      <path d={segs([
        [-122, -24, -92, -28], [-92, -28, -73, -29.8], [-73, -29.8, -46, -34],
        [-92, -28, -69, -22.6], [-69, -22.6, -44, -20],
        [-92, -28, -65, -15.4], [-65, -15.4, -42, -8],
      ])} strokeWidth={0.95} />
      <path d={sample(-110, -46, 20, (x) => {
        const u = (x + 78) / 32;
        return 14 + u * u * 34;
      })} />
      <path d={`${segs([[-78, 14, -56, 14], [-78, 14, -78, 34]])}${arrow(-56, 14, 0, 4)}${arrow(-78, 34, 90, 4)}`} strokeDasharray="2.5 2" strokeWidth={0.85} />
      {/* Right: nested dipole field loops & damped harmonic wave */}
      <path d="M40 -14C68 -48 68 48 40 14M40 -20C94 -64 94 64 40 20M40 -26C118 -78 118 78 40 26" strokeWidth={0.95} />
      <path d={sample(44, 118, 36, (x, t) => Math.exp(-t * 2.1) * Math.sin(t * Math.PI * 5) * 20)} />
    </>,
    <>
      <path d={`${arc(118, 152, 208)}${arc(128, 158, 202)}${arc(118, -28, 28)}${arc(128, -22, 22)}`} strokeWidth={0.8} strokeOpacity={0.55} />
      <path d={`${arrow(-118, 0, 180, 5)}${arrow(118, 0, 0, 5)}`} strokeWidth={0.95} />
      <path d={segs([[-128, -60, -118, -60], [-128, -60, -128, -50], [128, 60, 118, 60], [128, 60, 128, 50]])} strokeWidth={0.85} strokeOpacity={0.5} />
    </>,
  ];
}

// 7. Flow Explainer: true potential-flow streamlines, wake vortex street & inflow profile
function flowExplainer(): MotifLayers {
  const psis = [-46, -28, -14, 14, 28, 46];
  return [
    <>
      <path d={arc(40.5, -52, 52)} strokeDasharray="3 2.5" strokeWidth={0.9} strokeOpacity={0.7} />
      <path d={arc(40.5, 128, 232)} strokeWidth={1.05} strokeOpacity={0.85} />
      <circle cx={-40} cy={0} r={2.5} fill="currentColor" stroke="none" />
      <circle cx={40} cy={0} r={2.5} />
    </>,
    <>
      {psis.map((psi) => (
        <path key={psi} d={streamline(psi, -114, 114, 38)} strokeWidth={Math.abs(psi) < 20 ? 1.25 : 0.95} strokeOpacity={Math.abs(psi) > 35 ? 0.65 : 0.95} />
      ))}
      {/* Downstream wake vortex curls */}
      <path d="M44 -8C66 -16 80 -6 74 4C68 12 56 6 62 -2" strokeWidth={1} strokeOpacity={0.8} />
      <path d="M52 10C76 20 96 10 92 -4C88 -14 74 -8 80 2" strokeWidth={1} strokeOpacity={0.8} />
    </>,
    <>
      {/* Left parabolic Poiseuille inflow velocity profile */}
      <path d={segs([[-130, -56, -130, 56]])} strokeWidth={0.9} />
      {[-42, -28, -14, 0, 14, 28, 42].map((y) => {
        const len = 16 * (1 - (y * y) / (56 * 56)) + 3;
        return (
          <path key={y} d={`${segs([[-130, y, -130 + len, y]])}${arrow(-130 + len, y, 0, 3.8)}`} strokeWidth={0.9} />
        );
      })}
      {/* Right outflow pressure probes & directional chevrons */}
      <path d={`${arrow(122, -26, 0, 4.5)}${arrow(124, 0, 0, 4.5)}${arrow(122, 26, 0, 4.5)}`} />
      <path d={segs([[116, -54, 134, -54], [116, 54, 134, 54], [128, -54, 128, -36], [128, 54, 128, 36]])} strokeDasharray="2.5 2.5" strokeWidth={0.8} strokeOpacity={0.6} />
    </>,
  ];
}

// 8. Practice Index: calibrated verification matrix, convergence curve & Vernier arc
function practice(): MotifLayers {
  return [
    <>
      <circle cx={0} cy={0} r={42} strokeDasharray="16 6" strokeWidth={1.1} />
      <path d={ticks(42, 49, range(0, 315, 45))} />
      <path d={ticks(42, 46, range(15, 345, 30))} strokeWidth={0.75} strokeOpacity={0.55} />
    </>,
    <>
      {/* Left: 3x3 calibrated verification check-matrix */}
      {[-34, -10, 14].map((y, r) =>
        [-106, -82, -58].map((x, c) => (
          <rect key={`${r}-${c}`} x={x} y={y} width={18} height={18} rx={2} strokeWidth={r === 1 && c === 1 ? 1.35 : 0.9} strokeOpacity={r + c < 4 ? 0.9 : 0.45} />
        )),
      )}
      <path d="M-101 -25L-98 -22L-92 -29M-77 -25L-74 -22L-68 -29M-101 -1L-98 2L-92 -5M-77 -1L-74 2L-68 -5" strokeWidth={1.1} />
      <path d={segs([[-53, 23, -45, 23], [-49, 19, -49, 27]])} strokeWidth={0.9} />
      {/* Right: asymptotic mastery curve + error whiskers */}
      <path d={poly([[54, -36], [54, 34], [112, 34]], false)} />
      <path d={segs([[54, -26, 112, -26]])} strokeDasharray="3 2.5" strokeWidth={0.85} strokeOpacity={0.6} />
      <path d={sample(56, 110, 20, (_, t) => 28 - 52 * (1 - Math.exp(-t * 3.4)))} />
      {(() => {
        const pts = [0.15, 0.36, 0.58, 0.8, 0.98].map((t): Pt => [
          n(56 + t * 54),
          n(28 - 52 * (1 - Math.exp(-t * 3.4))),
        ]);
        return (
          <>
            <path d={segs(pts.map(([px, py]) => [px, py - 6, px, py + 6]))} strokeWidth={0.8} strokeOpacity={0.6} />
            {pts.map(([px, py], i) => (
              <circle key={i} cx={px} cy={py} r={2.2} fill="currentColor" stroke="none" />
            ))}
          </>
        );
      })()}
    </>,
    <>
      <path d={`${arc(122, 146, 214)}${arc(122, -34, 34)}`} strokeWidth={0.95} />
      <path d={ticks(122, 129, range(150, 210, 6).concat(range(-30, 30, 6)))} strokeWidth={0.75} strokeOpacity={0.65} />
      <path d={ticks(122, 133, [150, 180, 210, -30, 0, 30])} strokeWidth={1.05} />
      <path d={segs([[-50, -56, 50, -56], [-50, 56, 50, 56]])} strokeDasharray="4 4" strokeWidth={0.75} strokeOpacity={0.45} />
    </>,
  ];
}

// 9. Study to Visual: manuscript OCR scanlines projecting into isometric spatial wireframe
function study(): MotifLayers {
  // Isometric cube centered at (82, 0) with radius ~28
  const iso = (ix: number, iy: number, iz: number): Pt => [
    n(82 + (ix - iy) * 20),
    n(-iz * 22 + (ix + iy) * 11),
  ];
  const f0 = iso(1, -1, 1);
  const f1 = iso(1, 1, 1);
  const f2 = iso(-1, 1, 1);
  const f3 = iso(-1, -1, 1);
  const b0 = iso(1, -1, -1);
  const b1 = iso(1, 1, -1);
  const b2 = iso(-1, 1, -1);
  const b3 = iso(-1, -1, -1);
  return [
    <>
      <path d={poly([[-48, -32], [-40, -32], [-40, 32], [-48, 32]], false)} />
      <path d={poly([[48, -32], [40, -32], [40, 32], [48, 32]], false)} />
      <path d={segs([[-40, -24, -18, -46], [-18, -46, 18, -46], [18, -46, 40, -24], [-40, 24, -18, 46], [-18, 46, 18, 46], [18, 46, 40, 24]])} strokeDasharray="3 2.5" strokeWidth={0.9} strokeOpacity={0.7} />
    </>,
    <>
      {/* Left: dog-eared study sheet + ruled text + scan bar */}
      <path d={poly([[-108, -46], [-64, -46], [-54, -36], [-54, 46], [-108, 46]])} />
      <path d={poly([[-64, -46], [-64, -36], [-54, -36]], false)} strokeWidth={0.9} />
      <path d={segs([
        [-98, -32, -70, -32], [-98, -22, -62, -22], [-98, -12, -66, -12],
        [-98, 4, -62, 4], [-98, 14, -74, 14], [-98, 24, -64, 24], [-98, 34, -80, 34],
      ])} strokeWidth={1} strokeOpacity={0.8} />
      <path d={segs([[-114, -3, -48, -3]])} strokeWidth={1.3} />
      {/* Right: isometric cube + inscribed octahedron */}
      <path d={poly([f0, f1, f2, f3])} />
      <path d={segs([
        [f1[0], f1[1], b1[0], b1[1]],
        [f2[0], f2[1], b2[0], b2[1]],
        [f0[0], f0[1], b0[0], b0[1]],
        [b0[0], b0[1], b1[0], b1[1]],
        [b1[0], b1[1], b2[0], b2[1]],
      ])} />
      <path d={segs([
        [f3[0], f3[1], b3[0], b3[1]],
        [b0[0], b0[1], b3[0], b3[1]],
        [b2[0], b2[1], b3[0], b3[1]],
      ])} strokeDasharray="2.5 2.5" strokeWidth={0.9} strokeOpacity={0.55} />
      {[f0, f1, f2, f3, b1].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2} fill="currentColor" stroke="none" />
      ))}
    </>,
    <>
      <path d={segs([[-128, -56, -118, -56], [-128, -56, -128, -42], [-128, 56, -118, 56], [-128, 56, -128, 42]])} strokeWidth={0.95} />
      <path d={segs([[104, -18, 126, -34], [106, 0, 128, 0], [104, 18, 126, 34]])} strokeDasharray="2.5 2.5" strokeWidth={0.85} strokeOpacity={0.65} />
      <rect x={124} y={-42} width={10} height={14} strokeWidth={0.9} />
      <circle cx={129} cy={0} r={4.5} strokeWidth={0.95} />
      <path d={poly([[124, 38], [134, 38], [129, 28]])} strokeWidth={0.9} />
    </>,
  ];
}

// 10. CAD Reference Lab: orthographic section, isometric lug & GD&T dimensioning
function cadLab(): MotifLayers {
  return [
    <>
      <circle cx={0} cy={0} r={46} strokeDasharray="6 3 1.5 3" strokeWidth={0.9} strokeOpacity={0.75} />
      {[0, 60, 120, 180, 240, 300].map((d) => {
        const [x, y] = pt(46, d);
        return <circle key={d} cx={x} cy={y} r={3.6} strokeWidth={1.1} />;
      })}
      <path d={segs([[-122, 0, -39, 0], [39, 0, 122, 0], [0, -64, 0, -39], [0, 39, 0, 56]])} strokeDasharray="8 3 2 3" strokeWidth={0.75} strokeOpacity={0.55} />
    </>,
    <>
      {/* Left: stepped flange cross-section with true 45-deg hatching */}
      <path d={poly([[-104, -44], [-72, -44], [-72, -26], [-52, -26], [-52, -12], [-104, -12]])} />
      <path d={poly([[-104, 12], [-52, 12], [-52, 26], [-72, 26], [-72, 44], [-104, 44]])} />
      <path d={segs([[-52, -12, -52, 12], [-104, -12, -104, 12]])} strokeWidth={0.9} />
      <path d={`${hatch(-104, -44, 32, 32, 6)}${hatch(-72, -26, 20, 14, 6)}${hatch(-104, 12, 32, 32, 6)}${hatch(-72, 12, 20, 14, 6)}`} strokeWidth={0.7} strokeOpacity={0.6} />
      {/* Right: isometric slotted CAD bracket */}
      <path d={poly([[56, -12], [86, -28], [114, -14], [84, 2]])} />
      <path d={poly([[56, -12], [56, 16], [84, 30], [84, 2]])} />
      <path d={poly([[84, 30], [114, 14], [114, -14], [84, 2]])} />
      <ellipse cx={85} cy={-13} rx={9} ry={5} strokeWidth={1} />
      <path d={segs([[56, 16, 86, 0], [86, 0, 114, 14], [86, -28, 86, 0]])} strokeDasharray="2.5 2.5" strokeWidth={0.8} strokeOpacity={0.45} />
    </>,
    <>
      {/* Witness extension lines + crisp dimensional arrows + GD&T frame */}
      <path d={segs([[-104, -48, -104, -72], [114, -18, 114, -72], [118, -28, 134, -28], [118, 30, 134, 30]])} strokeWidth={0.75} strokeOpacity={0.65} />
      <path d={dimLine(-104, -67, 114, -67, 180, 0)} strokeWidth={0.85} />
      <path d={dimLine(129, -28, 129, 30, -90, 90)} strokeWidth={0.85} />
      <path d={segs([[-124, -44, -124, 44], [-108, -44, -128, -44], [-108, 44, -128, 44]])} strokeWidth={0.75} strokeOpacity={0.65} />
      {/* 3-cell GD&T geometric symbol datum frame */}
      <rect x={-24} y={56} width={48} height={14} strokeWidth={0.9} />
      <path d={segs([[-8, 56, -8, 70], [8, 56, 8, 70], [-20, 66, -12, 66], [-16, 66, -16, 59]])} strokeWidth={0.9} />
      <circle cx={0} cy={63} r={3} strokeWidth={0.85} />
      <circle cx={0} cy={63} r={1.2} fill="currentColor" stroke="none" />
      <path d={segs([[12, 66, 20, 66], [14, 60, 20, 60], [12, 66, 14, 60], [20, 66, 20, 60]])} strokeWidth={0.85} />
    </>,
  ];
}

// 11. Innovation Lab: geodesic truss seed, lofted spline profiles & topology cantilever
function innovationLab(): MotifLayers {
  const dec = range(0, 324, 36).map((d) => pt(45, d));
  const outerDec = range(18, 342, 36).map((d) => pt(57, d));
  const trussSegs: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 10; i++) {
    trussSegs.push(
      [dec[i][0], dec[i][1], outerDec[i][0], outerDec[i][1]],
      [dec[(i + 1) % 10][0], dec[(i + 1) % 10][1], outerDec[i][0], outerDec[i][1]],
    );
  }
  return [
    <>
      <path d={poly(dec)} />
      <path d={segs(trussSegs)} strokeWidth={0.95} strokeOpacity={0.8} />
    </>,
    <>
      {/* Left: 3 lofted airfoil/hull spline ribs with longitudinal stringers */}
      <path d="M-54 -40C-78 -44 -102 -20 -106 0C-102 20 -78 44 -54 40C-64 16 -64 -16 -54 -40Z" />
      <path d="M-64 -28C-82 -30 -96 -14 -98 0C-96 14 -82 30 -64 28" strokeWidth={0.95} strokeOpacity={0.75} />
      <path d="M-74 -16C-86 -16 -91 -7 -92 0C-91 7 -86 16 -74 16" strokeWidth={0.85} strokeOpacity={0.55} />
      <path d={segs([[-54, -40, -74, -16], [-106, 0, -92, 0], [-54, 40, -74, 16]])} strokeWidth={0.8} strokeOpacity={0.6} />
      {/* Right: topology-optimized Warren cantilever truss */}
      <path d={poly([[52, -38], [116, -6], [116, 6], [52, 38], [64, 0]])} />
      <path d={segs([
        [52, -38, 72, 28], [72, 28, 86, -21], [86, -21, 98, 15], [98, 15, 108, -10],
        [52, 38, 74, -27], [74, -27, 86, 21], [86, 21, 98, -15], [98, -15, 108, 10],
      ])} strokeWidth={1} />
    </>,
    <>
      {/* Bezier tangent handles + outer generative envelope arcs */}
      <path d={segs([[-106, -34, -106, 34], [-106, 0, -124, 0]])} strokeWidth={0.8} strokeOpacity={0.65} />
      {([[-106, -34], [-106, 34], [-124, 0]] as Pt[]).map(([x, y], i) => (
        <rect key={i} x={x - 2} y={y - 2} width={4} height={4} fill="currentColor" stroke="none" />
      ))}
      <path d={`${arc(124, 148, 212)}${arc(124, -32, 32)}`} strokeDasharray="3 3" strokeWidth={0.85} strokeOpacity={0.55} />
      <path d={`${segs([[116, 0, 134, 0]])}${arrow(134, 0, 0, 4.5)}`} strokeWidth={0.95} />
    </>,
  ];
}

// 12. Pattern Studio: garment drafting slopers, darts, seam allowances & drape curves
function patternStudio(): MotifLayers {
  return [
    <>
      <path d={arc(43, -135, -45)} />
      <path d={arc(43, 45, 135)} />
      <path d={ticks(43, 48, range(-130, -50, 8).concat(range(50, 130, 8)))} strokeWidth={0.75} strokeOpacity={0.7} />
      <path d={segs([[-48, 0, -39, 0], [39, 0, 48, 0]])} strokeWidth={1} />
    </>,
    <>
      {/* Left: tailored bodice front sloper + V-dart + seam allowance */}
      <path d="M-52 -42C-62 -36 -70 -36 -76 -44L-102 -36C-92 -18 -92 -6 -104 4L-100 42L-52 42Z" />
      <path d={poly([[-80, 42], [-76, 12], [-72, 42]], false)} strokeWidth={1} />
      <path d="M-47 -47C-61 -41 -69 -41 -76 -49L-107 -40C-97 -19 -97 -6 -109 5L-105 47L-47 47Z" strokeDasharray="3 2.5" strokeWidth={0.8} strokeOpacity={0.6} />
      {/* Right: flared sleeve/gore sloper with radial slash-and-spread pleats & grainline */}
      <path d="M54 -20C68 -44 92 -44 108 -20L112 38C92 46 68 46 50 38Z" />
      <path d={segs([[81, -38, 66, 42], [81, -38, 96, 42]])} strokeDasharray="2.5 2.5" strokeWidth={0.85} strokeOpacity={0.6} />
      <path d={`${segs([[81, -24, 81, 32]])}${arrow(81, -24, -90, 4.5)}${arrow(81, 32, 90, 4.5)}`} strokeWidth={1} />
    </>,
    <>
      {/* Pattern assembly notches, fold-axis symbols & drape catenaries */}
      <path d={poly([[-98, -12], [-94, -15], [-98, -18]], false)} strokeWidth={0.95} />
      <path d={poly([[52, 8], [48, 5], [52, 2]], false)} strokeWidth={0.95} />
      <path d={poly([[51, 14], [47, 11], [51, 8]], false)} strokeWidth={0.95} />
      <path d={segs([[-52, -46, -52, 48]])} strokeDasharray="5 2.5" strokeWidth={0.8} strokeOpacity={0.65} />
      <path d="M-126 -38C-116 -14 -116 14 -126 38M124 -38C114 -14 114 14 124 38" strokeWidth={0.85} strokeOpacity={0.6} />
      <path d={segs([[-132, -46, -124, -46], [-132, 46, -124, 46], [124, -46, 132, -46], [124, 46, 132, 46]])} strokeWidth={0.85} strokeOpacity={0.55} />
    </>,
  ];
}

// 13. Electronics Bench: QFP fan-out, analog schematic & matched-length PCB traces
function electronicsBench(): MotifLayers {
  const padDegs = range(15, 75, 20).concat(range(105, 165, 20), range(195, 255, 20), range(285, 345, 20));
  return [
    <>
      {padDegs.map((d) => {
        const [x0, y0] = pt(40, d);
        const [x1, y1] = pt(48, d);
        const [x2, y2] = pt(57, d);
        return (
          <g key={d}>
            <path d={segs([[x0, y0, x1, y1]])} strokeWidth={2} />
            <path d={segs([[x1, y1, x2, y2]])} strokeWidth={0.9} strokeOpacity={0.75} />
            <circle cx={x2} cy={y2} r={1.8} strokeWidth={0.9} />
          </g>
        );
      })}
    </>,
    <>
      {/* Left: schematic op-amp, resistor, capacitor, inductor & ground rails */}
      <path d={segs([[-110, -40, -52, -40], [-110, 40, -52, 40]])} strokeWidth={1.1} />
      <path d={coil(-106, -24, -76, -24, 3, 4)} strokeWidth={1.1} />
      <path d={segs([[-76, -24, -64, -24], [-64, -24, -64, -40]])} strokeWidth={1} />
      <path d={poly([[-92, -8], [-92, 20], [-66, 6]])} />
      <path d={segs([[-106, 0, -92, 0], [-106, 12, -92, 12], [-66, 6, -54, 6]])} strokeWidth={1} />
      <path d={segs([[-78, 26, -78, 40], [-84, 26, -72, 26], [-84, 21, -72, 21]])} strokeWidth={1.1} />
      {/* 3-bar ground symbol */}
      <path d={segs([[-102, 40, -102, 47], [-109, 47, -95, 47], [-106, 51, -98, 51], [-104, 55, -100, 55]])} strokeWidth={1} />
      {([[-64, -40], [-78, 40]] as Pt[]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2} fill="currentColor" stroke="none" />
      ))}
      {/* Right: 45-deg PCB differential pair & serpentine length-matching meander */}
      <path d={poly([[56, -22], [72, -22], [82, -32], [112, -32]], false)} />
      <path d={poly([[56, -15], [75, -15], [85, -25], [112, -25]], false)} />
      <path d={poly([
        [56, 8], [66, 8], [66, 22], [74, 22], [74, 2], [82, 2], [82, 22], [90, 22], [90, 8], [112, 8],
      ], false)} />
      {([[112, -32], [112, -25], [112, 8]] as Pt[]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.3} strokeWidth={1.1} />
      ))}
    </>,
    <>
      {/* Card-edge gold fingers on far left, mounting pads on far right & clock square wave */}
      <path d={segs([
        [-132, -28, -120, -28], [-132, -16, -120, -16], [-132, -4, -120, -4],
        [-132, 8, -120, 8], [-132, 20, -120, 20], [-132, 32, -120, 32],
      ])} strokeWidth={2.1} />
      <circle cx={128} cy={-38} r={4.5} strokeWidth={1} />
      <circle cx={128} cy={-38} r={2} strokeWidth={0.8} />
      <circle cx={128} cy={38} r={4.5} strokeWidth={1} />
      <circle cx={128} cy={38} r={2} strokeWidth={0.8} />
      <path d={poly([
        [-64, -56], [-52, -56], [-52, -66], [-40, -66], [-40, -56], [-28, -56], [-28, -66], [-16, -66],
        [-16, -56], [16, -56], [16, -66], [28, -66], [28, -56], [40, -56], [40, -66], [52, -66], [52, -56], [64, -56],
      ], false)} strokeWidth={0.95} strokeOpacity={0.8} />
    </>,
  ];
}

// 14. Robot Templates: 3-DOF manipulator, quadruped shock leg & LiDAR scan sweep
function robotTemplates(): MotifLayers {
  return [
    <>
      <circle cx={0} cy={0} r={43} strokeWidth={1} strokeOpacity={0.8} />
      <path d={ticks(43, 47, range(0, 345, 15))} strokeWidth={0.75} strokeOpacity={0.6} />
      <path d={poly([[-39, -12], [-48, -12], [-48, 12], [-39, 12]], false)} />
      <path d={poly([[39, -12], [48, -12], [48, 12], [39, 12]], false)} />
    </>,
    <>
      {/* Left: 3-DOF articulated manipulator arm + parallel gripper */}
      <circle cx={-50} cy={4} r={5.5} />
      <circle cx={-80} cy={-26} r={4.5} />
      <circle cx={-102} cy={8} r={4} />
      <path d={segs([[-53, 0, -83, -23], [-47, 7, -77, -29], [-83, -24, -105, 6], [-77, -28, -99, 10]])} />
      <path d={poly([[-114, 20], [-118, 30], [-108, 34]], false)} strokeWidth={1.1} />
      <path d={poly([[-98, 20], [-95, 30], [-104, 34]], false)} strokeWidth={1.1} />
      <path d={segs([[-103, 12, -106, 20], [-114, 20, -98, 20]])} />
      {/* Right: rover/quadruped suspension leg + coil damper + omni-wheel */}
      <circle cx={50} cy={-6} r={5.5} />
      <circle cx={82} cy={-28} r={4.5} />
      <circle cx={102} cy={22} r={13} />
      <circle cx={102} cy={22} r={5} strokeWidth={1} />
      <path d={ticks(10, 13, range(0, 315, 45), 102, 22)} strokeWidth={0.9} />
      <path d={segs([[54, -9, 80, -31], [52, -3, 84, -25], [80, -25, 99, 18], [84, -25, 105, 18]])} />
      <path d={coil(50, 12, 90, 18, 4, 3.8)} strokeWidth={0.95} />
    </>,
    <>
      {/* LiDAR scan sweeps & workspace reach envelope */}
      <path d={`${arc(122, 148, 212)}${arc(130, 154, 206)}${arc(122, -32, 32)}${arc(130, -26, 26)}`} strokeWidth={0.85} strokeOpacity={0.65} />
      <path d={ticks(114, 133, [156, 168, 180, 192, 204, -24, -12, 0, 12, 24])} strokeWidth={0.75} strokeOpacity={0.55} />
      <path d={arc(96, -155, -25)} strokeDasharray="3.5 3" strokeWidth={0.8} strokeOpacity={0.5} />
      <path d={arc(15, 110, 260, -80, -26)} strokeDasharray="2 2" strokeWidth={0.8} strokeOpacity={0.65} />
    </>,
  ];
}

const MOTIFS: Record<string, () => MotifLayers> = {
  molecules,
  engineering,
  compare,
  demonstration,
  lessons,
  'physics-explainers': physicsExplainers,
  'flow-explainer': flowExplainer,
  practice,
  study,
  'cad-lab': cadLab,
  'innovation-lab': innovationLab,
  'pattern-studio': patternStudio,
  'electronics-bench': electronicsBench,
  'robot-templates': robotTemplates,
};

export function WorkspaceMotif({ id }: { id: string }) {
  const build = MOTIFS[id];
  const [inner, middle, outer] = build ? build() : [null, null, null];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g>{inner}</g>
      <g>{middle}</g>
      <g>{outer}</g>
    </g>
  );
}
