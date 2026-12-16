import { useCallback, useEffect, useRef, useState } from 'react';

type Caption = { text: string; visibleText: string; spoken: boolean };
type SpokenCaption = { dispose: () => void };

export function useResponseCaption() {
  const [caption, setCaption] = useState<Caption | null>(null);
  const active = useRef<SpokenCaption | null>(null);

  const cancelSpeechCaption = useCallback(() => {
    if (!active.current) return;
    active.current.dispose();
    active.current = null;
    setCaption(null);
  }, []);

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

  const showTextCaption = useCallback((text: string) => {
    cancelSpeechCaption();
    setCaption(text.trim() ? { text, visibleText: text, spoken: false } : null);
  }, [cancelSpeechCaption]);

  const trackSpeechCaption = useCallback((utterance: SpeechSynthesisUtterance) => {
    cancelSpeechCaption();
    setCaption(null);
    const text = utterance.text;
    const characters = Array.from(text);
    let timer: number | undefined;
    let offset = 0;
    const clearTimer = () => window.clearInterval(timer);
    const revealTo = (next: number) => {
      if (active.current !== owner || next <= offset) return;
      offset = Math.min(next, text.length);
      setCaption({ text, visibleText: text.slice(0, offset), spoken: true });
    };
    const start = () => {
      if (active.current !== owner) return;
      revealTo(characters[0]?.length ?? 0);
      let charactersShown = 1;
      // Some installed voices never emit word boundaries. Approximate only the
      // reveal in that case; the actual end event still owns dismissal.
      const beganAt = performance.now();
      timer = window.setInterval(() => {
        const elapsed = performance.now() - beganAt - 450;
        const count = Math.min(characters.length, 1 + Math.floor(Math.max(0, elapsed) * 0.015 * utterance.rate));
        if (count > charactersShown) {
          charactersShown = count;
          revealTo(characters.slice(0, count).join('').length);
        }
        if (count === characters.length) clearTimer();
      }, 60);
    };
    const boundary = (event: SpeechSynthesisEvent) => {
      if (event.name && event.name !== 'word') return;
      if (!Number.isInteger(event.charIndex) || event.charIndex < 0 || event.charIndex >= text.length) return;
      clearTimer();
      const length = event.charLength || (text.slice(event.charIndex).match(/^\S+/u)?.[0].length ?? 1);
      revealTo(event.charIndex + length);
    };
    const finish = () => {
      if (active.current === owner) cancelSpeechCaption();
    };
    const owner: SpokenCaption = {
      dispose: () => {
        clearTimer();
        utterance.removeEventListener('start', start);
        utterance.removeEventListener('boundary', boundary);
        utterance.removeEventListener('end', finish);
        utterance.removeEventListener('error', finish);
      },
    };
    active.current = owner;
    utterance.addEventListener('start', start, { once: true });
    utterance.addEventListener('boundary', boundary);
    utterance.addEventListener('end', finish);
    utterance.addEventListener('error', finish);
    return { finish, isCurrent: () => active.current === owner };
  }, [cancelSpeechCaption]);

  return { caption, showTextCaption, trackSpeechCaption, cancelSpeechCaption };
}
