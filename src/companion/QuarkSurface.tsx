import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function findQuarkDestination(view: string): HTMLElement | null {
  if (view === 'home') return document.querySelector('[aria-label="ADVIS home workspace"]');
  const native = document.querySelector('[data-quark-native]');
  if (native?.getAttribute('data-quark-native') === view) return native.querySelector('dialog[open]');
  const module = document.querySelector('[data-advis-module-surface]');
  return module?.getAttribute('data-advis-module-surface') === view
    ? module.querySelector('[data-advis-module-dialog]')
    : null;
}

// A native modal makes siblings inert. Move one stable portal host into the
// active dialog so the composer remains usable and keeps its draft.
export function QuarkSurface({ view, lesson, workshop, blocked, children }: { blocked: boolean; view: string; lesson: boolean; workshop: boolean; children: ReactNode }) {
  const fallback = useRef<HTMLDivElement>(null);
  const [host] = useState(() => {
    const element = document.createElement('div');
    // Reset native popover chrome. Only the actual launcher and open panel
    // receive pointer events, leaving the rest of the HUD interactive.
    element.className = 'pointer-events-none m-0 border-0 p-0 overflow-visible bg-transparent';
    return element;
  });

  useLayoutEffect(() => {
    const root = fallback.current;
    if (!root) return;
    host.hidden = blocked;
    if (blocked) {
      host.removeAttribute('popover');
      return;
    }
    const sync = () => {
      const layer = workshop ? document.querySelector<HTMLElement>('[data-quark-innovation-dialog]')
        : view !== 'home' ? findQuarkDestination(view)
        : lesson ? document.querySelector<HTMLElement>('[data-quark-lesson-dialog]') : null;
      const fullscreen = document.fullscreenElement;
      const target = fullscreen && layer?.contains(fullscreen) ? fullscreen : layer ?? root;
      if (host.parentElement === target && (target === root || typeof host.showPopover !== 'function' || host.matches(':popover-open'))) return;
      const focused = host.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
      host.removeAttribute('popover');
      target.append(host);
      // A transformed or blurred dialog creates its own fixed-position
      // containing block. The top layer stays viewport-relative without
      // breaking dialog membership, keyboard navigation or the draft.
      if (target !== root && typeof host.showPopover === 'function') {
        host.popover = 'manual';
        host.showPopover();
      }
      if (focused?.isConnected) focused.focus({ preventScroll: true });
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['open', 'data-advis-module-surface', 'data-quark-native'],
    });
    document.addEventListener('fullscreenchange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', sync);
    };
  }, [host, lesson, view, workshop, blocked]);

  useLayoutEffect(() => () => host.remove(), [host]);

  return <><div ref={fallback} />{createPortal(children, host)}</>;
}
