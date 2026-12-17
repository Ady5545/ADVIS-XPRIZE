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
export function QuarkSurface({ view, lesson, workshop, children }: { view: string; lesson: boolean; workshop: boolean; children: ReactNode }) {
  const fallback = useRef<HTMLDivElement>(null);
  const [host] = useState(() => document.createElement('div'));

  useLayoutEffect(() => {
    const root = fallback.current;
    if (!root) return;
    const sync = () => {
      const layer = workshop ? document.querySelector<HTMLElement>('[data-quark-innovation-dialog]')
        : view !== 'home' ? findQuarkDestination(view)
        : lesson ? document.querySelector<HTMLElement>('[data-quark-lesson-dialog]') : null;
      const target = layer ?? root;
      if (host.parentElement === target) return;
      const focused = host.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
      target.append(host);
      if (focused?.isConnected) focused.focus({ preventScroll: true });
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['open', 'data-advis-module-surface', 'data-quark-native'],
    });
    return () => observer.disconnect();
  }, [host, lesson, view, workshop]);

  useLayoutEffect(() => () => host.remove(), [host]);

  return <><div ref={fallback} />{createPortal(children, host)}</>;
}
