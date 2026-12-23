import type { GraphFigure as Graph } from '@centum/content-schema';

const W = 480;
const H = 300;
const PAD = { left: 56, right: 24, top: 16, bottom: 48 };
const HUES = ['var(--phy)', 'var(--chem)', 'var(--math)', 'var(--bio)'];

/** Five even steps when the figure does not give its own grid. Each mark is counted from the start, not added up: a sum of steps misses zero by a hair. */
function ticks([lo, hi]: [number, number], step?: number): number[] {
  const s = step ?? (hi - lo) / 5;
  const count = Math.floor((hi - lo) / s + 1e-6);
  return Array.from({ length: count + 1 }, (_, i) => {
    const v = lo + i * s;
    return Math.abs(v) < s * 1e-6 ? 0 : Number(v.toPrecision(10));
  });
}
const mark = (v: number) => String(v).replace('-', '−');
const inside = ([lo, hi]: [number, number]) => lo < 0 && hi > 0;

/**
 * A graph drawn from data to scale (figures as data, master prompt §6.4), on the design tokens. Each series has a
 * colour and, when dashed, a dash pattern, so colour is never the only difference. The summary is the accessible name.
 */
export function GraphFigure({ figure }: { figure: Graph }) {
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + ((x - figure.x[0]) / (figure.x[1] - figure.x[0])) * plotW;
  const sy = (y: number) => PAD.top + plotH - ((y - figure.y[0]) / (figure.y[1] - figure.y[0])) * plotH;
  const xs = ticks(figure.x, figure.gridStep?.[0]);
  const ys = ticks(figure.y, figure.gridStep?.[1]);

  return (
    <figure className="graph">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={figure.ariaSummary} className="graph-svg">
        {xs.map((x) => (
          <g key={`x${x}`}>
            <line x1={sx(x)} x2={sx(x)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--line)" strokeWidth={1} />
            <text x={sx(x)} y={PAD.top + plotH + 16} textAnchor="middle" className="graph-tick">
              {mark(x)}
            </text>
          </g>
        ))}
        {ys.map((y) => (
          <g key={`y${y}`}>
            <line x1={PAD.left} x2={PAD.left + plotW} y1={sy(y)} y2={sy(y)} stroke="var(--line)" strokeWidth={1} />
            <text x={PAD.left - 6} y={sy(y) + 4} textAnchor="end" className="graph-tick">
              {mark(y)}
            </text>
          </g>
        ))}
        <line x1={PAD.left} x2={PAD.left + plotW} y1={PAD.top + plotH} y2={PAD.top + plotH} stroke="var(--ink-soft)" strokeWidth={1.5} />
        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--ink-soft)" strokeWidth={1.5} />
        {inside(figure.y) && <line data-zero="y" x1={PAD.left} x2={PAD.left + plotW} y1={sy(0)} y2={sy(0)} stroke="var(--ink-soft)" strokeWidth={1} />}
        {inside(figure.x) && <line data-zero="x" x1={sx(0)} x2={sx(0)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--ink-soft)" strokeWidth={1} />}
        {figure.series.map((s, i) => (
          <path
            key={s.label}
            data-series={s.label}
            d={s.points.map(([x, y], j) => `${j === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join(' ')}
            fill="none"
            stroke={HUES[i % HUES.length]}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...(s.style === 'dashed' ? { strokeDasharray: '8 6' } : {})}
          />
        ))}
        <text x={PAD.left + plotW / 2} y={H - 8} textAnchor="middle" className="graph-axis">
          {`${figure.xLabel} (${figure.xUnit})`}
        </text>
        <text x={14} y={PAD.top + plotH / 2} textAnchor="middle" transform={`rotate(-90 14 ${PAD.top + plotH / 2})`} className="graph-axis">
          {`${figure.yLabel} (${figure.yUnit})`}
        </text>
      </svg>
      {figure.series.length > 1 && (
        <figcaption className="graph-legend">
          {figure.series.map((s, i) => (
            <span key={s.label} className="graph-key">
              <svg width="28" height="8" aria-hidden="true">
                <line x1="2" x2="26" y1="4" y2="4" stroke={HUES[i % HUES.length]} strokeWidth="3" {...(s.style === 'dashed' ? { strokeDasharray: '6 4' } : {})} />
              </svg>
              {s.label}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
