import React, { useEffect, useId, useRef, useState } from 'react';
import {
  describeFlipbook,
  type FlipbookActor,
  type FlipbookBackdrop,
  type FlipbookFrame,
  type FlipbookSlot,
  type FlipbookVisual,
} from './flipbook.mts';
import './flipbook.css';

const BASE_FRAME_MS = 320;

function readReducedMotion(): boolean {
  try {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function ActorSprite({
  actor,
  x,
  y,
  angle = 0,
  sx = 1,
  sy = 1,
  puff = false,
  scale = 1,
  ghost = false,
}: {
  actor: FlipbookActor;
  x: number;
  y: number;
  angle?: number;
  sx?: number;
  sy?: number;
  puff?: boolean;
  scale?: number;
  ghost?: boolean;
}) {
  const transform = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle}) scale(${(sx * scale).toFixed(3)} ${(sy * scale).toFixed(3)})`;
  return (
    <g transform={transform} opacity={ghost ? 0.25 : 1}>
      {puff && !ghost && (
        <g fill="none" stroke="#ff9d2e" strokeWidth="2.2" strokeLinecap="round">
          <path d="M-16 10l-6 4M16 10l6 4M0 15v5" />
        </g>
      )}
      {actor === 'ball' && (
        <g>
          <circle r="13.5" fill="#f25c4d" stroke="#7d1f18" strokeWidth="2.2" />
          <path d="M-13 0H13M0 -13V13M-9 -9q9 9 0 18" fill="none" stroke="#7d1f18" strokeWidth="1.6" />
          <circle cx="-4.5" cy="-5" r="3.2" fill="#ffd4cc" opacity="0.7" />
        </g>
      )}
      {actor === 'soccer' && (
        <g>
          <circle r="13" fill="#ffffff" stroke="#1e2d4d" strokeWidth="2.2" />
          <polygon points="0,-6 5,-2 3,4 -3,4 -5,-2" fill="#1e2d4d" />
          <path d="M0 -6V-12M5 -2L11 -4M3 4L8 10M-3 4L-8 10M-5 -2L-11 -4" stroke="#1e2d4d" strokeWidth="1.8" />
        </g>
      )}
      {actor === 'rocket' && (
        <g>
          {puff && !ghost && (
            <path d="M-6 15L0 28L6 15Z" fill="#ff9f2e" stroke="#b5440e" strokeWidth="1.5" strokeLinejoin="round" />
          )}
          <path d="M-7 6L-13 15H-5Z M7 6L13 15H5Z" fill="#f05a4f" stroke="#7d1f18" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M0 -18C8 -8 8 6 6 14H-6C-8 6 -8 -8 0 -18Z" fill="#ffd447" stroke="#23487a" strokeWidth="2" />
          <circle cx="0" cy="-2" r="4.2" fill="#7dd3fc" stroke="#23487a" strokeWidth="1.8" />
        </g>
      )}
      {actor === 'frog' && (
        <g>
          <ellipse cx="0" cy="3" rx="13" ry="10" fill="#52c464" stroke="#1b5c2c" strokeWidth="2.2" />
          <circle cx="-6" cy="-7" r="4.5" fill="#52c464" stroke="#1b5c2c" strokeWidth="2" />
          <circle cx="6" cy="-7" r="4.5" fill="#52c464" stroke="#1b5c2c" strokeWidth="2" />
          <circle cx="-6" cy="-7.5" r="2" fill="#182338" />
          <circle cx="6" cy="-7.5" r="2" fill="#182338" />
          <path d="M-6 4q6 4 12 0" fill="none" stroke="#1b5c2c" strokeWidth="2" strokeLinecap="round" />
          <path d="M-12 7l-6 5h7M12 7l6 5h-7" fill="none" stroke="#1b5c2c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {actor === 'plane' && (
        <g>
          <polygon points="-16,-8 18,0 -16,9 -9,0" fill="#ffffff" stroke="#1e4b8a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="-9,0 18,0 -16,9" fill="#9bd5ff" stroke="#1e4b8a" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="-11" y1="0" x2="14" y2="0" stroke="#2563eb" strokeWidth="1.6" />
        </g>
      )}
      {actor === 'boat' && (
        <g>
          <path d="M-16 4H16L11 13H-11Z" fill="#d97236" stroke="#6b2e0e" strokeWidth="2" strokeLinejoin="round" />
          <line x1="0" y1="4" x2="0" y2="-18" stroke="#475569" strokeWidth="2.2" />
          <polygon points="0,-17 -13,2 0,2" fill="#ff9f43" stroke="#8c4209" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="0,-17 9,-12 0,-9" fill="#ef4444" />
        </g>
      )}
      {actor === 'kite' && (
        <g>
          <path d="M0 15q-4 8 2 13t-2 10" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="0,-16 12,0 0,16 -12,0" fill="#fbbf24" stroke="#7c2d12" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="0,-16 12,0 0,0" fill="#f97316" />
          <polygon points="0,0 0,16 -12,0" fill="#38bdf8" />
          <path d="M0 -16V16M-12 0H12" stroke="#7c2d12" strokeWidth="1.5" />
        </g>
      )}
      {actor === 'swing' && (
        <g>
          <rect x="-12" y="-3" width="24" height="7" rx="3" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="0" cy="-10" r="5" fill="#fde047" stroke="#854d0e" strokeWidth="1.8" />
        </g>
      )}
      {actor === 'dolphin' && (
        <g>
          <path d="M-16 3Q-4 -14 16 1Q2 9 -16 3Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-3 -7L-8 -15L4 -8Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-15 3L-21 -3L-19 7Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="9" cy="-1" r="1.6" fill="#0f172a" />
        </g>
      )}
      {actor === 'ladybug' && (
        <g>
          <ellipse cx="0" cy="2" rx="13" ry="10" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M7 -6a6 8 0 0 1 0 16Z" fill="#1e293b" />
          <line x1="-12" y1="2" x2="7" y2="2" stroke="#1e293b" strokeWidth="1.6" />
          <circle cx="-4" cy="-3" r="2" fill="#1e293b" />
          <circle cx="-6" cy="6" r="2" fill="#1e293b" />
          <circle cx="2" cy="-4" r="1.8" fill="#1e293b" />
          <path d="M12 -2l5 -3M12 5l5 3" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function BackdropScene({
  backdrop,
  w,
  h,
  frames,
  showTrackPins,
}: {
  backdrop: FlipbookBackdrop;
  w: number;
  h: number;
  frames: readonly FlipbookSlot[];
  showTrackPins: boolean;
}) {
  const px = (nx: number) => (nx / 100) * w;
  const py = (ny: number) => (ny / 100) * h;

  if (backdrop === 'pond') {
    return (
      <>
        <rect width={w} height={h} fill="#dff4ff" />
        <rect y={py(66)} width={w} height={h - py(66)} fill="#65c0e8" />
        <ellipse cx={px(20)} cy={py(79)} rx={w * 0.13} ry={h * 0.08} fill="#46b569" stroke="#1d6636" strokeWidth="1.5" />
        <ellipse cx={px(80)} cy={py(79)} rx={w * 0.13} ry={h * 0.08} fill="#46b569" stroke="#1d6636" strokeWidth="1.5" />
      </>
    );
  }

  if (backdrop === 'sea') {
    return (
      <>
        <rect width={w} height={h} fill="#ddf2ff" />
        <circle cx={px(84)} cy={py(20)} r={w * 0.07} fill="#ffd54f" />
        <path
          d={`M0 ${py(66)} Q${w * 0.25} ${py(59)} ${w * 0.5} ${py(66)} T${w} ${py(66)} V${h} H0 Z`}
          fill="#4caee3"
        />
      </>
    );
  }

  if (backdrop === 'sky') {
    return (
      <>
        <rect width={w} height={h} fill="#d7eeff" />
        <g fill="#ffffff" opacity="0.9">
          <ellipse cx={px(24)} cy={py(22)} rx={w * 0.1} ry={h * 0.07} />
          <ellipse cx={px(72)} cy={py(18)} rx={w * 0.12} ry={h * 0.07} />
        </g>
        <rect y={py(86)} width={w} height={h - py(86)} fill="#9be08d" />
      </>
    );
  }

  if (backdrop === 'cone') {
    return (
      <>
        <rect width={w} height={h} fill="#dff4ff" />
        <rect y={py(82)} width={w} height={h - py(82)} fill="#7fd48b" />
        <polygon
          points={`${px(48)},${py(48)} ${px(56)},${py(84)} ${px(40)},${py(84)}`}
          fill="#f97316"
          stroke="#9a3412"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1={px(44)} y1={py(66)} x2={px(52)} y2={py(66)} stroke="#ffffff" strokeWidth="3" />
      </>
    );
  }

  if (backdrop === 'swing-frame') {
    return (
      <>
        <rect width={w} height={h} fill="#e5f5ff" />
        <rect y={py(84)} width={w} height={h - py(84)} fill="#83d68e" />
        <line x1={px(12)} y1={py(12)} x2={px(88)} y2={py(12)} stroke="#7c4a24" strokeWidth="4" strokeLinecap="round" />
        <line x1={px(18)} y1={py(12)} x2={px(8)} y2={py(86)} stroke="#7c4a24" strokeWidth="3" strokeLinecap="round" />
        <line x1={px(82)} y1={py(12)} x2={px(92)} y2={py(86)} stroke="#7c4a24" strokeWidth="3" strokeLinecap="round" />
        <circle cx={px(50)} cy={py(12)} r="3" fill="#334155" />
      </>
    );
  }

  if (backdrop === 'track') {
    const lineY = py(75);
    return (
      <>
        <rect width={w} height={h} fill="#f2f9ff" />
        <rect y={py(70)} width={w} height={h - py(70)} fill="#e2f3d8" />
        <line x1={px(4)} y1={lineY} x2={px(96)} y2={lineY} stroke="#365378" strokeWidth="2.4" strokeLinecap="round" />
        {[0, 2, 4, 6, 8, 10, 12].map((mark) => {
          const tx = px(2 + (mark / 12) * 92);
          return (
            <g key={mark}>
              <line x1={tx} y1={lineY - 4} x2={tx} y2={lineY + 4} stroke="#365378" strokeWidth="1.6" />
              {showTrackPins && (
                <text x={tx} y={lineY + 14} textAnchor="middle" fill="#233b5c" fontSize="8.5" fontWeight="800">
                  {mark}
                </text>
              )}
            </g>
          );
        })}
        {showTrackPins &&
          frames.map((f, idx) =>
            f?.trackMark !== undefined ? (
              <circle
                key={idx}
                cx={px(2 + (f.trackMark / 12) * 92)}
                cy={lineY}
                r="3.2"
                fill="#5532b5"
                stroke="#ffffff"
                strokeWidth="1"
              />
            ) : null,
          )}
      </>
    );
  }

  return (
    <>
      <rect width={w} height={h} fill="#dff4ff" />
      <circle cx={px(16)} cy={py(18)} r={w * 0.065} fill="#ffd54f" />
      <rect y={py(80)} width={w} height={h - py(80)} fill="#7fd48b" />
    </>
  );
}

function framePosX(frame: FlipbookFrame): number {
  return frame.trackMark !== undefined ? 2 + (frame.trackMark / 12) * 92 : frame.x;
}

function SceneStage({
  actor,
  backdrop,
  frame,
  frames,
  w,
  h,
  isThumb,
  timingMode,
  showGhosts,
}: {
  actor: FlipbookActor;
  backdrop: FlipbookBackdrop;
  frame: FlipbookSlot;
  frames: readonly FlipbookSlot[];
  w: number;
  h: number;
  isThumb: boolean;
  timingMode: boolean;
  showGhosts: boolean;
}) {
  const clipId = useId();
  const px = (nx: number) => (nx / 100) * w;
  const py = (ny: number) => (ny / 100) * h;
  const scale = isThumb ? 0.56 : 0.92;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect width={w} height={h} rx={isThumb ? 6 : 9} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <BackdropScene backdrop={backdrop} w={w} h={h} frames={frames} showTrackPins={!isThumb} />

        {showGhosts &&
          frames.map((item, idx) => {
            const next = frames[idx + 1];
            if (!item || !next) return null;
            return (
              <line
                key={`link-${idx}`}
                x1={px(framePosX(item))}
                y1={py(item.y)}
                x2={px(framePosX(next))}
                y2={py(next.y)}
                stroke="#6246b0"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                opacity="0.45"
              />
            );
          })}

        {showGhosts &&
          frames.map((item, idx) =>
            item && item !== frame ? (
              <ActorSprite
                key={idx}
                actor={actor}
                x={px(framePosX(item))}
                y={py(item.y)}
                angle={item.angle}
                sx={item.sx}
                sy={item.sy}
                scale={scale}
                ghost
              />
            ) : null,
          )}

        {frame ? (
          <>
            {actor === 'swing' && (
              <line
                x1={px(50)}
                y1={py(12)}
                x2={px(framePosX(frame))}
                y2={py(frame.y)}
                stroke="#475569"
                strokeWidth={isThumb ? 1.4 : 2.2}
              />
            )}
            <g opacity={timingMode && frame.timingUnknown ? 0.62 : 1}>
              <ActorSprite
                actor={actor}
                x={px(framePosX(frame))}
                y={py(frame.y)}
                angle={frame.angle}
                sx={frame.sx}
                sy={frame.sy}
                puff={frame.puff}
                scale={scale}
              />
            </g>
          </>
        ) : (
          <g>
            <rect
              x={w * 0.28}
              y={h * 0.22}
              width={w * 0.44}
              height={h * 0.54}
              rx="8"
              fill="#ffffffcc"
              stroke="#5532b5"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <text
              x={w / 2}
              y={h / 2 + (isThumb ? 6 : 9)}
              textAnchor="middle"
              fill="#5532b5"
              fontSize={isThumb ? '18' : '26'}
              fontWeight="900"
            >
              ?
            </text>
          </g>
        )}
      </g>
    </g>
  );
}

function TimingDots({ frame }: { frame: FlipbookSlot }) {
  if (!frame) return null;
  if (frame.timingUnknown) {
    return (
      <g>
        <rect width="26" height="14" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="13" y="10.5" textAnchor="middle" fill="#92400e" fontSize="9.5" fontWeight="900">
          ?×
        </text>
      </g>
    );
  }
  const hold = frame.hold ?? 1;
  return (
    <g>
      <rect width="34" height="14" rx="5" fill="#ede9fe" stroke="#6d28d9" strokeWidth="1.1" />
      <text x="10" y="10.5" textAnchor="middle" fill="#4c1d95" fontSize="9.2" fontWeight="900">
        {hold}×
      </text>
      {Array.from({ length: hold }, (_, d) => (
        <circle key={d} cx={20 + d * 4.5} cy={7} r="1.6" fill="#5b21b6" />
      ))}
    </g>
  );
}

export function FlipbookBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: FlipbookVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const { actor, backdrop, editableIndex, initial, options, solution, timingMode = false } = visual;

  const [trackedScene, setTrackedScene] = useState(visual.scene);
  const [frames, setFrames] = useState<FlipbookSlot[]>(() => [...initial]);
  const [history, setHistory] = useState<FlipbookSlot[][]>([]);
  const [activeFrame, setActiveFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion);

  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }

  if (trackedScene !== visual.scene) {
    setTrackedScene(visual.scene);
    setFrames([...initial]);
    setHistory([]);
    setActiveFrame(0);
    setIsPlaying(false);
  }

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mql.matches);
    update();
    mql.addEventListener?.('change', update);
    return () => mql.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    clearTimers();
    setIsPlaying(false);
    if (revealed) {
      setActiveFrame(editableIndex);
    }
  }, [revealed, interactive, visual.scene, editableIndex]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  function stopPlayback() {
    clearTimers();
    setIsPlaying(false);
  }

  const displayedFrames: readonly FlipbookSlot[] = revealed ? solution : frames;
  const showControls = interactive && !revealed;
  const stageIndex = revealed ? editableIndex : activeFrame;
  const stageFrame = displayedFrames[stageIndex] ?? null;

  function applyOption(option: FlipbookFrame) {
    if (!showControls) return;
    stopPlayback();
    setHistory((prev) => [...prev, frames]);
    setFrames(frames.map((item, i) => (i === editableIndex ? option : item)));
    setActiveFrame(editableIndex);
  }

  function handleSelectFrame(index: number) {
    if (!showControls) return;
    stopPlayback();
    setActiveFrame(index);
  }

  function handleStep() {
    if (!showControls) return;
    stopPlayback();
    setActiveFrame((prev) => (prev + 1) % 4);
  }

  function handlePlayToggle() {
    if (!showControls || reducedMotion) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }
    clearTimers();
    setIsPlaying(true);
    setActiveFrame(0);

    let elapsed = 0;
    for (let i = 0; i < 4; i++) {
      const delay = elapsed;
      const hold = frames[i]?.hold ?? 1;
      elapsed += BASE_FRAME_MS * hold;
      if (i > 0) {
        timersRef.current.push(
          window.setTimeout(() => {
            setActiveFrame(i);
          }, delay),
        );
      }
    }

    timersRef.current.push(
      window.setTimeout(() => {
        clearTimers();
        setIsPlaying(false);
      }, elapsed),
    );
  }

  function handleUndo() {
    if (!showControls || history.length === 0) return;
    stopPlayback();
    const prev = history[history.length - 1];
    setHistory((list) => list.slice(0, -1));
    setFrames(prev);
    setActiveFrame(editableIndex);
  }

  function handleReset() {
    if (!showControls) return;
    stopPlayback();
    setHistory([]);
    setFrames([...initial]);
    setActiveFrame(0);
  }

  const svgSummary = describeFlipbook(visual, displayedFrames);
  const activeDesc = stageFrame ? stageFrame.spoken : 'open slot';
  const statusText = revealed
    ? svgSummary
    : isPlaying
      ? `Playing page ${stageIndex + 1} of 4: ${activeDesc}`
      : reducedMotion
        ? `Page ${stageIndex + 1} of 4: ${activeDesc} · Manual step mode`
        : `Page ${stageIndex + 1} of 4: ${activeDesc}`;

  const editedFrame = frames[editableIndex];
  const isAtInitial = history.length === 0 && activeFrame === 0;

  return (
    <div className="jr-flipbook">
      <svg className="jr-flipbook-svg" viewBox={interactive ? "0 0 360 308" : "0 0 360 170"} role="img" aria-label={svgSummary}>
        <rect width="360" height={interactive ? 308 : 170} rx="14" fill="#fffaf2" />

        {/* Solo has a larger main page and a single row of thumbnails. */}
        <g transform={interactive ? "translate(68 20) scale(1.35)" : "translate(10 14)"}>
          {[22, 56, 90, 124].map((cx) => (
            <path
              key={cx}
              d={`M${cx} -5a5 5 0 0 1 10 0v6h-10z`}
              fill="#e2d9f3"
              stroke="#6246b0"
              strokeWidth="1.6"
            />
          ))}
          <rect width="166" height="146" rx="12" fill="#ffffff" stroke="#6246b0" strokeWidth="2.4" />
          <rect x="8" y="6" width="64" height="17" rx="6" fill="#ede9fe" />
          <text x="40" y="18" textAnchor="middle" fill="#3c257d" fontSize="10.5" fontWeight="900">
            Page {stageIndex + 1}/4
          </text>
          {timingMode && (
            <g transform="translate(124 7)">
              <TimingDots frame={stageFrame} />
            </g>
          )}
          <g transform="translate(8 27)">
            <SceneStage
              actor={actor}
              backdrop={backdrop}
              frame={stageFrame}
              frames={displayedFrames}
              w={150}
              h={111}
              isThumb={false}
              timingMode={timingMode}
              showGhosts
            />
          </g>
        </g>

        {displayedFrames.map((item, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = interactive ? 8 + i * 88 : 186 + col * 86;
          const y = interactive ? 228 : 14 + row * 76;
          const isActive = stageIndex === i;
          const isEditable = i === editableIndex;

          return (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              onClick={showControls ? () => handleSelectFrame(i) : undefined}
              style={showControls ? { cursor: 'pointer' } : undefined}
            >
              <rect
                width="80"
                height="70"
                rx="10"
                fill="#ffffff"
                stroke={isActive ? '#0d7a6f' : isEditable ? '#6246b0' : '#b7c4d6'}
                strokeWidth={isActive ? 2.8 : isEditable ? 2.2 : 1.6}
                strokeDasharray={!item || (timingMode && item.timingUnknown) ? '5 3' : undefined}
              />
              <rect
                x="4"
                y="4"
                width="17"
                height="14"
                rx="4"
                fill={isActive ? '#0d7a6f' : '#ede9fe'}
              />
              <text
                x="12.5"
                y="14"
                textAnchor="middle"
                fill={isActive ? '#ffffff' : '#3c257d'}
                fontSize="9.5"
                fontWeight="900"
              >
                {i + 1}
              </text>
              {timingMode ? (
                <g transform="translate(42 4)">
                  <TimingDots frame={item} />
                </g>
              ) : (
                isEditable &&
                !revealed && (
                  <text x="75" y="14" textAnchor="end" fill="#5532b5" fontSize="9" fontWeight="800">
                    Edit
                  </text>
                )
              )}
              <g transform="translate(4 20)">
                <SceneStage
                  actor={actor}
                  backdrop={backdrop}
                  frame={item}
                  frames={displayedFrames}
                  w={72}
                  h={46}
                  isThumb
                  timingMode={timingMode}
                  showGhosts={false}
                />
              </g>
            </g>
          );
        })}
      </svg>

      {(interactive || revealed) && (
        <output className="jr-flipbook-status" aria-live="polite">
          {statusText}
        </output>
      )}

      {showControls && (
        <div className="jr-flipbook-controls">
          <div className="jr-flipbook-pages" role="group" aria-label="Flipbook pages">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={activeFrame === i}
                aria-label={`Page ${i + 1}${i === editableIndex ? ', editable' : ''}`}
                onClick={() => handleSelectFrame(i)}
              >
                Page {i + 1}
                {i === editableIndex ? ' ✎' : ''}
              </button>
            ))}
          </div>

          <div
            className="jr-flipbook-options"
            role="group"
            aria-label={timingMode ? 'Choose page timing' : 'Choose missing pose'}
          >
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={editedFrame?.id === opt.id}
                onClick={() => applyOption(opt)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="jr-flipbook-actions" role="group" aria-label="Flipbook playback and editing">
            <button
              type="button"
              className={isPlaying ? 'jr-flipbook-playing' : undefined}
              disabled={reducedMotion}
              aria-pressed={isPlaying}
              onClick={handlePlayToggle}
            >
              {isPlaying ? 'Stop' : 'Play'}
            </button>
            <button type="button" onClick={handleStep}>
              Step
            </button>
            <button type="button" disabled={history.length === 0} onClick={handleUndo}>
              Undo
            </button>
            <button type="button" disabled={isAtInitial} onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
