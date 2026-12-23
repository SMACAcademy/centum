// Ported from Lumen simulation-renderer@83050d8 (flow/renderer.ts). Centum:
// - The lift: pistons, strokes and bores on one scale; the car moves only when the push is enough, and its weight is drawn.
// - The pipe: speed arrows on one scale in both parts; the scene says that the water heights are on another scale.
// - The plate is pulled and dragged with equal and opposite forces. No profile and no number once the layers break up.
// - The ball: forces tip to tail on a ball drawn large, the column with its mark at the true place, slow motion said in words.
//   Where Stokes' law fails there is no curve and no speed; Lumen still printed one.
// - The dye drifts with the flow (Lumen's eddies ran upstream), the pipe is drawn in proportion, and a Reynolds number beyond
//   the end of the scale says so instead of sitting at the end of it.
// - Drops, bubbles and tubes are in surface.ts. Words are only in the theme roles with text contrast.
/** Fluids in motion, one scene for each layer. Numbers are written only with the labels layer. */

import {
  FLOW_BALL_ORDER,
  FLOW_BALLS,
  FLOW_CAR_MASS,
  FLOW_FALL_DEPTH,
  FLOW_PLATE_AREA,
  FLOW_TANK_HEIGHT,
  FLOW_WIDE_AREA,
  FLUID_G,
  FLUID_VISCOUS,
  FLUID_VISCOUS_ORDER,
} from "@centum/physics-models";
import { arrow } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";
import { block, caption, disc, flowFigures, flowPlain, flowTime, flowView, type FlowView, line, type Point, scaleBar, title, trace, words } from "./draw";
import { drawCapillary, drawDrops } from "./surface";

export interface FlowLayout {
  width: number;
  height: number;
  compact: boolean;
}

export function computeFlowLayout(width: number, layers: ReadonlySet<string> = new Set()): FlowLayout {
  const compact = width < 560;
  const height = layers.has("fall") && compact ? 590 : layers.has("capillary") ? 460 : 400;
  return { width, height, compact };
}

const viscous = (index: number) => FLUID_VISCOUS[FLUID_VISCOUS_ORDER[Math.round(index)] ?? "water"];
const wrap = (x: number, size: number) => ((x % size) + size) % size;

// ── The lift ────────────────────────────────────────────────────────────────

function drawLift(v: FlowView) {
  const { ctx, theme, r, width, numbers, pulse } = v;
  const bore = (area: number) => Math.sqrt((4 * area) / Math.PI);
  // One scale, pixels for a centimetre, for the bores and for the strokes: the widest piston is 50.5 cm across.
  const s = Math.min(4.6, (0.4 * width) / bore(2000));
  const [w1, w2] = [s * bore(r("smallArea", 10)), s * bore(r("largeArea", 500))];
  const [cx1, cx2] = [0.2 * width, width - 14 - 0.5 * s * bore(2000)];
  const [rest, floor] = [188, 304];
  const [y1, y2] = [rest + r("stroke") * pulse * s, rest - r("rise") * pulse * s];
  const lifts = r("lifts") === 1;
  title(v, "A hydraulic lift under a 1000 kg car");

  block(v, cx1 - w1 / 2, y1, w1, floor - y1, theme.angle, 0.3);
  block(v, cx2 - w2 / 2, y2, w2, floor - y2, theme.angle, 0.3);
  block(v, cx1 - w1 / 2, floor, cx2 - cx1 + (w1 + w2) / 2, 16, theme.angle, 0.3);
  trace(v, [[cx1 - w1 / 2, rest - 26], [cx1 - w1 / 2, floor + 16], [cx2 + w2 / 2, floor + 16], [cx2 + w2 / 2, rest - 26]], theme.axis, 2);
  trace(v, [[cx1 + w1 / 2, rest - 26], [cx1 + w1 / 2, floor], [cx2 - w2 / 2, floor], [cx2 - w2 / 2, rest - 26]], theme.axis, 2);
  block(v, cx1 - w1 / 2, y1 - 6, w1, 6, theme.neutral);
  block(v, cx2 - w2 / 2, y2 - 6, w2, 6, theme.neutral);

  // The car stands on the large piston.
  const car = 76;
  const body = y2 - 6 - 24;
  block(v, cx2 - car / 2, body + 4, car, 14, theme.sine, 0.85);
  block(v, cx2 - car * 0.28, body - 7, car * 0.56, 11, theme.sine, 0.85);
  for (const k of [-0.3, 0.3]) disc(v, cx2 + k * car, body + 19, 5, theme.text);

  // The push down on the small piston; the push up on the large one against the weight. Arrows give directions only.
  arrow(ctx, cx1, y1 - 58, cx1, y1 - 8, { color: theme.secant, width: 3, head: 9 });
  words(v, numbers ? `F₁ = ${flowPlain(r("effort"))} N` : "F₁", cx1 + w1 / 2 + 9, y1 - 36, theme.secant, "left", true);
  arrow(ctx, cx2, y2 + 52, cx2, y2 + 3, { color: theme.secant, width: 3, head: 9 });
  words(v, "F₂", cx2 + 9, y2 + 40, theme.secant, "left", true);
  arrow(ctx, cx2, body - 52, cx2, body - 10, { color: theme.cosine, width: 3, head: 9 });
  words(v, `${FLOW_CAR_MASS} kg`, cx2, body - 64, theme.cosine, "center", true);
  if (r("stroke") * pulse * s > 12) {
    const x = cx1 - w1 / 2 - 12;
    arrow(ctx, x, rest, x, y1, { color: theme.angle, width: 1.5, head: 6, double: true });
    words(v, "d₁", x - 6, (rest + y1) / 2, theme.angle, "right", true);
  }
  words(v, numbers ? `A₁ = ${flowPlain(r("smallArea"))} cm²` : "A₁", cx1, floor + 30, theme.muted, "center");
  words(v, numbers ? `A₂ = ${flowPlain(r("largeArea"))} cm²` : "A₂", cx2, floor + 30, theme.muted, "center");
  if (numbers) words(v, `P = ${flowFigures(r("liftPressure"))} kPa`, (cx1 + cx2 - w2 / 2 + w1 / 2) / 2, floor - 14, theme.angle, "center", true);
  words(v, "Pistons to scale, car and arrows not", width / 2, 48, theme.muted, "center");
  if (!lifts) {
    caption(v, `F₂ = ${flowFigures(r("liftForce"))} N is less than the car’s ${flowFigures(r("carWeight"))} N: no movement`, 1, theme.secant);
    caption(v, `F₁ must be at least ${flowFigures(r("neededEffort"))} N`, 0, theme.secant);
  } else if (numbers) {
    caption(v, `F₂ = ${flowFigures(r("liftForce"))} N; the car’s weight is ${flowFigures(r("carWeight"))} N`, 1);
    caption(v, `${flowPlain(r("stroke"))} cm down here lifts the car ${flowFigures(r("rise"))} cm`, 0);
  }
}

// ── The pipe ────────────────────────────────────────────────────────────────

/** Pixels for a centimetre of water in the open tubes. */
const HEAD = 3.2;
const WIDE = 32;

function drawPipe(v: FlowView, streamlines: boolean) {
  const { ctx, theme, r, width, numbers } = v;
  const a2 = r("throatArea", 3);
  const [left, right, cy] = [16, width - 16, 262];
  const span = right - left;
  const narrow = WIDE * Math.sqrt(a2 / FLOW_WIDE_AREA);
  title(v, "Water in a level pipe with a narrow throat");
  /** Half the bore at a share of the length. */
  const half = (f: number) => {
    const edge = Math.min(Math.abs(f - 0.5), 0.2);
    const share = edge <= 0.08 ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (edge - 0.08)) / 0.12);
    return WIDE + (narrow - WIDE) * share;
  };
  const N = 80;
  const row = (k: number): Point[] => Array.from({ length: N + 1 }, (_, i) => [left + (span * i) / N, cy + k * half(i / N)] as const);
  trace(v, [...row(-1), ...row(1).reverse()], null, 0, { fill: theme.sine, alpha: 0.25 });
  for (const k of [-1, 1]) trace(v, row(k), theme.axis, 2);
  const rows = [-0.75, -0.4, 0.4, 0.75];
  if (streamlines) for (const k of rows) trace(v, row(k), theme.sine, 1);

  // Dots spaced by the volume between them: they spread out and hurry where the pipe is narrow.
  const volume = [0];
  for (let i = 1; i <= N; i++) volume.push(volume[i - 1]! + (span / N) * (half((i - 0.5) / N) / WIDE) ** 2);
  const total = volume[N]!;
  const gap = total / 9;
  for (let u = wrap(v.clock * r("inletSpeed") * 90, gap), i = 1; u < total; u += gap) {
    while (volume[i]! < u) i++;
    const f = (i - 1 + (u - volume[i - 1]!) / (volume[i]! - volume[i - 1]!)) / N;
    for (const k of rows) disc(v, left + span * f, cy + k * half(f), 2.5, theme.sine);
  }

  // Open tubes: the water stands P/ρg above the middle of the pipe.
  const [t1, t2] = [left + 0.13 * span, left + 0.5 * span];
  const y0 = cy - r("wideHead") * HEAD;
  line(v, t1, y0, t2 + 60, y0, theme.muted, 1, [4, 4]);
  line(v, left, cy, right, cy, theme.muted, 1, [2, 4]);
  for (const [x, head, roof, name] of [[t1, r("wideHead"), cy - WIDE, "h₁"], [t2, r("throatHead"), cy - narrow, "h₂"]] as const) {
    const y = cy - head * HEAD;
    block(v, x - 5, y, 10, roof - y, theme.sine, 0.6);
    for (const s of [-6, 6]) line(v, x + s, 74, x + s, roof, theme.axis, 1.5);
    words(v, numbers ? `${name} = ${flowFigures(head)} cm` : name, x + 12, Math.min(y + 14, cy - WIDE - 10), theme.sine, "left", true);
  }
  // Speeds on one scale.
  const per = Math.min(34, span * 0.075);
  for (const [x, speed] of [[t1, r("inletSpeed")], [t2, r("throatSpeed")]] as const) arrow(ctx, x - (speed * per) / 2, cy, x + (speed * per) / 2, cy, { color: theme.tangent, width: 3, head: 8 });
  words(v, numbers ? `A₁ = ${FLOW_WIDE_AREA} cm²` : "A₁", t1, cy + WIDE + 14, theme.muted, "center");
  words(v, numbers ? `A₂ = ${flowPlain(a2)} cm²` : "A₂", t2, cy + WIDE + 14, theme.muted, "center");
  words(v, "Water heights drawn on a smaller scale than the pipe", width / 2, 50, theme.muted, "center");
  if (!numbers) return;
  words(v, `v₁ = ${flowFigures(r("inletSpeed"))} m/s`, t1, cy + WIDE + 31, theme.text, "center");
  words(v, `v₂ = ${flowFigures(r("throatSpeed"))} m/s`, t2, cy + WIDE + 31, theme.text, "center");
  caption(v, `${flowFigures(r("flowRate"))} cm³ passes every section each second`, 1);
  caption(v, r("pressureDrop") > 0 ? `faster in the throat, and ${flowFigures(r("pressureDrop"))} Pa less pressure there` : "no throat: the same speed and pressure", 0);
}

// ── The hole in the tank ────────────────────────────────────────────────────

function drawEfflux(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const [h, speed, range] = [r("holeDepth"), r("effluxSpeed"), r("jetRange")];
  const [ground, left, tank] = [326, 16, 66];
  const s = Math.min(236, width - left - tank - 40) / FLOW_TANK_HEIGHT;
  const surface = ground - FLOW_TANK_HEIGHT * s;
  const hole = left + tank;
  title(v, "Water from a hole in a wide open tank");
  const jet = (depth: number): Point[] => {
    const out = Math.sqrt(2 * FLUID_G * depth);
    const end = Math.sqrt((2 * (FLOW_TANK_HEIGHT - depth)) / FLUID_G);
    return Array.from({ length: 41 }, (_, i) => {
      const t = (end * i) / 40;
      return [hole + out * t * s, surface + (depth + 0.5 * FLUID_G * t * t) * s] as const;
    });
  };
  line(v, 6, ground, width - 6, ground, theme.neutral, 3);
  block(v, left, surface, tank, ground - surface, theme.sine, 0.3);
  line(v, left, surface, hole, surface, theme.sine, 2);
  const y = surface + h * s;
  trace(v, [[left, surface - 14], [left, ground], [hole, ground], [hole, y + 3]], theme.axis, 2.5);
  trace(v, [[hole, y - 3], [hole, surface - 14]], theme.axis, 2.5);
  // A hole as far from the ground as this one is from the surface sends its jet to the same place.
  const twin = Math.abs(h - 0.5) > 0.02;
  if (twin) trace(v, jet(FLOW_TANK_HEIGHT - h), theme.muted, 1.5, { dash: [4, 4] });
  trace(v, jet(h), theme.sine, 3);
  const end = r("flightTime");
  for (let i = 0; i < 4; i++) {
    const t = end * wrap(v.clock / 2 / end + i / 4, 1);
    disc(v, hole + speed * t * s, y + 0.5 * FLUID_G * t * t * s, 3.5, theme.sine);
  }
  const reach = speed * 13;
  arrow(ctx, hole + 2, y, hole + 2 + reach, y, { color: theme.tangent, width: 3, head: 8 });
  const x = left + tank * 0.62;
  arrow(ctx, x, surface, x, y, { color: theme.angle, width: 1.5, head: 6, double: true });
  words(v, "h", x - 7, Math.max((surface + y) / 2, surface + 9), theme.angle, "right", true);
  words(v, numbers ? `v = ${flowFigures(speed)} m/s` : "v", hole + (h > 0.8 ? Math.max(reach, range * s) : reach) + 10, y - 3, theme.text, "left", true);
  const land = hole + range * s;
  arrow(ctx, hole, ground + 11, land, ground + 11, { color: theme.angle, width: 1.5, head: 6, double: true });
  if (numbers) words(v, `R = ${flowFigures(range)} m`, (hole + land) / 2, ground + 25, theme.angle, "center", true);
  if (twin) words(v, "dashed: a hole h above the ground", width - 10, surface - 26, theme.muted, "right");
  if (!numbers) return;
  words(v, "water 1 m deep", left, surface - 26, theme.muted);
  caption(v, `h = ${flowPlain(h)} m: v = √(2gh) = ${flowFigures(speed)} m/s`, 0);
}

// ── The plate and the layers ────────────────────────────────────────────────

function drawShear(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const liquid = viscous(r("layerLiquid", 2));
  const name = liquid.label.toLowerCase();
  const ink = r("layerLiquid", 2) === 0 ? theme.sine : theme.angle;
  title(v, `A plate pulled over a layer of ${name}`);
  const [left, right, floor] = [22, width - 22, 286];
  const perMm = 15;
  const gap = r("gap", 4);
  const top = floor - gap * perMm;
  const [p1, p2] = [left + 58, right - 58];
  const steady = r("inLayers") === 1;
  block(v, left, top, right - left, floor - top, ink, 0.25);
  block(v, left, floor, right - left, 9, theme.neutral, 0.7);
  block(v, p1, top - 11, p2 - p1, 11, theme.neutral);
  words(v, "this plate is fixed", left, floor + 22, theme.muted);

  // Dots carried by the liquid: each layer moves in proportion to its height.
  const speed = r("plateSpeed", 20);
  for (let k = 0; k <= 4; k++) {
    for (let i = 0; i < 6; i++) {
      // Out of the steady layers a dot wanders up and down.
      const f = steady ? k / 4 : 0.5 + 0.5 * Math.sin(k * 2.1 + i * 3.7 + v.clock * 3);
      disc(v, left + 6 + wrap((i * (right - left)) / 6 + v.clock * speed * f * 3, right - left - 12), floor - f * (floor - top - 6) - 3, 2.2, theme.muted);
    }
  }
  // The pull, and the drag of the liquid that balances it.
  arrow(ctx, p2, top - 6, p2 + 48, top - 6, { color: theme.secant, width: 3, head: 9 });
  words(v, "F", p2 + 24, top - 20, theme.secant, "center", true);
  arrow(ctx, p1, top - 6, p1 - 48, top - 6, { color: theme.cosine, width: 3, head: 9 });
  words(v, "drag", p1 - 24, top - 20, theme.cosine, "center", true);
  if (steady) {
    const x = p1 + 26;
    const long = (speed / 50) * (p2 - x - 40);
    line(v, x, floor, x, top, theme.tangent, 1);
    line(v, x, floor, x + long, top, theme.tangent, 1.5, [4, 3]);
    for (const f of [0.25, 0.5, 0.75, 1]) if (f * long > 3) arrow(ctx, x, floor - f * (floor - top), x + f * long, floor - f * (floor - top), { color: theme.tangent, width: 2, head: 7 });
  }
  arrow(ctx, right - 14, top, right - 14, floor, { color: theme.angle, width: 1.5, head: 6, double: true });
  words(v, numbers ? `d = ${flowPlain(gap)} mm` : "d", right, floor + 22, theme.text, "right", true);
  words(v, numbers ? `plate: v = ${flowPlain(speed)} cm/s` : "v", (p1 + p2) / 2, top - 26, theme.text, "center", true);
  // The plate is a square of side √A; the layer is on a much larger scale.
  const thicker = (perMm * 10) / ((p2 - p1) / (Math.sqrt(FLOW_PLATE_AREA) * 100));
  words(v, `Layer drawn about ${Math.round(thicker)} times too thick for the plate`, width / 2, 340, theme.muted, "center");
  if (!steady) {
    caption(v, `Re = ${flowFigures(r("layerReynolds"))}: the layers no longer slide steadily`, 1, theme.secant);
    caption(v, "so F = ηAv/d gives no number here", 0, theme.secant);
  } else if (numbers) {
    caption(v, `velocity gradient v/d = ${flowFigures(r("gradient"))} s⁻¹`, 1);
    caption(v, `F = ηA(v/d) = ${flowFigures(r("dragForce"))} N`, 0);
  }
}

// ── The falling ball ────────────────────────────────────────────────────────

function drawFall(v: FlowView, compact: boolean) {
  const { ctx, theme, r, width, numbers } = v;
  const liquid = viscous(r("fallLiquid", 2));
  const ball = FLOW_BALLS[FLOW_BALL_ORDER[Math.round(r("ball"))] ?? "steel"];
  const holds = r("stokesHolds") === 1;
  const ink = r("fallLiquid", 2) === 0 ? theme.sine : theme.angle;
  title(v, `${ball.label} ball, r = ${flowPlain(r("ballRadius"))} mm, in ${liquid.label.toLowerCase()}`);

  // The column, its mark 30 cm under the surface at the true place.
  const [left, wide, top, mark] = [52, 46, 58, 268];
  block(v, left, top, wide, mark + 26 - top, ink, 0.28);
  line(v, left, top, left + wide, top, ink, 2);
  trace(v, [[left, top - 12], [left, mark + 26], [left + wide, mark + 26], [left + wide, top - 12]], theme.axis, 2);
  line(v, left - 6, mark, left + wide + 6, mark, theme.text, 1.5, [5, 4]);
  words(v, "0", left - 10, top, theme.muted, "right");
  words(v, `${FLOW_FALL_DEPTH * 100} cm`, left - 10, mark, theme.muted, "right");
  const share = holds ? r("fallDepth") / (FLOW_FALL_DEPTH * 100) : 0;
  disc(v, left + wide / 2, top + share * (mark - top), 5, theme.point);

  // The forces on the ball, drawn large and to scale with each other: upwards ones tip to tail.
  const fx = compact ? 0.62 * width : 196;
  const fy = 150;
  const R = 20;
  const long = 82 / r("weight", 1);
  disc(v, fx, fy, R, theme.neutral, { alpha: 0.75 });
  const down = fy + r("weight") * long;
  const up = fy - r("upthrust") * long;
  arrow(ctx, fx, fy, fx, down, { color: theme.cosine, width: 3, head: 8 });
  words(v, "weight", fx + 28, down - 8, theme.cosine, "left", true);
  arrow(ctx, fx, fy, fx, up, { color: theme.sine, width: 3, head: 8 });
  const drag = r("stokesDrag") * long;
  if (holds && drag > 1) {
    arrow(ctx, fx, up, fx, up - drag, { color: theme.angle, width: 3, head: 8 });
    words(v, "drag", fx + 28, Math.min(up - drag / 2, fy - 20), theme.angle, "left", true);
  }
  words(v, "upthrust", fx + 28, holds ? Math.min(fy + 4, (fy + up) / 2 + 8) : (fy + up) / 2, theme.sine, "left", true);
  words(v, "ball drawn large in both places", fx, 254, theme.muted, "center");
  if (holds) {
    const scale = r("playScale");
    words(v, scale < 1 ? "Play: slow motion" : "Play: speeded up", fx, 275, theme.muted, "center");
    words(v, `1 s stands for ${flowTime(scale)}`, fx, 292, theme.muted, "center");
  } else {
    const [mx, my] = compact ? [width / 2, 350] : [(fx + width) / 2 + 40, 130];
    words(v, "Stokes’ law does not hold here", mx, my, theme.secant, "center", true);
    words(v, "The law is for a slow ball in smooth flow.", mx, my + 26, theme.text, "center");
    words(v, "This one is faster: its drag is more than 6πηrv.", mx, my + 45, theme.text, "center");
    words(v, "No speed is given.", mx, my + 64, theme.text, "center");
    caption(v, `With 6πηrv the ball would reach Re = ${flowFigures(r("ballReynolds"))}`, 1, theme.secant);
    caption(v, "The law is good only up to about Re = 1", 0, theme.secant);
    return;
  }

  // Speed against time, for the first 6τ.
  const [vt, tau] = [r("terminalVelocity"), r("timeConstant")];
  const [per, speedUnit] = vt >= 0.1 ? [1, "cm/s"] : vt >= 0.01 ? [10, "mm/s"] : [1e4, "µm/s"];
  const [mult, timeUnit] = tau >= 0.02 ? [1, "ms"] : [1000, "µs"];
  const rect = compact ? { x: 52, y: 336, width: width - 70, height: 156 } : { x: 336, y: 62, width: width - 356, height: 222 };
  const plane = createPlane(rect, [0, 6 * tau * mult], [0, 1.2 * vt * per]);
  drawPlane(ctx, plane, theme);
  const [, limit] = plane.toPx(0, vt * per);
  line(v, rect.x, limit, rect.x + rect.width, limit, theme.angle, 1.5, [5, 4]);
  words(v, "terminal velocity", rect.x + rect.width - 4, limit - 9, theme.angle, "right", true);
  trace(v, Array.from({ length: 61 }, (_, i) => plane.toPx((i / 10) * tau * mult, vt * per * (1 - Math.exp(-i / 10)))), theme.curve, 2.5);
  const now = r("fallTime") * 1000;
  disc(v, ...plane.toPx(Math.min(now, 6 * tau) * mult, r("fallSpeed") * per), 5, theme.text);
  words(v, `speed, ${speedUnit}`, rect.x, rect.y - 11, theme.text);
  words(v, `time, ${timeUnit}`, rect.x + rect.width, rect.y + rect.height + 27, theme.text, "right");
  if (now > 6 * tau * 1.0001) words(v, "after this it stays at that speed", rect.x + rect.width - 4, limit + 16, theme.text, "right");
  if (!numbers) return;
  caption(v, `${flowTime(r("fallTime"))} after release: v = ${flowFigures(r("fallSpeed"))} cm/s`, 1);
  caption(v, `at ${flowFigures(vt)} cm/s it needs ${flowTime(r("markTime"))} to the mark`, 0);
}

// ── The dye in the pipe ─────────────────────────────────────────────────────

const REGIMES = ["streamline", "unsteady", "turbulent"] as const;
/** The end of the scale of Reynolds numbers. */
const RE_END = 3000;

function drawReynolds(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const liquid = viscous(r("pipeLiquid"));
  const regime = Math.round(r("regime"));
  title(v, `${liquid.label} in a pipe, with a thread of dye`);
  const [left, right, cy] = [16, width - 16, 128];
  const perMm = 3;
  const half = (r("pipeDiameter", 20) * perMm) / 2;
  block(v, left, cy - half, right - left, 2 * half, theme.sine, 0.2);
  for (const s of [-half, half]) line(v, left, cy + s, right, cy + s, theme.axis, 2);

  // The dye: a straight thread, a thread that sways, or threads that mix across the pipe. Waves travel with the flow.
  const start = left + 6;
  const calm = 0.28 * (right - start);
  const drift = v.clock * (1.5 + 12 * r("pipeSpeed"));
  for (let strand = 0; strand < (regime === 2 ? 4 : 1); strand++) {
    trace(v, Array.from({ length: 241 }, (_, i) => {
      const x = (i / 240) * (right - start);
      const past = Math.max(0, x - calm) / (right - start - calm);
      const wave = regime === 1 ? 0.5 * Math.min(1, 1.6 * past) * Math.sin(x / 13 - drift) : regime === 2 ? Math.min(1, 3 * past) * (0.6 * Math.sin(x / 17 - drift + strand * 2.1) + 0.4 * Math.sin(x / 9 - 1.4 * drift + strand * 3.7)) : 0;
      return [start + x, cy + 0.9 * half * wave] as const;
    }), theme.cosine, 2);
  }
  const long = 20 + 60 * r("pipeSpeed");
  arrow(ctx, left, 218, left + long, 218, { color: theme.tangent, width: 3, head: 8 });
  words(v, numbers ? `v = ${flowPlain(r("pipeSpeed"))} m/s` : "v", left + long + 8, 218, theme.text, "left", true);
  scaleBar(v, right - 78, 218, 10 * perMm, "10 mm");

  // Where the flow is on the scale.
  const y = 276;
  const at = (re: number) => left + (Math.min(re, RE_END) / RE_END) * (right - left);
  [theme.tangent, theme.angle, theme.secant].forEach((colour, i) => {
    block(v, at(i * 1000), y, at(1000) - left - 2, 9, colour, i === regime ? 0.95 : 0.4);
    words(v, REGIMES[i]!, (at(i * 1000) + at(i * 1000 + 1000)) / 2, y + 38, i === regime ? theme.text : theme.muted, "center", i === regime);
  });
  for (const re of [1000, 2000]) words(v, String(re), at(re), y + 21, theme.muted, "center");
  const re = r("reynolds");
  const beyond = re > RE_END;
  if (beyond) {
    arrow(ctx, right - 34, y - 12, right, y - 12, { color: theme.text, width: 2.5, head: 8 });
    words(v, "beyond this scale", right - 40, y - 12, theme.text, "right");
  } else trace(v, [[at(re), y - 2], [at(re) - 6, y - 13], [at(re) + 6, y - 13]], null, 0, { fill: theme.text, alpha: 1 });
  words(v, "Re", left, y - 24, theme.muted);
  if (!numbers) return;
  caption(v, `Re = ρvd/η = ${flowFigures(re)}: ${REGIMES[regime]} flow`, 1);
  caption(v, `critical velocity: ${flowFigures(r("criticalVelocity"))} m/s in this pipe`, 0);
}

export const flowRenderer: SimulationRenderer<FlowLayout> = {
  id: "flow",
  layout: (width, _graphs, layers) => computeFlowLayout(width, layers),

  draw(ctx, layout, input) {
    const { layers } = input;
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, layers, input.reducedMotion ?? false);
    if (layers.has("lift")) drawLift(view);
    else if (layers.has("pipe")) drawPipe(view, layers.has("streamlines"));
    else if (layers.has("efflux")) drawEfflux(view);
    else if (layers.has("shear")) drawShear(view);
    else if (layers.has("fall")) drawFall(view, layout.compact);
    else if (layers.has("reynolds")) drawReynolds(view);
    else if (layers.has("drops")) drawDrops(view);
    else if (layers.has("capillary")) drawCapillary(view);
  },
};
