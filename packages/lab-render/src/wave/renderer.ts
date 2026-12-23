// Ported from Lumen simulation-renderer (wavemotion/renderer.ts: string, speeds, superpose, reflect). Centum:
// - The picture, the graph against x and the graph against t stand side by side with fixed axes. Lumen drew no graph against t, so
//   the wave and the particle could not be told apart by their speeds.
// - A wave too short to draw is no longer drawn longer than it is: the ranges keep every wave to scale along x.
// - C and R are marked in the air and carried down to the graph, where the displacement is zero.
// - The speed on a string has a graph of its own, and the clap runs over 1 km in real time beside the graph of sound.
// - The pulse is shown with the two parts that it is made of, and with the string beyond a joint.
/** Travelling waves, one scene for each layer. Numbers are written only with the labels layer. */

import {
  CLAP_WAY,
  pulseParts,
  REFLECT_ENDS,
  SOUND_MEASURED,
  soundSpeed,
  stringSpeed,
  SUPER_AT,
  SUPER_F,
  SUPER_LAMBDA,
  WAVE_ENDS,
  WAVE_LIMITS,
  WAVE_MEDIUM_ORDER,
  WAVE_RATES,
  WAVE_SPAN,
  wavePhase,
} from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { gasFixed } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";
import { createPlane } from "../shared/plane";
import { curveOf, drawGraph, wall } from "../spring/parts";
import type { SimulationRenderer } from "../types";

export type WaveScene = "travel" | "string" | "air" | "reflect" | "superpose";
const SCENES: readonly WaveScene[] = ["travel", "string", "air", "reflect", "superpose"];

export interface WaveLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: WaveScene;
  /** The way of the wave: string or air, to scale along x. */
  way: Rect;
  /** The graph of the scene that a press reads. */
  chart: Rect;
}

export function computeWaveLayout(width: number, layers: ReadonlySet<string> = new Set()): WaveLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "travel";
  const height = { travel: [404, 576], string: [386, 552], air: [396, 560], reflect: [404, 414], superpose: [430, 654] }[scene][compact ? 1 : 0]!;
  const wide = width - 60;
  const way = compact ? { x: 44, y: 40, width: wide, height: 104 } : { x: 50, y: 44, width: 390, height: 104 };
  const right = { x: 500, width: width - 516 };
  const chart = {
    travel: compact ? { x: 44, y: 342, width: wide, height: 104 } : { ...right, y: 182, height: 120 },
    string: compact ? { x: 44, y: 260, width: wide, height: 160 } : { ...right, y: 60, height: 220 },
    air: compact ? { x: 44, y: 270, width: wide, height: 176 } : { ...right, y: 60, height: 230 },
    reflect: compact ? { x: 44, y: 234, width: wide, height: 72 } : { x: 50, y: 244, width: width - 66, height: 72 },
    superpose: compact ? { x: 44, y: 190, width: wide, height: 124 } : { x: 50, y: 190, width: 390, height: 124 },
  }[scene];
  return { width, height, compact, scene, way, chart };
}

/** Ends of the axes, the same whatever the sliders say: mm or µm, ms, m/s, °C. */
export const WAVE_AXES = { displacement: 6, speed: 440, tension: 170, sound: [260, 370], celsius: [-22, 52], end: 17, sum: 11 } as const;
/** How many times too large the displacements of the string and of the air are drawn, against the scale along x. */
export const WAVE_LARGER = { string: 50, air: 20_000 } as const;
const AT_X = [0, 0.5, 1, 1.5, 2, 2.5, 3];
const slowed = (id: keyof typeof WAVE_RATES) => 1000 / WAVE_RATES[id];

// ── A travelling wave ───────────────────────────────────────────────────────

/** Rows of air particles; `shift` gives how far a particle that rests at x is moved, in metres. */
export function airRows(v: FlowView, { x, y, width, height }: Rect, span: number, shift: (at: number) => number, ink: string, gap = 0.06) {
  const [rows, scale] = [7, width / span];
  const count = Math.round(span / gap);
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < count; i++) {
      const rest = (i + ((row * 0.4) % 1)) * gap;
      disc(v, x + (rest + shift(rest)) * scale, y + ((row + 0.5) * height) / rows, 1.6, ink);
    }
  }
}

function drawTravel(v: FlowView, { chart, way, compact }: WaveLayout) {
  const { ctx, theme, r, numbers } = v;
  const air = WAVE_MEDIUM_ORDER[r("travelMedium")] === "air";
  const [A, k, omega, phase, dir, place, ms] = [r("travelAmp", 4), r("travelK", 4), r("travelOmega", 1000), r("travelPhase"), r("travelWay", 1), r("travelPlace", 1.5), r("travelT")];
  const [lambda, f, now, y] = [r("travelLambda", 1.5), r("travelF", 160), r("travelNow"), r("travelY")];
  const angle = (x: number, t = ms) => wavePhase(k, omega, phase, dir, x, t);
  title(v, air ? "Sound in air: a longitudinal wave" : "A wave on a string: a transverse wave");

  const scale = way.width / WAVE_SPAN;
  const mid = way.y + 58;
  const graph: Rect = { ...way, y: compact ? 180 : 182, height: compact ? 104 : 120 };
  const [name, unit, speed] = air ? ["s, µm", "µm", "mm/s"] : ["y, mm", "mm", "m/s"];
  const plane = drawGraph(v, graph, [0, WAVE_SPAN], [-WAVE_AXES.displacement, WAVE_AXES.displacement], { x: AT_X, y: [-5, 0, 5], up: `all particles now: ${name}`, across: "place x, m" });

  // The way the wave goes.
  const [from, to] = dir > 0 ? [way.x, way.x + 62] : [way.x + 62, way.x];
  arrow(ctx, from, way.y - 2, to, way.y - 2, { color: theme.curve, width: 3, head: 10 });
  words(v, numbers ? `wave: ${r("travelV", 240)} m/s` : "wave", way.x + 72, way.y - 2, theme.curve, "left", true);

  const px = way.x + place * scale;
  const push = (now / (air ? 1e-3 : 1)) * 4;
  if (air) {
    const shift = (x: number) => (WAVE_LARGER.air * 1e-6 * A * Math.sin(angle(x)));
    airRows(v, { ...way, y: mid - 38, height: 76 }, WAVE_SPAN, shift, theme.sine);
    // Compressions lie where s falls through zero along x, rarefactions where it rises.
    const n = Math.floor(angle(0) / Math.PI) - 1;
    for (let i = n; i < n + 24; i++) {
      const x = (i * Math.PI - angle(0)) / k;
      if (x < 0.04 || x > WAVE_SPAN - 0.04) continue;
      const crowded = Math.abs(i % 2) === 1;
      const cx = way.x + x * scale;
      // The dotted line goes round the name of the graph.
      if (crowded) for (const [y0, y1] of [[mid + 40, graph.y - 22], [graph.y - 3, plane.toPx(0, 0)[1]]] as const) line(v, cx, y0, cx, y1, theme.muted, 1, [2, 4]);
      words(v, crowded ? "C" : "R", cx, mid - 46, crowded ? theme.text : theme.muted, "center", crowded);
    }
    const at = px + shift(place) * scale;
    const half = WAVE_LARGER.air * 1e-6 * A * scale;
    block(v, px - half - 9, mid - 8, 2 * half + 18, 16, theme.background);
    line(v, px - half, mid, px + half, mid, theme.muted, 1.5);
    arrow(ctx, at, mid, at + push, mid, { color: theme.secant, width: 3, head: 8 });
    disc(v, at, mid, 5.5, theme.angle);
  } else {
    const tall = WAVE_LARGER.string * 1e-3 * scale;
    line(v, way.x, mid, way.x + way.width, mid, theme.grid, 1);
    const points = curveOf(plane, (x) => A * Math.sin(angle(x))).map(([x], i, all): Point => [x, mid - A * tall * Math.sin(angle((WAVE_SPAN * i) / (all.length - 1)))]);
    trace(v, points, theme.sine, 4);
    line(v, px, mid - A * tall, px, mid + A * tall, theme.muted, 1.5);
    const at = mid - y * tall;
    arrow(ctx, px, at, px, at - push, { color: theme.secant, width: 3, head: 8 });
    disc(v, px, at, 5.5, theme.angle);
  }

  // All places at one moment.
  trace(v, curveOf(plane, (x) => A * Math.sin(angle(x))), theme.sine, 2.25);
  const [gx, gy] = plane.toPx(place, y);
  line(v, gx, graph.y, gx, graph.y + graph.height, theme.angle, 1, [3, 4]);
  disc(v, gx, gy, 5, theme.angle);

  // One place at all moments.
  const time = drawGraph(v, chart, [0, WAVE_ENDS.travelT], [-WAVE_AXES.displacement, WAVE_AXES.displacement], { x: [0, 5, 10, 15, 20], y: [-5, 0, 5], up: `the marked particle only: ${name}`, across: "time t, ms", ink: theme.angle });
  trace(v, curveOf(time, (t) => A * Math.sin(angle(place, t))), theme.angle, 2.25);
  const [tx, ty] = time.toPx(ms, y);
  line(v, tx, chart.y, tx, chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, tx, ty, 5, theme.angle);

  const particle = `particle: ${gasFixed(now / (air ? 1e-3 : 1), 2)} ${speed}`;
  const top = `at most ωa = ${gasFixed(r("travelTop") / (air ? 1e-3 : 1), 2)} ${speed}`;
  const sum = `v = fλ = ${flowPlain(f)} × ${gasFixed(lambda, 3)} = ${r("travelV", 240)} m/s`;
  if (numbers && !compact) {
    words(v, sum, chart.x, 48, theme.curve, "left", true);
    words(v, `k = 2π/λ = ${gasFixed(k, 2)} rad/m`, chart.x, 70, theme.text);
    words(v, `ω = 2πf = ${gasFixed(omega)} rad/s`, chart.x, 90, theme.text);
    words(v, particle, chart.x, 118, theme.secant, "left", true);
    words(v, `${top}; displacement ${gasFixed(y, 2)} ${unit}`, chart.x, 138, theme.secant);
  } else if (numbers) {
    caption(v, sum, 3, theme.curve);
    caption(v, `${particle}; ${top}`, 2, theme.secant);
  }
  caption(v, air ? compact ? "C: crowded, s = 0. The graph is no picture of the air" : "C: crowded, and s = 0 there. R: thinned out. The graph is not a picture of the air" : "The wave runs on; each particle only goes up and down", 1);
  caption(v, `${slowed("travelT")} times slower. ${compact ? "Swings" : "The swings of the particles are"} drawn ${air ? "20 000" : WAVE_LARGER.string} times too large`, 0, theme.muted);
}

// ── The speed on a string ───────────────────────────────────────────────────

function drawString(v: FlowView, { chart, way, compact }: WaveLayout) {
  const { ctx, theme, r, numbers } = v;
  const [T, mu, f, speed, lambda, ms] = [r("stringTension", 90), r("stringMu", 4), r("stringF", 100), r("stringV", 150), r("stringLambda", 1.5), r("stringT")];
  title(v, "How fast does a wave run on a string?");
  const mid = way.y + 46;
  const wide = compact ? way.width - 34 : way.width - 30;
  const scale = wide / WAVE_SPAN;
  const end = way.x + wide;

  // The source at the left, the pulley and the load at the right.
  const angle = (x: number) => 2 * Math.PI * (x / lambda - f * (ms / 1000));
  const swing = 13;
  const thick = 1 + 1.3 * Math.sqrt(mu);
  const points = Array.from({ length: 401 }, (_, i): Point => [way.x + (wide * i) / 400, mid - swing * Math.cos(angle((WAVE_SPAN * i) / 400))]);
  trace(v, points, theme.sine, thick);
  const source = mid - swing * Math.cos(angle(0));
  block(v, way.x - 14, mid - 26, 8, 52, theme.grid);
  block(v, way.x - 16, source - 8, 14, 16, theme.angle);
  const hook = mid + 40;
  words(v, numbers ? `source: ${flowPlain(f)} Hz` : "source", way.x - 16, hook + 24, theme.angle, "left", true);
  const wheel = 9;
  disc(v, end + 4, mid + wheel, wheel, theme.axis, { ring: 2 });
  const side = 2.4 * Math.sqrt(T);
  line(v, end + 4 + wheel, mid + wheel, end + 4 + wheel, hook, theme.sine, Math.min(3, thick));
  block(v, clamp(end + 4 + wheel - side / 2, 0, v.width - side - 3), hook, side, side, theme.neutral, 0.85);
  words(v, numbers ? `tension ${flowPlain(T)} N` : "tension", end - 14, hook + 24, theme.text, "right", true);
  // The crest that left the source at t = 0.
  const at = (speed * ms) / 1000;
  if (at <= WAVE_SPAN) disc(v, way.x + at * scale, mid - swing, 5.5, theme.secant);
  const foot = mid + 26;
  line(v, way.x, foot, way.x + wide, foot, theme.axis, 1.25);
  for (const x of [0, 1, 2, 3]) {
    line(v, way.x + x * scale, foot, way.x + x * scale, foot + 5, theme.muted, 1.25);
    words(v, x === 3 ? "3 m" : String(x), way.x + x * scale - (x === 3 ? 10 : 0), foot + 15, theme.muted, "center");
  }
  if (lambda <= 2.9) {
    arrow(ctx, way.x, way.y + 20, way.x + lambda * scale, way.y + 20, { color: theme.curve, width: 1.75, head: 6, double: true });
    if (lambda > 0.4) words(v, "λ", way.x + (lambda * scale) / 2, way.y + 10, theme.curve, "center", true);
  }

  const lines: [string, string][] = numbers
    ? [
        [`v = √(T/μ) = √(${flowPlain(T)} ÷ ${(mu / 1000).toFixed(4).replace(/0$/, "")}) = ${gasFixed(speed, 1)} m/s`, theme.secant],
        [`λ = v/f = ${gasFixed(speed, 1)} ÷ ${flowPlain(f)} = ${gasFixed(lambda, 3)} m`, theme.curve],
        [`the marked crest needs ${gasFixed(r("stringCross", 20), 1)} ms for 3 m`, theme.text],
      ]
    : [["v = √(T/μ)", theme.secant], ["λ = v/f", theme.curve]];
  lines.forEach(([text, ink], i) => words(v, text, compact ? 14 : way.x - 16, (compact ? 172 : 212) + 22 * i, ink, "left", i < 1));
  if (!compact) words(v, `now ${gasFixed(ms, 1)} ms`, way.x - 16, 290, theme.muted);

  const plane = drawGraph(v, chart, [0, WAVE_AXES.tension], [0, WAVE_AXES.speed], { x: [0, 40, 80, 120, 160], y: [0, 100, 200, 300, 400], up: "speed v, m/s", across: "tension T, N" });
  const curve = (grams: number) => curveOf(plane, (x) => stringSpeed(x, grams));
  for (const grams of [WAVE_LIMITS.stringMu[0], WAVE_LIMITS.stringMu[1]]) {
    if (Math.abs(grams - mu) > 0.6) trace(v, curve(grams), theme.muted, 1.25, { dash: [5, 4] });
  }
  trace(v, curve(mu), theme.secant, 2.5);
  const [x, y] = plane.toPx(T, speed);
  line(v, x, y, x, chart.y + chart.height, theme.muted, 1, [3, 4]);
  line(v, chart.x, y, x, y, theme.muted, 1, [3, 4]);
  for (const grams of WAVE_LIMITS.stringMu) {
    const [nx, ny] = plane.toPx(112, stringSpeed(112, grams));
    const row = ny + (grams === 1 ? -16 : 15);
    block(v, nx - 20, row - 8, 40, 16, theme.background);
    words(v, `${grams} g/m`, nx, row, theme.muted, "center");
  }
  disc(v, x, y, 5.5, theme.text);

  caption(v, "4 times the tension: twice the speed. f plays no part", 1);
  caption(v, `${slowed("stringT")} times slower. x to scale, swing and width not`, 0, theme.muted);
}

// ── The speed of sound ──────────────────────────────────────────────────────

function drawAir(v: FlowView, { chart, way, compact }: WaveLayout) {
  const { theme, r, numbers } = v;
  const [celsius, P, rho, laplace, newton, t] = [r("airTemp", 20), r("airPressure", 100), r("airRho", 1.19), r("airV", 343), r("airNewton", 290), r("airT")];
  title(v, "The speed of sound in air: Newton and Laplace");

  // A clap, and where its sound is by each formula.
  const [left, wide] = [compact ? 24 : 34, compact ? v.width - 52 : 390];
  const rows = [
    { name: "Laplace", speed: laplace, ink: theme.curve, y: 66 },
    { name: "Newton", speed: newton, ink: theme.secant, y: 104 },
  ];
  for (const { name, speed, ink, y } of rows) {
    const gone = Math.min(1, (speed * t) / CLAP_WAY);
    line(v, left, y, left + wide, y, theme.grid, 7);
    line(v, left, y, left + gone * wide, y, ink, 4);
    disc(v, left + gone * wide, y, 6, ink);
    words(v, name, left, y - 16, ink, "left", true);
    if (numbers) words(v, `1 km in ${gasFixed(CLAP_WAY / speed, 2)} s`, left + wide, y - 16, ink, "right");
  }
  line(v, left, 118, left + wide, 118, theme.axis, 1.25);
  for (const share of [0, 0.5, 1]) {
    line(v, left + share * wide, 118, left + share * wide, 123, theme.muted, 1.25);
    words(v, ["0", "500 m", "1 km"][2 * share]!, left + share * wide, 134, theme.muted, ["left", "center", "right"][2 * share] as CanvasTextAlign);
  }

  // P and ρ grow together.
  const bars = [
    { name: "P", value: `${flowPlain(P)} kPa`, share: P / 150, ink: theme.sine },
    { name: "ρ", value: `${gasFixed(rho, 3)} kg/m³`, share: rho / 2.1, ink: theme.angle },
  ];
  const [bx, long, top] = compact ? [40, v.width - 172, 166] : [54, 250, 178];
  bars.forEach(({ name, value, share, ink }, i) => {
    const y = top + 26 * i;
    words(v, name, bx - 10, y, ink, "right", true);
    block(v, bx, y - 7, long, 14, theme.grid);
    block(v, bx, y - 7, long * share, 14, ink, 0.85);
    if (numbers) words(v, value, bx + long + 10, y, ink);
  });
  if (compact) words(v, "P/ρ depends only on the temperature", bx, top + 52, theme.text);
  else {
    words(v, "Twice the pressure is twice the density: P/ρ, and so v,", 34, 236, theme.text);
    words(v, "depends only on the temperature", 34, 255, theme.text);
    if (numbers) {
      words(v, `Laplace: √(1.4 P/ρ) = ${gasFixed(laplace, 1)} m/s`, 34, 286, theme.curve, "left", true);
      words(v, `Newton: √(P/ρ) = ${gasFixed(newton, 1)} m/s`, 34, 308, theme.secant, "left", true);
    }
  }

  const plane = drawGraph(v, chart, WAVE_AXES.celsius, WAVE_AXES.sound, { x: [-20, 0, 20, 40], y: [260, 280, 300, 320, 340, 360], up: "speed of sound, m/s", across: "temperature, °C" });
  trace(v, curveOf(plane, (c) => soundSpeed(c)), theme.curve, 2.5);
  trace(v, curveOf(plane, (c) => soundSpeed(c, 1)), theme.secant, 2.5, { dash: [7, 4] });
  for (const [c, speed] of SOUND_MEASURED) disc(v, ...plane.toPx(c, speed), 7, theme.text, { ring: 2 });
  const [x] = plane.toPx(celsius, 0);
  line(v, x, chart.y, x, chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, ...plane.toPx(celsius, laplace), 4.5, theme.curve);
  disc(v, ...plane.toPx(celsius, newton), 4.5, theme.secant);
  const [, midway] = plane.toPx(0, 311);
  block(v, chart.x + chart.width - 98, midway - 8, 98, 16, theme.background);
  words(v, "rings: measured", chart.x + chart.width - 6, midway, theme.text, "right");

  if (compact && numbers) caption(v, `Laplace ${gasFixed(laplace, 1)} m/s, Newton ${gasFixed(newton, 1)} m/s`, 2);
  caption(v, `Newton is ${gasFixed(r("airShort", 15.5), 1)}% too slow: he left out γ = 1.4`, 1);
  caption(v, compact ? "The clap: real time. The v axis starts at 260 m/s" : "The clap runs in real time. The axis of v starts at 260 m/s, not at 0", 0, theme.muted);
}

// ── A pulse at the end ──────────────────────────────────────────────────────

/** The picture goes on behind the end of the string by half its length. */
const BEYOND = 1.5 * WAVE_SPAN;

function drawReflect(v: FlowView, { chart, compact }: WaveLayout) {
  const { ctx, theme, r, numbers } = v;
  const end = REFLECT_ENDS[r("reflectEnd")] ?? "fixed";
  const [height, ms, ratio] = [r("reflectAmp", 6), r("reflectT"), r("reflectRatio", -1)];
  const joint = end === "heavy" || end === "light";
  title(v, { fixed: "A pulse meets a fixed end", free: "A pulse meets a free end", heavy: "A pulse meets a heavier string", light: "A pulse meets a lighter string" }[end]);
  const [left, wide] = [compact ? 10 : 20, v.width - (compact ? 20 : 40)];
  const [scale, mid, per] = [wide / BEYOND, 128, 4.6];
  const place = (x: number, y: number): Point => [left + x * scale, mid - y * per * height];
  const stop = left + WAVE_SPAN * scale;
  const path = (f: (x: number) => number, from: number, to: number) => Array.from({ length: 301 }, (_, i) => from + ((to - from) * i) / 300).map((x) => place(x, f(x)));
  const parts = (x: number) => pulseParts(end, x, ms);

  line(v, left, mid, left + wide, mid, theme.grid, 1);
  if (!joint) block(v, stop + 1, 46, left + wide - stop - 1, 164, theme.grid);
  // The two parts, also behind the end, where they are only imagined.
  const reach = joint ? WAVE_SPAN : BEYOND;
  trace(v, path((x) => parts(x).out, 0, reach), theme.curve, 1.5, { dash: [5, 4] });
  trace(v, path((x) => parts(x).back, 0, reach), theme.secant, 1.5, { dash: [5, 4] });
  trace(v, path((x) => parts(x).out + parts(x).back, 0, WAVE_SPAN), theme.sine, end === "light" ? 4.5 : 3);
  if (joint) trace(v, path((x) => parts(x).on, WAVE_SPAN, BEYOND), theme.angle, end === "heavy" ? 6 : 2);

  const y = r("reflectY") * per;
  if (end === "fixed") {
    wall(v, stop, 60, 196, 1);
    disc(v, stop, mid, 4.5, theme.text);
  } else if (end === "free") {
    line(v, stop, 32, stop, 208, theme.neutral, 3);
    disc(v, stop, mid - y, 7, theme.angle, { ring: 3 });
  } else disc(v, stop, mid - y, 4.5, theme.text);
  const behind = { fixed: "behind the wall", free: "behind the rod", heavy: "4 times μ, half v", light: "a quarter of μ, twice v" }[end];
  words(v, behind, (stop + left + wide) / 2, 202, joint ? theme.angle : theme.muted, "center");

  // Which way each part goes.
  const lap = 100;
  const peak = ms - 8;
  const goes = (x: number, dir: 1 | -1, up: boolean, ink: string, name: string) => {
    if (x < 0.12 || x > BEYOND - 0.12) return;
    const [px] = place(x, 0);
    const row = up ? 34 : 182;
    arrow(ctx, clamp(px - 16 * dir, 6, v.width - 6), row, clamp(px + 16 * dir, 6, v.width - 6), row, { color: ink, width: 2.5, head: 8 });
    const right = px + 24 + name.length * 7 < v.width;
    words(v, name, right ? px + 24 : px - 24, row, ink, right ? "left" : "right", true);
  };
  if (peak < lap - 14) goes((peak * 30) / 1000, 1, true, theme.curve, "on its way");
  if (peak > lap + 14) goes(6 - (peak * 30) / 1000, -1, ratio > 0, theme.secant, "back");
  if (joint && peak > lap + 14) goes(WAVE_SPAN + ((peak - lap) * (end === "heavy" ? 15 : 60)) / 1000, 1, ratio < 0, theme.angle, "goes on");

  const plane = drawGraph(v, chart, [0, WAVE_ENDS.reflectT], [-WAVE_AXES.end, WAVE_AXES.end], { x: [0, 50, 100, 150, 200], y: [-10, 0, 10], up: joint ? "displacement at the joint, mm" : "displacement at that end, mm", across: "time t, ms" });
  trace(v, curveOf(plane, (t) => height * (pulseParts(end, WAVE_SPAN, t).out + pulseParts(end, WAVE_SPAN, t).back), 0, WAVE_ENDS.reflectT, 400), theme.sine, 2.25);
  const [tx, ty] = plane.toPx(ms, r("reflectY"));
  line(v, tx, chart.y, tx, chart.y + chart.height, theme.muted, 1, [3, 4]);
  disc(v, tx, ty, 4.5, theme.text);

    const text = joint
    ? `Back: 1/3 of the height, ${ratio < 0 ? "upside down" : "upright"}. On: ${end === "heavy" ? "2/3" : "4/3"} of it`
    : end === "fixed"
      ? "Back upside down: phase change π. The end stays still"
      : `Back upright, no phase change. The end moves ${numbers ? `${gasFixed(2 * height)} mm` : "twice as far"}`;
  if (compact) {
    caption(v, text, 2);
    caption(v, "Dashed: the two parts. Their sum is the string", 1);
  } else caption(v, `${text}. Dashed: the two parts whose sum is the string`, 1);
  caption(v, `${slowed("reflectT")} times slower. x to scale, heights far too large`, 0, theme.muted);
}

// ── Two waves added ─────────────────────────────────────────────────────────

function drawSuper(v: FlowView, { chart, compact }: WaveLayout) {
  const { ctx, theme, r, numbers } = v;
  const [a1, a2, phi, amp, lead, ms] = [r("superA1", 4), r("superA2", 4), r("superPhi", 1.57), r("superAmp", 5.66), r("superLead", 0.785), r("superT")];
  title(v, "Two waves of the same frequency, added");
  const k = (2 * Math.PI) / SUPER_LAMBDA;
  const angle = (x: number) => wavePhase(k, 2 * Math.PI * SUPER_F, 0, 1, x, ms);
  const top: Rect = { ...chart, y: 60, height: 90 };
  const each = drawGraph(v, top, [0, WAVE_SPAN], [-5.5, 5.5], { x: AT_X, y: [-5, 0, 5], up: "" });
  words(v, "y₁", top.x, top.y - 12, theme.curve, "left", true);
  words(v, "and", top.x + 19, top.y - 12, theme.muted);
  words(v, "y₂, mm", top.x + 44, top.y - 12, theme.secant, "left", true);
  const both = drawGraph(v, chart, [0, WAVE_SPAN], [-WAVE_AXES.sum, WAVE_AXES.sum], { x: AT_X, y: [-10, -5, 0, 5, 10], up: "y₁ + y₂, mm", across: "place x, m", ink: theme.sine });
  trace(v, curveOf(each, (x) => a1 * Math.sin(angle(x))), theme.curve, 2.25);
  trace(v, curveOf(each, (x) => a2 * Math.sin(angle(x) + phi)), theme.secant, 2.25, { dash: [7, 4] });
  trace(v, curveOf(both, (x) => a1 * Math.sin(angle(x)) + a2 * Math.sin(angle(x) + phi)), theme.sine, 2.75);
  const [y1, y2, y] = [r("superY1"), r("superY2"), r("superY")];
  const [px] = each.toPx(SUPER_AT, 0);
  line(v, px, top.y, px, chart.y + chart.height, theme.angle, 1, [3, 4]);
  disc(v, px, each.toPx(0, y1)[1], 4.5, theme.curve);
  disc(v, px, each.toPx(0, y2)[1], 4.5, theme.secant);
  disc(v, px, both.toPx(0, y)[1], 5, theme.sine);
  if (numbers) {
    // The second is written as what is left, so that the rounded numbers add up.
    const [one, sum] = [Number(y1.toFixed(1)), Number(y.toFixed(1))];
    words(v, `at x = 1 m: ${gasFixed(one, 1)} + (${gasFixed(sum - one, 1)}) = ${gasFixed(sum, 1)} mm`, chart.x, chart.y + chart.height + 48, theme.angle, "left", true);
  }

  // The amplitudes as arrows, tip to tail, at the angle φ.
  const per = compact ? 17 : 18;
  const [ox, oy] = compact ? [122, 492] : [566, 206];
  const tip = (a: number, from: Point, turn: number): Point => [from[0] + a * per * Math.cos(turn), from[1] - a * per * Math.sin(turn)];
  const one = tip(a1, [ox, oy], 0);
  const two = tip(a2, one, phi);
  words(v, "The amplitudes, tip to tail", compact ? 14 : 500, compact ? 392 : 48, theme.text, "left", true);
  line(v, one[0], one[1], one[0] + 34, one[1], theme.muted, 1, [3, 4]);
  if (Math.abs(phi) > 0.05) {
    const arc = Array.from({ length: 41 }, (_, i): Point => tip(24 / per, one, (phi * i) / 40));
    trace(v, arc, theme.angle, 2);
    words(v, "φ", ...tip(36 / per, one, Math.abs(phi) > 0.7 ? phi / 2 : -0.5 * Math.sign(phi)), theme.angle, "center", true);
  }
  arrow(ctx, ox, oy, ...one, { color: theme.curve, width: 3, head: 10 });
  arrow(ctx, ...one, ...two, { color: theme.secant, width: 3, head: 10 });
  if (amp > 0.05) arrow(ctx, ox, oy, ...two, { color: theme.sine, width: 4, head: 11 });
  disc(v, ox, oy, 3, theme.text);
  if (numbers) {
    const x = compact ? 14 : 500;
    const row = compact ? 596 : 330;
    words(v, `amplitude of the sum: A = ${gasFixed(amp, 2)} mm`, x, row, theme.sine, "left", true);
    if (!compact) words(v, `φ = ${gasFixed(phi, 2)} rad${amp < 0.05 ? "" : Math.abs(lead) < 0.005 ? "; the sum is in step with y₁" : `; the sum is ${gasFixed(Math.abs(lead), 2)} rad ${lead < 0 ? "behind" : "ahead of"} y₁`}`, x, row + 20, theme.text);
  }
  const [most, least] = [a1 + a2, Math.abs(a1 - a2)];
  caption(
    v,
    amp > 0.99 * most ? "In step: the amplitudes add. Constructive" : amp < least + 0.01 * most ? (least < 0.05 ? "Opposite and equal: they cancel. Destructive" : "Opposite: what is left is the difference") : `In between: ${flowPlain(least)} mm if opposite, ${flowPlain(most)} mm if in step`,
    1,
  );
  caption(v, `${slowed("superT")} times slower. Both waves run to the right`, 0, theme.muted);
}

export const waveRenderer: SimulationRenderer<WaveLayout> = {
  id: "wave",
  layout: (width, _graphs, layers) => computeWaveLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ travel: drawTravel, string: drawString, air: drawAir, reflect: drawReflect, superpose: drawSuper })[layout.scene](view, layout);
  },

  /** A press chooses the marked particle in the picture of the wave, or the moment, the tension or the temperature on a graph. */
  pick({ scene, chart, way, compact }, x, y, locked) {
    if (scene === "superpose") return null;
    const [variable, domain, limits, digits] = {
      travel: ["travelT", [0, WAVE_ENDS.travelT], [0, WAVE_ENDS.travelT], 1],
      string: ["stringTension", [0, WAVE_AXES.tension], WAVE_LIMITS.stringTension, 0],
      air: ["airTemp", WAVE_AXES.celsius, WAVE_LIMITS.airTemp, 0],
      reflect: ["reflectT", [0, WAVE_ENDS.reflectT], [0, WAVE_ENDS.reflectT], 0],
    }[scene] as [string, readonly [number, number], readonly [number, number], number];
    const plane = createPlane(chart, domain, [0, 1]);
    const value = (at: number, [lo, hi]: readonly [number, number], d: number) => clamp(Number(at.toFixed(d)), lo, hi);
    if (scene === "travel" && locked !== "chart") {
      const line = createPlane({ ...way, height: (compact ? 284 : 302) - way.y }, [0, WAVE_SPAN], [0, 1]);
      if (locked === "way" || (!locked && line.contains(x, y, 4))) return { writes: [{ variable: "travelPlace", value: value(line.fromPx(x, y)[0], WAVE_LIMITS.travelPlace, 1) }], region: "way", press: "sweep" };
    }
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    return { writes: [{ variable, value: value(plane.fromPx(x, y)[0], limits, digits) }], region: "chart", press: "sweep" };
  },
};
