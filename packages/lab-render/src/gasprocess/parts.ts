/** What the XI-11 scenes (`gasprocess`, `heatengine`) share: a cylinder with its surroundings, and a P–V diagram. */

import { block, type FlowView, line, type Point, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { arrow } from "../shared/draw";
import { createPlane, drawPlane, type Plane } from "../shared/plane";

export const gasFixed = (v: number, digits = 0) => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace("-", "−");

/** Q as the sum of ΔU and W in whole joules, so that the numbers on the canvas add up. */
export function gasSum(energy: number, work: number): [heat: string, energy: string, work: string] {
  const [e, w] = [Math.round(energy), Math.round(work)];
  return [gasFixed(e + w), gasFixed(e), w < 0 ? `(${gasFixed(w)})` : gasFixed(w)];
}

export interface CylinderPlace {
  /** Inner left edge and floor. */
  x: number;
  floor: number;
  wide: number;
  /** Pixels for one litre, and the largest volume that must fit. */
  scale: number;
  most: number;
}

/** What surrounds the gas: a bath or a body of one temperature, insulation, a heater under a loaded piston, or a locked piston. */
export type GasWalls = "bath" | "insulated" | "loaded" | "locked" | "plain";

const JACKET = 13;

/** A cylinder with the gas at `litres`; the height of the gas is to scale. Returns the y of the top of the piston. */
export function drawCylinder(v: FlowView, place: CylinderPlace, litres: number, walls: GasWalls, jacket = v.theme.sine): number {
  const { theme } = v;
  const { x, floor, wide, scale, most } = place;
  const level = floor - litres * scale;
  const rim = floor - most * scale - 10;
  if (walls === "bath" || walls === "insulated") {
    const [ink, alpha] = walls === "bath" ? [jacket, 0.4] : [theme.reference, 0.6];
    const top = walls === "bath" ? floor - 0.7 * most * scale : rim;
    block(v, x - 3 - JACKET, top, JACKET, floor + 3 - top, ink, alpha);
    block(v, x + wide + 3, top, JACKET, floor + 3 - top, ink, alpha);
    block(v, x - 3 - JACKET, floor + 3, wide + 6 + 2 * JACKET, JACKET, ink, alpha);
  }
  block(v, x, level, wide, floor - level, theme.curve, 0.4);
  block(v, x + 2, level - 7, wide - 4, 7, theme.neutral);
  trace(v, [[x, rim], [x, floor], [x + wide, floor], [x + wide, rim]], theme.axis, 2.5);
  if (walls === "loaded") block(v, x + wide / 2 - 20, level - 23, 40, 16, theme.neutral, 0.75);
  if (walls === "locked") for (const px of [x - 12, x + wide - 2]) block(v, px, level - 15, 14, 7, theme.angle);
  return level - 7;
}

/** An arrow for heat under a cylinder: up into the gas, or down out of it. */
export function heatArrow(v: FlowView, x: number, y: number, way: number) {
  const { theme } = v;
  if (way === 0) return words(v, "no heat", x, y + 34, theme.muted, "center");
  arrow(v.ctx, x, way > 0 ? y + 24 : y, x, way > 0 ? y : y + 24, { color: theme.secant, width: 4, head: 11 });
  words(v, way > 0 ? "heat in" : "heat out", x, y + 34, theme.secant, "center");
}

/** A P–V diagram: litres and kPa on fixed axes that start at 0. */
export function pvPlane(v: FlowView, rect: Rect, litres: number, kpa: number): Plane {
  const plane = createPlane(rect, [0, litres], [0, kpa]);
  drawPlane(v.ctx, plane, v.theme);
  words(v, "P, kPa", rect.x, rect.y - 12, v.theme.text);
  words(v, "V, L", rect.x + rect.width, rect.y + rect.height + 28, v.theme.text, "right");
  return plane;
}

/** Points of a curve P(V) between two volumes. */
export const pvCurve = (plane: Plane, from: number, to: number, pressure: (litres: number) => number, n = 60): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map((litres) => plane.toPx(litres, pressure(litres)));

/** The area between a path and the V axis, filled once. */
export function pvArea(v: FlowView, plane: Plane, path: readonly Point[], colour: string) {
  const [, foot] = plane.toPx(0, 0);
  trace(v, [[path[0]![0], foot], ...path, [path.at(-1)![0], foot]], null, 0, { fill: colour, alpha: 0.28 });
}

/** Ends of the axes of `gasprocess`, L and kPa: room for the largest volume and the highest pressure that the sliders allow. */
export const GASPROCESS_AXES = [27, 640] as const;

/** A dashed line down from a point to the V axis. */
export const drop = (v: FlowView, plane: Plane, [x, y]: Point) => line(v, x, y, x, plane.toPx(0, 0)[1], v.theme.muted, 1, [3, 4]);
