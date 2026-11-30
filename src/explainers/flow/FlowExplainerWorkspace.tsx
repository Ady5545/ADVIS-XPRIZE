import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { FlowScene } from './FlowScene';
import { FLOW_SCENARIOS } from './scenarios';

const STEP_DURATION_MS = 7000;
const FOCUSABLE = 'button, select, summary';

export function FlowExplainerWorkspace({ onClose, initialScenarioId }: { onClose: () => void; initialScenarioId?: string }) {
  const [scenarioId, setScenarioId] = useState(initialScenarioId ?? FLOW_SCENARIOS[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [playRequested, setPlayRequested] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const scenario = FLOW_SCENARIOS.find((candidate) => candidate.id === scenarioId) ?? FLOW_SCENARIOS[0];
  const step = scenario.steps[stepIndex];
  const lastIndex = scenario.steps.length - 1;
  const playing = playRequested && !reducedMotion;
  const nodeLabel = (id: string) => scenario.nodes.find((node) => node.id === id)?.label;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    return () => previousFocus?.focus();
  }, []);

  useEffect(() => {
    if (reducedMotion) setPlayRequested(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < lastIndex) setStepIndex(stepIndex + 1);
      else setPlayRequested(false);
    }, STEP_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, lastIndex]);

  const goTo = (index: number) => {
    setPlayRequested(false);
    setStepIndex(Math.max(0, Math.min(index, lastIndex)));
  };

  const togglePlay = () => {
    if (!playing && stepIndex === lastIndex) setStepIndex(0);
    setPlayRequested(!playing);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // Keeps the app's window-level shortcuts from acting behind the dialog.
    event.stopPropagation();
    if (event.key === 'Escape') {
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !dialog.current) return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="advis-flow-title"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="pointer-events-auto fixed inset-0 z-[120] overflow-y-auto p-3 sm:p-5"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-3">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="advis-flow-title" className="text-lg font-bold">Flow explainer</h2>
            <p className="text-xs" style={{ color: 'var(--advis-text-secondary)' }}>
              <span className="break-all font-mono">PRESENTATION_ANIMATION</span>: illustrates the order of events only. It measures no latency or throughput.
            </p>
          </div>
          <button ref={closeButton} type="button" onClick={onClose} className="advis-icon-button shrink-0" aria-label="Close flow explainer">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <label className="flex flex-col gap-1 text-xs sm:max-w-sm" style={{ color: 'var(--advis-text-secondary)' }}>
          Scenario
          <select
            value={scenario.id}
            onChange={(event) => { setScenarioId(event.target.value); goTo(0); }}
            className="advis-field p-2 text-sm"
          >
            {FLOW_SCENARIOS.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </select>
        </label>
        <p className="text-sm" style={{ color: 'var(--advis-text-secondary)' }}>{scenario.summary}</p>

        <div className="relative min-h-[360px] flex-1 overflow-hidden" aria-hidden="true">
          <Canvas
            orthographic
            dpr={[1, 1.7]}
            frameloop={playing ? 'always' : 'demand'}
            camera={{ position: [20, 20, 20], zoom: 50, near: 0.1, far: 100 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <FlowScene scenario={scenario} step={step} playing={playing} reducedMotion={reducedMotion} />
          </Canvas>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {[
            `Step ${stepIndex + 1} of ${scenario.steps.length}: ${step.title}. ${step.explanation}`,
            `Active: ${step.activeNodes.map(nodeLabel).join(', ')}.`,
            ...step.activeLinks.map((id) => {
              const link = scenario.links.find((candidate) => candidate.id === id)!;
              return `Path from ${nodeLabel(link.from)} to ${nodeLabel(link.to)}.`;
            }),
          ].join(' ')}
        </div>

        <nav aria-label="Step timeline" className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="advis-button min-h-11 text-sm aria-disabled:opacity-50" onClick={() => goTo(stepIndex - 1)} aria-disabled={stepIndex === 0}>
              <ChevronLeft size={15} aria-hidden="true" /> Previous
            </button>
            {!reducedMotion && (
              <button type="button" className="advis-button advis-button-primary min-h-11 text-sm" onClick={togglePlay}>
                {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
            <button type="button" className="advis-button min-h-11 text-sm aria-disabled:opacity-50" onClick={() => goTo(stepIndex + 1)} aria-disabled={stepIndex === lastIndex}>
              Next <ChevronRight size={15} aria-hidden="true" />
            </button>
            {reducedMotion && (
              <span className="text-xs" style={{ color: 'var(--advis-text-muted)' }}>Reduced motion: highlighted paths are static.</span>
            )}
          </div>
          <ol className="grid gap-x-3 sm:grid-cols-2 lg:grid-cols-4">
            {scenario.steps.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={index === stepIndex ? 'step' : undefined}
                  className="min-h-11 w-full border-l-2 px-3 py-1 text-left text-sm"
                  style={index === stepIndex
                    ? { borderColor: 'var(--advis-red-bright)', color: 'var(--advis-text)', fontWeight: 700 }
                    : { borderColor: 'var(--advis-border)', color: 'var(--advis-text-muted)' }}
                >
                  {index + 1}. {item.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <details className="text-xs" style={{ color: 'var(--advis-text-secondary)' }}>
          <summary className="cursor-pointer py-2">Limitations</summary>
          <ul className="list-disc pl-5">
            {scenario.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
          </ul>
        </details>
      </div>
    </div>
  );
}
