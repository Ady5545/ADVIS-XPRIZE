/** Records the explainer's live diagram and caption into a video file, entirely on the device. */
const WIDTH = 960;
const HEIGHT = 640;
const CAPTION_HEIGHT = 110;
const FRAMES = 80;
const FRAME_MS = 125;

export const canRecordVideo = () => typeof MediaRecorder !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype;

/** An SVG drawn as an image cannot see page CSS, so theme variables are replaced with their values. */
async function asImage(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const { width, height } = svg.viewBox.baseVal;
  copy.setAttribute('width', String(width * 3));
  copy.setAttribute('height', String(height * 3));
  const styles = getComputedStyle(svg);
  const source = new XMLSerializer().serializeToString(copy)
    .replace(/var\((--[\w-]+)\)/g, (_, name) => styles.getPropertyValue(name).trim());
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  await image.decode();
  return image;
}

function drawCaption(context: CanvasRenderingContext2D, text: string) {
  context.font = '22px sans-serif';
  let line = '';
  let y = HEIGHT - CAPTION_HEIGHT + 34;
  for (const word of text.split(' ')) {
    if (line && context.measureText(`${line} ${word}`).width > WIDTH - 60) {
      context.fillText(line, 30, y);
      line = word;
      y += 30;
    } else line = line ? `${line} ${word}` : word;
  }
  context.fillText(line, 30, y);
}

/**
 * Calls seek(fraction) for each frame, then draws the diagrams and caption found in `stage`.
 * The video has captions but no sound: browsers cannot capture speech synthesis.
 */
export async function recordVideo(stage: HTMLElement, seek: (fraction: number) => void): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d')!;
  const styles = getComputedStyle(stage);
  const background = styles.getPropertyValue('--advis-canvas').trim() || '#0b0c10';
  const foreground = styles.getPropertyValue('--advis-text').trim() || '#f3f4f7';
  const type = ['video/webm', 'video/mp4'].find((candidate) => MediaRecorder.isTypeSupported(candidate));
  const recorder = new MediaRecorder(canvas.captureStream(30), type ? { mimeType: type } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  const stopped = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
  const nextPaint = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  recorder.start();
  try {
    for (let frame = 0; frame <= FRAMES; frame++) {
      if (!stage.isConnected) throw new Error('Recording stopped because the explainer was closed.');
      const started = performance.now();
      seek(frame / FRAMES);
      await nextPaint();
      const images = await Promise.all(Array.from(stage.querySelectorAll<SVGSVGElement>('svg[role="img"]'), asImage));
      context.fillStyle = background;
      context.fillRect(0, 0, WIDTH, HEIGHT);
      const slot = WIDTH / images.length;
      images.forEach((image, i) => {
        const scale = Math.min(slot / image.width, (HEIGHT - CAPTION_HEIGHT) / image.height);
        context.drawImage(image, i * slot + (slot - image.width * scale) / 2, (HEIGHT - CAPTION_HEIGHT - image.height * scale) / 2, image.width * scale, image.height * scale);
      });
      context.fillStyle = foreground;
      drawCaption(context, stage.querySelector('[data-caption]')?.textContent ?? '');
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, FRAME_MS - (performance.now() - started))));
    }
  } finally {
    recorder.stop();
  }
  await stopped;
  return new Blob(chunks, { type: recorder.mimeType });
}
