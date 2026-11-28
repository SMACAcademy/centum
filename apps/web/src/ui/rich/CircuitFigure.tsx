import type { CircuitFigure as Figure } from '@centum/content-schema';
import { circuitFigure, figureTexts, type FigureLabel, type FigurePart, type Pt } from '@centum/lab-render/figures';
import { useId } from 'react';

/** Unit vectors along a→b and across it, the length, and the midpoint. */
function along(a: Pt, b: Pt) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  return { len, ux, uy, px: -uy, py: ux, mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 };
}

const at = (a: Pt, ux: number, uy: number, s: number): Pt => [a[0] + ux * s, a[1] + uy * s];
const points = (ps: readonly Pt[]) => ps.map(([x, y]) => `${x},${y}`).join(' ');

function Label({ label }: { label?: FigureLabel }) {
  if (!label) return null;
  return (
    <text x={label.at[0]} y={label.at[1]} textAnchor={label.anchor} dominantBaseline="middle" className="circuit-text">
      {label.text}
    </text>
  );
}

function Part({ part }: { part: FigurePart }) {
  switch (part.kind) {
    case 'wire':
      return <polyline data-part="wire" points={points(part.points)} className="circuit-line" />;
    case 'resistor': {
      // A zigzag body in the middle of the segment, with straight leads to each end.
      const { len, ux, uy, px, py } = along(part.a, part.b);
      const body = Math.min(34, len * 0.7);
      const start = (len - body) / 2;
      const zig: Pt[] = [at(part.a, ux, uy, start)];
      for (let k = 1; k < 6; k++) {
        const s = start + (body * k) / 6;
        const side = k % 2 === 1 ? 5 : -5;
        zig.push([part.a[0] + ux * s + px * side, part.a[1] + uy * s + py * side]);
      }
      zig.push(at(part.a, ux, uy, start + body));
      return (
        <g data-part="resistor">
          <polyline points={points([part.a, at(part.a, ux, uy, start), ...zig.slice(1), part.b])} className="circuit-line" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'cell': {
      // Two plates across the segment: the long one is +, the short one is −.
      const { len, ux, uy, px, py } = along(part.a, part.b);
      const gap = 6;
      const s1 = len / 2 - gap / 2;
      const s2 = len / 2 + gap / 2;
      const plate = (s: number, half: number) => {
        const [cx, cy] = at(part.a, ux, uy, s);
        return { x1: cx + px * half, y1: cy + py * half, x2: cx - px * half, y2: cy - py * half };
      };
      const first = plate(s1, part.plusAtA ? 13 : 7);
      const second = plate(s2, part.plusAtA ? 7 : 13);
      return (
        <g data-part="cell">
          <polyline points={points([part.a, at(part.a, ux, uy, s1)])} className="circuit-line" />
          <polyline points={points([at(part.a, ux, uy, s2), part.b])} className="circuit-line" />
          <line {...first} className="circuit-plate" strokeWidth={part.plusAtA ? 2 : 4} />
          <line {...second} className="circuit-plate" strokeWidth={part.plusAtA ? 4 : 2} />
          <Label label={part.label} />
        </g>
      );
    }
    case 'meter': {
      const { len, ux, uy, mx, my } = along(part.a, part.b);
      const r = Math.min(14, len / 2);
      return (
        <g data-part="meter">
          <polyline points={points([part.a, at(part.a, ux, uy, len / 2 - r)])} className="circuit-line" />
          <polyline points={points([at(part.a, ux, uy, len / 2 + r), part.b])} className="circuit-line" />
          <circle cx={mx} cy={my} r={r} className="circuit-meter" />
          <text x={mx} y={my} textAnchor="middle" dominantBaseline="central" className="circuit-text circuit-symbol">
            {part.symbol}
          </text>
          {part.label && part.label.text !== part.symbol && <Label label={part.label} />}
        </g>
      );
    }
    case 'arrow': {
      const { ux, uy, px, py } = along(part.a, part.b);
      const tip = part.b;
      const back = at(tip, ux, uy, -9);
      const head: Pt[] = [tip, [back[0] + px * 5, back[1] + py * 5], [back[0] - px * 5, back[1] - py * 5]];
      return (
        <g data-part="arrow">
          <polyline points={points([part.a, back])} className="circuit-line" />
          <polygon points={points(head)} className="circuit-head" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'node':
      return (
        <g data-part="node">
          <circle cx={part.at[0]} cy={part.at[1]} r={3.5} className="circuit-node" />
          <text x={part.at[0] + 6} y={part.at[1] - 9} textAnchor="start" dominantBaseline="middle" className="circuit-text">
            {part.name}
          </text>
        </g>
      );
    default:
      // An optics part: circuit scenes never make one (OpticsFigure draws those).
      return null;
  }
}

/**
 * A question or lesson circuit diagram, drawn as SVG from the lab renderer's plain-data figure (plan 1C Task 5). It
 * prints only the labels the figure gives and the node letters, never a computed value (Review Focus 3). Resistors
 * are zigzags, cells a long (+) and a short plate, meters a circle with their letter. The summary is the accessible
 * name; the printed labels are also listed for screen readers. A scene this build cannot draw (content newer than
 * the app, say) shows the summary and labels as plain text rather than breaking the question (backlog 1C).
 */
export function CircuitFigure({ figure }: { figure: Figure }) {
  const listId = useId();
  let drawing: ReturnType<typeof circuitFigure>;
  try {
    drawing = circuitFigure(figure);
  } catch {
    const labels = Object.values(figure.labels);
    return (
      <figure className="circuit-figure circuit-figure-plain">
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
    <figure className="circuit-figure">
      <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={figure.ariaSummary} className="circuit-svg">
        {drawing.parts.map((part, i) => (
          <Part key={i} part={part} />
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
