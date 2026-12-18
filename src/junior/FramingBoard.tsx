import { useId, useState } from 'react';
import { SCENES, type FrameCfg, type FramingVisual, type Orient, type Pos, type SceneId, type Zoom } from './framing.mts';

type State = { v: FramingVisual; cfg: FrameCfg; grid: boolean };
const POS: readonly Pos[] = ['L', 'C', 'R'], ZOOM: readonly Zoom[] = ['W', 'M', 'C'], ORI: readonly Orient[] = ['land', 'port'];
const POS_NAME: Record<Pos, string> = { L: 'Left', C: 'Centre', R: 'Right' };
const ZOOM_NAME: Record<Zoom, string> = { W: 'Wide', M: 'Medium', C: 'Close' };
const ORI_NAME: Record<Orient, string> = { land: 'Landscape', port: 'Portrait' };
const init = (v: FramingVisual): State => ({ v, cfg: v.start, grid: false });

function ThirdsGrid({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <>{[1 / 3, 2 / 3].map(t => <g key={t} stroke="#fff" strokeWidth="1.2" strokeDasharray="4 3" opacity=".88">
    <line x1={x + w * t} y1={y} x2={x + w * t} y2={y + h} /><line x1={x} y1={y + h * t} x2={x + w} y2={y + h * t} />
  </g>)}</>;
}

function Scene({ id }: { id: SceneId }) {
  const sky = id === 'lighthouse' ? '#1e293b' : '#c7f3ff';
  const ground = id === 'duck' || id === 'boat' || id === 'lighthouse' ? '#38bdf8' : id === 'rocket' ? '#94a3b8' : '#86efac';
  return <g stroke="#38265e" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <rect width="200" height="130" fill={sky} stroke="none" />
    <rect y="86" width="200" height="44" fill={ground} stroke="none" />
    {id === 'lighthouse' && <circle cx="154" cy="34" r="11" fill="#fde047" stroke="none" />}
    {id !== 'lighthouse' && <circle cx="172" cy="24" r="10" fill="#fde047" stroke="none" />}
    {id === 'cat' && <g transform="translate(149 74)"><path d="M-16 14Q-30 2 -24 -12" fill="none" strokeWidth="4" /><ellipse cy="8" rx="16" ry="14" fill="#fb923c" /><circle cy="-10" r="12" fill="#fb923c" /><path d="M-10 -18L-6 -28L-1 -20M1 -20L6 -28L10 -18" fill="#fb923c" /><circle cx="-4" cy="-11" r="2" fill="#38265e" /><circle cx="4" cy="-11" r="2" fill="#38265e" /><path d="M-2 -6L2 -6L0 -4Z" fill="#f43f5e" /></g>}
    {id === 'kite' && <g transform="translate(51 52)"><path d="M0 -20L16 0L0 20L-16 0Z" fill="#f43f5e" /><path d="M0 -20V20M-16 0H16" stroke="#fde047" /><path d="M0 20Q7 28 -4 34Q5 40 0 44" fill="none" stroke="#f59e0b" strokeWidth="2.5" /></g>}
    {id === 'duck' && <g transform="translate(100 76)"><ellipse cy="8" rx="20" ry="11" fill="#facc15" /><circle cx="14" cy="-8" r="9" fill="#facc15" /><path d="M22 -9L30 -6L22 -3Z" fill="#fb923c" /><path d="M-18 4L-25 -3L-12 0Z" fill="#eab308" /><circle cx="16" cy="-10" r="1.8" fill="#38265e" /></g>}
    {id === 'fox' && <g transform="translate(100 72)"><path d="M-16 8Q-38 -2 -34 16Q-22 20 -12 14Z" fill="#f97316" /><ellipse rx="20" ry="12" fill="#f97316" /><circle cx="16" cy="-8" r="11" fill="#f97316" /><path d="M10 -16L13 -26L19 -17M20 -17L26 -25L25 -13" fill="#f97316" /><path d="M-10 10V22M-2 11V22M10 10V22M17 9V22" strokeWidth="3" /><circle cx="20" cy="-9" r="2" fill="#38265e" /><circle cx="-32" cy="11" r="4" fill="#fff" stroke="none" /></g>}
    {id === 'ladybug' && <g transform="translate(100 68)"><ellipse rx="32" ry="18" fill="#22c55e" /><circle r="13" fill="#ef4444" /><circle cy="-12" r="6" fill="#38265e" /><line y1="-7" y2="13" stroke="#38265e" /><circle cx="-5" cy="-1" r="2.2" fill="#38265e" /><circle cx="5" cy="-1" r="2.2" fill="#38265e" /><circle cx="-4" cy="6" r="2" fill="#38265e" /><circle cx="4" cy="6" r="2" fill="#38265e" /></g>}
    {id === 'train' && <g transform="translate(100 74)"><line x1="-88" y1="16" x2="88" y2="16" stroke="#475569" strokeWidth="3" /><rect x="-74" y="-12" width="44" height="24" rx="4" fill="#38bdf8" /><rect x="-22" y="-12" width="44" height="24" rx="4" fill="#facc15" /><rect x="30" y="-14" width="44" height="26" rx="4" fill="#ef4444" /><rect x="58" y="-24" width="9" height="10" fill="#475569" />{[-62, -40, -10, 12, 42, 64].map(x => <circle key={x} cx={x} cy="13" r="6" fill="#38265e" />)}</g>}
    {id === 'giraffe' && <g transform="translate(100 66)"><rect x="-12" y="16" width="5" height="32" fill="#facc15" /><rect x="6" y="16" width="5" height="32" fill="#facc15" /><ellipse cy="8" rx="15" ry="12" fill="#facc15" /><rect x="4" y="-36" width="8" height="42" fill="#facc15" /><ellipse cx="10" cy="-38" rx="10" ry="7" fill="#facc15" /><line x1="6" y1="-44" x2="5" y2="-51" /><line x1="12" y1="-44" x2="14" y2="-51" /><circle cx="0" cy="6" r="3" fill="#b45309" stroke="none" /><circle cx="8" cy="-16" r="2.5" fill="#b45309" stroke="none" /><circle cx="14" cy="-39" r="1.8" fill="#38265e" /></g>}
    {id === 'bridge' && <g transform="translate(100 72)"><rect x="-100" y="14" width="200" height="44" fill="#38bdf8" stroke="none" /><rect x="-100" y="8" width="42" height="50" fill="#86efac" stroke="none" /><rect x="58" y="8" width="42" height="50" fill="#86efac" stroke="none" /><path d="M-64 16V-10H64V16H40A18 18 0 0 0 4 16H-4A18 18 0 0 0 -40 16Z" fill="#fb7185" /><line x1="-66" y1="-10" x2="66" y2="-10" strokeWidth="4" /><path d="M-54 -10V-20M-27 -10V-20M0 -10V-20M27 -10V-20M54 -10V-20M-58 -20H58" /></g>}
    {id === 'rocket' && <g transform="translate(100 66)"><path d="M-12 24L-22 44H-10M12 24L22 44H10" fill="#ef4444" /><path d="M-13 28V-18L0 -51L13 -18V28Z" fill="#f8fafc" /><path d="M-10 -24L0 -51L10 -24Z" fill="#ef4444" /><circle cy="-4" r="6" fill="#38bdf8" /><path d="M-7 28L0 50L7 28Z" fill="#f97316" /></g>}
    {id === 'lighthouse' && <g transform="translate(100 64)"><rect x="-12" y="-26" width="24" height="54" fill="#fff" /><rect x="-11" y="-8" width="22" height="12" fill="#ef4444" /><rect x="-10" y="-38" width="20" height="12" fill="#fde047" /><path d="M-13 -38L0 -48L13 -38Z" fill="#ef4444" /></g>}
    {id === 'windmill' && <g transform="translate(100 66)"><rect x="-66" y="4" width="28" height="24" fill="#ef4444" /><path d="M-68 4L-52 -10L-36 4Z" fill="#b91c1c" /><path d="M-14 28L-8 -18H8L14 28Z" fill="#fde68a" /><path d="M0 -14L-18 -34M0 -14L18 6M0 -14L18 -34M0 -14L-18 6" strokeWidth="4" /><circle cy="-14" r="4" fill="#ef4444" /></g>}
    {id === 'tree' && <g transform="translate(100 66)"><ellipse cx="54" cy="30" rx="22" ry="9" fill="#38bdf8" /><rect x="-6" y="2" width="12" height="28" fill="#a16207" /><circle cy="-10" r="20" fill="#f472b6" /><circle cx="-13" cy="-2" r="13" fill="#f9a8d4" /><circle cx="13" cy="-2" r="13" fill="#f9a8d4" /></g>}
    {id === 'bird' && <g transform="translate(100 54)"><ellipse rx="16" ry="11" fill="#38bdf8" /><path d="M-10 -2Q-24 -22 -4 -14Z" fill="#2563eb" /><circle cx="11" cy="-5" r="7" fill="#38bdf8" /><path d="M17 -6L25 -3L17 0Z" fill="#f59e0b" /><path d="M-24 2H-14M-28 9H-18" stroke="#64748b" /></g>}
    {id === 'boat' && <g transform="translate(100 64)"><path d="M-22 14H22L14 26H-14Z" fill="#ef4444" /><line x1="2" y1="14" x2="2" y2="-22" /><path d="M2 -20L-18 10H2Z" fill="#fff" /><path d="M14 28Q24 24 32 28" fill="none" stroke="#fff" /></g>}
    {id === 'bike' && <g transform="translate(100 72)"><circle cx="-15" cy="10" r="10" fill="none" strokeWidth="3" /><circle cx="15" cy="10" r="10" fill="none" strokeWidth="3" /><path d="M-15 10L-2 -4H11L15 10M-2 -4L2 10H-15M11 -12H16" fill="none" stroke="#ef4444" strokeWidth="3" /><circle cx="2" cy="-16" r="5" fill="#facc15" /></g>}
  </g>;
}

export function FramingBoard({ visual: v, interactive, revealed }: { visual: FramingVisual; interactive: boolean; revealed: boolean }) {
  const id = useId();
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed;
  const cur = revealed ? v.solved : live ? st.cfg : v.start;
  const grid = revealed ? v.mode === 'thirds' : live && st.grid;
  const sc = SCENES[v.scene];

  const [fw, fh] = v.mode === 'aim' ? [102, 68] : v.mode === 'zoom' ? (cur.zoom === 'W' ? [186, 124] : cur.zoom === 'M' ? [120, 80] : [60, 40])
    : v.mode === 'orient' ? (cur.orient === 'land' ? [135, 90] : [80, 120]) : [120, 80];
  const fcx = v.mode === 'aim' ? (cur.pos === 'L' ? 51 : cur.pos === 'C' ? 100 : 149)
    : (v.mode === 'thirds' || v.mode === 'lead') ? (cur.pos === 'L' ? 80 : cur.pos === 'C' ? 100 : 120) : 100;
  const fx = fcx - fw / 2, fy = 65 - fh / 2;
  const [pw, ph] = cur.orient === 'port' ? [76, 114] : [114, 76];

  let ev = '';
  if (v.mode === 'aim') { const d = Math.abs(fcx - sc.sx); ev = d <= 10 ? 'Subject centred ✓' : d < fw / 2 ? 'Clipped at edge' : 'Subject out of frame'; }
  else if (v.mode === 'zoom' || v.mode === 'orient') ev = sc.sw > fw || sc.sh > fh ? 'Clipped — parts cut off' : sc.sw < fw * 0.48 && sc.sh < fh * 0.48 ? 'Small in wide scene' : 'Whole subject fits clearly ✓';
  else if (v.mode === 'thirds') { const sideX = sc.side === 'L' ? 46 : 154; ev = cur.pos === 'C' ? 'Subject dead centre' : sideX < fx || sideX > fx + fw ? 'Side detail clipped' : `${cur.pos === 'L' ? 'Right' : 'Left'} thirds line · balanced ✓`; }
  else { const ahead = sc.dir === 'R' ? fx + fw - sc.sx : sc.sx - fx; ev = ahead >= 75 ? 'Open space ahead ✓' : ahead === 60 ? 'Equal front & back' : 'Tight edge ahead'; }

  const aria = `Camera viewfinder on ${sc.label}. ${POS_NAME[cur.pos]}, ${ZOOM_NAME[cur.zoom]}, ${ORI_NAME[cur.orient]}${grid ? ', thirds grid on' : ''}. ${live||revealed?ev:''}${revealed ? ' Solved.' : ''}`;
  const setCfg = (patch: Partial<FrameCfg>) => setSt({ ...st, cfg: { ...st.cfg, ...patch } });

  return <section className="jr-trip jr-framing">
    <svg viewBox="0 0 360 190" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="12" fill="#39235e">
      <defs>
        <clipPath id={`${id}w`}><rect width="200" height="130" rx="8" /></clipPath>
        <clipPath id={`${id}p`}><rect x={290 - pw / 2} y={91 - ph / 2} width={pw} height={ph} rx="5" /></clipPath>
      </defs>
      <rect width="360" height="190" rx="18" fill="#fef6e4" />
      <text x="114" y="18">Viewfinder</text>
      <text x="290" y="18">{revealed ? 'Photo ✓' : 'Photo'}</text>
      <g transform="translate(14 26)" clipPath={`url(#${id}w)`}>
        <Scene id={v.scene} />
        <path fillRule="evenodd" d={`M0 0H200V130H0Z M${fx} ${fy}H${fx + fw}V${fy + fh}H${fx}Z`} fill="#1e1533" fillOpacity=".5" />
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke={revealed ? '#22c55e' : '#ffd66b'} strokeWidth="2.5" />
        {grid && <ThirdsGrid x={fx} y={fy} w={fw} h={fh} />}
      </g>
      <rect x={286 - pw / 2} y={87 - ph / 2} width={pw + 8} height={ph + 8} rx="8" fill="#fff" stroke={revealed ? '#16a34a' : '#513186'} strokeWidth="2.4" />
      <g clipPath={`url(#${id}p)`}>
        <g transform={`translate(290 91) scale(${pw / fw}) translate(${-fcx} -65)`}><Scene id={v.scene} /></g>
        {grid && <ThirdsGrid x={290 - pw / 2} y={91 - ph / 2} w={pw} h={ph} />}
      </g>
      <text x="180" y="177" fill={revealed ? '#15803d' : '#39235e'}>{revealed ? `Solved · ${ev}` : interactive ? ev : 'Check the photo card'}</text>
    </svg>
    {live && <>
      <output>{ev}</output>
      <div>
        {v.mode === 'thirds' && <button type="button" aria-pressed={st.grid} onClick={() => setSt({ ...st, grid: !st.grid })}>Grid</button>}
        {(v.mode === 'aim' || v.mode === 'thirds' || v.mode === 'lead') && POS.map(p =>
          <button key={p} type="button" aria-pressed={cur.pos === p} onClick={() => setCfg({ pos: p })}>{POS_NAME[p]}</button>)}
        {v.mode === 'zoom' && ZOOM.map(z =>
          <button key={z} type="button" aria-pressed={cur.zoom === z} onClick={() => setCfg({ zoom: z })}>{ZOOM_NAME[z]}</button>)}
        {v.mode === 'orient' && ORI.map(o =>
          <button key={o} type="button" aria-pressed={cur.orient === o} onClick={() => setCfg({ orient: o })}>{ORI_NAME[o]}</button>)}
        <button type="button" onClick={() => setSt(init(v))}>Reset</button>
      </div>
    </>}
  </section>;
}
