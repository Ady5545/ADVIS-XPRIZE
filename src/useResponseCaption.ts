import { useCallback, useEffect, useRef, useState } from 'react';

type Caption = { text: string; visibleText: string; spoken: boolean };
type SpokenCaption = { dispose: () => void; text: string };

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

  const stop = useCallback((keepCaption = true) => {
    const current = active.current;
    const text = current?.text || lastText.current;
    if (current) {
      current.dispose();
      active.current = null;
    }
    setIsSpeaking(false);
    setIsSpeechPending(false);
    setCaption(keepCaption && text.trim() ? { text, visibleText: text, spoken: false } : null);
  }, []);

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
    playRecording,
    stop,
    toggleMuted,
    toggleCaptionsOnly,
  };
}
