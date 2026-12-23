// Ported from Lumen simulation-renderer (heatengine/renderer.ts: its cycles). Centum:
// - Fixed axes for each scene. Lumen fitted the axes to the loop, so that every loop had the same size whatever its work.
// - The heat and work arrows have widths to scale; Lumen drew each at a width of its own.
// - The Carnot engine stands on its hot body, its stand or its cold body, stroke by stroke, with the heat and work of each.
// - The refrigerator works between an inside and a room, on a loop that is as thin as it really is.
/** Cycles of a gas, one scene for each layer. Numbers are written only with the labels layer. */

import { engineBox, engineCarnot, type EngineLoop, enginePoint, HEATENGINE_BOX, HEATENGINE_FRIDGE_RATIO, HEATENGINE_LIMITS, HEATENGINE_PACE } from "@centum/physics-models";
import { block, caption, disc, flowPlain, flowView, type FlowView, type Point, title, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { type CylinderPlace, drawCylinder, gasFixed, pvPlane } from "../gasprocess/parts";
import { arrow, clamp } from "../shared/draw";
import { createPlane, type Plane } from "../shared/plane";
import type { SimulationRenderer } from "../types";

export type EngineScene = "cycle" | "carnot" | "fridge";

export interface HeatengineLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: EngineScene;
  chart: Rect;
}

const SCENES: readonly EngineScene[] = ["cycle", "carnot", "fridge"];
/** Ends of the axes of each scene, L and kPa: room for the largest loop that its sliders allow. */
export const HEATENGINE_AXES: Record<EngineScene, readonly [number, number]> = { cycle: [22, 230], carnot: [40, 1050], fridge: [16, 560] };

export function computeHeatengineLayout(width: number, layers: ReadonlySet<string> = new Set()): HeatengineLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "cycle";
  const top = compact ? { cycle: 236, carnot: 276, fridge: 256 }[scene] : 60;
  const left = compact ? 50 : 392;
  const tall = compact ? 180 : 250;
  return { width, height: top + tall + 128, compact, scene, chart: { x: left, y: top, width: width - left - 16, height: tall } };
}

/** A broad arrow whose width stands for an amount of energy. It runs along one axis. */
function band(v: FlowView, [x1, y1]: Point, [x2, y2]: Point, thick: number, ink: string) {
  const long = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long];
  const half = Math.max(thick, 1) / 2;
  const head = Math.min(half + 5, 16);
  const at = (along: number, side: number): Point => [x1 + ux * along - uy * side, y1 + uy * along + ux * side];
  trace(v, [at(0, half), at(long - head, half), at(long - head, half + 5), at(long, 0), at(long - head, -half - 5), at(long - head, -half), at(0, -half)], null, 0, { fill: ink, alpha: 0.8 });
}

/** Heat to one side, heat from the other, and work below. `pixels` is the width of an arrow for one joule. */
function drawBands(v: FlowView, box: { x: number; y: number; width: number }, left: [name: string, joules: number, ink: string], right: [name: string, joules: number, ink: string], work: number, pixels: number, fridge: boolean) {
  const { theme, numbers } = v;
  const [mid, y] = [box.x + box.width / 2, box.y];
  const radius = 26;
  const joules = (value: number) => (numbers ? ` = ${gasFixed(value)} J` : "");
  band(v, [box.x, y], [mid - radius - 3, y], left[1] * pixels, left[2]);
  band(v, [mid + radius + 3, y], [box.x + box.width, y], right[1] * pixels, right[2]);
  const [near, far]: [Point, Point] = [[mid, y + radius + 3], [mid, y + radius + 41]];
  band(v, fridge ? far : near, fridge ? near : far, work * pixels, theme.sine);
  disc(v, mid, y, radius, theme.text, { ring: 2.5 });
  words(v, fridge ? "pump" : "engine", mid, y, theme.text, "center");
  words(v, `${left[0]}${joules(left[1])}`, box.x, y - 48, left[2], "left", true);
  words(v, `${right[0]}${joules(right[1])}`, box.x + box.width, y - 48, right[2], "right", true);
  words(v, `W${joules(work)}`, mid + 16, y + radius + 24, theme.sine, "left", true);
}

/** One side of a loop as points on the diagram. */
const sideOf = (plane: Plane, loop: EngineLoop, k: number): Point[] =>
  Array.from({ length: 41 }, (_, i) => enginePoint(loop, k + (i * 0.9999999) / 40)).map(({ v, p }) => plane.toPx(v, p));

/** The loop: its inside shaded once, its sides, the way round and the running point. */
function drawLoop(v: FlowView, plane: Plane, loop: EngineLoop, inks: readonly string[], place: number, back: boolean, bold = -1) {
  const { ctx, theme } = v;
  const sides = [0, 1, 2, 3].map((k) => sideOf(plane, loop, k));
  trace(v, sides.flat(), null, 0, { fill: theme.sine, alpha: 0.3 });
  sides.forEach((side, k) => trace(v, side, inks[k]!, k === bold ? 5 : 2.5));
  for (const k of back ? [0, 2] : [0, 1, 2, 3]) {
    const [a, b] = [enginePoint(loop, k + 0.46), enginePoint(loop, k + 0.54)];
    const [p, q] = [plane.toPx(a.v, a.p), plane.toPx(b.v, b.p)];
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // No room for an arrow on a very short side.
    if (long < 2) continue;
    const [mx, my, ux, uy] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, ((q[0] - p[0]) / long) * 7 * (back ? -1 : 1), ((q[1] - p[1]) / long) * 7 * (back ? -1 : 1)];
    arrow(ctx, mx - ux, my - uy, mx + ux, my + uy, { color: theme.text, width: 1.5, head: 9 });
  }
  const now = enginePoint(loop, place);
  disc(v, ...plane.toPx(now.v, now.p), 6, theme.text);
}

/** Letters just outside the corners. */
function drawLetters(v: FlowView, plane: Plane, loop: EngineLoop) {
  const corners = [0, 1, 2, 3].map((k) => plane.toPx(loop.v[k]!, loop.p[k]!));
  const push: readonly Point[] = [[13, -5], [9, -9], [8, 11], [-9, 9]];
  const [, foot] = plane.toPx(0, 0);
  corners.forEach(([x, y], k) => words(v, "ABCD"[k]!, x + push[k]![0], k === 2 && y > foot - 22 ? y - 12 : y + push[k]![1], v.theme.text, "center", true));
}

function drawCycle(v: FlowView, { chart, compact, width }: HeatengineLayout) {
  const { theme, r, numbers } = v;
  const [high, large, work, heat, waste] = [r("highPressure", 160), r("largeVolume", 18), r("cycleWork"), r("cycleIn", 1), r("cycleOut")];
  const { volume, pressure, moles } = HEATENGINE_BOX;
  title(v, "A gas taken round a rectangle");
  const strip = compact ? { x: 14, y: 116, width: width - 28 } : { x: 16, y: 150, width: 316 };
  drawBands(v, strip, ["Q₁ in", heat, theme.secant], ["Q₂ out", waste, theme.curve], work, 60 / 9500, false);
  words(v, "widths of the arrows to scale", strip.x + strip.width / 2, strip.y - 72, theme.muted, "center");
  if (!compact) ["A → B: heated, volume fixed", "B → C: heated, pressure fixed", "C → D: cooled, volume fixed", "D → A: cooled, pressure fixed"].forEach((s, i) => words(v, s, 60, 252 + 20 * i, i < 2 ? theme.secant : theme.curve));

  const loop = engineBox(high, large);
  const plane = pvPlane(v, chart, ...HEATENGINE_AXES.cycle);
  drawLoop(v, plane, loop, [theme.secant, theme.secant, theme.curve, theme.curve], v.clock * HEATENGINE_PACE, false);
  const corner = (k: number) => plane.toPx(loop.v[k]!, loop.p[k]!);
  const name = (k: number) => (numbers ? `${"ABCD"[k]} ${gasFixed(r(["cornerA", "cornerB", "cornerC", "cornerD"][k]!))} K` : "ABCD"[k]!);
  for (const [k, side, dx, dy] of [[0, "right", 6, 15], [1, "right", 6, -14], [2, "left", -14, -14], [3, "left", -14, 15]] as const) words(v, name(k), corner(k)[0] + dx, corner(k)[1] + dy, theme.text, side, true);
  const [ax, ay] = corner(0);
  const [cx, cy] = corner(2);
  if (cx - ax > 80 && ay - cy > 34) words(v, "W = area", (ax + cx) / 2, (ay + cy) / 2, theme.text, "center");

  caption(v, r("glowing") === 1 ? `At C the gas is at ${gasFixed(r("cornerC"))} K: steel that hot glows red` : `${moles.toFixed(2)} mol of gas; A is at ${pressure} kPa and ${volume} L`, 3, r("glowing") === 1 ? theme.angle : theme.muted);
  if (!numbers) return;
  caption(v, `W = ${flowPlain(high - pressure)} kPa × ${flowPlain(large - volume)} L = ${gasFixed(work)} J, the area inside`, 2, theme.sine);
  caption(v, `Q₁ − Q₂ = ${gasFixed(heat)} − ${gasFixed(waste)} = ${gasFixed(work)} J, the same`, 1);
  caption(v, `Entrance extra: efficiency W/Q₁ = ${gasFixed(r("cycleEta"), 1)}%`, 0, theme.angle);
}

const STROKES = ["isothermal expansion", "adiabatic expansion", "isothermal compression", "adiabatic compression"] as const;

function drawCarnot(v: FlowView, { chart, compact }: HeatengineLayout) {
  const { ctx, theme, r, numbers } = v;
  const [hot, cold, ratio, side, stroke] = [r("hotTemp", 500), r("coldTemp", 320), r("expansion", 2), clamp(Math.round(r("strokeNow")), 0, 3), r("stroke")];
  title(v, `Carnot engine between ${flowPlain(hot)} K and ${flowPlain(cold)} K`);

  // The cylinder with insulated sides, on what it stands on in this stroke.
  const place: CylinderPlace = { x: compact ? 40 : 54, floor: compact ? 190 : 228, wide: 80, scale: compact ? 2.8 : 3.6, most: 38 };
  const { x, floor, wide } = place;
  const mid = x + wide / 2;
  const rim = floor - place.most * place.scale - 10;
  for (const px of [x - 14, x + wide + 3]) block(v, px, rim, 11, floor - rim, theme.reference, 0.6);
  const top = drawCylinder(v, place, r("gasVolume", 7), "plain");
  const [base, ink] = ([[`hot body, ${flowPlain(hot)} K`, theme.secant], ["insulating stand", theme.reference], [`cold body, ${flowPlain(cold)} K`, theme.curve], ["insulating stand", theme.reference]] as const)[side]!;
  block(v, x - 24, floor + 3, wide + 48, 30, ink, 0.6);
  words(v, base, mid, floor + 47, side === 0 ? theme.secant : side === 2 ? theme.curve : theme.muted, "center");
  if (side % 2 === 0) arrow(ctx, mid, side === 0 ? floor + 29 : floor - 8, mid, side === 0 ? floor - 8 : floor + 29, { color: theme.text, width: 4, head: 11 });
  const out = side < 2;
  arrow(ctx, mid, out ? top - 3 : top - 25, mid, out ? top - 25 : top - 3, { color: theme.sine, width: 4, head: 11 });
  const text = x + wide + (compact ? 28 : 34);
  const first = compact ? 76 : 96;
  words(v, ["A → B", "B → C", "C → D", "D → A"][side]!, text, first, theme.text, "left", true);
  words(v, STROKES[side]!, text, first + 19, theme.text);
  if (numbers) {
    words(v, `gas now at ${gasFixed(r("gasTemp"))} K`, text, first + 38, theme.muted);
    words(v, `Q = ${gasFixed(r("strokeHeat"))} J`, text, first + 62, theme.secant, "left", true);
    words(v, `W = ${gasFixed(r("strokeWork"))} J`, text, first + 81, theme.sine, "left", true);
    words(v, "in this stroke", text, first + 100, theme.muted);
  }

  const loop = engineCarnot(hot, cold, ratio);
  const plane = pvPlane(v, chart, ...HEATENGINE_AXES.carnot);
  drawLoop(v, plane, loop, [theme.secant, theme.muted, theme.curve, theme.muted], stroke, false, side);
  drawLetters(v, plane, loop);

  caption(v, "1 mol, one atom to a molecule; height of gas to scale", 3, theme.muted);
  if (!numbers) return;
  const [q1, q2] = [Math.round(r("carnotIn")), Math.round(r("carnotOut"))];
  caption(v, `In one round: Q₁ = ${q1} J in, Q₂ = ${q2} J out`, 2);
  caption(v, `W = Q₁ − Q₂ = ${q1 - q2} J, the area inside`, 1, theme.sine);
  caption(v, `η = 1 − T₂/T₁ = 1 − ${flowPlain(cold)}/${flowPlain(hot)} = ${gasFixed(r("carnotEta"), 1)}%`, 0, theme.angle);
}

function drawFridge(v: FlowView, { chart, compact, width }: HeatengineLayout) {
  const { theme, r, numbers } = v;
  const [inside, room, pumped, work] = [r("insideTemp", 275), r("roomTemp", 305), r("pumped"), r("fridgeWork")];
  title(v, "Carnot refrigerator: the cycle run backwards");
  const strip = compact ? { x: 14, y: 120, width: width - 28 } : { x: 16, y: 156, width: 316 };
  const [q2, w] = [Math.round(pumped), Math.round(work)];
  // The cold inside and the warm room.
  const end = 52;
  for (const [x, ink] of [[strip.x, theme.curve], [strip.x + strip.width - end, theme.secant]] as const) block(v, x, strip.y - 38, end - 4, 76, ink, 0.35);
  drawBands(v, { x: strip.x + end, y: strip.y, width: strip.width - 2 * end }, ["Q₂", q2, theme.curve], ["Q₁", q2 + w, theme.secant], w, 60 / 1900, true);
  words(v, "inside", strip.x, strip.y + 50, theme.curve);
  words(v, `${flowPlain(inside)} K`, strip.x, strip.y + 67, theme.curve, "left", true);
  words(v, "room", strip.x + strip.width, strip.y + 50, theme.secant, "right");
  words(v, `${flowPlain(room)} K`, strip.x + strip.width, strip.y + 67, theme.secant, "right", true);
  words(v, "widths of the arrows to scale", strip.x + strip.width / 2, strip.y - 72, theme.muted, "center");
  if (!compact) ["The gas takes Q₂ at the temperature", "of the inside. The work makes it as", "warm as the room, where it leaves Q₁."].forEach((s, i) => words(v, s, 16, 264 + 19 * i, theme.muted));

  const loop = engineCarnot(room, inside, HEATENGINE_FRIDGE_RATIO);
  const plane = pvPlane(v, chart, ...HEATENGINE_AXES.fridge);
  drawLoop(v, plane, loop, [theme.secant, theme.muted, theme.curve, theme.muted], -v.clock * HEATENGINE_PACE, true);
  drawLetters(v, plane, loop);

  caption(v, `Area inside = W: the smaller the gap (${flowPlain(room - inside)} K), the less work`, 3, theme.sine);
  if (!numbers) return;
  caption(v, `Q₁ = Q₂ + W = ${q2} + ${w} = ${q2 + w} J in one round`, 2);
  caption(v, `Q₂/W = T₂/(T₁ − T₂) = ${flowPlain(inside)}/${flowPlain(room - inside)} = ${gasFixed(r("cop"), 2)}`, 1, theme.angle);
  caption(v, `To move ${flowPlain(r("leak"))} W of heat the motor needs ${gasFixed(r("motor"), 1)} W or more`, 0);
}

export const heatengineRenderer: SimulationRenderer<HeatengineLayout> = {
  id: "heatengine",
  layout: (width, _graphs, layers) => computeHeatengineLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ cycle: drawCycle, carnot: drawCarnot, fridge: drawFridge })[layout.scene](view, layout);
  },

  /** A press on the diagram of the rectangle moves its corner C. */
  pick({ chart, scene }, x, y, locked) {
    if (scene !== "cycle") return null;
    const plane = createPlane(chart, [0, HEATENGINE_AXES.cycle[0]], [0, HEATENGINE_AXES.cycle[1]]);
    if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
    const [litres, kpa] = plane.fromPx(x, y);
    const { largeVolume, highPressure } = HEATENGINE_LIMITS;
    return {
      writes: [
        { variable: "largeVolume", value: clamp(Math.round(litres * 2) / 2, ...largeVolume) },
        { variable: "highPressure", value: clamp(Math.round(kpa / 5) * 5, ...highPressure) },
      ],
      region: "chart",
      press: "sweep",
    };
  },
};
