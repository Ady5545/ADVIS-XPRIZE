import { useRef, type KeyboardEvent } from 'react';
import { BREADBOARD_COLUMNS } from './CircuitModel';
import type { Circuit, CircuitDiagnostic, HoleId } from './CircuitModel';
import type { CircuitResult } from './CircuitSolver';
import {
  BOARD_HEIGHT, BOARD_HOLES, BOARD_ROWS, BOARD_WIDTH, HOLE_PITCH,
  columnX, holePosition, moveHole, occupantOf, rowY,
} from './benchModel';

export function ledState(result: CircuitResult, id: string): 'lit' | 'off' | 'unknown' {
  const current = result.solved ? result.componentCurrentsA[id] : undefined;
  return current === undefined ? 'unknown' : current > 0 ? 'lit' : 'off';
}

export function diagnosticsFor(result: CircuitResult, id: string): CircuitDiagnostic[] {
  return result.diagnostics.filter((diagnostic) => diagnostic.componentIds.includes(id));
}

interface Props {
  circuit: Circuit;
  result: CircuitResult;
  cursor: HoleId;
  pending: HoleId | null;
  tracedHoles?: ReadonlySet<HoleId>;
  selectedId: string | null;
  onCursor: (hole: HoleId) => void;
  onPick: (hole: HoleId) => void;
  onDelete: (hole: HoleId) => void;
}

/** The whole board is one tab stop; arrow keys move a cursor between holes. */
export function BreadboardView({ circuit, result, cursor, pending, tracedHoles, selectedId, onCursor, onPick, onDelete }: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<SVGRectElement>(null);
  const at = holePosition(cursor);

  const onKeyDown = (event: KeyboardEvent) => {
    const next = moveHole(cursor, event.key);
    if (next) {
      event.preventDefault();
      onCursor(next);
      // After the re-render, keep the cursor visible inside the scrolling container.
      requestAnimationFrame(() => cursorRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) onPick(cursor);
    } else if (event.key === 'Delete') {
      event.preventDefault();
      onDelete(cursor);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border p-1" style={{ borderColor: 'var(--advis-border)', background: 'var(--advis-surface)' }}>
      <div
        ref={boardRef}
        tabIndex={0}
        role="application"
        aria-label="Breadboard. Arrow keys move between holes, Home and End jump along a row, Enter or Space picks a hole, Delete removes what is in it."
        onKeyDown={onKeyDown}
        // 880px keeps each hole's target near 28px; narrower screens scroll this container.
        style={{ minWidth: 880 }}
      >
        <svg viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`} className="block w-full select-none" aria-hidden="true">
          {BOARD_ROWS.map((row, i) => (
            <text key={row} x={14} y={rowY(i) + 4} textAnchor="middle" fontSize={11} fill="var(--advis-text-muted)">{row}</text>
          ))}
          {Array.from({ length: BREADBOARD_COLUMNS }, (_, i) => (
            <text key={i} x={columnX(i + 1)} y={206} textAnchor="middle" fontSize={9} fill="var(--advis-text-muted)">{i + 1}</text>
          ))}
          {[30, 374].map((y) => (
            <line key={y} x1={columnX(1) - 8} x2={columnX(BREADBOARD_COLUMNS) + 8} y1={y} y2={y} stroke="var(--advis-border)" />
          ))}

          {BOARD_HOLES.map((hole) => {
            const { x, y } = holePosition(hole);
            const used = occupantOf(circuit, hole) !== null;
            return (
              <g key={hole} data-hole={hole} className="cursor-pointer" onClick={() => {
                boardRef.current?.focus({ preventScroll: true });
                onCursor(hole);
                onPick(hole);
              }}>
                <rect x={x - HOLE_PITCH / 2} y={y - HOLE_PITCH / 2} width={HOLE_PITCH} height={HOLE_PITCH} fill="transparent" />
                {tracedHoles?.has(hole) && <circle data-traced-hole={hole} cx={x} cy={y} r={9}
                  fill="#22d3ee" fillOpacity={0.22} stroke="#67e8f9" strokeWidth={2} />}
                <circle cx={x} cy={y} r={used ? 6 : 3.5}
                  fill={used ? 'var(--advis-text)' : 'var(--advis-canvas)'} stroke="var(--advis-text-muted)" />
              </g>
            );
          })}

          <g pointerEvents="none">
            {circuit.wires.map((wire) => {
              const a = holePosition(wire.from);
              const b = holePosition(wire.to);
              return (
                <path key={wire.id} fill="none" stroke="#60a5fa" strokeWidth={wire.id === selectedId ? 5 : 2.5} opacity={0.85}
                  d={`M${a.x} ${a.y} Q${(a.x + b.x) / 2 + 14} ${(a.y + b.y) / 2} ${b.x} ${b.y}`} />
              );
            })}
            {circuit.components.map((part) => {
              const a = holePosition(part.pins[0]);
              const b = holePosition(part.pins[1]);
              const x = (a.x + b.x) / 2;
              const y = (a.y + b.y) / 2;
              const found = diagnosticsFor(result, part.id);
              const failed = found.some((d) => d.severity === 'ERROR');
              const led = part.type === 'LED' ? ledState(result, part.id) : null;
              const label = led ? `${part.id} ${led === 'lit' ? 'LIT' : led === 'off' ? 'off' : '?'}`
                : part.type === 'BUTTON' ? `${part.id} ${part.closed ? 'closed' : 'open'}`
                : part.type === 'SOURCE' ? `${part.id} ${part.voltageV} V`
                : `${part.id} ${part.type === 'RESISTOR' ? part.resistanceOhm : ''} Ω`;
              return (
                <g key={part.id}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--advis-text-secondary)" strokeWidth={part.id === selectedId ? 5 : 2.5} />
                  {led && (
                    <>
                      {led === 'lit' && (
                        <path d={[0, 45, 90, 135, 180, 225, 270, 315].map((degrees) => {
                          const dx = Math.cos((degrees * Math.PI) / 180);
                          const dy = Math.sin((degrees * Math.PI) / 180);
                          return `M${x + dx * 11} ${y + dy * 11}L${x + dx * 16} ${y + dy * 16}`;
                        }).join('')} stroke="#facc15" strokeWidth={2} />
                      )}
                      <circle cx={x} cy={y} r={8} fill={led === 'lit' ? '#facc15' : 'var(--advis-surface-elevated)'} stroke="var(--advis-text)" />
                    </>
                  )}
                  {(part.type === 'SOURCE' || part.type === 'LED') && [[a, '+'], [b, '−']].map(([p, sign]) => (
                    <text key={sign as string} x={(p as typeof a).x + 9} y={(p as typeof a).y - 6} fontSize={15} fontWeight={700} fill="var(--advis-text)"
                      stroke="var(--advis-canvas)" strokeWidth={3} paintOrder="stroke">{sign as string}</text>
                  ))}
                  <text x={x} y={y - 11} textAnchor="middle" fontSize={11} fontWeight={600}
                    fill={failed ? '#ff9aa8' : found.length ? '#f6d28a' : 'var(--advis-text)'}
                    stroke="var(--advis-canvas)" strokeWidth={3.5} paintOrder="stroke">
                    {found.length ? `${failed ? '✕' : '⚠'} ${label}` : label}
                  </text>
                  {found.length > 0 && (
                    <circle cx={x} cy={y} r={19} fill="none" strokeWidth={2} strokeDasharray="4 3" stroke={failed ? '#ff9aa8' : '#f6d28a'} />
                  )}
                </g>
              );
            })}
            {pending && (
              <circle cx={holePosition(pending).x} cy={holePosition(pending).y} r={11} fill="none"
                stroke="var(--advis-red-bright)" strokeWidth={3} strokeDasharray="5 3" />
            )}
            <rect ref={cursorRef} x={at.x - 11} y={at.y - 11} width={22} height={22} rx={4} fill="none" stroke="#fff" strokeWidth={2} />
          </g>
        </svg>
      </div>
    </div>
  );
}
