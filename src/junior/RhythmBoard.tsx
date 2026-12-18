import React, { useEffect, useRef, useState } from 'react';
import { BEAT_META, describeRhythm, type BeatSlot, type BeatToken, type RhythmVisual } from './rhythm.mts';
import './rhythm.css';

type Cursor = { beat: number; sub: 0 | 1 } | null;

const PAD_THEME: Record<BeatToken, { fill: string; stroke: string; badge: string }> = {
  clap: { fill: '#ffe7ba', stroke: '#9e4c0e', badge: '#ffd07a' },
  drum: { fill: '#d6f1ff', stroke: '#155485', badge: '#9bd8fc' },
  rest: { fill: '#eff2f7', stroke: '#50617a', badge: '#dde4ef' },
  light: { fill: '#dff6e9', stroke: '#1d6641', badge: '#b8ebd0' },
  'clap-accent': { fill: '#ede0ff', stroke: '#4d2394', badge: '#d2b8ff' },
  tap: { fill: '#dff0ff', stroke: '#1d548a', badge: '#b7dbff' },
  split: { fill: '#ffe3f1', stroke: '#942160', badge: '#ffc2e0' },
  'drum-accent': { fill: '#d6f1ff', stroke: '#0f416e', badge: '#8dd1fa' },
};

function getAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const w = window as typeof window & { webkitAudioContext?: new () => AudioContext };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function synthesizeTap(ctx: AudioContext, token: BeatToken): void {
  if (token === 'rest') return;
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  if (token === 'drum' || token === 'drum-accent') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(token === 'drum-accent' ? 172 : 152, now);
    osc.frequency.exponentialRampToValueAtTime(56, now + 0.13);
    const peak = token === 'drum-accent' ? 0.45 : 0.3;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.16);
    return;
  }

  if (token === 'clap' || token === 'clap-accent') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(760, now);
    osc1.frequency.exponentialRampToValueAtTime(320, now + 0.06);
    osc2.frequency.setValueAtTime(1440, now);
    osc2.frequency.exponentialRampToValueAtTime(620, now + 0.05);
    const peak = token === 'clap-accent' ? 0.38 : 0.24;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc1.connect(gain);
    osc2.connect(gain);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.09);
    osc2.stop(now + 0.09);
    return;
  }

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  const startFreq = token === 'light' ? 540 : 820;
  const endFreq = token === 'light' ? 420 : 620;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.05);
  gain.gain.setValueAtTime(token === 'light' ? 0.14 : 0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 0.07);
}

function PadIcon({ token, size = 24 }: { token: BeatToken; size?: number }) {
  const stroke = PAD_THEME[token].stroke;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      {(token === 'clap' || token === 'clap-accent') && (
        <g fill="none" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 19l5-9 3 2-3 8z" fill="#fff7e2" />
          <path d="M19 19l-5-9-3 2 3 8z" fill="#ffd9a0" />
          <path d="M14 4v3M9 6l1.5 2M19 6l-1.5 2" />
        </g>
      )}
      {(token === 'drum' || token === 'drum-accent') && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round">
          <ellipse cx="14" cy="10" rx="9" ry="4.5" fill="#fffef8" />
          <path d="M5 10v8c0 2.8 4 4.5 9 4.5s9-1.7 9-4.5v-8" fill="#7fc8f2" />
          <path d="M7.5 13.5l3.5 6.5M14 14.5v7.5M20.5 13.5l-3.5 6.5" fill="none" />
        </g>
      )}
      {token === 'rest' && (
        <path
          d="M16 5l-5 5 5 4-4 5c2.2 0 3.5 1.5 3.5 3"
          fill="none"
          stroke={stroke}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {(token === 'light' || token === 'tap') && (
        <g stroke={stroke} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="14" cy="15" r="6" fill="#fffef8" />
          <circle cx="14" cy="15" r="2.2" fill={stroke} />
          <path d="M9 6l5 6" />
        </g>
      )}
      {token === 'split' && (
        <g stroke={stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 18V8h10v10" fill="none" />
          <path d="M10 11h10" />
          <circle cx="8" cy="19.5" r="3" fill="#fffef8" />
          <circle cx="18" cy="19.5" r="3" fill="#fffef8" />
        </g>
      )}
    </svg>
  );
}

function PadArtwork({
  token,
  cx,
  cy,
  activeSub,
}: {
  token: BeatToken;
  cx: number;
  cy: number;
  activeSub: 0 | 1 | null;
}) {
  const { stroke } = PAD_THEME[token];
  if (token === 'split') {
    return (
      <g transform={`translate(${cx} ${cy})`}>
        <path d="M-12 -14H12" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-12 -14V3 M12 -14V3" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        <rect
          x="-24"
          y="-2"
          width="20"
          height="22"
          rx="6"
          fill={activeSub === 0 ? '#ffd85e' : '#ffffff'}
          stroke={stroke}
          strokeWidth={activeSub === 0 ? 2.6 : 2}
        />
        <rect
          x="4"
          y="-2"
          width="20"
          height="22"
          rx="6"
          fill={activeSub === 1 ? '#ffd85e' : '#ffffff'}
          stroke={stroke}
          strokeWidth={activeSub === 1 ? 2.6 : 2}
        />
        <text x="-14" y="13" textAnchor="middle" fill={stroke} fontSize="11" fontWeight="900">
          1
        </text>
        <text x="14" y="13" textAnchor="middle" fill={stroke} fontSize="11" fontWeight="900">
          &amp;
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${cx - 19} ${cy - 18}) scale(1.36)`}>
      {(token === 'clap' || token === 'clap-accent') && (
        <g fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 20l5-10 3 2-3 9z" fill="#fff7e2" />
          <path d="M22 20l-5-10-3 2 3 9z" fill="#ffd9a0" />
          <path d="M14 3v4M8 5l2 2.5M20 5l-2 2.5" />
        </g>
      )}
      {(token === 'drum' || token === 'drum-accent') && (
        <g stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <ellipse cx="14" cy="10" rx="10" ry="4.5" fill="#fffef8" />
          <path d="M4 10v9c0 3 4.5 5 10 5s10-2 10-5v-9" fill="#7fc8f2" />
          <path d="M7 14l4 7.5M14 15v8.5M21 14l-4 7.5" fill="none" />
        </g>
      )}
      {token === 'rest' && (
        <path
          d="M17 4l-6 5.5 6 4.5-4.5 5.5c2.5 0 4 1.6 4 3.3"
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {(token === 'light' || token === 'tap') && (
        <g stroke={stroke} strokeWidth="2" strokeLinecap="round">
          <circle cx="14" cy="16" r="7" fill="#fffef8" />
          <circle cx="14" cy="16" r="2.5" fill={stroke} />
          <path d="M8 5l6 7" />
        </g>
      )}
    </g>
  );
}

export function RhythmBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: RhythmVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const { beats, bpm, initial, solution, palette, editableSlots } = visual;

  const [slots, setSlots] = useState<BeatSlot[]>(() => [...initial]);
  const [history, setHistory] = useState<BeatSlot[][]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number>(() => {
    const firstOpen = initial.findIndex((s) => s === null);
    return firstOpen !== -1 ? firstOpen : editableSlots[0] ?? 0;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [playBeat, setPlayBeat] = useState<Cursor>(null);
  const [stepCursor, setStepCursor] = useState<Cursor>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [audioUnavailable,setAudioUnavailable] = useState(false);

  const timersRef = useRef<number[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(false);

  soundOnRef.current = soundOn;

  function clearTimers() {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }

  function closeAudio() {
    const ctx = audioCtxRef.current;
    audioCtxRef.current = null;
    if (ctx) {
      void ctx.close().catch(() => {});
    }
  }

  function ensureAudio(): AudioContext | null {
    if (!soundOnRef.current) return null;
    try {
      if (!audioCtxRef.current) {
        const Ctor = getAudioContextCtor();
        if (!Ctor) return null;
        audioCtxRef.current = new Ctor();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }

  function triggerAudio(token: BeatSlot) {
    if (!soundOnRef.current || !token || token === 'rest') return;
    const ctx = ensureAudio();
    if (ctx) synthesizeTap(ctx, token);
  }

  function stopPlayback() {
    clearTimers();
    setIsPlaying(false);
    setPlayBeat(null);
  }

  useEffect(() => {
    if (revealed || !interactive) {
      clearTimers();
      setIsPlaying(false);
      setPlayBeat(null);
      setStepCursor(null);
      setSoundOn(false);
      closeAudio();
    }
  }, [revealed, interactive]);

  useEffect(() => {
    return () => {
      clearTimers();
      closeAudio();
    };
  }, []);

  const displayedSlots: readonly BeatSlot[] = revealed ? solution : slots;
  const showControls = interactive && !revealed;
  const activeCursor: Cursor = revealed ? null : playBeat ?? stepCursor;

  function commitSlot(slotIndex: number, token: BeatToken) {
    if (!showControls || !editableSlots.includes(slotIndex)) return;
    stopPlayback();
    setStepCursor(null);
    setHistory((prev) => [...prev, slots]);
    const nextSlots = slots.map((item, i) => (i === slotIndex ? token : item));
    setSlots(nextSlots);
    const nextOpen = nextSlots.findIndex((item, i) => item === null && editableSlots.includes(i));
    if (nextOpen !== -1) {
      setSelectedSlot(nextOpen);
    } else {
      setSelectedSlot(slotIndex);
    }
    triggerAudio(token);
  }

  function handlePaletteTap(token: BeatToken) {
    const target = editableSlots.includes(selectedSlot)
      ? selectedSlot
      : editableSlots[0] ?? 0;
    commitSlot(target, token);
  }

  function handleSvgPadClick(slotIndex: number) {
    if (!showControls || !editableSlots.includes(slotIndex)) return;
    const current = slots[slotIndex];
    const nextToken =
      current === null
        ? palette[0]
        : palette[(palette.indexOf(current) + 1) % palette.length];
    commitSlot(slotIndex, nextToken);
  }

  function handleUndo() {
    if (!showControls || history.length === 0) return;
    stopPlayback();
    setStepCursor(null);
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSlots(previous);
    const open = previous.findIndex((item, i) => item === null && editableSlots.includes(i));
    if (open !== -1) setSelectedSlot(open);
  }

  function handleReset() {
    if (!showControls) return;
    stopPlayback();
    setStepCursor(null);
    setHistory([]);
    setSlots([...initial]);
    const open = initial.findIndex((item) => item === null);
    setSelectedSlot(open !== -1 ? open : editableSlots[0] ?? 0);
  }

  function handleTogglePlay() {
    if (!showControls) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }
    setStepCursor(null);
    clearTimers();
    setIsPlaying(true);

    const beatMs = Math.round(60_000 / bpm);
    const halfBeatMs = Math.round(beatMs / 2);

    if (soundOnRef.current) {
      ensureAudio();
    }

    for (let i = 0; i < beats; i++) {
      const token = slots[i];
      const startMs = i * beatMs;
      timersRef.current.push(
        window.setTimeout(() => {
          setPlayBeat({ beat: i, sub: 0 });
          triggerAudio(token);
        }, startMs),
      );
      if (token === 'split') {
        timersRef.current.push(
          window.setTimeout(() => {
            setPlayBeat({ beat: i, sub: 1 });
            triggerAudio('split');
          }, startMs + halfBeatMs),
        );
      }
    }

    timersRef.current.push(
      window.setTimeout(() => {
        clearTimers();
        setIsPlaying(false);
        setPlayBeat(null);
      }, beats * beatMs),
    );
  }

  function handleStep() {
    if (!showControls) return;
    stopPlayback();

    let next: Cursor;
    if (!stepCursor) {
      next = { beat: 0, sub: 0 };
    } else if (slots[stepCursor.beat] === 'split' && stepCursor.sub === 0) {
      next = { beat: stepCursor.beat, sub: 1 };
    } else if (stepCursor.beat + 1 < beats) {
      next = { beat: stepCursor.beat + 1, sub: 0 };
    } else {
      next = null;
    }

    setStepCursor(next);
    if (next) {
      triggerAudio(slots[next.beat]);
    }
  }

  function handleToggleSound() {
    if (!showControls) return;
    const next = !soundOn;
    soundOnRef.current = next;
    if (next && !ensureAudio()) {
      soundOnRef.current = false;
      setAudioUnavailable(true);
      return;
    }
    setSoundOn(next);
    if (!next) closeAudio();
  }

  const isAtInitial = slots.every((item, i) => item === initial[i]);
  const patternDescription = describeRhythm(visual, displayedSlots);

  let statusText = patternDescription;
  if (activeCursor) {
    const token = displayedSlots[activeCursor.beat];
    const halfLabel = token === 'split' ? (activeCursor.sub === 1 ? ' &' : ' (1st tap)') : '';
    const tokenLabel = token ? BEAT_META[token].spoken : 'open';
    statusText = `${isPlaying ? 'Playing' : 'Step'} beat ${activeCursor.beat + 1}${halfLabel} of ${beats}: ${tokenLabel}`;
  }

  const padW = beats === 3 ? 96 : 76;
  const padGap = beats === 3 ? 14 : 10;
  const startX = (360 - (beats * padW + (beats - 1) * padGap)) / 2;

  return (
    <div className="jr-rhythm">
      <svg className="jr-rhythm-svg" viewBox="0 0 360 156" role="img" aria-label={patternDescription}>
        <rect width="360" height="156" rx="14" fill="#fbf8ff" />
        <rect x="10" y="8" width="114" height="22" rx="11" fill="#ece4fb" stroke="#c8b6eb" strokeWidth="1.5" />
        <text x="67" y="23" textAnchor="middle" fill="#3a266e" fontSize="11" fontWeight="800">
          {beats} beats · {bpm} BPM
        </text>
        <text x="346" y="23" textAnchor="end" fill="#4f5f78" fontSize="11" fontWeight="800">
          {revealed ? 'Complete bar' : 'Beat sequencer'}
        </text>

        <line x1={startX + 10} y1="90" x2={360 - startX - 10} y2="90" stroke="#d8cef0" strokeWidth="5" strokeLinecap="round" />

        {displayedSlots.map((token, i) => {
          const x = startX + i * (padW + padGap);
          const y = 38;
          const h = 106;
          const isEditable = showControls && editableSlots.includes(i);
          const isSelected = isEditable && selectedSlot === i;
          const isActive = activeCursor?.beat === i;
          const theme = token ? PAD_THEME[token] : null;
          const isAccent = token ? BEAT_META[token].accent : false;

          return (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              onClick={isEditable ? () => handleSvgPadClick(i) : undefined}
              style={isEditable ? { cursor: 'pointer' } : undefined}
            >
              {isActive && (
                <>
                  <rect
                    x="-4"
                    y="-4"
                    width={padW + 8}
                    height={h + 8}
                    rx="16"
                    fill="none"
                    stroke="#0d7a6f"
                    strokeWidth="3.5"
                  />
                  <polygon
                    points={`${padW / 2},-2 ${padW / 2 - 6},-10 ${padW / 2 + 6},-10`}
                    fill="#0d7a6f"
                  />
                </>
              )}

              <rect
                width={padW}
                height={h}
                rx="13"
                fill={theme ? theme.fill : '#ffffff'}
                stroke={isSelected ? '#5532b5' : theme ? theme.stroke : '#5a6d8a'}
                strokeWidth={isSelected ? 3 : isAccent ? 3 : 2}
                strokeDasharray={token && token !== 'rest' ? undefined : '6 4'}
              />

              <rect
                x="7"
                y="7"
                width="22"
                height="18"
                rx="6"
                fill={isActive ? '#0d7a6f' : theme ? theme.badge : '#edf1f7'}
              />
              <text
                x="18"
                y="20"
                textAnchor="middle"
                fill={isActive ? '#ffffff' : '#242b47'}
                fontSize="11"
                fontWeight="900"
              >
                {i + 1}
              </text>

              {isAccent && (
                <g transform={`translate(${padW - 25} 7)`}>
                  <rect width="18" height="18" rx="6" fill="#4d2394" />
                  <text x="9" y="13" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">
                    &gt;
                  </text>
                </g>
              )}

              {!isAccent && isEditable && (
                <text x={padW - 8} y="19" textAnchor="end" fill="#4e3894" fontSize="10" fontWeight="800">
                  {isSelected ? 'Edit' : 'Tap'}
                </text>
              )}

              {token ? (
                <>
                  <PadArtwork
                    token={token}
                    cx={padW / 2}
                    cy={58}
                    activeSub={isActive ? activeCursor.sub : null}
                  />
                  <text
                    x={padW / 2}
                    y={h - 10}
                    textAnchor="middle"
                    fill={theme!.stroke}
                    fontSize="11.5"
                    fontWeight="900"
                  >
                    {BEAT_META[token].label}
                  </text>
                </>
              ) : (
                <>
                  <text x={padW / 2} y="66" textAnchor="middle" fill="#4b5f7d" fontSize="24" fontWeight="900">
                    ?
                  </text>
                  <text x={padW / 2} y={h - 10} textAnchor="middle" fill="#4b5f7d" fontSize="11" fontWeight="800">
                    Open
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>

      {(interactive || revealed) && (
        <output className="jr-rhythm-status" aria-live="polite">
          {statusText}
        </output>
      )}

      {showControls && (
        <div className="jr-rhythm-controls">
          <div className="jr-rhythm-pads" role="group" aria-label="Percussion pads">
            {palette.map((token) => (
              <button
                key={token}
                type="button"
                className="jr-rhythm-pad-btn"
                onClick={() => handlePaletteTap(token)}
              >
                <PadIcon token={token} size={22} />
                <span>{BEAT_META[token].label}</span>
              </button>
            ))}
          </div>
          <div className="jr-rhythm-actions" role="group" aria-label="Rhythm playback and editing">
            <button
              type="button"
              className={isPlaying ? 'jr-rhythm-playing' : undefined}
              aria-pressed={isPlaying}
              onClick={handleTogglePlay}
            >
              {isPlaying ? 'Stop' : 'Play'}
            </button>
            <button type="button" onClick={handleStep}>
              Step
            </button>
            <button type="button" disabled={history.length === 0} onClick={handleUndo}>
              Undo
            </button>
            <button type="button" disabled={isAtInitial && history.length === 0} onClick={handleReset}>
              Reset
            </button>
            <button type="button" disabled={audioUnavailable} aria-pressed={soundOn} onClick={handleToggleSound}>
              {audioUnavailable ? 'Sound unavailable' : soundOn ? 'Sound: On' : 'Sound: Off'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
