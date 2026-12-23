// Ported from Lumen simulation-renderer (wavemotion/renderer.ts: standing, tube, beats, doppler). Centum:
// - Lengths are to scale: a short string is drawn short. Lumen drew every string and pipe over the whole width.
// - The two running waves that make the standing wave are drawn under it, and the air in a pipe is drawn as particles.
// - A ladder of harmonics shows which are missing. Lumen only numbered the modes.
// - Tube and loudness curve share one scale of height, so the water level can be read on both.
// - The beats are drawn with their true frequencies: one second as a whole, and 20 ms of it. Lumen drew 24 oscillations a second.
// - Source, listener and crests are to scale and at their true places, and the crests that arrive are counted on a time line.
//   In Lumen source and listener stood still, and the crests had one fixed distance for every frequency.
/** Standing waves, resonance, beats and the Doppler effect, one scene for each layer. Numbers are written only with the labels layer. */

import {
  DOP_LISTENER,
  DOP_SOURCE,
  DOP_VIEW,
  dopplerArrival,
  SOUND_ENDS,
  SOUND_LIMITS,
  SOUND_RATES,
  SOUND_ROOM,
  STAND_SHOWN,
  STAND_SYSTEMS,
  standK,
  standPoints,
  standShape,
  tubeLoudness,
} from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { gasFixed } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";
import { createPlane } from "../shared/plane";
import { curveOf, drawGraph, wall } from "../spring/parts";
import type { SimulationRenderer } from "../types";

export type SoundScene = "standing" | "tube" | "beats" | "doppler";
const SCENES: readonly SoundScene[] = ["standing", "tube", "beats", "doppler"];

export interface SoundLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: SoundScene;
  /** The graph of the scene that a press reads; in `doppler` the time line. */
  chart: Rect;
}

export function computeSoundLayout(width: number, layers: ReadonlySet<string> = new Set()): SoundLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "standing";
  const height = { standing: [430, 452], tube: [442, 500], beats: [424, 520], doppler: [384, 418] }[scene][compact ? 1 : 0]!;
  const chart = {
    standing: { x: compact ? 34 : 50, y: 176, width: width - (compact ? 50 : 70), height: 92 },
    tube: compact ? { x: 136, y: 76, width: width - 152, height: 252 } : { x: 226, y: 76, width: 250, height: 278 },
    beats: { x: compact ? 34 : 50, y: 54, width: width - (compact ? 90 : 130), height: 84 },
    doppler: { x: compact ? 14 : 110, y: compact ? 246 : 230, width: width - (compact ? 28 : 130), height: compact ? 78 : 66 },
  }[scene];
  return { width, height, compact, scene, chart };
}

/** Ends of the axes: m, cm, and ms of the piece of the beats that is shown large. */
export const SOUND_AXES = { along: 1.2, depth: 105, piece: 20 } as const;
const slower = (id: keyof typeof SOUND_RATES) => (id === "beatT" ? 1 : 1000) / SOUND_RATES[id];
export const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n > 3 ? 0 : n]}`;

// ── Standing waves ──────────────────────────────────────────────────────────

function drawStanding(v: FlowView, { chart, compact }: SoundLayout) {
  const { theme, r, numbers } = v;
  const system = STAND_SYSTEMS[r("standSystem")] ?? "string";
  const [n, L, speed, harmonic, f, lambda] = [r("standN", 2), r("standL", 0.6), r("standSpeed", 240), r("standHarm", 2), r("standF", 400), r("standLambda", 0.6)];
  const pipe = system !== "string";
  title(v, { string: "A string fixed at both ends", open: "A pipe open at both ends", closed: "A pipe closed at one end" }[system]);
  const turn = (2 * Math.PI * v.clock) / STAND_SHOWN;
  const beat = Math.cos(turn);
  const scale = chart.width / SOUND_AXES.along;
  const [left, long, mid, half] = [chart.x, L * scale, 88, 32];
  const shape = (x: number) => standShape(system, n, L, x);
  const { nodes, antinodes } = standPoints(system, n);

  if (pipe) {
    const shift = Math.min(0.5 / standK(system, n, L), 0.035);
    const [rows, count] = [6, Math.round(long / 7)];
    for (let row = 0; row < rows; row++) for (let i = 0; i < count; i++) {
      const x = ((i + (((row * 0.4) % 1) + 0.1)) * L) / count;
      disc(v, left + (x + shift * shape(x) * beat) * scale, mid - half + 7 + (row * (2 * half - 14)) / (rows - 1), 1.5, theme.sine);
    }
    for (const y of [mid - half, mid + half]) line(v, left, y, left + long, y, theme.neutral, 3);
    if (system === "closed") line(v, left, mid - half - 1.5, left, mid + half + 1.5, theme.neutral, 6);
    words(v, system === "closed" ? "closed" : "open", left, mid - half - 13, theme.muted, "left");
    words(v, "open", left + long, mid - half - 13, theme.muted, "right");
  } else {
    const path = (share: number) => Array.from({ length: 241 }, (_, i): Point => [left + (long * i) / 240, mid - share * 26 * shape((L * i) / 240)]);
    for (const share of [1, -1]) trace(v, path(share), theme.muted, 1, { dash: [3, 4] });
    trace(v, path(beat), theme.sine, 3);
    wall(v, left, mid - 20, mid + 20);
    wall(v, left + long, mid - 20, mid + 20, 1);
  }
  if (numbers) {
    const text = `L = ${flowPlain(L)} m`;
    const gap = pipe ? 0.035 * scale + 9 : 14;
    const fits = left + long + gap + 10 + 7 * text.length < v.width;
    words(v, text, fits ? left + long + gap : left + long / 2, fits ? mid : mid - half - 13, theme.text, fits ? "left" : "center", true);
  }

  const plane = drawGraph(v, chart, [0, SOUND_AXES.along], [-1.15, 1.15], { x: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], y: [-1, 0, 1], up: compact ? "displacement, share of the greatest" : "displacement, as a share of the greatest", across: "place x, m" });
  const go = system === "open" ? Math.cos : Math.sin;
  const k = standK(system, n, L);
  for (const side of [1, -1]) trace(v, curveOf(plane, (x) => side * shape(x), 0, L), theme.muted, 1, { dash: [3, 4] });
  trace(v, curveOf(plane, (x) => 0.5 * go(k * x - turn), 0, L), theme.curve, 1.5);
  trace(v, curveOf(plane, (x) => 0.5 * go(k * x + turn), 0, L), theme.secant, 1.5, { dash: [7, 4] });
  trace(v, curveOf(plane, (x) => beat * shape(x), 0, L), theme.sine, 2.75);
  const gap = long / (nodes.length + antinodes.length - 1);
  const mark = (u: number, name: string, ink: string) => {
    const x = left + u * long;
    line(v, x, pipe ? mid + half + 2 : mid + 26, x, chart.y - 41, name === "N" ? theme.muted : theme.grid, 1, [2, 3]);
    if (gap >= 13) words(v, name, x, chart.y - 32, ink, "center", true);
    if (name === "N") disc(v, x, plane.toPx(0, 0)[1], 3.5, theme.text);
  };
  for (const u of antinodes) mark(u, "A", theme.angle);
  for (const u of nodes) mark(u, "N", theme.text);

  // Every harmonic of the fundamental, the missing ones crossed out.
  const foot = chart.y + chart.height + 62;
  words(v, "harmonics", left - (compact ? 20 : 36), foot - 6, theme.text, "left", true);
  const step = (v.width - (compact ? 28 : 40)) / 10;
  for (let h = 1; h <= 10; h++) {
    const x = (compact ? 14 : 20) + step * (h - 0.5);
    const there = system !== "closed" || h % 2 === 1;
    const y = foot + 24;
    if (h === harmonic) disc(v, x, y, 12, theme.sine, { ring: 3 });
    words(v, String(h), x, y, there ? theme.text : theme.muted, "center", there);
    if (!there) line(v, x - 8, y + 8, x + 8, y - 8, theme.secant, 2);
  }
  const text = `${ordinal(harmonic)} harmonic${n === 1 ? ", the fundamental" : `, ${ordinal(n - 1)} overtone`}`;
  caption(v, numbers ? `${text}: ${gasFixed(f)} Hz` : text, 2, theme.text);
  caption(v, numbers ? `λ = ${gasFixed(lambda, 3)} m, v = ${flowPlain(speed)} m/s; ${compact ? "" : "the thin curves are "}two running waves${compact ? " (thin)" : ", one each way"}` : "The thin curves: two running waves, one each way", 1);
  caption(v, `${STAND_SHOWN} s for one vibration${pipe ? (compact ? ". Pressure changes most at N" : ". At N the air does not move, but its pressure changes most") : ""}`, 0, theme.muted);
}

// ── The resonance tube ──────────────────────────────────────────────────────

function drawTube(v: FlowView, { chart, compact }: SoundLayout) {
  const { theme, r, numbers } = v;
  const [f, column, d, lambda, e, near] = [r("tubeF", 480), r("tubeColumn", 30), r("tubeD", 4), r("tubeLambda", 71.5), r("tubeE", 1.2), r("tubeNear")];
  const loud = r("tubeLoud", 10) / 100;
  title(v, "A tuning fork over a tube of air");
  const [cx, half] = [compact ? 62 : 120, compact ? 15 : 18];
  const per = chart.height / SOUND_AXES.depth;
  const [top, bottom] = [chart.y, chart.y + chart.height];
  const water = top + column * per;

  block(v, cx - half, water, 2 * half, bottom - water, theme.sine, 0.3);
  line(v, cx - half, water, cx + half, water, theme.sine, 2.5);
  trace(v, [[cx - half, top], [cx - half, bottom], [cx + half, bottom], [cx + half, top]], theme.neutral, 2.5);
  // The fork; its prongs swing against each other.
  const open = 7 + 1.5 * Math.sin(14 * v.clock);
  trace(v, [[cx - open, top - 38], [cx - 6, top - 20], [cx + 6, top - 20], [cx + open, top - 38]], theme.angle, 3);
  line(v, cx, top - 20, cx, top - 9, theme.angle, 3);
  words(v, numbers ? `${flowPlain(f)} Hz` : "fork", cx + 16, top - 30, theme.angle, "left", true);
  // How far the air swings: nothing at the water, most at a place e above the top.
  const swing = (depth: number) => (half - 3) * loud * Math.abs(Math.sin((2 * Math.PI * (column - depth)) / lambda));
  for (const side of [1, -1]) trace(v, Array.from({ length: 121 }, (_, i) => -e + ((column + e) * i) / 120).map((depth): Point => [cx + side * swing(depth), top + depth * per]), theme.curve, 2);
  // The length of the air, read at the water.
  const rule = cx - half - 12;
  line(v, rule, top, rule, water, theme.text, 1.5);
  for (const y of [top, water]) line(v, rule - 5, y, rule + 5, y, theme.text, 1.5);
  words(v, "L", rule - 7, (top + water) / 2, theme.text, "right", true);

  const plane = drawGraph(v, chart, [0, 1.12], [SOUND_AXES.depth, 0], { x: [], y: [0, 20, 40, 60, 80, 100], up: "length of the air column, cm", across: "loudness" });
  const curve = Array.from({ length: 401 }, (_, i) => 3 + ((SOUND_AXES.depth - 3) * i) / 400).map((depth) => plane.toPx(tubeLoudness(depth, lambda, e), depth));
  trace(v, curve, theme.secant, 2.25);
  line(v, cx + half + 4, water, chart.x - 28, water, theme.muted, 1, [3, 4]);
  line(v, chart.x, water, chart.x + chart.width, water, theme.muted, 1, [3, 4]);
  disc(v, ...plane.toPx(loud, column), 5.5, theme.text);
  if (numbers) [["l₁", r("tubeFirst", 16.7)], ["l₂", r("tubeSecond", 52.4)]].forEach(([name, at]) => words(v, `${name} = ${gasFixed(at as number, 1)} cm`, chart.x + chart.width - 2, plane.toPx(0, at as number)[1] + (column > (at as number) - 1 && column < (at as number) + 9 ? -14 : 14), theme.secant, "right", true));

  if (numbers && !compact) {
    const [x, l1, l2] = [506, r("tubeFirst", 16.7), r("tubeSecond", 52.4)];
    const rows: [string, string, boolean][] = [
      ["The two lengths differ by λ/2:", theme.text, false],
      [`v = 2f(l₂ − l₁) = 2 × ${flowPlain(f)} × ${((l2 - l1) / 100).toFixed(3)}`, theme.curve, true],
      [`v = ${gasFixed(r("tubeSpeed", 343), 1)} m/s`, theme.curve, true],
      [`by the thermometer: ${gasFixed(r("tubeTrue", 343), 1)} m/s`, theme.text, false],
      ["With the first length alone, e left out:", theme.text, false],
      [`4f l₁ = ${gasFixed(r("tubeNaive", 320), 1)} m/s, too small`, theme.secant, true],
      ["The end correction, from the readings:", theme.text, false],
      [`(l₂ − 3l₁)/2 = ${gasFixed(r("tubeFound", 1.2), 2)} cm; 0.3d = ${gasFixed(e, 2)} cm`, theme.angle, true],
    ];
    rows.forEach(([text, ink, strong], i) => words(v, text, x, 96 + 24 * i + 12 * (Number(i > 3) + Number(i > 5)), ink, "left", strong));
  } else if (numbers) {
    caption(v, `v = 2f(l₂ − l₁) = ${gasFixed(r("tubeSpeed", 343), 1)} m/s; true: ${gasFixed(r("tubeTrue", 343), 1)} m/s`, 4, theme.curve);
    caption(v, `4f l₁ = ${gasFixed(r("tubeNaive", 320), 1)} m/s: too small, e is left out`, 3, theme.secant);
    caption(v, `e = (l₂ − 3l₁)/2 = ${gasFixed(r("tubeFound", 1.2), 2)} cm; 0.3d = ${gasFixed(e, 2)} cm`, 2, theme.angle);
  }
  caption(v, near ? `Loud: the ${ordinal(near)} resonance` : loud < 0.2 ? "Quiet: this length does not fit the note" : "Near a resonance: the sound swells", 1);
  caption(v, `Lengths to scale; the ${flowPlain(d)} cm wide tube is drawn ${compact ? "wider" : "wider. How sharp the peaks are is chosen, not measured"}`, 0, theme.muted);
}

// ── Beats ───────────────────────────────────────────────────────────────────

function drawBeats(v: FlowView, { chart, compact, width }: SoundLayout) {
  const { theme, r, numbers } = v;
  const [f1, f2, beat, mean, t, now] = [r("beatF1", 250), r("beatF2", 253), r("beatFreq", 3), r("beatMean", 251.5), r("beatT"), r("beatNow", 100) / 100];
  title(v, beat > 0 ? "Two notes that are almost the same" : "Two equal notes: no beats");
  const plane = drawGraph(v, chart, [0, 1], [-2.3, 2.3], { x: [0, 0.25, 0.5, 0.75, 1], y: [-2, 0, 2], up: "both together for 1 s", across: "time t, s", ink: theme.sine });
  const edge = (s: number) => 2 * Math.abs(Math.cos(Math.PI * beat * s));
  const upper = curveOf(plane, edge, 0, 1, 480);
  const lower = curveOf(plane, (s) => -edge(s), 0, 1, 480);
  trace(v, [...upper, ...lower.slice().reverse()], null, 1, { fill: theme.sine, alpha: 0.35 });
  for (const side of [upper, lower]) trace(v, side, theme.sine, 1.5);
  const [x] = plane.toPx(t, 0);
  line(v, x, chart.y, x, chart.y + chart.height, theme.text, 2);
  // How loud it is now.
  const meter = width - (compact ? 40 : 60);
  block(v, meter, chart.y, 18, chart.height, theme.grid);
  block(v, meter, chart.y + chart.height * (1 - now), 18, chart.height * now, theme.angle, 0.9);
  words(v, "loud", meter + 9, chart.y - 12, theme.angle, "center", true);

  // 20 ms from the moment chosen; the piece starts at a whole number of mean periods, so that it does not flicker.
  const start = Math.round(t * mean) / mean;
  const wide = compact ? width - 50 : (width - 126) / 2;
  const one: Rect = { x: chart.x, y: compact ? 214 : 222, width: wide, height: 72 };
  const two: Rect = compact ? { ...one, y: 324 } : { ...one, x: one.x + wide + 60 };
  const piece = [0, SOUND_AXES.piece] as const;
  const ticks = { x: [0, 5, 10, 15, 20], y: [-1, 0, 1], up: "" };
  const wave = (f: number, ms: number) => Math.cos(2 * Math.PI * f * (start + ms / 1000));
  const each = drawGraph(v, one, piece, [-1.2, 1.2], { ...ticks, ...(compact ? {} : { across: "ms after now" }) });
  words(v, numbers ? `f₁ = ${flowPlain(f1)} Hz` : "f₁", one.x, one.y - 12, theme.curve, "left", true);
  words(v, numbers ? `f₂ = ${flowPlain(f2)} Hz (dashed)` : "f₂ (dashed)", one.x + (numbers ? 92 : 24), one.y - 12, theme.secant, "left", true);
  trace(v, curveOf(each, (ms) => wave(f1, ms)), theme.curve, 2);
  trace(v, curveOf(each, (ms) => wave(f2, ms)), theme.secant, 2, { dash: [6, 4] });
  const both = drawGraph(v, two, piece, [-2.3, 2.3], { ...ticks, y: [-2, 0, 2], up: "both together", across: "ms after now", ink: theme.sine });
  trace(v, curveOf(both, (ms) => wave(f1, ms) + wave(f2, ms)), theme.sine, 2.5);
  // The piece on the axis of the whole second.
  block(v, x, chart.y + chart.height - 5, Math.min(0.02 * plane.sx, chart.x + chart.width - x), 5, theme.text);

  if (numbers) {
    caption(v, `beats: |${flowPlain(f1)} − ${flowPlain(f2)}| = ${flowPlain(beat)} a second${beat > 0 ? `, one every ${gasFixed(1 / beat, 2)} s` : ""}`, 3, theme.text);
    caption(v, `the note you hear: the mean, ${flowPlain(mean)} Hz`, 2);
  }
  caption(v, now > 0.85 ? "In step now: loud" : now < 0.15 ? "Opposite now: almost silent" : "Between loud and silent", 1, theme.angle);
  caption(v, `${slower("beatT")} times slower. The band is about ${gasFixed(mean)} swings${compact ? "" : ", too close together to draw"}`, 0, theme.muted);
}

// ── The Doppler effect ──────────────────────────────────────────────────────

function drawDoppler(v: FlowView, { chart, compact, width }: SoundLayout) {
  const { ctx, theme, r, numbers } = v;
  const [f, vs, vo, ms, heard] = [r("dopF", 600), r("dopVs", 40), r("dopVo"), r("dopT"), r("dopHeard", 679)];
  title(v, "A moving source, a moving listener");
  const [left, wide, top, tall] = [compact ? 10 : 20, width - (compact ? 20 : 40), 32, compact ? 152 : 160];
  const scale = wide / DOP_VIEW;
  const mid = top + tall / 2;
  const sourceAt = (t: number) => DOP_SOURCE + (vs * t) / 1000;
  const [sx, ox] = [left + sourceAt(ms) * scale, left + (DOP_LISTENER - (vo * ms) / 1000) * scale];
  const period = 1000 / f;

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, wide, tall);
  ctx.clip();
  for (let n = Math.floor(ms / period + 1e-9); ; n--) {
    const sent = n * period;
    const radius = (SOUND_ROOM * (ms - sent)) / 1000;
    if (radius > DOP_VIEW) break;
    if (radius > 0.01) disc(v, left + sourceAt(sent) * scale, mid, radius * scale, n % 5 === 0 ? theme.text : theme.sine, { ring: n % 5 === 0 ? 2 : 1.25 });
  }
  ctx.restore();
  disc(v, sx, mid, 13, theme.background);
  disc(v, sx, mid, 9, theme.secant);
  disc(v, ox, mid, 13, theme.background);
  disc(v, ox, mid, 9, theme.angle);
  const speed = (x: number, value: number, dir: 1 | -1, ink: string, row: number) => {
    if (Math.abs(value) < 0.5) return;
    const long = value * dir * (compact ? 0.24 : 0.6);
    block(v, Math.min(x, x + long) - 3, row - 6, Math.abs(long) + 6, 12, theme.background, 0.85);
    arrow(ctx, x, row, x + long, row, { color: ink, width: 3, head: 9 });
  };
  speed(sx, vs, 1, theme.secant, mid + 23);
  speed(ox, vo, -1, theme.angle, mid - 23);
  const row = top + tall + 14;
  words(v, numbers ? `source ${gasFixed(vs)} m/s` : "source", left, row, theme.secant, "left", true);
  words(v, numbers ? `listener ${gasFixed(vo)} m/s` : "listener", left + wide, row, theme.angle, "right", true);
  if (!compact) words(v, "+ means towards the other", width / 2, row, theme.muted, "center");

  // Crests as they leave and as they arrive, on one time axis.
  const plane = createPlane(chart, [0, SOUND_ENDS.dopT], [0, 1]);
  const lines = [
    { name: "sent", y: chart.y + (compact ? 14 : 12), ink: theme.secant, at: (n: number) => n * period },
    { name: compact ? "arriving at the listener" : "arriving", y: chart.y + (compact ? 56 : 46), ink: theme.angle, at: (n: number) => dopplerArrival(n * period, vs, vo) },
  ];
  const foot = chart.y + chart.height;
  const [now] = plane.toPx(ms, 0);
  line(v, now, chart.y - (compact ? 0 : 4), now, foot, theme.text, 1.25, [4, 3]);
  for (const { name, y, ink, at } of lines) {
    if (compact) {
      block(v, chart.x, y - 25, name.length * 6.4 + 4, 15, theme.background);
      words(v, name, chart.x, y - 17, ink, "left", true);
    } else words(v, name, chart.x - 12, y, ink, "right", true);
    line(v, chart.x, y, chart.x + chart.width, y, theme.grid, 1.5);
    for (let n = -60; n <= 60; n++) {
      const t = at(n);
      if (t < 0 || t > SOUND_ENDS.dopT) continue;
      const [x] = plane.toPx(t, 0);
      const done = t <= ms + 1e-9;
      line(v, x, y - (n % 5 === 0 ? 9 : 7), x, y + (n % 5 === 0 ? 9 : 7), done ? (n % 5 === 0 ? theme.text : ink) : theme.muted, done ? 3 : 1);
    }
  }
  line(v, chart.x, foot, chart.x + chart.width, foot, theme.axis, 1.25);
  for (const t of [0, 4, 8, 12, 16]) {
    const [x] = plane.toPx(t, 0);
    line(v, x, foot, x, foot + 5, theme.muted, 1.25);
    words(v, t === 16 ? "16 ms" : String(t), x, foot + 15, theme.muted, t === 0 ? "left" : t === 16 ? "right" : "center");
  }

  if (numbers) {
    const sum = (a: number, b: number, sign: string) => `${a} ${b * (sign === "+" ? 1 : -1) < 0 ? "−" : "+"} ${flowPlain(Math.abs(b))}`;
    caption(v, `f′ = ${flowPlain(f)} × (${sum(SOUND_ROOM, vo, "+")})/(${sum(SOUND_ROOM, vs, "−")}) = ${gasFixed(heard, 1)} Hz`, 2, theme.text);
  }
  const shift = heard - f;
  caption(v, Math.abs(shift) < 0.05 ? "They arrive as often as they are sent: the same note" : shift > 0 ? "They arrive more often than they are sent: higher" : "They arrive less often than they are sent: lower", 1);
  caption(v, compact ? `To scale, ${slower("dopT")} times slower. + : towards the other` : `Places and speeds to scale, ${slower("dopT")} times slower; ${DOP_VIEW} m in view. Every fifth crest is dark`, 0, theme.muted);
}

export const soundRenderer: SimulationRenderer<SoundLayout> = {
  id: "sound",
  layout: (width, _graphs, layers) => computeSoundLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ standing: drawStanding, tube: drawTube, beats: drawBeats, doppler: drawDoppler })[layout.scene](view, layout);
  },

  /** A press sets the water level, or the moment on a graph against time. */
  pick({ scene, chart }, x, y, locked) {
    if (scene === "standing") return null;
    if (scene === "tube") {
      const area = { ...chart, x: 0, width: chart.x + chart.width };
      const plane = createPlane(area, [0, 1], [SOUND_AXES.depth, 0]);
      if (locked !== "chart" && (locked || !plane.contains(x, y, 6))) return null;
      return { writes: [{ variable: "tubeColumn", value: clamp(Number(plane.fromPx(x, y)[1].toFixed(1)), ...SOUND_LIMITS.tubeColumn) }], region: "chart", press: "sweep" };
    }
    const variable = scene === "beats" ? "beatT" : "dopT";
    const plane = createPlane(chart, [0, SOUND_ENDS[variable]], [0, 1]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    return { writes: [{ variable, value: clamp(Number(plane.fromPx(x, y)[0].toFixed(scene === "beats" ? 3 : 1)), 0, SOUND_ENDS[variable]) }], region: "chart", press: "sweep" };
  },
};
