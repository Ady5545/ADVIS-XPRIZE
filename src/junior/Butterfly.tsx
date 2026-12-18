// Shared 96-unit illustration for the sky and picture cards.
export function Butterfly({ blue = false }: { blue?: boolean }) {
  return <g stroke="#352358" strokeWidth="3.5" strokeLinecap="round">
    {[1,-1].map(side => <g key={side} transform={side===1 ? undefined : 'translate(96 0) scale(-1 1)'}>
      <path fill={blue?'#987aff':'#ff6380'} d="M46 49C3 32 6 82 26 84Q45 86 46 49Z"/>
      <path fill={blue?'#24d9ee':'#ff9c27'} d="M47 55C17 53 4 39 5 17Q8 1 35 23Q46 32 47 55Z"/>
      <path fill={blue?'#bafeed':'#ffed79'} stroke="none" d="M39 46Q15 39 16 22Q33 27 39 46"/>
      <circle cx="28" cy="67" r="6" fill="#fff5bc"/>
      <path d="M48 40Q46 25 38 19" fill="none"/>
    </g>)}
    <ellipse cx="48" cy="54" rx="4" ry="19" fill="#352358"/>
    <circle cx="48" cy="38" r="6" fill="#352358"/>
  </g>;
}
