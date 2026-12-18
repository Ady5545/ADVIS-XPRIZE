import { useState } from 'react';
import type { CanonTiming, DanceCfg, DanceVisual, FormId, LevelId, MirrorCue, MirrorSide, PoseId } from './dance.mts';

type Arm = 'd' | 'u' | 'w' | 'i';
type Leg = 's' | 'k' | 'w';
type LimbProps = { armL?: Arm; armR?: Arm; legL?: Leg; legR?: Leg; rot?: number };
const init = (v: DanceVisual) => ({ v, cfg: v.start });
const POSES: readonly PoseId[] = ['reach', 'tuck', 'tilt'];
const LEVELS: readonly LevelId[] = ['low', 'mid', 'high'];
const FORMS: readonly FormId[] = ['col', 'row', 'vee', 'ring'];
const TIMINGS: readonly CanonTiming[] = ['unison', 'fwd', 'rev'];
const LVL_LINES: readonly [string, number][] = [['HIGH', 54], ['MID', 96], ['LOW', 136]];
const FORM_NAME: Record<FormId, string> = { col: 'Column', row: 'Line', vee: 'V-Shape', ring: 'Circle' };
const TIMING_NAME: Record<CanonTiming, string> = { unison: 'Unison', fwd: 'Forward 1→4', rev: 'Reverse 4→1' };
const MIRROR_BTNS: Record<MirrorCue, readonly [MirrorSide, string][]> = {
  reachOut: [['in', 'Reach inward'], ['out', 'Reach outward'], ['same', 'Same side']],
  leanIn: [['in', 'Lean inward'], ['out', 'Lean outward'], ['same', 'Same side']],
  kneeArm: [['out', 'Outer arm, inner knee'], ['in', 'Inner arm, outer knee'], ['same', 'Same side']],
};
const FORM_PTS: Record<FormId, readonly [number, number][]> = {
  col: [[180, 134], [180, 113], [180, 92], [180, 71], [180, 50]],
  row: [[54, 102], [117, 102], [180, 102], [243, 102], [306, 102]],
  vee: [[180, 132], [122, 100], [238, 100], [68, 68], [292, 68]],
  ring: Array.from({ length: 5 }, (_, i) => [Math.round(180 + Math.cos((i * 72 + 90) * Math.PI / 180) * 66), Math.round(92 + Math.sin((i * 72 + 90) * Math.PI / 180) * 38)]),
};
const COLORS = ['#fb7185', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa'];
const SKINS = ['#ffd7b5', '#f3b788', '#d99364', '#ffdfca', '#e5a97c'];
const MIRROR_A: Record<MirrorCue, LimbProps> = { reachOut: { armL: 'u', legL: 'w' }, leanIn: { rot: 18, armR: 'w' }, kneeArm: { armL: 'u', legR: 'k' } };
const MIRROR_B: Record<MirrorCue, Record<MirrorSide, LimbProps>> = {
  reachOut: { out: { armR: 'u', legR: 'w' }, in: { armL: 'u', legL: 'w' }, same: { armL: 'u', legL: 'w', rot: -6 } },
  leanIn: { in: { rot: -18, armL: 'w' }, out: { rot: 18, armR: 'w' }, same: { rot: 18, armL: 'w' } },
  kneeArm: { out: { armR: 'u', legL: 'k' }, in: { armL: 'u', legR: 'k' }, same: { armL: 'u', legR: 'k', rot: -4 } },
};

function Dancer({ x, y, pose = 'ready', color, skin, badge, sc = 1, rot = 0, armL = 'd', armR = 'd', legL = 's', legR = 's', jump = false }: LimbProps & {
  x: number; y: number; pose?: PoseId; color: string; skin: string; badge: string; sc?: number; jump?: boolean;
}) {
  const p = pose === 'reach' ? { aL: 'u', aR: 'u', lL: 's', lR: 's', dy: -5 } : pose === 'tuck' ? { aL: 'i', aR: 'i', lL: 'k', lR: 'k', dy: 7 }
    : pose === 'tilt' ? { aL: 'w', aR: 'w', lL: 's', lR: 'w', dy: 0 } : { aL: armL, aR: armR, lL: legL, lR: legR, dy: jump ? -12 : 0 };
  const arm = (s: number, t: string) => t === 'u' ? `M${s * 8} -9L${s * 18} -27` : t === 'w' ? `M${s * 8} -9L${s * 23} -12` : t === 'i' ? `M${s * 8} -9L${s * 14} -2L${s * 4} 2` : `M${s * 8} -9L${s * 15} 3`;
  const leg = (s: number, t: string) => t === 'k' ? `M${s * 5} 5L${s * 13} 13L${s * 6} 21` : t === 'w' ? `M${s * 4} 5L${s * 19} 10` : `M${s * 5} 5L${s * 6} 22`;
  return <g transform={`translate(${x} ${y + p.dy}) scale(${sc}) rotate(${rot})`} stroke="#38265e" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy={24 - p.dy * 0.4} rx={jump || pose === 'reach' ? 8 : 13} ry="3.5" fill="#94a3b8" opacity=".45" stroke="none" />
    {jump && <path d="M-14 -33L-19 -41M0 -36V-45M14 -33L19 -41" stroke="#f59e0b" strokeWidth="2.5" />}
    <path d={`${leg(-1, p.lL)} ${leg(1, p.lR)}`} fill="none" strokeWidth="4.2" /><path d={`${arm(-1, p.aL)} ${arm(1, p.aR)}`} fill="none" strokeWidth="4.2" />
    <path d="M-9 -11H9L13 8H-13Z" fill={color} strokeWidth="2.4" /><circle cx="0" cy="-21" r="9" fill={skin} strokeWidth="2.2" />
    <path d="M-8 -24Q0 -34 8 -24" fill="#38265e" stroke="none" /><circle cx="-3" cy="-21" r="1.1" fill="#38265e" stroke="none" /><circle cx="3" cy="-21" r="1.1" fill="#38265e" stroke="none" />
    <path d="M-3 -17Q0 -15 3 -17" fill="none" strokeWidth="1.4" /><text x="0" y="3" fontSize="9.5" fontWeight="900" fill="#38265e" stroke="none" textAnchor="middle">{badge}</text>
  </g>;
}

export function DanceBoard({ visual: v, interactive, revealed }: { visual: DanceVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed, cur = revealed ? v.solved : live ? st.cfg : v.start;
  const setCfg = (patch: Partial<DanceCfg>) => setSt({ ...st, cfg: { ...st.cfg, ...patch } });
  const canonJump = (i: number) => cur.timing === 'unison' ? cur.beat === 1 : cur.timing === 'fwd' ? cur.beat === i + 1 : cur.beat === 4 - i;
  const matched = v.mode === 'pose' ? cur.pose === v.solved.pose : v.mode === 'level' ? cur.level === v.solved.level
    : v.mode === 'mirror' ? cur.side === v.solved.side : v.mode === 'form' ? cur.form === v.solved.form : cur.timing === v.solved.timing && cur.beat === v.solved.beat;
  const active = [0, 1, 2, 3].filter(canonJump).map(i => i + 1);
  const ev = v.mode === 'pose' ? (cur.pose === 'ready' ? 'Choose a pose to copy the leader' : matched ? 'Matches leader pose ✓' : `Pose: ${cur.pose} — compare arms & legs`)
    : v.mode === 'level' ? `Centre dancer: ${cur.level} level${matched ? ' ✓' : ''}`
    : v.mode === 'mirror' ? (matched ? 'True mirror across centre line ✓' : cur.side === 'same' ? 'Parallel copy — not mirrored' : 'Check symmetry across the line')
    : v.mode === 'form' ? `${FORM_NAME[cur.form]} formation${matched ? ' ✓' : ''}`
    : `Beat ${cur.beat} · ${TIMING_NAME[cur.timing]} · ${active.length ? `Dancer ${active.join(', ')} leaps` : 'All grounded'}${matched ? ' ✓' : ''}`;
  const aria = `Dance stage, ${v.mode} workshop. ${revealed ? `Solved: ${ev}` : live ? ev : 'Ready to explore choreography.'}`;
  const lvlY = (l: LevelId) => (l === 'high' ? 62 : l === 'mid' ? 98 : 132);
  const lvlPose = (l: LevelId): PoseId => (l === 'high' ? 'reach' : l === 'low' ? 'tuck' : 'ready');
  const mCue = v.mirrorCue ?? 'reachOut';
  const guide = cur.form === 'ring' ? [...FORM_PTS.ring, FORM_PTS.ring[0]] : cur.form === 'vee' ? [3, 1, 0, 2, 4].map(i => FORM_PTS.vee[i]) : FORM_PTS[cur.form];

  return <section className="jr-trip jr-dance">
    <svg viewBox="0 0 360 190" role="img" aria-label={aria} fontWeight="800" fontSize="11" fill="#39235e" textAnchor="middle">
      <rect width="360" height="190" rx="18" fill="#fef6e4" stroke={revealed ? '#16a34a' : '#513186'} strokeWidth="2.5" /><rect x="14" y="24" width="332" height="138" rx="14" fill="#f3e8ff" />
      {v.mode === 'pose' && <><text x="108" y="42">Leader ★</text><text x="252" y="42">Your Dancer ●</text>
        <Dancer x={108} y={110} pose={v.targetPose ?? 'reach'} color={COLORS[1]} skin={SKINS[0]} badge="★" sc={1.25} />
        <Dancer x={252} y={110} pose={cur.pose} color={COLORS[0]} skin={SKINS[1]} badge="●" sc={1.25} /></>}
      {v.mode === 'level' && <>{LVL_LINES.map(([lbl, y]) => <g key={lbl}><line x1="26" y1={y} x2="314" y2={y} stroke="#7c3aed" strokeDasharray="5 4" strokeOpacity=".55" /><text x="42" y={y - 4} fontSize="9">{lbl}</text></g>)}
        <rect x="322" y="46" width="10" height="98" rx="5" fill="#ddd6fe" /><circle cx="327" cy={lvlY(cur.level) - 4} r="7" fill="#fb7185" stroke="#38265e" strokeWidth="2" />
        <Dancer x={102} y={lvlY((v.flank ?? ['mid', 'mid'])[0])} pose={lvlPose((v.flank ?? ['mid', 'mid'])[0])} color={COLORS[1]} skin={SKINS[0]} badge="L" />
        <Dancer x={180} y={lvlY(cur.level)} pose={lvlPose(cur.level)} color={COLORS[0]} skin={SKINS[1]} badge="★" sc={1.1} />
        <Dancer x={258} y={lvlY((v.flank ?? ['mid', 'mid'])[1])} pose={lvlPose((v.flank ?? ['mid', 'mid'])[1])} color={COLORS[2]} skin={SKINS[2]} badge="R" /></>}
      {v.mode === 'mirror' && <><line x1="180" y1="28" x2="180" y2="154" stroke="#6d28d9" strokeWidth="2.5" strokeDasharray="6 4" /><text x="180" y="40">Mirror ↔</text>
        <Dancer x={112} y={108} color={COLORS[1]} skin={SKINS[0]} badge="A" sc={1.2} {...MIRROR_A[mCue]} /><Dancer x={248} y={108} color={COLORS[0]} skin={SKINS[1]} badge="B" sc={1.2} {...MIRROR_B[mCue][cur.side]} />
        {(revealed || (live && matched)) && <path d="M126 56Q180 34 234 56" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="4 3" />}</>}
      {v.mode === 'form' && <><polyline points={guide.map(p => p.join(',')).join(' ')} fill="none" stroke="#7c3aed" strokeDasharray="4 3" strokeOpacity=".5" />
        {FORM_PTS[cur.form].map(([x, y], i) => <circle key={i} cx={x} cy={y + 22} r="8" fill="#ddd6fe" />)}
        {[4, 3, 2, 1, 0].map(i => <Dancer key={i} x={FORM_PTS[cur.form][i][0]} y={FORM_PTS[cur.form][i][1]} pose={i === 0 ? 'reach' : 'ready'} color={COLORS[i]} skin={SKINS[i]} badge={String(i + 1)} sc={0.86} />)}
        <path d="M88 158Q180 144 272 158" fill="none" stroke="#513186" strokeWidth="2" /><text x="180" y="156" fontSize="9.5">Audience front</text></>}
      {v.mode === 'canon' && [0, 1, 2, 3].map(i => {
        const x = 66 + i * 76, b = i + 1, act = cur.beat === b, tag = cur.timing === 'unison' ? 'B1' : cur.timing === 'fwd' ? `B${b}` : `B${5 - b}`;
        return <g key={i}><Dancer x={x} y={98} color={COLORS[i]} skin={SKINS[i]} badge={String(b)} jump={canonJump(i)} pose={canonJump(i) ? 'reach' : 'ready'} />
          {revealed && <text x={x} y={42} fontSize="10" fill="#15803d">{tag}</text>}
          <rect x={x - 24} y="135" width="48" height="20" rx="6" fill={act ? '#ffd66b' : '#fff'} stroke="#513186" strokeWidth={act ? 2.5 : 1.5} /><text x={x} y="149" fontSize="10">{act ? `▶ Beat ${b}` : `Beat ${b}`}</text></g>;
      })}
      <text x="180" y="179" fill={revealed ? '#15803d' : '#39235e'}>{revealed ? `Solved · ${ev}` : interactive ? ev : 'Watch the stage carefully'}</text>
    </svg>
    {live && <><output>{ev}</output><div>
      {v.mode === 'pose' && POSES.map(p => <button key={p} type="button" aria-pressed={cur.pose === p} onClick={() => setCfg({ pose: p })}>{p[0].toUpperCase() + p.slice(1)}</button>)}
      {v.mode === 'level' && LEVELS.map(l => <button key={l} type="button" aria-pressed={cur.level === l} onClick={() => setCfg({ level: l })}>{l === 'mid' ? 'Middle' : l[0].toUpperCase() + l.slice(1)}</button>)}
      {v.mode === 'mirror' && MIRROR_BTNS[mCue].map(([s, lbl]) => <button key={s} type="button" aria-pressed={cur.side === s} onClick={() => setCfg({ side: s })}>{lbl}</button>)}
      {v.mode === 'form' && FORMS.map(f => <button key={f} type="button" aria-pressed={cur.form === f} onClick={() => setCfg({ form: f })}>{FORM_NAME[f]}</button>)}
      {v.mode === 'canon' && <>{TIMINGS.map(t => <button key={t} type="button" aria-pressed={cur.timing === t} onClick={() => setCfg({ timing: t })}>{TIMING_NAME[t]}</button>)}
        <button type="button" disabled={cur.beat >= 4} onClick={() => setCfg({ beat: cur.beat + 1 })}>Next beat</button></>}
      <button type="button" onClick={() => setSt(init(v))}>Reset</button>
    </div></>}
  </section>;
}
