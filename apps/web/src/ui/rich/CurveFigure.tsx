import type { CurveFigure as Figure } from '@centum/content-schema/lite';
import { curveFigure, figureTexts, type CurvePart, type FigureLabel, type Pt } from '@centum/lab-render/figures';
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
    <text x={label.at[0]} y={label.at[1]} textAnchor={label.anchor} dominantBaseline="middle" className="curve-text">
      {label.text}
    </text>
  );
}

function Part({ part }: { part: CurvePart }) {
  switch (part.kind) {
    case 'axis':
      return (
        <g data-part="axis">
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className="curve-axis" />
          <polygon points={head(part.a, part.b, 8)} className="curve-axis-head" />
        </g>
      );
    case 'curve':
      return (
        <g data-part="curve" data-dashed={String(part.dashed)}>
          <polyline points={points(part.points)} className={part.dashed ? 'curve-line curve-dashed' : 'curve-line'} />
          <Label label={part.label} />
        </g>
      );
    case 'line':
      return <polyline data-part="line" points={points(part.points)} className="curve-guide" />;
    case 'point':
      return (
        <g data-part="point">
          <circle cx={part.at[0]} cy={part.at[1]} r={3} className="curve-point" />
          <Label label={part.label} />
        </g>
      );
    case 'text':
      return <Label label={part.label} />;
  }
}

/**
 * A question or lesson graph (plan 2D Task 2, Review Focus 3), drawn as SVG from the lab renderer's plain-data
 * figure: axes with arrowheads, the curves in the primary colour (an extrapolation dashed), and no tick numbers. It
 * prints only the labels the figure gives, and marks a point, guide or slope triangle only when labelled. The summary
 * is the accessible name and the printed labels are listed for screen readers. A figure this build cannot draw shows
 * the summary and labels as plain text instead.
 */
export function CurveFigure({ figure }: { figure: Figure }) {
  const listId = useId();
  let drawing: ReturnType<typeof curveFigure>;
  try {
    drawing = curveFigure(figure);
  } catch {
    const labels = Object.values(figure.labels);
    return (
      <figure className="curve-figure curve-figure-plain">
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
    <figure className="curve-figure">
      <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={figure.ariaSummary} className="curve-svg">
        {drawing.parts.map((part, i) => (
          <Part key={i} part={part as CurvePart} />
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
