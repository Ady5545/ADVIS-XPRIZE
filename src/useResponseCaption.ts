import { useCallback, useEffect, useRef, useState } from 'react';

type Caption = { text: string; visibleText: string; spoken: boolean };
type SpokenCaption = { dispose: () => void; text: string };

const dispatchSpeechEvent = (name: string, detail?: Record<string, number>) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(name, detail ? { detail } : undefined));
};

export function useResponseCaption() {
  const [caption, setCaption] = useState<Caption | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSpeechPending, setIsSpeechPending] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [captionsOnly, setCaptionsOnly] = useState(false);
  const mutedRef = useRef(false);
  const captionsOnlyRef = useRef(false);
  const active = useRef<SpokenCaption | null>(null);
  const lastText = useRef('');

  const cancelSpeechCaption = useCallback(() => {
    if (!active.current) return;
    active.current.dispose();
    active.current = null;
    setIsSpeaking(false);
    setIsSpeechPending(false);
    setCaption(null);
  }, []);

  const showTextCaption = useCallback((text: string) => {
    cancelSpeechCaption();
    lastText.current = text;
    setIsSpeechPending(false);
    setCaption(text.trim() ? { text, visibleText: text, spoken: false } : null);
  }, [cancelSpeechCaption]);

  const trackSpeechCaption = useCallback((utterance: SpeechSynthesisUtterance) => {
    cancelSpeechCaption();
    const text = utterance.text;
    lastText.current = text;
    const characters = Array.from(text);
    let timer: number | undefined;
    let startWatchdog: number | undefined;
    let finishWatchdog: number | undefined;
    let offset = 0;
    let charactersShown = 0;
    let beganAt = 0;
    let settled = false;
    const clearTimer = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const clearWatchdogs = () => {
      if (startWatchdog !== undefined) window.clearTimeout(startWatchdog);
      if (finishWatchdog !== undefined) window.clearTimeout(finishWatchdog);
      startWatchdog = undefined;
      finishWatchdog = undefined;
    };
    const revealTo = (next: number) => {
      if (active.current !== owner || next <= offset) return;
      offset = Math.min(next, text.length);
      setCaption({ text, visibleText: text.slice(0, offset), spoken: true });
    };
    const settle = (keepFullText = false) => {
      if (settled) return;
      settled = true;
      clearTimer();
      clearWatchdogs();
      setIsSpeaking(false);
      setIsSpeechPending(false);
      if (active.current === owner) {
        active.current = null;
        setCaption(keepFullText && text.trim() ? { text, visibleText: text, spoken: false } : null);
      }
      dispatchSpeechEvent('advis-speech-end');
    };
    const start = () => {
      if (active.current !== owner || settled) return;
      if (startWatchdog !== undefined) window.clearTimeout(startWatchdog);
      startWatchdog = undefined;
      setIsSpeaking(true);
      setIsSpeechPending(false);
      dispatchSpeechEvent('advis-speech-start');
      beganAt = performance.now();
      charactersShown = 0;
      const revealCount = (count: number) => {
        const safeCount = Math.min(count, characters.length);
        if (safeCount <= charactersShown) return;
        charactersShown = safeCount;
        revealTo(characters.slice(0, safeCount).join('').length);
      };
      revealCount(1);
      timer = window.setInterval(() => {
        const elapsed = performance.now() - beganAt - 400;
        const count = Math.min(characters.length, 1 + Math.floor(Math.max(0, elapsed) * 0.014 * utterance.rate));
        revealCount(count);
        if (count >= characters.length) clearTimer();
      }, 60);
      // Native speech can stall after start without emitting end/error. Keep the
      // transcript available and release the speaking state if that happens.
      const expectedMs = Math.max(8000, (characters.length / (14 * Math.max(0.5, utterance.rate))) * 1000 + 12000);
      finishWatchdog = window.setTimeout(() => {
        if (active.current !== owner || settled) return;
        try { window.speechSynthesis?.cancel(); } catch { /* browser may have already ended */ }
        settle(true);
      }, expectedMs);
    };
    const boundary = (event: SpeechSynthesisEvent) => {
      if (active.current !== owner || settled) return;
      if (event.name && event.name !== 'word') return;
      if (!Number.isInteger(event.charIndex) || event.charIndex < 0 || event.charIndex >= text.length) return;
      clearTimer();
      const length = event.charLength || (text.slice(event.charIndex).match(/^\S+/u)?.[0].length ?? 1);
      revealTo(event.charIndex + length);
      dispatchSpeechEvent('advis-speech-boundary', {
        charIndex: event.charIndex,
        length,
        textLength: text.length,
      });
    };
    const finish = () => settle();
    const error = () => settle(true);
    const owner: SpokenCaption = {
      text,
      dispose: () => {
        clearTimer();
        clearWatchdogs();
        utterance.removeEventListener('start', start);
        utterance.removeEventListener('boundary', boundary);
        utterance.removeEventListener('end', finish);
        utterance.removeEventListener('error', error);
      },
    };
    active.current = owner;
    setIsSpeechPending(true);
    setCaption({ text, visibleText: '', spoken: true });
    utterance.addEventListener('start', start, { once: true });
    utterance.addEventListener('boundary', boundary);
    utterance.addEventListener('end', finish);
    utterance.addEventListener('error', error);
    startWatchdog = window.setTimeout(() => {
      if (active.current !== owner || settled) return;
      try { window.speechSynthesis?.cancel(); } catch { /* no synthesis available */ }
      settle(true);
    }, 6000);
    return { finish: () => settle(), isCurrent: () => active.current === owner };
  }, [cancelSpeechCaption]);

  const stop = useCallback((keepCaption = true) => {
    const current = active.current;
    const text = current?.text || lastText.current;
    if (current) {
      current.dispose();
      active.current = null;
    }
    const synthesis = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    const hadSpeech = Boolean(current) || Boolean(synthesis?.speaking || synthesis?.pending);
    try { synthesis?.cancel(); } catch { /* ignore browser teardown errors */ }
    setIsSpeaking(false);
    setIsSpeechPending(false);
    setCaption(keepCaption && text.trim() ? { text, visibleText: text, spoken: false } : null);
    if (hadSpeech) dispatchSpeechEvent('advis-speech-end');
  }, []);

  const speak = useCallback((utterance: SpeechSynthesisUtterance) => {
    lastText.current = utterance.text;
    if (mutedRef.current || captionsOnlyRef.current || typeof window === 'undefined' || !window.speechSynthesis) {
      showTextCaption(utterance.text);
      return null;
    }
    stop(false);
    const tracking = trackSpeechCaption(utterance);
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      tracking?.finish();
      showTextCaption(utterance.text);
    }
    return tracking;
  }, [showTextCaption, stop, trackSpeechCaption]);

  const playRecording = useCallback((source: string, text: string) => {
    stop(false);
    lastText.current = text;
    if (mutedRef.current || captionsOnlyRef.current || typeof Audio === 'undefined') {
      showTextCaption(text);
      return;
    }

    const recording = new Audio(source);
    const finish = (keepCaption = false) => {
      if (active.current === owner) stop(keepCaption);
    };
    const watchdog = window.setTimeout(() => finish(true), 8000);
    const owner: SpokenCaption = {
      text,
      dispose: () => {
        window.clearTimeout(watchdog);
        recording.onplaying = null;
        recording.onended = null;
        recording.onerror = null;
        recording.pause();
      },
    };
    active.current = owner;
    setIsSpeechPending(true);
    recording.onplaying = () => {
      if (active.current !== owner) return;
      window.clearTimeout(watchdog);
      setIsSpeechPending(false);
      setIsSpeaking(true);
      setCaption({ text, visibleText: text, spoken: true });
    };
    recording.onended = () => finish();
    recording.onerror = () => finish(true);
    void recording.play().catch(() => finish(true));
  }, [showTextCaption, stop]);

  const toggleMuted = useCallback(() => {
    const next = !isMuted;
    mutedRef.current = next;
    setIsMuted(next);
    if (next) stop(true);
  }, [isMuted, stop]);

  const toggleCaptionsOnly = useCallback(() => {
    const next = !captionsOnly;
    captionsOnlyRef.current = next;
    setCaptionsOnly(next);
    if (next) {
      stop(true);
      if (!active.current && lastText.current) {
        setCaption({ text: lastText.current, visibleText: lastText.current, spoken: false });
      }
    }
  }, [captionsOnly, stop]);

  useEffect(() => () => {
    active.current?.dispose();
    active.current = null;
  }, []);

  useEffect(() => {
    if (!caption || caption.spoken) return;
    const timer = window.setTimeout(() => {
      setCaption(current => current === caption ? null : current);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [caption]);

  return {
    caption,
    isSpeaking,
    isSpeechPending,
    isMuted,
    captionsOnly,
    showTextCaption,
    speak,
    playRecording,
    stop,
    toggleMuted,
    toggleCaptionsOnly,
  };
}
