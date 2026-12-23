/** What the XI-13 scenes (`spring`, `pendulum`) share: springs, blocks, walls, and graphs whose axes never change. */

import { block, flowPlain, type FlowView, line, type Point, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { createPlane, type Plane } from "../shared/plane";

export interface Ticks {
  x: readonly number[];
  y: readonly number[];
  /** Names over the graph and under its right end. A graph without `across` stands on another one and has no numbers below. */
  up: string;
  across?: string;
  /** Colour of the name. */
  ink?: string;
}

/** A graph with its numbers at the left and below, outside, so that no curve runs through them. */
export function drawGraph(v: FlowView, rect: Rect, [x0, x1]: readonly [number, number], [y0, y1]: readonly [number, number], ticks: Ticks): Plane {
  const { theme } = v;
  const plane = createPlane(rect, [x0, x1], [y0, y1]);
  const [right, foot] = [rect.x + rect.width, rect.y + rect.height];
  for (const at of ticks.x) {
    const [x] = plane.toPx(at, 0);
    line(v, x, rect.y, x, foot, theme.grid, 1);
    if (ticks.across) words(v, flowPlain(at), x, foot + 11, theme.muted, "center");
  }
  for (const at of ticks.y) {
    const [, y] = plane.toPx(0, at);
    line(v, rect.x, y, right, y, theme.grid, 1);
    words(v, flowPlain(at), rect.x - 8, y, theme.muted, "right");
  }
  const [, zero] = plane.toPx(0, Math.max(0, y0));
  line(v, rect.x, zero, right, zero, theme.axis, 1.25);
  line(v, rect.x, rect.y, rect.x, foot, theme.axis, 1.25);
  words(v, ticks.up, rect.x, rect.y - 12, ticks.ink ?? theme.text, "left", ticks.ink !== undefined);
  if (ticks.across) words(v, ticks.across, right, foot + 28, theme.text, "right");
  return plane;
}

/** The points of y = f(x) on a graph. */
export const curveOf = (plane: Plane, f: (x: number) => number, from = plane.xDomain[0], to = plane.xDomain[1], n = 300): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map((x) => plane.toPx(x, f(x)));

/** A coil spring between two points; it has the same number of turns however long it is. */
export function coil(v: FlowView, [x1, y1]: Point, [x2, y2]: Point, ink: string, turns = 8, half = 6) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const length = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [(-dy / length) * half, (dx / length) * half];
  const lead = Math.min(6, 0.12 * length) / length;
  const points: Point[] = [[x1, y1], [x1 + dx * lead, y1 + dy * lead]];
  for (let i = 0; i < 2 * turns; i++) {
    const share = lead + ((1 - 2 * lead) * (i + 0.5)) / (2 * turns);
    const side = i % 2 ? -1 : 1;
    points.push([x1 + dx * share + side * nx, y1 + dy * share + side * ny]);
  }
  points.push([x2 - dx * lead, y2 - dy * lead], [x2, y2]);
  trace(v, points, ink, 1.75);
}

/** A wall, with strokes on the side away from the spring: −1 to its left, 1 to its right. */
export function wall(v: FlowView, x: number, top: number, bottom: number, side: -1 | 1 = -1) {
  line(v, x, top, x, bottom, v.theme.neutral, 3);
  for (let y = top + 2; y < bottom - 4; y += 8) line(v, x + side * 2, y, x + side * 7, y + 5, v.theme.neutral, 1);
}

/** A beam that something hangs from. */
export function beam(v: FlowView, x: number, y: number, half: number) {
  line(v, x - half, y, x + half, y, v.theme.neutral, 3);
  for (let px = x - half + 4; px < x + half - 2; px += 9) line(v, px, y - 2, px + 5, y - 7, v.theme.neutral, 1);
}

/** The block, with its middle at (x, y). */
export function mass(v: FlowView, x: number, y: number, half: number, tall = half) {
  block(v, x - half, y - tall, 2 * half, 2 * tall, v.theme.sine, 0.85);
  trace(v, [[x - half, y - tall], [x + half, y - tall], [x + half, y + tall], [x - half, y + tall], [x - half, y - tall]], v.theme.axis, 1.25);
}

/** Part of a circle, angles measured from the right and turning up, as in mathematics. */
export const arcOf = (x: number, y: number, radius: number, from: number, to: number): Point[] => {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) / 0.06));
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map((a) => [x + radius * Math.cos(a), y - radius * Math.sin(a)]);
};
