import { useId, useMemo } from 'react';
import { layoutPattern, offsetPolygon, type PatternPiece } from './drafting';

type PieceId = PatternPiece['id'];

export function PatternDrawing({ layout, seam, selected, onSelect, isolated, showGrid, showDimensions }: {
  layout: ReturnType<typeof layoutPattern>;
  seam: number;
  selected: PieceId | null;
  isolated: boolean;
  showGrid: boolean;
  showDimensions: boolean;
  onSelect: (piece: PieceId) => void;
}) {
  const grid = useId();
  const heavyGrid = useId();
  const cutLines = useMemo(() => seam > 0
    ? layout.panels.map(({ piece }) => offsetPolygon(piece.outline, seam))
    : [], [layout, seam]);
  const margin = 6;
  const height = layout.height - layout.top + margin;

  return (
    <svg role="img" aria-label={showGrid ? 'Drafted pattern pieces on a centimetre grid' : 'Drafted pattern pieces'}
      viewBox={`0 ${-margin} ${layout.width} ${height}`} className="pattern-draft-svg">
      <defs>
        <pattern id={grid} width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0H0V1" fill="none" stroke="#d9e0e6" strokeWidth=".075" />
        </pattern>
        <pattern id={heavyGrid} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={`url(#${grid})`} />
          <path d="M5 0H0V5" fill="none" stroke="#b5c5d1" strokeWidth=".14" />
        </pattern>
      </defs>
      <rect x="0" y={-margin} width={layout.width} height={height} fill="#f8fafc" />
      {showGrid && <rect x="0" y={-margin} width={layout.width} height={height} fill={`url(#${heavyGrid})`} />}
      {layout.panels.map(({ piece, offset, height: pieceHeight }, index) => {
        const isSelected = selected === piece.id;
        if (isolated && !isSelected) return null;
        return (
          <g key={piece.id} data-pattern-piece={piece.id} transform={`translate(${offset} 0)`}>
            {cutLines[index] && <polygon points={cutLines[index].join(' ')} fill="none"
              stroke="#a91e46" strokeWidth=".3" strokeDasharray="1.15 .7" strokeLinejoin="round" />}
            <polygon points={piece.outline.join(' ')} fill={isSelected ? '#87cbe879' : '#ffffff65'}
              stroke={isSelected ? '#08718a' : '#14283a'} strokeWidth={isSelected ? '.48' : '.3'}
              strokeLinejoin="round" className="cursor-pointer" onClick={() => onSelect(piece.id)} />
            <g pointerEvents="none" textAnchor="middle" fill="#18384e">
              {showDimensions && piece.widths.map(({ y, from, to, label }) => (
                <g key={label}>
                  <path d={`M${from} ${y}H${to}`} fill="none" stroke="#506f83" strokeWidth=".14" strokeDasharray=".8 .5" />
                  <text x={(from + to) / 2} y={y - 1.1} fontSize="2.15" className="pattern-svg-dimension">{label}</text>
                </g>
              ))}
              <text y={pieceHeight + 6} fontSize="3.25" fontWeight="650">{piece.name}</text>
              <text y={pieceHeight + 10} fontSize="2.3">{piece.cut}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
