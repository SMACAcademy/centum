import { BINDING_PEAK_A, CURVE_SCENES, curveParams, sceneProblems, type CurveFigure } from '@centum/content-schema/lite';
import type { FigureDrawing, FigureLabel, Pt } from './figures';
import type { OpticsPart } from './figures-optics';

/**
 * Graph question diagrams (plan 2D Task 2, Review Focus 3): stopping potential against frequency, photocurrent
 * against collector potential, binding energy per nucleon against A, the nucleon-pair potential energy, and the
 * diode I–V curve. The axes and curves are drawn from params (and, for binding energy, a built-in table), with no
 * tick numbers: every printed text is a label the question gives, and a marked point, guide or slope triangle is
 * drawn only when labelled, so a figure never shows the answer it asks for. The scenes and their params are
 * documented at CURVE_SCENES in @centum/content-schema. The drawing is plain data; the web app draws it as SVG.
 */
export type CurvePart =
  /** An axis from a to its arrowhead at b. */
  | { kind: 'axis'; a: Pt; b: Pt }
  /** A curve through points; an extrapolation is dashed. */
  | { kind: 'curve'; points: readonly Pt[]; dashed: boolean; label?: FigureLabel }
  | Extract<OpticsPart, { kind: 'line' | 'point' | 'text' }>;

type Part = CurvePart;

const W = 320;
const H = 240;
/** The plot area: data ranges map onto it; axis arrowheads and labels sit in the margin around it. */
const PL = 44;
const PR = 292;
const PT = 30;
const PB = 206;

const inside = (p: Pt): Pt => [Math.min(W - 8, Math.max(8, p[0])), Math.min(H - 8, Math.max(8, p[1]))];

interface Ctx {
  /** A label at a page point, or undefined when the key is not labelled. */
  label: (key: string, at: Pt, anchor?: FigureLabel['anchor']) => FigureLabel | undefined;
  has: (key: string) => boolean;
  p: Record<string, number>;
}

/** Maps data ranges [x0, x1] × [y0, y1] onto the plot area. */
function frame(x0: number, x1: number, y0: number, y1: number) {
  const sx = (x: number) => PL + ((x - x0) / (x1 - x0)) * (PR - PL);
  const sy = (y: number) => PB - ((y - y0) / (y1 - y0)) * (PB - PT);
  return { sx, sy, at: (x: number, y: number): Pt => [sx(x), sy(y)] };
}

/** Points of f over [a, b], n + 1 of them, mapped to the page. */
const sample = (f: (x: number) => number, a: number, b: number, n: number, at: (x: number, y: number) => Pt): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return at(x, f(x));
  });

/** The two axes through the origin O (page point), the x axis from `left` and the y axis from `bottom`, with their titles. */
function axes({ label }: Ctx, O: Pt, left: number, bottom: number, originAnchor: FigureLabel['anchor'] = 'end'): Part[] {
  const parts: Part[] = [
    { kind: 'axis', a: [left, O[1]], b: [PR + 12, O[1]] },
    { kind: 'axis', a: [O[0], bottom], b: [O[0], PT - 14] },
  ];
  const x = label('x', [PR + 12, O[1] + 16], 'end');
  const y = label('y', [O[0] + 8, PT - 14], 'start');
  const o = label('O', [O[0] + (originAnchor === 'end' ? -6 : 6), O[1] + 12], originAnchor);
  for (const l of [x, y, o]) if (l) parts.push({ kind: 'text', label: l });
  return parts;
}

/** A labelled point; nothing unlabelled. */
const mark = (l: FigureLabel | undefined, at: Pt): Part[] => (l ? [{ kind: 'point', at, label: l }] : []);
/** A dashed guide drawn only alongside a label. */
const guide = (l: FigureLabel | undefined, points: Pt[]): Part[] => (l ? [{ kind: 'line', points, style: 'guide' }] : []);
const text = (l: FigureLabel | undefined): Part[] => (l ? [{ kind: 'text', label: l }] : []);

type Builder = (ctx: Ctx) => Part[];

const BUILDERS: Record<string, Builder> = {
  'stopping-frequency': (ctx) => {
    const { p, label, has } = ctx;
    const nu0 = p.nu0!;
    const slope = p.slope!;
    const xMax = p.xMax!;
    const thresholds = p.nu0b !== undefined ? [nu0, p.nu0b] : [nu0];
    const top = slope * (xMax - Math.min(...thresholds));
    const showIntercept = has('intercept');
    const bottom = showIntercept ? -slope * nu0 * 1.15 : -0.06 * top;
    const { sx, sy, at } = frame(0, xMax, bottom, top * 1.08);
    const parts: Part[] = axes(ctx, at(0, 0), sx(0), sy(bottom));
    thresholds.forEach((th, i) => {
      const end = at(xMax, slope * (xMax - th));
      parts.push({ kind: 'curve', points: [at(th, 0), end], dashed: false, label: label(`curve${i + 1}`, [end[0] - 4, end[1] - 10], 'end') });
      parts.push(...mark(label(i === 0 ? 'nu0' : 'nu0b', [sx(th), sy(0) + 14]), at(th, 0)));
    });
    if (showIntercept) {
      const meet = at(0, -slope * nu0);
      parts.push({ kind: 'curve', points: [at(nu0, 0), meet], dashed: true });
      parts.push(...mark(label('intercept', [meet[0] + 7, meet[1] + 4], 'start'), meet));
    }
    // A slope triangle on the first line, between 45% and 75% of the way from its threshold to the end.
    const a = nu0 + 0.45 * (xMax - nu0);
    const b = nu0 + 0.75 * (xMax - nu0);
    const s = label('slope', [sx(b) + 6, sy((slope * (a - nu0) + slope * (b - nu0)) / 2)], 'start');
    parts.push(...guide(s, [at(a, slope * (a - nu0)), at(b, slope * (a - nu0)), at(b, slope * (b - nu0))]), ...text(s));
    return parts;
  },

  'photocurrent-intensity': (ctx) => photocurrent(ctx, [ctx.p.V0!, ctx.p.V0!], [ctx.p.Isat1!, ctx.p.Isat2!], ['V0', 'V0'], ['Isat1', 'Isat2'], 'end'),
  'photocurrent-frequency': (ctx) => photocurrent(ctx, [ctx.p.V01!, ctx.p.V02!], [ctx.p.Isat!, ctx.p.Isat!], ['V01', 'V02'], ['Isat', 'Isat'], 'rise'),

  'binding-energy': (ctx) => {
    const { p, label } = ctx;
    const xMax = p.xMax!;
    const { sx, sy, at } = frame(0, xMax, -0.4, 10);
    const table = BINDING_TABLE.filter(([A]) => A <= xMax);
    const value = (A: number) => interpolate(BINDING_TABLE, A);
    const parts: Part[] = axes(ctx, at(0, 0), sx(0), sy(-0.4));
    parts.push({ kind: 'curve', points: table.map(([A, b]) => at(A, b)), dashed: false });
    const peak = at(BINDING_PEAK_A, value(BINDING_PEAK_A));
    parts.push(...mark(label('peak', [peak[0], peak[1] - 12]), peak));
    for (const k of [1, 2]) {
      const A = p[`A${k}`];
      if (A === undefined) continue;
      const pt = at(A, value(A));
      parts.push(...mark(label(`p${k}`, [pt[0], pt[1] + 14]), pt));
    }
    parts.push(...text(label('fusion', [sx(0.04 * xMax), sy(2.6)], 'start')), ...text(label('fission', [sx(0.8 * xMax), sy(6.1)])));
    return parts;
  },

  'nuclear-potential': (ctx) => {
    const { p, label } = ctx;
    const r0 = p.r0!;
    const depth = p.depth!;
    const xMax = p.xMax!;
    const { sx, sy, at } = frame(0, xMax, -1.3 * depth, 1.6 * depth);
    // A curve with its minimum, −depth, at r0: steeply repulsive inside, attractive outside and dying away.
    const U = (r: number) => depth * ((r0 / r) ** 12 - 2 * (r0 / r) ** 6);
    // Start where U is 1.5 × depth, so the core runs off the top of the plot.
    const start = r0 / Math.pow(1 + Math.sqrt(2.5), 1 / 6);
    const parts: Part[] = axes(ctx, at(0, 0), sx(0), sy(-1.3 * depth), 'end');
    parts.push({ kind: 'curve', points: sample(U, start, xMax, 300, at), dashed: false });
    const r0Label = label('r0', [sx(r0) + 4, sy(0) - 10], 'start');
    parts.push(...guide(r0Label, [at(r0, 0), at(r0, -depth)]), ...mark(r0Label, at(r0, 0)));
    const depthLabel = label('depth', [sx(0) - 6, sy(-depth)], 'end');
    parts.push(...guide(depthLabel, [at(0, -depth), at(r0, -depth)]), ...mark(depthLabel, at(0, -depth)));
    parts.push(...text(label('repulsive', [sx(r0) + 8, sy(1.2 * depth)], 'start')), ...text(label('attractive', [sx(r0 + 0.35 * (xMax - r0)), sy(-0.55 * depth)], 'start')));
    return parts;
  },

  'diode-iv': (ctx) => {
    const { p, label } = ctx;
    const Vk = p.Vk!;
    const Vmax = p.Vmax!;
    const Imax = p.Imax!;
    const ox = PL + 0.32 * (PR - PL);
    const oy = 178;
    const sx = (V: number) => ox + (V / Vmax) * (PR - ox);
    const sy = (I: number) => oy - (I / Imax) * (oy - PT);
    // Forward: a smooth knee (softplus of width s) that is a straight line of slope Imax/(Vmax − Vk) past it.
    const s = 0.03 * Vmax;
    const soft = (V: number) => s * Math.log1p(Math.exp((V - Vk) / s));
    const I = (V: number) => (Imax * soft(V)) / soft(Vmax);
    const parts: Part[] = axes(ctx, [ox, oy], PL, oy + 36, 'start');
    parts.push({ kind: 'curve', points: sample(I, 0, Vmax, 120, (V, i) => [sx(V), sy(i)]), dashed: false });
    // Reverse, on its own compressed scale: a small current settling just below the axis; no breakdown.
    const depth = 12;
    parts.push({ kind: 'curve', points: sample((u) => depth * (1 - Math.exp(-u / 0.06)), 0, 1, 60, (u, d) => [ox - u * (ox - PL), oy + d]), dashed: false });
    const knee = label('Vk', [sx(Vk), oy + 14]);
    parts.push(...guide(knee, [[sx(Vk), oy], [sx(Vmax), sy((Imax * (Vmax - Vk)) / soft(Vmax))]]), ...mark(knee, [sx(Vk), oy]));
    parts.push(...text(label('Is', [PL + 4, oy + depth + 14], 'start')));
    parts.push(...text(label('forward', [ox + 0.3 * (PR - ox), PT + 18])), ...text(label('reverse', [(PL + ox) / 2, oy - 16])));
    for (const k of [1, 2]) {
      const V = p[`V${k}`];
      if (V === undefined) continue;
      const pt: Pt = [sx(V), sy(I(V))];
      parts.push(...mark(label(`p${k}`, [pt[0] - 7, pt[1]], 'end'), pt));
    }
    return parts;
  },
};

/**
 * Photocurrent against collector potential: each curve is zero at −V₀ and rises to its saturation current, which it
 * all but reaches by V = 0. `curveLabels` puts the curve names at the right-hand ends ('end', for different
 * saturation currents) or halfway up each rise ('rise', for one saturation current and different V₀).
 */
function photocurrent(ctx: Ctx, V0s: [number, number], sats: [number, number], vKeys: [string, string], iKeys: [string, string], curveLabels: 'end' | 'rise'): Part[] {
  const { p, label } = ctx;
  const Vmax = p.Vmax!;
  const left = -1.25 * Math.max(...V0s);
  const top = Math.max(...sats);
  const { sx, sy, at } = frame(left, Vmax, -0.08 * top, 1.2 * top);
  const parts: Part[] = axes(ctx, at(0, 0), sx(left), sy(-0.08 * top));
  const marked = new Set<string>();
  [0, 1].forEach((i) => {
    const V0 = V0s[i]!;
    const sat = sats[i]!;
    const w = V0 / 4;
    const I = (V: number) => sat * (1 - Math.exp(-(V + V0) / w));
    const points = sample(I, -V0, Vmax, 80, at);
    const end = points.at(-1)!;
    const rise = at(-V0 + w * Math.LN2, sat / 2);
    const where: [Pt, FigureLabel['anchor']] = curveLabels === 'end' ? [[end[0] - 4, end[1] - 10], 'end'] : [[rise[0] - 6, rise[1]], 'end'];
    parts.push({ kind: 'curve', points, dashed: false, label: label(`curve${i + 1}`, ...where) });
    if (!marked.has(vKeys[i]!)) parts.push(...mark(label(vKeys[i]!, [sx(-V0), sy(0) + 14]), at(-V0, 0)));
    if (!marked.has(iKeys[i]!)) parts.push(...mark(label(iKeys[i]!, [sx(0) - 6, sy(sat) - 8], 'end'), at(0, sat)));
    marked.add(vKeys[i]!).add(iKeys[i]!);
  });
  return parts;
}

/**
 * Binding energy per nucleon (MeV) against mass number for a run of stable nuclides, from standard mass tables,
 * rounded: ²H, ³He, ⁴He, ⁶Li, ⁷Li, ⁹Be, ¹¹B, ¹²C, ¹⁴N, ¹⁶O, ¹⁹F, ²⁰Ne, ²⁴Mg, ²⁸Si, ³²S, ⁴⁰Ca, ⁴⁸Ti, ⁵²Cr, ⁵⁶Fe, then
 * representative heavier nuclides to ²³⁸U. The largest value is at A = 56 (BINDING_PEAK_A).
 */
const BINDING_TABLE: readonly (readonly [number, number])[] = [
  [2, 1.11],
  [3, 2.57],
  [4, 7.07],
  [6, 5.33],
  [7, 5.61],
  [9, 6.46],
  [11, 6.93],
  [12, 7.68],
  [14, 7.48],
  [16, 7.98],
  [19, 7.78],
  [20, 8.03],
  [24, 8.26],
  [28, 8.45],
  [32, 8.49],
  [40, 8.55],
  [48, 8.72],
  [52, 8.776],
  [56, 8.79],
  [64, 8.74],
  [80, 8.71],
  [100, 8.6],
  [120, 8.5],
  [140, 8.38],
  [160, 8.21],
  [180, 8.04],
  [200, 7.91],
  [208, 7.87],
  [220, 7.71],
  [238, 7.57],
];

/** The value of a piecewise-linear table at x (x within the table). */
function interpolate(table: readonly (readonly [number, number])[], x: number): number {
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i]!;
    const [x0, y0] = table[i - 1]!;
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return table.at(-1)![1];
}

export function curveFigure(figure: CurveFigure): FigureDrawing {
  const build = Object.hasOwn(CURVE_SCENES, figure.scene) ? BUILDERS[figure.scene] : undefined;
  if (!build) throw new Error(`unknown curve scene ${figure.scene}`);
  const problems = sceneProblems(figure).filter((p) => p.rule !== 'figure-label');
  if (problems.length > 0) throw new Error(problems.map((p) => p.detail).join('; '));
  const has = (key: string) => figure.labels[key] !== undefined && figure.labels[key] !== '';
  const label: Ctx['label'] = (key, at, anchor = 'middle') => (has(key) ? { text: figure.labels[key]!, at: inside(at), anchor } : undefined);
  return { width: W, height: H, parts: build({ label, has, p: curveParams(figure) }) };
}
