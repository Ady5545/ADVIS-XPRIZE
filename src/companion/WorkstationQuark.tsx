import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { WorkstationQuarkRobot } from './WorkstationQuarkRobot';
import './workstation-quark.css';

type Props = {
  children: ReactNode;
  status: string;
  micArmed: boolean;
  reviewTranscript?: boolean;
  layered?: boolean;

};

export function WorkstationQuark({ children, status, micArmed, reviewTranscript, layered }: Props) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const panelId = useId();
  const panel = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  useLayoutEffect(() => {
    if (!reviewTranscript) return;
    focusOnOpen.current = true;
    setOpen(true);
  }, [reviewTranscript]);

  useLayoutEffect(() => {
    if (!open || !focusOnOpen.current) return;
    focusOnOpen.current = false;
    const focusTarget = panel.current?.querySelector<HTMLElement>('[data-quark-voice-review]')
      ?? panel.current?.querySelector<HTMLElement>('textarea:enabled, input[type="text"]:enabled')
      ?? panel.current?.querySelector<HTMLElement>('.wq-collapse');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    else panel.current?.focus({ preventScroll: true });
  }, [open, reviewTranscript]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  return (
    <aside className="workstation-quark" data-open={open} data-layered={layered} aria-label="Quark"
      onKeyDown={event => {
        if (!open || event.key !== 'Escape') return;
        const dialog = (event.target as Element).closest('dialog, [role="dialog"]');
        if (dialog && event.currentTarget.contains(dialog)) return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}>
      <section className="wq-panel" id={panelId} ref={panel} aria-label="Quark commands" tabIndex={-1}
        inert={!open} aria-hidden={!open}>
        <header className="wq-header">
          <div><strong>Quark</strong><span role="status">{status}{micArmed ? ' · Wake mic armed' : ''}</span></div>
          <button type="button" className="wq-collapse" aria-label="Collapse Quark" onClick={close}><span>Collapse Quark</span></button>
        </header>
        <div className="wq-content">
          {children}
        </div>
      </section>
      <button type="button" className="wq-launcher" ref={launcher} aria-expanded={open} aria-controls={panelId}
        aria-label={open ? 'Undock Quark' : 'Open Quark'}
        aria-describedby={open ? undefined : `${panelId}-state`}
        onPointerEnter={event => setHovered(event.pointerType !== 'touch')}
        onPointerLeave={() => setHovered(false)}
        onPointerCancel={() => setHovered(false)}
        onClick={() => {
          if (open) close();
          else { focusOnOpen.current = true; setOpen(true); }
        }}>
        <WorkstationQuarkRobot hovered={hovered} docked={open} status={status}/>
        <span className="wq-status" id={`${panelId}-state`}>{status}{micArmed ? ' · Wake mic armed' : ''}</span>
      </button>
    </aside>
  );
}
