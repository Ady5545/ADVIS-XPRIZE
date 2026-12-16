import React from 'react';
import { AlertTriangle, CheckCircle2, Info, LoaderCircle, Volume2, X } from 'lucide-react';

export type ChemistryRequestStatus = 'RESOLVING' | 'READY' | 'FALLBACK' | 'ERROR';

export interface ChemistryRequestNotice {
  query: string;
  status: ChemistryRequestStatus;
  detail: string;
}

export function SpeechCaptionOverlay({ text, visibleText, isSpeaking, reduceMotion, isSpatial }: { text: string; visibleText: string; isSpeaking: boolean; reduceMotion: boolean; isSpatial: boolean }) {
  const body = React.useRef<HTMLParagraphElement>(null);
  React.useLayoutEffect(() => {
    if (isSpeaking && !reduceMotion && body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [visibleText, isSpeaking, reduceMotion]);
  if (!text.trim()) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label="ADVIS spoken response"
      className={`fixed ${isSpatial ? 'bottom-5' : 'bottom-28'} left-1/2 z-[76] w-[min(760px,calc(100vw-2rem))] -translate-x-1/2 pointer-events-none`}
    >
      <span className="sr-only">{text}</span>
      <div aria-hidden="true" className="overflow-hidden rounded-xl border border-cyan-400/25 bg-[var(--advis-surface)] px-4 py-3 shadow-[0_12px_42px_rgba(35,91,133,0.16)] backdrop-blur-xl">
        <div className="mb-1.5 flex items-center gap-2 font-mono text-[9px] font-bold tracking-[0.2em] text-cyan-300">
          <Volume2 size={13} className={isSpeaking && !reduceMotion ? 'animate-pulse' : ''} />
          <span>{isSpeaking ? 'A.D.V.I.S. // LIVE VOICE OUTPUT' : 'A.D.V.I.S. // RESPONSE'}</span>
          {isSpeaking && <span className="ml-auto inline-flex items-center gap-1.5 text-[8px] text-cyan-200/70"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300 motion-safe:animate-pulse" /> SPEAKING</span>}
        </div>
        <p ref={body} className="max-h-28 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-800 [scrollbar-width:thin]">
          {reduceMotion ? text : visibleText}
        </p>
      </div>
    </aside>
  );
}

export function ChemistryRequestIndicator({ notice, onDismiss }: { notice: ChemistryRequestNotice; onDismiss: () => void }) {
  const isError = notice.status === 'ERROR';
  const Icon = notice.status === 'RESOLVING'
    ? LoaderCircle
    : notice.status === 'READY'
      ? CheckCircle2
      : notice.status === 'FALLBACK'
        ? Info
        : AlertTriangle;
  const tone = isError
    ? 'border-red-300 text-red-700'
    : notice.status === 'READY'
      ? 'border-emerald-400/30 text-emerald-200'
      : notice.status === 'FALLBACK'
        ? 'border-amber-400/30 text-amber-200'
        : 'border-cyan-400/30 text-cyan-200';
  const label = notice.status === 'RESOLVING'
    ? 'RESOLVING STRUCTURE'
    : notice.status === 'READY'
      ? 'MOLECULE READY'
      : notice.status === 'FALLBACK'
        ? 'EDUCATIONAL VIEW OPENED'
        : 'STRUCTURE NOT LOADED';

  return (
    <aside
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={`fixed left-4 top-24 z-[78] w-[min(390px,calc(100vw-2rem))] rounded-xl border bg-[var(--advis-surface)] p-3.5 text-slate-800 shadow-[0_12px_42px_rgba(35,91,133,0.16)] backdrop-blur-xl ${tone}`}
    >
      <div className="flex items-center gap-2">
        <Icon size={15} className={notice.status === 'RESOLVING' ? 'animate-spin' : ''} />
        <span className="font-mono text-[10px] font-bold tracking-[0.16em]">CHEMISTRY // {label}</span>
        <button type="button" onClick={onDismiss} aria-label="Dismiss chemistry status" className="ml-auto rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white">
          <X size={13} />
        </button>
      </div>
      <div className="mt-2 break-words text-sm font-semibold text-white">{notice.query}</div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{notice.detail}</p>
    </aside>
  );
}
