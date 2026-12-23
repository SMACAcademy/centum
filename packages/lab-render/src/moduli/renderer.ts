// Ported from Lumen simulation-renderer@83050d8 (moduli/renderer.ts). Centum:
// - The view follows the layers of the lab's mode (Lumen: a `setup` parameter), and the bars that compare materials are a
//   view of their own with the three moduli of one material above them.
// - A change is magnified by one factor for a material at every load, so a larger load always draws a larger change. Lumen
//   chose a power of ten for each load: the drawn change fell to a tenth as the load rose past each step.
// - The block is sheared by two equal and opposite forces, as the textbook draws it; Lumen drew only the upper one.
// - A sheared fluid is seen to flow, and its base stays still. Play takes the load off and on; reduced motion holds it.
// - Words are drawn only in the theme roles with text contrast.
/**
 * Squeeze, shear, thinning, and the moduli compared. The real changes are far too small to see, so each is drawn
 * magnified, and the scene says by how much. Numbers are written only with the labels layer.
 */

import { ELASTIC_BULK_ORDER, ELASTIC_BULKS, type ElasticBulk, MODULI_LIMITS, MODULI_SHOWN_ORDER, moduliVolumeStrain, type ModuliShown } from "@centum/physics-models";
import { elasticFactor } from "../materials/renderer";
import { arrow, clamp, label, num } from "../shared/draw";
import type { LabTheme } from "../theme";
import type { SimulationRenderer } from "../types";

export interface ModuliLayout {
  width: number;
  height: number;
  compact: boolean;
}

export function computeModuliLayout(width: number): ModuliLayout {
  return { width, height: 390, compact: width < 560 };
}

// ── Numbers ─────────────────────────────────────────────────────────────────

const SUPER: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };

/** Three significant figures, with a power of ten for very small or large numbers. */
export function moduliFigures(v: number): string {
  if (!Number.isFinite(v) || v === 0) return "0";
  const [mantissa, power] = v.toExponential(2).split("e") as [string, string];
  const exponent = Number(power);
  if (exponent >= -2 && exponent <= 3) return Number(v.toPrecision(3)).toFixed(Math.max(0, 2 - exponent)).replace("-", "−");
  return `${mantissa.replace("-", "−")} × 10${String(exponent).split("").map((c) => SUPER[c] ?? c).join("")}`;
}

/** 10 for 10 cm, 12.5 for 12.5 cm. */
const plain = (v: number) => String(Number(v.toFixed(2)));
const materialOf = (index: unknown): ElasticBulk => ELASTIC_BULKS[ELASTIC_BULK_ORDER[Math.round(num(index))] ?? "steel"];

// ── Magnification: one factor for a material, whatever the load ──────────────

/** Share by which each side of a cube shrinks when its volume shrinks by `volumeStrain`. */
const sideShrink = (volumeStrain: number) => 1 - Math.cbrt(Math.max(0, 1 - volumeStrain));

export function moduliSqueezeFactor(index: number): number {
  const id = ELASTIC_BULK_ORDER[index] ?? "steel";
  return id === "air" ? 1 : elasticFactor(sideShrink(moduliVolumeStrain(id, MODULI_LIMITS.pressure[1] * 1e6)), 0.5);
}
export function moduliShearFactor(index: number, sideCm: number): number {
  const { shear } = materialOf(index);
  return shear > 0 ? elasticFactor((MODULI_LIMITS.shearForce[1] * 1e3) / (sideCm / 100) ** 2 / shear, 0.6) : 1;
}
export function moduliStretchFactor(index: number): number {
  const m = materialOf(index);
  return m.youngs > 0 ? elasticFactor(m.proportional / m.youngs, 0.6) : 1;
}
const drawnNote = (factor: number, what: string) => (factor > 1 ? `${what} drawn ${factor} times too large` : `${what} drawn at true scale`);

// ── Small drawing helpers ───────────────────────────────────────────────────

type Point = readonly [number, number];

function shape(ctx: CanvasRenderingContext2D, points: readonly Point[], stroke: string, width: number, fill?: string, dash: number[] = []) {
  ctx.save();
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, colour: string, width = 1.5, dash: number[] = []) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

const box = (cx: number, cy: number, w: number, h: number): Point[] => [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];

interface View {
  ctx: CanvasRenderingContext2D;
  layout: ModuliLayout;
  results: Record<string, unknown>;
  theme: LabTheme;
  numbers: boolean;
  /** Share of the load on, and seconds of flow: only pictures move. */
  pulse: number;
  flow: number;
}

const title = ({ ctx, layout, theme }: View, words: string) => label(ctx, words, layout.width / 2, 14, { color: theme.text, font: theme.fontStrong, align: "center" });
/** Lines under the picture, counted from the bottom. */
const caption = ({ ctx, layout, theme }: View, words: string, row: 0 | 1 | 2, colour = theme.text) =>
  label(ctx, words, layout.width / 2, layout.height - 14 - 19 * row, { color: colour, font: theme.font, align: "center" });

// ── The views ───────────────────────────────────────────────────────────────

function drawSqueeze(view: View) {
  const { ctx, layout, results, theme, numbers, pulse } = view;
  const m = materialOf(results.cube);
  const index = Math.round(num(results.cube));
  const factor = moduliSqueezeFactor(index);
  const side = 150;
  const cx = layout.width / 2;
  const cy = 168;
  title(view, `A ${plain(num(results.cubeSide, 10))} cm cube of ${m.label.toLowerCase()}, pressed on every face`);
  // Each side shrinks by the cube root of the volume's share.
  const drawn = side * (1 - Math.min(0.9, sideShrink(num(results.volumeStrain) * pulse) * factor));
  shape(ctx, box(cx, cy, side, side), theme.muted, 1.5, undefined, [5, 4]);
  shape(ctx, box(cx, cy, drawn, drawn), m.fluid ? theme.sine : theme.axis, 2, m.fluid ? theme.sine : theme.neutral);
  const on = num(results.pressure) * pulse;
  if (on > 0) {
    const long = 12 + 22 * Math.min(1, on / MODULI_LIMITS.pressure[1]);
    const h = drawn / 2 + 4;
    for (const k of [-0.3, 0, 0.3]) {
      const a = k * drawn;
      for (const [x, y, dx, dy] of [[cx - h, cy + a, -1, 0], [cx + h, cy + a, 1, 0], [cx + a, cy - h, 0, -1], [cx + a, cy + h, 0, 1]] as const) {
        arrow(ctx, x + dx * long, y + dy * long, x, y, { color: theme.cosine, width: 2, head: 7 });
      }
    }
    label(ctx, "Δp", cx - h - long - 6, cy, { color: theme.cosine, font: theme.fontStrong, align: "right" });
  }
  label(ctx, "dashed: before", 12, 300, { color: theme.muted, font: theme.font });
  label(ctx, drawnNote(factor, "Change"), layout.width - 12, layout.compact ? 318 : 300, { color: theme.muted, font: theme.font, align: "right" });
  if (num(results.beyondBoyle) === 1) {
    caption(view, "Above 10 MPa air no longer follows Boyle’s law", 1, theme.secant);
    caption(view, "the cube is drawn as it is at 10 MPa", 0, theme.secant);
  } else if (numbers) {
    caption(view, `Δp = ${num(results.pressure).toFixed(1)} MPa, B = ${moduliFigures(num(results.bulkNow))} GPa`, 1);
    caption(view, `volume down by ${moduliFigures(num(results.volumePercent))}%: ${moduliFigures(num(results.volumeDecrease))} cm³`, 0);
  }
}

function drawShear(view: View) {
  const { ctx, layout, results, theme, numbers, pulse, flow } = view;
  const m = materialOf(results.block);
  const index = Math.round(num(results.block));
  const sideCm = num(results.blockSide, 10);
  const factor = moduliShearFactor(index, sideCm);
  const side = 150;
  const floor = 256;
  const left = layout.width / 2 - side / 2 - 22;
  const top = floor - side;
  const on = num(results.shearForce) * pulse;
  const shift = side * Math.min(0.62, num(results.shearStrain) * pulse * factor);
  title(view, `A ${plain(sideCm)} cm cube of ${m.label.toLowerCase()}, its base held still`);
  line(ctx, left - 26, floor, left + side + 26, floor, theme.neutral, 3);
  for (let x = left - 20; x < left + side + 26; x += 10) line(ctx, x, floor + 2, x - 7, floor + 9, theme.muted, 1);
  shape(ctx, [[left, floor], [left, top], [left + side, top], [left + side, floor]], theme.muted, 1.5, undefined, [5, 4]);

  if (m.fluid) {
    // Layers of the fluid slide on and on: the top one fastest, the one at the base not at all.
    shape(ctx, [[left, floor], [left, top], [left + side, top], [left + side, floor]], theme.sine, 1.5, theme.sine);
    for (let k = 1; k <= 5; k++) {
      const y = floor - (side * k) / 5.5;
      const run = num(results.shearForce) > 0 ? (flow * 9 * k) % 36 : 0;
      for (let x = left + run - 36; x < left + side; x += 36) {
        const from = Math.max(left, x);
        const to = Math.min(left + side, x + 20);
        if (to > from) line(ctx, from, y, to, y, theme.sine, 2);
      }
    }
  } else {
    shape(ctx, [[left, floor], [left + side, floor], [left + side + shift, top], [left + shift, top]], theme.axis, 2, theme.neutral);
    for (let k = 1; k < 6; k++) line(ctx, left + (shift * k) / 6, floor - (side * k) / 6, left + side + (shift * k) / 6, floor - (side * k) / 6, theme.muted, 1);
    if (shift > 8) {
      ctx.save();
      ctx.strokeStyle = theme.angle;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(left, floor, 62, -Math.PI / 2, -Math.PI / 2 + Math.atan2(shift, side));
      ctx.stroke();
      ctx.restore();
      label(ctx, "θ", left + (shift * 78) / side / 2, floor - 76, { color: theme.angle, font: theme.fontStrong, align: "center" });
      line(ctx, left + side, top - 6, left + side, top - 16, theme.angle, 1.5);
      line(ctx, left + side + shift, top - 6, left + side + shift, top - 16, theme.angle, 1.5);
      label(ctx, "Δx", left + side + shift / 2, top - 24, { color: theme.angle, font: theme.fontStrong, align: "center" });
    }
    label(ctx, "L", left - 12, floor - side / 2, { color: theme.text, font: theme.fontStrong, align: "center" });
  }
  if (on > 0) {
    // Equal and opposite, along the top and along the base.
    const long = 26 + 44 * Math.min(1, on / MODULI_LIMITS.shearForce[1]);
    const x = left + (m.fluid ? 0 : shift) + 10;
    arrow(ctx, x, top - 12, x + long, top - 12, { color: theme.cosine, width: 3, head: 9 });
    label(ctx, "F", x - 6, top - 13, { color: theme.cosine, font: theme.fontStrong, align: "right" });
    arrow(ctx, left + side - 10, floor + 20, left + side - 10 - long, floor + 20, { color: theme.cosine, width: 3, head: 9 });
    label(ctx, "F", left + side - 2, floor + 21, { color: theme.cosine, font: theme.fontStrong });
  }
  label(ctx, "dashed: before", 12, 300, { color: theme.muted, font: theme.font });
  if (m.fluid) {
    caption(view, `${m.label} has no shear modulus`, 1);
    caption(view, "a steady push makes it flow, on and on", 0);
    return;
  }
  label(ctx, drawnNote(factor, "Slide"), layout.width - 12, layout.compact ? 318 : 300, { color: theme.muted, font: theme.font, align: "right" });
  if (numbers) {
    caption(view, `F/A = ${moduliFigures(num(results.shearStress))} MPa, θ = ${moduliFigures(num(results.shearStrain))} rad`, 1);
    caption(view, `the top slides Δx = ${moduliFigures(num(results.slide))} µm`, 0);
  }
}

function drawThinning(view: View) {
  const { ctx, layout, results, theme, numbers, pulse } = view;
  const m = materialOf(results.wire);
  const factor = moduliStretchFactor(Math.round(num(results.wire)));
  const over = num(results.overLimit) === 1;
  title(view, `A ${plain(num(results.wireDiameter, 1))} mm ${m.label.toLowerCase()} wire, pulled at both ends`);
  const cx = layout.width / 2;
  const cy = 160;
  // A short piece of the wire, with room for the longest stretch and the arrows.
  const long0 = Math.min(230, (layout.width - 130) / 1.6);
  const thick0 = 110;
  const long = long0 * (1 + num(results.longStrain) * factor * pulse);
  const thick = thick0 * (1 - num(results.lateralStrain) * factor * pulse);
  shape(ctx, box(cx, cy, long, thick), theme.axis, 2, theme.neutral);
  shape(ctx, box(cx, cy, long0, thick0), theme.muted, 1.5, undefined, [5, 4]);
  const on = num(results.tension) * pulse;
  if (on > 0) {
    const reach = 14 + 24 * Math.min(1, on / MODULI_LIMITS.tension[1]);
    for (const s of [-1, 1]) {
      const x = cx + s * (long / 2 + 5);
      arrow(ctx, x, cy, x + s * reach, cy, { color: theme.cosine, width: 3, head: 9 });
      label(ctx, "F", x + s * (reach / 2), cy - 15, { color: theme.cosine, font: theme.fontStrong, align: "center" });
    }
  }
  // The new length above, the new thickness inside.
  arrow(ctx, cx - long / 2, cy - thick0 / 2 - 16, cx + long / 2, cy - thick0 / 2 - 16, { color: theme.sine, width: 1.5, head: 7, double: true });
  label(ctx, "longer", cx, cy - thick0 / 2 - 29, { color: theme.sine, font: theme.font, align: "center" });
  arrow(ctx, cx, cy - thick / 2, cx, cy + thick / 2, { color: theme.angle, width: 1.5, head: 7, double: true });
  label(ctx, "thinner", cx + 9, cy, { color: theme.angle, font: theme.font });
  label(ctx, "Part of the wire, from the side. Dashed: before", cx, 252, { color: theme.muted, font: theme.font, align: "center" });
  label(ctx, `Both changes drawn ${factor} times too large`, cx, 272, { color: theme.muted, font: theme.font, align: "center" });
  if (over) {
    caption(view, `past the proportional limit, ${num(results.wireLimit).toFixed(0)} MPa`, 1, theme.secant);
    caption(view, "the wire is drawn as it is at that limit", 0, theme.secant);
  } else if (numbers) {
    caption(view, `ΔL/L = ${moduliFigures(num(results.longStrain))}, Δd/d = ${moduliFigures(num(results.lateralStrain))}`, 1);
    caption(view, `thinner by ${moduliFigures(num(results.thinner))} µm, Poisson’s ratio ${num(results.poisson).toFixed(2)}`, 0);
  }
}

const SHOWN_WORDS: Record<ModuliShown, string> = {
  youngs: "Young’s modulus Y, in GPa",
  shear: "Shear modulus G, in GPa",
  bulk: "Bulk modulus B, in GPa (each line: 10 times more)",
};

/** Length of a bar, 0 to 1: linear for Y and G; for B on a scale of powers of ten, from 10⁻⁵ to 10³ GPa. */
export function moduliBar(shown: ModuliShown, gpa: number): number {
  if (!(gpa > 0)) return 0;
  return clamp(shown === "youngs" ? gpa / 210 : shown === "shear" ? gpa / 90 : (Math.log10(gpa) + 5) / 8, 0, 1);
}

function drawCompare(view: View) {
  const { ctx, layout, results, theme, numbers, pulse } = view;
  const picked = Math.round(num(results.picked));
  const m = materialOf(picked);
  const shown = MODULI_SHOWN_ORDER[Math.round(num(results.shown))] ?? "youngs";
  title(view, `${m.label}: three ways to change it, three moduli`);
  // Pull, shear, squeeze: one small picture for each modulus of the picked material.
  const s = 46;
  const cy = 66;
  const items: [ModuliShown, string, number][] = [["youngs", "Y", m.youngs], ["shear", "G", m.shear], ["bulk", "B", m.bulk]];
  items.forEach(([key, letter, value], i) => {
    const cx = (layout.width * (2 * i + 1)) / 6;
    const has = value > 0;
    const ink = key === shown ? theme.curve : theme.muted;
    const change = has ? 9 * pulse : 0;
    shape(ctx, box(cx, cy, s, s), theme.muted, 1, undefined, [3, 3]);
    if (has) {
      if (key === "youngs") shape(ctx, box(cx, cy, s + 2 * change, s - change * 0.6), ink, 2, ink);
      else if (key === "shear") shape(ctx, [[cx - s / 2, cy + s / 2], [cx + s / 2, cy + s / 2], [cx + s / 2 + change, cy - s / 2], [cx - s / 2 + change, cy - s / 2]], ink, 2, ink);
      else shape(ctx, box(cx, cy, s - change, s - change), ink, 2, ink);
    }
    label(ctx, `${["pull", "shear", "squeeze"][i]}: ${letter}`, cx, cy + 38, { color: key === shown ? theme.text : theme.muted, font: key === shown ? theme.fontStrong : theme.font, align: "center" });
    if (numbers) label(ctx, has ? `${moduliFigures(value / 1e9)} GPa` : "none: it flows", cx, cy + 55, { color: key === shown ? theme.text : theme.muted, font: theme.font, align: "center" });
  });

  label(ctx, SHOWN_WORDS[shown], 14, 152, { color: theme.text, font: theme.fontStrong });
  const nameWidth = 78;
  const valueWidth = numbers ? 92 : 8;
  const barWidth = layout.width - 28 - nameWidth - valueWidth;
  // B runs over seven powers of ten: a line for each.
  if (shown === "bulk") for (let k = 0; k <= 8; k++) line(ctx, 14 + nameWidth + (k / 8) * barWidth, 168, 14 + nameWidth + (k / 8) * barWidth, 342, theme.grid, 1);
  ELASTIC_BULK_ORDER.forEach((id, i) => {
    const y = 180 + i * 30;
    const on = i === picked;
    const gpa = ELASTIC_BULKS[id][shown] / 1e9;
    const ink = { color: on ? theme.text : theme.muted, font: on ? theme.fontStrong : theme.font };
    label(ctx, ELASTIC_BULKS[id].label, 14, y, ink);
    if (gpa > 0) {
      ctx.save();
      ctx.fillStyle = on ? theme.curve : theme.reference;
      ctx.globalAlpha = on ? 0.95 : 0.6;
      ctx.fillRect(14 + nameWidth, y - 7, Math.max(2, moduliBar(shown, gpa) * barWidth), 14);
      ctx.restore();
    }
    if (numbers) label(ctx, gpa > 0 ? moduliFigures(gpa) : "none", layout.width - 14, y, { ...ink, align: "right" });
  });
  caption(view, "The small pictures show only the kind of change", 0, theme.muted);
}

export const moduliRenderer: SimulationRenderer<ModuliLayout> = {
  id: "moduli",
  layout: (width) => computeModuliLayout(width),

  draw(ctx, layout, input) {
    const { theme, layers, results, reducedMotion } = input;
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view: View = { ctx, layout, results, theme, numbers: layers.has("labels"), pulse: reducedMotion ? 1 : num(results.pulse, 1), flow: reducedMotion ? 0 : num(results.flow) };
    if (layers.has("squeeze")) drawSqueeze(view);
    else if (layers.has("shear")) drawShear(view);
    else if (layers.has("thinning")) drawThinning(view);
    else if (layers.has("compare")) drawCompare(view);
  },
};
