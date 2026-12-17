const eventName = 'advis:bench-guide';
type Request = { text: string; reply: string | null };

export function askBench(text: string): string | null {
  const detail: Request = { text, reply: null };
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
  return detail.reply;
}

export function listenForBenchQuestions(answer: (text: string) => string | null) {
  function handle(event: Event) {
    const detail = (event as CustomEvent<Request>).detail;
    if (typeof detail?.text === 'string' && detail.reply === null) detail.reply = answer(detail.text);
  }
  window.addEventListener(eventName, handle);
  return () => window.removeEventListener(eventName, handle);
}
