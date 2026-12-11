import type { CircuitFigure as Figure } from '@centum/content-schema/lite';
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
    case 'ac-source': {
      // A circle at the middle of the segment with one cycle of a sine across it, and leads to each end.
      const { len, ux, uy, mx, my } = along(part.a, part.b);
      const r = Math.min(14, len / 2);
      const sine: Pt[] = [];
      for (let k = -6; k <= 6; k++) sine.push([mx + 1.5 * k, my - 5 * Math.sin((Math.PI * k) / 6)]);
      return (
        <g data-part="ac-source">
          <polyline points={points([part.a, at(part.a, ux, uy, len / 2 - r)])} className="circuit-line" />
          <polyline points={points([at(part.a, ux, uy, len / 2 + r), part.b])} className="circuit-line" />
          <circle cx={mx} cy={my} r={r} className="circuit-meter" />
          <polyline points={points(sine)} className="circuit-line circuit-sine" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'inductor': {
      // Humps (half circles) along the middle of the segment, bulging to the side asked for.
      const { len, ux, uy } = along(part.a, part.b);
      const body = Math.min(48, len * 0.7);
      const start = (len - body) / 2;
      const r = body / part.loops / 2;
      let d = `M ${part.a[0]} ${part.a[1]} L ${at(part.a, ux, uy, start).join(' ')}`;
      for (let k = 1; k <= part.loops; k++) d += ` A ${r} ${r} 0 0 ${part.side === 1 ? 0 : 1} ${at(part.a, ux, uy, start + 2 * r * k).join(' ')}`;
      return (
        <g data-part="inductor">
          <path d={`${d} L ${part.b[0]} ${part.b[1]}`} className="circuit-line" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'capacitor': {
      // Two equal plates across the middle of the segment (a cell's are unequal).
      const { len, ux, uy, px, py } = along(part.a, part.b);
      const half = (part.gap ?? 8) / 2;
      const plate = part.plate ?? 12;
      const ends = [len / 2 - half, len / 2 + half].map((s) => at(part.a, ux, uy, s));
      return (
        <g data-part="capacitor">
          <polyline points={points([part.a, ends[0]!])} className="circuit-line" />
          <polyline points={points([ends[1]!, part.b])} className="circuit-line" />
          {ends.map(([cx, cy], i) => (
            <line key={i} x1={cx + px * plate} y1={cy + py * plate} x2={cx - px * plate} y2={cy - py * plate} className="circuit-plate" strokeWidth={2.5} />
          ))}
          <Label label={part.label} />
        </g>
      );
    }
    case 'switch': {
      // Two contacts; the blade pivots at a and, when open, is lifted 30° clear of b.
      const { len, ux, uy, px, py } = along(part.a, part.b);
      const lift = Math.PI / 6;
      const tip: Pt = part.closed ? part.b : [part.a[0] + len * (ux * Math.cos(lift) + px * Math.sin(lift)), part.a[1] + len * (uy * Math.cos(lift) + py * Math.sin(lift))];
      return (
        <g data-part="switch" data-closed={String(part.closed)}>
          <polyline points={points([part.a, tip])} className="circuit-line" />
          <circle cx={part.a[0]} cy={part.a[1]} r={3} className="circuit-node" />
          <circle cx={part.b[0]} cy={part.b[1]} r={3} className="circuit-node" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'dielectric': {
      const [x, y] = [Math.min(part.a[0], part.b[0]), Math.min(part.a[1], part.b[1])];
      return (
        <g data-part="dielectric">
          <rect x={x} y={y} width={Math.abs(part.b[0] - part.a[0])} height={Math.abs(part.b[1] - part.a[1])} className="circuit-dielectric" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'core': {
      const { px, py } = along(part.a, part.b);
      return (
        <g data-part="core">
          {[3, -3].map((s) => (
            <line key={s} x1={part.a[0] + px * s} y1={part.a[1] + py * s} x2={part.b[0] + px * s} y2={part.b[1] + py * s} className="circuit-line" />
          ))}
        </g>
      );
    }
    case 'span': {
      // A dimension line with a tick at each end: the voltage across two points.
      const { px, py } = along(part.a, part.b);
      const tick = (p: Pt): Pt[] => [[p[0] + px * 5, p[1] + py * 5], [p[0] - px * 5, p[1] - py * 5]];
      return (
        <g data-part="span">
          <polyline points={points([part.a, part.b])} className="circuit-line circuit-span" />
          <polyline points={points(tick(part.a))} className="circuit-line circuit-span" />
          <polyline points={points(tick(part.b))} className="circuit-line circuit-span" />
          <Label label={part.label} />
        </g>
      );
    }
    case 'diode': {
      // A filled triangle pointing from the anode (a) to a bar at the cathode (b), with leads to each end.
      const { len, ux, uy, px, py } = along(part.a, part.b);
      const body = Math.min(16, len * 0.5);
      const start = (len - body) / 2;
      const base = at(part.a, ux, uy, start);
      const tip = at(part.a, ux, uy, start + body);
      const half = 9;
      return (
        <g data-part="diode">
          <polyline points={points([part.a, base])} className="circuit-line" />
          <polyline points={points([tip, part.b])} className="circuit-line" />
          <polygon points={points([[base[0] + px * half, base[1] + py * half], [base[0] - px * half, base[1] - py * half], tip])} className="circuit-diode" />
          <line x1={tip[0] + px * half} y1={tip[1] + py * half} x2={tip[0] - px * half} y2={tip[1] - py * half} className="circuit-plate" strokeWidth={2.5} />
          <Label label={part.label} />
        </g>
      );
    }
    case 'terminal':
      return (
        <g data-part="terminal">
          <circle cx={part.at[0]} cy={part.at[1]} r={3.5} className="circuit-terminal" />
          <Label label={part.label} />
        </g>
      );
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
      // An optics, charge, level or graph part: circuit scenes never make one (their own figures draw those).
      return null;
  }
}

/**
 * A question or lesson circuit diagram, drawn as SVG from the lab renderer's plain-data figure (plan 1C Task 5). It
 * prints only the labels the figure gives and the node letters, never a computed value (Review Focus 3). Resistors
 * are zigzags, cells a long (+) and a short plate, meters a circle with their letter; AC sources a circle with a
 * sine, inductors and transformer windings a row of humps, capacitors two equal plates, a transformer core two
 * parallel lines, and a voltage span a line with end ticks (plan 2B Task 3); a switch is a blade between two contacts
 * and a dielectric slab a shaded rectangle between a capacitor's plates (plan 2C Task 2); a diode is a filled triangle
 * pointing from anode to a bar at the cathode, and a named terminal a small open circle (plan 2D Task 2). The summary is the accessible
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
