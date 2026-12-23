// Ported from Lumen simulation-renderer (thermal/renderer.ts). Centum:
// - The heat axis belongs to the substance and not to the mass, so twice the mass gives a curve twice as long; for mercury and
//   lead the curve of water is there too, dashed, and the axis says how much finer it is. Lumen fitted every curve to the frame,
//   so that a gram and a tonne, lead and water looked alike.
// - The vessel has a lid that the vapour lifts. Lumen's was open, yet it went on heating the vapour that had left.
// - Ice floats; solid mercury and lead lie at the bottom.
// - The mixture is a new scene: both temperatures against the heat that has passed.
/** Heat going into a substance, and heat going from a hot solid into water. Numbers are written only with the labels layer. */

import { HEAT_SOLID_ORDER, HEAT_SOLIDS, HEAT_SUBSTANCE_ORDER, HEAT_SUBSTANCES, THERMAL_ABOVE, THERMAL_FAST, THERMAL_LIMITS, thermalCorners, thermalMarks, type HeatSubstanceId } from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, flowView, type FlowView, line, title, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { arrow, num } from "../shared/draw";
import { createPlane, drawPlane, type Plane } from "../shared/plane";
import type { SimulationRenderer } from "../types";

export interface ThermalLayout {
  width: number;
  height: number;
  compact: boolean;
  chart: Rect;
  /** The mixture is shown: its chart sets nothing. */
  mix: boolean;
}

export function computeThermalLayout(width: number, layers: ReadonlySet<string> = new Set()): ThermalLayout {
  const compact = width < 560;
  const mix = layers.has("mix");
  return compact
    ? { width, height: 570, compact, chart: { x: 46, y: 300, width: width - 62, height: 160 }, mix }
    : { width, height: 430, compact, chart: { x: 330, y: 74, width: width - 350, height: 232 }, mix };
}

const substance = (index: number): HeatSubstanceId => HEAT_SUBSTANCE_ORDER[Math.round(index)] ?? "water";

/** End of the heat axis, kJ: the run of the largest mass. */
export const thermalAxis = (id: HeatSubstanceId) => Math.ceil(thermalMarks(id, THERMAL_LIMITS.mass[1]).total * 1.02);

function curvePlane(chart: Rect, id: HeatSubstanceId): Plane {
  const s = HEAT_SUBSTANCES[id];
  // Low enough for the water curve as well.
  return createPlane(chart, [0, thermalAxis(id)], [Math.min(s.melts - 25, -25), s.boils + THERMAL_ABOVE + 15]);
}

/** The points of a broken line up to x = end. */
export function thermalCut(points: readonly [number, number][], end: number): [number, number][] {
  const kept: [number, number][] = [];
  for (const [i, [x, y]] of points.entries()) {
    if (x <= end) kept.push([x, y]);
    else {
      const [x0, y0] = points[i - 1]!;
      kept.push([end, y0 + ((y - y0) * (end - x0)) / (x - x0)]);
      break;
    }
  }
  return kept;
}

function axisNames(v: FlowView, chart: Rect, x: string, y: string) {
  words(v, y, chart.x, chart.y - 12, v.theme.text);
  words(v, x, chart.x + chart.width, chart.y + chart.height + 28, v.theme.text, "right");
}

const STATES = ["solid", "melting", "liquid", "boiling", "vapour"] as const;

function drawCurve(v: FlowView, { chart, compact }: ThermalLayout) {
  const { ctx, theme, r, numbers } = v;
  const id = substance(r("substance"));
  const s = HEAT_SUBSTANCES[id];
  const [phase, melted, boiled, done] = [Math.round(r("phase")), r("meltedPercent") / 100, r("boiledPercent") / 100, r("done") === 1];
  title(v, `${s.label}, ${flowPlain(r("mass", 0.15))} kg, on a heater of ${flowPlain(r("power", 1000))} W`);
  words(v, `Play: 1 s stands for ${THERMAL_FAST} s of heating`, v.width / 2, 34, theme.muted, "center");

  // The vessel, with a lid that rises.
  const [left, wide, bottom] = [compact ? 28 : 40, 108, compact ? 222 : 292];
  const right = left + wide;
  const full = 84;
  const liquid = full * (1 - boiled);
  const surface = bottom - liquid;
  const lid = surface - 74 * boiled - (phase === 4 ? (10 * (r("temperature") - s.boils)) / THERMAL_ABOVE : 0) - 4;
  const solid = full * (1 - melted);
  if (melted > 0) block(v, left, surface, wide, liquid, theme.sine, 0.35);
  if (solid > 0.5) block(v, left + 6, id === "water" ? surface + 1 : bottom - solid, wide - 12, solid, theme.neutral, 0.75);
  if (boiled > 0) {
    for (let i = 0; i < 12; i++) {
      const [x, y] = [left + 10 + ((i * 37) % (wide - 20)), lid + 6 + ((i * 23) % Math.max(1, surface - lid - 10))];
      if (y < surface - 2) disc(v, x, y, 2, theme.muted, { alpha: 0.8 });
    }
  }
  block(v, left + 1, lid - 6, wide - 2, 6, theme.neutral);
  trace(v, [[left, bottom - 172], [left, bottom], [right, bottom], [right, bottom - 172]], theme.axis, 2.5);
  line(v, left, bottom + 12, right, bottom + 12, done ? theme.muted : theme.secant, 3);
  if (!done) for (const f of [0.2, 0.5, 0.8]) arrow(ctx, left + f * wide, bottom + 32, left + f * wide, bottom + 15, { color: theme.secant, width: 2, head: 7 });
  words(v, done ? "heater off" : "heat goes in", left + wide / 2, bottom + 43, done ? theme.muted : theme.secant, "center");

  // The thermometer.
  const x = right + 40;
  const [low, high] = [s.melts - 20, s.boils + THERMAL_ABOVE];
  const [foot, head] = [bottom - 4, bottom - 148];
  const at = (t: number) => foot - ((t - low) / (high - low)) * (foot - head);
  const now = r("temperature");
  const ink = r("changing") === 1 ? theme.angle : theme.cosine;
  disc(v, x, foot + 8, 8, ink);
  block(v, x - 3, at(now), 6, foot + 4 - at(now), ink);
  trace(v, [[x - 6, foot + 2], [x - 6, head - 6], [x + 6, head - 6], [x + 6, foot + 2]], theme.axis, 1.5);
  for (const [name, t] of [["melts", s.melts], ["boils", s.boils]] as const) {
    line(v, x + 7, at(t), x + 13, at(t), theme.muted);
    words(v, `${name} at ${flowPlain(t)} °C`, x + 17, at(t), theme.muted);
  }
  if (numbers) words(v, `${flowFigures(now)} °C`, x, head - 18, ink, "center", true);

  // The curve.
  const plane = curvePlane(chart, id);
  drawPlane(ctx, plane, theme);
  const corners = thermalCorners(id, r("mass", 0.15));
  if (id !== "water") {
    const water = thermalCut(thermalCorners("water", r("mass", 0.15)), plane.xDomain[1]).map(([q, t]) => plane.toPx(q, t));
    trace(v, water, theme.sine, 1.5, { dash: [5, 4] });
    const [ex, ey] = water.at(-1)!;
    words(v, "dashed: as much water", ex, ey - 10, theme.sine, "right");
  }
  trace(v, corners.map(([q, t]) => plane.toPx(q, t)), theme.curve, 2.5);
  for (const i of [1, 3]) line(v, ...plane.toPx(...corners[i]!), ...plane.toPx(...corners[i + 1]!), theme.angle, 4);
  disc(v, ...plane.toPx(r("heat"), now), 5.5, theme.text);
  axisNames(v, chart, "heat put in, kJ", "temperature, °C");

  if (id !== "water") caption(v, `Heat axis about ${Math.round(thermalAxis("water") / thermalAxis(id))} times finer than for water`, 3, theme.muted);
  else if (boiled > 0) caption(v, "The vapour really takes far more room than this", 3, theme.muted);
  if (!numbers) return;
  caption(v, `melting takes ${flowFigures(r("meltingHeat"))} kJ, boiling away ${flowFigures(r("boilingHeat"))} kJ`, 2);
  const share = phase === 1 ? `: ${flowPlain(Math.round(100 * melted))}% has turned to liquid` : phase === 3 ? `: ${flowPlain(Math.round(100 * boiled))}% has turned to vapour` : "";
  caption(v, done ? `The run ends here, ${THERMAL_ABOVE} K above the boiling point` : `${STATES[phase]}${share}`, 1, r("changing") === 1 ? theme.angle : theme.text);
  caption(v, `${flowFigures(r("heat"))} kJ in ${flowFigures(r("minutes"))} min at this power`, 0);
}

/** Axis of the mixture, kJ: enough for the largest heat that can pass. */
export const THERMAL_MIX_AXIS = 24;

function drawMix(v: FlowView, { chart, compact }: ThermalLayout) {
  const { ctx, theme, r, numbers } = v;
  const solid = HEAT_SOLIDS[HEAT_SOLID_ORDER[Math.round(r("mixSolid"))] ?? "aluminium"].label.toLowerCase();
  const cup = r("cupMass") > 0;
  const settled = r("settled") === 1;
  title(v, `Hot ${solid} dropped into water`);
  words(v, "Drawing not to scale", v.width / 2, 34, theme.muted, "center");

  // The calorimeter in its jacket.
  const [left, wide, bottom] = [compact ? 60 : 70, 160, compact ? 222 : 268];
  const level = bottom - 56 - 130 * r("waterMass", 0.2);
  block(v, left - 16, bottom - 140, 13, 156, theme.reference, 0.5);
  block(v, left + wide + 3, bottom - 140, 13, 156, theme.reference, 0.5);
  block(v, left - 3, bottom + 3, wide + 6, 13, theme.reference, 0.5);
  block(v, left, level, wide, bottom - level, theme.sine, 0.35);
  trace(v, [[left, bottom - 134], [left, bottom], [left + wide, bottom], [left + wide, bottom - 134]], cup ? theme.secant : theme.axis, cup ? 3 : 1);
  const side = 28 + 40 * r("solidMass", 0.2);
  const cx = left + wide / 2;
  const cy = bottom - 6 - side / 2;
  block(v, cx - side / 2, cy - side / 2, side, side, theme.cosine, 0.85);
  if (!settled) {
    for (const s of [-1, 1]) arrow(ctx, cx + s * (side / 2 + 4), cy, cx + s * (side / 2 + 32), cy, { color: theme.angle, width: 2.5, head: 8 });
  }
  if (numbers) {
    words(v, `${flowFigures(r("solidNow"))} °C`, cx, bottom + 32, theme.cosine, "center", true);
    words(v, `${flowFigures(r("waterNow"))} °C`, cx, level - 12, theme.sine, "center", true);
  }

  // Both temperatures against the heat that has passed.
  const plane = createPlane(chart, [0, THERMAL_MIX_AXIS], [0, 110]);
  drawPlane(ctx, plane, theme);
  const [q, final] = [r("heatLost"), r("finalTemp")];
  const meet = plane.toPx(q, final);
  trace(v, [plane.toPx(0, r("solidTemp")), meet], theme.cosine, 2.5);
  trace(v, [plane.toPx(0, r("waterTemp")), meet], theme.sine, 2.5);
  line(v, meet[0], meet[1], meet[0], chart.y + chart.height, theme.angle, 1.5, [4, 4]);
  disc(v, ...plane.toPx(r("passedHeat"), r("solidNow")), 5, theme.cosine);
  disc(v, ...plane.toPx(r("passedHeat"), r("waterNow")), 5, theme.sine);
  words(v, solid, chart.x + 8, plane.toPx(0, r("solidTemp"))[1] - 11, theme.cosine);
  words(v, cup ? "water and cup" : "water", chart.x + 8, plane.toPx(0, r("waterTemp"))[1] + 13, theme.sine);
  axisNames(v, chart, "heat passed, kJ", "temperature, °C");
  if (!numbers) return;
  words(v, `${flowFigures(final)} °C`, meet[0] + 9, meet[1] - 11, theme.text, "left", true);
  caption(v, `both settle at ${flowFigures(final)} °C`, 2, theme.text);
  caption(v, `lost by the ${solid}: ${flowFigures(q)} kJ`, 1, theme.cosine);
  caption(v, cup ? `gained: ${flowFigures(r("heatToWater"))} kJ by the water, ${flowFigures(r("heatToCup"))} kJ by the cup` : `gained by the water: ${flowFigures(r("heatToWater"))} kJ`, 0, theme.sine);
}

export const thermalRenderer: SimulationRenderer<ThermalLayout> = {
  id: "thermal",
  layout: (width, _graphs, layers) => computeThermalLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    if (input.layers.has("curve")) drawCurve(view, layout);
    else if (input.layers.has("mix")) drawMix(view, layout);
  },

  /** Clicking or dragging along the curve sets the heat put in. */
  pick({ chart, mix }, x, y, locked, results) {
    if (mix) return null;
    const plane = curvePlane(chart, substance(num(results.substance)));
    if (locked !== "curve" && (locked || !plane.contains(x, y, 8))) return null;
    const end = Math.min(plane.xDomain[1], num(results.totalHeat, plane.xDomain[1]));
    return { writes: [{ variable: "heat", value: Math.min(end, Math.max(0, plane.fromPx(x, y)[0])) }], region: "curve", press: "sweep" };
  },
};
