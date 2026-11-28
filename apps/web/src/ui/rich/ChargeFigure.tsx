import type { ChargeFigure as Figure } from '@centum/content-schema/lite';
import { chargeFigure, figureTexts, type ChargePart, type FigureLabel, type Pt } from '@centum/lab-render/figures';
import { useId } from 'react';

const points = (ps: readonly Pt[]) => ps.map(([x, y]) => `${x},${y}`).join(' ');

/** A filled arrowhead with its tip at `tip`, pointing along from→tip. */
function head(from: Pt, tip: Pt, size: number): string {
  const len = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const ux = (tip[0] - from[0]) / len;
  const uy = (tip[1] - from[1]) / len;
  const bx = tip[0] - ux * size;
  const by = tip[1] - uy * size;
  const w = size * 0.55;
  return points([tip, [bx - uy * w, by + ux * w], [bx + uy * w, by - ux * w]]);
}

function Label({ label }: { label?: FigureLabel }) {
  if (!label) return null;
  return (
    <text x={label.at[0]} y={label.at[1]} textAnchor={label.anchor} dominantBaseline="middle" className="charge-text">
      {label.text}
    </text>
  );
}

const RADIUS = 11;

function Part({ part }: { part: ChargePart }) {
  switch (part.kind) {
    case 'charge': {
      // The sign is drawn as strokes, not printed, so the printed texts are exactly the figure's labels.
      const [x, y] = part.at;
      return (
        <g data-part="charge" data-sign={String(part.sign)}>
          <circle cx={x} cy={y} r={RADIUS} className="charge-body" />
          {part.sign !== 0 && <line x1={x - 5} y1={y} x2={x + 5} y2={y} className="charge-sign" />}
          {part.sign === 1 && <line x1={x} y1={y - 5} x2={x} y2={y + 5} className="charge-sign" />}
          <Label label={part.label} />
        </g>
      );
    }
    case 'vector':
      return (
        <g data-part="vector">
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className="charge-vector" />
          <polygon points={head(part.a, part.b, 9)} className="charge-head" />
          <Label label={part.label} />
        </g>
      );
    case 'field':
      return (
        <g data-part="field">
          {part.lines.map(([a, b], i) => (
            <g key={i}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="charge-field" />
              <polygon points={head(a, b, 8)} className="charge-field-head" />
            </g>
          ))}
          <Label label={part.label} />
        </g>
      );
    case 'point':
      return (
        <g data-part="point">
          <circle cx={part.at[0]} cy={part.at[1]} r={3} className="charge-point" />
          <Label label={part.label} />
        </g>
      );
    case 'dimension':
      return (
        <g data-part="dimension">
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className="charge-dimension" />
          <polygon points={head(part.b, part.a, 6)} className="charge-dimension-head" />
          <polygon points={head(part.a, part.b, 6)} className="charge-dimension-head" />
          <Label label={part.label} />
        </g>
      );
    case 'angle': {
      const [cx, cy] = part.at;
      const start: Pt = [cx + part.r * Math.cos(part.from), cy + part.r * Math.sin(part.from)];
      const end: Pt = [cx + part.r * Math.cos(part.to), cy + part.r * Math.sin(part.to)];
      const large = Math.abs(part.to - part.from) > Math.PI ? 1 : 0;
      return (
        <g data-part="angle">
          <path d={`M ${start[0]} ${start[1]} A ${part.r} ${part.r} 0 ${large} ${part.to > part.from ? 1 : 0} ${end[0]} ${end[1]}`} className="charge-dimension" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'line':
      return <polyline data-part="line" points={points(part.points)} className={part.style === 'guide' ? 'charge-guide' : 'charge-line'} />;
  }
}

/**
 * A question or lesson diagram of point charges (plan 2C Task 2), drawn as SVG from the lab renderer's plain-data
 * figure. It prints only the labels the figure gives: a charge's sign is drawn inside its circle, and a point, a
 * length, a field or force arrow or a dipole moment appears only when it is labelled. Arrows are in the primary
 * colour. The summary is the accessible name and the printed labels are listed for screen readers. A scene this
 * build cannot draw shows the summary and labels as plain text instead.
 */
export function ChargeFigure({ figure }: { figure: Figure }) {
  const listId = useId();
  let drawing: ReturnType<typeof chargeFigure>;
  try {
    drawing = chargeFigure(figure);
  } catch {
    const labels = Object.values(figure.labels);
    return (
      <figure className="charge-figure charge-figure-plain">
        <figcaption>{figure.ariaSummary}</figcaption>
        {labels.length > 0 && (
          <ul aria-label="Labels in the diagram">
            {labels.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}
      </figure>
    );
  }
  const texts = figureTexts(drawing);
  return (
    <figure className="charge-figure">
      <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={figure.ariaSummary} className="charge-svg">
        {drawing.parts.map((part, i) => (
          <Part key={i} part={part as ChargePart} />
        ))}
      </svg>
      {texts.length > 0 && (
        <>
          <span id={listId} className="sr-only">
            Labels in the diagram
          </span>
          <ul className="sr-only" aria-labelledby={listId}>
            {texts.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </>
      )}
    </figure>
  );
}
