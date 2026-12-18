/** Shared 96-unit drawings for world cards, lesson lists and resume buttons. */
export function WorkshopArt({token}:{token:'tools'|'palette'}) {
  if(token==='tools') return <g stroke="#392951" strokeWidth="3" strokeLinejoin="round">
    <path d="M9 46H87L78 29H18Z" fill="#ff9851"/>
    <path d="M26 49L10 16L14 6L24 10L39 46Z" fill="#47cdf7"/>
    <path d="M12 20L25 14M15 26L22 23M19 32L25 29" fill="none"/>
    <path d="M50 49L65 26Q58 11 73 7L71 18L80 21L86 12Q94 30 76 33L65 55Z" fill="#d8f1ff"/>
    <path d="M38 40V19Q38 15 43 15H54Q59 15 59 19V40" strokeWidth="8" fill="none"/>
    <rect x="10" y="43" width="76" height="42" rx="7" fill="#ff6252"/>
    <path d="M12 70H84V78H12Z" fill="#e44145" stroke="none"/>
    <rect x="6" y="39" width="84" height="18" rx="5" fill="#ff9e38"/>
    <rect x="39" y="47" width="18" height="18" rx="4" fill="#ffec66"/>
    <path d="M45 55H51" strokeLinecap="round"/>
    <circle cx="21" cy="71" r="3" fill="#fffef1"/><circle cx="75" cy="71" r="3" fill="#fffef1"/>
  </g>;
  return <g stroke="#392951" strokeWidth="3" strokeLinejoin="round">
    <path d="M49 84C-8 93-9 12 42 9C76 5 96 34 80 47C71 54 58 41 53 53C49 62 76 77 49 84Z" fill="#fff1c4"/>
    <ellipse cx="38" cy="62" rx="7" ry="9" fill="#bea6fc"/>
    {[[20,49,'#20b7ef'],[25,30,'#fc5180'],[43,21,'#ffb220'],[62,26,'#56ce85']].map(([cx,cy,fill])=>
      <circle key={cx} cx={cx} cy={cy} r="7" fill={String(fill)} strokeWidth="2"/>
    )}
    <g transform="rotate(33 70 54)">
      <path d="M65 58Q62 6 70 4Q78 6 75 58Z" fill="#ff7158"/>
      <rect x="64" y="49" width="12" height="13" rx="2" fill="#b2e7ff"/>
      <path d="M65 62H75Q86 79 58 87Q62 81 61 75Q59 67 65 62Z" fill="#a16540"/>
      <path d="M61 73Q68 79 78 71Q76 82 58 87Q62 81 61 73Z" fill="#9052ed" strokeWidth="2"/>
    </g>
  </g>;
}
