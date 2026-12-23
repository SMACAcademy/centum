// Ported from Lumen simulation-renderer (shm/renderer.ts: the block, its circle and its energy). Centum:
// - The axes and the scales of the arrows never change. Lumen fitted each energy graph to its amplitude, scaled the arrows to their
//   own largest value, and changed the length of the time axis with the period, so that every motion looked alike.
// - x, v and a stand one under the other on one time axis. Lumen drew x only, with time running down.
// - In series each spring stretches by its own share, 1/k of it. Lumen put the joint halfway, whatever the springs.
// - KE and PE are drawn against time too, where they repeat twice in one period of the block.
/** A block on a spring, one scene for each layer. Numbers are written only with the labels layer. */

import { SPRING_ENDS, SPRING_SHOW_ORDER, SPRINGS_AMP, springPeriod } from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { gasFixed } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";
import { createPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";
import { arcOf, coil, curveOf, drawGraph, mass, wall } from "./parts";

export type SpringScene = "motion" | "circle" | "energy" | "springs";
const SCENES: readonly SpringScene[] = ["motion", "circle", "energy", "springs"];

export interface SpringLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: SpringScene;
  /** The graph against time (the top one of three in `motion`); in `springs` the bars stand in it. */
  chart: Rect;
}

export function computeSpringLayout(width: number, layers: ReadonlySet<string> = new Set()): SpringLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "motion";
  const height = { motion: [452, 594], circle: [420, 634], energy: [420, 624], springs: [404, 500] }[scene][compact ? 1 : 0]!;
  const left = compact ? 44 : 426;
  const wide = width - left - 14;
  const chart = {
    motion: { x: left, y: compact ? 176 : 52, width: wide, height: 84 },
    circle: { x: left, y: compact ? 362 : 62, width: wide, height: compact ? 132 : 150 },
    energy: { x: left, y: compact ? 392 : 128, width: wide, height: compact ? 116 : 180 },
    springs: { x: compact ? 14 : 470, y: 0, width: compact ? width - 28 : width - 470 - 18, height: 12 },
  }[scene];
  return { width, height, compact, scene, chart };
}

/** Ends of the axes, m, m/s, m/s² and J: the same whatever the sliders say. */
export const SPRING_AXES = { x: 0.11, v: 1.2, a: 13.5, energy: 0.27, period: 4 } as const;
/** Axes of the circle scene, which goes round more slowly. */
export const CIRCLE_AXES = { place: 0.11, velocity: 0.46, acceleration: 1.95 } as const;
const PER_METRE = 1000;

/** The rows of a small strip: wall, spring, block, table and its scale in metres. */
function strip(v: FlowView, rest: number, table: number, scale: number, x: number, left: number) {
  const { theme } = v;
  const half = 15;
  wall(v, left, table - 40, table + 2);
  line(v, left, table, rest + 0.1 * scale + half + 6, table, theme.neutral, 2);
  const at = rest + x * scale;
  coil(v, [left, table - half - 1], [at - half, table - half - 1], theme.cosine);
  line(v, rest, table - 44, rest, table, theme.muted, 1, [3, 4]);
  mass(v, at, table - half - 1, half);
  return at;
}

function drawMotion(v: FlowView, { chart, compact }: SpringLayout) {
  const { ctx, theme, r, numbers } = v;
  const [A, m, k, phase, t] = [r("motionAmp", 0.08), r("motionMass", 0.5), r("motionK", 32), r("motionPhase"), r("motionT")];
  const [x, vel, acc, omega] = [r("motionX"), r("motionV"), r("motionA"), r("motionOmega", 8)];
  title(v, "A block on a spring, and its graphs");

  const [rest, table, scale, left] = compact ? [178, 116, 850, 20] : [206, 150, PER_METRE, 24];
  const at = strip(v, rest, table, scale, x, left);
  // Both arrows start at the middle of the block, one row above the other.
  const rows = [{ value: vel, per: 75, ink: theme.secant, y: table - 56 }, { value: acc, per: 6.5, ink: theme.angle, y: table - 74 }];
  rows.forEach(({ value, per, ink, y }, i) => {
    arrow(ctx, at, y, at + value * per, y, { color: ink, width: 3, head: 9 });
    words(v, ["v", "a"][i]!, left, y, ink, "left", true);
  });
  for (const tick of [-0.1, -0.05, 0, 0.05, 0.1]) {
    const px = rest + tick * scale;
    line(v, px, table + 3, px, table + 8, theme.muted, 1.25);
    words(v, flowPlain(tick), px, table + 17, theme.muted, "center");
  }
  if (!compact) {
    words(v, "x in metres; 0 is where the spring is not stretched", 14, table + 40, theme.muted);
    if (numbers) {
      words(v, `ω = √(k/m) = √(${flowPlain(k)}/${flowPlain(m)}) = ${gasFixed(omega, 2)} rad/s`, 14, table + 76, theme.text);
      words(v, `T = 2π/ω = ${gasFixed(r("motionPeriod"), 3)} s`, 14, table + 98, theme.text, "left", true);
      words(v, `greatest speed ωA = ${gasFixed(r("motionTop"), 2)} m/s, in the middle`, 14, table + 130, theme.secant);
      words(v, `greatest acceleration ω²A = ${gasFixed(r("motionMost"), 2)} m/s², at the ends`, 14, table + 152, theme.angle);
    }
  }

  const graphs = [
    { name: "x, m", value: `${gasFixed(x, 3)} m`, now: x, end: SPRING_AXES.x, tick: 0.1, ink: theme.sine, f: (s: number) => A * Math.cos(omega * s + phase) },
    { name: "v, m/s", value: `${gasFixed(vel, 2)} m/s`, now: vel, end: SPRING_AXES.v, tick: 1, ink: theme.secant, f: (s: number) => -omega * A * Math.sin(omega * s + phase) },
    { name: "a, m/s²", value: `${gasFixed(acc, 2)} m/s²`, now: acc, end: SPRING_AXES.a, tick: 10, ink: theme.angle, f: (s: number) => -omega * omega * A * Math.cos(omega * s + phase) },
  ];
  graphs.forEach((g, i) => {
    const rect = { ...chart, y: chart.y + i * (chart.height + 32) };
    const plane = drawGraph(v, rect, [0, SPRING_ENDS.motionT], [-g.end, g.end], { x: [0, 0.5, 1, 1.5, 2, 2.5, 3], y: [-g.tick, 0, g.tick], up: g.name, ink: g.ink, ...(i === 2 ? { across: "time t, s" } : {}) });
    if (numbers) words(v, `now ${g.value}`, rect.x + rect.width, rect.y - 12, g.ink, "right", true);
    trace(v, curveOf(plane, g.f), g.ink, 2.25);
    const [cx, cy] = plane.toPx(t, g.now);
    line(v, cx, rect.y, cx, rect.y + rect.height, theme.muted, 1, [3, 4]);
    disc(v, cx, cy, 4.5, theme.text);
  });

  const inward = x * vel < 0;
  const note =
    Math.abs(x) > 0.985 * A
      ? "At the end: it stops for a moment, but a is greatest"
      : Math.abs(x) < 0.1 * A
        ? "Through the middle: v is greatest, a is zero"
        : inward
          ? "On the way in: a and v point the same way, faster"
          : "On the way out: a points against v, slower";
  if (compact && numbers) caption(v, `ω = ${gasFixed(omega, 2)} rad/s, T = ${gasFixed(r("motionPeriod"), 3)} s`, 2);
  caption(v, note, 1, theme.angle);
  caption(v, "Place to scale; each arrow has its own fixed scale", 0, theme.muted);
}

// ── The reference circle ────────────────────────────────────────────────────

function drawCircle(v: FlowView, { chart, compact, width }: SpringLayout) {
  const { ctx, theme, r, numbers } = v;
  const [A, omega, phase, t, angle] = [r("circleAmp", 0.08), r("circleOmega", Math.PI), r("circlePhase"), r("circleT"), r("circleAngle")];
  const show = SPRING_SHOW_ORDER[r("circleShow")] ?? "place";
  title(v, "Round a circle, and its shadow on the diameter");

  const [cx, cy, ring] = [compact ? width / 2 : 186, compact ? 172 : 174, 122];
  const radius = A * PER_METRE;
  trace(v, arcOf(cx, cy, radius, 0, 2 * Math.PI), theme.curve, 2);
  line(v, cx - ring + 8, cy, cx + ring - 8, cy, theme.axis, 1.25);
  line(v, cx, cy - radius, cx, cy + radius, theme.grid, 1);
  // The two angles run on rings outside every circle, so that a small circle has room for them.
  const place = (a: number, far: number): Point => [cx + far * Math.cos(a), cy - far * Math.sin(a)];
  line(v, cx, cy, ...place(phase, ring - 8), theme.muted, 1.25, [4, 4]);
  line(v, cx, cy, ...place(angle, ring + 4), theme.angle, 1, [2, 4]);
  if (Math.abs(phase) > 1e-6) trace(v, arcOf(cx, cy, ring - 8, 0, phase), theme.muted, 4);
  const turned = r("circleTurned");
  if (turned > 1e-6) trace(v, arcOf(cx, cy, ring + 4, phase, phase + turned), theme.angle, 4);

  const p = place(angle, radius);
  const shadow: Point = [cx + r("circleX") * PER_METRE, cy];
  line(v, cx, cy, ...p, theme.curve, 2.5);
  line(v, ...p, ...shadow, theme.muted, 1.25, [4, 4]);
  const ink = { place: theme.sine, velocity: theme.secant, acceleration: theme.angle }[show];
  if (show !== "place") {
    // The arrow of the point, and its part along the diameter, to one scale.
    const per = show === "velocity" ? 150 : 36;
    const size = (show === "velocity" ? r("circleSpeed") : r("circlePull")) * per;
    const way = show === "velocity" ? angle + Math.PI / 2 : angle + Math.PI;
    arrow(ctx, ...p, p[0] + size * Math.cos(way), p[1] - size * Math.sin(way), { color: ink, width: 2.5, head: 9 });
    arrow(ctx, ...shadow, shadow[0] + size * Math.cos(way), cy, { color: ink, width: 4, head: 10 });
  }
  disc(v, ...p, 5.5, theme.curve);
  disc(v, ...shadow, 5.5, theme.sine);
  // The scale of the diameter, with the shadow on it once more.
  const foot = cy + ring + 20;
  line(v, cx - 104, foot, cx + 104, foot, theme.axis, 1.5);
  for (const tick of [-0.1, -0.05, 0, 0.05, 0.1]) {
    const px = cx + tick * PER_METRE;
    line(v, px, foot, px, foot + 5, theme.muted, 1.25);
    words(v, flowPlain(tick), px, foot + 14, theme.muted, "center");
  }
  line(v, shadow[0], foot - 7, shadow[0], foot + 1, theme.sine, 4);

  const end = CIRCLE_AXES[show];
  const [name, now, amp] = { place: ["x, m", r("circleX"), A], velocity: ["v, m/s", r("circleV"), omega * A], acceleration: ["a, m/s²", r("circleA"), omega * omega * A] }[show] as [string, number, number];
  const f = (s: number) => (show === "velocity" ? -amp * Math.sin(omega * s + phase) : (show === "place" ? amp : -amp) * Math.cos(omega * s + phase));
  const tick = { place: 0.1, velocity: 0.4, acceleration: 1.5 }[show];
  const plane = drawGraph(v, chart, [0, SPRING_ENDS.circleT], [-end, end], { x: [0, 1, 2, 3, 4], y: [-tick, 0, tick], up: `the shadow’s ${name}`, across: "time t, s", ink });
  if (numbers) words(v, `now ${gasFixed(now, show === "place" ? 3 : 2)}`, chart.x + chart.width, chart.y - 12, ink, "right", true);
  trace(v, curveOf(plane, f), ink, 2.25);
  const dot = plane.toPx(t, now);
  line(v, dot[0], chart.y, dot[0], chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, ...dot, 5, theme.text);

  const row = chart.y + chart.height + (compact ? 46 : 62);
  const pi = (a: number) => gasFixed(a, 2);
  words(v, numbers ? `start: φ = ${pi(phase)} rad` : "start: φ", chart.x, row, theme.muted, "left", true);
  words(v, numbers ? `since then: ωt = ${pi(omega)} × ${gasFixed(t, 2)} = ${pi(omega * t)} rad` : "since then: ωt", chart.x, row + 20, theme.angle, "left", true);
  if (numbers) words(v, `phase: ωt + φ = ${pi(omega * t + phase)} rad`, chart.x, row + 40, theme.text, "left", true);

  const formula = { place: "x = A cos(ωt + φ)", velocity: "v = −ωA sin(ωt + φ)", acceleration: "a = −ω²A cos(ωt + φ) = −ω²x" }[show];
  caption(v, formula, 1, ink);
  caption(v, "Picture to scale. The rings leave out whole turns", 0, theme.muted);
}

// ── Energy ──────────────────────────────────────────────────────────────────

function drawEnergy(v: FlowView, { chart, compact, width }: SpringLayout) {
  const { ctx, theme, r, numbers } = v;
  const [A, m, k, t, x] = [r("energyAmp", 0.1), r("energyMass", 0.5), r("energyK", 40), r("energyT"), r("energyX")];
  const [ke, pe, total, T] = [r("energyKe"), r("energyPe"), r("energyTotal", 0.2), r("energyPeriod", 0.7)];
  title(v, "Energy goes to and fro, the total stays");
  const inks = { ke: theme.secant, pe: theme.cosine, total: theme.text };
  const top = SPRING_AXES.energy;

  // Against x, right under the block.
  const across: Rect = compact ? { x: 58, y: 142, width: width - 72, height: 130 } : { x: 54, y: 128, width: 318, height: 180 };
  const plane = drawGraph(v, across, [-SPRING_AXES.x, SPRING_AXES.x], [0, top], { x: [-0.1, -0.05, 0, 0.05, 0.1], y: [0, 0.1, 0.2], up: "energy, J", across: "place x, m" });
  const at = strip(v, plane.toPx(0, 0)[0], compact ? 94 : 88, plane.sx, x, 16);
  const energyOf = (s: number) => 0.5 * k * s * s;
  const level = plane.toPx(0, total)[1];
  trace(v, curveOf(plane, energyOf, -A, A), inks.pe, 2.5);
  trace(v, curveOf(plane, (s) => total - energyOf(s), -A, A), inks.ke, 2.5, { dash: [7, 4] });
  line(v, plane.toPx(-A, 0)[0], level, plane.toPx(A, 0)[0], level, inks.total, 2);
  // At x: PE from the axis up, KE on top of it as far as the total.
  const foot = across.y + across.height;
  const [, split] = plane.toPx(x, pe);
  line(v, at, foot, at, split, inks.pe, 4);
  line(v, at, split, at, level, inks.ke, 4);
  disc(v, at, split, 4.5, theme.text);

  // Against time.
  const time = drawGraph(v, chart, [0, SPRING_ENDS.energyT], [0, top], { x: [0, 0.5, 1, 1.5, 2, 2.5, 3], y: [0, 0.1, 0.2], up: "", across: "time t, s" });
  words(v, "KE", chart.x, chart.y - 12, inks.ke, "left", true);
  words(v, "PE", chart.x + 30, chart.y - 12, inks.pe, "left", true);
  words(v, "total", chart.x + 60, chart.y - 12, inks.total, "left", true);
  const omega = Math.sqrt(k / m);
  const pot = (s: number) => total * Math.cos(omega * s) ** 2;
  trace(v, curveOf(time, pot), inks.pe, 2.5);
  trace(v, curveOf(time, (s) => total - pot(s)), inks.ke, 2.5, { dash: [7, 4] });
  const flat = time.toPx(0, total)[1];
  line(v, chart.x, flat, chart.x + chart.width, flat, inks.total, 2);
  const [now] = time.toPx(t, 0);
  line(v, now, chart.y, now, chart.y + chart.height, theme.muted, 1, [3, 4]);
  for (const [value, ink] of [[pe, inks.pe], [ke, inks.ke]] as const) disc(v, now, time.toPx(0, value)[1], 4.5, ink);
  // One period of the block, and one of the energies.
  const spans: [string, number, number, string][] = [["T of the block", T, chart.y - 58, theme.sine], ["T/2: the energies", T / 2, chart.y - 34, theme.angle]];
  for (const [name, long, y, ink] of spans) {
    const end = time.toPx(long, 0)[0];
    arrow(ctx, chart.x, y, end, y, { color: ink, width: 2, head: 7, double: true });
    const right = end + 8 + name.length * 6.6 < chart.x + chart.width;
    words(v, name, right ? end + 8 : chart.x + chart.width, right ? y : y - 12, ink, right ? "left" : "right");
  }

  if (numbers) {
    // The potential energy is written as what is left, so that the rounded numbers add up.
    const whole = Number(total.toFixed(3));
    const moving = Number(ke.toFixed(3));
    caption(v, `KE ${gasFixed(moving, 3)} + PE ${gasFixed(whole - moving, 3)} = ${gasFixed(whole, 3)} J, all the time`, 2);
    caption(v, `½kA² = ½ × ${flowPlain(k)} × ${flowPlain(A)}² = ${gasFixed(total, 3)} J; T = ${gasFixed(T, 3)} s`, 1);
  }
  caption(v, Math.abs(x) < 0.06 * A ? "In the middle: all of it is kinetic" : Math.abs(x) > 0.985 * A ? "At the end: all of it is potential" : "Dashed: KE. The two always add up to the same line", 0, theme.muted);
}

// ── Two springs ─────────────────────────────────────────────────────────────

function drawSprings(v: FlowView, { chart, compact, width }: SpringLayout) {
  const { theme, r, numbers } = v;
  const [m, k1, k2, both] = [r("springsMass", 0.6), r("springsK1", 30), r("springsK2", 20), r("springsSide") === 1];
  title(v, "The same block on one spring and on two");
  const half = 14;
  const [left, rest, scale] = compact ? [20, 186, 640] : [24, 246, 800];
  const rows = [
    { name: "One spring", k: k1, sum: "k₁", turns: "turnsOne", ink: theme.cosine },
    { name: "In series", k: r("springsSeriesK", 12), sum: "k₁k₂/(k₁ + k₂)", turns: "turnsSeries", ink: theme.angle },
    { name: both ? "One on each side" : "In parallel", k: r("springsParallelK", 50), sum: "k₁ + k₂", turns: "turnsParallel", ink: theme.curve },
  ];
  rows.forEach((row, i) => {
    const top = compact ? 38 + 130 * i : 44 + 102 * i;
    const y = top + (compact ? 38 : 42);
    const T = springPeriod(m, row.k);
    const done = v.clock === 0 ? 0 : r(row.turns);
    const x = SPRINGS_AMP * Math.cos(2 * Math.PI * done);
    const at = rest + x * scale;
    words(v, `${row.name}: ${row.sum}${numbers ? ` = ${flowPlain(Number(row.k.toFixed(1)))} N/m` : ""}`, 14, top, row.ink, "left", true);
    wall(v, left, y - 22, y + half + 2);
    line(v, left, y + half + 1, compact ? width - 20 : 430, y + half + 1, theme.neutral, 2);
    line(v, rest, y - 24, rest, y + half, theme.muted, 1, [3, 4]);
    const tag = (name: string, x: number, ink: string) => words(v, name, x, y - 21, ink, "center");
    if (i === 0) coil(v, [left, y], [at - half, y], theme.cosine);
    if (i === 0) tag("k₁", left + 60, theme.cosine);
    if (i === 1) {
      // The same force pulls both, so the softer one stretches more.
      const joint = left + (rest - half - left) / 2 + (x * scale * k2) / (k1 + k2);
      coil(v, [left, y], [joint, y], theme.cosine, 6);
      coil(v, [joint, y], [at - half, y], theme.sine, 6);
      disc(v, joint, y, 3, theme.text);
      tag("k₁", left + 34, theme.cosine);
      tag("k₂", joint + 34, theme.sine);
    }
    if (i === 2 && !both) {
      coil(v, [left, y - 7], [at - half, y - 7], theme.cosine, 8, 4);
      coil(v, [left, y + 7], [at - half, y + 7], theme.sine, 8, 4);
      tag("k₁", left + 34, theme.cosine);
      tag("k₂", left + 60, theme.sine);
    }
    if (i === 2 && both) {
      const right = compact ? width - 20 : 430;
      coil(v, [left, y], [at - half, y], theme.cosine);
      coil(v, [at + half, y], [right, y], theme.sine);
      wall(v, right, y - 22, y + half + 2, 1);
      tag("k₁", left + 60, theme.cosine);
      tag("k₂", right - 40, theme.sine);
    }
    mass(v, at, y, half);

    const bar = compact ? y + 32 : y - 4;
    const wide = chart.width - 4;
    const text = `T = ${gasFixed(T, 3)} s`;
    words(v, "period", chart.x, bar - (compact ? 0 : 12), theme.muted);
    if (numbers) words(v, text, chart.x + chart.width, bar - (compact ? 0 : 12), theme.text, "right", true);
    const y0 = bar + (compact ? 9 : 0);
    block(v, chart.x, y0, wide, 11, theme.grid);
    block(v, chart.x, y0, (wide * T) / SPRING_AXES.period, 11, row.ink, 0.85);
    words(v, `oscillations done: ${gasFixed(done, 1)}`, compact ? chart.x + chart.width / 2 - 6 : chart.x, compact ? bar : y0 + 24, theme.muted, compact ? "center" : "left");
  });
  if (numbers) caption(v, `One block of ${flowPlain(m)} kg, pulled out by 0.05 m each time`, 2);
  caption(v, both ? "Both springs push back the same way: k₁ + k₂" : "In series each spring feels the whole force", 1);
  caption(v, "Moves to scale; every bar ends at 4 s", 0, theme.muted);
}

export const springRenderer: SimulationRenderer<SpringLayout> = {
  id: "spring",
  layout: (width, _graphs, layers) => computeSpringLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ motion: drawMotion, circle: drawCircle, energy: drawEnergy, springs: drawSprings })[layout.scene](view, layout);
  },

  /** A press or a drag on a graph against time chooses the moment. */
  pick({ scene, chart }, x, y, locked) {
    if (scene === "springs") return null;
    const variable = `${scene}T` as keyof typeof SPRING_ENDS;
    const end = SPRING_ENDS[variable];
    const plane = createPlane(scene === "motion" ? { ...chart, height: 3 * chart.height + 64 } : chart, [0, end], [0, 1]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    return { writes: [{ variable, value: clamp(Math.round(plane.fromPx(x, y)[0] * 100) / 100, 0, end) }], region: "chart", press: "sweep" };
  },
};
