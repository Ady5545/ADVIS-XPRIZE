import React, { useEffect, useRef } from 'react';
import { SystemState } from './App';

export function Background({ active, systemState, themeColor = '#006e92' }: { active: boolean; systemState: SystemState; themeColor?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const phase = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const draw = () => {
      if (active) phase.current += 0.0015;
      const time = phase.current;
      const w = canvas.width;
      const h = canvas.height;

      // 1. Pale ice-blue canvas with cyan illumination.
      ctx.fillStyle = '#b0d0e6';
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Radial Gradient with Soft Lighting Center
      const bgGrad = ctx.createRadialGradient(
        w / 2, h * 0.45, h * 0.05,
        w / 2, h * 0.5, Math.max(w, h) * 0.85
      );
      if (systemState === 'ERROR') {
        bgGrad.addColorStop(0, 'rgba(110, 0, 35, 0.46)');
        bgGrad.addColorStop(0.5, 'rgba(35, 8, 17, 0.92)');
        bgGrad.addColorStop(1, '#a9cce5');
      } else {
        bgGrad.addColorStop(0, 'rgba(47, 160, 225, 0.22)'); // Cyan focal glow
        bgGrad.addColorStop(0.34, 'rgba(91, 186, 233, 0.34)');
        bgGrad.addColorStop(0.68, 'rgba(172, 207, 231, 0.70)');
        bgGrad.addColorStop(1, '#a9cce5');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (systemState !== 'ERROR') {
        const aperture = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) * 0.38);
        aperture.addColorStop(0, 'rgba(55, 157, 216, 0.20)');
        aperture.addColorStop(0.60, 'rgba(85, 183, 232, 0.10)');
        aperture.addColorStop(1, 'rgba(57, 170, 224, 0)');
        ctx.fillStyle = aperture;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Faint Scientific Precision Coordinate Grid
      const gridSize = 46;
      ctx.lineWidth = 1;
      ctx.strokeStyle = systemState === 'ERROR' 
        ? 'rgba(239, 68, 68, 0.025)' 
        : 'rgba(239, 251, 255, 0.27)'; // Very faint cyan-slate grid

      ctx.beginPath();
      for (let x = 0; x < w; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Major Grid Intersections & Tick Crosshairs (every 4 cells)
      const majorGrid = gridSize * 4;
      ctx.strokeStyle = systemState === 'ERROR' 
        ? 'rgba(239, 68, 68, 0.06)' 
        : 'rgba(246, 254, 255, 0.64)';
      ctx.lineWidth = 1;

      for (let x = majorGrid; x < w; x += majorGrid) {
        for (let y = majorGrid; y < h; y += majorGrid) {
          const crossSize = 3;
          ctx.beginPath();
          ctx.moveTo(x - crossSize, y);
          ctx.lineTo(x + crossSize, y);
          ctx.moveTo(x, y - crossSize);
          ctx.lineTo(x, y + crossSize);
          ctx.stroke();
        }
      }

      // 4. Sparse white-cyan energy points — luminous, not noisy.
      ctx.fillStyle = systemState === 'ERROR' 
        ? 'rgba(255, 91, 117, 0.3)' 
        : 'rgba(246, 254, 255, 0.95)';
      ctx.shadowBlur = systemState === 'ERROR' ? 0 : 10;
      ctx.shadowColor = 'rgba(30, 175, 236, 0.50)';
      for (let i = 0; i < 8; i++) {
        const px = (Math.sin(time * 0.4 + i * 1.5) * 0.45 + 0.5) * w;
        const py = (Math.cos(time * 0.3 + i * 2.1) * 0.45 + 0.5) * h;
        const pr = 1.0 + (Math.sin(time + i) * 0.4);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 5. Frosted edge lighting preserves contrast around the illuminated Core.
      const vignette = ctx.createRadialGradient(
        w / 2, h / 2, h * 0.35,
        w / 2, h / 2, Math.max(w, h) * 0.75
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(223, 243, 255, 0.44)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // A soft icy aperture behind the existing sidebar mirrors the reference,
      // retaining readable dark text without adding a separate opaque panel.
      if (w >= 1024 && systemState !== 'ERROR') {
        const sideLight = ctx.createLinearGradient(0, 0, Math.min(w * 0.24, 320), 0);
        sideLight.addColorStop(0, 'rgba(238, 249, 255, 0.66)');
        sideLight.addColorStop(1, 'rgba(238, 249, 255, 0)');
        ctx.fillStyle = sideLight;
        ctx.fillRect(0, 0, Math.min(w * 0.24, 320), h);
      }

      if (active) animationId = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (!active) draw();
    };
    window.addEventListener('resize', onResize);
    draw();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animationId);
    };
  }, [active, systemState, themeColor]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none"
    />
  );
}
