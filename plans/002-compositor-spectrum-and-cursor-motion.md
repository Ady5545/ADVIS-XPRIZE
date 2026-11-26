# 002 — Move AudioSpectrumBar & HolographicCursor to compositor transforms

- **Status**: TODO
- **Commit**: `867d7b5`
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 files, small (~30 lines changed)

## Problem

Two high-frequency visualizers animate layout properties paired with `transition-all`:

1. `src/AudioSpectrumBar.tsx:49-58` updates `jitter` every 50ms (`20 Hz`) and animates CSS `height` percentage with `transition-all duration-75` across 32 bars:

```tsx
/* src/AudioSpectrumBar.tsx:49-58 — current */
return (
  <div 
    key={i} 
    className={`w-1 rounded-full transition-all duration-75 ${getGradientColor(i, barsCount)}`}
    style={{ 
      height: `${Math.max(8, heightPercent)}%`,
      opacity: Math.min(1, heightMultiplier + 0.2)
    }}
  />
);
```

2. `src/HolographicCursor.tsx:274-282, 323-336` animates layout `left` and `top` via `transition-all duration-75` / `transition-all duration-150` while updating `position` on every hand-tracking frame:

```tsx
/* src/HolographicCursor.tsx:275-281 — current */
<div 
  className="absolute transition-all duration-75"
  style={{
    left: position.x,
    top: position.y,
    transform: 'translate(-50%, -50%)'
  }}
>
```

```tsx
/* src/HolographicCursor.tsx:323-336 — current */
<div 
  className={`absolute rounded-full flex items-center justify-center transition-all duration-150
    ${isScrolling ? 'bg-indigo-400/60 scale-125 border border-indigo-200' : 'bg-cyan-300'}
    ${isTrackingState ? 'bg-cyan-500/30 scale-75 border border-cyan-400/20' : ''}
    ${isHoverState ? 'scale-110 shadow-[0_0_20px_5px_rgba(34,211,238,0.7)]' : ''}
    ${isSelectState ? 'scale-75 bg-white shadow-[0_0_25px_10px_rgba(255,255,255,0.95)]' : 'shadow-[0_0_12px_3px_rgba(6,182,212,0.6)]'}
  `}
  style={{
    left: position.x,
    top: position.y,
    width: isTrackingState ? 8 : 10,
    height: isTrackingState ? 8 : 10,
    transform: 'translate(-50%, -50%)'
  }}
/>
```

Animating `height`, `width`, `left`, and `top` with `transition-all` triggers layout and paint work on every tick and introduces rubber-band lag behind hand tracking.

## Target

1. `AudioSpectrumBar.tsx`: Keep bar layout `h-full` fixed, scale vertically via `transform: scaleY(${scaleY})` from `origin-bottom`, and narrow transition to `transition-[transform,opacity] duration-75 ease-out`.
2. `HolographicCursor.tsx`: Position both the hover progress ring and primary cursor core at `left: 0, top: 0` with `transform: translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)` (nested inner element handles state `scale-*` transitions), removing `transition-all` and layout `left`/`top`/`width`/`height` transitions.

## Repo conventions to follow

- Shared property-tier rules: `.agent/skills/AnimForge/references/motion-policy.md` ("Property and rendering budget" — default to `transform` and `opacity`; never use `transition: all`).
- Compositor transform convention in this repo: `src/advisMotion.css:83, 108` uses `translate3d(...)` for GPU-friendly translations.

## Steps

1. Edit `src/AudioSpectrumBar.tsx:46-58`:
   - Compute `const scaleY = Math.max(0.08, Math.min(1, heightMultiplier));`.
   - Set `className={`h-full w-1 origin-bottom rounded-full transition-[transform,opacity] duration-75 ease-out ${getGradientColor(i, barsCount)}`}`.
   - Set `style={{ transform: `scaleY(${scaleY})`, opacity: Math.min(1, heightMultiplier + 0.2) }}`.
2. Edit `src/HolographicCursor.tsx:274-282`:
   - Remove `transition-all duration-75`; position via `left: 0, top: 0, transform: `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)``.
3. Edit `src/HolographicCursor.tsx:306-319` (`isSelectState` halo):
   - Use `left: 0, top: 0` and pass `x: position.x - 16, y: position.y - 16` (preserving centered 32x32 ring without `left`/`top` reflow).
4. Edit `src/HolographicCursor.tsx:323-345`:
   - Move position `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)` onto an un-transitioned outer wrapper (`left: 0, top: 0`), and keep the inner `w-2.5 h-2.5` core pill using `transition-[transform,background-color,box-shadow] duration-150 ease-out` for `scale-75` / `scale-110` / `scale-125` state changes.

## Boundaries

- Do NOT modify `useHandTracking.ts` or MediaPipe smoothing math.
- Do NOT alter scroll-inertia `requestAnimationFrame` logic in `HolographicCursor.tsx:90-134`.
- Do NOT add new dependencies.

## Verification

- **Mechanical**: `npm run lint` and `npm run build` pass cleanly.
- **Feel check**:
  - Open Performance panel in Chrome DevTools while `AudioSpectrumBar` is active (`LISTENING` / `SPEAKING` state) — confirm zero continuous Layout recalculations per 50ms tick.
  - Enable hand tracking / cursor overlay and move hand briskly — confirm cursor tracks hand position crisply without rubber-band lag from a 150ms `left`/`top` transition, while hover/pinch `scale` state changes still ease smoothly.
- **Done when**: Neither `AudioSpectrumBar.tsx` nor `HolographicCursor.tsx` uses `transition-all` or animates `height`/`left`/`top`/`width`.
