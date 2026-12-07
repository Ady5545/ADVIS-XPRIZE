/// <reference lib="webworker" />
/**
 * Runs the ATmega328P emulation off the main thread, on demand. The page posts the parsed program once and then
 * { need: ms } whenever something asks for a time; the worker emulates in 250 ms chunks until it is LOOKAHEAD_MS
 * past the furthest need, posting only the new history of each chunk, then idles. Chunks run one per task so
 * new needs are seen between them. Replacing or closing a program terminates the worker, which cancels the run.
 */
import { createRunner, type AvrBatch } from './avrCore';

let runner: ReturnType<typeof createRunner> | null = null;
let scheduled = false;

const tick = () => {
  scheduled = false;
  if (!runner?.wantsWork()) return;
  const batch: AvrBatch = runner.step();
  (self as unknown as Worker).postMessage(batch, [batch.times.buffer, batch.masks.buffer]);
  schedule();
};
const schedule = () => {
  if (scheduled || !runner?.wantsWork()) return;
  scheduled = true;
  setTimeout(tick, 0);
};

self.onmessage = (event: MessageEvent<{ program?: Uint16Array; need?: number }>) => {
  if (event.data.program) runner = createRunner(event.data.program);
  if (typeof event.data.need === 'number') runner?.need(event.data.need);
  schedule();
};
