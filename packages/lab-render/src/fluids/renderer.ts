// Ported from Lumen simulation-renderer@83050d8 (fluids/renderer.ts). Centum:
// - Two scenes, told apart by their layers: the deep tank with its graph, and the bath with the block.
// - The graph has both lines, absolute and gauge, always one atmosphere apart, on one scale for water, sea water and
//   oil; mercury needs one ten times larger and the scene says so (Lumen stretched the scale to fit, so every liquid looked alike).
// - The arrows round the probe are as long as the absolute pressure there. Lumen's had a length even where it said 0.
// - A sunken block is held up by the floor too, and the arrow for that is drawn; in Lumen its forces did not balance.
// - Play: an air bubble rises from the probe and grows; the block bobs, or is dropped again.
/** A tank with a pressure probe and a window, and a block in a bath. Numbers are written only with the labels layer. */

import { FLUID_ATMOSPHERE, FLUID_TANK, FLUID_TANK_ORDER, FLUIDS_BATH_DEPTH, FLUIDS_BLOCK, FLUIDS_TANK_DEPTH, FLUIDS_VESSEL_ORDER, fluidsGauge } from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { arrow, clamp, num } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { LabTheme } from "../theme";
import type { SimulationRenderer } from "../types";

export interface FluidsLayout {
  width: number;
  height: number;
  compact: boolean;
  floating: boolean;
  /** The liquid in the tank or bath: from its surface to its floor. */
  tank: Rect;
  /** Pressure against depth (pressure scene only). */
  chart: Rect;
}

export function computeFluidsLayout(width: number, floating = false): FluidsLayout {
  const compact = width < 560;
  if (floating) {
    const w = Math.min(width - 40, 430);
    return { width, height: 440, compact, floating, tank: { x: (width - w) / 2, y: 130, width: w, height: 220 }, chart: { x: 0, y: 0, width: 0, height: 0 } };
  }
  if (compact) return { width, height: 600, compact, floating, tank: { x: 48, y: 52, width: width - 96, height: 240 }, chart: { x: 46, y: 352, width: width - 62, height: 170 } };
  const half = Math.round(width * 0.46);
  return { width, height: 410, compact, floating, tank: { x: 50, y: 62, width: half - 90, height: 276 }, chart: { x: half + 48, y: 50, width: width - half - 64, height: 270 } };
}

const inkOf = (theme: LabTheme, index: number) => [theme.sine, theme.tangent, theme.angle, theme.neutral][index] ?? theme.sine;
const liquidOf = (index: number) => FLUID_TANK[FLUID_TANK_ORDER[Math.round(index)] ?? "water"];

// ── The deep tank ───────────────────────────────────────────────────────────

/** Pixels of arrow for each kPa: of absolute pressure at the probe, and of gauge pressure on the window. */
const PUSH = 0.1;
const WINDOW_PUSH = 0.25;

/** Half the width of the tank at a share of its depth, for each shape. */
function halfWidth(vessel: number, share: number): number {
  const shape = FLUIDS_VESSEL_ORDER[vessel] ?? "straight";
  return shape === "narrow" ? 0.5 - 0.27 * share : shape === "wide" ? 0.23 + 0.27 * share : 0.5;
}

function drawPressure(v: FlowView, layout: FluidsLayout) {
  const { ctx, theme, r, numbers } = v;
  const { tank, chart } = layout;
  const liquid = liquidOf(r("fluid"));
  const ink = inkOf(theme, r("fluid"));
  const vessel = Math.round(r("vessel"));
  const depth = r("depth");
  // Mercury presses more than ten times as hard: its arrows and its graph are on a scale of their own.
  const heavy = liquid.density > 2000 ? 10 : 1;
  const cx = tank.x + tank.width / 2;
  const yAt = (d: number) => tank.y + (d / FLUIDS_TANK_DEPTH) * tank.height;
  const wall = (d: number, side: -1 | 1) => cx + side * halfWidth(vessel, d / FLUIDS_TANK_DEPTH) * tank.width;
  title(v, `A tank of ${liquid.label.toLowerCase()}, ${FLUIDS_TANK_DEPTH} m deep, open to the air`);

  // The liquid, the walls, and marks of depth.
  const D = FLUIDS_TANK_DEPTH;
  trace(v, [[wall(0, -1), yAt(0)], [wall(0, 1), yAt(0)], [wall(D, 1), yAt(D)], [wall(D, -1), yAt(D)]], null, 0, { fill: ink, alpha: 0.25 });
  line(v, wall(0, -1), yAt(0), wall(0, 1), yAt(0), ink, 2);
  trace(v, [[wall(0, -1), yAt(0) - 14], [wall(0, -1), yAt(0)], [wall(D, -1), yAt(D)], [wall(D, 1), yAt(D)], [wall(0, 1), yAt(0)], [wall(0, 1), yAt(0) - 14]], theme.neutral, 2.5);
  for (const d of [0, 4, 8, 12]) words(v, `${d} m`, tank.x - 10, yAt(d), theme.muted, "right");

  // The probe: the liquid pushes on it equally from every side.
  const y = yAt(depth);
  line(v, wall(depth, -1), y, wall(depth, 1), y, theme.point, 1, [3, 4]);
  const reach = 7 + (PUSH / heavy) * r("absolutePressure", 101);
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) arrow(ctx, cx + dx * reach, y + dy * reach, cx + dx * 7, y + dy * 7, { color: theme.angle, width: 2, head: 6 });
  disc(v, cx, y, 5, theme.point);

  // The window in the wall, pushed outwards at right angles to the wall.
  const [wx, slope] = [wall(depth, 1), (wall(D, 1) - wall(0, 1)) / tank.height];
  const size = Math.hypot(1, slope);
  trace(v, [[wx - 4 * slope, y - 4], [wx + 4 * slope, y + 4]], theme.secant, 6);
  const push = (WINDOW_PUSH / heavy) * r("gaugePressure");
  if (push > 1) arrow(ctx, wx + 4, y, wx + 4 + push / size, y - (push * slope) / size, { color: theme.secant, width: 2.5, head: 7 });

  // A bubble let go at the probe: its volume grows as the absolute pressure falls (Boyle's law).
  if (v.clock > 0 && depth > 0) {
    const up = depth * (1 - ((v.clock / 5) % 1));
    const now = FLUID_ATMOSPHERE + fluidsGauge(liquid.density, up);
    const start = FLUID_ATMOSPHERE + fluidsGauge(liquid.density, depth);
    disc(v, cx + Math.min(46, tank.width * 0.17), yAt(up), 4 * Math.cbrt(start / now), theme.text, { ring: 1.5 });
  }

  // Pressure against depth: two parallel lines, one atmosphere apart.
  const plane = createPlane(chart, [0, FLUIDS_TANK_DEPTH], [0, 240 * heavy]);
  drawPlane(ctx, plane, theme);
  const gauge = (d: number) => fluidsGauge(liquid.density, d) / 1000;
  const air = FLUID_ATMOSPHERE / 1000;
  const to = (d: number, kpa: number): Point => plane.toPx(d, kpa);
  trace(v, [to(0, gauge(0)), to(D, gauge(D))], theme.angle, 2.5);
  trace(v, [to(0, air), to(D, air + gauge(D))], theme.curve, 2.5);
  const [px, low] = to(depth, gauge(depth));
  const [, high] = to(depth, air + gauge(depth));
  line(v, px, low, px, high, theme.muted, 1.5, [3, 3]);
  disc(v, px, low, 5, theme.angle);
  disc(v, px, high, 5, theme.curve);
  const [endX, endLow] = to(D, gauge(D));
  words(v, "absolute", endX - 6, to(D, air + gauge(D))[1] - 14, theme.curve, "right", true);
  words(v, "gauge", endX - 6, endLow + 36, theme.angle, "right", true);
  words(v, "pressure, kPa", chart.x, chart.y - 12, theme.text);
  words(v, "depth, m", chart.x + chart.width, chart.y + chart.height + 27, theme.text, "right");

  words(v, heavy > 1 ? "Arrows and graph on a scale 10 times larger" : "orange: a window with air behind it", 12, layout.compact ? 313 : tank.y + tank.height + 22, theme.muted);
  if (numbers) {
    caption(v, `${flowPlain(depth)} m down: gauge pressure ρgh = ${flowFigures(r("gaugePressure"))} kPa`, 1);
    caption(v, `absolute: 101 + ${flowFigures(r("gaugePressure"))} = ${flowFigures(r("absolutePressure"))} kPa`, 0);
  }
}

// ── The block in the bath ───────────────────────────────────────────────────

function drawFloating(v: FlowView, layout: FluidsLayout) {
  const { ctx, theme, r, numbers } = v;
  const { tank } = layout;
  const liquid = liquidOf(r("bath"));
  const ink = inkOf(theme, r("bath"));
  const outcome = r("outcome");
  const perMetre = tank.height / FLUIDS_BATH_DEPTH;
  const floor = tank.y + tank.height;
  title(v, `A ${flowPlain(r("blockVolume"))} litre block in ${liquid.label.toLowerCase()}`);
  block(v, tank.x, tank.y, tank.width, tank.height, ink, 0.25);
  line(v, tank.x, tank.y, tank.x + tank.width, tank.y, ink, 2);
  trace(v, [[tank.x, tank.y - 30], [tank.x, floor], [tank.x + tank.width, floor], [tank.x + tank.width, tank.y - 30]], theme.neutral, 2.5);

  const side = (r("blockSide") / 100) * perMetre;
  const under = r("fractionUnder");
  const cx = tank.x + tank.width * 0.5;
  // Where its top is: afloat, on the floor, or half way down; Play makes it bob, or drops it again.
  let top = tank.y - (1 - under) * side;
  let resting = false;
  if (outcome === FLUIDS_BLOCK.floats) top += v.clock > 0 ? side * Math.min(0.2, under * 0.7) * Math.exp(-0.7 * (v.clock % 5)) * Math.sin(5 * (v.clock % 5)) : 0;
  else if (outcome === FLUIDS_BLOCK.sinks) {
    const fall = v.clock > 0 ? Math.min(1, ((v.clock % 4) / 2) ** 2) : 1;
    resting = fall === 1;
    top = tank.y + (tank.height - side) * fall;
  } else top = tank.y + (tank.height - side) / 2;
  block(v, cx - side / 2, top, side, side, theme.curve, 0.85);

  // The forces, to scale with each other; the upthrust is that of the part drawn under the liquid.
  const weight = r("weight");
  const full = 60 / Math.max(weight, r("buoyantForce"), 1e-9);
  const drawnUnder = clamp((top + side - tank.y) / side, 0, 1);
  const up = outcome === FLUIDS_BLOCK.floats ? (weight * drawnUnder) / Math.max(under, 1e-9) : r("buoyantForce");
  const middle = top + side / 2;
  const upTip = middle - up * full;
  arrow(ctx, cx, middle, cx, middle + weight * full, { color: theme.cosine, width: 3, head: 8 });
  arrow(ctx, cx, middle, cx, upTip, { color: theme.sine, width: 3, head: 8 });
  const right = cx + side / 2 + 10;
  words(v, "weight", right, Math.min(middle + weight * full - 4, floor - 8), theme.cosine, "left", true);
  words(v, "upthrust", right, Math.max(upTip + 6, 40), theme.sine, "left", true);
  const push = r("apparentWeight") * full;
  if (resting && push > 1) {
    // Tip to tail on the upthrust, so the two together are seen to match the weight.
    arrow(ctx, cx, upTip, cx, upTip - push, { color: theme.angle, width: 3, head: 8 });
    words(v, "push of the floor", right, upTip - push / 2 - 8, theme.angle, "left", true);
  }

  if (!numbers) return;
  words(v, `${flowPlain(r("bathDensity"))} kg/m³`, tank.x + 8, outcome === FLUIDS_BLOCK.sinks ? tank.y + 16 : floor - 14, theme.text);
  words(v, `${flowPlain(r("blockDensity"))} kg/m³`, cx - side / 2 - 8, Math.abs(middle - tank.y) < 14 ? tank.y + 14 : middle, theme.curve, "right", true);
  const name = liquid.label.toLowerCase();
  caption(v, `At rest: weight ${flowFigures(weight)} N, upthrust ${flowFigures(r("buoyantForce"))} N`, 1);
  if (outcome === FLUIDS_BLOCK.floats) caption(v, `floats with ${flowFigures(r("percentUnder"))}% under the ${name}`, 0);
  else if (outcome === FLUIDS_BLOCK.sinks) caption(v, `sinks: the floor pushes up with ${flowFigures(r("apparentWeight"))} N`, 0);
  else caption(v, `as dense as the ${name}: it stays where it is put`, 0);
}

export const fluidsRenderer: SimulationRenderer<FluidsLayout> = {
  id: "fluids",
  layout: (width, _graphs, layers) => computeFluidsLayout(width, layers.has("block")),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    if (layout.floating) drawFloating(view, layout);
    else if (input.layers.has("tank")) drawPressure(view, layout);
  },

  /** Dragging in the tank, or across the graph, moves the probe. */
  pick(layout, x, y, locked) {
    if (layout.floating) return null;
    const { tank, chart } = layout;
    const inside = (rect: Rect) => x >= rect.x - 10 && x <= rect.x + rect.width + 10 && y >= rect.y - 10 && y <= rect.y + rect.height + 10;
    const region = locked ?? (inside(tank) ? "tank" : inside(chart) ? "chart" : null);
    if (region !== "tank" && region !== "chart") return null;
    const share = region === "tank" ? (y - tank.y) / tank.height : (x - chart.x) / chart.width;
    const depth = Math.round(clamp(num(share), 0, 1) * FLUIDS_TANK_DEPTH * 10) / 10;
    return { writes: [{ variable: "depth", value: depth }], region, press: "sweep" };
  },
};
