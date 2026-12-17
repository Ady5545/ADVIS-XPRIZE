type Question = {reply?: string};
const eventName = 'advis:quark-experiment';

export function askExperiment(text: string) {
  if (!/\b(experiments?|hypothesis|results?|run|inputs?|outputs?|baseline|gear ratio|carrier speed|valve lift)\b/i.test(text)) return null;
  const detail: Question = {};
  window.dispatchEvent(new CustomEvent(eventName, {detail}));
  return detail.reply ?? 'Open Innovation Lab to explore how gear tooth counts and input speed affect carrier speed. The model assumes ideal gearing. No experiment result is currently available.';
}

export function listenForExperiment(report: () => string) {
  function answer(event: Event) {
    const detail = (event as CustomEvent<Question>).detail;
    if (detail) detail.reply = report();
  }
  window.addEventListener(eventName, answer);
  return () => window.removeEventListener(eventName, answer);
}
