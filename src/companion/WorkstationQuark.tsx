import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { WorkstationQuarkRobot } from './WorkstationQuarkRobot';
import './workstation-quark.css';

type Props = {
  children: ReactNode;
  status: string;
  micArmed: boolean;
  shortcuts: { label: string; run: () => void }[];
};

export function WorkstationQuark({ children, status, micArmed, shortcuts }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panel = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  useLayoutEffect(() => {
    if (!open || !focusOnOpen.current) return;
    focusOnOpen.current = false;
    const field = panel.current?.querySelector<HTMLElement>('textarea, input[type="text"]')
      ?? panel.current?.querySelector<HTMLElement>('.wq-collapse');
    field?.focus();
    if (document.activeElement === field) return;
    // Opening from a hidden panel can take a paint before the field is focusable.
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === launcher.current || document.activeElement === document.body) field?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  return (
    <aside className="workstation-quark" data-open={open} aria-label="Quark"
      onKeyDown={event => {
        if (!open || event.key !== 'Escape' || (event.target as Element).closest('dialog, [role="dialog"]')) return;
        event.stopPropagation();
        close();
      }}>
      <section className="wq-panel" id={panelId} ref={panel} aria-label="Quark commands"
        inert={!open} aria-hidden={!open}>
        <header className="wq-header">
          <div><strong>Quark</strong><span role="status">{status}{micArmed ? ' · Wake mic armed' : ''}</span></div>
          <button type="button" className="wq-collapse" onClick={close}>Collapse Quark</button>
        </header>
        <div className="wq-content">
          <div className="wq-shortcuts" role="group" aria-label="Quick commands">
            {shortcuts.map(({ label, run }) => <button key={label} type="button" onClick={run}>{label}</button>)}
          </div>
          {children}
        </div>
      </section>
      <button type="button" className="wq-launcher" ref={launcher} aria-expanded={open} aria-controls={panelId}
        aria-label={open ? 'Undock Quark' : 'Open Quark'}
        aria-describedby={open ? undefined : `${panelId}-state`}
        onClick={() => {
          if (open) close();
          else { focusOnOpen.current = true; setOpen(true); }
        }}>
        <WorkstationQuarkRobot docked={open} status={status}/>
        <span className="wq-status" id={`${panelId}-state`}>{status}{micArmed ? ' · Wake mic armed' : ''}</span>
      </button>
    </aside>
  );
}
