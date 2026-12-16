import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { QuarkArtwork } from '../brand/QuarkArtwork';
import './workstation-quark.css';

type Props = {
  children: ReactNode;
  status: string;
  micArmed: boolean;
  shortcuts: { label: string; run: () => void }[];
};

function Robot() {
  const plating = useId();
  return (
    <span className="wq-robot" aria-hidden="true">
      <svg viewBox="0 0 132 132" className="wq-body" fill="none">
        <defs>
          <linearGradient id={plating} x2=".7" y2="1">
            <stop stopColor="#77abc8"/>
            <stop offset=".48" stopColor="#315b78"/>
            <stop offset="1" stopColor="#17354f"/>
          </linearGradient>
        </defs>
        <g className="wq-boot wq-boot-left" stroke="#9bddf5">
          <path d="M48 84h15v20l-3 6H42l-5-5 5-9z" fill={`url(#${plating})`}/>
          <path d="M39 104h20" stroke="#9af6ff"/>
        </g>
        <g className="wq-boot wq-boot-right" stroke="#9bddf5">
          <path d="M69 84h15l6 12 5 9-5 5H72l-3-6z" fill={`url(#${plating})`}/>
          <path d="M73 104h20" stroke="#9af6ff"/>
        </g>
        <g className="wq-arm wq-arm-left" stroke="#9bddf5">
          <path d="m48 62-13 3-9 14 3 12 11 3 7-8-3-9 10-10z" fill={`url(#${plating})`}/>
          <path d="m29 80 13 3" stroke="#a4eafd"/>
        </g>
        <g className="wq-arm wq-arm-right" stroke="#9bddf5">
          <path d="m84 62 13 3 9 14-3 12-11 3-7-8 3-9-10-10z" fill={`url(#${plating})`}/>
          <path d="m103 80-13 3" stroke="#a4eafd"/>
        </g>
        <path d="m47 62 9-8h20l9 8-3 19-9 10H59L50 81z" fill={`url(#${plating})`} stroke="#9bddf5"/>
        <path d="m54 65 6-4h12l6 4-2 13-10 6-10-6z" fill="#091e34" stroke="#77c5e7"/>
        <path d="m66 65 5 6-5 6-5-6z" fill="#9af6ff"/>
      </svg>
      <QuarkArtwork className="wq-helmet"/>
    </span>
  );
}

export function WorkstationQuark({ children, status, micArmed, shortcuts }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panel = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);

  useLayoutEffect(() => {
    if (open && focusOnOpen.current) {
      focusOnOpen.current = false;
      (panel.current?.querySelector<HTMLElement>('textarea, input[type="text"]')
        ?? panel.current?.querySelector<HTMLElement>('.wq-collapse'))?.focus();
    }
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
        <Robot/>
        <span className="wq-status" id={`${panelId}-state`}>{status}{micArmed ? ' · Wake mic armed' : ''}</span>
      </button>
    </aside>
  );
}
