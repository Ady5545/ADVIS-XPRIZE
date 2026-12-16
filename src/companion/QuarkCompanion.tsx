import { useEffect, useId, useRef, useState } from 'react';
import type { EntryMode } from '../entry/modes';
import { QuarkArtwork } from '../brand/QuarkArtwork';
import './companion.css';

const preferenceKey = 'advis_quark_enabled_v1';

const guidance: Record<Exclude<EntryMode, 'junior'>, string> = {
  welcome: 'Choose Science Workstation to explore models and simulations, or ADVIS Junior for guided stories and activities.',
  home: 'Open the learning desk to find a topic, or enter the Workstation to explore a model.',
  learn: 'Pick a topic, then use its activity to practise what you learned.',
  workstation: 'Open the launchpad to pick a tool for your investigation. Use the model controls to change your view.',
};

function enabledInBrowser() {
  try {
    return localStorage.getItem(preferenceKey) === 'true';
  } catch {
    return false;
  }
}

const juniorGuidance = {
  explore: 'Pick a world and choose an activity to begin.',
  activity: 'Take a look at the question. Try the activity, and use its hint if you need help.',
  complete: 'You finished the activity! You can try it again or pick something new.',
};

export function QuarkCompanion({ mode, juniorStage = 'explore' }: {
  mode: EntryMode;
  juniorStage?: keyof typeof juniorGuidance;
}) {
  const [enabled, setEnabled] = useState(enabledInBrowser);
  const [open, setOpen] = useState(false);
  const [sessionOnly, setSessionOnly] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    function syncPreference(event: StorageEvent) {
      if (event.key !== preferenceKey && event.key !== null) return;
      setEnabled(enabledInBrowser());
      setSessionOnly(false);
      setOpen(false);
    }
    window.addEventListener('storage', syncPreference);
    const message = mode === 'junior' ? juniorGuidance[juniorStage] : guidance[mode];

  return () => window.removeEventListener('storage', syncPreference);
  }, []);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function toggleCompanion() {
    const next = !enabled;
    setEnabled(next);
    try {
      if (next) localStorage.setItem(preferenceKey, 'true');
      else localStorage.removeItem(preferenceKey);
      setSessionOnly(false);
    } catch {
      setSessionOnly(next);
    }
    if (!next) close();
  }

  return (
    <aside className="quark-companion" data-junior={mode === 'junior'} aria-label="Quark"
      onKeyDown={event => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        close();
      }}>
      <button ref={trigger} type="button" className="quark-launcher" aria-expanded={open}
        aria-controls={panelId} onClick={() => setOpen(!open)}>
        {enabled && <QuarkArtwork junior={mode === 'junior'} />}
        {enabled ? 'Quark' : 'Meet Quark'}
      </button>
      <section id={panelId} hidden={!open} className="quark-panel" aria-label="Quark help">
        <div className="quark-panel-heading">
          <strong>Quark</strong>
          <button type="button" onClick={close}>Close</button>
        </div>
        <p>{enabled ? message : 'Enable Quark to keep this guide available as you explore ADVIS.'}</p>
        <button type="button" onClick={toggleCompanion}>{enabled ? 'Turn Quark off' : 'Enable Quark'}</button>
        <p className="quark-storage" role="status">{sessionOnly ? 'Quark is enabled for this page only.' : 'This setting is saved in this browser.'}</p>
      </section>
    </aside>
  );
}
