import { useState } from 'react';
import type { SharingVisual } from './learning.mts';
import './sharing.css';

const colors = ['#96dacc', '#ffc684', '#cdbbf3', '#a7cfff'];

export function SharingBoard({ visual, revealed, interactive }: {
  visual: SharingVisual;
  revealed: boolean;
  interactive: boolean;
}) {
  const { item, total, people } = visual;
  const [moves, setMoves] = useState(0);
  const dealt = revealed ? total : moves;
  const counts = Array.from({length: people}, (_, i) => Math.floor((dealt + people - 1 - i) / people));
  const pieces = Array.from({length: total}, (_, i) => i);
  const pizza = item === 'pizza';
  const angle = 2 * Math.PI / total;
  const status = counts.map((n,i) => 'Friend ' + (i+1) + ' has ' + n).join('. ');

  return <div className="jr-share">
    <svg viewBox={pizza ? '0 0 200 200' : '0 0 300 120'} role="img"
      aria-label={total + (pizza ? ' equal pizza slices' : ' mangoes') + ' for ' + people + ' friends'}>
      {pieces.map(i => {
        // Keep each friend's slices together so the resulting fraction is visible.
        const owner = pizza ? Math.floor(i * people / total) : i % people;
        const position = pizza ? i % (total / people) : Math.floor(i / people);
        const assigned = position < counts[owner];
        const fill = assigned ? colors[owner] : '#ffdc82';
        const label = assigned ? owner + 1 : '';
        if (!pizza) return <g key={i} transform={'translate(' + (150 + (i % (total/2) - (total/2-1)/2)*70) + ' ' + (i < total/2 ? 30 : 90) + ')'}>
          <path d="M0 -19Q5 -30 22 -26Q14 -14 0 -19" fill="#34855c"/>
          <path d="M0 -19C33 -19 25 22 -5 24C-34 23 -17 -18 0 -19Z" fill={fill} stroke="#704529" strokeWidth="2"/>
          <text y="10">{label}</text>
        </g>;
        const a = i * angle;
        const point = (r:number, t:number) => [100+r*Math.sin(t),100-r*Math.cos(t)];
        const [x,y] = point(61,a+angle/2);
        return <g key={i}>
          <path d={'M100 100L'+point(94,a)+'A94 94 0 0 1 '+point(94,a+angle)+'Z'} fill={fill} stroke="#80512c" strokeWidth="2"/>
          <circle cx={point(81,a+angle/2)[0]} cy={point(81,a+angle/2)[1]} r="5" fill="#b64630"/>
          <text x={x} y={y+7}>{label}</text>
        </g>;
      })}
    </svg>
    <div className="jr-friends" aria-hidden="true">
      {counts.map((n,i)=><div key={i} style={{backgroundColor:colors[i]}}>
        <span>Friend {i+1}</span>
        <strong>{n || '–'}</strong>
      </div>)}
    </div>
    <div role="status" className="jr-share-status">{dealt ? status : ''}</div>
    {interactive && !revealed && <div className="jr-share-controls">
      <button type="button" disabled={dealt===total} onClick={()=>setMoves(dealt+1)}>
        {dealt===total ? 'All shared' : 'Give 1 to friend '+(dealt%people+1)}
      </button>
      <button type="button" disabled={!moves} onClick={()=>setMoves(dealt-1)}>Undo</button>
    </div>}
  </div>;
}
