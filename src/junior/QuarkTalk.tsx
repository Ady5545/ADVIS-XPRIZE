import { useEffect, useRef, useState } from 'react';

type LocalRecognition = {
  processLocally: boolean;
  lang: string;
  start(): void;
  abort(): void;
  onresult: ((event: {results: ArrayLike<ArrayLike<{transcript: string}>>}) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type RecognitionClass = {
  new(): LocalRecognition;
  available?(options: {langs: string[]; processLocally: true}): Promise<string>;
};

export function QuarkTalk({hint, explanation, describe, speak}: {
  hint?: string;
  explanation?: string;
  describe: string;
  speak?: (text: string) => void;
}) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const container = useRef<HTMLDetailsElement>(null);
  const active = useRef<LocalRecognition | null>(null);
  const Recognition = (window as Window & {SpeechRecognition?: RecognitionClass}).SpeechRecognition;

  useEffect(() => {
    return () => {
      if (!active.current) return;
      active.current.onresult = active.current.onend = active.current.onerror = null;
      active.current.abort();
    };
  }, [Recognition]);

  async function listen() {
    if (!Recognition?.available || active.current || listening) return;
    setListening(true);
    try {
      if (await Recognition.available({langs:['en-US'], processLocally:true}) !== 'available') {
        setNotice('On-device English recognition is unavailable. You can type your question.');
        setListening(false);
        return;
      }
    } catch {
      setNotice('The microphone is unavailable. You can type your question.');
      setListening(false);
      return;
    }
    if (!container.current?.isConnected || !container.current.open) { setListening(false); return; }
    const mic = new Recognition();
    mic.processLocally = true;
    mic.lang = 'en-US';
    mic.onresult = event => setQuestion((event.results[0]?.[0]?.transcript ?? '').slice(0, 240));
    mic.onend = () => { active.current = null; setListening(false); };
    mic.onerror = () => setNotice('Quark couldn’t hear you. You can type your question.');
    try {
      active.current = mic;
      setNotice('');
      mic.start();
      setListening(true);
    } catch {
      active.current = null;
      setNotice('The microphone is unavailable. You can type your question.');
    }
  }

  function reply(text: string) {
    if (/\b(hint|clue|stuck|help)\b/i.test(text)) return hint ?? describe;
    if (/\b(why|explain|answer)\b/i.test(text)) return explanation ?? hint ?? describe;
    if (/\b(what|where|next|start|play)\b/i.test(text)) return describe;
    if (/^(hello|hi|hey)(\b|$)/i.test(text)) return 'Hi! I’m Quark. Ask me for a clue or what to do next.';
    return 'Try asking “Can I have a clue?” or “What do I do next?”';
  }

  return <details ref={container} className="jr-quark-talk">
    <summary>Talk to Quark</summary>
    <form onSubmit={event => {
      event.preventDefault();
      if (!question.trim() || listening) return;
      setAnswer(reply(question.trim()));
      setQuestion('');
    }}>
      <label>Ask about this activity
        <input value={question} onChange={event => setQuestion(event.target.value)} maxLength={240} placeholder="Can I have a clue?" />
      </label>
      {Recognition?.available && <button type="button" className="jr-secondary" onClick={listen} disabled={listening}>{listening ? 'Listening…' : 'Use microphone'}</button>}
      <button className="jr-primary" disabled={!question.trim() || listening}>Ask</button>
    </form>
    <div role="status">{notice || answer}</div>
    {answer && speak && <button type="button" className="jr-secondary" onClick={() => speak(answer)}>Read reply aloud</button>}
  </details>;
}
