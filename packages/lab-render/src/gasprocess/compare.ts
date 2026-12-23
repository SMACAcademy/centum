/** Two scenes of `gasprocess` that set one expansion beside another: isotherm and adiabat, and slow and free. New in Centum. */

import { GASPROCESS_EARTH_COLD, GASPROCESS_START, gasCurve, gasShare } from "@centum/physics-models";
import { block, caption, disc, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { arrow } from "../shared/draw";
import { type CylinderPlace, drawCylinder, drop, gasFixed, GASPROCESS_AXES, heatArrow, pvArea, pvCurve, pvPlane } from "./parts";
import type { GasprocessLayout } from "./renderer";

export function drawCompare(v: FlowView, { chart, compact, width }: GasprocessLayout) {
  const { theme, r, numbers } = v;
  const [p1, v2, iso, adia, gamma] = [r("compareP1", 299), r("compareV2", 20), r("isoPressure", 150), r("adiaPressure", 94), r("compareGamma", 5 / 3)];
  const v1 = GASPROCESS_START;
  const way = Math.sign(v2 - v1);
  title(v, `The same ${way < 0 ? "compression" : "expansion"}, with and without heat`);

  const nowV = v1 + (v2 - v1) * gasShare(v.clock);
  const floor = compact ? 186 : 232;
  const wide = compact ? 72 : 80;
  const centres = compact ? [0.27 * width, 0.75 * width] : [84, 242];
  const inks = [theme.curve, theme.cosine];
  [0, 1].forEach((i) => {
    const mid = centres[i]!;
    const place: CylinderPlace = { x: mid - wide / 2, floor, wide, scale: compact ? 4.6 : 6, most: 25 };
    words(v, i === 0 ? "isothermal" : "adiabatic", mid, 40, inks[i]!, "center", true);
    drawCylinder(v, place, nowV, i === 0 ? "bath" : "insulated");
    heatArrow(v, mid, floor + 20, i === 0 ? way : 0);
    if (numbers) words(v, `${gasFixed(i === 0 ? r("compareT1") : r("adiaTemp"))} K at the end`, mid, floor + 72, theme.text, "center");
  });

  const plane = pvPlane(v, chart, ...GASPROCESS_AXES);
  const right = chart.x + chart.width;
  for (const [x, name, ink, dash] of [[right - 142, "isotherm", theme.curve, []], [right - 58, "adiabat", theme.cosine, [6, 4]]] as const) {
    line(v, x - 24, chart.y - 12, x - 5, chart.y - 12, ink, 2.5, [...dash]);
    words(v, name, x, chart.y - 12, ink);
  }
  const curve = (exponent: number, from = 7, to = 26) => pvCurve(plane, from, to, (litres) => gasCurve(p1, exponent, litres));
  // Between the curves: the extra work of the isotherm.
  if (way !== 0) trace(v, [...curve(1, v1, nowV), ...curve(gamma, v1, nowV).reverse()], null, 0, { fill: theme.sine, alpha: 0.35 });
  trace(v, curve(1), theme.curve, 2.5);
  trace(v, curve(gamma), theme.cosine, 2.5, { dash: [6, 4] });
  const start = plane.toPx(v1, p1);
  disc(v, ...start, 5, theme.text);
  if (way <= 0 || plane.toPx(v2, 0)[0] - start[0] > 46) words(v, "start", start[0] + 9, start[1] - 10, theme.text);
  if (way !== 0) {
    const ends = ([[iso, theme.curve], [adia, theme.cosine]] as const).map(([p, ink]) => ({ p, ink, at: plane.toPx(v2, p) as Point })).sort((a, b) => b.p - a.p);
    drop(v, plane, ends[0]!.at);
    for (const end of ends) disc(v, ...end.at, 4.5, end.ink);
    if (numbers) {
      const [x, high] = ends[0]!.at;
      const room = x + 66 < right;
      // Too near the axis for a label under the lower point: then both stand above the upper one.
      const low = ends[1]!.at[1] > plane.toPx(0, 0)[1] - 24;
      const above = high - (room ? 10 : 20);
      const beside = (i: 0 | 1, y: number) => words(v, `${gasFixed(ends[i]!.p)} kPa`, room ? x + 7 : right, y, ends[i]!.ink, room ? "left" : "right", true);
      beside(0, low ? above - 16 : above);
      if (low) beside(1, above);
      else words(v, `${gasFixed(ends[1]!.p)} kPa`, x - 6, ends[1]!.at[1] + 13, ends[1]!.ink, "right", true);
    }
  }
  if (numbers) {
    caption(v, `At the start, for each litre, the isotherm falls ${gasFixed(r("isoSlope"), 1)} kPa`, 3);
    caption(v, `and the adiabat ${gasFixed(r("adiaSlope"), 1)} kPa: γ = ${gasFixed(gamma, 2)} times as steep`, 2);
    caption(v, way === 0 ? "No change of volume: no work" : `Shaded: ${gasFixed(r("extraWork"))} J, the difference between the works`, 1, theme.sine);
  }
  caption(v, r("adiaTemp", 227) < GASPROCESS_EARTH_COLD ? `Without heat it cools to ${gasFixed(r("adiaTemp"))} K: no place on Earth is so cold` : way > 0 ? "Without heat the gas cools, so its pressure falls more" : way < 0 ? "Without heat the gas warms, so its pressure rises more" : "Both curves pass through the starting point", 0, theme.cosine);
}

/** Ends of the axes of the two small diagrams, L and kPa. */
const SMALL = [27, 360] as const;

/** Places of the molecules drawn, as shares of the width and of the height. */
const DOTS: readonly Point[] = Array.from({ length: 26 }, (_, i) => [((i + 0.5) / 26) * 0.94 + 0.03, ((i * 0.618034 + 0.3) % 1) * 0.84 + 0.08]);

export function drawFree(v: FlowView, { compact, width }: GasprocessLayout) {
  const { ctx, theme, r, numbers } = v;
  const [p1, v2, p2, work] = [r("freeP1", 266), r("freeV2", 25), r("freeP2", 106), r("slowWork")];
  const v1 = GASPROCESS_START;
  title(v, `One gas, ${gasFixed(v1)} L to ${gasFixed(v2, v2 % 1 ? 1 : 0)} L, in two ways`);
  const gap = compact ? 12 : 48;
  const col = (width - 24 - gap) / 2;
  const share = gasShare(v.clock);
  // The gas rushes: a free expansion is over long before a slow one.
  const rush = Math.min(1, share * 6);
  const [y, tall] = [66, 58];

  [0, 1].forEach((i) => {
    const slow = i === 0;
    const left = 12 + i * (col + gap);
    const mid = left + col / 2;
    words(v, slow ? "Slow, against a piston" : "Free, into a vacuum", mid, 42, slow ? theme.sine : theme.angle, "center", true);

    // The vessel, lying down: its length is to scale.
    const x = left + 12;
    const scale = (col - 24) / 25;
    const now = slow ? v1 + (v2 - v1) * share : v1 + (v2 - v1) * rush;
    const wall = x + (slow ? 25 : v2) * scale;
    if (slow) block(v, x - 3, y + tall + 3, wall - x + 3, 12, theme.sine, 0.4);
    else {
      block(v, x - 13, y - 13, wall - x + 26, 10, theme.reference, 0.6);
      block(v, x - 13, y + tall + 3, wall - x + 26, 10, theme.reference, 0.6);
      block(v, x - 13, y - 3, 10, tall + 6, theme.reference, 0.6);
      block(v, wall + 3, y - 3, 10, tall + 6, theme.reference, 0.6);
    }
    // While the gas rushes it does not fill any part evenly, so only its molecules are drawn.
    if (slow || rush === 1) block(v, x, y, now * scale, tall, theme.curve, 0.3);
    for (const [fx, fy] of DOTS) disc(v, x + fx * now * scale, y + fy * tall, 1.8, theme.text, { alpha: 0.75 });
    if (slow) {
      const face = x + now * scale;
      block(v, face, y + 1, 6, tall - 2, theme.neutral);
      arrow(ctx, face - 32, y + tall / 2, face - 3, y + tall / 2, { color: theme.sine, width: 4, head: 11 });
      trace(v, [[wall, y], [x, y], [x, y + tall], [wall, y + tall]], theme.axis, 2);
      words(v, "large bath", x, y + tall + 25, theme.muted);
    } else {
      trace(v, [[x, y], [wall, y], [wall, y + tall], [x, y + tall], [x, y]], theme.axis, 2);
      line(v, x + v1 * scale, y + 1, x + v1 * scale, y + tall - 1, theme.angle, 2, [5, 5]);
      words(v, "insulated; dashed: old wall", left, y + tall + 25, theme.muted);
    }

    // Its diagram.
    const rect = { x: left + 38, y: 196, width: col - 46, height: compact ? 116 : 130 };
    const plane = pvPlane(v, rect, ...SMALL);
    const [from, to] = [plane.toPx(v1, p1), plane.toPx(v2, p2)];
    if (slow) {
      const pressure = (litres: number) => gasCurve(p1, 1, litres);
      if (now - v1 > 1e-6) pvArea(v, plane, pvCurve(plane, v1, now, pressure), theme.sine);
      trace(v, pvCurve(plane, v1, v2, pressure), theme.angle, 2.5);
    } else words(v, "no path", Math.min((from[0] + to[0]) / 2 + 8, rect.x + rect.width - 46), Math.min(from[1], to[1]) + 4, theme.muted);
    disc(v, ...from, 4.5, theme.text);
    disc(v, ...to, 4.5, theme.angle);

    if (numbers) {
      const foot = rect.y + rect.height + 48;
      const value = slow ? `${gasFixed(work)} J` : "0";
      words(v, `Q = ${value}`, left + 38, foot, theme.secant, "left", true);
      words(v, `W = ${value}`, left + 38, foot + 18, theme.sine, "left", true);
      words(v, "ΔU = 0", left + 38, foot + 36, theme.cosine, "left", true);
    }
  });

  caption(v, "Same start and same end; the way between is different", 2);
  caption(v, "While it rushes, the free gas has no single pressure", 1, theme.muted);
  caption(v, numbers ? `To bring it back you must do at least ${gasFixed(r("backWork"))} J of work` : "It never goes back by itself", 0, theme.angle);
}
