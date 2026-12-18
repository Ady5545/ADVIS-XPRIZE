import { useState, type CSSProperties } from 'react';
import {
  commonPrefixSteps,
  nodeById,
  simulateTrain,
  switchesEqual,
  switchNodes,
  toggleSwitch,
  type SwitchState,
  type TrainEdge,
  type TrainNode,
  type TrainVisual,
} from './trains.mts';
import './trains.css';

function edgeCurve(from: TrainNode, to: TrainNode): string {
  const midX = (from.x + to.x) / 2;
  return `M${from.x} ${from.y} C${midX} ${from.y} ${midX} ${to.y} ${to.x} ${to.y}`;
}

function edgeKey(edge: TrainEdge): string {
  return `${edge.from}->${edge.to}:${edge.branch ?? 0}`;
}

function ToyTrain({ x, y, blocked }: { x: number; y: number; blocked: boolean }) {
  return (
    <g
      className="jr-trains-loco"
      style={{ transform: `translate(${x}px, ${y}px)` } as CSSProperties}
    >
      <ellipse cx="0" cy="7" rx="16" ry="3.5" fill="#1e293b" opacity="0.2" />
      <circle cx="-11" cy="-14" r="3" fill="#ffffff" opacity="0.85" />
      <circle cx="-15" cy="-18" r="2.2" fill="#ffffff" opacity="0.65" />
      <rect
        x="-11"
        y="-11"
        width="5"
        height="7"
        rx="1.5"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="1.4"
      />
      <rect
        x="-14"
        y="-5"
        width="24"
        height="10"
        rx="4"
        fill={blocked ? '#f97316' : '#ef4444'}
        stroke="#0f172a"
        strokeWidth="1.7"
      />
      <rect
        x="-2"
        y="-11"
        width="13"
        height="10"
        rx="2.5"
        fill="#facc15"
        stroke="#0f172a"
        strokeWidth="1.6"
      />
      <rect
        x="-4"
        y="-13"
        width="17"
        height="3.5"
        rx="1.5"
        fill="#1d4ed8"
        stroke="#0f172a"
        strokeWidth="1.3"
      />
      <rect x="1" y="-8" width="6.5" height="4.5" rx="1" fill="#e0f2fe" />
      <path d="M10 1L15 5H9Z" fill="#475569" stroke="#0f172a" strokeWidth="1.3" />
      <circle cx="11.5" cy="-1" r="2" fill="#fef08a" />
      <circle cx="-8" cy="6" r="3.4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
      <circle cx="0" cy="6" r="3.4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
      <circle cx="7" cy="6" r="3.4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
    </g>
  );
}

export function TrainBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: TrainVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const visualKey = `${visual.lessonId}:${visual.stageIndex}`;
  const [trackedKey, setTrackedKey] = useState(visualKey);
  const [switches, setSwitches] = useState<SwitchState>(() => ({
    ...visual.initialSwitches,
  }));
  const [stepCount, setStepCount] = useState(0);

  if (trackedKey !== visualKey) {
    setTrackedKey(visualKey);
    setSwitches({ ...visual.initialSwitches });
    setStepCount(0);
  }

  const explore = interactive && !revealed;
  const activeSwitches = revealed
    ? visual.solution
    : interactive
      ? switches
      : visual.initialSwitches;

  const sim = revealed
    ? simulateTrain(visual, visual.solution)
    : interactive
      ? simulateTrain(visual, switches, stepCount)
      : simulateTrain(visual, visual.initialSwitches, 0);

  const switchesList = switchNodes(visual);
  const goalNode = nodeById(visual, visual.goalId);
  const startNode = nodeById(visual, visual.startId);
  const requiredNames = (visual.requiredVia ?? [])
    .map((id) => nodeById(visual, id)?.label ?? id)
    .join(', ');

  const activeEdgeKeys = new Set(sim.activeEdges.map(edgeKey));
  const travelledEdgeKeys = new Set(sim.travelledEdges.map(edgeKey));

  const currentNode = nodeById(visual, sim.nodeId) ?? startNode!;
  let trainX = currentNode.x;
  let trainY = currentNode.y - 12;
  if (sim.status === 'blocked' && sim.blockedEdge) {
    const toNode = nodeById(visual, sim.blockedEdge.to);
    if (toNode) {
      trainX = currentNode.x + (toNode.x - currentNode.x) * 0.34;
      trainY = currentNode.y + (toNode.y - currentNode.y) * 0.34 - 12;
    }
  }

  const canStep =
    explore &&
    sim.stepsRun < sim.maxSteps &&
    sim.status !== 'blocked';
  const isResetDisabled =
    stepCount === 0 && switchesEqual(switches, visual.initialSwitches);

  function handleToggleSwitch(switchId: string) {
    if (!explore) return;
    const oldTrace = simulateTrain(visual, switches);
    const nextSwitches = toggleSwitch(switches, switchId);
    const newTrace = simulateTrain(visual, nextSwitches);
    const commonSteps = commonPrefixSteps(oldTrace.path, newTrace.path);
    setSwitches(nextSwitches);
    setStepCount((prev) => Math.min(prev, commonSteps));
  }

  function handleStep() {
    if (!canStep) return;
    setStepCount((prev) => prev + 1);
  }

  function handleReset() {
    if (!explore) return;
    setSwitches({ ...visual.initialSwitches });
    setStepCount(0);
  }

  const goalLabel = goalNode?.label ?? visual.goalId;
  const startLabel = startNode?.label ?? 'Start';
  const solSummary = switchesList
    .map(
      (sw) =>
        `${sw.label} ${(visual.solution[sw.id] ?? 0) === 0 ? 'up' : 'down'}`,
    )
    .join(', ');

  const svgLabel = revealed
    ? `Solved railway route: train arrived at ${goalLabel}${requiredNames ? ` via ${requiredNames}` : ''} using ${solSummary}.`
    : sim.status === 'ready'
      ? `Toy railway from ${startLabel} toward ${goalLabel}${requiredNames ? ` via ${requiredNames}` : ''}. Train at ${startLabel}.`
      : sim.status === 'arrived'
        ? `Train arrived at ${goalLabel}${requiredNames ? ` via ${requiredNames}` : ''}.`
        : sim.status === 'blocked'
          ? `Train stopped at a barrier before ${nodeById(visual, sim.blockedEdge?.to ?? '')?.label ?? 'the next track'}.`
          : sim.status === 'wrong-station'
            ? `Train reached ${currentNode.label} instead of ${goalLabel}.`
            : sim.status === 'missed-stop'
              ? `Train reached ${goalLabel}, but missed ${requiredNames}.`
              : `Train at ${currentNode.label} heading toward ${goalLabel}.`;

  const statusText = (() => {
    switch (sim.status) {
      case 'ready':
        return requiredNames
          ? `Goal: ${goalLabel} via ${requiredNames}. Press Step.`
          : `Goal: ${goalLabel}. Flip switches or press Step.`;
      case 'enroute':
        return `At ${currentNode.label}. Press Step to continue.`;
      case 'arrived':
        return requiredNames
          ? `Arrived at ${goalLabel} via ${requiredNames}!`
          : `Arrived at ${goalLabel}!`;
      case 'blocked': {
        const target =
          nodeById(visual, sim.blockedEdge?.to ?? '')?.label ?? 'next rail';
        return `Blocked between ${currentNode.label} and ${target}! Flip a switch or Reset.`;
      }
      case 'wrong-station':
        return `Reached ${currentNode.label}, not ${goalLabel}. Flip a switch or Reset.`;
      case 'missed-stop':
        return `Reached ${goalLabel}, but missed ${requiredNames}! Flip a switch or Reset.`;
    }
  })();

  const trailColor =
    sim.status === 'blocked' ||
    sim.status === 'wrong-station' ||
    sim.status === 'missed-stop'
      ? '#d97706'
      : '#16a34a';

  return (
    <section
      className="jr-trains"
      aria-label="Toy railway"
      data-revealed={revealed ? 'true' : undefined}
    >
      <svg
        className="jr-trains-svg"
        viewBox="0 -10 360 186"
        role="img"
        aria-label={svgLabel}
      >
        <rect
          x="2"
          y="2"
          width="356"
          height="172"
          rx="16"
          fill="#edf8ea"
          stroke="#9ecba1"
          strokeWidth="2.5"
        />
        <path
          d="M2 132Q92 108 184 128T358 118V158Q358 174 342 174H18Q2 174 2 158Z"
          fill="#dff2d8"
        />

        {visual.edges.map((edge) => {
          const from = nodeById(visual, edge.from);
          const to = nodeById(visual, edge.to);
          if (!from || !to) return null;
          const d = edgeCurve(from, to);
          const key = edgeKey(edge);
          const isActive = activeEdgeKeys.has(key);
          const isTravelled = travelledEdgeKeys.has(key);

          return (
            <g key={key}>
              <path
                d={d}
                fill="none"
                stroke="#8c6d53"
                strokeWidth="10"
                strokeDasharray="3 7"
                strokeLinecap="round"
                opacity={isActive ? 0.95 : 0.45}
              />
              <path
                d={d}
                fill="none"
                stroke={isActive ? '#0284c7' : '#94a3b8'}
                strokeWidth={isActive ? 5.2 : 3.6}
                strokeLinecap="round"
              />
              {isActive && !isTravelled && (
                <path
                  d={d}
                  fill="none"
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                  strokeDasharray="5 6"
                  strokeLinecap="round"
                />
              )}
              {isTravelled && (
                <path
                  d={d}
                  fill="none"
                  stroke={trailColor}
                  strokeWidth="5.8"
                  strokeLinecap="round"
                />
              )}
              {edge.blocked && (
                <g
                  transform={`translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2})`}
                >
                  <circle
                    r="10"
                    fill="#fef2f2"
                    stroke="#dc2626"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5"
                    stroke="#dc2626"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          );
        })}

        {visual.nodes.map((node) => {
          if (node.kind === 'switch') {
            const dir = activeSwitches[node.id] ?? 0;
            const targetEdge = visual.edges.find(
              (ed) => ed.from === node.id && ed.branch === dir,
            );
            const targetNode = targetEdge
              ? nodeById(visual, targetEdge.to)
              : undefined;
            const angle = targetNode
              ? (Math.atan2(targetNode.y - node.y, targetNode.x - node.x) *
                  180) /
                Math.PI
              : dir === 0
                ? -25
                : 25;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x} ${node.y})`}
                className={explore ? 'jr-trains-node-interactive' : undefined}
                onClick={explore ? () => handleToggleSwitch(node.id) : undefined}
              >
                {explore && (
                  <circle
                    r="18"
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                  />
                )}
                <g transform={`rotate(${angle})`}>
                  <path
                    d="M0 0H18"
                    stroke="#0f172a"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 -4L19 0L12 4Z"
                    fill="#facc15"
                    stroke="#0f172a"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </g>
                <circle
                  r="12"
                  fill="#fef3c7"
                  stroke="#b45309"
                  strokeWidth="2.2"
                />
                <text
                  y="4.5"
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="900"
                  fill="#451a03"
                >
                  {node.label}
                </text>
              </g>
            );
          }

          if (node.kind === 'station') {
            const isGoal = node.id === visual.goalId;
            const arrivedHere = sim.nodeId === node.id && sim.status === 'arrived';
            const wrongHere =
              sim.nodeId === node.id &&
              (sim.status === 'wrong-station' || sim.status === 'missed-stop');
            const bg = arrivedHere
              ? '#dcfce7'
              : wrongHere
                ? '#ffedd5'
                : isGoal
                  ? '#fef9c3'
                  : '#ffffff';
            const stroke = arrivedHere
              ? '#15803d'
              : wrongHere
                ? '#c2410c'
                : isGoal
                  ? '#d97706'
                  : '#475569';

            return (
              <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
                <path
                  d="M-24 -7L0 -18L24 -7Z"
                  fill={isGoal ? '#f59e0b' : '#64748b'}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <rect
                  x="-25"
                  y="-7"
                  width="50"
                  height="22"
                  rx="7"
                  fill={bg}
                  stroke={stroke}
                  strokeWidth={isGoal ? 2.4 : 1.8}
                />
                <text
                  y="8"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="900"
                  fill="#0f172a"
                >
                  {node.label}
                </text>
                {isGoal && (
                  <circle
                    cx="23"
                    cy="-12"
                    r="6.5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          }

          if (node.kind === 'via') {
            const picked = sim.visitedVia.includes(node.id);
            return (
              <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
                <rect
                  x="-23"
                  y="-11"
                  width="46"
                  height="22"
                  rx="11"
                  fill={picked ? '#bbf7d0' : '#ccfbf1'}
                  stroke={picked ? '#15803d' : '#0f766e'}
                  strokeWidth="2.1"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="850"
                  fill="#0f172a"
                >
                  {picked ? `✓ ${node.label}` : node.label}
                </text>
              </g>
            );
          }

          if (node.kind === 'start') {
            return (
              <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
                <rect
                  x="-22"
                  y="-11"
                  width="44"
                  height="22"
                  rx="8"
                  fill="#e0f2fe"
                  stroke="#0369a1"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="850"
                  fill="#0c4a6e"
                >
                  {node.label}
                </text>
              </g>
            );
          }

          return (
            <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
              <rect
                x="-21"
                y="-10"
                width="42"
                height="20"
                rx="9"
                fill="#f8fafc"
                stroke="#64748b"
                strokeWidth="1.6"
              />
              <text
                y="3.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="800"
                fill="#334155"
              >
                {node.label}
              </text>
            </g>
          );
        })}

        <ToyTrain
          x={trainX}
          y={trainY}
          blocked={sim.status === 'blocked'}
        />
      </svg>

      {explore && (
        <>
          <output className="jr-trains-status" aria-live="polite">
            {statusText}
          </output>
          <div className="jr-trains-controls">
            <div
              className="jr-trains-switches"
              role="group"
              aria-label="Track switches"
            >
              {switchesList.map((sw) => {
                const dir = switches[sw.id] ?? 0;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    className="jr-trains-switch-btn"
                    data-dir={dir}
                    onClick={() => handleToggleSwitch(sw.id)}
                  >
                    Switch {sw.label}: {dir === 0 ? 'Up' : 'Down'}
                  </button>
                );
              })}
            </div>
            <div
              className="jr-trains-actions"
              role="group"
              aria-label="Train controls"
            >
              <button
                type="button"
                className="jr-trains-step"
                disabled={!canStep}
                onClick={handleStep}
              >
                Step
              </button>
              <button
                type="button"
                disabled={isResetDisabled}
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
