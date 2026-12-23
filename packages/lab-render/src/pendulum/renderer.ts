// Ported from Lumen simulation-renderer (shm/renderer.ts: pendulums, damped and driven block, turning bodies). Centum:
// - Lengths are to scale. Lumen drew 20 px more than the length, so that 0.1 m looked half as long as 0.5 m.
// - The weight of the bob is drawn with its two parts. Lumen drew no force on the pendulum.
// - The curves of resonance stand on axes that never change. Lumen fitted the axis to the peak, so that more damping did not show.
// - The damped block hangs beside its graph on one scale of height, and its amplitude is a curve of its own.
// - Disc, rod and a simple pendulum of the rod's length swing at once, with their periods on one scale.
/** Pendulums, damping and resonance, one scene for each layer. Numbers are written only with the labels layer. */

import {
  dampedPlace,
  drivenAmplitude,
  MEASURE_LENGTHS,
  MEASURE_SWING,
  MEASURE_WATCH_ORDER,
  measurePoints,
  PENDULUM_ENDS,
  PENDULUM_LIMITS,
  ROD_SWING,
  SHM_WORLD_ORDER,
  SHM_WORLDS,
  shmPendulumAngle,
} from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, line, type Point, scaleBar, title, trace, words } from "../flow/draw";
import { gasFixed } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";
import { createPlane } from "../shared/plane";
import { arcOf, beam, coil, curveOf, drawGraph, mass } from "../spring/parts";
import type { SimulationRenderer } from "../types";

export type PendulumScene = "swing" | "measure" | "damp" | "driven" | "angular";
const SCENES: readonly PendulumScene[] = ["swing", "measure", "damp", "driven", "angular"];

export interface PendulumLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: PendulumScene;
  /** The graph of the scene; the bars of `angular` stand in it. */
  chart: Rect;
}

export function computePendulumLayout(width: number, layers: ReadonlySet<string> = new Set()): PendulumLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "swing";
  const height = { swing: [392, 588], measure: [420, 600], damp: [408, 410], driven: [396, 606], angular: [416, 620] }[scene][compact ? 1 : 0]!;
  const left = { swing: 420, measure: 400, damp: 176, driven: 330, angular: 520 }[scene];
  const chart = {
    swing: { y: compact ? 318 : 60, height: compact ? 132 : 190 },
    measure: { y: compact ? 294 : 60, height: compact ? 190 : 256 },
    damp: { y: 88, height: 212 },
    driven: { y: compact ? 330 : 60, height: compact ? 158 : 220 },
    angular: { y: compact ? 408 : 78, height: 130 },
  }[scene];
  const x = compact ? { swing: 40, measure: 40, damp: 132, driven: 46, angular: 14 }[scene] : left;
  return { width, height, compact, scene, chart: { x, width: width - x - 16, ...chart } };
}

const DEG = Math.PI / 180;

/** Place of something at a distance from the pivot, for an angle from the vertical, positive to the right. */
const hang = ([x, y]: Point, far: number, angle: number): Point => [x + far * Math.sin(angle), y + far * Math.cos(angle)];
/** The angle from the vertical, marked under the pivot. */
function openAngle(v: FlowView, pivot: Point, angle: number, radius: number) {
  if (Math.abs(angle) > 0.5 * DEG) trace(v, arcOf(...pivot, radius, -Math.PI / 2, -Math.PI / 2 + angle), v.theme.angle, 2);
}

// ── The simple pendulum ─────────────────────────────────────────────────────

/** Ends of the axes of the swing scene, s and degrees. */
export const SWING_AXES = [PENDULUM_ENDS.swingT, 66] as const;
const WEIGHT = 58;

function drawSwing(v: FlowView, { chart, compact, width }: PendulumLayout) {
  const { ctx, theme, r, numbers } = v;
  const [L, m, start, g, angle, t] = [r("swingLength", 0.8), r("swingMass", 0.2), r("swingStart", 12), r("swingG", 9.8), r("swingAngle"), r("swingT")];
  const world = SHM_WORLDS[SHM_WORLD_ORDER[r("swingWorld")] ?? "earth"].name;
  title(v, `A simple pendulum on ${world === "Mars" ? "" : "the "}${world}`);

  const pivot: Point = [compact ? width / 2 : 190, 44];
  // On a narrow canvas the longest string and its arrow still fit at the widest swing.
  const scale = compact ? Math.min(86, (width / 2 - 32) / (2 * Math.sin(60 * DEG))) : 94;
  beam(v, pivot[0], pivot[1], 34);
  line(v, ...pivot, pivot[0], pivot[1] + L * scale, theme.muted, 1, [4, 4]);
  // The way of the bob.
  trace(v, arcOf(...pivot, L * scale, -Math.PI / 2 - start * DEG, -Math.PI / 2 + start * DEG), theme.grid, 6);
  const bob = hang(pivot, L * scale, angle);
  line(v, ...pivot, ...bob, theme.text, 1.5);
  openAngle(v, pivot, angle, Math.min(24, 0.6 * L * scale));
  disc(v, ...bob, 6 + 4 * Math.cbrt(m), theme.sine);
  // The weight, and its parts along the string and along the way.
  const weight: Point = [bob[0], bob[1] + WEIGHT];
  const pull: Point = [bob[0] - WEIGHT * Math.sin(angle) * Math.cos(angle), bob[1] + WEIGHT * Math.sin(angle) ** 2];
  const along = hang(bob, WEIGHT * Math.cos(angle), angle);
  line(v, ...pull, ...weight, theme.muted, 1, [3, 3]);
  line(v, ...along, ...weight, theme.muted, 1, [3, 3]);
  arrow(ctx, ...bob, ...along, { color: theme.muted, width: 2, head: 7 });
  arrow(ctx, ...bob, ...weight, { color: theme.curve, width: 2.5, head: 9 });
  arrow(ctx, ...bob, ...pull, { color: theme.angle, width: 3.5, head: 10 });
  words(v, "mg", weight[0], weight[1] + 11, theme.curve, "center", true);
  scaleBar(v, 14, pivot[1] + 8, 0.5 * scale, "0.5 m");

  // θ against time: the true swing, and what the formula says.
  const [end, wide] = SWING_AXES;
  const plane = drawGraph(v, chart, [0, end], [-wide, wide], { x: [0, 2, 4, 6, 8], y: [-60, -30, 0, 30, 60], up: "angle θ, degrees", across: "time t, s" });
  const omega = Math.sqrt(g / L);
  trace(v, curveOf(plane, (s) => start * Math.cos(omega * s)), theme.muted, 1.75, { dash: [5, 4] });
  trace(v, curveOf(plane, (s) => shmPendulumAngle(start * DEG, omega, s) / DEG), theme.sine, 2.5);
  const dot = plane.toPx(t, angle / DEG);
  line(v, dot[0], chart.y, dot[0], chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, ...dot, 5, theme.text);

  const row = chart.y + chart.height + 48;
  const excess = r("swingExcess");
  words(v, `dashed: 2π√(L/g)${numbers ? ` = ${gasFixed(r("swingFormula", 1.8), 3)} s` : ""}`, chart.x, row, theme.muted, "left", true);
  words(v, `solid: true period${numbers ? ` = ${gasFixed(r("swingTrue", 1.8), 3)} s` : ""}`, chart.x, row + 19, theme.sine, "left", true);
  if (!compact && numbers) words(v, `pull along the way: mg sin θ = ${gasFixed(r("swingPull"), 3)} N`, 14, row + 26, theme.angle, "left", true);
  caption(v, excess < 1 ? `Small swing: the formula is ${gasFixed(excess, excess < 0.1 ? 2 : 1)}% too short` : `Wide swing: the formula is off, ${gasFixed(excess, 1)}% too short`, 1, excess < 1 ? theme.text : theme.secant);
  caption(v, "Lengths to scale. Arrows: the weight and its two parts", 0, theme.muted);
}

// ── The school experiment ───────────────────────────────────────────────────

/** Ends of the axes, m and s². */
export const MEASURE_AXES = [1.3, 5.6] as const;

function drawMeasure(v: FlowView, { chart, compact }: PendulumLayout) {
  const { theme, r, numbers } = v;
  const [L, count, rows, slope] = [r("measureLength", 1), r("measureCount", 20), r("measureRow", 7), r("measureSlope", 4)];
  const hand = MEASURE_WATCH_ORDER[r("measureWatch")] !== "exact";
  const [total, T] = [r("measureTotal", 40), r("measurePeriod", 2)];
  title(v, "Time a pendulum, and find g");

  const pivot: Point = [compact ? 92 : 100, 46];
  const scale = compact ? 150 : 190;
  beam(v, ...pivot, 40);
  const running = v.clock > 0;
  const passed = running ? Math.min(r("watch"), total) : 0;
  const angle = MEASURE_SWING * DEG * Math.cos((2 * Math.PI * passed) / T);
  const bob = hang(pivot, L * scale, angle);
  line(v, pivot[0], pivot[1], pivot[0], pivot[1] + 1.2 * scale + 14, theme.muted, 1, [4, 4]);
  line(v, ...pivot, ...bob, theme.text, 1.5);
  disc(v, ...bob, 8, theme.sine);
  // The length, up to the centre of the bob.
  const rule = pivot[0] - 46;
  line(v, rule, pivot[1], rule, pivot[1] + L * scale, theme.muted, 1.5);
  for (const y of [pivot[1], pivot[1] + L * scale]) line(v, rule - 5, y, rule + 5, y, theme.muted, 1.5);
  words(v, "L", rule - 9, pivot[1] + (L * scale) / 2, theme.text, "right", true);

  // The stopwatch.
  const [wx, wy, ring] = compact ? [240, 98, 34] : [270, 122, 44];
  disc(v, wx, wy, ring, theme.axis, { ring: 2.5 });
  block(v, wx - 5, wy - ring - 9, 10, 8, theme.neutral);
  for (let i = 0; i < 12; i++) {
    const [a, b] = [hang([wx, wy], ring - 7, (i * Math.PI) / 6), hang([wx, wy], ring - 3, (i * Math.PI) / 6)];
    line(v, ...a, ...b, theme.muted, 1.25);
  }
  const shown = running ? passed : total;
  line(v, wx, wy, ...hang([wx, wy], ring - 9, Math.PI - (shown / 60) * 2 * Math.PI), theme.angle, 2.5);
  const under = wy + ring + 16;
  words(v, numbers || running ? `${gasFixed(shown, 2)} s` : "time", wx, under, theme.angle, "center", true);
  const done = running && passed < total ? Math.floor(passed / T) : count;
  words(v, done < count ? `${done} of ${count} done` : `for ${done} oscillation${done === 1 ? "" : "s"}`, wx, under + 19, theme.text, "center");
  if (numbers) words(v, `T = ${gasFixed(T, 3)} s`, wx, under + 44, theme.text, "center");
  if (numbers) words(v, `T² = ${gasFixed(T * T, 2)} s²`, wx, under + 63, theme.sine, "center", true);

  // T² against L.
  const plane = drawGraph(v, chart, [0, MEASURE_AXES[0]], [0, MEASURE_AXES[1]], { x: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], y: [0, 1, 2, 3, 4, 5], up: "T², s²", across: "length L, m" });
  trace(v, [plane.toPx(0, 0), plane.toPx(MEASURE_AXES[0], slope * MEASURE_AXES[0])], theme.angle, 2);
  const points = measurePoints(rows, count, hand ? "hand" : "exact");
  for (const [x, y] of points) disc(v, ...plane.toPx(x, y), 4, theme.sine);
  disc(v, ...plane.toPx(...points.at(-1)!), 7.5, theme.text, { ring: 2 });
  if (numbers) words(v, `slope ${gasFixed(slope, 2)} s²/m`, chart.x + 12, chart.y + 14, theme.angle, "left", true);

  if (numbers) caption(v, `g = 4π² ÷ slope = 39.48 ÷ ${gasFixed(slope, 2)} = ${gasFixed(r("measureG", 9.8), 2)} m/s²`, 2, theme.angle);
  caption(v, `${points.length} length${points.length === 1 ? "" : "s"} timed so far, ${count === 1 ? "1 oscillation" : `${count} oscillations`} each`, 1);
  caption(v, hand ? "Made-up errors: the hand is up to 0.2 s off" : "A perfect watch, read to 0.01 s. No hand is so exact", 0, theme.muted);
}

// ── Damped ──────────────────────────────────────────────────────────────────

/** End of the height axis of the damped and of the driven block, m. */
export const DAMP_REACH = 0.11;
export const DRIVEN_REACH = 0.13;

/** A block that hangs in a beaker of liquid, `x` metres above its rest position; `scale` in pixels for a metre. */
function dipped(v: FlowView, cx: number, top: number, rest: number, scale: number, x: number, reach: number, thick: number) {
  const { theme } = v;
  const [half, tall] = [15, 9];
  const y = rest - x * scale;
  const wide = 34;
  const [level, floor] = [rest - reach * scale - tall - 4, rest + reach * scale + tall + 8];
  if (thick > 0) block(v, cx - wide, level, 2 * wide, floor - level, theme.sine, 0.1 + 0.18 * thick);
  trace(v, [[cx - wide, level - 8], [cx - wide, floor], [cx + wide, floor], [cx + wide, level - 8]], theme.axis, 2);
  beam(v, cx, top, 26);
  coil(v, [cx, top], [cx, y - tall], theme.cosine, 7, 7);
  mass(v, cx, y, half, tall);
  return y;
}

function drawDamp(v: FlowView, { chart, compact }: PendulumLayout) {
  const { theme, r, numbers } = v;
  const [A, b, m, k, t, x] = [r("dampAmp", 0.1), r("dampB", 0.4), r("dampMass", 1), r("dampK", 25), r("dampT"), r("dampX", 0.1)];
  title(v, b > 0 ? "A block in a liquid: the swing dies away" : "No drag: the swing goes on for ever");
  const plane = drawGraph(v, chart, [0, PENDULUM_ENDS.dampT], [-DAMP_REACH, DAMP_REACH], { x: compact ? [0, 2, 4, 6, 8, 10] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], y: [-0.1, -0.05, 0, 0.05, 0.1], up: "height x, m", across: "time t, s" });
  const rest = plane.toPx(0, 0)[1];
  const cx = compact ? 48 : 64;
  const y = dipped(v, cx, 34, rest, plane.sy, x, DAMP_REACH, b / PENDULUM_LIMITS.dampB[1]);

  const gamma = b / (2 * m);
  const edge = (s: number) => A * Math.exp(-gamma * s);
  for (const side of [1, -1]) trace(v, curveOf(plane, (s) => side * edge(s)), theme.angle, 1.75, { dash: [6, 4] });
  trace(v, curveOf(plane, (s) => dampedPlace(A, b, m, k, s), 0, PENDULUM_ENDS.dampT, 600), theme.sine, 2.25);
  const [now] = plane.toPx(t, 0);
  // The line from the block to its dot leaves out the numbers of the axis.
  line(v, cx + 15, y, chart.x - 44, y, theme.muted, 1, [3, 4]);
  line(v, chart.x, y, now, y, theme.muted, 1, [3, 4]);
  disc(v, now, y, 5, theme.text);
  if (b > 0 && r("dampHalf") < PENDULUM_ENDS.dampT) {
    const half = plane.toPx(r("dampHalf"), A / 2);
    disc(v, ...half, 5, theme.angle, { ring: 2 });
  }

  if (numbers) {
    caption(v, b > 0 ? `amplitude now ${gasFixed(r("dampNow"), 3)} m; ring: halved after ${gasFixed(r("dampHalf"), 2)} s` : `amplitude ${gasFixed(A, 2)} m at all times`, 2, theme.angle);
    caption(v, `period ${gasFixed(r("dampPeriod"), 3)} s; without drag ${gasFixed(r("dampFree"), 3)} s`, 1);
  }
  caption(v, b > 0 ? "Dashed: the amplitude, A e^(−bt/2m). Heights to scale" : "Dashed: the amplitude. Heights to scale", 0, theme.muted);
}

// ── Driven ──────────────────────────────────────────────────────────────────

/** Ends of the axes, Hz and m. */
export const DRIVEN_AXES = [1.65, 0.13] as const;

function drawDriven(v: FlowView, { chart, compact }: PendulumLayout) {
  const { ctx, theme, r, numbers } = v;
  const [force, rate, b, k, amp] = [r("drivenForce", 0.2), r("drivenRate", 0.6), r("drivenB", 0.5), r("drivenK", 25), r("drivenAmp", 0.018)];
  const [natural, best, lag] = [r("drivenNatural", 0.8), r("drivenBest", 0.79), r("drivenLag")];
  title(v, "Pushed to and fro: when does it swing most?");

  const angle = v.clock === 0 ? 0 : 2 * Math.PI * r("turnsForce");
  const x = amp * Math.cos(angle - lag);
  const [cx, rest, scale] = [compact ? 120 : 130, compact ? 178 : 200, compact ? 640 : 800];
  const y = dipped(v, cx, 36, rest, scale, x, DRIVEN_REACH, b / PENDULUM_LIMITS.drivenB[1]);
  // The range of the steady swing.
  for (const side of [1, -1]) line(v, cx - 34, rest - side * amp * scale, cx + 34, rest - side * amp * scale, theme.angle, 1.5, [4, 3]);
  const push = Math.cos(angle) * force * 200;
  arrow(ctx, cx + 62, rest, cx + 62, rest - push, { color: theme.secant, width: 4, head: 11 });
  line(v, cx + 52, rest, cx + 72, rest, theme.muted, 1.25);
  words(v, "force", cx + 78, rest - 9, theme.secant, "left", true);
  words(v, "on the block", cx + 78, rest + 9, theme.secant);
  disc(v, cx, y, 2.5, theme.text);

  const plane = drawGraph(v, chart, [0, DRIVEN_AXES[0]], [0, DRIVEN_AXES[1]], { x: compact ? [0, 0.5, 1, 1.5] : [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5], y: [0, 0.05, 0.1], up: "amplitude, m", across: "frequency of the force, Hz" });
  const curve = (drag: number) => curveOf(plane, (f) => drivenAmplitude(force, f, drag, k), 0, DRIVEN_AXES[0], 400);
  if (b > 0.55) trace(v, curve(0.5), theme.muted, 1.25, { dash: [5, 4] });
  const [own] = plane.toPx(natural, 0);
  line(v, own, chart.y, own, chart.y + chart.height, theme.sine, 1.5, [2, 4]);
  words(v, "f₀", own, chart.y - 11, theme.sine, "center", true);
  trace(v, curve(b), theme.angle, 2.5);
  disc(v, ...plane.toPx(best, r("drivenPeak")), 5, theme.angle, { ring: 2 });
  const dot = plane.toPx(rate, amp);
  line(v, dot[0], dot[1], dot[0], chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, ...dot, 5.5, theme.text);
  if (b > 0.55) words(v, "dashed: b = 0.5", chart.x + chart.width, chart.y - 12, theme.muted, "right");

  if (numbers) {
    caption(v, `amplitude ${gasFixed(amp, 3)} m at ${gasFixed(rate, 2)} Hz; lags the force by ${gasFixed(lag / DEG)}°`, 3);
    caption(v, `f₀ = ${gasFixed(natural, 3)} Hz; ring: the peak, at ${gasFixed(best, 3)} Hz`, 2, theme.angle);
  }
  caption(v, Math.abs(rate / best - 1) < 0.03 ? "Resonance: here a small force makes the widest swing" : rate < best ? "Too slow for resonance" : "Too fast for resonance", 1);
  caption(v, "Long after the start: only the steady swing is shown", 0, theme.muted);
}

// ── Turning bodies ──────────────────────────────────────────────────────────

/** End of the bars, s. */
export const ANGULAR_BAR = 5;

function drawAngular(v: FlowView, { chart, compact }: PendulumLayout) {
  const { theme, r, numbers } = v;
  const [radius, twist, long] = [r("angularRadius", 0.1), r("angularTwist", 60) * DEG, r("rodLength", 0.6)];
  const turn = (key: string) => Math.cos(v.clock === 0 ? 0 : 2 * Math.PI * r(key));
  title(v, "SHM in turning: a disc and a rod");

  // The disc, seen from above at a slant: a circle becomes an ellipse.
  const [cx, cy, size, flat] = [compact ? 92 : 130, compact ? 232 : 256, compact ? 500 : 720, 0.36];
  const angle = twist * turn("turnsDisc");
  const [rx, ry] = [radius * size, radius * size * flat];
  const rim = (a: number, share = 1): Point => [cx + share * rx * Math.sin(a), cy + share * ry * Math.cos(a)];
  const round = Array.from({ length: 73 }, (_, i) => rim((i * Math.PI) / 36));
  const side = Array.from({ length: 37 }, (_, i) => rim(-Math.PI / 2 + (i * Math.PI) / 36));
  trace(v, [...side, ...side.map(([x, y]): Point => [x, y + 9]).reverse()], theme.axis, 1.25, { fill: theme.reference, alpha: 0.7 });
  trace(v, round, theme.axis, 1.5, { fill: theme.curve, alpha: 0.35 });
  beam(v, cx, 44, 26);
  line(v, cx, 44, cx, cy, theme.text, 2);
  // Marks on the wire turn less near the beam.
  for (const share of [0.2, 0.4, 0.6, 0.8]) line(v, cx - 7 * Math.cos(share * angle), 44 + share * (cy - 44), cx + 7 * Math.cos(share * angle), 44 + share * (cy - 44) + 5 * Math.sin(share * angle), theme.cosine, 2);
  line(v, cx, cy, ...rim(0), theme.muted, 1.25, [4, 3]);
  const wedge = Array.from({ length: 25 }, (_, i) => rim((angle * i) / 24, 0.55));
  if (Math.abs(angle) > 0.02) trace(v, wedge, theme.angle, 2);
  line(v, cx, cy, ...rim(angle), theme.angle, 3);
  disc(v, ...rim(angle), 4, theme.angle);
  words(v, "Disc on a wire", cx, compact ? 296 : 330, theme.curve, "center", true);

  // The rod, and a simple pendulum of the same length.
  const pivot: Point = [compact ? 254 : 376, 44];
  const scale = compact ? 128 : 150;
  const [rod, bob] = [ROD_SWING * DEG * turn("turnsRod"), ROD_SWING * DEG * turn("turnsBob")];
  beam(v, ...pivot, 40);
  line(v, pivot[0], pivot[1], pivot[0], pivot[1] + 1.5 * scale + 10, theme.muted, 1, [4, 4]);
  line(v, ...pivot, ...hang(pivot, long * scale, bob), theme.muted, 1.5);
  disc(v, ...hang(pivot, long * scale, bob), 7, theme.muted, { ring: 2 });
  line(v, ...pivot, ...hang(pivot, long * scale, rod), theme.secant, 7);
  disc(v, ...hang(pivot, (long * scale) / 2, rod), 3.5, theme.text);
  disc(v, ...pivot, 3.5, theme.text);
  words(v, "Rod about its end", pivot[0], compact ? 278 : 306, theme.secant, "center", true);
  words(v, "ring: a simple pendulum", pivot[0], compact ? 296 : 325, theme.muted, "center");

  // The periods.
  const bars = [
    { name: "Disc: 2π√(I/κ)", T: r("angularPeriod", 1.57), ink: theme.curve },
    { name: "Rod: 2π√(2L/3g)", T: r("rodPeriod", 1.27), ink: theme.secant },
    { name: "Pendulum: 2π√(L/g)", T: r("rodSimple", 1.55), ink: theme.muted },
  ];
  const gap = compact ? 42 : 56;
  const first = compact ? 330 : chart.y;
  bars.forEach(({ name, T, ink }, i) => {
    const y = first + gap * i;
    words(v, name, chart.x, y, ink, "left", true);
    if (numbers) words(v, `${gasFixed(T, 3)} s`, chart.x + chart.width, y, ink, "right", true);
    block(v, chart.x, y + 11, chart.width, 10, theme.grid);
    block(v, chart.x, y + 11, (chart.width * T) / ANGULAR_BAR, 10, ink, 0.85);
  });
  if (numbers) {
    const row = first + 3 * gap + (compact ? 4 : 14);
    words(v, `I = ½MR² = ${r("angularInertia", 0.005).toFixed(5)} kg m²`, chart.x, row, theme.text);
    words(v, `κ = ${flowPlain(r("angularKappa", 0.08))} N m/rad`, chart.x, row + 20, theme.cosine);
    words(v, `rod = simple pendulum of ${gasFixed(r("rodEqual", 0.4), 2)} m`, chart.x, row + 40, theme.secant);
  }
  caption(v, "The disc keeps its period for any twist; the rod only", 2);
  caption(v, `for small swings: here ${ROD_SWING}°. Every bar ends at 5 s`, 1);
  caption(v, "Disc seen at a slant. Disc and rod: two scales", 0, theme.muted);
}

export const pendulumRenderer: SimulationRenderer<PendulumLayout> = {
  id: "pendulum",
  layout: (width, _graphs, layers) => computePendulumLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ swing: drawSwing, measure: drawMeasure, damp: drawDamp, driven: drawDriven, angular: drawAngular })[layout.scene](view, layout);
  },

  /** A press on a graph chooses the moment, the length that is timed last, or the frequency of the force. */
  pick({ scene, chart }, x, y, locked) {
    const axis = { swing: ["swingT", SWING_AXES[0]], measure: ["measureLength", MEASURE_AXES[0]], damp: ["dampT", PENDULUM_ENDS.dampT], driven: ["drivenRate", DRIVEN_AXES[0]], angular: null }[scene] as [string, number] | null;
    if (!axis) return null;
    const [variable, end] = axis;
    const plane = createPlane(chart, [0, end], [0, 1]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    const at = plane.fromPx(x, y)[0];
    const value =
      scene === "measure"
        ? clamp(Math.round(at * 10) / 10, MEASURE_LENGTHS[0]!, MEASURE_LENGTHS.at(-1)!)
        : clamp(Math.round(at * 100) / 100, scene === "driven" ? PENDULUM_LIMITS.drivenRate[0] : 0, scene === "driven" ? PENDULUM_LIMITS.drivenRate[1] : end);
    return { writes: [{ variable, value }], region: "chart", press: "sweep" };
  },
};
