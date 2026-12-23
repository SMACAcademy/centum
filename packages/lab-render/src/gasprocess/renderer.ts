// Ported from Lumen simulation-renderer (heatengine/renderer.ts: its bodies and its processes). Centum:
// - The axes and the energy bars have one fixed scale. Lumen stretched each P–V diagram and each set of bars to its own largest
//   value, so that a small expansion looked just as big as a large one.
// - ΔU and W are laid end to end and reach as far as Q: the first law can be seen.
// - The signs of Q and W are said in words, and a slider that does nothing in a process says so.
// - Isotherm against adiabat, and slow against free expansion, are scenes of their own (compare.ts).
/** An ideal gas in a cylinder, one scene for each layer. Numbers are written only with the labels layer. */

import {
  GASPROCESS_CONTACT_END,
  GASPROCESS_HOTTEST,
  GASPROCESS_LIMITS,
  GASPROCESS_ORDER,
  GASPROCESS_START,
  GAS_R,
  gasContact,
  gasCurve,
  gasShare,
} from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { arrow, clamp, num } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";
import { drawCompare, drawFree } from "./compare";
import { type CylinderPlace, drawCylinder, drop, gasFixed, GASPROCESS_AXES, gasSum, type GasWalls, heatArrow, pvArea, pvCurve, pvPlane } from "./parts";

export type GasScene = "process" | "compare" | "contact" | "free";

export interface GasprocessLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: GasScene;
  /** The P–V diagram, or the graph of temperature. The free scene has two of its own. */
  chart: Rect;
}

const SCENES: readonly GasScene[] = ["process", "compare", "contact", "free"];

export function computeGasprocessLayout(width: number, layers: ReadonlySet<string> = new Set()): GasprocessLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "process";
  const tall = { process: [452, 642], compare: [418, 576], contact: [418, 576], free: [492, 480] }[scene][compact ? 1 : 0]!;
  const top = compact ? { process: 358, compare: 296, contact: 296, free: 0 }[scene] : 60;
  const left = compact ? 46 : 372;
  return { width, height: tall, compact, scene, chart: { x: left, y: top, width: width - left - 16, height: compact ? 160 : 240 } };
}

const NAMES = ["Isothermal", "Adiabatic", "Isobaric", "Isochoric"] as const;
const FIXED = ["temperature fixed", "no heat passes", "pressure fixed", "volume fixed"] as const;
const WALLS: readonly GasWalls[] = ["bath", "insulated", "loaded", "locked"];
const AROUND = ["in a large bath", "in thick insulation", "constant load", "piston locked"] as const;

/** Ends of the scale of the energy bars, kJ: the same for every process. */
export const GASPROCESS_BARS = [-4.5, 10.5] as const;

function drawBars(v: FlowView, left: number, right: number, y: number) {
  const { theme, r, numbers } = v;
  const [lo, hi] = GASPROCESS_BARS;
  const from = left + 88;
  const at = (joules: number) => from + ((clamp(joules / 1000, lo, hi) - lo) / (hi - lo)) * (right - from);
  // Whole joules, so that they add up here as well as in the sum below.
  const [energy, work] = [Math.round(r("energy")), Math.round(r("work"))];
  const heat = energy + work;
  const bar = (row: number, name: string, a: number, b: number, value: number, ink: string) => {
    const at0 = y + 20 * row;
    words(v, numbers ? `${name} ${gasFixed(value)} J` : name, left, at0, ink, "left", true);
    block(v, Math.min(at(a), at(b)), at0 - 6, Math.abs(at(b) - at(a)), 12, ink, 0.85);
  };
  line(v, at(0), y - 12, at(0), y + 52, theme.axis, 1.5);
  bar(0, "ΔU", 0, energy, energy, theme.cosine);
  bar(1, "W", energy, energy + work, work, theme.sine);
  bar(2, "Q", 0, heat, heat, theme.secant);
  if (Math.abs(at(heat) - at(0)) > 3) line(v, at(heat), y - 12, at(heat), y + 52, theme.muted, 1, [3, 3]);
}

function drawProcess(v: FlowView, { chart, compact, width }: GasprocessLayout) {
  const { ctx, theme, r, numbers } = v;
  const kind = clamp(Math.round(r("process")), 0, 3);
  const process = GASPROCESS_ORDER[kind]!;
  const [p1, t1, v2, t2, gamma] = [r("p1", 249), r("t1", 300), r("v2", 20), r("t2", 300), r("gamma", 5 / 3)];
  const v1 = GASPROCESS_START;
  const [heatWay, workWay] = [r("heatWay"), r("workWay")];
  const change = process === "isochoric" ? (t2 > t1 ? "heating" : t2 < t1 ? "cooling" : "process") : v2 > v1 ? "expansion" : v2 < v1 ? "compression" : "process";
  title(v, `${NAMES[kind]} ${change}: ${FIXED[kind]}`);

  // Where Play has got to.
  const share = gasShare(v.clock);
  const nowV = v1 + (v2 - v1) * share;
  const pressure = (litres: number) => (process === "isobaric" ? p1 : gasCurve(p1, process === "adiabatic" ? gamma : 1, litres));
  const nowP = process === "isochoric" ? (GAS_R * (t1 + (t2 - t1) * share)) / v1 : pressure(nowV);
  const nowT = (nowP * nowV) / GAS_R;

  // The cylinder.
  const place: CylinderPlace = { x: compact ? 34 : 44, floor: compact ? 200 : 232, wide: 84, scale: compact ? 5 : 6, most: 25 };
  const mid = place.x + place.wide / 2;
  const top = drawCylinder(v, place, nowV, WALLS[kind]!);
  const start = place.floor - v1 * place.scale;
  line(v, place.x + place.wide + 18, start, place.x + place.wide + 30, start, theme.muted, 1.5);
  words(v, "start", place.x + place.wide + 34, start, theme.muted);
  heatArrow(v, mid, place.floor + 20, heatWay);
  if (workWay !== 0) {
    const base = top - (process === "isobaric" ? 20 : 4);
    arrow(ctx, mid, workWay > 0 ? base : base - 24, mid, workWay > 0 ? base - 24 : base, { color: theme.sine, width: 4, head: 11 });
  }
  const text = place.x + place.wide + 34;
  words(v, `${AROUND[kind]!}${kind < 2 || heatWay === 0 ? "" : heatWay > 0 ? ", heated" : ", cooled"}`, text, 52, theme.text);
  words(v, "height of gas to scale", text, 71, theme.muted);
  if (numbers) {
    const [y, gap] = [place.floor - 6 * place.scale - 2, 17];
    [`P ${gasFixed(nowP)} kPa`, `V ${gasFixed(nowV, 1)} L`, `T ${gasFixed(nowT)} K`].forEach((s, i) => words(v, s, text, y + gap * i, theme.text, "left", true));
  }
  drawBars(v, 16, compact ? width - 16 : 326, compact ? 276 : 312);

  // The P–V diagram.
  const plane = pvPlane(v, chart, ...GASPROCESS_AXES);
  const [from, to, now] = [plane.toPx(v1, p1), plane.toPx(v2, r("p2")), plane.toPx(nowV, nowP)];
  if (process === "isochoric") {
    drop(v, plane, from);
    line(v, ...from, ...to, theme.angle, 3);
  } else {
    if (Math.abs(nowV - v1) > 1e-6) pvArea(v, plane, pvCurve(plane, v1, nowV, pressure), theme.sine);
    const path = pvCurve(plane, v1, v2, pressure);
    trace(v, path, theme.angle, 3);
    if (Math.abs(to[0] - from[0]) > 74 && plane.toPx(0, 0)[1] - to[1] > 28 && share === 1) words(v, workWay > 0 ? "W = +area" : "W = −area", (from[0] + to[0]) / 2, plane.toPx(0, Math.min(p1, r("p2")) * 0.42)[1], theme.text, "center");
  }
  disc(v, ...from, 4.5, theme.text);
  disc(v, ...to, 4.5, theme.angle);
  if (share < 1) disc(v, ...now, 6, theme.text);
  // The number stands on the free side of its point: above the start, and beyond the end.
  const near = Math.hypot(to[0] - from[0], to[1] - from[1]) < 16;
  const beside = process === "isochoric";
  words(v, "1", from[0] + (beside ? 12 : v2 > v1 ? -9 : 10), from[1] + (beside ? 0 : -11), theme.text, "center", true);
  if (!near) words(v, "2", to[0] + (beside ? 12 : v2 > v1 ? 10 : -9), to[1] + (beside ? 0 : -11), theme.angle, "center", true);

  const note =
    r("stopped") === 1
      ? `The heater stops at ${GASPROCESS_HOTTEST} K, so the piston stops at ${flowPlain(Number(v2.toFixed(1)))} L`
      : r("cold") === 1
        ? `${gasFixed(t2)} K: colder than any place on Earth, yet still a gas`
        : process === "isochoric"
          ? "The volume slider does nothing while the piston is locked"
          : "A slow process: one pressure all through the gas";
  caption(v, note, 3, r("stopped") === 1 || r("cold") === 1 || process === "isochoric" ? theme.angle : theme.muted);
  caption(v, heatWay > 0 ? "Q is plus: heat goes into the gas" : heatWay < 0 ? "Q is minus: heat comes out of the gas" : "Q = 0: no heat passes", 2, theme.secant);
  caption(v, workWay > 0 ? "W is plus: the gas pushes the piston out" : workWay < 0 ? "W is minus: the piston is pushed in" : "W = 0: the piston does not move", 1, theme.sine);
  const [q, u, w] = gasSum(r("energy"), r("work"));
  caption(v, numbers ? `Q = ΔU + W: ${q} = ${u} + ${w} J` : "Q = ΔU + W", 0);
}

// ── Two bodies in contact ───────────────────────────────────────────────────

/** Ends of the scale of the thermometers and of the graph, K. */
const RANGE = [270, 380] as const;
/** Width of a body, px, for one J/K. */
const BODY = 0.13;

function drawContact(v: FlowView, { chart, compact, width }: GasprocessLayout) {
  const { ctx, theme, r, numbers } = v;
  const [a, b, ca, cb] = [r("bodyA", 360), r("bodyB", 300), r("capacityA", 500), r("capacityB", 1000)];
  const [nowA, nowB, common, time, flow] = [r("tempA", 360), r("tempB", 300), r("commonTemp", 320), r("contactTime"), r("flow")];
  title(v, "Two bodies in contact, insulated from the room");

  // The bodies, as wide as their heat capacities say, and thermometer C on each.
  const seam = compact ? width / 2 : 168;
  const [top, foot] = [60, compact ? 170 : 204];
  const [y, tall] = [foot + 16, 46];
  const [wa, wb] = [ca * BODY, cb * BODY];
  const shell = compact ? width / 2 - 14 : 150;
  trace(v, [[seam - shell, y - 5], [seam - shell, y + tall + 6], [seam + shell, y + tall + 6], [seam + shell, y - 5]], theme.reference, 7);
  const heat = (t: number) => clamp((t - 270) / 110, 0.05, 1);
  for (const [x, w, t, name] of [[seam - wa, wa, nowA, "A"], [seam, wb, nowB, "B"]] as const) {
    block(v, x, y, w, tall, theme.secant, 0.15 + 0.7 * heat(t));
    trace(v, [[x, y], [x + w, y], [x + w, y + tall], [x, y + tall], [x, y]], theme.axis, 1.5);
    words(v, name, x + w / 2, y + tall / 2, theme.text, "center", true);
  }
  const at = (t: number) => foot - ((t - RANGE[0]) / (RANGE[1] - RANGE[0])) * (foot - top);
  for (const [x, t, side, ink] of [[seam - wa / 2, nowA, -1, theme.secant], [seam + wb / 2, nowB, 1, theme.sine]] as const) {
    block(v, x - 3, at(t), 6, foot + 1 - at(t), ink);
    disc(v, x, foot + 6, 7, ink);
    trace(v, [[x - 6, foot], [x - 6, top - 6], [x + 6, top - 6], [x + 6, foot]], theme.axis, 1.5);
    words(v, "C", x, top - 16, theme.text, "center", true);
    if (numbers) words(v, `${gasFixed(t, 1)} K`, x + side * 14, at(t), ink, side > 0 ? "left" : "right", true);
  }
  const low = y + tall + 24;
  if (flow !== 0) {
    arrow(ctx, seam - 26 * flow, low, seam + 26 * flow, low, { color: theme.angle, width: 3, head: 9 });
    words(v, "heat", seam + 34, low, theme.angle);
  } else words(v, "no heat flows", seam, low, theme.angle, "center");

  // Both temperatures against time.
  const plane = createPlane(chart, [0, GASPROCESS_CONTACT_END], RANGE);
  drawPlane(ctx, plane, theme);
  words(v, "temperature, K (from 270, not 0)", chart.x, chart.y - 12, theme.text);
  words(v, "time in contact, min", chart.x + chart.width, chart.y + chart.height + 28, theme.text, "right");
  line(v, ...plane.toPx(0, common), ...plane.toPx(GASPROCESS_CONTACT_END, common), theme.muted, 1.5, [5, 4]);
  const curve = (which: "a" | "b"): Point[] => Array.from({ length: 101 }, (_, i) => (i * GASPROCESS_CONTACT_END) / 100).map((m) => plane.toPx(m, gasContact(a, b, ca, cb, m)[which]));
  trace(v, curve("a"), theme.secant, 2.5);
  trace(v, curve("b"), theme.sine, 2.5);
  disc(v, ...plane.toPx(time, nowA), 5, theme.secant);
  disc(v, ...plane.toPx(time, nowB), 5, theme.sine);

  caption(v, "Wider body: larger heat capacity", 3, theme.muted);
  if (numbers) {
    caption(v, `after ${gasFixed(time, 1)} min: ${gasFixed(r("passed"), 1)} kJ has gone ${a >= b ? "from A to B" : "from B to A"}`, 2);
    caption(v, `both end at ${gasFixed(common, 1)} K`, 1);
  }
  caption(v, flow === 0 ? "C reads the same on both: A and B are in equilibrium" : `C reads higher on ${flow > 0 ? "A" : "B"}: not in equilibrium yet`, 0, theme.angle);
}

export const gasprocessRenderer: SimulationRenderer<GasprocessLayout> = {
  id: "gasprocess",
  layout: (width, _graphs, layers) => computeGasprocessLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ process: drawProcess, compare: drawCompare, contact: drawContact, free: drawFree })[layout.scene](view, layout);
  },

  /** A press on the diagram moves the end of the process; on the graph of the two bodies it sets the time. */
  pick({ chart, scene }, x, y, locked, results) {
    if (scene === "free") return null;
    const plane = scene === "contact" ? createPlane(chart, [0, GASPROCESS_CONTACT_END], RANGE) : createPlane(chart, [0, GASPROCESS_AXES[0]], [0, GASPROCESS_AXES[1]]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    const [across, up] = plane.fromPx(x, y);
    const set = (variable: keyof typeof GASPROCESS_LIMITS | "contactTime", value: number, [lo, hi]: readonly [number, number], step: number) => ({
      writes: [{ variable, value: clamp(Number((Math.round(value / step) * step).toFixed(2)), lo, hi) }],
      region: "chart",
      press: "sweep" as const,
    });
    if (scene === "contact") return set("contactTime", across, [0, GASPROCESS_CONTACT_END], 0.1);
    if (scene === "compare") return set("compareVolume", across, GASPROCESS_LIMITS.compareVolume, 0.5);
    if (GASPROCESS_ORDER[num(results.process)] === "isochoric") return set("endTemp", (up * GASPROCESS_START) / GAS_R, GASPROCESS_LIMITS.endTemp, 10);
    return set("finalVolume", across, GASPROCESS_LIMITS.finalVolume, 0.5);
  },
};
