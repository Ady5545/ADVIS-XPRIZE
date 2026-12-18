import { useEffect, useId, useState } from 'react';
import {
  comicState,
  describeComic,
  type ComicAnimal,
  type ComicBackdrop,
  type ComicMood,
  type ComicProp,
  type ComicVisual,
} from './comics.mts';
import './comics.css';

function BubbleCard({
  side,
  speakerName,
  text,
  blank,
  active,
  tone,
}: {
  side: 'left' | 'right' | 'both';
  speakerName: string;
  text: string | null;
  blank: boolean;
  active: boolean;
  tone?: string | null;
}) {
  const hasMarkBlank = Boolean(text && text.endsWith(' ▢'));
  const bodyText = hasMarkBlank && text ? text.slice(0, -2) : text;

  return (
    <div
      className={`jr-comic-bubble jr-comic-bubble-${side}`}
      data-blank={blank && !text ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
    >
      <span className="jr-comic-speaker">{speakerName}</span>
      {text ? (
        <p className="jr-comic-line">
          {bodyText}
          {hasMarkBlank && (
            <>
              {' '}
              <mark className="jr-comic-blank" aria-label="blank punctuation mark">
                ▢
              </mark>
            </>
          )}
        </p>
      ) : (
        <p className="jr-comic-placeholder" aria-label={`${speakerName} waiting for line`}>
          ?
        </p>
      )}
      {tone && active && <span className="jr-comic-tone">{tone}</span>}
    </div>
  );
}

function BackdropArt({ backdrop, gradId }: { backdrop: ComicBackdrop; gradId: string }) {
  const indoor = backdrop === 'playroom' || backdrop === 'library' || backdrop === 'studio';
  const twilight = backdrop === 'camp';
  const rainy = backdrop === 'rain' || backdrop === 'cobble';

  const skyTop = twilight
    ? '#2b3d6d'
    : rainy
      ? '#b7d6ea'
      : indoor
        ? '#fff2d8'
        : '#9ee1ff';
  const skyBottom = twilight
    ? '#576ea3'
    : rainy
      ? '#e2f0f8'
      : indoor
        ? '#ffe5be'
        : '#e7f8ff';
  const groundFill =
    backdrop === 'playroom'
      ? '#f2b880'
      : backdrop === 'library'
        ? '#c99364'
        : backdrop === 'studio'
          ? '#d7b48a'
          : backdrop === 'porch'
            ? '#d9a46d'
            : backdrop === 'track'
              ? '#e78f6c'
              : backdrop === 'cobble'
                ? '#a8b7c9'
                : backdrop === 'camp'
                  ? '#3f7655'
                  : '#7fd476';

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="420" height="175" fill={`url(#${gradId})`} />

      {!indoor && !twilight && !rainy && (
        <g>
          <circle cx="364" cy="30" r="18" fill="#ffd95c" stroke="#e4a429" strokeWidth="2.5" />
          <g fill="#ffffff" opacity="0.88">
            <ellipse cx="78" cy="30" rx="26" ry="11" />
            <ellipse cx="95" cy="25" rx="18" ry="10" />
            <ellipse cx="235" cy="24" rx="22" ry="9" />
          </g>
        </g>
      )}

      {twilight && (
        <g fill="#fff4a8">
          <circle cx="362" cy="28" r="13" />
          <circle cx="368" cy="25" r="11" fill={skyTop} />
          <circle cx="62" cy="22" r="2.2" />
          <circle cx="145" cy="32" r="1.8" />
          <circle cx="268" cy="20" r="2.3" />
          <circle cx="312" cy="40" r="1.7" />
        </g>
      )}

      {rainy && (
        <g>
          <g fill="#879db5" stroke="#5d7490" strokeWidth="2">
            <path d="M52 32A14 14 0 0 1 78 24A16 16 0 0 1 110 28A12 12 0 1 1 112 46H54A12 12 0 0 1 52 32Z" />
            <path d="M294 30A13 13 0 0 1 319 22A15 15 0 0 1 349 27A11 11 0 1 1 351 44H296A11 11 0 0 1 294 30Z" />
          </g>
          <g stroke="#4b9bd1" strokeWidth="2.4" strokeLinecap="round">
            {[64, 92, 134, 178, 224, 266, 308, 340].map((rx, idx) => (
              <path key={rx} d={`M${rx} ${48 + (idx % 2) * 14} l-5 12`} />
            ))}
          </g>
        </g>
      )}

      {indoor && (
        <g opacity="0.45" stroke="#d3a679" strokeWidth="2">
          <path d="M0 112H420" />
          <rect x="28" y="20" width="66" height="48" rx="6" fill="#cdeeff" stroke="#9e7450" />
          <path d="M61 20V68M28 44H94" stroke="#9e7450" />
        </g>
      )}

      {backdrop === 'hill' && (
        <g>
          <path d="M0 132 Q120 88 240 120 T420 112 V175 H0Z" fill="#9de089" />
          <path d="M250 105 Q325 78 395 106" fill="none" stroke="#d94f4f" strokeWidth="7" strokeLinecap="round" />
          <path d="M268 101 V112 M302 93 V112 M342 93 V112 M376 101 V112" stroke="#9e2f2f" strokeWidth="3" />
        </g>
      )}

      <rect x="0" y="124" width="420" height="51" fill={groundFill} />
      <path d="M0 124H420" stroke="#2f3b54" strokeOpacity="0.18" strokeWidth="2" />

      {backdrop === 'porch' && (
        <g stroke="#9b6738" strokeWidth="2" opacity="0.6">
          <path d="M0 141H420M0 158H420" />
        </g>
      )}

      {backdrop === 'pond' && (
        <ellipse cx="210" cy="148" rx="135" ry="22" fill="#46bee8" stroke="#28799e" strokeWidth="2.5" />
      )}

      {backdrop === 'track' && (
        <g>
          <path d="M0 146H420" stroke="#ffffff" strokeWidth="3" strokeDasharray="16 12" />
        </g>
      )}

      {backdrop === 'camp' && (
        <path d="M292 126L335 72L378 126Z" fill="#f28c4b" stroke="#2c244d" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </g>
  );
}

function PropArt({ prop }: { prop: ComicProp }) {
  switch (prop) {
    case 'balloon':
      return (
        <g>
          <path d="M40 126V48M40 62Q72 48 105 58" stroke="#7c4f2d" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="105" cy="44" rx="46" ry="26" fill="#51b85c" stroke="#276e39" strokeWidth="2.5" />
          <ellipse cx="75" cy="36" rx="28" ry="20" fill="#64cf6e" />
          <path d="M126 52Q132 70 120 82" fill="none" stroke="#fff7e2" strokeWidth="2.2" />
          <ellipse cx="127" cy="42" rx="12" ry="15" fill="#ff5468" stroke="#992136" strokeWidth="2.5" />
          <circle cx="123" cy="37" r="3" fill="#ffd1d8" />
        </g>
      );
    case 'gift':
      return (
        <g transform="translate(210 122)">
          <rect x="-26" y="-12" width="52" height="32" rx="5" fill="#ff748c" stroke="#2c244d" strokeWidth="2.5" />
          <rect x="-5" y="-12" width="10" height="32" fill="#ffd54d" stroke="#2c244d" strokeWidth="2" />
          <rect x="-30" y="-26" width="60" height="12" rx="4" transform="rotate(-14 -24 -20)" fill="#ff94a7" stroke="#2c244d" strokeWidth="2.5" />
          <path
            d="M0 -56 L6 -42 L21 -40 L10 -30 L13 -16 L0 -23 L-13 -16 L-10 -30 L-21 -40 L-6 -42 Z"
            fill="#ffe054"
            stroke="#b5711a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'tower':
      return (
        <g transform="translate(212 132)" stroke="#2c244d" strokeWidth="2.3">
          <rect x="-26" y="-22" width="52" height="22" rx="4" fill="#ff7e67" />
          <rect x="-22" y="-44" width="44" height="22" rx="4" fill="#52d1c4" />
          <rect x="-18" y="-66" width="36" height="22" rx="4" fill="#ffd65a" />
          <rect x="-14" y="-86" width="28" height="20" rx="4" fill="#9a7bf0" />
          <path d="M0 -86V-108" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 -108L20 -100L0 -92Z" fill="#ff5470" />
        </g>
      );
    case 'hat':
      return (
        <g transform="translate(218 122)">
          <ellipse cx="0" cy="4" rx="42" ry="20" fill="#4ab35a" stroke="#246334" strokeWidth="2.5" />
          <ellipse cx="-24" cy="10" rx="22" ry="15" fill="#5ec96e" />
          <ellipse cx="22" cy="-2" rx="23" ry="8" fill="#3a9ff5" stroke="#1e498a" strokeWidth="2.3" />
          <path d="M10 -2Q22 -24 34 -2Z" fill="#5ec0ff" stroke="#1e498a" strokeWidth="2.3" />
          <path d="M11 -4H33" stroke="#ffd24d" strokeWidth="3.5" />
        </g>
      );
    case 'umbrella':
      return (
        <g transform="translate(256 76)">
          <path d="M-54 14Q0 -38 54 14Z" fill="#ffcf3d" stroke="#2c244d" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M-20 14Q0 -34 20 14" fill="none" stroke="#d8861e" strokeWidth="2.2" />
          <path d="M0 14V68Q0 76 -8 76" fill="none" stroke="#6f4733" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'muffins':
      return (
        <g transform="translate(210 132)">
          <polygon points="-58,18 -42,-4 42,-4 58,18" fill="#fff4e0" stroke="#c8534b" strokeWidth="2.4" />
          <path d="M-30 7H30M-16 -2L-22 16M16 -2L22 16" stroke="#e4685e" strokeWidth="3" />
          {[-18, 0, 18].map((mx) => (
            <g key={mx} transform={`translate(${mx} -6)`}>
              <path d="M-9 0L-6 10H6L9 0Z" fill="#f7a05b" stroke="#2c244d" strokeWidth="2" />
              <path d="M-11 0Q0 -13 11 0Z" fill="#d98744" stroke="#2c244d" strokeWidth="2" />
              <circle cx="-3" cy="-4" r="1.8" fill="#703582" />
              <circle cx="3" cy="-3" r="1.8" fill="#703582" />
            </g>
          ))}
        </g>
      );
    case 'turtle':
      return (
        <g transform="translate(212 145)">
          <ellipse cx="0" cy="4" rx="44" ry="12" fill="#7fe077" stroke="#287a3d" strokeWidth="2.4" />
          <path d="M0 4L38 -2" stroke="#46bee8" strokeWidth="3" />
          <path d="M-18 2Q0 -20 18 2Z" fill="#469e5c" stroke="#1e4d2c" strokeWidth="2.4" />
          <circle cx="22" cy="-5" r="7" fill="#7fd668" stroke="#1e4d2c" strokeWidth="2.2" />
          <circle cx="24" cy="-7" r="1.6" fill="#2c244d" />
        </g>
      );
    case 'ribbon':
      return (
        <g transform="translate(210 116)">
          <path d="M-46 -32V26M46 -32V26" stroke="#6f4733" strokeWidth="5" strokeLinecap="round" />
          <path d="M-46 -22Q0 -8 46 -22V-8Q0 6 -46 -8Z" fill="#ff5e73" stroke="#2c244d" strokeWidth="2.2" />
          <path d="M-20 -16V-2M0 -13V1M20 -16V-2" stroke="#fff7e2" strokeWidth="4" />
        </g>
      );
    case 'books':
      return (
        <g transform="translate(210 114)" stroke="#2c244d" strokeWidth="2.2">
          <rect x="-48" y="-36" width="96" height="54" rx="5" fill="#d9a16c" />
          <rect x="-42" y="-30" width="84" height="20" fill="#a87043" />
          <rect x="-42" y="-4" width="84" height="18" fill="#a87043" />
          <rect x="-36" y="-28" width="12" height="18" fill="#52b6e8" />
          <rect x="-22" y="-28" width="12" height="18" fill="#ff8468" />
          <rect x="-8" y="-28" width="12" height="18" fill="#ffd454" />
          <rect x="8" y="-2" width="28" height="14" rx="3" fill="#82cf8a" />
        </g>
      );
    case 'prints':
      return (
        <g>
          {[
            [156, 146],
            [188, 138],
            [222, 148],
            [256, 140],
            [288, 146],
          ].map(([px, py], i) => (
            <g key={i} transform={`translate(${px} ${py})`} fill="#75492b" opacity="0.88">
              <ellipse cx="0" cy="0" rx="6" ry="4.5" />
              <circle cx="-6" cy="-5" r="2.2" />
              <circle cx="0" cy="-6" r="2.2" />
              <circle cx="6" cy="-5" r="2.2" />
            </g>
          ))}
        </g>
      );
    case 'lantern':
      return (
        <g>
          <g transform="translate(166 108)">
            <circle cx="0" cy="10" r="24" fill="#ffe980" opacity="0.45" />
            <rect x="-10" y="-2" width="20" height="24" rx="5" fill="#ffd24c" stroke="#2c244d" strokeWidth="2.4" />
            <path d="M-8 -2Q0 -14 8 -2" fill="none" stroke="#2c244d" strokeWidth="2.4" />
            <path d="M-12 22H12" stroke="#2c244d" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g transform="translate(226 112)">
            <path d="M0 -24V22" stroke="#6f4733" strokeWidth="5" strokeLinecap="round" />
            <path d="M-16 -20H18L26 -12L18 -4H-16Z" fill="#f7c873" stroke="#2c244d" strokeWidth="2.2" />
          </g>
        </g>
      );
    case 'flowerpot':
      return (
        <g transform="translate(216 132)">
          <ellipse cx="-10" cy="14" rx="22" ry="7" fill="#6b442a" />
          <polygon points="-20,12 -14,-10 -2,-10 0,12" fill="#d96b43" stroke="#2c244d" strokeWidth="2.2" />
          <polygon points="2,12 8,-4 18,4 12,14" fill="#d96b43" stroke="#2c244d" strokeWidth="2.2" />
          <path d="M-10 -10Q-20 -26 -28 -22" fill="none" stroke="#47a455" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-28" cy="-22" r="5" fill="#ff9ac2" stroke="#2c244d" strokeWidth="1.8" />
          <g transform="translate(30 4)">
            <circle cx="0" cy="0" r="14" fill="#ffffff" stroke="#2c244d" strokeWidth="2.3" />
            <polygon points="0,-6 5,-2 3,4 -3,4 -5,-2" fill="#2c244d" />
          </g>
        </g>
      );
    case 'oak':
      return (
        <g>
          <path d="M36 140V32M36 78Q84 78 134 82" stroke="#784b2c" strokeWidth="15" strokeLinecap="round" fill="none" />
          <ellipse cx="64" cy="24" rx="54" ry="22" fill="#4aa854" stroke="#255c2f" strokeWidth="2.5" />
          <ellipse cx="122" cy="30" rx="32" ry="16" fill="#5cc265" />
          {[238, 256, 274, 360, 378].map((rx, i) => (
            <path
              key={rx}
              d={`M${rx} 152 Q${rx + (i % 2 ? 6 : -6)} 114 ${rx} 82`}
              stroke="#459a4e"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </g>
      );
    case 'puddle':
      return (
        <g transform="translate(206 146)">
          <ellipse cx="0" cy="4" rx="68" ry="15" fill="#63ccf7" stroke="#2b7ca8" strokeWidth="2.4" />
          <ellipse cx="-14" cy="2" rx="30" ry="6" fill="#b7ecff" opacity="0.65" />
          <path d="M-24 -6L-32 -16M0 -9V-20M24 -6L32 -16" stroke="#53c2f0" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'paint':
      return (
        <g transform="translate(210 124)">
          <rect x="-54" y="6" width="108" height="12" rx="4" fill="#e5b37d" stroke="#2c244d" strokeWidth="2.2" />
          <rect x="-12" y="-14" width="24" height="20" rx="4" fill="#51c472" stroke="#2c244d" strokeWidth="2.2" />
          <rect x="-14" y="-18" width="28" height="6" rx="2" fill="#e6ecf5" stroke="#2c244d" strokeWidth="2" />
          <rect x="-46" y="-22" width="24" height="26" rx="3" fill="#fffdf6" stroke="#2c244d" strokeWidth="2" />
          <polygon points="-34,-18 -42,-4 -26,-4" fill="#3b9c57" />
          <rect x="24" y="-16" width="22" height="20" rx="3" fill="#fffdf6" stroke="#2c244d" strokeWidth="2" />
          <ellipse cx="35" cy="-6" rx="6" ry="4" fill="#82db95" />
        </g>
      );
  }
}

function MoodFace({ mood }: { mood: ComicMood }) {
  return (
    <g>
      {(mood === 'happy' || mood === 'proud' || mood === 'excited') && (
        <>
          <circle cx="-13" cy="6" r="3.4" fill="#ff8ba7" opacity="0.58" />
          <circle cx="13" cy="6" r="3.4" fill="#ff8ba7" opacity="0.58" />
        </>
      )}

      {mood === 'happy' && (
        <>
          <path d="M-10 -2Q-7 -6 -4 -2M4 -2Q7 -6 10 -2" fill="none" stroke="#2c244d" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M-6 5Q0 11 6 5" fill="none" stroke="#2c244d" strokeWidth="2.3" strokeLinecap="round" />
        </>
      )}

      {mood === 'proud' && (
        <>
          <path d="M-10 -3Q-7 -7 -4 -3M4 -3Q7 -7 10 -3" fill="none" stroke="#2c244d" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-7 4Q0 12 7 4Z" fill="#ff738f" stroke="#2c244d" strokeWidth="2" />
          <path d="M22 -24L25 -18L31 -17L26 -13L27 -7L22 -10L17 -7L18 -13L13 -17L19 -18Z" fill="#ffd94a" stroke="#b5711a" strokeWidth="1.4" />
        </>
      )}

      {mood === 'excited' && (
        <>
          <path d="M-11 -9L-4 -11M4 -11L11 -9" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="-7" cy="-3" r="3" fill="#2c244d" />
          <circle cx="7" cy="-3" r="3" fill="#2c244d" />
          <circle cx="-8" cy="-4" r="1.1" fill="#ffffff" />
          <circle cx="6" cy="-4" r="1.1" fill="#ffffff" />
          <path d="M-7 4Q0 13 7 4Z" fill="#ff738f" stroke="#2c244d" strokeWidth="2" />
          <path d="M-23 -20L-28 -25M23 -20L28 -25M0 -28V-34" stroke="#f5a623" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {mood === 'calm' && (
        <>
          <circle cx="-7" cy="-2" r="2.5" fill="#2c244d" />
          <circle cx="7" cy="-2" r="2.5" fill="#2c244d" />
          <path d="M-5 5Q0 8 5 5" fill="none" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
        </>
      )}

      {mood === 'sad' && (
        <>
          <path d="M-11 -7L-4 -9M11 -7L4 -9" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="-7" cy="-2" r="2.4" fill="#2c244d" />
          <circle cx="7" cy="-2" r="2.4" fill="#2c244d" />
          <path d="M11 1Q15 7 11 10Q7 7 11 1Z" fill="#63ccf7" stroke="#287ca8" strokeWidth="1.2" />
          <path d="M-6 9Q0 4 6 9" fill="none" stroke="#2c244d" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {mood === 'worried' && (
        <>
          <path d="M-11 -7L-4 -10M11 -7L4 -10" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="-7" cy="-2" r="2.6" fill="#2c244d" />
          <circle cx="7" cy="-2" r="2.6" fill="#2c244d" />
          <path d="M-6 7Q-2 4 0 7Q2 10 6 7" fill="none" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M19 -14Q23 -8 19 -5Q15 -8 19 -14Z" fill="#63ccf7" stroke="#287ca8" strokeWidth="1.2" />
        </>
      )}

      {mood === 'surprised' && (
        <>
          <path d="M-11 -10Q-7 -14 -3 -10M3 -10Q7 -14 11 -10" fill="none" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="-7" cy="-3" r="3.4" fill="#ffffff" stroke="#2c244d" strokeWidth="1.8" />
          <circle cx="7" cy="-3" r="3.4" fill="#ffffff" stroke="#2c244d" strokeWidth="1.8" />
          <circle cx="-7" cy="-3" r="1.5" fill="#2c244d" />
          <circle cx="7" cy="-3" r="1.5" fill="#2c244d" />
          <ellipse cx="0" cy="7" rx="3.8" ry="4.5" fill="#ff738f" stroke="#2c244d" strokeWidth="2" />
          <path d="M-22 -14L-28 -18M22 -14L28 -18" stroke="#f5a623" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {mood === 'curious' && (
        <>
          <path d="M-11 -8L-4 -8M4 -11Q8 -14 11 -10" fill="none" stroke="#2c244d" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="-6" cy="-2" r="2.6" fill="#2c244d" />
          <circle cx="8" cy="-2" r="2.6" fill="#2c244d" />
          <circle cx="0" cy="6" r="2.6" fill="none" stroke="#2c244d" strokeWidth="2.1" />
        </>
      )}
    </g>
  );
}

function AnimalActor({
  animal,
  mood,
  x,
  y,
  speaking,
  boots,
  mug,
}: {
  animal: ComicAnimal;
  mood: ComicMood;
  x: number;
  y: number;
  speaking: boolean;
  boots?: boolean;
  mug?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.23)`}>
      {speaking && (
        <ellipse cx="0" cy="24" rx="28" ry="8" fill="#ffe169" opacity="0.55" />
      )}
      {animal === 'fox' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <path d="M-18 10Q-34 -2 -26 -14Q-16 -8 -12 4Z" fill="#ff844b" />
          <path d="M-14 26L-16 0Q0 -10 16 0L14 26Z" fill="#ff844b" />
          <path d="M-8 26L-7 6H7L8 26Z" fill="#fff5e6" stroke="none" />
          <polygon points="-16,-16 -20,-34 -5,-22" fill="#ff844b" />
          <polygon points="16,-16 20,-34 5,-22" fill="#ff844b" />
          <ellipse cx="0" cy="-12" rx="19" ry="15" fill="#ff844b" />
          <path d="M-17 -9Q0 -2 17 -9Q14 3 0 3Q-14 3 -17 -9Z" fill="#fff5e6" stroke="none" />
          <ellipse cx="0" cy="-10" rx="19" ry="15" fill="none" />
        </g>
      )}
      {animal === 'bunny' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <ellipse cx="-8" cy="-31" rx="5.5" ry="14" transform="rotate(-8 -8 -31)" fill="#f8eefc" />
          <ellipse cx="8" cy="-31" rx="5.5" ry="14" transform="rotate(8 8 -31)" fill="#f8eefc" />
          <ellipse cx="-8" cy="-31" rx="2.6" ry="9" transform="rotate(-8 -8 -31)" fill="#ffa6c9" stroke="none" />
          <ellipse cx="8" cy="-31" rx="2.6" ry="9" transform="rotate(8 8 -31)" fill="#ffa6c9" stroke="none" />
          <path d="M-14 26L-15 2Q0 -6 15 2L14 26Z" fill="#e6d6f7" />
          <ellipse cx="0" cy="-11" rx="18" ry="15" fill="#f8eefc" />
        </g>
      )}
      {animal === 'frog' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <path d="M-15 26L-16 2Q0 -6 16 2L15 26Z" fill="#6fd466" />
          <ellipse cx="0" cy="14" rx="10" ry="9" fill="#d9f7b5" stroke="none" />
          <circle cx="-11" cy="-22" r="6.5" fill="#7fe075" />
          <circle cx="11" cy="-22" r="6.5" fill="#7fe075" />
          <ellipse cx="0" cy="-11" rx="20" ry="14" fill="#7fe075" />
        </g>
      )}
      {animal === 'owl' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <ellipse cx="0" cy="10" rx="18" ry="17" fill="#8969b8" />
          <ellipse cx="0" cy="13" rx="11" ry="11" fill="#fff2d1" stroke="none" />
          <polygon points="-14,-22 -18,-31 -7,-25" fill="#8969b8" />
          <polygon points="14,-22 18,-31 7,-25" fill="#8969b8" />
          <ellipse cx="0" cy="-12" rx="18" ry="15" fill="#9a7ac9" />
          <polygon points="-4,-10 4,-10 0,-4" fill="#ffb838" />
        </g>
      )}
      {animal === 'bear' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <circle cx="-14" cy="-23" r="7" fill="#b87b4c" />
          <circle cx="14" cy="-23" r="7" fill="#b87b4c" />
          <path d="M-16 26L-17 0Q0 -8 17 0L16 26Z" fill="#b87b4c" />
          <ellipse cx="0" cy="13" rx="10" ry="9" fill="#f3d2b3" stroke="none" />
          <ellipse cx="0" cy="-11" rx="19" ry="16" fill="#c78856" />
          <ellipse cx="0" cy="-6" rx="9" ry="6" fill="#f3d2b3" stroke="none" />
        </g>
      )}
      {animal === 'duck' && (
        <g stroke="#2c244d" strokeWidth="2.3" strokeLinejoin="round">
          <path d="M-14 26L-15 2Q0 -6 15 2L14 26Z" fill="#ffd94f" />
          <path d="M-3 -27Q0 -35 5 -26" fill="none" stroke="#e09f1f" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="0" cy="-12" rx="17" ry="15" fill="#ffe266" />
          <ellipse cx="0" cy="-7" rx="7" ry="3.5" fill="#ff9436" />
        </g>
      )}

      <g transform="translate(0 -12)">
        <MoodFace mood={mood} />
      </g>

      {boots && (
        <g fill="#6d4327" stroke="#2c244d" strokeWidth="2">
          <rect x="-13" y="20" width="10" height="8" rx="3" />
          <rect x="3" y="20" width="10" height="8" rx="3" />
        </g>
      )}

      {mug && (
        <g transform="translate(-22 8)" stroke="#2c244d" strokeWidth="2">
          <rect x="-6" y="-5" width="12" height="12" rx="3" fill="#ff8470" />
          <path d="M-6 -2Q-11 -2 -10 3Q-9 6 -6 5" fill="none" />
        </g>
      )}
    </g>
  );
}

export function ComicBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: ComicVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const gradId = useId();
  const [pick, setPick] = useState<number | null>(null);

  useEffect(() => {
    setPick(null);
  }, [visual.sceneId]);

  const state = comicState(visual, pick, revealed);
  const exploring = interactive && !revealed;
  const oakLayout = visual.prop === 'oak';
  const leftPos = oakLayout ? { x: 96, y: 52 } : { x: 96, y: 128 };
  const rightPos = oakLayout ? { x: 320, y: 128 } : { x: 324, y: 128 };

  const activeSpeaker = state.option?.speaker;
  const optionsLabel =
    visual.swapKind === 'punctuation'
      ? 'Swap ending mark'
      : visual.swapKind === 'speaker'
        ? 'Swap speaker'
        : 'Swap speech bubble';

  const showLeft = Boolean(state.leftBubble || state.leftBlank) && !state.sharedBubble;
  const showRight = Boolean(state.rightBubble || state.rightBlank) && !state.sharedBubble;
  const showBubbles = showLeft || showRight || Boolean(state.sharedBubble);

  return (
    <section className="jr-comic" aria-label="Comic dialogue studio">
      <div className="jr-comic-frame">
        {state.unassignedLine && (
          <div className="jr-comic-unassigned">
            <span>Line to place:</span> <q>{state.unassignedLine}</q>
          </div>
        )}

        {showBubbles && (
          <div className="jr-comic-bubbles">
            {showLeft && (
              <BubbleCard
                side="left"
                speakerName={visual.left.name}
                text={state.leftBubble}
                blank={state.leftBlank}
                active={activeSpeaker === 'left'}
                tone={state.tone}
              />
            )}
            {state.sharedBubble && (
              <BubbleCard
                side="both"
                speakerName={`${visual.left.name} & ${visual.right.name}`}
                text={state.sharedBubble}
                blank={false}
                active={true}
                tone={state.tone}
              />
            )}
            {showRight && (
              <BubbleCard
                side="right"
                speakerName={visual.right.name}
                text={state.rightBubble}
                blank={state.rightBlank}
                active={activeSpeaker === 'right'}
                tone={state.tone}
              />
            )}
          </div>
        )}

        <svg
          className="jr-comic-svg"
          viewBox="0 0 420 175"
          role="img"
          aria-label={describeComic(visual, pick, revealed)}
        >
          <BackdropArt backdrop={visual.backdrop} gradId={gradId} />
          <PropArt prop={visual.prop} />
          <AnimalActor
            animal={visual.left.animal}
            mood={state.leftMood}
            x={leftPos.x}
            y={leftPos.y}
            speaking={activeSpeaker === 'left' || activeSpeaker === 'both'}
          />
          <AnimalActor
            animal={visual.right.animal}
            mood={state.rightMood}
            x={rightPos.x}
            y={rightPos.y}
            speaking={activeSpeaker === 'right' || activeSpeaker === 'both'}
            boots={visual.prop === 'prints'}
            mug={visual.prop === 'lantern'}
          />
          {visual.prop==='puddle'&&<g transform="translate(295 136) rotate(-8)" stroke="#302455" strokeWidth="2">
            <rect width="37" height="12" rx="3" fill="#ffca49"/>
            <rect x="3" y="12" width="39" height="12" rx="3" fill="#65cbff"/>
            <path d="M5 6H32M9 18H40" stroke="#fffefa" strokeWidth="5"/>
            <circle cx="34" cy="13" r="5" fill="#f99249"/>
          </g>}
        </svg>
      </div>

      {exploring && (
        <>
          <div className="jr-comic-status" role="status" aria-live="polite">
            {state.statusText}
          </div>
          <div className="jr-comic-controls">
            <div className={`jr-comic-options jr-comic-options-${visual.swapKind}`} role="group" aria-label={optionsLabel}>
              {visual.options.map((opt, index) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={pick === index}
                  onClick={() => setPick(index)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="jr-comic-reset"
              disabled={pick === null}
              onClick={() => setPick(null)}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </section>
  );
}
