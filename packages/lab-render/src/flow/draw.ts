/** What the scenes of the XI-9 labs (`fluids`, `flow`) share: numbers, lines, liquids and captions. */

import { label, num } from "../shared/draw";
import type { LabTheme } from "../theme";

const SUPER: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };

/** Three significant figures, with a power of ten for very small or large numbers. */
export function flowFigures(v: number): string {
  if (!Number.isFinite(v) || v === 0) return "0";
  const [mantissa, power] = v.toExponential(2).split("e") as [string, string];
  const exponent = Number(power);
  if (exponent >= -3 && exponent <= 4) return Number(v.toPrecision(3)).toFixed(Math.max(0, 2 - exponent)).replace("-", "−");
  return `${mantissa.replace("-", "−")} × 10${String(exponent).split("").map((c) => SUPER[c] ?? c).join("")}`;
}

/** 3 for 3, 2.5 for 2.5: a slider's value without zeros it does not need. */
export const flowPlain = (v: number) => String(Number(v.toFixed(3))).replace("-", "−");

/** A time with the unit that suits it: 1.23 ms, 29.7 s, 17.4 h. */
export function flowTime(seconds: number): string {
  if (seconds >= 7200) return `${flowFigures(seconds / 3600)} h`;
  if (seconds >= 1) return `${flowFigures(seconds)} s`;
  return seconds >= 1e-3 ? `${flowFigures(seconds * 1e3)} ms` : `${flowFigures(seconds * 1e6)} µs`;
}

export interface FlowView {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  theme: LabTheme;
  /** An output of the model. */
  r: (key: string, fallback?: number) => number;
  /** True with the labels layer: values are written. */
  numbers: boolean;
  /** Seconds of Play, and the share of a load that is on: 0 and 1 in a still picture. */
  clock: number;
  pulse: number;
}

export function flowView(ctx: CanvasRenderingContext2D, size: { width: number; height: number }, results: Record<string, unknown>, theme: LabTheme, layers: ReadonlySet<string>, still: boolean): FlowView {
  return {
    ctx,
    width: size.width,
    height: size.height,
    theme,
    r: (key, fallback = 0) => num(results[key], fallback),
    numbers: layers.has("labels"),
    clock: still ? 0 : num(results.t),
    pulse: still ? 1 : num(results.pulse, 1),
  };
}

export type Point = readonly [number, number];

export function words({ ctx, theme }: FlowView, text: string, x: number, y: number, colour = theme.text, align: CanvasTextAlign = "left", strong = false) {
  label(ctx, text, x, y, { color: colour, font: strong ? theme.fontStrong : theme.font, align });
}
export const title = (v: FlowView, text: string) => words(v, text, v.width / 2, 14, v.theme.text, "center", true);
/** Lines under the picture, counted from the bottom. */
export const caption = (v: FlowView, text: string, row: number, colour = v.theme.text) => words(v, text, v.width / 2, v.height - 14 - 19 * row, colour, "center");

/** A line through the points; closed and filled when `fill` is given. */
export function trace({ ctx }: FlowView, points: readonly Point[], stroke: string | null, width = 2, options: { dash?: number[]; fill?: string; alpha?: number } = {}) {
  ctx.save();
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (options.fill) {
    ctx.closePath();
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = options.alpha ?? 0.3;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(options.dash ?? []);
    ctx.stroke();
  }
  ctx.restore();
}
export const line = (v: FlowView, x1: number, y1: number, x2: number, y2: number, colour: string, width = 1.5, dash?: number[]) => trace(v, [[x1, y1], [x2, y2]], colour, width, dash ? { dash } : {});

export function block({ ctx }: FlowView, x: number, y: number, w: number, h: number, colour: string, alpha = 1) {
  if (w <= 0 || h <= 0) return;
  ctx.save();
  ctx.fillStyle = colour;
  ctx.globalAlpha = alpha;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

export function disc({ ctx }: FlowView, x: number, y: number, radius: number, colour: string, options: { alpha?: number; ring?: number } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (options.ring) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = options.ring;
    ctx.stroke();
  } else {
    ctx.fillStyle = colour;
    ctx.globalAlpha = options.alpha ?? 1;
    ctx.fill();
  }
  ctx.restore();
}

/** A length to measure the picture with. */
export function scaleBar(v: FlowView, x: number, y: number, length: number, text: string) {
  line(v, x, y, x + length, y, v.theme.muted, 2);
  for (const end of [x, x + length]) line(v, end, y - 4, end, y + 4, v.theme.muted, 1.5);
  words(v, text, x + length + 8, y, v.theme.muted);
}
