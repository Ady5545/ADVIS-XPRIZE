import React, { useEffect, useRef, useState } from 'react';
import { Atom, Cpu, GraduationCap, LayoutDashboard, LayoutGrid, Settings2 } from 'lucide-react';
import { directStarts, menuItems, orbs, type OrbId } from './navigation';
import { openJunior } from './junior/navigation';
import { entryHref } from './entry/modes';
import Wordmark from './brand/Wordmark';
import './workspace-header.css';

type Menu = 'tools' | 'system' | null;

const utilities = menuItems.filter((item) => item.section === 'System');

export function WorkspaceHeader({
  focused,
  onDashboard,
  onOpenView,
  onQuickStart,
  cvEnabled,
  onMenuChange,
}: {
  focused: OrbId | null;
  onDashboard: () => void;
  onOpenView: (id: string) => void;
  onQuickStart: (id: string) => void;
  cvEnabled: boolean;
  onMenuChange: (open: boolean) => void;
}) {
  const [menu, setMenu] = useState<Menu>(null);
  const navRef = useRef<HTMLElement>(null);
  const toolsRef = useRef<HTMLButtonElement>(null);
  const systemRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusPanel = useRef(false);
  const homeHref = entryHref(new URL(window.location.href), 'home');

  const close = (returnFocus: boolean) => {
    if (returnFocus) (menu === 'system' ? systemRef : toolsRef).current?.focus();
    setMenu(null);
  };

  useEffect(() => { onMenuChange(menu !== null); }, [menu, onMenuChange]);

  useEffect(() => {
    if (menu && focusPanel.current) panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    focusPanel.current = false;
  }, [menu]);

  // Ctrl/Cmd+K toggles the tool directory from anywhere on the dashboard.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (menu === 'tools') close(true);
        else {
          focusPanel.current = true;
          setMenu('tools');
        }
      } else if (event.key === 'Escape' && menu) {
        event.preventDefault();
        close(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setMenu(null);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [menu]);

  const toggle = (next: Exclude<Menu, null>) => setMenu((current) => (current === next ? null : next));

  const choose = (action: () => void) => {
    setMenu(null);
    action();
  };

  const toolButton = (item: (typeof menuItems)[number]) => {
    const Icon = item.icon;
    return (
      <button key={item.id} type="button" className="advis-wh-tool" aria-label={item.label}
        aria-description={item.description} onClick={() => choose(() => onOpenView(item.id))}>
        <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
        <span>{item.label}{item.description && <small aria-hidden="true">{item.description}</small>}</span>
      </button>
    );
  };

  return (
    <div className="advis-wh pointer-events-none absolute inset-x-0 top-0 z-30">
      <nav
        ref={navRef}
        aria-label="Workspace navigation"
        className="advis-wh-nav"
      >
        <div className="advis-wh-bar pointer-events-auto">
          <a href={homeHref} aria-label="ADVIS Home" className="advis-wh-brand">
            <Wordmark className="block h-auto w-[72px] [--ice:#007193]" />
          </a>
          <a href={homeHref} className="advis-wh-link advis-wh-hide-sm">Home</a>
          <button
            type="button"
            className="advis-wh-link"
            aria-label="Dashboard"
            aria-current={focused === null ? 'page' : undefined}
            onClick={() => choose(onDashboard)}
          >
            <LayoutDashboard size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="advis-wh-label">Dashboard</span>
          </button>
          <button type="button" className="advis-wh-link" aria-label="ADVIS Junior" onClick={() => openJunior()}>
            <GraduationCap size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="advis-wh-label">ADVIS Junior</span>
          </button>

          <span className="advis-wh-spacer" />

          <span className="advis-wh-gesture" data-on={cvEnabled} title={cvEnabled ? 'Gestures on' : 'Gestures off'}>
            <span className="advis-wh-dot" aria-hidden="true" />
            <span className="advis-wh-label">{cvEnabled ? 'Gestures on' : 'Gestures off'}</span>
          </span>

          <button
            ref={toolsRef}
            type="button"
            className="advis-wh-link advis-wh-primary"
            aria-label="All tools"
            aria-expanded={menu === 'tools'}
            aria-controls="advis-wh-tools"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={() => toggle('tools')}
          >
            <LayoutGrid size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="advis-wh-label">All tools</span>
            <kbd className="advis-wh-kbd" aria-hidden="true">Ctrl K</kbd>
          </button>
          <button
            ref={systemRef}
            type="button"
            className="advis-wh-link advis-wh-icon"
            aria-label="System"
            aria-expanded={menu === 'system'}
            aria-controls="advis-wh-system"
            onClick={() => toggle('system')}
          >
            <Settings2 size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        {menu === 'tools' && (
          <div ref={panelRef} id="advis-wh-tools" role="region" aria-label="Tool directory" className="advis-wh-panel pointer-events-auto">
            {[...orbs].sort((a, b) => Number(b.id === focused) - Number(a.id === focused)).map((orb) => (
              <section key={orb.id} className="advis-wh-group" data-focused={focused === orb.id || undefined}>
                <h2>{orb.label}</h2>
                {menuItems.filter((item) => item.orb === orb.id).map(toolButton)}
              </section>
            ))}
            <section className="advis-wh-group">
              <h2>System</h2>
              {utilities.map(toolButton)}
            </section>
            {directStarts.length > 0 && (
              <section className="advis-wh-group advis-wh-quick">
                <h2>Quick starts</h2>
                {directStarts.map((item) => (
                  <button key={item.id} type="button" className="advis-wh-tool" onClick={() => choose(() => onQuickStart(item.id))}>
                    {item.type === 'molecule'
                      ? <Atom size={15} strokeWidth={1.8} aria-hidden="true" />
                      : <Cpu size={15} strokeWidth={1.8} aria-hidden="true" />}
                    <span>{item.label}</span>
                  </button>
                ))}
              </section>
            )}
          </div>
        )}

        {menu === 'system' && (
          <div ref={panelRef} id="advis-wh-system" role="region" aria-label="System utilities" className="advis-wh-panel advis-wh-panel-system pointer-events-auto">
            <section className="advis-wh-group">
              {utilities.map(toolButton)}
            </section>
          </div>
        )}
      </nav>
    </div>
  );
}
