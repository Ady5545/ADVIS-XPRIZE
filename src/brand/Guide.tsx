const poses = {
  welcome: { tilt: -4, arms: 'M70 116Q31 111 46 141M190 119Q219 115 226 82', gaze: 0 },
  ask: { tilt: 10, arms: 'M70 118Q38 126 48 151M190 119Q232 118 207 92', gaze: 4 },
  hint: { tilt: -7, arms: 'M70 120Q37 123 46 143M190 120Q227 122 227 93', gaze: 6 },
  retry: { tilt: 5, arms: 'M70 124Q42 134 30 110M190 124Q218 134 230 110', gaze: 0 },
  explain: { tilt: 0, arms: 'M70 122Q44 123 30 94M190 121Q213 151 236 128', gaze: -5 },
  finish: { tilt: -5, arms: 'M70 113Q37 106 29 73M190 113Q223 106 231 73', gaze: 0 },
};

export type GuideMood = keyof typeof poses;

export function Guide({ variant, mood = 'welcome', className }: {
  variant: 'junior' | 'advis';
  mood?: GuideMood;
  className?: string;
}) {
  const junior = variant === 'junior';
  const { tilt, arms, gaze } = poses[mood];
  const shell = junior ? '#ffda68' : '#589fff';
  const edge = junior ? '#a65d24' : '#a6e5ff';
  const orbit = junior ? '#6445ba' : '#193d91';
  const ink = '#182d54';
  const spark = 'M0 -15Q2 -3 13 0Q2 3 0 15Q-2 3 -13 0Q-2 -3 0 -15Z';

  return <svg className={className} viewBox="0 0 260 230" aria-hidden="true"
    strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="130" cy="212" rx="70" ry="7" fill={ink} opacity=".13"/>
    <g transform={mood === 'finish' ? 'translate(0 -12)' : undefined}>
      <path d="M98 163L83 195Q79 205 91 205H108Q116 205 122 176H138Q144 205 152 205H169Q181 205 177 195L162 163Z"
        fill={orbit} stroke={junior ? '#42357c' : edge} strokeWidth="4"/>
      <g fill="none">
        <path d={arms} stroke={edge} strokeWidth="22"/>
        <path d={arms} stroke={shell} strokeWidth="14"/>
      </g>
      <g transform={`rotate(${junior ? tilt : tilt / 2} 130 111)`}>
        <path d="M78 125C-12 60 192 22 219 69" fill="none" stroke={junior ? orbit : edge} strokeWidth="7"/>
        <path d="M145 19C145 51 181 28 197 64C207 86 194 94 201 115C213 160 168 186 130 186C81 186 47 154 60 110C67 88 46 54 90 43C116 37 123 38 139 17Q145 10 145 19Z"
          fill={shell} stroke={edge} strokeWidth="4"/>
        <path d="M75 73Q78 58 99 56" stroke="white" opacity=".65" strokeWidth="7" fill="none"/>
        <path d="M130 78C62 48 53 153 130 153C207 153 198 48 130 78Z"
          fill={junior ? '#fff9df' : '#e1f6ff'}/>
        <g fill={ink} transform={`translate(${gaze} 0)`}>
          {mood === 'finish' ? (
            <path d="M96 108Q105 92 114 108M146 108Q155 92 164 108" fill="none" stroke={ink} strokeWidth="6"/>
          ) : [105,155].map(x => <g key={x}>
            <ellipse cx={x} cy="105" rx={junior ? 8 : 6} ry={junior ? 12 : 9}/>
            <circle cx={x-2} cy="101" r="2.5" fill="white"/>
          </g>)}
          {mood === 'ask' && <path d="M146 85Q154 78 163 84" stroke={ink} strokeWidth="4" fill="none"/>}
          {mood === 'explain' ? <ellipse cx="130" cy="126" rx="6" ry="7"/> :
            <path d={mood === 'finish' ? 'M117 121Q130 144 143 121Z' : 'M120 123Q130 133 140 123'}
              fill={mood === 'finish' ? ink : 'none'} stroke={ink} strokeWidth="4"/>}
        </g>
        {junior && <g fill="#ff9c88"><ellipse cx="90" cy="122" rx="7" ry="4"/><ellipse cx="170" cy="122" rx="7" ry="4"/></g>}
        <path d="M49 140C61 192 235 143 218 66C256 139 64 221 49 140Z" fill={orbit} stroke={junior ? orbit : edge} strokeWidth="3"/>
        <path d={spark} transform="translate(144 166)" fill="white" stroke={orbit} strokeWidth="3"/>
      </g>
    </g>
    <path d={spark} transform={mood === 'hint' ? 'translate(228 58)' : 'translate(32 37)'} fill={junior ? '#ee9b21' : edge}/>
  </svg>;
}
