import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { FlowScene, type FlowLabelLayout } from './FlowScene';
import { FLOW_SCENARIOS } from './scenarios';

const STEP_DURATION_MS = 7000;

export function FlowExplainerWorkspace({ onClose, initialScenarioId }: { onClose: () => void; initialScenarioId?: string }) {
  const [scenarioId, setScenarioId] = useState(initialScenarioId ?? FLOW_SCENARIOS[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedNode, setSelectedNode] = useState('');
  const [labelLayout, setLabelLayout] = useState<FlowLabelLayout | null>(null);
  const [playRequested, setPlayRequested] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const scenario = FLOW_SCENARIOS.find((candidate) => candidate.id === scenarioId) ?? FLOW_SCENARIOS[0];
  const step = scenario.steps[stepIndex];
  const lastIndex = scenario.steps.length - 1;
  const playing = playRequested && !reducedMotion;
  const nodeLabel = (id: string) => scenario.nodes.find((node) => node.id === id)?.label;

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    closeButton.current?.focus();
    return () => element?.close();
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

  const inspect = (id: string) => {
    setPlayRequested(false);
    setSelectedNode(id);
  };

  const togglePlay = () => {
    if (!playing && stepIndex === lastIndex) setStepIndex(0);
    setPlayRequested(!playing);
  };


  return (
    <dialog
      ref={dialog}
      aria-labelledby="advis-flow-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 p-3 sm:p-5"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-3">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="advis-flow-title" className="text-lg font-bold">Flow explainer</h2>
            <p className="text-xs" style={{ color: 'var(--advis-text-secondary)' }}>
              Step through the sequence or select a component to trace its role.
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
            onChange={(event) => { setScenarioId(event.target.value); setSelectedNode(''); goTo(0); }}
            className="advis-field p-2 text-sm"
          >
            {FLOW_SCENARIOS.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </select>
        </label>
        <p className="text-sm" style={{ color: 'var(--advis-text-secondary)' }}>{scenario.summary}</p>

        <div className="advis-panel-subtle relative min-h-[270px] flex-1 overflow-hidden sm:min-h-[320px]" aria-hidden="true">
          <Canvas
            orthographic
            dpr={[1, 1.7]}
            frameloop={playing ? 'always' : 'demand'}
            camera={{ position: [20, 20, 20], zoom: 50, near: 0.1, far: 100 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <FlowScene scenario={scenario} step={step} playing={playing} reducedMotion={reducedMotion} selectedNode={selectedNode} onInspect={inspect} onLabelLayout={setLabelLayout} />
          </Canvas>
          <div className="pointer-events-none absolute inset-0">
            {labelLayout?.scenarioId === scenario.id && labelLayout.positions.map(({ id, x, y }) => {
              const node = scenario.nodes.find((candidate) => candidate.id === id);
              if (!node) return null;
              const active = step.activeNodes.includes(id);
              return (
                <div key={id} data-flow-node-label={id}
                  className="absolute w-20 text-center text-[11px] leading-tight sm:w-28"
                  style={{ left: x, top: y, transform: 'translate(-50%, -50%)', color: active ? 'var(--advis-text)' : 'var(--advis-text-muted)', fontWeight: active ? 700 : 500 }}>
                  {node.label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(14rem,0.65fr)]">
          <section aria-label="Current event" className="border-l-2 pl-3" style={{ borderColor: 'var(--advis-red-bright)' }}>
            <h3 className="font-semibold">{step.title}</h3>
            <p className="mt-1 text-sm">{step.explanation}</p>
            {step.activeLinks.length > 0 && (
              <ul aria-label="Active paths" className="mt-2 flex flex-wrap gap-2 text-xs">
                {scenario.links.filter((link) => step.activeLinks.includes(link.id)).map((link) => (
                  <li key={link.id} className="advis-panel-subtle px-2 py-1">{nodeLabel(link.from)} → {nodeLabel(link.to)}</li>
                ))}
              </ul>
            )}
          </section>
          <div>
            <label className="block text-xs">Trace a component
              <select value={selectedNode} onChange={(event) => inspect(event.target.value)} className="advis-field mt-1 min-h-11 w-full p-2 text-sm">
                <option value="">Choose a component</option>
                {scenario.nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
              </select>
            </label>
            {selectedNode && (
              <nav aria-label={`Steps involving ${nodeLabel(selectedNode)}`} className="mt-2 flex flex-wrap gap-2">
                {scenario.steps.map((item, index) => item.activeNodes.includes(selectedNode) && (
                  <button type="button" key={item.id} className="advis-button min-h-11 text-xs" aria-current={index === stepIndex ? 'step' : undefined} onClick={() => goTo(index)}>
                    {index + 1}. {item.title}
                  </button>
                ))}
              </nav>
            )}
          </div>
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
            <button type="button" className="advis-button min-h-11 text-sm disabled:opacity-50" onClick={() => goTo(stepIndex - 1)} disabled={stepIndex === 0}>
              <ChevronLeft size={15} aria-hidden="true" /> Previous
            </button>
            {!reducedMotion && (
              <button type="button" className="advis-button advis-button-primary min-h-11 text-sm" onClick={togglePlay}>
                {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
            <button type="button" className="advis-button min-h-11 text-sm disabled:opacity-50" onClick={() => goTo(stepIndex + 1)} disabled={stepIndex === lastIndex}>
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
            <li>Playback illustrates event order. Timing and throughput are illustrative.</li>
            {scenario.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
          </ul>
        </details>
      </div>
    </dialog>
  );
}
