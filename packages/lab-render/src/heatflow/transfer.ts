/**
 * The scenes of `heatflow` in which heat travels: along a rod, through two slabs, with a breeze, and as radiation. Changed from
 * Lumen: lengths are on one scale for every rod and wall, a scale of powers of ten shows how far apart the materials are, the
 * air moves round the loop, and all spectra are on the same axes.
 */

import { HEAT_CONDUCTOR_ORDER, HEAT_CONDUCTORS, HEATFLOW_VISIBLE, heatflowSpectrum } from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { arrow, clamp } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { LabTheme } from "../theme";

const conductor = (index: number) => HEAT_CONDUCTORS[HEAT_CONDUCTOR_ORDER[Math.round(index)] ?? "copper"];
const SUPER = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
const power = (n: number) => `10${n < 0 ? "⁻" : ""}${String(Math.abs(n)).split("").map((d) => SUPER[Number(d)]).join("")}`;
const wrap = (x: number, size: number) => ((x % size) + size) % size;

/** A body at each end, coloured from cold to hot. */
function tint(v: FlowView, x: number, y: number, w: number, h: number, celsius: number) {
  block(v, x, y, w, h, v.theme.sine, 0.55);
  block(v, x, y, w, h, v.theme.secant, clamp(celsius / 100, 0, 1) * 0.95);
}

// ── The rod ─────────────────────────────────────────────────────────────────

export function drawRod(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const material = conductor(r("rodMaterial"));
  const [t1, t2, length, heat] = [r("rodLeft"), r("rodRight"), r("rodLength", 0.5), r("rodHeat")];
  title(v, `${material.label} rod, ${flowPlain(length)} m long, ${flowPlain(r("rodArea", 4))} cm² across`);
  // The same scale of length for every rod, in the drawing and in the graph under it.
  const plane = createPlane({ x: 52, y: 178, width: width - 52 - 46, height: 134 }, [0, 1], [0, 100]);
  const [x0] = plane.toPx(0, 0);
  const [x1] = plane.toPx(length, 0);
  const cy = 84;
  const half = 2.6 * Math.sqrt((4 * r("rodArea", 4)) / Math.PI);
  words(v, "Lagged: no heat leaves through the sides", width / 2, 36, theme.muted, "center");
  block(v, x0, cy - half - 6, x1 - x0, 2 * half + 12, theme.reference, 0.35);
  const n = 30;
  for (let i = 0; i < n; i++) tint(v, x0 + ((x1 - x0) * i) / n, cy - half, (x1 - x0) / n, 2 * half, t1 + ((t2 - t1) * (i + 0.5)) / n);
  for (const [x, t, name] of [[x0 - 40, t1, "T₁"], [x1, t2, "T₂"]] as const) {
    tint(v, x, cy - 26, 40, 52, t);
    trace(v, [[x, cy - 26], [x + 40, cy - 26], [x + 40, cy + 26], [x, cy + 26], [x, cy - 26]], theme.axis, 1.5);
    words(v, name, x + 20, cy + 39, theme.text, "center", true);
  }
  if (heat !== 0) {
    const way = Math.sign(heat);
    for (let k = 0; k < 4; k++) {
      const f = wrap(k / 4 + 0.12 + way * v.clock * 0.18, 1);
      disc(v, x0 + 4 + f * (x1 - x0 - 8), cy, 2.6, theme.text);
    }
    const [mid, reach] = [(x0 + x1) / 2, Math.min(44, (x1 - x0) / 2)];
    arrow(ctx, mid - way * reach, cy + 32, mid + way * reach, cy + 32, { color: theme.angle, width: 3, head: 9 });
  }

  drawPlane(ctx, plane, theme);
  words(v, "temperature, °C", 52, 160, theme.text);
  words(v, "distance from the left end, m", width - 46, 340, theme.text, "right");
  trace(v, [plane.toPx(0, t1), plane.toPx(length, t2)], theme.secant, 2.5);
  line(v, x1, plane.rect.y, x1, plane.rect.y + plane.rect.height, theme.muted, 1, [3, 4]);

  // How much heat: a scale of powers of ten, the same for all materials.
  const [from, to, y] = [-6, 3, 388];
  const at = (e: number) => 24 + ((clamp(e, from, to) - from) / (to - from)) * (width - 48);
  words(v, "heat each second, W: each mark is 10 times the last", width / 2, y - 22, theme.muted, "center");
  line(v, at(from), y, at(to), y, theme.axis, 2);
  for (let e = from; e <= to; e++) {
    line(v, at(e), y - 4, at(e), y + 4, theme.axis);
    if ((e - from) % 3 === 0) words(v, e === 0 ? "1" : e === 3 ? "1000" : power(e), at(e), y + 15, theme.muted, "center");
  }
  if (heat !== 0) disc(v, at(Math.log10(Math.abs(heat))), y, 6, theme.angle);
  if (!numbers) return;
  caption(v, heat === 0 ? "Both ends are equally hot: no heat flows" : `H = kA(T₁ − T₂)/L = ${flowFigures(heat)} W${heat < 0 ? ", right to left" : ""}`, 1, theme.angle);
  caption(v, `temperature gradient: ${flowFigures(Math.abs(r("gradient")))} K for each metre`, 0);
}

// ── Two slabs ───────────────────────────────────────────────────────────────

/** The thickest wall that fits, cm. */
const WALL = 60;

export function drawSlabs(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const [a, b] = [conductor(r("slabA")).label.toLowerCase(), conductor(r("slabB")).label.toLowerCase()];
  const [da, db, t1, t2, joint, heat] = [r("thickA", 15), r("thickB", 5), r("slabLeft"), r("slabRight"), r("jointTemp"), r("slabHeat")];
  title(v, "Two slabs, one after the other");
  words(v, `A: ${a} ${flowPlain(da)} cm    B: ${b} ${flowPlain(db)} cm`, width / 2, 36, theme.muted, "center");
  const top = Math.max(t1, t2) > 50 ? 100 : 50;
  const rect = { x: 48, y: 74, width: width - 48 - 20, height: 170 };
  const plane = createPlane(rect, [0, WALL], [0, top]);
  const [x0, x1, x2] = [plane.toPx(0, 0)[0], plane.toPx(da, 0)[0], plane.toPx(da + db, 0)[0]];
  block(v, x0, rect.y, x1 - x0, rect.height, theme.angle, 0.3);
  block(v, x1, rect.y, x2 - x1, rect.height, theme.curve, 0.35);
  drawPlane(ctx, plane, theme);
  words(v, "A", (x0 + x1) / 2, rect.y - 10, theme.angle, "center", true);
  words(v, "B", Math.max((x1 + x2) / 2, (x0 + x1) / 2 + 14), rect.y - 10, theme.curve, "center", true);
  words(v, "°C", 40, rect.y - 12, theme.text, "right");
  words(v, "thickness, cm", width - 20, rect.y + rect.height + 28, theme.text, "right");
  for (const x of [x1, x2]) line(v, x, rect.y, x, rect.y + rect.height, theme.axis, 1.5);
  trace(v, [plane.toPx(0, t1), plane.toPx(da, joint), plane.toPx(da + db, t2)], theme.secant, 3);
  const spot = plane.toPx(da, joint);
  disc(v, ...spot, 5, theme.text);

  if (heat === 0) {
    caption(v, "Both faces are equally hot: no heat flows", 1, theme.angle);
    return;
  }
  const [mid, way] = [(x0 + x2) / 2, Math.sign(heat)];
  const reach = 24;
  const cx = Math.max(mid, x0 + reach);
  arrow(ctx, cx - way * reach, 296, cx + way * reach, 296, { color: theme.angle, width: 3, head: 9 });
  words(v, "heat", cx + reach + 10, 296, theme.angle);
  if (!numbers) return;
  caption(v, `joint at ${flowFigures(joint)} °C`, 3);
  caption(v, `A + B: ${flowFigures(r("resistanceA"))} + ${flowFigures(r("resistanceB"))} = ${flowFigures(r("resistance"))} K/W`, 2);
  caption(v, `the same ${flowFigures(Math.abs(heat))} W goes through both`, 1, theme.angle);
  caption(v, `without B: ${flowFigures(Math.abs(r("aloneHeat")))} W, so B keeps back ${flowFigures(r("cut"))}%`, 0);
}

// ── The breeze ──────────────────────────────────────────────────────────────

export function drawBreeze(v: FlowView) {
  const { ctx, theme, r, width } = v;
  const day = Math.round(r("daytime")) === 0;
  const [ground, mid] = [266, width / 2];
  title(v, day ? "Day: a sea breeze" : "Night: a land breeze");
  block(v, 0, ground, mid, 48, theme.angle, day ? 0.45 : 0.25);
  block(v, mid, ground + 6, width - mid, 42, theme.sine, 0.45);
  disc(v, 30, 46, 14, day ? theme.angle : theme.neutral);
  if (!day) disc(v, 36, 41, 12, theme.background);

  // The loop: along the ground towards the warm side, up, back again high up, and down.
  const [xl, xr, low, high] = [0.25 * width, 0.75 * width, ground - 22, 96];
  const [warm, cool] = day ? [xl, xr] : [xr, xl];
  const loop: Point[] = [[cool, low], [warm, low], [warm, high], [cool, high]];
  for (let i = 0; i < 4; i++) {
    const [[ax, ay], [bx, by]] = [loop[i]!, loop[(i + 1) % 4]!];
    const long = Math.hypot(bx - ax, by - ay);
    const [ux, uy] = [(bx - ax) / long, (by - ay) / long];
    arrow(ctx, ax + ux * 10, ay + uy * 10, bx - ux * 10, by - uy * 10, { color: i < 2 ? theme.secant : theme.sine, width: i === 0 ? 4 : 2, head: i === 0 ? 12 : 9 });
  }
  const [across, up] = [Math.abs(warm - cool), low - high];
  const total = 2 * (across + up);
  for (let k = 0; k < 10; k++) {
    let s = wrap((k * total) / 10 + v.clock * 42, total);
    let i = 0;
    while (s > (i % 2 ? up : across)) s -= i++ % 2 ? up : across;
    const [[ax, ay], [bx, by]] = [loop[i]!, loop[(i + 1) % 4]!];
    const f = s / (i % 2 ? up : across);
    disc(v, ax + (bx - ax) * f, ay + (by - ay) * f, 3.5, theme.text, { alpha: 0.7 });
  }
  words(v, day ? "breeze from the sea" : "breeze from the land", mid, low - 18, theme.secant, "center", true);
  words(v, "warm air rises", warm, high - 18, theme.text, "center");
  words(v, "cool air sinks", cool, high - 18, theme.text, "center");
  words(v, day ? "land: warmer" : "land: cooler", xl, ground + 27, theme.text, "center", true);
  words(v, day ? "sea: cooler" : "sea: warmer", xr, ground + 27, theme.text, "center", true);
  caption(v, day ? "In sunshine the land warms faster than the sea" : "After dark the land cools faster than the sea", 1);
  caption(v, "Not to scale: the loop is many kilometres wide", 0, theme.muted);
}

// ── Radiation ───────────────────────────────────────────────────────────────

/** Roughly the colour that a glowing body looks. */
export function heatflowColour(kelvin: number, theme: LabTheme): string {
  if (kelvin < 800) return theme.reference;
  const t = kelvin / 100;
  const red = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const green = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * (t - 60) ** -0.0755;
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305;
  const bright = clamp((kelvin - 600) / 1200, 0.35, 1);
  return `rgb(${[red, green, blue].map((c) => Math.round(clamp(c, 0, 255) * bright)).join(", ")})`;
}

const GLOWS = ["no visible glow", "dull red", "orange", "yellow-white", "white", "bluish white"];
const BANDS = ["infrared", "visible light", "ultraviolet"];
/** Bodies to compare with, K. */
const OTHERS: readonly [number, string][] = [[300, "300 K"], [1000, "1000 K"], [5800, "Sun"]];
const UM = [-1, 2] as const;
const TALL = [0, 10] as const;

export function drawRadiation(v: FlowView) {
  const { theme, r, width, numbers } = v;
  const [kelvin, e, peak] = [r("bodyTemp", 2900), r("emissivity", 1), r("peakWavelength", 1)];
  title(v, `A body at ${flowPlain(kelvin)} K, emissivity ${flowPlain(e)}`);
  disc(v, 40, 60, 22, heatflowColour(kelvin, theme));
  disc(v, 40, 60, 22, theme.axis, { ring: 1.5 });
  words(v, `glow: ${GLOWS[Math.round(r("glow"))] ?? GLOWS[0]}`, 74, 52, theme.text, "left", true);
  words(v, "colour drawn only roughly", 74, 70, theme.muted);

  // Powers of ten on both axes, so that a warm hand and a star fit one picture and a hotter body is always the higher curve.
  const plane = createPlane({ x: 46, y: 116, width: width - 64, height: 220 }, UM, TALL);
  const { rect } = plane;
  const [v1, v2] = HEATFLOW_VISIBLE.map((um) => plane.toPx(Math.log10(um), 0)[0]) as [number, number];
  block(v, v1, rect.y, v2 - v1, rect.height, theme.angle, 0.25);
  words(v, "visible", (v1 + v2) / 2, rect.y - 10, theme.angle, "center");
  for (let i = UM[0]; i <= UM[1]; i++) {
    const [x] = plane.toPx(i, 0);
    line(v, x, rect.y, x, rect.y + rect.height, theme.grid, 1);
    words(v, String(10 ** i), x, rect.y + rect.height + 12, theme.muted, "center");
  }
  for (let j = TALL[0]; j <= TALL[1]; j += 2) {
    const [, y] = plane.toPx(0, j);
    line(v, rect.x, y, rect.x + rect.width, y, theme.grid, 1);
    words(v, j === 0 ? "1" : power(j), rect.x - 6, y, theme.muted, "right");
  }
  trace(v, [[rect.x, rect.y], [rect.x, rect.y + rect.height], [rect.x + rect.width, rect.y + rect.height]], theme.axis, 1.5);
  const curve = (T: number, share: number): Point[] =>
    Array.from({ length: 241 }, (_, i) => UM[0] + ((UM[1] - UM[0]) * i) / 240)
      .map((x) => [x, Math.log10(Math.max(1e-300, share * heatflowSpectrum(10 ** x, T)))] as const)
      .filter(([, y]) => y >= TALL[0] && y <= TALL[1])
      .map(([x, y]) => plane.toPx(x, y));
  for (const [T, name] of OTHERS) {
    if (Math.abs(Math.log(T / kelvin)) < 0.25) continue;
    trace(v, curve(T, 1), theme.muted, 1.5, { dash: [4, 4] });
    const [x, y] = plane.toPx(Math.log10(2898 / T), Math.log10(heatflowSpectrum(2898 / T, T)));
    words(v, name, x, y + 14, theme.muted, "center");
  }
  trace(v, curve(kelvin, e), theme.secant, 3);
  const [px, py] = plane.toPx(Math.log10(peak), Math.log10(e * heatflowSpectrum(peak, kelvin)));
  line(v, px, py, px, rect.y + rect.height, theme.secant, 1.5, [4, 4]);
  disc(v, px, py, 4.5, theme.secant);
  words(v, "wavelength, µm", rect.x + rect.width, rect.y + rect.height + 29, theme.text, "right");
  words(v, "W/m² per µm", 6, rect.y - 26, theme.text);
  caption(v, "From mark to mark: 10 times along, 100 times up", 2, theme.muted);
  if (!numbers) return;
  caption(v, `strongest at ${flowFigures(peak)} µm: ${BANDS[Math.round(r("peakBand"))]}`, 1);
  caption(v, `each square metre gives out ${flowFigures(r("radiated"))} W`, 0, theme.secant);
}
