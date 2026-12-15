import React, { useEffect, useRef } from 'react';
import { SystemState } from './App';

export function Background({ active, systemState, themeColor = '#a05243' }: { active: boolean; systemState: SystemState; themeColor?: string }) {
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

      // 1. Warm metallic canvas with a restrained rose-gold atmosphere.
      ctx.fillStyle = '#493a36';
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Radial Gradient with Soft Lighting Center
      const bgGrad = ctx.createRadialGradient(
        w / 2, h * 0.45, h * 0.05,
        w / 2, h * 0.5, Math.max(w, h) * 0.85
      );
      if (systemState === 'ERROR') {
        bgGrad.addColorStop(0, 'rgba(150, 38, 73, 0.46)');
        bgGrad.addColorStop(0.5, 'rgba(91, 45, 60, 0.86)');
        bgGrad.addColorStop(1, '#493a36');
      } else {
        bgGrad.addColorStop(0, 'rgba(239, 181, 148, 0.32)'); // Champagne-copper focal glow
        bgGrad.addColorStop(0.34, 'rgba(181, 116, 93, 0.42)');
        bgGrad.addColorStop(0.68, 'rgba(108, 75, 64, 0.62)');
        bgGrad.addColorStop(1, '#493a36');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 3. Faint Scientific Precision Coordinate Grid
      const gridSize = 48;
      ctx.lineWidth = 1;
      ctx.strokeStyle = systemState === 'ERROR' 
        ? 'rgba(239, 68, 68, 0.025)' 
        : 'rgba(205, 143, 117, 0.12)'; // Faint rose-gold grid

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
        : 'rgba(246, 194, 166, 0.22)';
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

      // 4. Sparse rose-gold energy points — luminous, not noisy.
      ctx.fillStyle = systemState === 'ERROR' 
        ? 'rgba(255, 91, 117, 0.3)' 
        : 'rgba(246, 194, 166, 0.72)';
      ctx.shadowBlur = systemState === 'ERROR' ? 0 : 10;
      ctx.shadowColor = 'rgba(205, 143, 117, 0.65)';
      for (let i = 0; i < 8; i++) {
        const px = (Math.sin(time * 0.4 + i * 1.5) * 0.45 + 0.5) * w;
        const py = (Math.cos(time * 0.3 + i * 2.1) * 0.45 + 0.5) * h;
        const pr = 1.0 + (Math.sin(time + i) * 0.4);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 5. Soft warm vignette preserves contrast around the illuminated Core.
      const vignette = ctx.createRadialGradient(
        w / 2, h / 2, h * 0.35,
        w / 2, h / 2, Math.max(w, h) * 0.75
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(50, 29, 24, 0.12)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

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
