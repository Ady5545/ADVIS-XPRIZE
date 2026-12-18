import { useState } from 'react';
import {
  DIRECTION_LABEL,
  DIRECTION_SYMBOL,
  expandProgram,
  formatProgram,
  move,
  programsEqual,
  repeat,
  simulateRobot,
  type Direction,
  type GridPoint,
  type RobotInstr,
  type RobotVisual,
} from './robot.mts';
import './robot.css';

const CELL = 56;
const PAD = 18;
const MAX_EXPANDED = 12;
const DIRECTIONS: readonly Direction[] = ['L', 'U', 'D', 'R'];
const FACING_ROT: Record<Direction, number> = { U: 0, R: 90, D: 180, L: 270 };
const EYE_OFFSET: Record<Direction, { dx: number; dy: number }> = {
  U: { dx: 0, dy: -1.6 },
  D: { dx: 0, dy: 1.6 },
  L: { dx: -1.8, dy: 0 },
  R: { dx: 1.8, dy: 0 },
};

function cellCenter(pt: GridPoint): GridPoint {
  return { x: PAD + pt.x * CELL + CELL / 2, y: PAD + pt.y * CELL + CELL / 2 };
}

function samePoint(a: GridPoint, b: GridPoint): boolean {
  return a.x === b.x && a.y === b.y;
}

function starPoints(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function BotSprite({
  cx,
  cy,
  facing,
  status,
}: {
  cx: number;
  cy: number;
  facing: Direction;
  status: string;
}) {
  const eye = EYE_OFFSET[facing];
  const antennaColor = status === 'solved' ? '#4ade80' : status === 'bumped' ? '#fb7185' : '#fde047';
  const bodyFill = status === 'bumped' ? '#ef6461' : '#3b82f6';
  const bodyStroke = status === 'bumped' ? '#7f1d1d' : '#172554';

  return (
    <g className="jr-robot-bot" transform={`translate(${cx} ${cy})`}>
      <ellipse cx="0" cy="19" rx="15" ry="4.5" fill="#1e3a5f" opacity="0.18" />
      <line x1="0" y1="-13" x2="0" y2="-20" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="0" cy="-21.5" r="3.8" fill={antennaColor} stroke="#1e293b" strokeWidth="1.8" />
      <rect x="-15" y="11" width="11" height="7" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="4" y="11" width="11" height="7" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="-17" y="-14" width="34" height="27" rx="9" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.4" />
      <rect x="-12" y="-10" width="24" height="12" rx="5" fill="#0f172a" />
      {status === 'solved' ? (
        <g fill="none" stroke="#86efac" strokeWidth="2.2" strokeLinecap="round">
          <path d="M-8 -3q2.5 -3.5 5 0" />
          <path d="M3 -3q2.5 -3.5 5 0" />
        </g>
      ) : status === 'bumped' ? (
        <g fill="none" stroke="#fda4af" strokeWidth="2.1" strokeLinecap="round">
          <path d="M-8 -6l4 2.5l-4 2.5" />
          <path d="M8 -6l-4 2.5l4 2.5" />
        </g>
      ) : (
        <g>
          <circle cx={-5.5 + eye.dx} cy={-4 + eye.dy} r="2.7" fill="#7dd3fc" />
          <circle cx={5.5 + eye.dx} cy={-4 + eye.dy} r="2.7" fill="#7dd3fc" />
          <circle cx={-5 + eye.dx * 1.2} cy={-4.5 + eye.dy * 1.2} r="1" fill="#ffffff" />
          <circle cx={6 + eye.dx * 1.2} cy={-4.5 + eye.dy * 1.2} r="1" fill="#ffffff" />
        </g>
      )}
      <circle cx="0" cy="7" r="5.5" fill="#eff6ff" stroke={bodyStroke} strokeWidth="1.4" />
      <path
        d="M0 3.5L3.2 8.8H-3.2Z"
        fill={bodyStroke}
        transform={`rotate(${FACING_ROT[facing]} 0 7)`}
      />
    </g>
  );
}

export function RobotBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: RobotVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const visualKey = `${visual.lessonId}:${visual.stageIndex}`;
  const [trackedKey, setTrackedKey] = useState(visualKey);
  const [program, setProgram] = useState<RobotInstr[]>(() =>
    visual.initialProgram ? [...visual.initialProgram] : [],
  );
  const [execIndex, setExecIndex] = useState(0);

  if (trackedKey !== visualKey) {
    setTrackedKey(visualKey);
    setProgram(visual.initialProgram ? [...visual.initialProgram] : []);
    setExecIndex(0);
  }

  const activeProgram = revealed ? visual.solution : program;
  const expanded = expandProgram(activeProgram);
  const sim = revealed
    ? simulateRobot(visual, visual.solution)
    : interactive
      ? simulateRobot(visual, program, execIndex)
      : simulateRobot(visual, [], 0);

  const initialProg = visual.initialProgram ?? [];
  const maxCmds = visual.maxCommands ?? 10;
  const canAddMove = interactive && !revealed && expanded.length < MAX_EXPANDED && program.length < maxCmds;

  const lastRepeatIdx = (() => {
    for (let i = program.length - 1; i >= 0; i--) {
      if (program[i].kind === 'repeat') return i;
    }
    return -1;
  })();
  const trailingMoves = program.slice(lastRepeatIdx + 1).filter((c): c is { kind: 'move'; dir: Direction } => c.kind === 'move');

  function canApplyRepeat(count: number): boolean {
    if (!interactive || revealed || trailingMoves.length === 0) return false;
    const addedMoves = (count - 1) * trailingMoves.length;
    return expanded.length + addedMoves <= MAX_EXPANDED;
  }

  function addDirection(dir: Direction) {
    if (!canAddMove) return;
    setProgram([...program, move(dir)]);
    setExecIndex(0);
  }

  function addRepeat(count: number) {
    if (!canApplyRepeat(count)) return;
    const body = trailingMoves.map((m) => m.dir);
    setProgram([...program.slice(0, lastRepeatIdx + 1), repeat(count, body)]);
    setExecIndex(0);
  }

  function handleUndo() {
    if (!interactive || revealed || program.length === 0) return;
    setProgram(program.slice(0, -1));
    setExecIndex(0);
  }

  function handleReset() {
    if (!interactive || revealed) return;
    setProgram([...initialProg]);
    setExecIndex(0);
  }

  function handleStep() {
    if (!interactive || revealed || execIndex >= expanded.length || sim.status === 'bumped') return;
    setExecIndex(execIndex + 1);
  }

  function handleRun() {
    if (!interactive || revealed || expanded.length === 0 || execIndex >= expanded.length) return;
    setExecIndex(expanded.length);
  }

  const width = visual.cols * CELL + PAD * 2;
  const height = visual.rows * CELL + PAD * 2;
  const botCenter = cellCenter(sim.pos);
  const startCenter = cellCenter(visual.start);
  const goalCenter = cellCenter(visual.goal);

  const svgLabel =
    sim.status === 'solved'
      ? `Bot reached the star at column ${sim.pos.x + 1}, row ${sim.pos.y + 1} in ${sim.stepsRun} moves`
      : sim.status === 'bumped'
        ? `Bot bumped at column ${sim.pos.x + 1}, row ${sim.pos.y + 1}`
        : sim.status === 'need-collectibles'
          ? `Bot reached the star at column ${sim.pos.x + 1}, row ${sim.pos.y + 1} without the gem`
          : `Bot at column ${sim.pos.x + 1}, row ${sim.pos.y + 1}; star at column ${visual.goal.x + 1}, row ${visual.goal.y + 1}`;

  const statusText = revealed
    ? `Solved: ${formatProgram(visual.solution)} reaches the star.`
    : sim.status === 'ready'
      ? program.length === 0
        ? "Tap arrows to plan Bot's path."
        : `${sim.totalMoves} ${sim.totalMoves === 1 ? 'move' : 'moves'} ready. Press Step or Run.`
      : sim.status === 'running'
        ? `Step ${sim.stepsRun} of ${sim.totalMoves}: Bot at column ${sim.pos.x + 1}, row ${sim.pos.y + 1}.`
        : sim.status === 'solved'
          ? `Star reached in ${sim.stepsRun} ${sim.stepsRun === 1 ? 'move' : 'moves'}!`
          : sim.status === 'need-collectibles'
            ? 'Reached the star, but missed the gem!'
            : sim.status === 'bumped'
              ? `Bumped! Stopped at column ${sim.pos.x + 1}, row ${sim.pos.y + 1}.`
              : `Stopped at column ${sim.pos.x + 1}, row ${sim.pos.y + 1}, short of the star.`;

  const displayedQueue: readonly RobotInstr[] = revealed
    ? visual.solution
    : interactive
      ? program
      : initialProg;

  let cursor = 0;
  const queueItems = displayedQueue.map((instr, idx) => {
    const span = instr.kind === 'move' ? 1 : instr.count * instr.body.length;
    const start = cursor;
    cursor += span;
    const done = !revealed && interactive && sim.stepsRun >= cursor && sim.stepsRun > 0;
    const active = !revealed && interactive && sim.stepsRun > start && sim.stepsRun <= cursor;
    return { instr, idx, done, active };
  });

  const isResetDisabled = execIndex === 0 && programsEqual(program, initialProg);
  const pathPoints = sim.path.map((pt) => {
    const c = cellCenter(pt);
    return `${c.x},${c.y}`;
  }).join(' ');
  const trailStroke =
    sim.status === 'solved'
      ? '#1b7a4b'
      : sim.status === 'bumped' || sim.status === 'need-collectibles'
        ? '#d97706'
        : '#2563eb';

  const bumpMid = sim.bumpedAt
    ? (() => {
        const from = cellCenter(sim.pos);
        const to = cellCenter(sim.bumpedAt);
        return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      })()
    : null;

  return (
    <div className="jr-robot" data-revealed={revealed ? 'true' : undefined}>
      <svg
        className="jr-robot-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={svgLabel}
      >
        <rect x="2" y="2" width={width - 4} height={height - 4} rx="18" fill="#f0f7ff" stroke="#b8d4ee" strokeWidth="3" />
        {Array.from({ length: visual.rows }, (_, y) =>
          Array.from({ length: visual.cols }, (_, x) => {
            const tileX = PAD + x * CELL + 3;
            const tileY = PAD + y * CELL + 3;
            const isStart = samePoint(visual.start, { x, y });
            const isGoal = samePoint(visual.goal, { x, y });
            const isObs = visual.obstacles.some((o) => samePoint(o, { x, y }));
            const fill = isGoal
              ? '#fff4cc'
              : isObs
                ? '#e8dfd5'
                : (x + y) % 2 === 0
                  ? '#ffffff'
                  : '#e5f1fc';
            return (
              <g key={`${x}-${y}`}>
                <rect
                  x={tileX}
                  y={tileY}
                  width={CELL - 6}
                  height={CELL - 6}
                  rx="10"
                  fill={fill}
                  stroke={isGoal ? '#eab308' : '#c4dbf0'}
                  strokeWidth={isGoal ? 2 : 1.5}
                />
                {isStart && !isGoal && (
                  <circle
                    cx={startCenter.x}
                    cy={startCenter.y}
                    r="16"
                    fill="none"
                    stroke="#7da8d6"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                )}
              </g>
            );
          }),
        )}

        {visual.obstacles.map((obs, idx) => {
          const c = cellCenter(obs);
          return (
            <g key={`obs-${idx}`} transform={`translate(${c.x} ${c.y})`}>
              <rect x="-19" y="-17" width="38" height="34" rx="8" fill="#7c6a58" stroke="#46392d" strokeWidth="2.4" />
              <rect x="-14" y="-13" width="28" height="12" rx="4" fill="#9c8976" />
              <path d="M-9 -4L9 11M9 -4L-9 11" stroke="#3f3226" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          );
        })}

        {visual.collectibles?.map((gem, idx) => {
          const c = cellCenter(gem);
          const got = sim.collected.includes(idx);
          return (
            <g key={`gem-${idx}`} transform={`translate(${c.x} ${c.y})`} opacity={got ? 0.38 : 1}>
              <polygon
                points="0,-16 14,-2 0,16 -14,-2"
                fill="#38bdf8"
                stroke="#0c4a6e"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon points="0,-16 6,-2 0,16 -6,-2" fill="#bae6fd" opacity="0.7" />
              {got && <circle cx="0" cy="0" r="18" fill="none" stroke="#1b7a4b" strokeWidth="2.5" />}
            </g>
          );
        })}

        <g>
          {sim.status === 'solved' && (
            <circle cx={goalCenter.x} cy={goalCenter.y} r="21" fill="none" stroke="#1b7a4b" strokeWidth="3" />
          )}
          <polygon
            points={starPoints(goalCenter.x, goalCenter.y, 17, 7.5)}
            fill="#ffd043"
            stroke="#9a5a00"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>

        {sim.path.length > 1 && (
          <g>
            <polyline
              points={pathPoints}
              fill="none"
              stroke={trailStroke}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1 10"
              opacity="0.88"
            />
            {sim.path.slice(0, -1).map((pt, i) => {
              const c = cellCenter(pt);
              return <circle key={i} cx={c.x} cy={c.y} r="4.2" fill={trailStroke} opacity="0.75" />;
            })}
          </g>
        )}

        {bumpMid && (
          <g transform={`translate(${bumpMid.x} ${bumpMid.y})`}>
            <polygon
              points={starPoints(0, 0, 12, 5)}
              fill="#fb7185"
              stroke="#881337"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        )}

        <BotSprite cx={botCenter.x} cy={botCenter.y} facing={sim.facing} status={sim.status} />
      </svg>

      {displayedQueue.length > 0 && (
        <div className="jr-robot-queue" aria-label="Program sequence">
          {queueItems.map(({ instr, idx, done, active }) => (
            <span
              key={idx}
              className={`jr-robot-pill${instr.kind === 'repeat' ? ' jr-robot-pill-repeat' : ''}`}
              data-done={done ? 'true' : undefined}
              data-active={active ? 'true' : undefined}
            >
              {initialProg.length > 0 && <b className="jr-robot-stepnum">{idx + 1}</b>}
              {instr.kind === 'move' ? (
                <span aria-label={DIRECTION_LABEL[instr.dir]}>{DIRECTION_SYMBOL[instr.dir]}</span>
              ) : (
                <span>
                  {instr.count}× ({instr.body.map((d) => DIRECTION_SYMBOL[d]).join(' ')})
                </span>
              )}
            </span>
          ))}
        </div>
      )}

      {(interactive || revealed) && (
        <output className="jr-robot-status" aria-live="polite">
          {statusText}
        </output>
      )}

      {interactive && !revealed && (
        <div className="jr-robot-controls">
          <div className="jr-robot-arrows" role="group" aria-label="Direction buttons">
            {DIRECTIONS.map((dir) => (
              <button
                key={dir}
                type="button"
                className="jr-robot-dir"
                aria-label={DIRECTION_LABEL[dir]}
                disabled={!canAddMove}
                onClick={() => addDirection(dir)}
              >
                {DIRECTION_SYMBOL[dir]}
              </button>
            ))}
          </div>

          {visual.allowRepeat && (
            <div className="jr-robot-repeats" role="group" aria-label="Repeat loop buttons">
              {[2, 3].map((count) => (
                <button
                  key={count}
                  type="button"
                  className="jr-robot-repeat"
                  disabled={!canApplyRepeat(count)}
                  onClick={() => addRepeat(count)}
                >
                  Repeat ×{count}
                </button>
              ))}
            </div>
          )}

          <div className="jr-robot-actions" role="group" aria-label="Program controls">
            <button
              type="button"
              disabled={expanded.length === 0 || execIndex >= expanded.length || sim.status === 'bumped'}
              onClick={handleStep}
            >
              Step
            </button>
            <button
              type="button"
              className="jr-robot-run"
              disabled={expanded.length === 0 || execIndex >= expanded.length}
              onClick={handleRun}
            >
              Run
            </button>
            <button type="button" disabled={program.length === 0} onClick={handleUndo}>
              Undo
            </button>
            <button type="button" disabled={isResetDisabled} onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
