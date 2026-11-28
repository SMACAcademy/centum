import { CHARGE_SCENES, type ChargeFigure } from '@centum/content-schema/lite';
import type { FigureDrawing, FigureLabel, Pt } from './figures';
import type { OpticsPart } from './figures-optics';

/**
 * Point-charge question diagrams (plan 2C Task 2): charges on a line, at the corners of a triangle or a square, and
 * a dipole. As with circuits and optics, the drawing prints only the labels the question gives. The charges are
 * always drawn; a point, a length, an angle, a field or force arrow, a dipole moment and a uniform field are drawn
 * only when labelled, so a figure never shows the answer it asks for. Arrow directions come from params, never
 * from a computed resultant. The scenes and their params are documented at CHARGE_SCENES in
 * @centum/content-schema. The drawing is plain data; the web app draws it as SVG.
 */
export type ChargePart =
  /** A point charge: a circle with a drawn + or − (sign 0: none). */
  | { kind: 'charge'; at: Pt; sign: 1 | -1 | 0; label?: FigureLabel }
  /** A field, force or dipole-moment arrow from a to its head at b. */
  | { kind: 'vector'; a: Pt; b: Pt; label?: FigureLabel }
  /** A uniform field: parallel lines, each from [0] to its head at [1]. */
  | { kind: 'field'; lines: readonly (readonly [Pt, Pt])[]; label?: FigureLabel }
  | Extract<OpticsPart, { kind: 'point' | 'dimension' | 'angle' | 'line' }>;

type Part = ChargePart;
type Label = (key: string, at: Pt, anchor?: FigureLabel['anchor']) => FigureLabel | undefined;
interface Ctx {
  label: Label;
  has: (key: string) => boolean;
  param: (key: string, fallback: number) => number;
}

const W = 320;
const H = 240;
/** The drawn radius of a charge, and how far from its centre a force arrow starts. */
const RADIUS = 11;
const ARROW = 40;

export function chargeFigure(figure: ChargeFigure): FigureDrawing {
  const build = Object.hasOwn(CHARGE_SCENES, figure.scene) ? BUILDERS[figure.scene] : undefined;
  if (!build) throw new Error(`unknown charges scene ${figure.scene}`);
  const has = (key: string) => figure.labels[key] !== undefined && figure.labels[key] !== '';
  const label: Label = (key, at, anchor = 'middle') => (has(key) ? { text: figure.labels[key]!, at: inside(at, 8), anchor } : undefined);
  const param = (key: string, fallback: number) => {
    const value = figure.params[key];
    return value === undefined || !Number.isFinite(value) ? fallback : value;
  };
  return { width: W, height: H, parts: build({ label, has, param }) };
}

const inside = (p: Pt, inset: number): Pt => [Math.min(W - inset, Math.max(inset, p[0])), Math.min(H - inset, Math.max(inset, p[1]))];
const plus = (p: Pt, d: Pt, t = 1): Pt => [p[0] + d[0] * t, p[1] + d[1] * t];
const times = (d: Pt, t: number): Pt => [d[0] * t, d[1] * t];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** The page direction of an angle in degrees anticlockwise from +x (the page's y runs down). */
const dir = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)];
const signOf = (v: number): 1 | -1 | 0 => (v > 0 ? 1 : v < 0 ? -1 : 0);
const defined = (parts: (Part | undefined | false)[]): Part[] => parts.filter((p): p is Part => !!p);

/** How far from p along the unit d the frame (inset by 6) allows. */
function room(p: Pt, d: Pt): number {
  let t = Infinity;
  if (d[0] > 1e-12) t = Math.min(t, (W - 6 - p[0]) / d[0]);
  if (d[0] < -1e-12) t = Math.min(t, (6 - p[0]) / d[0]);
  if (d[1] > 1e-12) t = Math.min(t, (H - 6 - p[1]) / d[1]);
  if (d[1] < -1e-12) t = Math.min(t, (6 - p[1]) / d[1]);
  return Math.max(0, t);
}

/** A labelled arrow from `from` (pushed out by `start`) along `deg`, cut short at the frame; nothing unlabelled. */
function arrow(label: Label, key: string, from: Pt, deg: number, start = 0): Part | undefined {
  const d = dir(deg);
  const a = inside(plus(from, d, start), 6);
  const b = plus(a, d, Math.min(ARROW, room(a, d)));
  const l = label(key, plus(b, d, 12));
  return l ? { kind: 'vector', a, b, label: l } : undefined;
}

/** A labelled point; nothing unlabelled. */
function point(label: Label, key: string, at: Pt, offset: Pt = [7, -13]): Part | undefined {
  const l = label(key, plus(at, offset), 'start');
  return l ? { kind: 'point', at, label: l } : undefined;
}

/** A labelled dimension from a to b, its label `off` beyond the middle; nothing unlabelled. */
function dimension(label: Label, key: string, a: Pt, b: Pt, off: Pt, anchor: FigureLabel['anchor'] = 'middle'): Part | undefined {
  const l = label(key, plus(mid(a, b), off), anchor);
  return l ? { kind: 'dimension', a, b, label: l } : undefined;
}

const charge = (ctx: Ctx, i: number, at: Pt, labelAt: Pt, anchor: FigureLabel['anchor'] = 'middle'): Part => ({
  kind: 'charge',
  at,
  sign: signOf(ctx.param(`s${i}`, 0)),
  label: ctx.label(`q${i}`, labelAt, anchor),
});

/** The shared field arrow at P (`E`) and force arrow on charge `on` (`F`). */
function arrows(ctx: Ctx, P: Pt, at: Pt[]): Part[] {
  const on = Math.min(at.length, Math.max(1, Math.round(ctx.param('on', 1))));
  return defined([arrow(ctx.label, 'E', P, ctx.param('Eangle', 0)), arrow(ctx.label, 'F', at[on - 1]!, ctx.param('Fangle', 0), RADIUS + 2)]);
}

const BUILDERS: Record<string, (ctx: Ctx) => Part[]> = {
  line: (ctx) => {
    const { label, has, param } = ctx;
    const n = has('q3') || has('d23') || param('n', 2) === 3 ? 3 : 2;
    const gap = (key: string) => (param(key, 1) > 0 ? param(key, 1) : 1);
    const d12 = gap('d12');
    const xs = [0, d12, d12 + gap('d23')].slice(0, n);
    const p = param('p', d12 / 2);
    const py = param('py', 0);
    const lo = Math.min(0, p);
    const hi = Math.max(xs[n - 1]!, p);
    const sx = Math.min(220 / (hi - lo || 1), py === 0 ? Infinity : 110 / Math.abs(py));
    const base = py > 0 ? 165 : py < 0 ? 80 : 115;
    const X = (x: number) => 160 + (x - (lo + hi) / 2) * sx;
    const at: Pt[] = xs.map((x) => [X(x), base]);
    const P: Pt = [X(p), base - py * sx];
    const from = at[Math.min(n, Math.max(1, Math.round(param('rFrom', 1)))) - 1]!;
    const r =
      py === 0
        ? dimension(label, 'r', [from[0], base + 62], [P[0], base + 62], [0, 16])
        : dimension(label, 'r', from, P, [P[1] < from[1] ? -12 : 12, -10], P[1] < from[1] ? 'end' : 'start');
    return defined([
      { kind: 'line', points: [at[0]!, at[n - 1]!], style: 'guide' },
      ...at.map((c, i) => charge(ctx, i + 1, c, [c[0], base - 22])),
      dimension(label, 'd12', [at[0]![0], base + 30], [at[1]![0], base + 30], [0, 16]),
      n === 3 && dimension(label, 'd23', [at[1]![0], base + 30], [at[2]![0], base + 30], [0, 16]),
      point(label, 'P', P),
      r,
      ...arrows(ctx, P, at),
    ]);
  },

  triangle: (ctx) => {
    const h = 75 * Math.sqrt(3);
    const at: Pt[] = [[160, 40], [85, 40 + h], [235, 40 + h]];
    const P: Pt = [160, 40 + (2 * h) / 3];
    return defined([
      { kind: 'line', points: [...at, at[0]!], style: 'guide' },
      charge(ctx, 1, at[0]!, [160, 18]),
      charge(ctx, 2, at[1]!, [67, 40 + h], 'end'),
      charge(ctx, 3, at[2]!, [253, 40 + h], 'start'),
      dimension(ctx.label, 'a', [85, 66 + h], [235, 66 + h], [0, 16]),
      point(ctx.label, 'P', P),
      ...arrows(ctx, P, at),
    ]);
  },

  square: (ctx) => {
    const at: Pt[] = [[90, 50], [230, 50], [230, 190], [90, 190]];
    const P: Pt = [160, 120];
    return defined([
      { kind: 'line', points: [...at, at[0]!], style: 'guide' },
      charge(ctx, 1, at[0]!, [90, 28]),
      charge(ctx, 2, at[1]!, [230, 28]),
      charge(ctx, 3, at[2]!, [230, 214]),
      charge(ctx, 4, at[3]!, [90, 214]),
      dimension(ctx.label, 'a', [262, 50], [262, 190], [8, 0], 'start'),
      point(ctx.label, 'P', P),
      ...arrows(ctx, P, at),
    ]);
  },

  dipole: (ctx) => {
    const { label, has, param } = ctx;
    const tilt = param('tilt', 0);
    const u = dir(tilt);
    const n = dir(tilt + 90);
    const O: Pt = [160, 120];
    const a = 50;
    const neg = plus(O, u, -a);
    const pos = plus(O, u, a);
    const equatorial = param('equatorial', 0) === 1;
    const P = equatorial ? plus(O, n, 85) : plus(O, u, 100);
    const below = (p: Pt, t: number) => plus(p, n, -t);
    const r = equatorial
      ? dimension(label, 'r', plus(O, u, 16), plus(P, u, 16), times(u, 14), 'start')
      : dimension(label, 'r', plus(O, n, 36), plus(P, n, 36), times(n, 14));
    const p = label('p', plus(O, n, 34));
    const E0 = label('E0', [W - 10, 30], 'end');
    const theta = has('theta') ? label('theta', plus(O, dir(tilt / 2), 44)) : undefined;
    return defined([
      E0 && {
        kind: 'field',
        lines: [
          [[16, 12], [W - 16, 12]],
          [[16, H - 12], [W - 16, H - 12]],
        ],
        label: E0,
      },
      { kind: 'line', points: [neg, pos], style: 'guide' },
      theta && { kind: 'line', points: [O, plus(O, [1, 0], 70)], style: 'guide' },
      theta && { kind: 'angle', at: O, from: 0, to: (-tilt * Math.PI) / 180, r: 30, label: theta },
      { kind: 'charge', at: neg, sign: -1, label: label('q1', below(neg, 24)) },
      { kind: 'charge', at: pos, sign: 1, label: label('q2', below(pos, 24)) },
      dimension(label, 'd', below(neg, 40), below(pos, 40), times(n, -14)),
      point(label, 'O', O, [6, 14]),
      point(label, 'P', P),
      r,
      p && { kind: 'vector', a: plus(plus(O, u, -30), n, 18), b: plus(plus(O, u, 30), n, 18), label: p },
      arrow(label, 'E', P, param('Eangle', 0)),
      arrow(label, 'F1', neg, 180, RADIUS + 2),
      arrow(label, 'F2', pos, 0, RADIUS + 2),
    ]);
  },
};
