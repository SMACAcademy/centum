// Ported from Lumen simulation-renderer (gasbox/renderer.ts: speeds, molecule and path). Centum:
// - The axes of the speeds never change. Lumen chose a new window for each gas, so that helium and carbon dioxide looked alike.
// - Two gases, or one gas at two temperatures, stand side by side; only the rms speed is marked, as only that is in the syllabus.
// - The path is drawn to scale in a window of its own, less than a thousandth of a millimetre wide. Lumen folded it inside the
//   whole cylinder, as if a molecule crossed 25 litres in a few flights, and cut long flights short without a word.
// - The heat capacities are laid out in halves of R, one for each degree of freedom, on one scale.
/** Molecules one by one, a scene for each layer. Numbers are written only with the labels layer. */

import {
  GAS_CROWD,
  GAS_KB,
  GAS_R,
  GAS_SPECIES,
  MOLECULES_GAS_ORDER,
  MOLECULES_KIND_ORDER,
  MOLECULES_KINDS,
  MOLECULES_LIMITS,
  moleculesFreePath,
  moleculesSpread,
} from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, flowView, type FlowView, line, type Point, scaleBar, title, trace, words } from "../flow/draw";
import { drawDots } from "../gasbox/parts";
import { drop, gasFixed } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";

export type MoleculesScene = "speeds" | "freedom" | "path";
const SCENES: readonly MoleculesScene[] = ["speeds", "freedom", "path"];

export interface MoleculesLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: MoleculesScene;
  /** The graph of `speeds` and of `path`; the bars of `freedom` stand in it. */
  chart: Rect;
  /** The window on the path. */
  view: Rect;
}

export function computeMoleculesLayout(width: number, layers: ReadonlySet<string> = new Set()): MoleculesLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "speeds";
  const height = { speeds: [490, 452], freedom: [340, 444], path: [424, 580] }[scene][compact ? 1 : 0]!;
  const chart = {
    speeds: { x: 40, y: compact ? 146 : 148, width: width - 56, height: compact ? 180 : 220 },
    freedom: compact ? { x: 14, y: 194, width: width - 28, height: 160 } : { x: 384, y: 56, width: width - 402, height: 230 },
    path: compact ? { x: 46, y: 306, width: width - 62, height: 150 } : { x: 420, y: 60, width: width - 436, height: 218 },
  }[scene];
  return { width, height, compact, scene, chart, view: { x: 14, y: compact ? 36 : 44, width: compact ? width - 28 : 340, height: compact ? 190 : 234 } };
}

const run = (v: FlowView, key: string) => (v.clock === 0 ? 0 : v.r(key));

// ── Speeds ──────────────────────────────────────────────────────────────────

/** Ends of the axes, m/s and % of the molecules in each 100 m/s: the same for every gas and temperature. */
export const MOLECULES_AXES = [3500, 36] as const;

function drawSpeeds(v: FlowView, { chart, width }: MoleculesLayout) {
  const { theme, r, numbers } = v;
  title(v, "How fast do the molecules move?");
  const kinds = (["A", "B"] as const).map((side) => ({
    side,
    name: GAS_SPECIES[MOLECULES_GAS_ORDER[r(`speedGas${side}`)] ?? "o2"].name,
    T: r(`speedTemp${side}`, 300),
    rms: r(`rms${side}`, 484),
    probable: r(`probable${side}`, 395),
    ink: side === "A" ? theme.curve : theme.cosine,
    dash: side === "A" ? undefined : [7, 5],
  }));

  // Two small boxes of one size, with the speeds to one scale.
  const wide = (width - 28 - 20) / 2;
  kinds.forEach((k, i) => {
    const place: Rect = { x: 14 + i * (wide + 20), y: 48, width: wide, height: 62 };
    words(v, `${k.side}: ${k.name}, ${gasFixed(k.T)} K`, place.x, 37, k.ink, "left", true);
    trace(v, [[place.x, place.y], [place.x + place.width, place.y], [place.x + place.width, place.y + place.height], [place.x, place.y + place.height], [place.x, place.y]], theme.axis, 1.5);
    // A start in the middle of a flight, so that the dots do not stand in rows.
    const come = 2.3 + run(v, `run${k.side}`);
    // The box is wide and low: the same distance is more heights than lengths.
    drawDots(v, place, GAS_CROWD.slice(i * 14, i * 14 + 14), (come * 340) / wide, (come * 340) / place.height, { ink: k.ink, radius: 3.5, ring: i === 1 });
  });

  const plane = createPlane(chart, [0, MOLECULES_AXES[0]], [0, MOLECULES_AXES[1]]);
  drawPlane(v.ctx, plane, theme);
  words(v, "% of the molecules in each 100 m/s", chart.x, chart.y - 12, theme.text);
  words(v, "speed, m/s", chart.x + chart.width, chart.y + chart.height + 28, theme.text, "right");
  const [, foot] = plane.toPx(0, 0);
  for (const k of kinds) {
    const spread = (speed: number) => moleculesSpread(speed, k.probable) * 1e4;
    trace(v, Array.from({ length: 201 }, (_, i) => (i * MOLECULES_AXES[0]) / 200).map((speed) => plane.toPx(speed, spread(speed))), k.ink, 2.5, k.dash ? { dash: k.dash } : {});
  }
  // The slower one has the higher label, so that no line runs through a label.
  [...kinds].sort((a, b) => a.rms - b.rms).forEach((k, i) => {
    const [x] = plane.toPx(k.rms, 0);
    const y = chart.y + 12 + 19 * i;
    line(v, x, foot, x, y - 7, k.ink, 2, k.dash);
    const text = `${k.side}: rms${numbers ? ` ${gasFixed(k.rms)} m/s` : " speed"}`;
    const right = x + 6 + text.length * 7 < chart.x + chart.width;
    words(v, text, right ? x + 6 : x - 6, y, k.ink, right ? "left" : "right", true);
  });

  const [a, b] = kinds as [(typeof kinds)[0], (typeof kinds)[0]];
  if (numbers) {
    const [keA, keB] = [flowFigures(r("keA")), flowFigures(r("keB"))];
    caption(v, a.T === b.T ? `Average ½mv²: ${keA} J for A and for B` : `Average ½mv²: A ${keA} J, B ${keB} J`, 3, theme.secant);
    caption(v, `Extra: average speeds ${gasFixed(r("averageA"))} and ${gasFixed(r("averageB"))} m/s (below rms)`, 2, theme.muted);
  }
  caption(v, a.T === b.T ? (a.rms === b.rms ? "The same gas at the same temperature: one curve" : "Same temperature, same energy, but not the same speed") : "The hotter gas has more energy for each molecule", 1);
  caption(v, "Dots too big and too slow, but to one scale of speed", 0, theme.muted);
}

// ── Degrees of freedom ──────────────────────────────────────────────────────

/** End of the scale of the heat capacities, in units of R. */
export const MOLECULES_BAR = 5.4;

/** Places of the atoms in a molecule at rest, px, with their radii. The first is the centre of methane. */
const ATOMS: Record<string, readonly (readonly [number, number, number, number])[]> = {
  mono: [[0, 0, 0, 16]],
  di: [[-19, 0, 0, 14], [19, 0, 0, 14]],
  poly: [[0, 0, 0, 14], [17, 17, 17, 8], [-17, -17, 17, 8], [-17, 17, -17, 8], [17, -17, -17, 8]],
};

function drawMolecule(v: FlowView, kind: string, x: number, y: number, stretch: number) {
  const { theme, clock } = v;
  // A slow tumble about two axes; one atom only stands there.
  const [a, b] = [0.5 + clock * 1.1, 0.4 + clock * 0.7];
  const atoms = ATOMS[kind]!.map(([px, py, pz, radius]) => {
    const s = px === 0 && py === 0 && pz === 0 ? 1 : stretch;
    const [x1, z1] = [s * (px * Math.cos(a) + pz * Math.sin(a)), s * (pz * Math.cos(a) - px * Math.sin(a))];
    return { x: x + x1 * Math.cos(b) - s * py * Math.sin(b), y: y + x1 * Math.sin(b) + s * py * Math.cos(b), z: z1, radius };
  });
  const middle = kind === "poly" ? atoms[0]! : { x, y };
  if (atoms.length > 1) for (const atom of atoms) line(v, middle.x, middle.y, atom.x, atom.y, theme.muted, 4);
  for (const atom of [...atoms].sort((p, q) => p.z - q.z)) {
    disc(v, atom.x, atom.y, atom.radius, kind === "poly" && atom === atoms[0] ? theme.neutral : theme.curve);
    disc(v, atom.x, atom.y, atom.radius, theme.axis, { ring: 1.25 });
  }
}

function drawFreedom(v: FlowView, { chart, compact }: MoleculesLayout) {
  const { ctx, theme, r, numbers, clock } = v;
  const kind = MOLECULES_KIND_ORDER[r("kind", 1)] ?? "di";
  const [turning, vibration, f, T] = [r("turning"), r("vibration"), r("freedom", 5), r("freeTemp", 300)];
  title(v, `${MOLECULES_KINDS[kind].name.replace(/^./, (c) => c.toUpperCase())}: f = ${f}`);

  // The molecule, and the ways in which it can move.
  const [cx, cy] = compact ? [166, 96] : [178, 128];
  drawMolecule(v, kind, cx, cy, vibration > 0 ? 1 + 0.16 * Math.sin(clock * 9) : 1);
  const [ox, oy] = compact ? [48, 106] : [52, 142];
  for (const [dx, dy, name] of [[36, 0, "x"], [0, -36, "y"], [-20, 20, "z"]] as const) {
    arrow(ctx, ox, oy, ox + dx, oy + dy, { color: theme.sine, width: 2.5, head: 8 });
    words(v, name, ox + dx * 1.3, oy + dy * 1.3, theme.sine, "center");
  }
  words(v, "moves: 3 ways", 14, oy + 46, theme.sine);
  const rx = compact ? 284 : 300;
  for (let i = 0; i < turning; i++) {
    const ry = oy - 38 + 24 * i;
    const loop: Point[] = Array.from({ length: 25 }, (_, k) => 0.5 + (k / 24) * 5).map((angle) => [rx + 17 * Math.cos(angle), ry + 7 * Math.sin(angle)]);
    trace(v, loop, theme.cosine, 2.5);
    const [tail, tip] = [loop[22]!, loop[24]!];
    arrow(ctx, tail[0], tail[1], tip[0] + (tip[0] - tail[0]), tip[1] + (tip[1] - tail[1]), { color: theme.cosine, width: 2.5, head: 8 });
  }
  words(v, turning === 0 ? "does not turn" : `turns: ${turning} ways`, rx, oy + 46, theme.cosine, "center");
  if (vibration > 0) words(v, "vibrates: counts 2", cx, oy + 46, theme.angle, "center");
  if (!compact) {
    const lines = ["Every way to hold energy that goes as a square", "has ½kT for each molecule, on average:", "½mv² along x, along y, along z, and so on."];
    lines.forEach((text, i) => words(v, text, 14, 224 + 19 * i, theme.muted));
  }

  // One tile for each degree of freedom, and under it its half of R.
  const inkOf = (i: number) => (i < 3 ? theme.sine : i < 3 + turning ? theme.cosine : theme.angle);
  const gap = 5;
  const tile = Math.min(44, (chart.width - 7 * gap) / 8);
  const tall = 28;
  for (let i = 0; i < f; i++) {
    const x = chart.x + i * (tile + gap);
    block(v, x, chart.y, tile, tall, inkOf(i), 0.22);
    trace(v, [[x, chart.y], [x + tile, chart.y], [x + tile, chart.y + tall], [x, chart.y + tall], [x, chart.y]], inkOf(i), 1.75);
    words(v, "½kT", x + tile / 2, chart.y + tall / 2, theme.text, "center");
  }
  const group = (name: string, first: number, count: number) => count > 0 && words(v, name, chart.x + first * (tile + gap) + (count * (tile + gap) - gap) / 2, chart.y + tall + 13, inkOf(first), "center");
  group("moving", 0, 3);
  group("turning", 3, turning);
  group("vibrating", 3 + turning, vibration);

  const unit = chart.width / MOLECULES_BAR;
  const bar = (y: number, name: string, value: string, extra: boolean) => {
    words(v, name, chart.x, y, theme.text, "left", true);
    if (numbers) words(v, value, chart.x + chart.width, y, theme.text, "right", true);
    for (let i = 0; i < f; i++) block(v, chart.x + (i * unit) / 2, y + 12, unit / 2 - 1.5, 16, inkOf(i), 0.85);
    if (extra) {
      const x = chart.x + (f * unit) / 2;
      trace(v, [[x + 1, y + 12], [x + unit - 1, y + 12], [x + unit - 1, y + 28], [x + 1, y + 28], [x + 1, y + 12]], theme.text, 1.75);
      words(v, "+R", x + unit / 2, y + 20, theme.text, "center");
    }
  };
  const top = chart.y + tall + (compact ? 38 : 50);
  bar(top, "Cᵥ: ½R from each tile", `${gasFixed(r("cv"), 1)} J/(mol K)`, false);
  const measured = chart.x + (r("cvMeasured", 20.8) / GAS_R) * unit;
  line(v, measured, top + 8, measured, top + 34, theme.text, 2.5);
  words(v, numbers ? `measured at 300 K: ${gasFixed(r("cvMeasured", 20.8), 1)}` : "measured at 300 K", clamp(measured, chart.x + 76, chart.x + chart.width - 80), top + 43, theme.text, "center");
  bar(top + 66, "Cₚ: R more", `${gasFixed(r("cp"), 1)} J/(mol K)`, true);

  if (numbers) {
    caption(v, `γ = Cₚ ÷ Cᵥ = (f + 2)/f = ${f + 2}/${f} = ${gasFixed(r("gamma"), 2)}`, 2, theme.secant);
    caption(v, `One molecule at ${gasFixed(T)} K: ${f} × ½kT = ${flowFigures((f * GAS_KB * T) / 2)} J`, 1);
  }
  const note =
    r("vibrating") === 1
      ? kind === "mono"
        ? "One atom has nothing to vibrate against: no change"
        : `${kind === "di" ? `Really, at ${gasFixed(T)} K one vibration` : `At ${gasFixed(T)} K the slowest of 9 vibrations`} adds ${gasFixed(r("awake"), r("awake") < 10 ? 1 : 0)}% of R`
      : { mono: "An atom is taken as a point: turning does not count", di: "Turning about its own long axis does not count", poly: "It is not straight: turning about all 3 axes counts" }[kind];
  caption(v, note, 0, r("vibrating") === 1 ? theme.angle : theme.muted);
}

// ── The free path ───────────────────────────────────────────────────────────

/** Ends of the axes, 10²⁵ molecules in a cubic metre and nm. */
export const MOLECULES_PATH_AXES = [6, 460] as const;
/** Pixels for one nanometre in the window. */
export const MOLECULES_PATH_SCALE = 0.5;

/** Flights of the drawn molecule: a direction, and a length in mean free paths. Their mean is exactly 1. */
export const MOLECULES_FLIGHTS: readonly (readonly [angle: number, length: number])[] = [
  [2.6, 0.62], [4.1, 1.35], [0.4, 2.3], [1.7, 0.33], [5.5, 0.85], [1.2, 1.7], [3.0, 0.48], [2.2, 1.12], [4.7, 0.25], [3.5, 1.9], [0.9, 0.7], [5.9, 0.4],
];

/** The corners of the path inside the window, until it leaves it; `left` says that it did. */
export function moleculesTrack({ x, y, width, height }: Rect, nanometres: number) {
  const inside = 6;
  let [px, py] = [x + width / 2, y + height / 2];
  const points: Point[] = [[px, py]];
  for (const [angle, length] of MOLECULES_FLIGHTS) {
    const far = length * nanometres * MOLECULES_PATH_SCALE;
    const [dx, dy] = [Math.cos(angle) * far, Math.sin(angle) * far];
    const room = (at: number, step: number, lo: number, hi: number) => (step > 0 ? (hi - at) / step : step < 0 ? (lo - at) / step : Infinity);
    const share = Math.min(1, room(px, dx, x + inside, x + width - inside), room(py, dy, y + inside, y + height - inside));
    [px, py] = [px + dx * share, py + dy * share];
    points.push([px, py]);
    if (share < 1) return { points, left: true };
  }
  return { points, left: false };
}

function drawPath(v: FlowView, { chart, view, compact }: MoleculesLayout) {
  const { theme, r, numbers } = v;
  const [path, d, T, density, sealed] = [r("freePath", 68), r("pathDiameter", 0.37), r("pathTemp", 300), r("pathNumber", 2.4e25), r("pathHold") === 0];
  title(v, "One molecule between its collisions");

  // The window on the path.
  const { x, y, width, height } = view;
  block(v, x, y, width, height, theme.curve, 0.07);
  trace(v, [[x, y], [x + width, y], [x + width, y + height], [x, y + height], [x, y]], theme.axis, 1.5);
  const { points, left } = moleculesTrack(view, path);
  const long = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  const all = long.reduce((s, l) => s + l, 0);
  const free = path * MOLECULES_PATH_SCALE;
  // Play follows the molecule along its path, waits a moment and starts again.
  let come = v.clock === 0 ? all : Math.min(all, (r("pathRun") * free) % (all + 40));
  const arrived = come === all;
  const trail: Point[] = [points[0]!];
  let hits = 0;
  for (let i = 0; i < long.length && come > 0; i++) {
    const share = Math.min(1, come / long[i]!);
    const [a, b] = [points[i]!, points[i + 1]!];
    trail.push([a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
    if (share === 1 && !(left && i === long.length - 1)) hits++;
    come -= long[i]!;
  }
  trace(v, trail, theme.angle, 2.5);
  for (let i = 1; i <= hits; i++) {
    const [p, q, next] = [points[i - 1]!, points[i]!, points[i + 1] ?? points[i]!];
    const unit = (from: Point, to: Point): Point => {
      const size = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
      return [(to[0] - from[0]) / size, (to[1] - from[1]) / size];
    };
    // The one that is hit stands where it pushes the molecule into its new direction.
    const [before, after] = [unit(p, q), unit(q, next)];
    const [nx, ny] = [before[0] - after[0], before[1] - after[1]];
    const size = Math.hypot(nx, ny) || 1;
    disc(v, clamp(q[0] + (8 * nx) / size, x + 5, x + width - 5), clamp(q[1] + (8 * ny) / size, y + 5, y + height - 5), 4, theme.sine, { ring: 2 });
  }
  disc(v, ...points[0]!, 3, theme.text);
  disc(v, ...trail.at(-1)!, 5, theme.angle);
  const foot = y + height;
  scaleBar(v, x, foot + 15, 100 * MOLECULES_PATH_SCALE, "100 nm");
  line(v, x, foot + 34, x + free, foot + 34, theme.angle, 3);
  for (const end of [x, x + free]) line(v, end, foot + 30, end, foot + 38, theme.angle, 2);
  // The longest flight reaches under the first line, not beside it.
  words(v, "λ, the average flight", x + width, foot + 15, theme.angle, "right");
  if (left && arrived) words(v, "Here it leaves the picture", x + width - 6, y + 12, theme.muted, "right");

  // λ against the number density.
  const [most, longest] = MOLECULES_PATH_AXES;
  const plane = createPlane(chart, [0, most], [0, longest]);
  drawPlane(v.ctx, plane, theme);
  words(v, "λ, nm", chart.x, chart.y - 12, theme.text);
  words(v, compact ? "n, 10²⁵ molecules per m³" : "number density n, 10²⁵ molecules per m³", chart.x + chart.width, chart.y + chart.height + 28, theme.text, "right");
  const curve = (nanometres: number): Point[] => {
    const first = moleculesFreePath(1e25, nanometres) * 1e9 / longest;
    return Array.from({ length: 91 }, (_, i) => first + ((most - first) * i) / 90).map((n) => plane.toPx(n, moleculesFreePath(n * 1e25, nanometres) * 1e9));
  };
  if (Math.abs(d - 0.37) > 0.004) trace(v, curve(0.37), theme.muted, 1.5, { dash: [5, 4] });
  trace(v, curve(d), theme.angle, 2.5);
  words(v, `d = ${d.toFixed(2)} nm`, chart.x + chart.width - 4, chart.y + 10, theme.angle, "right", true);
  if (Math.abs(d - 0.37) > 0.004) words(v, "dashed: 0.37 nm", chart.x + chart.width - 4, chart.y + 28, theme.muted, "right");
  const at = plane.toPx(density / 1e25, path);
  drop(v, plane, at);
  if (!sealed && Math.abs(T - 300) > 1) disc(v, ...plane.toPx((density * T) / 300 / 1e25, (path * 300) / T), 5, theme.muted, { ring: 2 });
  disc(v, ...at, 5.5, theme.text);

  if (numbers) {
    caption(v, `λ = ${gasFixed(path, 1)} nm: ${gasFixed(r("pathRatio"))} times the diameter ${flowPlain(d)} nm`, 3, theme.angle);
    caption(v, `${flowFigures(r("pathRate"))} collisions a second, one every ${gasFixed(r("pathTime") * 1e12)} ps`, 2);
  }
  caption(v, sealed ? "Sealed in: heating changes neither n nor λ" : T === 300 ? "At one pressure: heat it, and n falls" : `At one pressure; ring: the same gas at 300 K`, 1, theme.secant);
  caption(v, "Flat, but to scale; dots too big, 5 × 10⁹ times slower", 0, theme.muted);
}

export const moleculesRenderer: SimulationRenderer<MoleculesLayout> = {
  id: "molecules",
  layout: (width, _graphs, layers) => computeMoleculesLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ speeds: drawSpeeds, freedom: drawFreedom, path: drawPath })[layout.scene](view, layout);
  },

  /** A press on the graph of the free path sets how crowded the gas is, by its pressure at 300 K. */
  pick({ scene, chart }, x, y, locked, results) {
    if (scene !== "path") return null;
    const plane = createPlane(chart, [0, MOLECULES_PATH_AXES[0]], [0, MOLECULES_PATH_AXES[1]]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    const warm = results.pathHold === 0 ? 300 : Number(results.pathTemp);
    const kpa = (plane.fromPx(x, y)[0] * 1e25 * GAS_KB * warm) / 1000;
    const [lo, hi] = MOLECULES_LIMITS.pathPressure;
    return { writes: [{ variable: "pathPressure", value: clamp(Math.round(kpa / 5) * 5, lo, hi) }], region: "chart", press: "sweep" };
  },
};
