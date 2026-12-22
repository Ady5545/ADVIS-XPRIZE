import { useEffect, useRef } from 'react';
import type { SystemState } from './App';

export function Background({ active, systemState, dashboard = false }: { active: boolean; systemState: SystemState; dashboard?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lights = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLDivElement>(null);
  const error = systemState === 'ERROR';
  const drafting = dashboard && !error;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // The gradients and grid change only on resize or entry/exit of error mode.
    const draw = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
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
      if (error) {
        bgGrad.addColorStop(0, 'rgba(110, 0, 35, 0.46)');
        bgGrad.addColorStop(0.5, 'rgba(35, 8, 17, 0.92)');
        bgGrad.addColorStop(1, '#a9cce5');
      } else if (drafting) {
        bgGrad.addColorStop(0, '#dceefa');
        bgGrad.addColorStop(.38, '#f1f7fb');
        bgGrad.addColorStop(1, '#c5dced');
      } else {
        bgGrad.addColorStop(0, 'rgba(47, 160, 225, 0.22)'); // Cyan focal glow
        bgGrad.addColorStop(0.34, 'rgba(91, 186, 233, 0.34)');
        bgGrad.addColorStop(0.68, 'rgba(172, 207, 231, 0.70)');
        bgGrad.addColorStop(1, '#a9cce5');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (drafting) {
        // Same upper-left key as the planets. Paint once, behind the grid.
        const daylight = ctx.createLinearGradient(0, 0, w * .74, h);
        daylight.addColorStop(0, 'rgba(255,253,245,.52)');
        daylight.addColorStop(.55, 'rgba(245,251,255,0)');
        daylight.addColorStop(1, 'rgba(79,139,179,.17)');
        ctx.fillStyle = daylight;
        ctx.fillRect(0, 0, w, h);

        // A small deterministic dust field adds depth without another clock,
        // canvas, or per-frame paint. Keep it sparse and behind the scene.
        for (let i = 0; i < 46; i++) {
          const seed = (i * 137.508) % 360;
          const x = ((seed * 0.61803398875) % 100) / 100 * w;
          const y = ((i * 61.803398875 + 17) % 100) / 100 * h;
          const radius = 0.45 + (i % 4) * 0.18;
          const alpha = 0.10 + (i % 5) * 0.025;
          ctx.beginPath();
          ctx.fillStyle = `rgba(70, 130, 169, ${alpha})`;
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Soft localized light pools keep the atmosphere dimensional while
        // leaving the white center and existing drafting grid legible.
        for (const [x, y, radius, color] of [
          [w * .5, h * .46, Math.min(w, h) * .25, 'rgba(123, 205, 243, .11)'],
          [w * .22, h * .42, Math.min(w, h) * .18, 'rgba(255, 255, 255, .12)'],
          [w * .78, h * .42, Math.min(w, h) * .18, 'rgba(255, 255, 255, .10)'],
        ] as const) {
          const pool = ctx.createRadialGradient(x, y, 0, x, y, radius);
          pool.addColorStop(0, color);
          pool.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = pool;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }

        // Fine ice filaments frame the drafting field at its outer edges.
        // They are fixed, low-contrast strokes rather than landscape scenery.
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(0, h * (.105 + i * .018));
          ctx.bezierCurveTo(w * .055, h * (.075 + i * .024), w * .105, h * (.025 + i * .019), w * (.19 + i * .012), h * (.012 + i * .018));
          ctx.strokeStyle = `rgba(255, 255, 255, ${.48 - i * .055})`;
          ctx.lineWidth = i === 0 ? 1.45 : .8;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(w * (.54 + i * .025), h);
          ctx.bezierCurveTo(w * (.70 + i * .022), h * (.955 - i * .006), w * (.80 + i * .018), h * (.89 - i * .012), w, h * (.82 - i * .016));
          ctx.strokeStyle = `rgba(255, 255, 255, ${.23 - i * .035})`;
          ctx.lineWidth = i === 0 ? 1.2 : .7;
          ctx.stroke();
        }
      }

      if (!error && !drafting) {
        const aperture = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) * 0.38);
        aperture.addColorStop(0, 'rgba(55, 157, 216, 0.20)');
        aperture.addColorStop(0.60, 'rgba(85, 183, 232, 0.10)');
        aperture.addColorStop(1, 'rgba(57, 170, 224, 0)');
        ctx.fillStyle = aperture;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Faint Scientific Precision Coordinate Grid
      const gridSize = drafting ? 64 : 46;
      ctx.lineWidth = 1;
      ctx.strokeStyle = error
        ? 'rgba(239, 68, 68, 0.025)' 
        : drafting ? 'rgba(39, 80, 110, .045)' : 'rgba(239, 251, 255, 0.27)'; // Very faint cyan-slate grid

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
      ctx.strokeStyle = error
        ? 'rgba(239, 68, 68, 0.06)' 
        : drafting ? 'rgba(39, 80, 110, .16)' : 'rgba(246, 254, 255, 0.64)';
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

      // 4. Frosted edge lighting preserves contrast around the illuminated Core.
      const vignette = ctx.createRadialGradient(
        w / 2, h / 2, h * 0.35,
        w / 2, h / 2, Math.max(w, h) * 0.75
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(223, 243, 255, 0.44)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    };
    window.addEventListener('resize', draw);
    draw();
    return () => window.removeEventListener('resize', draw);
  }, [error, drafting]);

  // Animate only the small light sprites. Compositor keyframes preserve the
  // original independent paths without painting a full-screen canvas per frame.
  useEffect(() => {
    if (!lights.current) return;
    const period = 2*Math.PI / .009 * 1000;
    const animations = Array.from(lights.current.children, (light, i) => {
      const path = Array.from({ length: 241 }, (_, step) => {
        const time = step * 20*Math.PI / 240;
        const x = 50 + 45*Math.sin(time*.4 + i*1.5);
        const y = 50 + 45*Math.cos(time*.3 + i*2.1);
        const size = 1 + .4*Math.sin(time + i);
        return { transform: `translate3d(${x}vw,${y}vh,0) scale(${size})` };
      });
      return light.animate(path, { duration: period, iterations: Infinity });
    });
    return () => animations.forEach(animation => animation.cancel());
  }, []);

  // A handful of compositor-only motes drift slowly through the dashboard.
  // This shares the component lifecycle and pauses with hidden/reduced-motion
  // states; no canvas repaint or JavaScript animation loop is added.
  useEffect(() => {
    const layer = dust.current;
    if (!layer) return;
    const animations = Array.from(layer.children, (node, i) => {
      const x = (i * 37 + 11) % 94 + 3;
      const y = (i * 53 + 19) % 88 + 6;
      const dx = (i % 2 ? 1 : -1) * (1.1 + (i % 3) * .55);
      const dy = (i % 3 ? -1 : 1) * (.8 + (i % 4) * .32);
      return (node as HTMLElement).animate([
        { transform: `translate3d(${x}vw,${y}vh,0) scale(.8)`, opacity: .31 },
        { transform: `translate3d(${x + dx}vw,${y + dy}vh,0) scale(1.08)`, opacity: .72 },
        { transform: `translate3d(${x + dx * 2}vw,${y + dy * 2}vh,0) scale(.84)`, opacity: .38 },
      ], { duration: 33000 + i * 2100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -i * 1700 });
    });
    const sync = () => {
      const shouldRun = active && dashboard && !error && !document.hidden &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const animation of animations) shouldRun ? animation.play() : animation.pause();
    };
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      document.removeEventListener('visibilitychange', sync);
      animations.forEach(animation => animation.cancel());
    };
  }, [active, dashboard, error]);

  useEffect(() => {
    lights.current?.getAnimations({ subtree: true }).forEach(animation => {
      if (active && !drafting) animation.play();
      else animation.pause();
    });
  }, [active, drafting]);

  return <>
    <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
    <div ref={lights} hidden={drafting} aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="absolute left-0 top-0 h-0.5 w-0.5 rounded-full"
          style={{ background: error ? '#ff5b754d' : '#f6fefff2', boxShadow: error ? 'none' : '0 0 10px #1eafec80' }} />
      ))}
    </div>
    {dashboard && <div ref={dust} aria-hidden="true" className="dashboard-dust absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 14 }, (_, i) => <span key={i} className="dashboard-dust-mote"
        style={{ width: `${1.45 + (i % 3) * .45}px`, height: `${1.45 + (i % 3) * .45}px` }} />)}
    </div>}
  </>;
}
