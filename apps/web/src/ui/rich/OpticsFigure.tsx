import type { OpticsFigure as Figure } from '@centum/content-schema/lite';
import { figureTexts, opticsFigure, type FigureLabel, type OpticsPart, type Pt } from '@centum/lab-render/figures';
import { useId } from 'react';

const points = (ps: readonly Pt[]) => ps.map(([x, y]) => `${x},${y}`).join(' ');

/** A filled arrowhead with its tip at `tip`, pointing along a→tip. */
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
    <text x={label.at[0]} y={label.at[1]} textAnchor={label.anchor} dominantBaseline="middle" className="optics-text">
      {label.text}
    </text>
  );
}

/** The point at t of the quadratic curve a → c → b. */
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t ** 2 * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t ** 2 * b[1]];

function Part({ part }: { part: OpticsPart }) {
  switch (part.kind) {
    case 'line':
      return <polyline data-part="line" points={points(part.points)} className={`optics-line optics-${part.style}`} />;
    case 'ray': {
      // Arrowheads halfway along each segment show the way the light goes; a virtual extension has none.
      const heads = part.virtual
        ? []
        : part.points.slice(1).map((b, k) => {
            const a = part.points[k]!;
            const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            return Math.hypot(b[0] - a[0], b[1] - a[1]) > 24 ? head(a, mid, 7) : null;
          });
      return (
        <g data-part="ray">
          <polyline points={points(part.points)} className={part.virtual ? 'optics-ray optics-virtual' : 'optics-ray'} />
          {heads.map((h, i) => h && <polygon key={i} points={h} className="optics-head" />)}
        </g>
      );
    }
    case 'lens': {
      const x = part.a[0];
      const [top, bottom] = [part.a[1], part.b[1]];
      const mid = (top + bottom) / 2;
      const d = part.converging
        ? `M ${x} ${top} Q ${x + 24} ${mid} ${x} ${bottom} Q ${x - 24} ${mid} ${x} ${top} Z`
        : `M ${x - 9} ${top} L ${x + 9} ${top} Q ${x - 3} ${mid} ${x + 9} ${bottom} L ${x - 9} ${bottom} Q ${x + 3} ${mid} ${x - 9} ${top} Z`;
      return <path data-part="lens" d={d} className="optics-element" />;
    }
    case 'mirror': {
      // The vertex sits on the axis; a concave mirror's edges turn toward the light, a convex one's away. Hatching on the back.
      const x = part.a[0];
      const edge = part.concave ? x - 8 : x + 8;
      const a: Pt = [edge, part.a[1]];
      const c: Pt = [part.concave ? x + 8 : x - 8, (part.a[1] + part.b[1]) / 2];
      const b: Pt = [edge, part.b[1]];
      const hatch = Array.from({ length: 11 }, (_, k) => quad(a, c, b, k / 10));
      return (
        <g data-part="mirror">
          <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} className="optics-element" />
          {hatch.map(([hx, hy], k) => (
            <line key={k} x1={hx + 1} y1={hy} x2={hx + 8} y2={hy - 7} className="optics-line optics-guide" />
          ))}
        </g>
      );
    }
    case 'object':
      return (
        <g data-part="object" data-image={String(part.image)} data-virtual={String(part.virtual)}>
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className={part.virtual ? 'optics-line optics-virtual' : 'optics-line'} />
          <polygon points={head(part.a, part.b, 9)} className="optics-arrowhead" />
          <Label label={part.label} />
        </g>
      );
    case 'point':
      return (
        <g data-part="point">
          <circle cx={part.at[0]} cy={part.at[1]} r={3} className="optics-point" />
          <Label label={part.label} />
        </g>
      );
    case 'dimension':
      return (
        <g data-part="dimension">
          <line x1={part.a[0]} y1={part.a[1]} x2={part.b[0]} y2={part.b[1]} className="optics-line optics-dimension" />
          <polygon points={head(part.b, part.a, 6)} className="optics-dimension-head" />
          <polygon points={head(part.a, part.b, 6)} className="optics-dimension-head" />
          <Label label={part.label} />
        </g>
      );
    case 'angle': {
      const [cx, cy] = part.at;
      const start: Pt = [cx + part.r * Math.cos(part.from), cy + part.r * Math.sin(part.from)];
      const end: Pt = [cx + part.r * Math.cos(part.to), cy + part.r * Math.sin(part.to)];
      return (
        <g data-part="angle">
          <path d={`M ${start[0]} ${start[1]} A ${part.r} ${part.r} 0 0 ${part.to > part.from ? 1 : 0} ${end[0]} ${end[1]}`} className="optics-line optics-dimension" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'region':
      return <polygon data-part="region" points={points(part.points)} className="optics-region" />;
    case 'text':
      return <Label label={part.label} />;
  }
}

/**
 * A question or lesson optics diagram (plan 2A Task 2), drawn as SVG from the lab renderer's plain-data figure. It
 * prints only the labels the figure gives, and draws a mirror's or lens's image only when the figure labels it, so a
 * "find v" diagram shows the object and the element alone (Review Focus 2). Light is drawn in the primary colour with
 * arrowheads, virtual rays and images dashed. The summary is the accessible name and the printed labels are listed
 * for screen readers. A scene this build cannot draw shows the summary and labels as plain text instead.
 */
export function OpticsFigure({ figure }: { figure: Figure }) {
  const listId = useId();
  let drawing: ReturnType<typeof opticsFigure>;
  try {
    drawing = opticsFigure(figure);
  } catch {
    const labels = Object.values(figure.labels);
    return (
      <figure className="optics-figure optics-figure-plain">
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
    <figure className="optics-figure">
      <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={figure.ariaSummary} className="optics-svg">
        {drawing.parts.map((part, i) => (
          <Part key={i} part={part as OpticsPart} />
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
