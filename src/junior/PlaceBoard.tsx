import React, { useEffect, useState } from 'react';
import {
  PLACE_META,
  formatPlaceCounts,
  type PlaceCounts,
  type PlaceUnit,
  type PlaceVisual,
} from './place.mts';
import './place.css';

const MAX_PER_COLUMN = 19;

const UNIT_STYLE: Record<PlaceUnit, { fill: string; light: string; stroke: string; headerBg: string }> = {
  thousands: { fill: '#886ce4', light: '#bca9fa', stroke: '#3b2482', headerBg: '#ede7ff' },
  hundreds: { fill: '#f39c4b', light: '#ffd4a3', stroke: '#8c4910', headerBg: '#fff0dd' },
  tens: { fill: '#28a89d', light: '#95ebe2', stroke: '#125c56', headerBg: '#dffaf6' },
  ones: { fill: '#4794e0', light: '#b5dcff', stroke: '#1a4c85', headerBg: '#e4f2ff' },
  tenths: { fill: '#df6b9e', light: '#ffc2dc', stroke: '#80234d', headerBg: '#ffeaf3' },
};

function renderUnits(
  unit: PlaceUnit,
  count: number,
  areaX: number,
  areaY: number,
  areaW: number,
  areaH: number,
  hasTenthsColumn: boolean,
): React.ReactNode {
  const style = UNIT_STYLE[unit];

  if (unit === 'tenths') {
    const trayW = Math.min(130, areaW - 8);
    const slotW = trayW / 10;
    const trayH = 34;
    const tx = areaX + (areaW - trayW) / 2;
    return (
      <g>
        {[0, 1].map(row => {
          const ty = areaY + 8 + row * (trayH + 12);
          const bundleReady = row === 0 && count >= 10;
          return (
            <g key={row}>
              <rect
                x={tx - 3}
                y={ty - 3}
                width={trayW + 6}
                height={trayH + 6}
                rx="6"
                fill={bundleReady ? '#fff6d6' : '#f9f5eb'}
                stroke={bundleReady ? '#b7791f' : '#d8ccb2'}
                strokeWidth={bundleReady ? 2 : 1.3}
                strokeDasharray={bundleReady ? '4 2' : undefined}
              />
              {Array.from({ length: 10 }, (_, i) => {
                const idx = row * 10 + i;
                const filled = idx < count;
                return (
                  <rect
                    key={i}
                    x={tx + i * slotW + 0.8}
                    y={ty + 1}
                    width={slotW - 1.6}
                    height={trayH - 2}
                    rx="2"
                    fill={filled ? style.fill : '#fffdf8'}
                    stroke={filled ? style.stroke : '#d5c9b0'}
                    strokeWidth={filled ? 1.4 : 1}
                    strokeDasharray={filled ? undefined : '2 2'}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    );
  }

  if (unit === 'ones' && hasTenthsColumn) {
    const cols = 5;
    const size = 20;
    const step = 23.5;
    const gridW = (cols - 1) * step + size;
    const ox = areaX + (areaW - gridW) / 2;
    const oy = areaY + 4;
    return (
      <g>
        {Array.from({ length: count }, (_, i) => {
          const x = ox + (i % cols) * step;
          const y = oy + Math.floor(i / cols) * step;
          return (
            <g key={i}>
              <rect x={x} y={y} width={size} height={size} rx="3" fill={style.fill} stroke={style.stroke} strokeWidth="1.5" />
              {[2, 4, 6, 8].map(k => (
                <line
                  key={k}
                  x1={x + (size * k) / 10}
                  y1={y + 1}
                  x2={x + (size * k) / 10}
                  y2={y + size - 1}
                  stroke={style.light}
                  strokeWidth="0.9"
                />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  if (unit === 'ones') {
    const cube = 11;
    const gap = 3;
    const frameW = cube * 2 + gap + 6;
    const frameH = cube * 5 + gap * 4 + 6;
    const totalW = frameW * 2 + 4;
    const fx0 = areaX + (areaW - totalW) / 2;
    const fy = areaY + (areaH - frameH) / 2;
    return (
      <g>
        {[0, 1].map(frame => {
          const fx = fx0 + frame * (frameW + 4);
          const bundleReady = frame === 0 && count >= 10;
          if (frame === 1 && count <= 10) return null;
          return (
            <rect
              key={frame}
              x={fx}
              y={fy}
              width={frameW}
              height={frameH}
              rx="6"
              fill={bundleReady ? '#fff6d6' : 'none'}
              stroke={bundleReady ? '#b7791f' : '#dfd4be'}
              strokeWidth={bundleReady ? 2 : 1.2}
              strokeDasharray={bundleReady ? '4 2' : '3 3'}
            />
          );
        })}
        {Array.from({ length: count }, (_, i) => {
          const frame = i < 10 ? 0 : 1;
          const local = i % 10;
          const col = local % 2;
          const row = Math.floor(local / 2);
          const cx = fx0 + frame * (frameW + 4) + 3 + col * (cube + gap);
          const cy = fy + 3 + row * (cube + gap);
          return (
            <g key={i}>
              <rect x={cx} y={cy} width={cube} height={cube} rx="2.5" fill={style.fill} stroke={style.stroke} strokeWidth="1.4" />
              <rect x={cx + 2} y={cy + 2} width={cube - 5} height="3" rx="1" fill={style.light} />
            </g>
          );
        })}
      </g>
    );
  }

  if (unit === 'tens') {
    const rodW = 5.5;
    const rodH = 34;
    const stepX = 7;
    const rowItems = Math.min(10, Math.max(1, count));
    const totalW = Math.min(areaW - 6, (count > 10 ? 10 : rowItems) * stepX - 1.5);
    const ox = areaX + (areaW - totalW) / 2;
    const oy = count > 10 ? areaY + 8 : areaY + (areaH - rodH) / 2;
    return (
      <g>
        {count >= 10 && (
          <rect
            x={ox - 3}
            y={oy - 3}
            width={10 * stepX + 4}
            height={rodH + 6}
            rx="5"
            fill="#fff6d6"
            stroke="#b7791f"
            strokeWidth="1.8"
            strokeDasharray="4 2"
          />
        )}
        {Array.from({ length: count }, (_, i) => {
          const row = Math.floor(i / 10);
          const col = i % 10;
          const rx = ox + col * stepX;
          const ry = oy + row * (rodH + 8);
          return (
            <g key={i}>
              <rect x={rx} y={ry} width={rodW} height={rodH} rx="2" fill={style.fill} stroke={style.stroke} strokeWidth="1.2" />
              {[1, 2, 3, 4].map(t => (
                <line
                  key={t}
                  x1={rx + 0.8}
                  y1={ry + (rodH * t) / 5}
                  x2={rx + rodW - 0.8}
                  y2={ry + (rodH * t) / 5}
                  stroke={style.light}
                  strokeWidth="0.9"
                />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  if (unit === 'hundreds') {
    const cols = 5;
    const size = 11.5;
    const step = 13.5;
    const colsUsed = Math.min(cols, Math.max(1, count));
    const rowsUsed = Math.max(1, Math.ceil(count / cols));
    const gridW = (count > cols ? cols : colsUsed) * step - 2;
    const gridH = rowsUsed * step - 2;
    const ox = areaX + (areaW - gridW) / 2;
    const oy = areaY + (areaH - gridH) / 2;
    return (
      <g>
        {count >= 10 && (
          <rect
            x={ox - 3}
            y={oy - 3}
            width={cols * step + 4}
            height={2 * step + 4}
            rx="5"
            fill="#fff6d6"
            stroke="#b7791f"
            strokeWidth="1.8"
            strokeDasharray="4 2"
          />
        )}
        {Array.from({ length: count }, (_, i) => {
          const x = ox + (i % cols) * step;
          const y = oy + Math.floor(i / cols) * step;
          return (
            <g key={i}>
              <rect x={x} y={y} width={size} height={size} rx="2" fill={style.fill} stroke={style.stroke} strokeWidth="1.2" />
              <path
                d={`M${x + size / 3} ${y + 1}v${size - 2}M${x + (2 * size) / 3} ${y + 1}v${size - 2}M${x + 1} ${y + size / 3}h${size - 2}M${x + 1} ${y + (2 * size) / 3}h${size - 2}`}
                stroke={style.light}
                strokeWidth="0.7"
              />
            </g>
          );
        })}
      </g>
    );
  }

  // thousands: compact 3D isometric cubes
  const cols = 4;
  const stepX = 16;
  const stepY = 17;
  const colsUsed = Math.min(cols, Math.max(1, count));
  const rowsUsed = Math.max(1, Math.ceil(count / cols));
  const gridW = (count > cols ? cols : colsUsed) * stepX - 2;
  const gridH = rowsUsed * stepY - 2;
  const ox = areaX + (areaW - gridW) / 2;
  const oy = areaY + (areaH - gridH) / 2;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = ox + (i % cols) * stepX;
        const y = oy + Math.floor(i / cols) * stepY;
        return (
          <g key={i} transform={`translate(${x} ${y})`} stroke={style.stroke} strokeWidth="1.1" strokeLinejoin="round">
            <path d="M7 0L14 3.5L7 7L0 3.5Z" fill={style.light} />
            <path d="M0 3.5L7 7V14.5L0 11Z" fill={style.fill} />
            <path d="M7 7L14 3.5V11L7 14.5Z" fill="#6345c4" />
          </g>
        );
      })}
    </g>
  );
}

export function PlaceBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: PlaceVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const { columns, focus, start, target, equation } = visual;
  const [counts, setCounts] = useState<PlaceCounts>(() => ({ ...start }));
  const [activePlace, setActivePlace] = useState<PlaceUnit>(focus);

  useEffect(() => {
    setCounts({ ...start });
    setActivePlace(focus);
  }, [visual, start, focus]);

  const displayed = revealed ? target : interactive ? counts : start;
  const hasTenths = columns.includes('tenths');
  const padX = 8;
  const gap = hasTenths ? 18 : 6;
  const colW = (360 - padX * 2 - gap * (columns.length - 1)) / columns.length;

  const activeIndex = columns.indexOf(activePlace);
  const higherPlace = activeIndex > 0 ? columns[activeIndex - 1] : null;
  const lowerPlace = activeIndex >= 0 && activeIndex < columns.length - 1 ? columns[activeIndex + 1] : null;
  const activeCount = counts[activePlace] ?? 0;

  const canAdd = activeCount < MAX_PER_COLUMN;
  const canRemove = activeCount > 0;
  const canBundle = Boolean(higherPlace && activeCount >= 10 && (counts[higherPlace] ?? 0) < MAX_PER_COLUMN);
  const canSplit = Boolean(lowerPlace && activeCount >= 1 && (counts[lowerPlace] ?? 0) <= MAX_PER_COLUMN - 10);
  const isInitial = columns.every(unit => (counts[unit] ?? 0) === (start[unit] ?? 0));

  function updateCount(unit: PlaceUnit, delta: number) {
    setCounts(old => ({
      ...old,
      [unit]: Math.max(0, Math.min(MAX_PER_COLUMN, (old[unit] ?? 0) + delta)),
    }));
  }

  function bundleTen() {
    if (!higherPlace || !canBundle) return;
    setCounts(old => ({
      ...old,
      [activePlace]: (old[activePlace] ?? 0) - 10,
      [higherPlace]: (old[higherPlace] ?? 0) + 1,
    }));
  }

  function splitOne() {
    if (!lowerPlace || !canSplit) return;
    setCounts(old => ({
      ...old,
      [activePlace]: (old[activePlace] ?? 0) - 1,
      [lowerPlace]: (old[lowerPlace] ?? 0) + 10,
    }));
  }

  const displayedSummary = formatPlaceCounts(columns, displayed);
  const svgLabel = revealed
    ? 'Place value mat showing ' + displayedSummary
    : 'Place value mat with ' + displayedSummary;

  const activeMeta = PLACE_META[activePlace];

  return (
    <div
      className="jr-place"
      data-cols={columns.length}
      data-revealed={revealed ? 'true' : undefined}
    >
      <svg className="jr-place-svg" viewBox="0 0 360 150" role="img" aria-label={svgLabel}>
        <rect x="2" y="2" width="356" height="146" rx="14" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />
        {columns.map((unit, i) => {
          const colX = padX + i * (colW + gap);
          const count = displayed[unit] ?? 0;
          const meta = PLACE_META[unit];
          const style = UNIT_STYLE[unit];
          const selectedCol = interactive && !revealed && unit === activePlace;
          const border = revealed ? '#2c8052' : selectedCol ? '#284b96' : '#d5c7ab';
          const bg = revealed ? '#f2fbf5' : selectedCol ? '#f2f7ff' : '#fffcf5';

          return (
            <g key={unit}>
              {unit === 'tenths' && (
                <circle cx={colX - gap / 2} cy="126" r="5" fill="#1d3152" />
              )}
              <rect
                x={colX}
                y="8"
                width={colW}
                height="134"
                rx="11"
                fill={bg}
                stroke={border}
                strokeWidth={selectedCol || revealed ? 2.4 : 1.6}
              />
              <rect
                x={colX + 4}
                y="12"
                width={colW - 8}
                height="22"
                rx="7"
                fill={style.headerBg}
              />
              <text
                x={colX + 10}
                y="27"
                fill="#1d3152"
                fontSize="11.5"
                fontWeight="800"
              >
                {colW >= 140 ? meta.name : meta.short}
              </text>
              <text
                x={colX + colW - 10}
                y="27"
                textAnchor="end"
                fill="#1d3152"
                fontSize="12.5"
                fontWeight="900"
              >
                {count}
              </text>
              {renderUnits(unit, count, colX + 4, 38, colW - 8, 98, hasTenths)}
            </g>
          );
        })}
      </svg>

      {(interactive || revealed) && (
        <div className="jr-place-readout">
          <output aria-live="polite">{revealed ? equation : displayedSummary}</output>

          {interactive && !revealed && (
            <div className="jr-place-controls">
              <div className="jr-place-tabs" role="group" aria-label="Choose a place column">
                {columns.map(unit => {
                  const meta = PLACE_META[unit];
                  const n = counts[unit] ?? 0;
                  return (
                    <button
                      key={unit}
                      type="button"
                      className="jr-place-btn jr-place-tab"
                      aria-pressed={activePlace === unit}
                      aria-label={meta.name + ', ' + n}
                      onClick={() => setActivePlace(unit)}
                    >
                      <span>{columns.length >= 4 ? meta.short : meta.name}</span>
                      <strong>{n}</strong>
                    </button>
                  );
                })}
              </div>

              <div className="jr-place-actions" role="group" aria-label="Change or exchange blocks">
                <button
                  type="button"
                  className="jr-place-btn"
                  disabled={!canRemove}
                  aria-label={'Remove 1 ' + activeMeta.singular}
                  onClick={() => updateCount(activePlace, -1)}
                >
                  − 1 {activeMeta.singular}
                </button>
                <button
                  type="button"
                  className="jr-place-btn jr-place-btn-primary"
                  disabled={!canAdd}
                  aria-label={'Add 1 ' + activeMeta.singular}
                  onClick={() => updateCount(activePlace, 1)}
                >
                  + 1 {activeMeta.singular}
                </button>
              </div>

              <div className="jr-place-exchange" role="group" aria-label="Bundle, split, or reset">
                <button
                  type="button"
                  className="jr-place-btn jr-place-btn-trade"
                  disabled={!canBundle}
                  aria-label={
                    higherPlace
                      ? 'Bundle 10 ' + activeMeta.plural + ' into 1 ' + PLACE_META[higherPlace].singular
                      : 'Bundle 10 into larger place'
                  }
                  onClick={bundleTen}
                >
                  Bundle 10
                </button>
                <button
                  type="button"
                  className="jr-place-btn jr-place-btn-trade"
                  disabled={!canSplit}
                  aria-label={
                    lowerPlace
                      ? 'Split 1 ' + activeMeta.singular + ' into 10 ' + PLACE_META[lowerPlace].plural
                      : 'Split 1 into smaller place'
                  }
                  onClick={splitOne}
                >
                  Split 1
                </button>
                <button
                  type="button"
                  className="jr-place-btn"
                  disabled={isInitial}
                  onClick={() => {
                    setCounts({ ...start });
                    setActivePlace(focus);
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
