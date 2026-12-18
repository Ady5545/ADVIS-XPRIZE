import { useState } from 'react';
import { ANIMAL_INFO, type TrackAnimal, type TrackVisual } from './tracks.mts';

function Print({ animal, x = 0, y = 0, rot = 0, scale = 1, ghost = false }: {
  animal: TrackAnimal; x?: number; y?: number; rot?: number; scale?: number; ghost?: boolean;
}) {
  const ink = ghost ? '#2a6cb8' : '#5b371e';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} fill={ink} stroke={ink} opacity={ghost ? 0.55 : 1} strokeLinecap="round" strokeLinejoin="round">
      {animal === 'duck' && <><path d="M0 11L-12 -9Q-6 -5 0 -15Q6 -5 12 -9Z" opacity=".78" stroke="none" /><path d="M0 11L-12 -10M0 11V-15M0 11L12 -10" strokeWidth="2.6" fill="none" /></>}
      {animal === 'dog' && <><path d="M-7 4Q0 -2 7 4Q6 12 0 10Q-6 12 -7 4Z" stroke="none" />{[[-9, -3], [-3.3, -8], [3.3, -8], [9, -3]].map(([tx, ty], i) => <ellipse key={i} cx={tx} cy={ty} rx="2.5" ry="3.8" stroke="none" />)}<path d="M-9 -9L-10.5 -14M-3.3 -14V-19M3.3 -14V-19M9 -9L10.5 -14" strokeWidth="2.2" fill="none" /></>}
      {animal === 'cat' && <><path d="M-7 5Q-3 0 0 2Q3 0 7 5Q5 11 0 10Q-5 11 -7 5Z" stroke="none" />{[[-8.5, -2], [-3, -7.5], [3, -7.5], [8.5, -2]].map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty} r="2.7" stroke="none" />)}</>}
      {animal === 'deer' && <path d="M-1.5 -13Q-9 -3 -7 9Q-4 13 -1.5 9Z M1.5 -13Q9 -3 7 9Q4 13 1.5 9Z" stroke="none" />}
      {animal === 'rabbit' && <><ellipse cx="-5.5" cy="-7" rx="3" ry="7.2" stroke="none" /><ellipse cx="5.5" cy="-7" rx="3" ry="7.2" stroke="none" /><circle cx="-3" cy="7" r="2.6" stroke="none" /><circle cx="3.5" cy="12" r="2.6" stroke="none" /></>}
      {animal === 'bird' && <><path d="M0 11V-14M0 2L-10 -10M0 2L10 -10" strokeWidth="2.3" fill="none" /><circle cy="2" r="2.2" stroke="none" /></>}
    </g>
  );
}

function AnimalHead({ animal, x, y }: { animal: TrackAnimal; x: number; y: number }) {
  const coat: Record<TrackAnimal, string> = { duck: '#ffe066', dog: '#d58c52', cat: '#ff9d5c', deer: '#c88048', rabbit: '#efe6dc', bird: '#6fc3df' };
  return (
    <g transform={`translate(${x} ${y})`} stroke="#39235e" strokeWidth="1.8" strokeLinejoin="round">
      {animal === 'dog' && <><ellipse cx="-12" cy="1" rx="4" ry="8" fill="#9a5c30" /><ellipse cx="12" cy="1" rx="4" ry="8" fill="#9a5c30" /></>}
      {animal === 'cat' && <path d="M-11 -4L-12 -16L-3 -9M11 -4L12 -16L3 -9" fill={coat.cat} />}
      {animal === 'deer' && <path d="M-6 -11L-11 -21M-8 -16L-3 -19M6 -11L11 -21M8 -16L3 -19" fill="none" />}
      {animal === 'rabbit' && <><ellipse cx="-5" cy="-16" rx="3.4" ry="9" fill={coat.rabbit} /><ellipse cx="5" cy="-16" rx="3.4" ry="9" fill={coat.rabbit} /></>}
      <circle r="11" fill={coat[animal]} />
      {animal === 'duck' && <path d="M6 -1L16 2L6 6Z" fill="#ff8f34" />}
      {animal === 'bird' && <path d="M7 -2L15 1L7 4Z" fill="#ffb830" />}
      <circle cx="-3.5" cy="-2" r="1.6" fill="#39235e" stroke="none" /><circle cx="3.5" cy="-2" r="1.6" fill="#39235e" stroke="none" />
      {['dog', 'cat', 'deer', 'rabbit'].includes(animal) && <circle cy="3.5" r="2.2" fill="#462638" stroke="none" />}
    </g>
  );
}

const PITS = [[44, 38], [116, 32], [180, 44], [244, 36], [312, 46], [56, 146], [156, 148], [298, 144]] as const;
const PATH_A = [[68, 44], [124, 70], [236, 122], [292, 148]] as const;
const PATH_B = [[68, 148], [124, 122], [236, 70], [292, 44]] as const;

export function TrackBoard({ visual: v, interactive, revealed }: { visual: TrackVisual; interactive: boolean; revealed: boolean }) {
  const [pick, setPick] = useState<number | null>(null);
  const live = interactive && !revealed;
  const buttons: string[] = v.mode === 'match' ? v.options.map(a => ANIMAL_INFO[a].name)
    : v.mode === 'direction' ? ['Test ← Left', 'Test → Right']
    : v.mode === 'stride' ? ['Walk (1)', 'Trot (2)', 'Bound (4)']
    : v.mode === 'overlap' ? ['Trace A', 'Trace B', 'Inspect crossing']
    : v.clues.map(c => c.label);
  const status = pick === null
    ? (v.mode === 'match' ? 'Pick an animal to compare its print.' : v.mode === 'direction' ? 'Test an arrow above the trail.' : v.mode === 'stride' ? 'Pick a pace to test on the ruler.' : v.mode === 'overlap' ? 'Trace a trail or inspect the crossing.' : 'Inspect a clue spot on the mud bank.')
    : v.mode === 'match' ? `${ANIMAL_INFO[v.options[pick]].name}: ${ANIMAL_INFO[v.options[pick]].trait}.`
    : v.mode === 'direction' ? `Testing ${pick === 0 ? '← Left' : '→ Right'}: compare tips with the mud prints.`
    : v.mode === 'stride' ? `${buttons[pick]} stride arcs shown on the ruler.`
    : v.mode === 'overlap' ? (pick === 2 ? 'Look inside the ring for an unbroken edge.' : `Highlighting Trail ${pick === 0 ? `A (${ANIMAL_INFO[v.trailA].name})` : `B (${ANIMAL_INFO[v.trailB].name})`}.`)
    : v.clues[pick].note;
  const aria = v.mode === 'match' ? `Field print beside comparison box${revealed ? `. Match: ${ANIMAL_INFO[v.target].name}` : live && pick !== null ? `. Comparing ${ANIMAL_INFO[v.options[pick]].name}` : ''}`
    : v.mode === 'direction' ? `Four ${ANIMAL_INFO[v.animal].name} tracks${revealed ? ` pointing ${v.dir}` : live && pick !== null ? `. Testing ${pick === 0 ? 'left' : 'right'}` : ''}`
    : v.mode === 'stride' ? `${ANIMAL_INFO[v.animal].name} tracks on a 0 to 10 ruler${revealed ? ` spaced every ${v.gap}` : live && pick !== null ? `. Testing ${buttons[pick]}` : ''}`
    : v.mode === 'overlap' ? `Crossing trails A (${ANIMAL_INFO[v.trailA].name}) and B (${ANIMAL_INFO[v.trailB].name})${revealed ? `. Trail ${v.top} on top` : live && pick !== null ? `. ${buttons[pick]}` : ''}`
    : `Riverbank mud scene${revealed ? ' with marked clues' : live && pick !== null ? `. ${v.clues[pick].label}` : ''}`;
  const stride = v.mode === 'stride' ? (revealed ? v.gap : live && pick !== null ? [1, 2, 4][pick] : 0) : 0;
  const matchPick = v.mode === 'match' ? (revealed ? v.target : live && pick !== null ? v.options[pick] : null) : null;
  const dirPick = v.mode === 'direction' ? (revealed ? v.dir : live && pick !== null ? (pick === 0 ? 'left' : 'right') : null) : null;

  return (
    <section className="jr-trip jr-tracks" aria-label="Animal track board">
      {v.mode==='stride'&&<strong>Model key · Walk 1 · Trot 2 · Bound 4</strong>}
      <svg viewBox="0 0 360 176" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
        <rect width="360" height="176" rx="16" fill="#f3dfbd" stroke="#7c5636" strokeWidth="4" />
        {v.mode === 'match' && <>
          <rect x="20" y="18" width="144" height="140" rx="14" fill="#fff7e6" stroke="#b88b5a" strokeWidth="2.5" />
          <text x="92" y="38" fontSize="13" fill="#4f2f19">Mystery print</text>
          <Print animal={v.target} x={92} y={96} scale={2.25} />
          <rect x="196" y="18" width="144" height="140" rx="14" fill="#fff7e6" stroke={revealed ? '#1d8a5b' : '#b88b5a'} strokeWidth="2.5" strokeDasharray={matchPick ? undefined : '5 4'} />
          {matchPick ? <>
            <AnimalHead animal={matchPick} x={242} y={56} /><text x="296" y="60" fontSize="13" fill="#39235e">{ANIMAL_INFO[matchPick].name}</text>
            <Print animal={matchPick} x={268} y={114} scale={1.75} />
            {revealed && <text x="268" y="35" fontSize="12" fill="#13734a">Match!</text>}
          </> : <text x="268" y="98" fontSize="28" fill="#8b6240">?</text>}
        </>}
        {v.mode === 'direction' && <>
          {[64, 140, 216, 292].map(x => <Print key={x} animal={v.animal} x={x} y={114} rot={v.dir === 'right' ? 90 : -90} scale={1.35} />)}
          {dirPick && <g>
            <path d={dirPick === 'right' ? 'M96 42H264M250 32L266 42L250 52' : 'M264 42H96M110 32L94 42L110 52'} fill="none" stroke={revealed ? '#157f52' : '#2a6cb8'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <Print animal={v.animal} x={180} y={42} rot={dirPick === 'right' ? 90 : -90} scale={1.1} ghost={!revealed} />
          </g>}
        </>}
        {v.mode === 'stride' && <>
          <path d="M30 132H330" stroke="#5b371e" strokeWidth="3" />
          {Array.from({ length: 11 }, (_, n) => <g key={n} transform={`translate(${30 + n * 30} 132)`}><path d="M0 -6V6" stroke="#5b371e" strokeWidth="2.5" /><text y="22" fontSize="12" fill="#4f2f19">{n}</text></g>)}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => (n - 1) % v.gap === 0).map(n => <Print key={n} animal={v.animal} x={30 + n * 30} y={102} rot={90} scale={0.86} />)}
          {stride > 0 && Array.from({ length: Math.floor(8 / stride) }, (_, i) => {
            const x1 = 30 + (1 + i * stride) * 30, x2 = x1 + stride * 30;
            return <path key={i} d={`M${x1} 76Q${(x1 + x2) / 2} ${76 - stride * 12} ${x2} 76`} fill="none" stroke={revealed ? '#157f52' : '#2a6cb8'} strokeWidth="3" strokeDasharray="5 3" />;
          })}
        </>}
        {v.mode === 'overlap' && <>
          {live && pick === 0 && <path d="M56 38L304 154" stroke="#ffd25a" strokeWidth="26" strokeLinecap="round" opacity=".45" />}
          {live && pick === 1 && <path d="M56 154L304 38" stroke="#5fd8cb" strokeWidth="26" strokeLinecap="round" opacity=".45" />}
          {PATH_A.map(([x, y], i) => <Print key={`a${i}`} animal={v.trailA} x={x} y={y} rot={115} scale={1.1} />)}
          {PATH_B.map(([x, y], i) => <Print key={`b${i}`} animal={v.trailB} x={x} y={y} rot={65} scale={1.1} />)}
          <Print animal={v.top === 'B' ? v.trailA : v.trailB} x={180} y={96} rot={v.top === 'B' ? 115 : 65} scale={1.28} />
          <circle cx="180" cy="96" r="12" fill="#f3dfbd" fillOpacity=".82" />
          <Print animal={v.top === 'B' ? v.trailB : v.trailA} x={180} y={96} rot={v.top === 'B' ? 65 : 115} scale={1.25} />
          {(revealed || (live && pick === 2)) && <circle cx="180" cy="96" r="24" fill="none" stroke="#2a6cb8" strokeWidth="3.5" strokeDasharray="5 3" />}
          <AnimalHead animal={v.trailA} x={30} y={24} /><text x="88" y="29" fontSize="13" fill="#39235e">A · {ANIMAL_INFO[v.trailA].name}{revealed ? (v.top === 'A' ? ' (2nd)' : ' (1st)') : ''}</text>
          <AnimalHead animal={v.trailB} x={30} y={152} /><text x="88" y="157" fontSize="13" fill="#39235e">B · {ANIMAL_INFO[v.trailB].name}{revealed ? (v.top === 'B' ? ' (2nd)' : ' (1st)') : ''}</text>
        </>}
        {v.mode === 'timeline' && <>
          {v.scene === 0 && <>
            {PITS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#8b6240" />)}
            {[74, 118].map(x => <g key={x}><Print animal="deer" x={x} y={102} rot={90} scale={1.4} /><circle cx={x - 4} cy={99} r="2" fill="#f3dfbd" /><circle cx={x + 5} cy={106} r="2" fill="#f3dfbd" /></g>)}
            {[242, 286].map(x => <Print key={x} animal="dog" x={x} y={102} rot={90} scale={1.4} />)}
          </>}
          {v.scene === 1 && <>
            {[56, 94, 176, 244, 314].map(x => <Print key={x} animal="rabbit" x={x} y={102} rot={90} scale={1.05} />)}
            {[42, 152].map(y => <Print key={y} animal="dog" x={176} y={y} rot={180} scale={1.15} />)}
            <circle cx="176" cy="102" r="13" fill="#f3dfbd" fillOpacity=".8" /><Print animal="dog" x={176} y={102} rot={180} scale={1.15} />
          </>}
          {v.scene === 2 && <>
            {PITS.slice(0, 4).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#8b6240" />)}
            <Print animal="deer" x={76} y={102} rot={90} scale={1.4} /><circle cx="72" cy="99" r="2" fill="#f3dfbd" /><circle cx="81" cy="106" r="2" fill="#f3dfbd" />
            {[154, 198].map(x => <Print key={x} animal="bird" x={x} y={102} rot={90} scale={1.3} />)}
            <circle cx="204" cy="102" r="12" fill="#f3dfbd" fillOpacity=".8" />
            {[[234, 60], [174, 144]].map(([cx, cy], i) => <Print key={i} animal="cat" x={cx} y={cy} rot={215} scale={1.15} />)}
            <Print animal="cat" x={204} y={102} rot={215} scale={1.2} />
          </>}
          {live && pick !== null && <circle cx={v.clues[pick].x} cy={v.clues[pick].y} r="26" fill="none" stroke="#2a6cb8" strokeWidth="3.5" strokeDasharray="5 3" />}
          {revealed && v.clues.map(c => <g key={c.label} transform={`translate(${c.x} ${Math.max(22, c.y - 38)})`}><circle r="12" fill="#157f52" /><text y="4.5" fontSize="13" fill="#fff">{v.scene===1?['A','B','C'][c.order-1]:c.order}</text></g>)}
        </>}
      </svg>
      {live && <>
        <output>{status}</output>
        <div>
          {buttons.map((label, i) => <button type="button" key={label} aria-pressed={pick === i} onClick={() => setPick(pick === i ? null : i)}>{label}</button>)}
          <button type="button" onClick={() => setPick(null)}>Reset</button>
        </div>
      </>}
    </section>
  );
}
