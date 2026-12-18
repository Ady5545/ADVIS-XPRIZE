import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import './earthGlobe.css';

export type EarthGlobeProps = {
  frame: number;
  onFallback: () => void;
};

type Vec3 = [number, number, number];
type LonLat = [number, number];

const DEFAULT_PITCH = 0.3; // ~17 deg tilt from above the North Pole
const CAM_DIST = 3.8;
const TOWN_LON = 20; // Central Europe — solidly inland, matches Day/Night halves
const TOWN_LAT = 44; // ~0.72 radius from North Pole, matches ScienceBoard
const QUARTER_TURN = Math.PI / 2;
const TURN_DURATION_MS = 440;

const FRAME_ARIA = [
  '3D Earth globe: Day. The town faces the Sun. Drag or use arrow keys to turn the view.',
  '3D Earth globe: Sunset. The town turns out of sunlight into night. Drag or use arrow keys to turn the view.',
  '3D Earth globe: Night. The town faces away from the Sun. Drag or use arrow keys to turn the view.',
  '3D Earth globe: Sunrise. The town turns back into sunlight. Drag or use arrow keys to turn the view.',
];

// Simplified recognizable world coastlines in [lonDeg, latDeg].
const CONTINENTS: LonLat[][] = [
  // North America
  [
    [-166, 65], [-156, 71], [-136, 69], [-110, 70], [-95, 72], [-82, 70],
    [-90, 62], [-78, 53], [-64, 59], [-56, 52], [-67, 45], [-74, 40],
    [-81, 31], [-80, 25], [-83, 29], [-90, 29], [-97, 26], [-96, 19],
    [-87, 21], [-84, 10], [-78, 8], [-85, 11], [-93, 15], [-105, 20],
    [-111, 24], [-117, 32], [-124, 40], [-125, 49], [-135, 57], [-152, 60], [-162, 55],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-53, -33], [-62, -41], [-68, -54], [-74, -52], [-73, -42],
    [-71, -30], [-70, -18], [-81, -5], [-79, 2],
  ],
  // Africa
  [
    [-6, 36], [10, 37], [25, 32], [33, 31], [43, 12], [51, 12],
    [41, -2], [40, -11], [35, -24], [28, -33], [18, -34], [14, -22],
    [12, -6], [9, 4], [2, 6], [-8, 5], [-17, 15], [-16, 23], [-9, 32],
  ],
  // Madagascar
  [[49, -12], [50, -18], [47, -25], [44, -25], [44, -17]],
  // Eurasia
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
    [8, 57], [11, 59], [5, 61], [15, 69], [28, 71], [40, 67],
    [60, 70], [72, 73], [104, 77], [140, 73], [178, 66], [162, 60],
    [156, 51], [142, 54], [135, 44], [129, 35], [121, 39], [122, 31],
    [114, 22], [108, 16], [104, 1], [98, 10], [96, 16], [90, 22],
    [80, 13], [77, 8], [72, 20], [67, 24], [59, 25], [56, 22],
    [44, 13], [35, 29], [36, 36], [27, 37], [26, 41], [23, 37],
    [18, 40], [16, 38], [9, 44], [3, 43], [-5, 36],
  ],
  // Great Britain
  [[-5, 50], [1, 51], [-2, 58], [-6, 57]],
  // Japan
  [[131, 32], [141, 38], [145, 44], [140, 42], [135, 35]],
  // Sumatra & Java
  [[96, 5], [105, -6], [114, -8], [102, -3]],
  // Borneo
  [[110, 1], [118, 6], [117, -3], [111, -3]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -15], [142, -11],
    [150, -21], [153, -29], [148, -38], [138, -35], [129, -32], [115, -34],
  ],
  // New Zealand
  [[173, -35], [178, -38], [168, -46], [167, -44]],
];

const ICE_CAPS: LonLat[][] = [
  // Greenland
  [[-44, 60], [-52, 65], [-58, 75], [-70, 78], [-50, 82], [-25, 83], [-18, 76], [-24, 70], [-37, 65]],
  // Antarctica
  [
    [-180, -72], [-150, -77], [-120, -74], [-80, -73], [-60, -64],
    [-40, -75], [0, -70], [45, -68], [90, -67], [135, -67],
    [170, -72], [180, -72], [180, -90], [-180, -90],
  ],
];

// Deterministic background star positions in normalized viewport coordinates.
const STARS: [number, number, number, number][] = Array.from({ length: 34 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 4.56) * 19341.231;
  const s3 = Math.sin(i * 39.425 + 7.89) * 28411.719;
  return [
    s1 - Math.floor(s1),
    s2 - Math.floor(s2),
    0.7 + (s3 - Math.floor(s3)) * 1.1,
    0.25 + ((i * 7) % 10) * 0.05,
  ];
});

const MAP_W = 720;
const MAP_H = 360;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function normalizeFrame(frame: number): number {
  return ((Math.round(frame) % 4) + 4) % 4;
}

function prefersReducedMotion(): boolean {
  try {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function buildEarthTexture(): Uint8ClampedArray | null {
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = MAP_W;
  mapCanvas.height = MAP_H;
  const mctx = mapCanvas.getContext('2d');
  if (!mctx) return null;

  // Deep ocean base
  mctx.fillStyle = '#3c9ee0';
  mctx.fillRect(0, 0, MAP_W, MAP_H);

  const tracePoly = (poly: LonLat[]) => {
    mctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * MAP_W;
      const y = ((90 - lat) / 180) * MAP_H;
      if (idx === 0) mctx.moveTo(x, y);
      else mctx.lineTo(x, y);
    });
    mctx.closePath();
  };

  // Shallow coastal shelf glow
  mctx.lineJoin = 'round';
  mctx.strokeStyle = '#62c3ee';
  mctx.lineWidth = 6;
  for (const poly of CONTINENTS) {
    tracePoly(poly);
    mctx.stroke();
  }

  // Landmasses
  mctx.fillStyle = '#66be76';
  mctx.strokeStyle = '#4ea25d';
  mctx.lineWidth = 1.5;
  for (const poly of CONTINENTS) {
    tracePoly(poly);
    mctx.fill();
    mctx.stroke();
  }

  // Greenland & Antarctica snow/ice
  mctx.fillStyle = '#eaf5ff';
  mctx.strokeStyle = '#b9d8ef';
  mctx.lineWidth = 1.5;
  for (const poly of ICE_CAPS) {
    tracePoly(poly);
    mctx.fill();
    mctx.stroke();
  }

  return mctx.getImageData(0, 0, MAP_W, MAP_H).data;
}

function globePoint(lonDeg: number, latDeg: number): Vec3 {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const c = Math.cos(lat);
  return [c * Math.cos(lon), c * Math.sin(lon), Math.sin(lat)];
}

function worldToView(
  [wx, wy, wz]: Vec3,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
): Vec3 {
  const x1 = wx * cosY - wy * sinY;
  const y1 = wx * sinY + wy * cosY;
  return [
    x1,
    y1 * cosP + wz * sinP,
    -y1 * sinP + wz * cosP,
  ];
}

function projectPoint(
  [vx, vy, vz]: Vec3,
  cx: number,
  cy: number,
  rPx: number,
): [number, number] {
  const persp = CAM_DIST / (CAM_DIST - vz);
  return [cx + vx * persp * rPx, cy - vy * persp * rPx];
}

function isOccludedBySphere([vx, vy, vz]: Vec3): boolean {
  const dx = vx;
  const dy = vy;
  const dz = vz - CAM_DIST;
  const len2 = dx * dx + dy * dy + dz * dz;
  if (len2 < 1e-6) return false;
  // Closest point along ray from camera (0, 0, CAM_DIST) to V.
  const s = clamp(-(CAM_DIST * dz) / len2, 0, 1);
  if (s >= 0.999) return false;
  const px = s * dx;
  const py = s * dy;
  const pz = CAM_DIST + s * dz;
  return px * px + py * py + pz * pz < 0.992;
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function drawSunEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  const glow = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 2.2);
  glow.addColorStop(0, 'rgba(255, 214, 102, 0.42)');
  glow.addColorStop(1, 'rgba(255, 214, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e89923';
  ctx.lineWidth = Math.max(2, radius * 0.16);
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const c = Math.cos(a);
    const s = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(c * radius * 1.24, s * radius * 1.24);
    ctx.lineTo(c * radius * 1.56, s * radius * 1.56);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffce54';
  ctx.strokeStyle = '#de8c24';
  ctx.lineWidth = Math.max(1.5, radius * 0.1);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSunRays3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rPx: number,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  inFront: boolean,
) {
  const offsets: [number, number][] = [
    [-0.28, 0.18],
    [0, 0],
    [0.28, -0.18],
  ];
  ctx.save();
  ctx.strokeStyle = '#ffdf90';
  ctx.lineWidth = Math.max(1.8, rPx * 0.028);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const [oy, oz] of offsets) {
    const startW: Vec3 = [-1.52, oy, oz];
    const endW: Vec3 = [-1.1, oy, oz];
    const startV = worldToView(startW, cosY, sinY, cosP, sinP);
    const endV = worldToView(endW, cosY, sinY, cosP, sinP);
    const midZ = (startV[2] + endV[2]) * 0.5;
    if (inFront ? midZ < 0 : midZ >= 0) continue;
    if (isOccludedBySphere(endV) && isOccludedBySphere(startV)) continue;

    const p0 = projectPoint(startV, cx, cy, rPx);
    const p1 = projectPoint(endV, cx, cy, rPx);
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy);
    if (len < 6) continue;

    const ux = dx / len;
    const uy = dy / len;
    const head = Math.min(8, len * 0.35);
    const alpha = clamp(len / (rPx * 0.28), 0.2, 0.92);
    ctx.globalAlpha = alpha;

    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.moveTo(p1[0] - ux * head - uy * head * 0.65, p1[1] - uy * head + ux * head * 0.65);
    ctx.lineTo(p1[0], p1[1]);
    ctx.lineTo(p1[0] - ux * head + uy * head * 0.65, p1[1] - uy * head - ux * head * 0.65);
    ctx.stroke();
  }
  ctx.restore();
}

export default function EarthGlobe({ frame, onFallback }: EarthGlobeProps) {
  const normalizedFrame = normalizeFrame(frame);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onFallbackRef = useRef(onFallback);
  onFallbackRef.current = onFallback;

  // Offscreen assets kept across renders without reallocating every frame.
  const texRef = useRef<Uint8ClampedArray | null>(null);
  const sphereCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sphereImageRef = useRef<ImageData | null>(null);

  // Rotation & camera view state stored in refs to avoid React re-renders during drag.
  const prevFrameRef = useRef(normalizedFrame);
  const spinRef = useRef(normalizedFrame * QUARTER_TURN);
  const targetSpinRef = useRef(normalizedFrame * QUARTER_TURN);
  const yawRef = useRef(0);
  const pitchRef = useRef(DEFAULT_PITCH);

  const animRafRef = useRef(0);
  const drawRafRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 360, h: 210, dpr: 1 });

  const [isRotated, setIsRotated] = useState(false);

  const syncRotatedFlag = useCallback(() => {
    const moved =
      Math.abs(yawRef.current) > 0.04 ||
      Math.abs(pitchRef.current - DEFAULT_PITCH) > 0.04;
    setIsRotated((prev) => (prev === moved ? prev : moved));
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      onFallbackRef.current();
      return;
    }
    if (!ctx) {
      onFallbackRef.current();
      return;
    }

    try {
      if (!texRef.current) {
        texRef.current = buildEarthTexture();
        if (!texRef.current) {
          onFallbackRef.current();
          return;
        }
      }
      const tex = texRef.current;
      const { w, h, dpr } = sizeRef.current;
      if (w < 10 || h < 10) return;

      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Space backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#182847');
      bg.addColorStop(1, '#22375d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (const [sx, sy, sr, sa] of STARS) {
        ctx.fillStyle = `rgba(225, 240, 255, ${sa})`;
        ctx.beginPath();
        ctx.arc(sx * w, sy * h, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Globe placement matches ScienceBoard proportions (Sun left, Earth center-right).
      const rPx = Math.min(h * 0.4, w * 0.245);
      const cx = w * 0.6;
      const cy = h * 0.5;

      const yaw = yawRef.current;
      const pitch = pitchRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      // Spin angle aligns TOWN_LON with -X (Sun) when frame=0.
      const townLonRad = (TOWN_LON * Math.PI) / 180;
      const spinAngle = Math.PI - townLonRad + spinRef.current;
      const cosS = Math.cos(-spinAngle);
      const sinS = Math.sin(-spinAngle);

      // Sun direction in world space is fixed at (-1, 0, 0).
      const sunView = worldToView([-1, 0, 0], cosY, sinY, cosP, sinP);
      const sunLatLen = Math.hypot(sunView[0], sunView[1]);
      const sunAlpha = clamp((1 - Math.abs(sunView[2])) / 0.35, 0, 1);
      const sunDistPx = Math.min(rPx * 1.62, w * 0.45);
      const sunScreenX = sunLatLen > 1e-4
        ? clamp(cx + (sunView[0] / sunLatLen) * sunDistPx, 28, w - 28)
        : cx - sunDistPx;
      const sunScreenY = sunLatLen > 1e-4
        ? clamp(cy - (sunView[1] / sunLatLen) * sunDistPx, 28, h - 28)
        : cy;

      if (sunView[2] < 0) {
        drawSunEmblem(ctx, sunScreenX, sunScreenY, Math.max(12, rPx * 0.23), sunAlpha);
        drawSunRays3D(ctx, cx, cy, rPx, cosY, sinY, cosP, sinP, false);
      }

      // 2. Soft atmospheric halo behind Earth
      const silScale = CAM_DIST / Math.sqrt(CAM_DIST * CAM_DIST - 1);
      const silRadius = rPx * silScale;
      const halo = ctx.createRadialGradient(cx, cy, silRadius * 0.9, cx, cy, silRadius * 1.18);
      halo.addColorStop(0, 'rgba(130, 210, 255, 0.34)');
      halo.addColorStop(1, 'rgba(130, 210, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, silRadius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 3. CPU perspective ray-cast 3D sphere surface
      const bufScale = Math.min(dpr, 1.5);
      const halfBuf = clamp(Math.round(silRadius * bufScale), 80, 175);
      const bufSize = halfBuf * 2;
      if (!sphereCanvasRef.current) {
        sphereCanvasRef.current = document.createElement('canvas');
      }
      const sCanvas = sphereCanvasRef.current;
      if (sCanvas.width !== bufSize || sCanvas.height !== bufSize) {
        sCanvas.width = bufSize;
        sCanvas.height = bufSize;
        sphereImageRef.current = null;
      }
      const sCtx = sCanvas.getContext('2d');
      if (!sCtx) {
        onFallbackRef.current();
        return;
      }
      if (!sphereImageRef.current) {
        sphereImageRef.current = sCtx.createImageData(bufSize, bufSize);
      }

      const img = sphereImageRef.current;
      const data = img.data;
      const cam2 = CAM_DIST * CAM_DIST;
      const cam2Minus1 = cam2 - 1;
      const rSil2 = cam2 / cam2Minus1;
      const invHalf = silScale / halfBuf;

      // Precompute inverse camera rotation (view -> world):
      // v -> (v_x, v_y * cosP - v_z * sinP, v_y * sinP + v_z * cosP) -> yaw^-1
      for (let py = 0; py < bufSize; py++) {
        const yImg = (halfBuf - 0.5 - py) * invHalf;
        const yImg2 = yImg * yImg;
        const rowOffset = py * bufSize * 4;
        for (let px = 0; px < bufSize; px++) {
          const xImg = (px + 0.5 - halfBuf) * invHalf;
          const r2 = xImg * xImg + yImg2;
          const idx = rowOffset + px * 4;

          if (r2 > rSil2) {
            data[idx] = 0;
            data[idx + 1] = 0;
            data[idx + 2] = 0;
            data[idx + 3] = 0;
            continue;
          }

          const disc = cam2 - r2 * cam2Minus1;
          const a = r2 + cam2;
          const t = (cam2 - (disc > 0 ? Math.sqrt(disc) : 0)) / a;

          // View-space surface normal / unit point
          const vx = t * xImg;
          const vy = t * yImg;
          const vz = CAM_DIST * (1 - t);

          // View -> World
          const y1 = vy * cosP - vz * sinP;
          const wz = vy * sinP + vz * cosP;
          const wx = vx * cosY + y1 * sinY;
          const wy = -vx * sinY + y1 * cosY;

          // World -> Globe-fixed
          const gx = wx * cosS - wy * sinS;
          const gy = wx * sinS + wy * cosS;
          const gz = wz;

          // Spherical -> equirectangular map lookup
          const lon = Math.atan2(gy, gx); // [-PI, PI]
          const lat = Math.asin(clamp(gz, -1, 1)); // [-PI/2, PI/2]
          const tu = (((lon + Math.PI) / (Math.PI * 2)) * MAP_W) | 0;
          const tv = clamp((((Math.PI / 2 - lat) / Math.PI) * MAP_H) | 0, 0, MAP_H - 1);
          const tIdx = (tv * MAP_W + (tu >= MAP_W ? MAP_W - 1 : tu)) * 4;

          const baseR = tex[tIdx];
          const baseG = tex[tIdx + 1];
          const baseB = tex[tIdx + 2];

          // Sun lighting: sunDir = (-1, 0, 0) in world space -> ndotl = -wx
          const ndotl = -wx;
          const dayMix = smoothstep(-0.1, 0.16, ndotl);
          const diffuse = 0.15 + dayMix * (0.68 + 0.25 * Math.max(0, ndotl));
          const twilight = Math.exp(-(ndotl * ndotl) / 0.018) * 0.42;

          // Subtle ocean highlight when facing sunlight and viewer
          const isOcean = baseB > baseG + 20;
          const oceanSpec = isOcean
            ? Math.pow(Math.max(0, (ndotl + vz) * 0.52), 10) * dayMix * 42
            : 0;

          // Subtle atmospheric blue limb scatter on sunlit edge
          const limb = Math.pow(clamp(1 - vz, 0, 1), 2.5) * (0.12 + 0.28 * dayMix);

          // Anti-aliased silhouette edge
          const distRatio = Math.sqrt(r2 / rSil2);
          const alpha = clamp((1 - distRatio) * halfBuf, 0, 1);

          // Night tint shifts dark shadow toward deep space blue
          const nightR = baseR * diffuse + (1 - dayMix) * 6;
          const nightG = baseG * diffuse + (1 - dayMix) * 14;
          const nightB = baseB * diffuse + (1 - dayMix) * 34;

          data[idx] = clamp(nightR + twilight * 245 + oceanSpec + limb * 120, 0, 255);
          data[idx + 1] = clamp(nightG + twilight * 130 + oceanSpec + limb * 195, 0, 255);
          data[idx + 2] = clamp(nightB + twilight * 62 + oceanSpec + limb * 255, 0, 255);
          data[idx + 3] = Math.round(alpha * 255);
        }
      }

      sCtx.putImageData(img, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(
        sCanvas,
        cx - silRadius,
        cy - silRadius,
        silRadius * 2,
        silRadius * 2,
      );
      ctx.restore();

      // 4. Crisp 3D latitude/longitude graticule clipped to silhouette
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, silRadius, 0, Math.PI * 2);
      ctx.clip();

      const drawSphereCurve = (pts: Vec3[], stroke: string, width: number, dashed = false) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.setLineDash(dashed ? [4, 4] : []);
        ctx.beginPath();
        let penDown = false;
        for (const gp of pts) {
          const wx = gp[0] * cosS + gp[1] * sinS;
          const wy = -gp[0] * sinS + gp[1] * cosS;
          const vp = worldToView([wx, wy, gp[2]], cosY, sinY, cosP, sinP);
          if (vp[2] < 1 / CAM_DIST - 0.01) {
            penDown = false;
            continue;
          }
          const [sx, sy] = projectPoint(vp, cx, cy, rPx);
          if (!penDown) {
            ctx.moveTo(sx, sy);
            penDown = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
      };

      // Parallels (equator + 30/60 deg)
      for (const latDeg of [-60, -30, 0, 30, 60]) {
        const pts: Vec3[] = [];
        for (let lon = -180; lon <= 180; lon += 8) {
          pts.push(globePoint(lon, latDeg));
        }
        drawSphereCurve(
          pts,
          latDeg === 0 ? 'rgba(215, 240, 255, 0.28)' : 'rgba(215, 240, 255, 0.14)',
          latDeg === 0 ? 1.3 : 0.9,
          latDeg === 0,
        );
      }

      // Meridians (every 45 deg)
      for (let lon = 0; lon < 180; lon += 45) {
        const pts: Vec3[] = [];
        for (let lat = -90; lat <= 90; lat += 6) {
          pts.push(globePoint(lon, lat));
        }
        drawSphereCurve(pts, 'rgba(215, 240, 255, 0.13)', 0.9);
        const oppPts: Vec3[] = [];
        for (let lat = -90; lat <= 90; lat += 6) {
          oppPts.push(globePoint(lon + 180, lat));
        }
        drawSphereCurve(oppPts, 'rgba(215, 240, 255, 0.13)', 0.9);
      }
      ctx.restore();

      // Subtle outer sphere rim
      ctx.strokeStyle = 'rgba(188, 229, 255, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, silRadius, 0, Math.PI * 2);
      ctx.stroke();

      // 5. North Pole pin & 'N' label when visible
      const npView = worldToView([0, 0, 1], cosY, sinY, cosP, sinP);
      if (npView[2] > 1 / CAM_DIST + 0.02) {
        const [npx, npy] = projectPoint(npView, cx, cy, rPx);
        const tipView = worldToView([0, 0, 1.09], cosY, sinY, cosP, sinP);
        const [tx, ty] = projectPoint(tipView, cx, cy, rPx);
        ctx.save();
        ctx.strokeStyle = '#d7eeff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(npx, npy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(npx, npy, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#e7f5ff';
        ctx.font = `800 ${Math.max(10, Math.round(rPx * 0.13))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText('N', tx, ty - 2);
        ctx.restore();
      }

      // 6. 3D Town house standing radially on the globe surface
      const townGlobe = globePoint(TOWN_LON, TOWN_LAT);
      const townWorld: Vec3 = [
        townGlobe[0] * cosS + townGlobe[1] * sinS,
        -townGlobe[0] * sinS + townGlobe[1] * cosS,
        townGlobe[2],
      ];
      const townView = worldToView(townWorld, cosY, sinY, cosP, sinP);

      if (!isOccludedBySphere(townView) || townView[2] > 1 / CAM_DIST - 0.04) {
        const nUp = normalize(townView);
        const eastWorld = normalize([-townWorld[1], townWorld[0], 0]);
        const tEast = normalize(worldToView(eastWorld, cosY, sinY, cosP, sinP));
        const tNorth = normalize(cross(nUp, tEast));

        const houseScale = 0.095;
        const toView = (e: number, n: number, u: number): Vec3 => [
          townView[0] + (tEast[0] * e + tNorth[0] * n + nUp[0] * u) * houseScale,
          townView[1] + (tEast[1] * e + tNorth[1] * n + nUp[1] * u) * houseScale,
          townView[2] + (tEast[2] * e + tNorth[2] * n + nUp[2] * u) * houseScale,
        ];

        // White marker base disc on sphere surface
        const baseScreen = projectPoint(townView, cx, cy, rPx);
        const padPts: [number, number][] = [];
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI * 2) / 16;
          const v = toView(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.06);
          if (!isOccludedBySphere(v)) {
            padPts.push(projectPoint(v, cx, cy, rPx));
          }
        }
        if (padPts.length >= 6) {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.strokeStyle = '#213b68';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          padPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 3D House vertices
        const hWall = 0.95;
        const hPeak = 1.65;
        const b0 = toView(-0.7, -0.6, 0.06);
        const b1 = toView(0.7, -0.6, 0.06);
        const b2 = toView(0.7, 0.6, 0.06);
        const b3 = toView(-0.7, 0.6, 0.06);
        const t0 = toView(-0.7, -0.6, hWall);
        const t1 = toView(0.7, -0.6, hWall);
        const t2 = toView(0.7, 0.6, hWall);
        const t3 = toView(-0.7, 0.6, hWall);
        const rL = toView(-0.82, 0, hPeak);
        const rR = toView(0.82, 0, hPeak);

        const townLit = clamp((-townWorld[0] + 0.15) * 1.1, 0, 1);
        const isNightTown = townWorld[0] > 0.02;

        type Face = { pts: Vec3[]; base: [number, number, number]; window?: boolean; door?: boolean };
        const faces: Face[] = [
          { pts: [b0, b1, t1, t0], base: [255, 205, 105], door: true }, // South wall
          { pts: [b1, b2, t2, t1], base: [242, 188, 90], window: true }, // East wall
          { pts: [b2, b3, t3, t2], base: [255, 205, 105], window: true }, // North wall
          { pts: [b3, b0, t0, t3], base: [242, 188, 90] }, // West wall
          { pts: [t0, t1, rR, rL], base: [204, 74, 48] }, // South roof slope
          { pts: [t2, t3, rL, rR], base: [188, 66, 42] }, // North roof slope
          { pts: [t1, t2, rR], base: [236, 178, 86] }, // East gable
          { pts: [t3, t0, rL], base: [236, 178, 86] }, // West gable
        ];

        const sunDirView = normalize(sunView);
        const sortedFaces = faces
          .map((face) => {
            const e1 = sub(face.pts[1], face.pts[0]);
            const e2 = sub(face.pts[2], face.pts[0]);
            const fn = normalize(cross(e1, e2));
            const avgZ = face.pts.reduce((acc, p) => acc + p[2], 0) / face.pts.length;
            return { face, fn, avgZ };
          })
          .filter(({ fn, face }) => {
            const center: Vec3 = [
              face.pts.reduce((a, p) => a + p[0], 0) / face.pts.length,
              face.pts.reduce((a, p) => a + p[1], 0) / face.pts.length,
              face.pts.reduce((a, p) => a + p[2], 0) / face.pts.length,
            ];
            return dot(fn, [0 - center[0], 0 - center[1], CAM_DIST - center[2]]) > 0;
          })
          .sort((a, b) => a.avgZ - b.avgZ);

        if (!isOccludedBySphere(t0) || !isOccludedBySphere(t2) || !isOccludedBySphere(rL) || !isOccludedBySphere(rR)) {
          ctx.save();
          ctx.lineJoin = 'round';
          for (const { face, fn } of sortedFaces) {
            const fLit = clamp(0.45 + 0.55 * Math.max(0, dot(fn, sunDirView)), 0.35, 1) * (0.48 + 0.52 * townLit);
            const rC = Math.round(face.base[0] * fLit);
            const gC = Math.round(face.base[1] * fLit);
            const bC = Math.round(face.base[2] * fLit);
            ctx.fillStyle = `rgb(${rC}, ${gC}, ${bC})`;
            ctx.strokeStyle = '#203356';
            ctx.lineWidth = 1.1;

            ctx.beginPath();
            face.pts.forEach((p, idx) => {
              const [sx, sy] = projectPoint(p, cx, cy, rPx);
              if (idx === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            if (face.door && face.pts.length === 4) {
              const d0 = projectPoint(toView(-0.2, -0.61, 0.08), cx, cy, rPx);
              const d1 = projectPoint(toView(0.2, -0.61, 0.08), cx, cy, rPx);
              const d2 = projectPoint(toView(0.2, -0.61, 0.58), cx, cy, rPx);
              const d3 = projectPoint(toView(-0.2, -0.61, 0.58), cx, cy, rPx);
              ctx.fillStyle = '#203356';
              ctx.beginPath();
              ctx.moveTo(d0[0], d0[1]);
              ctx.lineTo(d1[0], d1[1]);
              ctx.lineTo(d2[0], d2[1]);
              ctx.lineTo(d3[0], d3[1]);
              ctx.closePath();
              ctx.fill();
            }

            if (face.window && isNightTown && face.pts.length === 4) {
              const cPt: Vec3 = [
                (face.pts[0][0] + face.pts[2][0]) * 0.5,
                (face.pts[0][1] + face.pts[2][1]) * 0.5,
                (face.pts[0][2] + face.pts[2][2]) * 0.5,
              ];
              const [wx, wy] = projectPoint(cPt, cx, cy, rPx);
              ctx.fillStyle = '#ffe875';
              ctx.beginPath();
              ctx.arc(wx, wy, Math.max(2, rPx * 0.025), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Compact 'Town' pill tag
          const labelAnchor = projectPoint(toView(0, 0, hPeak + 0.45), cx, cy, rPx);
          const lx = clamp(labelAnchor[0], 34, w - 34);
          const ly = clamp(Math.min(labelAnchor[1], baseScreen[1] - 12), 14, h - 14);
          const fontSize = Math.max(10, Math.round(rPx * 0.12));
          ctx.font = `800 ${fontSize}px sans-serif`;
          const textW = ctx.measureText('Town').width;
          const pillW = textW + 10;
          const pillH = fontSize + 6;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.strokeStyle = '#203356';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(lx - pillW / 2, ly - pillH / 2, pillW, pillH, 999);
          } else {
            ctx.rect(lx - pillW / 2, ly - pillH / 2, pillW, pillH);
          }
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#203356';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Town', lx, ly + 0.5);
          ctx.restore();
        }
      }

      // 7. Sun & rays when on front/lateral side of Earth
      if (sunView[2] >= 0) {
        drawSunRays3D(ctx, cx, cy, rPx, cosY, sinY, cosP, sinP, true);
        drawSunEmblem(ctx, sunScreenX, sunScreenY, Math.max(12, rPx * 0.23), sunAlpha);
      }
    } catch {
      onFallbackRef.current();
    }
  }, []);

  const scheduleDraw = useCallback(() => {
    if (drawRafRef.current) return;
    drawRafRef.current = window.requestAnimationFrame(() => {
      drawRafRef.current = 0;
      draw();
    });
  }, [draw]);

  // Animate quarter-turn rotation only when `frame` changes (no continuous loop).
  useEffect(() => {
    const prev = prevFrameRef.current;
    if (prev === normalizedFrame) {
      draw();
      return;
    }

    const delta = ((normalizedFrame - prev) % 4 + 4) % 4;
    const stepAngle = delta === 3 ? -QUARTER_TURN : delta * QUARTER_TURN;
    prevFrameRef.current = normalizedFrame;

    const startSpin = spinRef.current;
    const targetSpin = targetSpinRef.current + stepAngle;
    targetSpinRef.current = targetSpin;

    if (animRafRef.current) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
    }

    if (prefersReducedMotion()) {
      spinRef.current = targetSpin;
      draw();
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - startTime) / TURN_DURATION_MS, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      spinRef.current = startSpin + (targetSpin - startSpin) * eased;
      draw();
      if (t < 1) {
        animRafRef.current = window.requestAnimationFrame(tick);
      } else {
        animRafRef.current = 0;
      }
    };
    animRafRef.current = window.requestAnimationFrame(tick);
  }, [normalizedFrame, draw]);

  // Observe container size for responsive, crisp DPR rendering.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h, dpr };
      scheduleDraw();
    };

    updateSize();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateSize);
      observer.observe(el);
    } else {
      window.addEventListener('resize', updateSize);
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateSize);
      if (animRafRef.current) window.cancelAnimationFrame(animRafRef.current);
      if (drawRafRef.current) window.cancelAnimationFrame(drawRafRef.current);
    };
  }, [scheduleDraw]);

  const resetView = useCallback(() => {
    yawRef.current = 0;
    pitchRef.current = DEFAULT_PITCH;
    syncRotatedFlag();
    scheduleDraw();
  }, [scheduleDraw, syncRotatedFlag]);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerIdRef.current = e.pointerId;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments.
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    if (dx === 0 && dy === 0) return;

    yawRef.current += dx * 0.011;
    pitchRef.current = clamp(pitchRef.current - dy * 0.011, 0.02, Math.PI - 0.02);
    syncRotatedFlag();
    scheduleDraw();
  };

  const handlePointerEnd = (e: PointerEvent<HTMLCanvasElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors if already released.
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.16;
    if (e.key === 'ArrowLeft') {
      yawRef.current -= step;
    } else if (e.key === 'ArrowRight') {
      yawRef.current += step;
    } else if (e.key === 'ArrowUp') {
      pitchRef.current = clamp(pitchRef.current + step, 0.02, Math.PI - 0.02);
    } else if (e.key === 'ArrowDown') {
      pitchRef.current = clamp(pitchRef.current - step, 0.02, Math.PI - 0.02);
    } else if (e.key === 'Home' || e.key === 'r' || e.key === 'R' || e.key === '0') {
      resetView();
      e.preventDefault();
      return;
    } else {
      return;
    }
    e.preventDefault();
    syncRotatedFlag();
    scheduleDraw();
  };

  return (
    <div className="jr-earth-globe" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="jr-earth-canvas"
        role="img"
        tabIndex={0}
        aria-label={FRAME_ARIA[normalizedFrame]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
      />
      <span className="jr-earth-hint" aria-hidden="true">
        Drag to look around
      </span>
      {isRotated && (
        <button
          type="button"
          className="jr-earth-reset"
          onClick={resetView}
          aria-label="Reset globe view to above the North Pole"
        >
          ↺ North Pole view
        </button>
      )}
    </div>
  );
}
