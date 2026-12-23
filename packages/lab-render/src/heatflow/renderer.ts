// Ported from Lumen simulation-renderer (heatflow/renderer.ts). Centum:
// - The bar's growth is drawn 100 times too large and says so; the strip bends by the true amount (Lumen's angle was made up).
// - 1 kg of water in a flask whose narrow neck shows the change of volume to scale, beside the graph.
// - The cup stands in the wind of a fan; the graph marks where Newton's law would do in still air too.
// - Rod, slabs, breeze and radiation are in transfer.ts. Words are only in the theme roles with text contrast.
/** Expansion and the flow of heat, one scene for each layer. Numbers are written only with the labels layer. */

import {
  HEAT_BAR_ORDER,
  HEAT_BARS,
  HEAT_ZERO_CELSIUS,
  HEATFLOW_BAR_START,
  HEATFLOW_COOL_END,
  HEATFLOW_DENSEST,
  HEATFLOW_STILL_LIMIT,
  HEATFLOW_STRIP,
  heatflowCooling,
  heatWaterDensity,
} from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { arrow } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";
import { drawBreeze, drawRadiation, drawRod, drawSlabs } from "./transfer";

export interface HeatflowLayout {
  width: number;
  height: number;
}

const HEIGHTS: Record<string, number> = { bar: 420, rod: 470, breeze: 380, radiation: 440, cooling: 470 };

export function computeHeatflowLayout(width: number, layers: ReadonlySet<string> = new Set()): HeatflowLayout {
  return { width, height: Object.entries(HEIGHTS).find(([layer]) => layers.has(layer))?.[1] ?? 400 };
}

const fixed = (v: number, digits: number) => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace("-", "−");

// ── Three scales ────────────────────────────────────────────────────────────

function drawScales(v: FlowView) {
  const { theme, r, width, numbers } = v;
  const [top, foot, high] = [64, 306, 300];
  const at = (c: number) => foot - ((c + HEAT_ZERO_CELSIUS) / (high + HEAT_ZERO_CELSIUS)) * (foot - top);
  const level = at(r("celsius"));
  title(v, "One temperature on three scales");
  line(v, 8, level, width - 8, level, theme.angle, 1.5, [4, 4]);
  const scales = [
    ["Celsius", ["−273.15", "0", "100"], `${flowPlain(r("celsius"))} °C`],
    ["Fahrenheit", ["−459.67", "32", "212"], `${fixed(r("fahrenheit"), 1)} °F`],
    ["Kelvin", ["0", "273.15", "373.15"], `${fixed(r("kelvin"), 2)} K`],
  ] as const;
  scales.forEach(([name, marks, reading], i) => {
    const x = (width * (i + 0.5)) / 3 + 12;
    words(v, name, x, 42, theme.text, "center");
    block(v, x - 3, level, 6, foot + 10 - level, theme.secant);
    disc(v, x, foot + 14, 10, theme.secant);
    trace(v, [[x - 7, foot + 6], [x - 7, top - 6], [x + 7, top - 6], [x + 7, foot + 6]], theme.axis, 1.5);
    [-HEAT_ZERO_CELSIUS, 0, 100].forEach((c, k) => {
      line(v, x - 13, at(c), x - 7, at(c), theme.muted);
      words(v, marks[k]!, x - 15, at(c) - (k === 0 ? 4 : 0), theme.muted, "right");
    });
    if (numbers) words(v, reading, x, foot + 40, theme.secant, "center", true);
  });
  caption(v, "Marks: absolute zero, melting ice, boiling water", 1, theme.muted);
  caption(v, "No single real thermometer covers all of this range", 0, theme.muted);
}

// ── The bar and the strip ───────────────────────────────────────────────────

/** How many times too large the growth of the bar is drawn. */
export const HEATFLOW_GROWTH = 100;

/** Points along a strip fixed at (x, y) that turns through `turn` in its length; positive turns bend down the canvas. */
export function heatflowArc(x: number, y: number, length: number, turn: number, offset = 0): Point[] {
  const n = 32;
  return Array.from({ length: n + 1 }, (_, i) => {
    const phi = (turn * i) / n;
    const s = (length * i) / n;
    const [dx, dy] = Math.abs(turn) < 1e-9 ? [s, 0] : [(length * Math.sin(phi)) / turn, (length * (1 - Math.cos(phi))) / turn];
    return [x + dx - offset * Math.sin(phi), y + dy + offset * Math.cos(phi)] as const;
  });
}

function drawBar(v: FlowView) {
  const { theme, r, width, numbers } = v;
  const bar = HEAT_BARS[HEAT_BAR_ORDER[Math.round(r("barMaterial", 1))] ?? "steel"];
  const change = r("deltaT");
  const ink = change > 0 ? theme.secant : change < 0 ? theme.sine : theme.text;
  const now = `${flowPlain(r("barTemp", 20))} °C`;
  title(v, change === 0 ? `${bar.label} bar at ${now}` : `${bar.label} bar ${change > 0 ? "warmed" : "cooled"} from ${HEATFLOW_BAR_START} °C to ${now}`);
  const x = 22;
  const long = 0.66 * (width - 30);
  const end = x + long * (1 + (HEATFLOW_GROWTH * r("lengthPercent")) / 100);
  line(v, x - 2, 40, x - 2, 108, theme.axis, 3);
  trace(v, [[x, 48], [x + long, 48], [x + long, 62], [x, 62], [x, 48]], theme.muted, 1.5, { dash: [4, 3] });
  words(v, `${HEATFLOW_BAR_START} °C`, x + long + 8, 55, theme.muted);
  block(v, x, 82, end - x, 14, ink, 0.8);
  words(v, now, Math.max(end, x + long) + 8, 89, ink);
  line(v, x + long, 48, x + long, 104, theme.angle, 1.5, [3, 3]);
  if (numbers) words(v, change === 0 ? `L = ${flowPlain(r("barLength", 10))} m` : `L = ${flowPlain(r("barLength", 10))} m, ΔL = αLΔT = ${flowFigures(r("growthMm"))} mm`, x, 124, theme.angle, "left", true);
  words(v, `Growth drawn ${HEATFLOW_GROWTH} times too large`, x, 145, theme.muted);

  // 20 cm of brass and steel, bent as it really bends.
  words(v, "Strip of brass and steel, 20 cm long", width / 2, 184, theme.text, "center", true);
  const [sx, sy, length] = [44, 256, Math.min(300, 0.7 * width)];
  const [turn, thick] = [r("stripTurn"), 6];
  block(v, sx - 16, sy - 20, 16, 40, theme.neutral, 0.8);
  line(v, sx, sy, sx + length, sy, theme.muted, 1.5, [4, 4]);
  trace(v, heatflowArc(sx, sy, length, turn, -thick / 2), theme.angle, thick);
  trace(v, heatflowArc(sx, sy, length, turn, thick / 2), theme.reference, thick);
  words(v, "brass", sx + 6, sy - 18, theme.angle);
  words(v, "steel", sx + 6, sy + 20, theme.muted);
  if (numbers && change !== 0) {
    const tip = heatflowArc(sx, sy, length, turn).at(-1)!;
    words(v, `${flowFigures(r("tipShift"))} mm`, tip[0], change > 0 ? tip[1] + 20 : tip[1] - 20, theme.angle, "center", true);
  }
  const perMetre = length / HEATFLOW_STRIP.length;
  caption(v, change > 0 ? "Brass grows more: the strip bends towards the steel" : change < 0 ? "Brass shrinks more: it bends towards the brass" : "At 20 °C the strip is straight", 2);
  caption(v, "The bend is drawn to scale", 1, theme.muted);
  caption(v, `The strip is drawn about ${Math.round((2 * thick) / (HEATFLOW_STRIP.thickness * perMetre))} times too thick`, 0, theme.muted);
}

// ── Water near 4 °C ─────────────────────────────────────────────────────────

/** Pixels for 1 cm³ in the neck, which is 1 cm² across, so also for 1 cm. */
const NECK = 34;

function drawWater(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  title(v, "1 kg of water near 4 °C");
  const [x, half, ring, foot, belly] = [64, (NECK * Math.sqrt(4 / Math.PI)) / 2, 164, 204, 46];
  const level = ring - r("extraVolume") * NECK;
  const wall = (s: number): Point[] => [[x + s * half, 74], [x + s * half, foot + belly - 8 - Math.sqrt(belly * belly - half * half)]];
  // The water of neck and bulb is one shape, so that no part of it is painted twice.
  const centre = foot + belly - 8;
  const mouth = Math.asin(half / belly);
  const round = (from: number, to: number) => ctx.arc(x, centre, belly, from, to);
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = theme.sine;
  ctx.beginPath();
  ctx.moveTo(x - half, level);
  ctx.lineTo(x + half, level);
  round(-Math.PI / 2 + mouth, 1.5 * Math.PI - mouth);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = theme.axis;
  ctx.lineWidth = 2;
  ctx.beginPath();
  round(-Math.PI / 2 + mouth, 1.5 * Math.PI - mouth);
  ctx.stroke();
  ctx.restore();
  for (const s of [-1, 1]) trace(v, wall(s), theme.axis, 2);
  line(v, x - half - 8, ring, x + half + 8, ring, theme.angle, 1.5, [3, 3]);
  words(v, "4 °C", x - half - 10, ring, theme.angle, "right");
  words(v, "Neck to scale,", 12, 316, theme.muted);
  words(v, "flask not", 12, 333, theme.muted);

  const left = 178;
  const plane = createPlane({ x: left, y: 74, width: width - left - 16, height: 214 }, [0, 20], [998, 1000.2]);
  drawPlane(ctx, plane, theme);
  trace(v, Array.from({ length: 101 }, (_, i) => plane.toPx(i / 5, heatWaterDensity(i / 5))), theme.sine, 2.5);
  const [px, py] = plane.toPx(HEATFLOW_DENSEST, heatWaterDensity(HEATFLOW_DENSEST));
  line(v, px, py, px, 288, theme.angle, 1.5, [3, 3]);
  disc(v, ...plane.toPx(r("waterTemp"), r("waterDensity", 1000)), 5.5, theme.text);
  words(v, "density, kg/m³", left, 50, theme.text);
  words(v, "temperature, °C", width - 16, 316, theme.text, "right");
  words(v, "starts at 998, not 0", width - 16, 333, theme.muted, "right");
  const trend = Math.round(r("waterTrend"));
  if (numbers) caption(v, `${flowPlain(r("waterTemp"))} °C: ${fixed(r("waterDensity"), 2)} kg/m³, ${fixed(r("extraVolume"), 2)} cm³ above the mark`, 1);
  caption(v, trend < 0 ? "Below 4 °C: water shrinks when it is warmed" : trend > 0 ? "Above 4 °C: water expands when it is warmed" : "At 4 °C water is densest", 0, theme.angle);
}

// ── Cooling ─────────────────────────────────────────────────────────────────

function drawCooling(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const [start, room, k, now, temp] = [r("startTemp", 80), r("roomTemp", 25), r("coolingConstant", 0.05), r("coolTime"), r("coolTemp")];
  title(v, "A closed can of hot water in the wind of a fan");

  // The fan and the can.
  const [fx, cy, can] = [40, 86, width / 2];
  for (let i = 0; i < 3; i++) {
    const a = v.clock * 9 + (i * 2 * Math.PI) / 3;
    line(v, fx, cy, fx + 6 * Math.sin(a), cy + 28 * Math.cos(a), theme.neutral, 6);
  }
  disc(v, fx, cy, 5, theme.neutral);
  line(v, fx, cy, fx, cy + 44, theme.neutral, 3);
  for (const dy of [-18, 0, 18]) arrow(ctx, fx + 22, cy + dy, can - 34, cy + dy, { color: theme.sine, width: 1.5, head: 7 });
  block(v, can - 24, cy - 32, 48, 64, theme.sine, 0.5);
  block(v, can - 24, cy - 32, 48, 64, theme.secant, Math.min(1, Math.max(0, (temp - 10) / 70)));
  trace(v, [[can - 24, cy - 32], [can + 24, cy - 32], [can + 24, cy + 32], [can - 24, cy + 32], [can - 24, cy - 32]], theme.axis, 2);
  if (numbers) words(v, `${flowFigures(temp)} °C`, can + 36, cy - 9, theme.secant, "left", true);
  words(v, `room ${flowPlain(room)} °C`, can + 36, cy + 11, theme.sine);

  const plane = createPlane({ x: 44, y: 162, width: width - 62, height: 206 }, [0, HEATFLOW_COOL_END], [0, 100]);
  drawPlane(ctx, plane, theme);
  words(v, "temperature, °C", 44, 148, theme.text);
  words(v, "time, minutes", width - 18, 396, theme.text, "right");
  const across = (t: number, ink: string, dash: number[]) => line(v, ...plane.toPx(0, t), ...plane.toPx(HEATFLOW_COOL_END, t), ink, 1.5, dash);
  across(room, theme.sine, [5, 4]);
  words(v, "room", width - 22, plane.toPx(0, room)[1] + 11, theme.sine, "right");
  across(room + HEATFLOW_STILL_LIMIT, theme.muted, [2, 4]);
  words(v, `${HEATFLOW_STILL_LIMIT} K above the room`, width - 22, plane.toPx(0, room + HEATFLOW_STILL_LIMIT)[1] - 10, theme.muted, "right");
  trace(v, Array.from({ length: 121 }, (_, i) => plane.toPx(i / 2, heatflowCooling(start, room, k, i / 2))), theme.secant, 2.5);
  // The tangent: its slope is the rate of cooling.
  const rate = r("coolingRate");
  const reach = Math.min(8, now, (100 - temp) / rate);
  const ahead = Math.min(8, HEATFLOW_COOL_END - now, temp / rate);
  line(v, ...plane.toPx(now - reach, temp + rate * reach), ...plane.toPx(now + ahead, temp - rate * ahead), theme.angle, 2);
  disc(v, ...plane.toPx(now, temp), 5.5, theme.text);
  if (numbers) {
    caption(v, `after ${flowFigures(now)} min: ${flowFigures(r("excess"))} K above the room`, 2);
    caption(v, `cooling at ${flowFigures(rate)} K per minute, the slope of the line`, 1, theme.angle);
  }
  caption(v, r("stillAir") === 1 ? "Within 30 K the law is fair in still air too" : "Without the fan the law would be rough here", 0, theme.muted);
}

export const heatflowRenderer: SimulationRenderer<HeatflowLayout> = {
  id: "heatflow",
  layout: (width, _graphs, layers) => computeHeatflowLayout(width, layers),

  draw(ctx, layout, input) {
    const { layers } = input;
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, layers, input.reducedMotion ?? false);
    if (layers.has("scales")) drawScales(view);
    else if (layers.has("bar")) drawBar(view);
    else if (layers.has("water")) drawWater(view);
    else if (layers.has("rod")) drawRod(view);
    else if (layers.has("slabs")) drawSlabs(view);
    else if (layers.has("breeze")) drawBreeze(view);
    else if (layers.has("radiation")) drawRadiation(view);
    else if (layers.has("cooling")) drawCooling(view);
  },
};
