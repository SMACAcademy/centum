import type { LevelsFigure as Figure } from '@centum/content-schema/lite';
import { figureTexts, levelsFigure, type FigureLabel, type LevelPart, type Pt } from '@centum/lab-render/figures';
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
    <text x={label.at[0]} y={label.at[1]} textAnchor={label.anchor} dominantBaseline="middle" className="levels-text">
      {label.text}
    </text>
  );
}

function Part({ part }: { part: LevelPart }) {
  switch (part.kind) {
    case 'level':
      return <line data-part="level" data-dashed={String(part.dashed)} x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className={part.dashed ? 'levels-line levels-dashed' : 'levels-line'} />;
    case 'transition':
      return (
        <g data-part="transition">
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className="levels-arrow" />
          <polygon points={head(part.a, part.b, 9)} className="levels-head" />
          <Label label={part.label} />
        </g>
      );
    case 'text':
      return <Label label={part.label} />;
  }
}

/**
 * A question or lesson energy-level diagram (plan 2D Task 2), drawn as SVG from the lab renderer's plain-data figure.
 * The levels are horizontal lines (the ionisation level dashed); it prints only the labels the figure gives (level
 * names and energies), and draws a transition arrow, in the primary colour, only when the figure labels it. The
 * summary is the accessible name and the printed labels are listed for screen readers. A figure this build cannot
 * draw shows the summary and labels as plain text instead.
 */
export function LevelsFigure({ figure }: { figure: Figure }) {
  const listId = useId();
  let drawing: ReturnType<typeof levelsFigure>;
  try {
    drawing = levelsFigure(figure);
  } catch {
    const labels = Object.values(figure.labels);
    return (
      <figure className="levels-figure levels-figure-plain">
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
    <figure className="levels-figure">
      <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={figure.ariaSummary} className="levels-svg">
        {drawing.parts.map((part, i) => (
          <Part key={i} part={part as LevelPart} />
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
