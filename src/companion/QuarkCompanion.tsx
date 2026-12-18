import { useId, useRef, useState } from 'react';
import type { EntryMode } from '../entry/modes';
import { entryHref } from '../entry/modes';
import { QuarkArtwork } from '../brand/QuarkArtwork';
import './companion.css';

type CompanionAction = {
  label: string;
  href?: string;
  selector?: string;
  matchText?: string;
  feedback: string;
};

type CompanionMode = Exclude<EntryMode, 'junior'>;

const introductions: Record<CompanionMode, string> = {
  welcome: 'Hi, I’m Quark. Pick a place to begin and I’ll point you to the right tools.',
  home: 'Let’s get you moving. Start a short lesson or open the scientific workspace.',
  learn: 'Try changing the light angle, then check how the shadow changes. Your lesson stays on this device.',
  workstation: 'Pick a space or a ready-made model. I’ll open it for you.',
};

function route(mode: Exclude<EntryMode, 'junior'>) {
  return entryHref(new URL(window.location.href), mode);
}

function actionsFor(mode: CompanionMode): CompanionAction[] {
  if (mode === 'welcome') return [
    { label: 'Enter Science Workstation', href: route('workstation'), feedback: 'Opening the Science Workstation.' },
    { label: 'Explore ADVIS Junior', href: entryHref(new URL(window.location.href), 'junior'), feedback: 'Opening ADVIS Junior.' },
  ];
  if (mode === 'home') return [
    { label: 'Start a guided lesson', href: route('learn'), feedback: 'Opening the learning desk.' },
    { label: 'Open Spatial Workstation', href: route('workstation'), feedback: 'Opening the Spatial Workstation.' },
  ];
  if (mode === 'learn') return [
    { label: 'Open Spatial Workstation', href: route('workstation'), feedback: 'Opening the Spatial Workstation.' },
    { label: 'Back to the learning desk', href: route('home'), feedback: 'Opening the learning desk.' },
  ];
  return [
    { label: 'Explore engineering systems', selector: 'button[aria-label="Explore systems"]', feedback: 'Opening engineering systems.' },
    { label: 'Browse the molecular library', selector: 'button[aria-label="Molecular library"]', feedback: 'Opening the molecular library.' },
    { label: 'Open Learning Studio', selector: 'button[aria-label="Learning Studio"]', feedback: 'Opening Learning Studio.' },
    { label: 'Load a V8 engine', selector: '.advis-launchpad-quick-item', matchText: 'V8 Engine', feedback: 'Loading the V8 engine model.' },
  ];
}

function findActionTarget(action: CompanionAction): HTMLButtonElement | null {
  if (!action.selector) return null;
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(action.selector));
  if (action.matchText) {
    const query = action.matchText.toLowerCase();
    return buttons.find(button => (button.textContent ?? '').toLowerCase().includes(query)) ?? null;
  }
  return buttons[0] ?? null;
}

function nextPaint() {
  return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

export function QuarkCompanion({ mode }: { mode: CompanionMode }) {
  const [open, setOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const actions = actionsFor(mode);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  async function runAction(action: CompanionAction) {
    if (action.href) return;
    if (!action.selector) return;

    if (mode === 'workstation' && action.selector === '.advis-launchpad-quick-item') {
      const quickStarts = document.querySelector<HTMLButtonElement>('.advis-launchpad-quick-toggle');
      if (quickStarts?.getAttribute('aria-expanded') !== 'true') {
        quickStarts?.click();
        await nextPaint();
      }
    }

    let target = findActionTarget(action);
    if (!target && mode === 'workstation') {
      const openExplorer = document.querySelector<HTMLButtonElement>('button[aria-label="Open ADVIS explorer"]');
      if (openExplorer) {
        openExplorer.click();
        await nextPaint();
        if (action.selector === '.advis-launchpad-quick-item') {
          const quickStarts = document.querySelector<HTMLButtonElement>('.advis-launchpad-quick-toggle');
          if (quickStarts?.getAttribute('aria-expanded') !== 'true') {
            quickStarts?.click();
            await nextPaint();
          }
        }
        target = findActionTarget(action);
      }
    }

    if (!target) {
      setActionMessage('That control is not available in the current view. Close Quark and choose another step.');
      return;
    }
    target.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    target.focus({ preventScroll: true });
    if (action.selector !== '.advis-launchpad-quick-item' || target.getAttribute('aria-expanded') !== 'true') target.click();
    setActionMessage(action.feedback);
  }

  const message = introductions[mode];

  return (
    <aside className="quark-companion" aria-label="Quark"
      onKeyDown={event => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        close();
      }}>
      <button ref={trigger} type="button" className="quark-launcher" aria-expanded={open}
        aria-controls={panelId} onClick={() => { setActionMessage(''); setOpen(!open); }}>
        <QuarkArtwork />
        <span>Quark</span>
      </button>
      <section id={panelId} hidden={!open} className="quark-panel" aria-label="Quark help">
        <div className="quark-panel-heading">
          <div className="quark-panel-identity">
            <QuarkArtwork />
            <strong>Quark <span className="quark-panel-kicker">YOUR SCIENCE GUIDE</span></strong>
          </div>
          <button className="quark-close" type="button" aria-label="Close Quark" onClick={close}>×</button>
        </div>
        <p>{message}</p>
        <div className="quark-actions" aria-label="Things Quark can do">
          {actions.map(action => action.href ? (
            <a className="quark-action" href={action.href} key={action.label}>{action.label}<span aria-hidden="true">→</span></a>
          ) : (
            <button className="quark-action" type="button" key={action.label} onClick={() => runAction(action)}>
              {action.label}<span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        {actionMessage && <p className="quark-feedback" role="status" aria-live="polite">{actionMessage}</p>}
      </section>
    </aside>
  );
}
