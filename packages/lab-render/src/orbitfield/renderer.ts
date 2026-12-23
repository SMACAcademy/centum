// Ported from Lumen simulation-renderer@83050d8 (orbitfield/renderer.ts). Centum:
// - The field view shows the force between the two bodies as well, equal and opposite, and their distance apart; the probe is
//   a spacecraft with a mass of its own.
// - The latitude view names its arrows and turns: meridians go round once a day, so a shorter day is seen as well as read.
// - The weighing machine's push on the person is drawn; Lumen drew only gravity and the floor's acceleration.
// - In the energy view a satellite goes round each orbit at its own rate, and the bars are named K, U and E.
// - Words are drawn only in the theme roles with text contrast (Lumen wrote some in `tangent`, `neutral` and `reference`).
// - Play only moves these pictures, so reduced motion holds them still.
/**
 * The Earth's field, in five pictures: g against distance (gcurve, approx),
 * the spinning Earth (globe), the field between the Earth and a second body
 * (field), a person on a weighing machine (balance) and the energy of an orbit
 * (orbit, bars). Numbers are written only with the labels layer.
 */

import {
  GRAV_EARTH_MASS,
  GRAV_EARTH_RADIUS_KM,
  GRAV_GM,
  GRAV_SURFACE_G,
  ORBITFIELD_FRAMES,
  ORBITFIELD_MOON_MASS,
  orbitFieldG,
} from "@centum/physics-models";
import type { Rect } from "../graph";
import { arrow, clamp, label, num } from "../shared/draw";
import { clipToPlane, createPlane, drawPlane } from "../shared/plane";
import type { LabTheme } from "../theme";
import type { SimulationRenderer } from "../types";

const R_KM = GRAV_EARTH_RADIUS_KM;

export interface OrbitFieldLayout {
  width: number;
  height: number;
  compact: boolean;
  /** The graph of g. */
  plot: Rect;
  /** The orbit picture and the bars of the energy view. */
  sky: Rect;
  bars: Rect;
}

export function computeOrbitFieldLayout(width: number): OrbitFieldLayout {
  const compact = width < 560;
  const height = compact ? 400 : 420;
  const left = compact ? 38 : 48;
  const plot = { x: left, y: 40, width: width - left - 16, height: height - 40 - 74 };
  const sky = compact ? { x: 16, y: 30, width: width - 32, height: 150 } : { x: 16, y: 34, width: width / 2 - 24, height: height - 34 - 50 };
  const bars = compact ? { x: 22, y: 200, width: width - 38, height: height - 200 - 48 } : { x: width / 2 + 8, y: 50, width: width / 2 - 24, height: height - 50 - 60 };
  return { width, height, compact, plot, sky, bars };
}

// ── Numbers ─────────────────────────────────────────────────────────────────

const SUPER: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const minus = (s: string) => s.replace("-", "−");
const fixed = (v: number, digits: number) => minus((Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits));

/** Three significant figures, with a power of ten when the number is very large or small. */
export function orbitFieldSci(v: number): string {
  if (!Number.isFinite(v) || v === 0) return "0";
  const [mantissa, power] = v.toExponential(2).split("e") as [string, string];
  const exponent = Number(power);
  if (exponent >= -2 && exponent <= 3) return minus(Number(v.toPrecision(3)).toFixed(Math.max(0, 2 - exponent)));
  return `${minus(mantissa)} × 10${String(exponent).split("").map((c) => SUPER[c] ?? c).join("")}`;
}

/** Whole kilometres with thin gaps in the thousands from 10 000 up: 345 737. */
const km = (v: number) => (v >= 10000 ? Math.round(v).toLocaleString("en-US").replace(/,/g, " ") : String(Math.round(v)));

// ── Small drawing helpers ───────────────────────────────────────────────────

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Strokes whatever `shape` traces. */
function stroke(ctx: CanvasRenderingContext2D, colour: string, width: number, dash: number[], shape: () => void) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  shape();
  ctx.stroke();
  ctx.restore();
}

const ring = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, width = 1.5, dash: number[] = []) =>
  stroke(ctx, colour, width, dash, () => ctx.arc(x, y, r, 0, Math.PI * 2));

const line = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, colour: string, width = 1.5, dash: number[] = []) =>
  stroke(ctx, colour, width, dash, () => {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  });

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Arrow length for a field strength: logarithmic, so 1 N/kg and 10⁻⁴ N/kg both show. */
export function orbitFieldArrowLength(strength: number, longest = 20): number {
  if (!(strength > 0)) return 0;
  return clamp(4 + 4 * Math.log10(strength / 1e-5), 3, longest);
}

interface View {
  ctx: CanvasRenderingContext2D;
  layout: OrbitFieldLayout;
  results: Record<string, unknown>;
  theme: LabTheme;
  has: (layer: string) => boolean;
}

const title = ({ ctx, layout, theme }: View, words: string) => label(ctx, words, layout.width / 2, 14, { color: theme.text, font: theme.fontStrong, align: "center" });
/** A line of numbers under the picture: 0 is the lowest, 1 the one above it. */
const caption = ({ ctx, layout, theme, has }: View, words: string, row: 0 | 1, colour = theme.text, font = theme.font) => {
  if (has("labels")) label(ctx, words, layout.width / 2, layout.height - 14 - 18 * row, { color: colour, font, align: "center" });
};

// ── The views ───────────────────────────────────────────────────────────────

function drawDistance(view: View) {
  const { ctx, layout, results, theme, has } = view;
  title(view, "g against distance from the Earth’s centre");
  const plane = createPlane(layout.plot, [0, 4], [0, 11]);
  const [ex0, ey0] = plane.toPx(0, 11);
  const [ex1, ey1] = plane.toPx(1, 0);
  rect(ctx, ex0, ey0, ex1 - ex0, ey1 - ey0, theme.sine, 0.12);
  drawPlane(ctx, plane, theme, { yLabel: "g (m/s²)" });
  label(ctx, "distance from the centre, r / R", layout.plot.x + layout.plot.width / 2, ey1 + 25, { color: theme.muted, font: theme.font, align: "center" });
  label(ctx, layout.compact ? "Earth" : "inside the Earth", (ex0 + ex1) / 2 + 2, ey1 - 12, { color: theme.sine, font: theme.font, align: "center" });

  ctx.save();
  clipToPlane(ctx, plane);
  stroke(ctx, theme.curve, 2.5, [], () => {
    for (let i = 0; i <= 240; i++) {
      const [px, py] = plane.toPx(i / 60, orbitFieldG((i / 60) * R_KM));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  });
  ctx.restore();

  const inside = num(results.inside) === 1;
  if (has("approx")) {
    // The tangent to the curve at the surface, reaching zero at h = R/2.
    const [ax, ay] = plane.toPx(1, GRAV_SURFACE_G);
    const [bx, by] = plane.toPx(1.5, 0);
    line(ctx, ax, ay, bx, by, theme.secant, 2, [6, 4]);
    label(ctx, "g₀(1 − 2h/R)", bx + 6, by - 14, { color: theme.secant, font: theme.font });
  }

  const [px, py] = plane.toPx(num(results.rOverR), num(results.g));
  const [, base] = plane.toPx(0, 0);
  line(ctx, px, base, px, py, theme.angle, 1.5, [3, 3]);
  disc(ctx, px, py, 5, theme.angle);

  const where = inside ? `depth ${km(num(results.depth))} km` : `height ${km(num(results.height))} km`;
  caption(view, `${where}: g = ${fixed(num(results.g), 2)} m/s², or ${fixed(num(results.gRatio), 3)} g₀`, 0);
  if (has("approx") && !inside) caption(view, `g₀(1 − 2h/R) gives ${fixed(num(results.gApprox), 2)} m/s² (${fixed(num(results.approxError), 1)}%)`, 1, theme.secant);
}

function drawGlobe(view: View) {
  const { ctx, layout, results, theme } = view;
  title(view, "The Earth’s spin takes a little off g");
  const { width, height } = layout;
  const cx = width / 2;
  const cy = (height - 30) / 2 + 14;
  const rr = Math.min(width * 0.29, (height - 140) / 2);
  disc(ctx, cx, cy, rr, theme.sine, 0.16);
  // Three meridians, going round with the Earth: the near half of each.
  for (let i = 0; i < 6; i++) {
    const s = Math.sin(2 * Math.PI * (num(results.spinPhase) + i / 6));
    if (Math.cos(2 * Math.PI * (num(results.spinPhase) + i / 6)) < 0) continue;
    stroke(ctx, theme.sine, 1, [], () => {
      for (let k = 0; k <= 24; k++) {
        const a = -Math.PI / 2 + (k / 24) * Math.PI;
        const [x, y] = [cx + rr * Math.cos(a) * s, cy - rr * Math.sin(a)];
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    });
  }
  ring(ctx, cx, cy, rr, theme.sine, 2);
  line(ctx, cx, cy - rr - 24, cx, cy + rr + 14, theme.muted, 1.5, [5, 4]);
  arrow(ctx, cx - 14, cy - rr - 16, cx + 14, cy - rr - 16, { color: theme.muted, width: 1.5, head: 6 });
  label(ctx, "ω", cx - 26, cy - rr - 16, { color: theme.muted, font: theme.fontStrong });
  line(ctx, cx - rr, cy, cx + rr, cy, theme.muted, 1, [2, 4]);
  label(ctx, "equator", cx - rr + 6, cy + 11, { color: theme.muted, font: theme.font });

  const lat = (num(results.latitude) * Math.PI) / 180;
  const [c, s] = [Math.cos(lat), Math.sin(lat)];
  const [px, py] = [cx + rr * c, cy - rr * s];
  line(ctx, cx, cy, px, py, theme.neutral, 1.25);
  // The circle this point is carried round on, of radius R cos λ about the axis.
  line(ctx, cx, py, px, py, theme.cosine, 1.5, [4, 3]);
  if (c > 0.4) label(ctx, "R cos λ", cx + (rr * c) / 2, py - 11, { color: theme.cosine, font: theme.font, align: "center", background: theme.background });
  // Gravity points at the centre; what the daily circle needs points at the axis.
  arrow(ctx, px, py, px - c * 54, py + s * 54, { color: theme.angle, width: 2.5, head: 8 });
  label(ctx, "g₀", px - c * 58 + s * 10, py + s * 58 + 12, { color: theme.angle, font: theme.fontStrong, align: "center" });
  disc(ctx, px, py, 5, theme.point);
  label(ctx, `λ = ${Math.round(num(results.latitude))}°`, Math.min(px + 10, width - 52), py - 12, { color: theme.text, font: theme.fontStrong });

  caption(view, `g′ = g₀ − ω²R cos²λ = ${fixed(num(results.gLatitude), 3)} m/s²`, 0, theme.text, theme.fontStrong);
  caption(view, `one turn in ${Number(num(results.dayLength, 24).toFixed(1))} h: ω²R cos²λ = ${fixed(num(results.latitudeDrop), 4)} m/s²`, 1);
}

function drawField(view: View) {
  const { ctx, layout, results, theme, has } = view;
  title(view, "The pull and the field between two bodies");
  const { width, height } = layout;
  const cy = (height - 60) / 2 + 12;
  const left = 34;
  const right = width - 34;
  const D = num(results.separation, 384000) * 1000;
  const perPx = D / (right - left);
  const partner = num(results.partnerMass, 1);
  const earthR = 9;
  const partnerR = clamp(2.6 * Math.cbrt(partner), 4, 11);

  // The field on a grid of points: both pulls on a kilogram, added as vectors.
  const gmPartner = (GRAV_GM * partner * ORBITFIELD_MOON_MASS) / GRAV_EARTH_MASS;
  const cols = layout.compact ? 9 : 14;
  for (const dy of [-104, -56, 56, 104]) {
    for (let i = 0; i < cols; i++) {
      const sx = left + ((right - left) * (i + 0.5)) / cols;
      const [x, y] = [(sx - left) * perPx, dy * perPx];
      const e3 = Math.hypot(x, y) ** 3;
      const p3 = Math.hypot(D - x, y) ** 3;
      const fx = (-GRAV_GM * x) / e3 + (gmPartner * (D - x)) / p3;
      const fy = (-GRAV_GM * y) / e3 - (gmPartner * y) / p3;
      const size = Math.hypot(fx, fy);
      const half = orbitFieldArrowLength(size, 18) / 2;
      // Canvas y runs down, the same way as dy.
      arrow(ctx, sx - (fx / size) * half, cy + dy - (fy / size) * half, sx + (fx / size) * half, cy + dy + (fy / size) * half, { color: theme.reference, width: 1.5, head: 5 });
    }
  }

  line(ctx, left, cy, right, cy, theme.axis, 1);
  disc(ctx, left, cy, earthR, theme.sine);
  disc(ctx, right, cy, partnerR, theme.neutral);
  label(ctx, "Earth", left - 10, cy + 24, { color: theme.sine, font: theme.font });
  label(ctx, partner < 1.01 ? "Moon" : `${Math.round(partner)} × Moon`, right + 12, cy + 24, { color: theme.text, font: theme.font, align: "right" });

  // Equal and opposite: the force on each body, just above the line so the spacecraft stays clear.
  for (const [x, to] of [[left, 1], [right, -1]] as const) {
    arrow(ctx, x, cy - 14, x + to * 44, cy - 14, { color: theme.cosine, width: 3, head: 9 });
    label(ctx, "F", x + to * 10, cy - 27, { color: theme.cosine, font: theme.fontStrong, align: "center" });
  }

  if (has("labels")) {
    const nx = left + num(results.nullShare) * (right - left);
    line(ctx, nx, cy - 34, nx, cy + 10, theme.angle, 1.5, [3, 3]);
    label(ctx, "null point", clamp(nx, left, right - 14), cy - 42, { color: theme.angle, font: theme.font, align: "center" });
  }

  const px = left + num(results.fieldShare) * (right - left);
  const net = num(results.netField);
  const towards = num(results.towards);
  if (towards !== 0) arrow(ctx, px, cy, px - Math.sign(net) * (orbitFieldArrowLength(Math.abs(net), 34) + 6), cy, { color: theme.tangent, width: 3, head: 9 });
  disc(ctx, px, cy, 5, theme.point);
  label(ctx, "spacecraft", clamp(px, left + 60, right - 84), cy + 38, { color: theme.text, font: theme.font, align: "center" });

  const place = `${km(num(results.fieldX))} km out: `;
  caption(view, place + (towards === 0 ? "the two pulls cancel" : `${orbitFieldSci(Math.abs(net))} N/kg to the ${towards > 0 ? "Earth" : partner < 1.01 ? "Moon" : "right"}`), 0);
  caption(view, `${km(D / 1000)} km apart: F = ${orbitFieldSci(num(results.bodyForce))} N on each`, 1, theme.cosine);
}

function drawPerson(ctx: CanvasRenderingContext2D, x: number, feet: number, colour: string) {
  // A simple figure 46 px tall standing at (x, feet).
  disc(ctx, x, feet - 40, 6, colour);
  line(ctx, x, feet - 34, x, feet - 16, colour, 3);
  line(ctx, x - 10, feet - 28, x + 10, feet - 28, colour, 3);
  line(ctx, x, feet - 16, x - 6, feet, colour, 3);
  line(ctx, x, feet - 16, x + 6, feet, colour, 3);
}

function drawBalance(view: View) {
  const { ctx, layout, results, theme } = view;
  const { width, height } = layout;
  const frame = ORBITFIELD_FRAMES[Math.round(num(results.frame))] ?? "ground";
  title(view, frame === "ground" ? "On the ground" : frame === "lift" ? "In a lift" : `In a space station ${km(num(results.stationHeight))} km up`);
  const floating = num(results.floating) === 1;
  const cx = width / 2;
  const cabin = Math.min(150, width * 0.42);
  const top = 70;
  const floor = height - 150;

  if (frame === "station") {
    // The curve of the Earth below, and the orbit the station follows.
    const limb = 2 * width;
    const centreY = floor + 40 + limb;
    const arcTo = (radius: number) => {
      const spread = Math.asin(Math.min(1, (width / 2 - 4) / radius));
      ctx.arc(cx, centreY, radius, Math.PI * 1.5 - spread, Math.PI * 1.5 + spread);
    };
    ctx.save();
    ctx.fillStyle = theme.sine;
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    arcTo(limb);
    ctx.fill();
    ctx.restore();
    label(ctx, "Earth", cx, floor + 54, { color: theme.sine, font: theme.font, align: "center" });
    stroke(ctx, theme.reference, 1, [4, 4], () => arcTo(limb + 40 + (floor - top) / 2));
  }

  if (frame !== "ground") {
    ctx.save();
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - cabin / 2, top, cabin, floor - top);
    ctx.restore();
    // The cable, unless it has snapped and the lift falls freely.
    if (frame === "lift") line(ctx, cx, floating ? top - 12 : 28, cx, top, theme.axis, 2);
  }
  const spread = cabin / 2 + (frame === "ground" ? 30 : 0);
  line(ctx, cx - spread, floor, cx + spread, floor, theme.neutral, 3);

  // The weighing machine, and the person: clear of it when nothing presses them together.
  rect(ctx, cx - 22, floor - 8, 44, 8, theme.neutral, 0.8);
  drawPerson(ctx, cx, floor - 8 - (floating ? 20 + 5 * num(results.bob) : 0), theme.point);
  const reading = num(results.reading);
  if (!floating) {
    const length = clamp((reading / (num(results.bodyMass, 60) * GRAV_SURFACE_G)) * 58, 8, 90);
    arrow(ctx, cx + 30, floor - 8, cx + 30, floor - 8 - length, { color: theme.sine, width: 2.5, head: 8 });
    label(ctx, "N", cx + 42, floor - 8 - length / 2, { color: theme.sine, font: theme.fontStrong, align: "center" });
  }

  // Beside the cabin: gravity on the person, and the acceleration of the floor.
  const g = num(results.localG);
  const ax = cx + cabin / 2 + 22;
  arrow(ctx, ax, top + 50, ax, top + 50 + Math.max(9, 6 * g), { color: theme.angle, width: 2.5, head: 8 });
  label(ctx, "mg", ax, top + 38, { color: theme.angle, font: theme.fontStrong, align: "center" });
  const a = num(results.frameAccel);
  if (Math.abs(a) > 0.05) {
    const bx = cx - cabin / 2 - 22;
    arrow(ctx, bx, top + 80, bx, top + 80 + Math.sign(a) * Math.max(9, 6 * Math.abs(a)), { color: theme.secant, width: 2.5, head: 8 });
    label(ctx, "a", bx - 12, top + 80, { color: theme.secant, font: theme.fontStrong, align: "center" });
  }

  caption(view, `the machine reads ${fixed(reading, 0)} N (${fixed(num(results.readingKg), 1)} kg)`, 1, theme.text, theme.fontStrong);
  caption(view, Math.abs(a) > 0.05 ? `g here ${fixed(g, 2)} m/s², floor speeds ${a > 0 ? "down" : "up"} at ${fixed(Math.abs(a), 2)} m/s²` : `g here ${fixed(g, 2)} m/s², floor not accelerating`, 0);
}

function drawEnergy(view: View) {
  const { ctx, layout, results, theme, has } = view;
  title(view, `Orbits ${km(num(results.orbitHeight))} km and ${km(num(results.targetHeight))} km up`);
  const { sky, bars } = layout;
  const r1 = num(results.orbitRadius, R_KM);
  const r2 = num(results.targetRadius, R_KM);
  const cx = sky.x + sky.width / 2;
  const cy = sky.y + sky.height / 2;
  const k = (Math.min(sky.width, sky.height) / 2 - 8) / Math.max(r1, r2);

  if (has("orbit")) {
    disc(ctx, cx, cy, R_KM * k, theme.sine, 0.28);
    ring(ctx, cx, cy, R_KM * k, theme.sine, 1.5);
    ring(ctx, cx, cy, r2 * k, theme.reference, 1.5, [5, 4]);
    ring(ctx, cx, cy, r1 * k, theme.curve, 2);
    for (const [r, phase, colour, size] of [
      [r2, num(results.targetPhase), theme.reference, 4],
      [r1, num(results.phase), theme.point, 5],
    ] as const) {
      const angle = (phase + 0.12) * Math.PI * 2;
      disc(ctx, cx + r * k * Math.cos(angle), cy - r * k * Math.sin(angle), size, colour);
    }
  }

  if (has("bars")) {
    const [ke, pe, e, e2] = [num(results.kinetic), num(results.potential), num(results.total), num(results.targetTotal)];
    // Room above for K, and below for the deepest bar.
    const zero = bars.y + bars.height / 3;
    const s = ((2 * bars.height) / 3 - 4) / Math.max(-pe, -2 * e2, 1);
    const slot = bars.width / 4;
    const items: [string, number, string, string][] = [
      ["K", ke, theme.sine, theme.sine],
      ["U", pe, theme.cosine, theme.cosine],
      ["E", e, theme.angle, theme.angle],
      ["E′", e2, theme.reference, theme.muted],
    ];
    line(ctx, bars.x, zero, bars.x + bars.width, zero, theme.axis, 1.25);
    label(ctx, "0", bars.x - 4, zero, { color: theme.muted, font: theme.font, align: "right" });
    items.forEach(([name, value, fill, ink], i) => {
      const bx = bars.x + slot * (i + 0.2);
      const h = value * s;
      rect(ctx, bx, value >= 0 ? zero - h : zero, slot * 0.6, Math.abs(h), fill, i === 3 ? 0.5 : 0.85);
      label(ctx, name, bx + slot * 0.3, value >= 0 ? zero + 11 : zero - 11, { color: ink, font: theme.fontStrong, align: "center" });
    });
    // The climb from E to E′, between the two bars.
    if (Math.abs(e2 - e) * s > 6) arrow(ctx, bars.x + slot * 3, zero - e * s, bars.x + slot * 3, zero - e2 * s, { color: theme.secant, width: 2, head: 7 });
  }

  caption(view, `v = ${fixed(num(results.orbitalSpeed), 2)} km/s, once round in ${fixed(num(results.period), 0)} min`, 1);
  caption(view, `to change orbit: E′ − E = ${orbitFieldSci(num(results.transferEnergy))} J`, 0, theme.secant);
}

export const orbitFieldRenderer: SimulationRenderer<OrbitFieldLayout> = {
  id: "orbitfield",
  layout: (width) => computeOrbitFieldLayout(width),

  draw(ctx, layout, input) {
    const { theme, layers } = input;
    const results = input.reducedMotion ? { ...input.results, phase: 0, targetPhase: 0, spinPhase: 0, bob: 0 } : input.results;
    const has = (layer: string) => layers.has(layer);
    const view: View = { ctx, layout, results, theme, has };
    ctx.clearRect(0, 0, layout.width, layout.height);
    if (has("gcurve")) drawDistance(view);
    else if (has("globe")) drawGlobe(view);
    else if (has("field")) drawField(view);
    else if (has("balance")) drawBalance(view);
    else if (has("orbit") || has("bars")) drawEnergy(view);
  },
};
