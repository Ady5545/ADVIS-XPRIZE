import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { buildFabricMarker, fabricMarkerSvg } from './FabricMarker';
import type { Pattern } from './drafting';

export function FabricMarkerPanel({ pattern, width, onWidth, seam }: {
  pattern: Pattern; width: string; onWidth: (width: string) => void; seam: number;
}) {
  const result = useMemo(() => {
    try {
      const marker = buildFabricMarker(pattern, Number(width), seam);
      return { marker, svg: fabricMarkerSvg(marker), error: '' };
    } catch (error) {
      return { marker: null, svg: '', error: error instanceof Error ? error.message : 'Unable to lay out fabric.' };
    }
  }, [pattern, width, seam]);

  function download() {
    const url = URL.createObjectURL(new Blob([result.svg], { type: 'image/svg+xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'advis-fabric-marker.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <section aria-labelledby="pattern-marker-title" className="pattern-marker">
      <header className="pattern-view-header"><h3 id="pattern-marker-title">Fabric cutting layout</h3></header>
      <div className="pattern-marker-info">
        <label>Fabric width (cm)
          <input type="number" min={60} max={240} step="any" inputMode="decimal" value={width}
            onChange={(event) => onWidth(event.currentTarget.value)} className="advis-field" />
        </label>
        {result.marker ? (
          <>
            <dl className="grid grid-cols-2 gap-2">
              <div><dt>Estimated fabric</dt><dd className="pattern-marker-value" data-testid="marker-length">{(result.marker.lengthCm / 100).toFixed(3)} m</dd></div>
              <div><dt>Cut area used</dt><dd className="pattern-marker-value">{(result.marker.utilization * 100).toFixed(1)}%</dd></div>
            </dl>
            <p data-testid="marker-pieces">{result.marker.pieces.length} cut pieces · {result.marker.widthCm} cm width</p>
            <button type="button" className="advis-button" onClick={download}><Download aria-hidden="true" /> Download fabric marker SVG</button>
          </>
        ) : <p role="alert" className="pattern-error">{result.error}</p>}
        <p>Upright estimate with cut spacing and both sleeves where applicable. Allow extra fabric for shrinkage, print matching, defects and separate hems.</p>
      </div>
      {result.marker && <div className="pattern-marker-image">
        <img alt="Fabric marker with separate upright cut outlines" src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(result.svg)} />
      </div>}
    </section>
  );
}
