import { IMAGE_LABELS, OPTICS_SCENES, type OpticsFigure } from '@centum/content-schema/lite';
import type { FigureDrawing, FigureLabel, Pt } from './figures';

/**
 * Optics question diagrams (plan 2A Task 2): ray diagrams for mirrors and lenses, refraction through a slab, at a
 * boundary and through a prism, and the YDSE and single-slit set-ups. As with circuits, the drawing prints only the
 * labels the question gives, and a focus, centre, point or dimension is drawn only when it is labelled. For a mirror
 * or lens, the image and the outgoing rays that meet at it are drawn only when the figure labels `image`, `v` or `hi`,
 * so a "find v" figure shows the object and the element alone (Review Focus 2). The scenes and their params are
 * documented at OPTICS_SCENES in @centum/content-schema. The drawing is plain data; the web app draws it as SVG.
 */
export type OpticsPart =
  /** A stroke that is not light: the principal axis, a surface, the screen, a construction line, an intensity curve. */
  | { kind: 'line'; points: readonly Pt[]; style: 'axis' | 'surface' | 'screen' | 'guide' | 'curve' }
  /** A light ray, drawn with arrowheads along it; a virtual ray (a backward extension) is dashed, with none. */
  | { kind: 'ray'; points: readonly Pt[]; virtual?: boolean }
  /** A thin lens from a (top) to b (bottom), centred on the axis. */
  | { kind: 'lens'; a: Pt; b: Pt; converging: boolean }
  /** A mirror whose vertex plane runs from a (top) to b (bottom), its reflecting side facing the incoming light (left). */
  | { kind: 'mirror'; a: Pt; b: Pt; concave: boolean }
  /** An object or image arrow from its foot a on the axis to its tip b; a virtual one is dashed. */
  | { kind: 'object'; a: Pt; b: Pt; image: boolean; virtual: boolean; label?: FigureLabel }
  | { kind: 'point'; at: Pt; label?: FigureLabel }
  /** A measured length, arrowheads at both ends. */
  | { kind: 'dimension'; a: Pt; b: Pt; label?: FigureLabel }
  /** An arc at `at` of radius r, from angle `from` to `to` the short way (radians, measured as SVG measures, y down). */
  | { kind: 'angle'; at: Pt; from: number; to: number; r: number; label?: FigureLabel }
  /** Glass or another denser medium. */
  | { kind: 'region'; points: readonly Pt[] }
  | { kind: 'text'; label: FigureLabel };

type Part = OpticsPart;
type Label = (key: string, at: Pt, anchor?: FigureLabel['anchor']) => FigureLabel | undefined;
interface Ctx {
  label: Label;
  has: (key: string) => boolean;
  param: (key: string, fallback: number) => number;
}
type Builder = (ctx: Ctx, scene: string) => { width: number; height: number; parts: Part[] };

export function opticsFigure(figure: OpticsFigure): FigureDrawing {
  const build = Object.hasOwn(OPTICS_SCENES, figure.scene) ? BUILDERS[figure.scene] : undefined;
  if (!build) throw new Error(`unknown optics scene ${figure.scene}`);
  const has = (key: string) => figure.labels[key] !== undefined && figure.labels[key] !== '';
  const label: Label = (key, at, anchor = 'middle') => (has(key) ? { text: figure.labels[key]!, at, anchor } : undefined);
  const param = (key: string, fallback: number) => {
    const value = figure.params[key];
    return value === undefined || !Number.isFinite(value) ? fallback : value;
  };
  return build({ label, has, param }, figure.scene);
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const add = (p: Pt, d: Pt, t = 1): Pt => [p[0] + d[0] * t, p[1] + d[1] * t];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const rot = (v: Pt, t: number): Pt => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
const angleOf = (d: Pt) => Math.atan2(d[1], d[0]);
const unit = (d: Pt): Pt => {
  const l = Math.hypot(d[0], d[1]) || 1;
  return [d[0] / l, d[1] / l];
};

/** Where the ray from p along d leaves the frame (inset by 2). */
function toEdge(p: Pt, d: Pt, w: number, h: number): Pt {
  let t = Infinity;
  if (d[0] > 0) t = Math.min(t, (w - 2 - p[0]) / d[0]);
  if (d[0] < 0) t = Math.min(t, (2 - p[0]) / d[0]);
  if (d[1] > 0) t = Math.min(t, (h - 2 - p[1]) / d[1]);
  if (d[1] < 0) t = Math.min(t, (2 - p[1]) / d[1]);
  return add(p, d, Math.max(0, t));
}

/** Where p1 + s·d1 meets p2 + t·d2, or null when parallel. */
function meet(p1: Pt, d1: Pt, p2: Pt, d2: Pt): Pt | null {
  const det = d1[0] * -d2[1] + d2[0] * d1[1];
  if (Math.abs(det) < 1e-12) return null;
  const r = sub(p2, p1);
  const s = (r[0] * -d2[1] + d2[0] * r[1]) / det;
  return add(p1, d1, s);
}

/** An angle arc from direction `from` to direction `to`, labelled just outside the arc. */
function arc(label: Label, key: string, at: Pt, from: Pt, to: Pt, r: number): Part | undefined {
  const a = angleOf(from);
  let delta = angleOf(to) - a;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta <= -Math.PI) delta += 2 * Math.PI;
  const mid = a + delta / 2;
  const l = label(key, [at[0] + (r + 11) * Math.cos(mid), at[1] + (r + 11) * Math.sin(mid)]);
  return l ? { kind: 'angle', at, from: a, to: a + delta, r, label: l } : undefined;
}

const defined = (parts: (Part | undefined | false)[]): Part[] => parts.filter((p): p is Part => !!p);

// --- Mirrors and lenses -----------------------------------------------------------------------------------------

const THIN_W = 360;
const THIN_H = 250;
const AXIS = 105;
/** The rows of the distance arrows below the element. */
const ROW = { u: 190, v: 206, f: 222, R: 238 } as const;

const thin: Builder = ({ label, has, param }, scene) => {
  const W = THIN_W;
  const H = THIN_H;
  const mirror = scene.endsWith('mirror');
  const sign = scene.startsWith('convex') ? 1 : -1;
  const f = sign * (Math.abs(param('f', 10)) || 10);
  const u = param('u', -30) || -30;
  const h = param('h', 1) || 1;
  const showImage = IMAGE_LABELS.some(has);
  const showRays = showImage || param('rays', 0) === 1;

  // The image, for drawing only (the independent check is @centum/optics-sim): 1/v ∓ 1/u = 1/f.
  const inverse = mirror ? 1 / f - 1 / u : 1 / f + 1 / u;
  const outward = mirror ? -1 : 1;
  const v = Math.abs(inverse) < 1e-12 ? outward * Infinity : 1 / inverse;
  const m = mirror ? -v / u : v / u;
  const imageFinite = Number.isFinite(v);
  const imageVirtual = imageFinite && v * outward < 0;

  // Horizontal scale: fit the object, the element, the image (when drawn) and every labelled point or length.
  const xs = [0, u];
  if (showImage && imageFinite) xs.push(v);
  const F = Math.abs(f);
  const marks: [string, number][] = mirror
    ? [['F', f], ['C', 2 * f], ['f', f], ['R', 2 * f]]
    : [['F1', -F], ['F2', F], ['2F1', -2 * F], ['2F2', 2 * F], ['f', f]];
  for (const [key, x] of marks) if (has(key)) xs.push(x);
  let lo = Math.min(...xs);
  let hi = Math.max(...xs);
  const span = hi - lo || Math.abs(u);
  const room = mirror ? 0.15 : 0.35;
  lo = Math.min(lo, -span * room);
  hi = Math.max(hi, span * room);
  const margin = 26;
  const sx = (W - 2 * margin) / (hi - lo);
  const X = (x: number) => margin + (x - lo) * sx;
  const X0 = X(0);

  // Heights: the object is 40 px tall unless a large image needs it smaller.
  const big = showImage && imageFinite && Math.abs(m) > 2;
  const ho = Math.sign(h) * (big ? 80 / Math.abs(m) : 40);
  const objFoot: Pt = [X(u), AXIS];
  const objTip: Pt = [X(u), AXIS - ho];
  const imgFoot: Pt = [imageFinite ? X(v) : X0, AXIS];
  const imgTip: Pt = [imgFoot[0], AXIS - m * ho];
  const above = (tip: Pt, foot: Pt): Pt => [tip[0], tip[1] + (tip[1] <= foot[1] ? -10 : 12)];

  const parts: (Part | undefined | false)[] = [
    { kind: 'line', points: [[2, AXIS], [W - 2, AXIS]], style: 'axis' },
    mirror ? { kind: 'mirror', a: [X0, AXIS - 80], b: [X0, AXIS + 80], concave: sign < 0 } : { kind: 'lens', a: [X0, AXIS - 75], b: [X0, AXIS + 75], converging: sign > 0 },
    { kind: 'object', a: objFoot, b: objTip, image: false, virtual: u > 0, label: label('object', above(objTip, objFoot)) },
  ];

  if (showRays) {
    // The parallel ray meets the element at the object's height; the chief ray goes to the pole or centre. A real
    // object sends them from its top; a virtual object (u > 0) is where they were heading, so they come in from the left.
    const hits: Pt[] = [[X0, objTip[1]], [X0, AXIS]];
    const starts: Pt[] =
      u < 0
        ? [objTip, objTip]
        : [
            [2, objTip[1]],
            [2, AXIS + ((objTip[1] - AXIS) * (2 - X0)) / (objTip[0] - X0)],
          ];
    const chiefIn = unit(sub(hits[1]!, starts[1]!));
    hits.forEach((hit, k) => {
      const incident = [starts[k]!, hit];
      if (!showImage) return parts.push({ kind: 'ray', points: incident });
      if (!imageFinite) {
        // Object at F: both leave parallel to the chief ray (reflected, for a mirror).
        const out: Pt = mirror ? [-chiefIn[0], chiefIn[1]] : chiefIn;
        return parts.push({ kind: 'ray', points: [...incident, toEdge(hit, out, W, H)] });
      }
      if (!imageVirtual) return parts.push({ kind: 'ray', points: [...incident, imgTip, toEdge(imgTip, unit(sub(imgTip, hit)), W, H)] });
      parts.push({ kind: 'ray', points: [...incident, toEdge(hit, unit(sub(hit, imgTip)), W, H)] });
      parts.push({ kind: 'ray', points: [hit, imgTip], virtual: true });
    });
  }

  if (showImage && imageFinite) parts.push({ kind: 'object', a: imgFoot, b: imgTip, image: true, virtual: imageVirtual, label: label('image', above(imgTip, imgFoot)) });
  if (showImage && !imageFinite) {
    // An image at infinity: its label goes by the far end of the parallel rays.
    const l = label('image', [outward > 0 ? W - 6 : 6, AXIS - 14], outward > 0 ? 'end' : 'start');
    if (l) parts.push({ kind: 'text', label: l });
  }

  // Points on the axis, each only when labelled.
  const point = (key: string, x: number, anchor: FigureLabel['anchor'] = 'middle'): Part | false =>
    has(key) && { kind: 'point', at: [X(x), AXIS], label: label(key, [X(x) + (anchor === 'start' ? 6 : 0), AXIS + 14], anchor) };
  if (mirror) parts.push(point('P', 0, 'start'), point('F', f), point('C', 2 * f));
  else parts.push(point('O', 0, 'start'), point('F1', -F), point('F2', F), point('2F1', -2 * F), point('2F2', 2 * F));

  // Distances from the element, in rows below it, with guide lines down from the ends.
  const length = (key: string, x: number, row: number): Part[] => {
    if (!has(key)) return [];
    const end = X(x);
    return [
      { kind: 'line', points: [[end, AXIS + 4], [end, row + 4]], style: 'guide' },
      { kind: 'line', points: [[X0, AXIS + 80], [X0, row + 4]], style: 'guide' },
      { kind: 'dimension', a: [X0, row], b: [end, row], label: label(key, [(X0 + end) / 2, row - 6]) },
    ];
  };
  parts.push(...length('u', u, ROW.u), ...length('f', f, ROW.f));
  if (mirror) parts.push(...length('R', 2 * f, ROW.R));
  if (showImage && imageFinite) parts.push(...length('v', v, ROW.v));

  // Heights, beside the arrows.
  if (has('h')) parts.push({ kind: 'dimension', a: [objFoot[0] - 9, AXIS], b: [objFoot[0] - 9, objTip[1]], label: label('h', [objFoot[0] - 13, (AXIS + objTip[1]) / 2], 'end') });
  if (has('hi') && imageFinite) parts.push({ kind: 'dimension', a: [imgFoot[0] + 9, AXIS], b: [imgFoot[0] + 9, imgTip[1]], label: label('hi', [imgFoot[0] + 13, (AXIS + imgTip[1]) / 2], 'start') });

  return { width: W, height: H, parts: defined(parts) };
};

// --- Refraction ------------------------------------------------------------------------------------------------

const slab: Builder = ({ label, has, param }) => {
  const W = 360;
  const H = 220;
  const i = rad(clamp(param('i', 40), 0, 75));
  const n = Math.max(1, param('n', 1.5));
  const r = Math.asin(Math.sin(i) / n);
  const top = 70;
  const P1: Pt = [110, top];
  const t = Math.min(80, 190 / Math.max(Math.tan(r), 1e-9));
  const bottom = top + t;
  const dir: Pt = [Math.sin(i), Math.cos(i)];
  const inside: Pt = [Math.sin(r), Math.cos(r)];
  const P2: Pt = [P1[0] + t * Math.tan(r), bottom];
  const start = add(P1, dir, -65);
  const end = add(P2, dir, Math.min(60, (H - 6 - bottom) / dir[1]));
  const parts: (Part | undefined | false)[] = [
    { kind: 'region', points: [[20, top], [320, top], [320, bottom], [20, bottom]] },
    { kind: 'line', points: [[P1[0], top - 45], [P1[0], top + 40]], style: 'guide' },
    { kind: 'line', points: [[P2[0], bottom - 40], [P2[0], bottom + 45]], style: 'guide' },
    { kind: 'ray', points: [start, P1, P2, end] },
    arc(label, 'i', P1, [0, -1], [-dir[0], -dir[1]], 24),
    arc(label, 'r', P1, [0, 1], inside, 24),
    arc(label, 'e', P2, [0, 1], dir, 24),
  ];
  const nLabel = label('n', [28, (top + bottom) / 2], 'start');
  if (nLabel) parts.push({ kind: 'text', label: nLabel });
  const medium = label('medium', [28, 24], 'start');
  if (medium) parts.push({ kind: 'text', label: medium });
  if (has('t')) parts.push({ kind: 'dimension', a: [332, top], b: [332, bottom], label: label('t', [314, (top + bottom) / 2], 'end') });
  if (has('d')) {
    // The lateral shift: from the emergent ray to the incident ray extended, at right angles to both.
    const extended = add(P1, dir, (H - 8 - top) / dir[1]);
    const foot = add(P1, dir, dot(sub(P2, P1), dir));
    parts.push({ kind: 'line', points: [P1, extended], style: 'guide' });
    parts.push({ kind: 'dimension', a: P2, b: foot, label: label('d', [Math.max(P2[0], foot[0]) + 8, (P2[1] + foot[1]) / 2], 'start') });
  }
  return { width: W, height: H, parts: defined(parts) };
};

const tir: Builder = ({ label, has, param }) => {
  const W = 360;
  const H = 220;
  const i = rad(clamp(param('i', 30), 0, 85));
  const n1 = param('n1', 1.5);
  const n2 = param('n2', 1);
  const P: Pt = [180, 110];
  const incident: Pt = [Math.sin(i), -Math.cos(i)];
  const parts: (Part | undefined | false)[] = [
    { kind: 'region', points: [[20, 110], [340, 110], [340, 205], [20, 205]] },
    { kind: 'line', points: [[20, 110], [340, 110]], style: 'surface' },
    { kind: 'line', points: [[180, 25], [180, 195]], style: 'guide' },
    { kind: 'ray', points: [add(P, incident, -85), P] },
    arc(label, 'i', P, [0, 1], [-incident[0], -incident[1]], 26),
  ];
  if (n1 > n2 && has('C')) {
    const c = Math.asin(n2 / n1);
    const critical: Pt = [Math.sin(c), -Math.cos(c)];
    parts.push({ kind: 'line', points: [add(P, critical, -85), P], style: 'guide' }, arc(label, 'C', P, [0, 1], [-critical[0], -critical[1]], 44));
  }
  const sinR = (n1 * Math.sin(i)) / n2;
  if ((has('refracted') || has('r')) && sinR <= 1 + 1e-12) {
    const r = Math.asin(Math.min(1, sinR));
    const out: Pt = [Math.sin(r), -Math.cos(r)];
    const tip = add(P, out, 85);
    parts.push({ kind: 'ray', points: [P, tip] }, arc(label, 'r', P, [0, -1], out, 26));
    const l = label('refracted', [tip[0] + 6, tip[1] - 6], 'start');
    if (l) parts.push({ kind: 'text', label: l });
  }
  if (has('reflected')) {
    const back: Pt = [Math.sin(i), Math.cos(i)];
    const tip = add(P, back, 85);
    parts.push({ kind: 'ray', points: [P, tip] });
    parts.push({ kind: 'text', label: label('reflected', [tip[0] + 6, tip[1] + 6], 'start')! });
  }
  const t1 = label('n1', [332, 192], 'end');
  if (t1) parts.push({ kind: 'text', label: t1 });
  const t2 = label('n2', [332, 32], 'end');
  if (t2) parts.push({ kind: 'text', label: t2 });
  return { width: W, height: H, parts: defined(parts) };
};

const prism: Builder = ({ label, has, param }) => {
  const W = 360;
  const H = 220;
  const A = rad(clamp(param('A', 60), 10, 120));
  const n = Math.max(1, param('n', 1.5));
  const i = rad(clamp(param('i', 45), 0, 89));
  const apex: Pt = [180, 25];
  const height = Math.min(160, 150 / Math.tan(A / 2));
  const half = height * Math.tan(A / 2);
  const BL: Pt = [180 - half, 25 + height];
  const BR: Pt = [180 + half, 25 + height];
  const P1 = add(apex, sub(BL, apex), 0.55);
  const inward: Pt = [Math.cos(A / 2), Math.sin(A / 2)];
  const outward2: Pt = [Math.cos(A / 2), -Math.sin(A / 2)];
  const dIn = rot(inward, -i);
  const r1 = Math.asin(Math.sin(i) / n);
  const d1 = rot(inward, -r1);
  const start = add(P1, dIn, -90);
  const parts: (Part | undefined | false)[] = [
    { kind: 'region', points: [apex, BR, BL] },
    { kind: 'line', points: [add(P1, inward, -38), add(P1, inward, 30)], style: 'guide' },
    arc(label, 'A', apex, sub(BR, apex), sub(BL, apex), 20),
    arc(label, 'i', P1, [-inward[0], -inward[1]], [-dIn[0], -dIn[1]], 24),
    arc(label, 'r1', P1, inward, d1, 24),
  ];
  // The second face, or the base if the ray reaches that first.
  const P2 = meet(P1, d1, apex, sub(BR, apex))!;
  const onFace = P2[1] <= BR[1];
  if (!onFace) {
    parts.push({ kind: 'ray', points: [start, P1, meet(P1, d1, BL, sub(BR, BL)) ?? P1] });
  } else {
    const r2 = Math.acos(clamp(dot(d1, outward2), -1, 1));
    const sinE = n * Math.sin(r2);
    parts.push(
      { kind: 'line', points: [add(P2, outward2, -30), add(P2, outward2, 38)], style: 'guide' },
      arc(label, 'r2', P2, [-outward2[0], -outward2[1]], [-d1[0], -d1[1]], 24),
    );
    if (sinE > 1) parts.push({ kind: 'ray', points: [start, P1, P2] });
    else {
      const dE = rot(outward2, Math.asin(sinE));
      const end = toEdge(P2, dE, W, H);
      parts.push({ kind: 'ray', points: [start, P1, P2, add(P2, dE, Math.min(90, Math.hypot(...sub(end, P2))))] }, arc(label, 'e', P2, outward2, dE, 24));
      if (has('delta')) {
        const Q = meet(P1, dIn, P2, dE);
        if (Q) parts.push({ kind: 'line', points: [P1, Q], style: 'guide' }, { kind: 'line', points: [P2, Q], style: 'guide' }, arc(label, 'delta', Q, dIn, dE, 26));
      }
    }
  }
  const nLabel = label('n', [180, BL[1] - 14]);
  if (nLabel) parts.push({ kind: 'text', label: nLabel });
  return { width: W, height: H, parts: defined(parts) };
};

// --- Interference and diffraction (schematic) -----------------------------------------------------------------

const WAVE_W = 380;
const WAVE_H = 220;
const BARRIER = 110;
const SCREEN = 280;
const MID = 110;

function screenParts(label: Label, intensity: (y: number) => number): (Part | undefined | false)[] {
  const curve: Pt[] = [];
  for (let y = 25; y <= 195; y += 2) curve.push([SCREEN + 22 * intensity(y - MID), y]);
  const screen = label('screen', [SCREEN, 14]);
  return [{ kind: 'line', points: [[SCREEN, 25], [SCREEN, 195]], style: 'screen' }, { kind: 'line', points: curve, style: 'curve' }, screen && { kind: 'text', label: screen }];
}

function pointP(ctx: Ctx, from: Pt[], P: Pt): (Part | undefined | false)[] {
  const { label, has } = ctx;
  const parts: (Part | undefined | false)[] = [];
  if (has('O')) parts.push({ kind: 'point', at: [SCREEN, MID], label: label('O', [SCREEN - 6, MID + 12], 'end') });
  if (!(has('P') || has('y') || has('theta'))) return parts;
  parts.push({ kind: 'point', at: P, label: label('P', [SCREEN - 6, P[1] - 10], 'end') });
  for (const s of from) parts.push({ kind: 'ray', points: [s, P] });
  if (has('y')) parts.push({ kind: 'dimension', a: [SCREEN - 16, MID], b: [SCREEN - 16, P[1]], label: label('y', [SCREEN - 20, (MID + P[1]) / 2], 'end') });
  if (has('theta')) {
    const M: Pt = [BARRIER, MID];
    parts.push({ kind: 'line', points: [M, P], style: 'guide' }, arc(label, 'theta', M, [1, 0], sub(P, M), 42));
  }
  return parts;
}

function distanceD(label: Label, has: (key: string) => boolean): Part | false {
  return has('D') && { kind: 'dimension', a: [BARRIER, 207], b: [SCREEN, 207], label: label('D', [(BARRIER + SCREEN) / 2, 200]) };
}

const ydseScene: Builder = (ctx) => {
  const { label, has } = ctx;
  const S: Pt = [30, MID];
  const S1: Pt = [BARRIER, MID - 30];
  const S2: Pt = [BARRIER, MID + 30];
  const beta = 26;
  const lambda = label('lambda', [30, MID + 20]);
  const parts: (Part | undefined | false)[] = [
    { kind: 'line', points: [[BARRIER, 25], [BARRIER, S1[1] - 4]], style: 'surface' },
    { kind: 'line', points: [[BARRIER, S1[1] + 4], [BARRIER, S2[1] - 4]], style: 'surface' },
    { kind: 'line', points: [[BARRIER, S2[1] + 4], [BARRIER, 195]], style: 'surface' },
    { kind: 'line', points: [[BARRIER, MID], [SCREEN, MID]], style: 'guide' },
    { kind: 'point', at: S, label: label('S', [S[0], S[1] - 14]) },
    { kind: 'point', at: S1, label: label('S1', [BARRIER - 6, S1[1] - 10], 'end') },
    { kind: 'point', at: S2, label: label('S2', [BARRIER - 6, S2[1] + 12], 'end') },
    { kind: 'ray', points: [S, S1] },
    { kind: 'ray', points: [S, S2] },
    lambda && { kind: 'text', label: lambda },
    ...screenParts(label, (y) => Math.cos((Math.PI * y) / beta) ** 2),
    ...pointP(ctx, [S1, S2], [SCREEN, MID - 2 * beta]),
    has('d') && { kind: 'dimension', a: [BARRIER - 16, S1[1]], b: [BARRIER - 16, S2[1]], label: label('d', [BARRIER - 20, MID], 'end') },
    distanceD(label, has),
    has('beta') && { kind: 'dimension', a: [SCREEN + 32, MID], b: [SCREEN + 32, MID - beta], label: label('beta', [SCREEN + 38, MID - beta / 2], 'start') },
  ];
  return { width: WAVE_W, height: WAVE_H, parts: defined(parts) };
};

const singleSlitScene: Builder = (ctx) => {
  const { label, has } = ctx;
  const halfGap = 14;
  const first = 40;
  const top: Pt = [BARRIER, MID - halfGap];
  const bottom: Pt = [BARRIER, MID + halfGap];
  const lambda = label('lambda', [20, MID - 26], 'start');
  const sinc2 = (y: number) => (y === 0 ? 1 : (Math.sin((Math.PI * y) / first) / ((Math.PI * y) / first)) ** 2);
  const parts: (Part | undefined | false)[] = [
    { kind: 'line', points: [[BARRIER, 25], [BARRIER, top[1]]], style: 'surface' },
    { kind: 'line', points: [[BARRIER, bottom[1]], [BARRIER, 195]], style: 'surface' },
    { kind: 'line', points: [[BARRIER, MID], [SCREEN, MID]], style: 'guide' },
    ...[-9, 0, 9].map((dy): Part => ({ kind: 'ray', points: [[20, MID + dy], [BARRIER, MID + dy]] })),
    lambda && { kind: 'text', label: lambda },
    ...screenParts(label, sinc2),
    ...pointP(ctx, [top, bottom], [SCREEN, MID - 50]),
    has('a') && { kind: 'dimension', a: [BARRIER - 16, top[1]], b: [BARRIER - 16, bottom[1]], label: label('a', [BARRIER - 20, MID], 'end') },
    distanceD(label, has),
    has('width') && { kind: 'dimension', a: [SCREEN + 32, MID - first], b: [SCREEN + 32, MID + first], label: label('width', [SCREEN + 38, MID], 'start') },
  ];
  return { width: WAVE_W, height: WAVE_H, parts: defined(parts) };
};

const BUILDERS: Record<string, Builder> = {
  'convex-lens': thin,
  'concave-lens': thin,
  'concave-mirror': thin,
  'convex-mirror': thin,
  'refraction-slab': slab,
  tir,
  prism,
  ydse: ydseScene,
  'single-slit': singleSlitScene,
};
