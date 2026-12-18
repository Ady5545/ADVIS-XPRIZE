import React, { useEffect, useState } from 'react';
import type { BodyOrganId, LifePartId, LifeVisual, PlantPartId } from './life.mts';
import './life.css';

type PartMeta = {
  label: string;
  clue: string;
  revealedLocation: string;
  badge: { x: number; y: number; w: number; lineTo: [number, number] };
};

const PLANT_ORDER: readonly PlantPartId[] = ['roots', 'stem', 'leaf', 'flower'];
const BODY_ORDER: readonly BodyOrganId[] = ['brain', 'lungs', 'heart', 'stomach'];

const PART_META: Record<LifePartId, PartMeta> = {
  roots: {
    label: 'Roots',
    clue: 'underground, branching into the damp brown soil.',
    revealedLocation: 'underground in the soil',
    badge: { x: 248, y: 158, w: 94, lineTo: [228, 173] },
  },
  stem: {
    label: 'Stem',
    clue: 'upright green stalk joining the roots below to the leaves and top.',
    revealedLocation: 'the upright stalk above the soil',
    badge: { x: 42, y: 112, w: 88, lineTo: [173, 127] },
  },
  leaf: {
    label: 'Leaf',
    clue: 'flat green blade with fine veins facing the sunlight.',
    revealedLocation: 'flat green blades along the stem',
    badge: { x: 256, y: 74, w: 88, lineTo: [242, 82] },
  },
  flower: {
    label: 'Flower',
    clue: 'ring of colourful petals around a pollen centre at the top.',
    revealedLocation: 'at the top of the plant',
    badge: { x: 238, y: 27, w: 98, lineTo: [211, 43] },
  },
  brain: {
    label: 'Brain',
    clue: 'inside the head, protected by the rounded skull.',
    revealedLocation: 'inside the head',
    badge: { x: 248, y: 26, w: 94, lineTo: [204, 41] },
  },
  lungs: {
    label: 'Lungs',
    clue: 'a pair inside the chest, either side of the centre.',
    revealedLocation: 'on both sides inside the chest',
    badge: { x: 18, y: 103, w: 92, lineTo: [148, 118] },
  },
  heart: {
    label: 'Heart',
    clue: 'inside the chest, tucked between the two lungs.',
    revealedLocation: 'inside the chest between the lungs',
    badge: { x: 248, y: 106, w: 94, lineTo: [195, 121] },
  },
  stomach: {
    label: 'Stomach',
    clue: 'below the chest in the upper belly.',
    revealedLocation: 'below the chest in the upper belly',
    badge: { x: 246, y: 155, w: 100, lineTo: [205, 170] },
  },
};

function Callout({ part }: { part: LifePartId }) {
  const { label, badge } = PART_META[part];
  const h = 30;
  const cy = badge.y + h / 2;
  const startX = badge.lineTo[0] < badge.x ? badge.x : badge.x + badge.w;
  return (
    <g className="jr-life-callout">
      <line x1={startX} y1={cy} x2={badge.lineTo[0]} y2={badge.lineTo[1]} />
      <circle cx={badge.lineTo[0]} cy={badge.lineTo[1]} r="3.5" fill="#1f5a6e" />
      <rect x={badge.x} y={badge.y} width={badge.w} height={h} rx="15" />
      <text x={badge.x + badge.w / 2} y={cy + 5} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function PlantScene({
  active,
  canExplore,
  onSelect,
}: {
  active: LifePartId | null;
  canExplore: boolean;
  onSelect: (part: PlantPartId) => void;
}) {
  const partClass = (part: PlantPartId) =>
    'jr-life-part' + (active && active !== part ? ' jr-life-part-dim' : '');
  const tap = (part: PlantPartId) => (canExplore ? () => onSelect(part) : undefined);

  return (
    <>
      <g transform="translate(46 36)">
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + 30 * i + ')'}
            d="M0 -22v-6"
            stroke="#e3992b"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ))}
        <circle r="16" fill="#ffd25a" stroke="#d88d21" strokeWidth="2" />
      </g>
      <path
        d="M270 42C258 42 259 27 272 29C278 16 298 18 302 30C314 25 325 38 314 42Z"
        fill="#ffffff"
        opacity=".8"
      />
      <path d="M0 144Q90 138 180 143T360 142V156H0Z" fill="#b97f53" />
      <path d="M0 154Q95 149 180 154T360 153V210H0Z" fill="#875439" />
      {[
        [28, 168],
        [66, 186],
        [96, 163],
        [270, 189],
        [304, 166],
        [334, 184],
      ].map(([x, y], idx) => (
        <ellipse key={idx} cx={x} cy={y} rx="5.5" ry="2.8" fill="#e5b887" opacity=".48" />
      ))}
      {[42, 74, 288, 322].map(x => (
        <path
          key={x}
          d={`M${x} 142l-4 -9m4 9l1 -11m-1 11l5 -8`}
          stroke="#59ab64"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      ))}

      <g className={partClass('roots')} onClick={tap('roots')}>
        {active === 'roots' && <ellipse className="jr-life-halo" cx="180" cy="171" rx="64" ry="27" />}
        <g fill="none" strokeLinecap="round">
          <path
            d="M180 144Q176 168 182 195M179 152Q154 159 132 174M152 161Q144 176 136 188M179 169Q163 180 154 193M181 154Q205 160 227 173M208 162Q217 177 224 188M181 172Q196 183 207 194"
            stroke="#6a3d24"
            strokeWidth="8.5"
          />
          <path
            d="M180 144Q176 168 182 195M179 152Q154 159 132 174M152 161Q144 176 136 188M179 169Q163 180 154 193M181 154Q205 160 227 173M208 162Q217 177 224 188M181 172Q196 183 207 194"
            stroke="#f7e3ba"
            strokeWidth="4.5"
          />
        </g>
        {canExplore && <ellipse cx="180" cy="171" rx="64" ry="27" fill="transparent" />}
      </g>

      <g className={partClass('stem')} onClick={tap('stem')}>
        {active === 'stem' && <rect className="jr-life-halo" x="167" y="67" width="26" height="78" rx="13" />}
        <path d="M180 145Q178 106 180 65" stroke="#215e38" strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M180 145Q178 106 180 65" stroke="#47a868" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <path d="M172 144Q180 140 188 144" stroke="#317c4c" strokeWidth="3" strokeLinecap="round" fill="none" />
        {canExplore && <rect x="164" y="67" width="32" height="78" rx="14" fill="transparent" />}
      </g>

      <g className={partClass('leaf')} onClick={tap('leaf')}>
        {active === 'leaf' && (
          <>
            <ellipse className="jr-life-halo" cx="134" cy="99" rx="37" ry="18" transform="rotate(20 134 99)" />
            <ellipse className="jr-life-halo" cx="225" cy="82" rx="37" ry="18" transform="rotate(-20 225 82)" />
          </>
        )}
        <path d="M176 116Q169 112 162 110M183 98Q191 94 197 92" stroke="#215e38" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M165 110C138 118 112 104 103 86C128 80 156 89 165 110Z"
          fill="#5bc67a"
          stroke="#215e38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M164 109Q136 99 109 89M145 103L138 90M131 98L125 107"
          fill="none"
          stroke="#215e38"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M194 92C221 100 247 86 256 68C231 62 203 71 194 92Z"
          fill="#5bc67a"
          stroke="#215e38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M195 91Q223 81 250 71M214 85L221 72M228 80L234 89"
          fill="none"
          stroke="#215e38"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {canExplore && (
          <>
            <ellipse cx="134" cy="99" rx="38" ry="20" transform="rotate(20 134 99)" fill="transparent" />
            <ellipse cx="225" cy="82" rx="38" ry="20" transform="rotate(-20 225 82)" fill="transparent" />
          </>
        )}
      </g>

      <g className={partClass('flower')} onClick={tap('flower')}>
        {active === 'flower' && <circle className="jr-life-halo" cx="180" cy="44" r="33" />}
        <path
          d="M170 62Q180 71 190 62Q185 56 180 59Q175 56 170 62Z"
          fill="#3b9459"
          stroke="#215e38"
          strokeWidth="2"
        />
        {[0, 60, 120, 180, 240, 300].map(angle => (
          <ellipse
            key={angle}
            cx="180"
            cy="24"
            rx="10.5"
            ry="15"
            fill="#f386b2"
            stroke="#993460"
            strokeWidth="2.2"
            transform={`rotate(${angle} 180 44)`}
          />
        ))}
        <circle cx="180" cy="44" r="12" fill="#ffd65b" stroke="#bd7b19" strokeWidth="2.2" />
        {[
          [176, 40],
          [184, 41],
          [180, 45],
          [176, 48],
          [184, 48],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.4" fill="#bd7b19" />
        ))}
        {canExplore && <circle cx="180" cy="44" r="34" fill="transparent" />}
      </g>

      {active && <Callout part={active} />}
    </>
  );
}

function BodyScene({
  active,
  canExplore,
  onSelect,
}: {
  active: LifePartId | null;
  canExplore: boolean;
  onSelect: (part: BodyOrganId) => void;
}) {
  const partClass = (part: BodyOrganId) =>
    'jr-life-part' + (active && active !== part ? ' jr-life-part-dim' : '');
  const tap = (part: BodyOrganId) => (canExplore ? () => onSelect(part) : undefined);

  return (
    <>
      <ellipse cx="149" cy="47" rx="4.5" ry="7.5" fill="#f5d2b0" stroke="#4b647d" strokeWidth="2" />
      <ellipse cx="211" cy="47" rx="4.5" ry="7.5" fill="#f5d2b0" stroke="#4b647d" strokeWidth="2" />
      <ellipse cx="180" cy="45" rx="29" ry="33" fill="#fae0c6" stroke="#4b647d" strokeWidth="2.6" />
      <path
        d="M167 74V87Q132 90 123 114L117 194Q117 203 126 203Q134 203 136 192L140 138V205H220V138L224 192Q226 203 234 203Q243 203 243 194L237 114Q228 90 193 87V74Z"
        fill="#fae0c6"
        stroke="#4b647d"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <ellipse
        cx="180"
        cy="42"
        rx="23"
        ry="24"
        fill="#fffaf2"
        stroke="#b8cade"
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />
      <path
        d="M144 96Q180 91 216 96V196Q180 201 144 196Z"
        fill="#fffaf2"
        stroke="#b8cade"
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />
      <path
        d="M149 107Q162 103 174 107M148 119Q161 115 172 119M149 131Q160 127 170 131M211 107Q198 103 186 107M212 119Q199 115 188 119M211 131Q200 127 190 131"
        fill="none"
        stroke="#d5e1ec"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M146 148Q180 140 214 148" fill="none" stroke="#b9cadb" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M176 74V153" fill="none" stroke="#e9c8bc" strokeWidth="4" strokeLinecap="round" />

      <g className={partClass('brain')} onClick={tap('brain')}>
        {active === 'brain' && <ellipse className="jr-life-halo" cx="180" cy="41" rx="23" ry="20" />}
        <path d="M177 56V70H183V56" fill="#ebb0bd" stroke="#99435c" strokeWidth="1.6" />
        <path
          d="M180 23C164 23 159 34 161 44C160 53 168 58 178 56L180 56Z"
          fill="#f59fb2"
          stroke="#99435c"
          strokeWidth="2"
        />
        <path
          d="M180 23C196 23 201 34 199 44C200 53 192 58 182 56L180 56Z"
          fill="#f59fb2"
          stroke="#99435c"
          strokeWidth="2"
        />
        <path
          d="M166 34Q173 30 176 37M165 44Q172 41 176 48M194 34Q187 30 184 37M195 44Q188 41 184 48"
          fill="none"
          stroke="#a64c67"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {canExplore && <circle cx="180" cy="41" r="24" fill="transparent" />}
      </g>

      <g className={partClass('lungs')} onClick={tap('lungs')}>
        {active === 'lungs' && (
          <>
            <ellipse className="jr-life-halo" cx="161" cy="120" rx="18" ry="25" />
            <ellipse className="jr-life-halo" cx="199" cy="120" rx="18" ry="25" />
          </>
        )}
        <path
          d="M180 76V103M180 103L168 113M180 103L192 113"
          fill="none"
          stroke="#4b7994"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M180 76V103M180 103L168 113M180 103L192 113"
          fill="none"
          stroke="#cce6f4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M175 100C161 96 147 108 147 128C147 139 154 143 166 142C173 141 176 134 176 121Z"
          fill="#f7b4a0"
          stroke="#9e493b"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M185 100C199 96 213 108 213 128C213 139 206 143 195 142C191 141 191 135 191 128C191 119 187 113 185 109Z"
          fill="#f7b4a0"
          stroke="#9e493b"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M167 113L157 122M165 123L156 132M193 113L203 122M196 123L204 132"
          fill="none"
          stroke="#c96d5c"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {canExplore && (
          <>
            <ellipse cx="159" cy="120" rx="18" ry="25" fill="transparent" />
            <ellipse cx="201" cy="120" rx="18" ry="25" fill="transparent" />
          </>
        )}
      </g>

      <g className={partClass('heart')} onClick={tap('heart')}>
        {active === 'heart' && <circle className="jr-life-halo" cx="183" cy="122" r="17" />}
        <path d="M179 111V104M185 110L189 103" stroke="#7d9ac9" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M180 112C173 108 168 116 171 125C173 131 182 136 188 136C194 136 196 126 193 118C190 111 184 109 180 112Z"
          fill="#e0565d"
          stroke="#7e1f29"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M175 117Q175 123 180 127" fill="none" stroke="#ffadb0" strokeWidth="2" strokeLinecap="round" />
        {canExplore && <circle cx="183" cy="122" r="17" fill="transparent" />}
      </g>

      <g className={partClass('stomach')} onClick={tap('stomach')}>
        {active === 'stomach' && <ellipse className="jr-life-halo" cx="185" cy="170" rx="25" ry="18" />}
        <path
          d="M175 151C174 162 165 168 166 177C167 186 182 189 195 184C206 179 209 167 202 159C196 153 187 159 183 166C181 161 181 155 181 151Z"
          fill="#f7bc67"
          stroke="#8a5216"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M174 176Q183 181 193 177" fill="none" stroke="#ffe1a8" strokeWidth="2" strokeLinecap="round" />
        {canExplore && <ellipse cx="185" cy="170" rx="25" ry="18" fill="transparent" />}
      </g>

      {active && <Callout part={active} />}
    </>
  );
}

export function LifeBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: LifeVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const [inspected, setInspected] = useState<LifePartId | null>(null);
  useEffect(() => {
    setInspected(null);
  }, [visual.topic, visual.focus]);

  const canExplore = interactive && !revealed;
  const activePart: LifePartId | null = revealed ? visual.focus : canExplore ? inspected : null;
  const isPlant = visual.topic === 'plant-parts';
  const parts = isPlant ? PLANT_ORDER : BODY_ORDER;

  const svgLabel = revealed
    ? `${PART_META[visual.focus].label} highlighted — ${PART_META[visual.focus].revealedLocation}`
    : activePart
      ? `${PART_META[activePart].label} selected — ${PART_META[activePart].clue}`
      : isPlant
        ? 'Flowering plant diagram showing roots underground, stem, leaves and flower'
        : 'Human body cutaway diagram showing organs inside the head, chest and upper belly';

  const statusText = revealed
    ? `${PART_META[visual.focus].label}: ${PART_META[visual.focus].revealedLocation}.`
    : canExplore
      ? inspected
        ? `${PART_META[inspected].label} — ${PART_META[inspected].clue}`
        : isPlant
          ? 'Tap a part of the plant to inspect it.'
          : 'Tap an organ in the body to inspect where it sits.'
      : '';

  const togglePart = (part: LifePartId) => {
    setInspected(current => (current === part ? null : part));
  };

  const rootClass = [
    'jr-life',
    isPlant ? 'jr-life-plant' : 'jr-life-body',
    canExplore ? 'jr-life-interactive' : '',
    revealed ? 'jr-life-revealed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} data-revealed={revealed ? 'true' : undefined}>
      <svg role="img" aria-label={svgLabel} viewBox="0 0 360 210">
        {isPlant ? (
          <PlantScene active={activePart} canExplore={canExplore} onSelect={togglePart} />
        ) : (
          <BodyScene active={activePart} canExplore={canExplore} onSelect={togglePart} />
        )}
      </svg>

      <div role="status" className="jr-life-status">
        {statusText}
      </div>

      {canExplore && (
        <div
          className="jr-life-controls"
          role="group"
          aria-label={isPlant ? 'Inspect parts of the plant' : 'Inspect organs inside the body'}
        >
          {parts.map(part => (
            <button
              key={part}
              type="button"
              aria-pressed={activePart === part}
              onClick={() => togglePart(part)}
            >
              {PART_META[part].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
