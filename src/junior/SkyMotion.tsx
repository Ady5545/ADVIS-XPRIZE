import './skyMotion.css';

export function SkyMotion(){
  return <div className="jr-flight" aria-hidden="true">
    <svg className="jr-balloon" viewBox="0 0 86 122" fill="none" stroke="#50325e" strokeWidth="3" strokeLinejoin="round">
      <path d="M29 79l7 22h14l7-22" />
      <path d="M43 5C-4 5-8 54 29 82h28C94 54 90 5 43 5Z" fill="#ff6485"/>
      <path d="M43 5C15 12 16 54 34 82h18C70 54 71 12 43 5Z" fill="#ffce44"/>
      <path d="M43 5Q31 42 40 82H46Q55 42 43 5Z" fill="#fff0b3" stroke="none"/>
      <path d="M8 49Q43 65 78 49" stroke="#fff9db" strokeWidth="5"/>
      <rect x="28" y="79" width="30" height="8" rx="4" fill="#a275ef"/>
      <path d="M30 99h26l-4 17H34Z" fill="#ffab50"/>
      <path d="M14 32Q17 22 25 18" stroke="white" strokeLinecap="round" strokeWidth="5"/>
    </svg>
    <svg className="jr-pinwheel" viewBox="0 0 100 172" stroke="#453365" strokeWidth="3" strokeLinejoin="round">
      <path d="M47 50h6v124h-6z" fill="#ffce57"/>
      <g>{['#ff6585','#38d9c5','#ffd442','#a981ff'].map((fill,i)=>
        <g transform={'rotate('+90*i+' 50 50)'} key={fill}>
          <path d="M50 50L15 15Q46 4 62 26L50 50Z" fill={fill}/>
          <path d="M50 50L62 26Q42 22 50 50Z" fill="white"/>
        </g>)}
        <circle cx="50" cy="50" r="8" fill="#fff5b3"/>
      </g>
    </svg>
    {[0,1,2,3,4,5].map(i=><i key={i}/>)}
  </div>;
}

export function FlightPath(){
  return <svg className="jr-plane" viewBox="0 0 220 60" fill="none" aria-hidden="true">
    <path d="M3 45C48 47 86 2 97 21S74 51 72 32S130 3 174 29" stroke="#a083e5" strokeWidth="2.5" strokeDasharray="4 7" strokeLinecap="round"/>
    <g stroke="#46336e" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M152 21L208 10L179 51L172 32Z" fill="#90e8fc"/>
      <path d="M172 32L208 10L165 44Z" fill="#5686fb"/>
      <path d="M165 44L184 37L208 10Z" fill="#d8f7ff"/>
    </g>
  </svg>;
}
