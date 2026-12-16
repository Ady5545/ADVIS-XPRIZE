import { useId } from 'react';

export function QuarkArtwork({ junior = false, className }: { junior?: boolean; className?: string }) {
  const id = useId();
  const shell = `${id}-shell`;
  const visor = `${id}-visor`;
  const edge = junior ? '#536b94' : '#97d8f1';
  const light = junior ? '#acfbff' : '#9af6ff';

  return (
    <svg className={className} viewBox="38 67 324 180" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={shell} x2=".8" y2="1">
          <stop stopColor={junior ? '#f8fdff' : '#d7faff'} />
          <stop offset=".23" stopColor={junior ? '#c9edf7' : '#6cb6df'} />
          <stop offset=".51" stopColor={junior ? '#bfb9ec' : '#294a68'} />
          <stop offset="1" stopColor={junior ? '#9489c9' : '#101c34'} />
        </linearGradient>
        <linearGradient id={visor} x2=".4" y2="1">
          <stop stopColor={junior ? '#385d83' : '#1c4863'} />
          <stop offset=".5" stopColor={junior ? '#243e65' : '#0b2338'} />
          <stop offset="1" stopColor={junior ? '#192d50' : '#050f25'} />
        </linearGradient>
      </defs>

      <ellipse cx="200" cy="159" rx="161" ry="56" transform="rotate(-17 200 159)"
        stroke={junior ? '#9479cc' : '#84e8ff'} strokeOpacity={junior ? .9 : .48} />
      <ellipse cx="200" cy="159" rx="150" ry="45" transform="rotate(24 200 159)"
        stroke={junior ? '#806db2' : '#78b5ef'} strokeOpacity={junior ? .6 : .27} strokeDasharray="6 9" />
      <path d="m344 105 2.6 7.4 7.4 2.6-7.4 2.6-2.6 7.4-2.6-7.4-7.4-2.6 7.4-2.6Z"
        fill={junior ? '#ffaa7d' : '#a7eeff'} />

      <path d="M124 129 105 139v43l22 10m147-63 20 10v43l-23 10"
        fill={junior ? '#b2b4e9' : '#183e60'} stroke={junior ? edge : '#76b9e2'} strokeWidth="2" />
      <path d="M137 100 161 86h78l26 14 17 38-2 48-20 28-25 12h-70l-24-12-22-28-2-48Z"
        fill={`url(#${shell})`} stroke={edge} strokeWidth="1.5" />
      <path d="m137 129 14-17h98l15 17 3 45-13 24-21 9h-67l-20-9-13-24Z"
        fill={`url(#${visor})`} stroke={junior ? '#f3fbff' : '#9cd7f1'} strokeWidth="1.5" />
      <g strokeLinecap="round">
        <path d="M145 136q5-14 21-14h71q14 2 18 11" stroke="#aceeff" strokeOpacity=".41" strokeWidth="2" />
        <path d="M145 188q9 13 24 13h62q17 0 25-13" stroke="#4782a7" strokeOpacity=".65" />
        <path d="M177 93h46m-43 126h40m-103-70v23m165-23v23" stroke="#a0f6ff" strokeWidth="2" opacity=".7" />
        <rect x="166" y="144" width="13" height="26" rx="6.5" fill={light} />
        <rect x="221" y="144" width="13" height="26" rx="6.5" fill={light} />
        <path d={junior ? 'M189 178q11 12 22 0' : 'M191 178q9 8 18 0'} stroke={light} strokeWidth="2.8" />
      </g>
      {junior && (
        <g fill="#ffaeab">
          <ellipse cx="163" cy="176" rx="5" ry="2.5" />
          <ellipse cx="237" cy="176" rx="5" ry="2.5" />
        </g>
      )}
      <path d="M193 234h14l-7 7Z" fill={junior ? '#9479cc' : '#83e8f8'} opacity=".72" />
    </svg>
  );
}
