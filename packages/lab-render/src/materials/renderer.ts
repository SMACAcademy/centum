// Ported from Lumen simulation-renderer@83050d8 (materials/renderer.ts). Centum:
// - Two scenes. `wire`: the hanging wire beside its graph of load against extension, with the work done shaded. `curves`: the
//   stress–strain curves of all five materials, the start of them and the whole of them, with the same stress on each.
//   (Lumen's second scene was the first one with faint extra curves on a scale where every straight part hid on the axis.)
// - The stretch is magnified by one factor for a material as long as the wire is elastic, and drawn at true scale once it has
//   yielded; the scene says which. Lumen chose a factor for each load, so the wire could shrink as the load grew.
// - The drawn wire is as long as its length says. The materials come from the model, not from a second table here.
// - The two forces on the load are drawn. Words are only in the theme roles with text contrast.
/**
 * A wire under a hanging load, and the stress–strain curves behind it. Numbers are written only with the labels layer.
 */

import {
  ELASTIC_WIRE_ORDER,
  ELASTIC_WIRES,
  type ElasticWire,
  type ElasticWireId,
  MATERIALS_LIMITS,
  MATERIALS_REGION,
  materialsCurve,
  materialsIsBrittle,
  materialsRegion,
  materialsStrain,
  materialsYieldStrain,
} from "@centum/physics-models";
import type { Rect } from "../graph";
import { arrow, clamp, label, num, segment } from "../shared/draw";
import { clipToPlane, createPlane, drawPlane, type Plane } from "../shared/plane";
import type { LabTheme } from "../theme";
import type { SimulationRenderer } from "../types";

export interface MaterialsLayout {
  width: number;
  height: number;
  compact: boolean;
  /** Which scene the layers ask for. */
  curves: boolean;
  /** The hanging wire (wire scene only). */
  scene: Rect;
  /** Load against extension, or the start of the curves. */
  chart: Rect;
  /** The whole curves (curves scene only). */
  whole: Rect;
}

const NONE: Rect = { x: 0, y: 0, width: 0, height: 0 };

export function computeMaterialsLayout(width: number, curves = false): MaterialsLayout {
  const compact = width < 560;
  const left = 46;
  if (compact) {
    const w = width - left - 14;
    if (curves) return { width, height: 528, compact, curves, scene: NONE, chart: { x: left, y: 50, width: w, height: 160 }, whole: { x: left, y: 272, width: w, height: 160 } };
    return { width, height: 560, compact, curves, scene: { x: 0, y: 30, width, height: 270 }, chart: { x: left, y: 326, width: w, height: 160 }, whole: NONE };
  }
  if (curves) {
    const w = (width - 2 * left - 34) / 2;
    return { width, height: 420, compact, curves, scene: NONE, chart: { x: left, y: 54, width: w, height: 270 }, whole: { x: 2 * left + w + 20, y: 54, width: w, height: 270 } };
  }
  const sceneWidth = Math.round(width * 0.4);
  return { width, height: 420, compact, curves, scene: { x: 0, y: 30, width: sceneWidth, height: 340 }, chart: { x: sceneWidth + left, y: 54, width: width - sceneWidth - left - 16, height: 270 }, whole: NONE };
}

// ── Numbers ─────────────────────────────────────────────────────────────────

/** Three significant figures without powers of ten: 1.02, 25.9, 300, 0.0407. */
export function materialsFigures(v: number): string {
  if (!Number.isFinite(v) || v === 0) return "0";
  const digits = clamp(2 - Math.floor(Math.log10(Math.abs(v)) + 1e-9), 0, 6);
  return v.toFixed(digits);
}

/** The factor for drawing an elastic stretch: 1, 2 or 5 times a power of ten, the same at every load. */
export function materialsMagnification(m: ElasticWire): number {
  return elasticFactor(materialsYieldStrain(m), 0.4);
}

/** The largest of 1, 2, 5, 10, 20… that keeps `strain` drawn no larger than `most`. */
export function elasticFactor(strain: number, most: number): number {
  if (!(strain > 0)) return 1;
  const room = most / strain;
  if (room <= 1) return 1;
  const power = 10 ** Math.floor(Math.log10(room) + 1e-9);
  const step = room / power;
  return power * (step >= 5 ? 5 : step >= 2 ? 2 : 1);
}

const wireOf = (results: Record<string, unknown>): [ElasticWireId, ElasticWire] => {
  const id = ELASTIC_WIRE_ORDER[Math.round(num(results.material))] ?? "steel";
  return [id, ELASTIC_WIRES[id]];
};

// ── The graph of load against extension ─────────────────────────────────────

/** True while the wire is elastic: the graph then shows only the start, and the picture is magnified. */
const isElastic = (results: Record<string, unknown>) => num(results.region) <= MATERIALS_REGION.bend;

/** Extension in mm across, load in N up. */
export function materialsLoadPlane(layout: MaterialsLayout, results: Record<string, unknown>): Plane {
  const [, m] = wireOf(results);
  const mm = num(results.length, 1) * 1000;
  // A brittle wire has no more curve to show once it has broken.
  const start = isElastic(results) || materialsIsBrittle(m);
  const x = start ? materialsYieldStrain(m) * 1.35 : m.ultimateStrain * 1.15;
  const y = start ? num(results.yieldLoad, 1) * 1.2 : num(results.breakingLoad, 1) * 1.2;
  return createPlane(layout.chart, [0, x * mm], [0, y]);
}

/** Strain in %, stress in MPa: the start of the curves, and the whole of them. */
const startPlane = (layout: MaterialsLayout) => createPlane(layout.chart, [0, 0.35], [0, 300]);
const wholePlane = (layout: MaterialsLayout) => createPlane(layout.whole, [0, 65], [0, 500]);

function trace(ctx: CanvasRenderingContext2D, plane: Plane, points: readonly (readonly [number, number])[]) {
  points.forEach(([x, y], i) => {
    const [px, py] = plane.toPx(x, y);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, hollow = false) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (hollow) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = colour;
    ctx.fill();
  }
  ctx.restore();
}

function cross(ctx: CanvasRenderingContext2D, x: number, y: number, colour: string) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.5;
  segment(ctx, x - 5, y - 5, x + 5, y + 5);
  segment(ctx, x - 5, y + 5, x + 5, y - 5);
  ctx.restore();
}

const axisName = (ctx: CanvasRenderingContext2D, rect: Rect, words: string, theme: LabTheme) =>
  label(ctx, words, rect.x + rect.width / 2, rect.y + rect.height + 27, { color: theme.muted, font: theme.font, align: "center" });

interface View {
  ctx: CanvasRenderingContext2D;
  layout: MaterialsLayout;
  results: Record<string, unknown>;
  theme: LabTheme;
  numbers: boolean;
}

const REGION_WORDS = ["elastic and proportional", "elastic, but not proportional", "plastic: it stays longer", "broken"];
const regionInk = (theme: LabTheme, region: number) => [theme.sine, theme.angle, theme.secant, theme.cosine][region] ?? theme.text;

// ── Scene 1: the wire ───────────────────────────────────────────────────────

function drawWire({ ctx, layout, results, theme, numbers }: View) {
  const { scene, compact } = layout;
  const [id, m] = wireOf(results);
  const region = Math.round(num(results.region));
  const broken = region === MATERIALS_REGION.broken;
  const length = num(results.length, 2);
  const x = scene.x + scene.width * (compact ? 0.42 : 0.4);
  const top = scene.y + 14;
  const rest = (compact ? 128 : 185) * (length / MATERIALS_LIMITS.length[1]);
  const factor = isElastic(results) ? materialsMagnification(m) : 1;
  // A brittle wire broke while its stretch was still tiny; draw it unstretched.
  const stretch = rest * num(results.strain) * factor;
  const bottom = top + rest + stretch;

  label(ctx, `A ${length.toFixed(1)} m ${ELASTIC_WIRES[id].label.toLowerCase()} wire, ${num(results.diameter, 1).toFixed(2).replace(/0$/, "")} mm thick`, compact ? layout.width / 2 : 14, 14, { color: theme.text, font: theme.fontStrong, align: compact ? "center" : "left" });

  // The support, hatched.
  ctx.save();
  ctx.strokeStyle = theme.neutral;
  ctx.lineWidth = 4;
  segment(ctx, x - 40, top, x + 40, top);
  ctx.lineWidth = 1;
  for (let k = -36; k <= 40; k += 10) segment(ctx, x + k, top - 2, x + k + 6, top - 9);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = theme.curve;
  ctx.lineWidth = 2 + 3 * num(results.diameter, 1);
  if (broken) {
    const cut = top + (rest + stretch) * 0.5;
    segment(ctx, x, top, x, cut - 9);
    segment(ctx, x, cut + 9, x, bottom);
  } else segment(ctx, x, top, x, bottom);
  ctx.restore();

  // The load, and the two forces on it: its weight and the pull of the wire.
  ctx.save();
  ctx.fillStyle = theme.neutral;
  ctx.fillRect(x - 17, bottom, 34, 24);
  ctx.restore();
  const load = num(results.load);
  if (load > 0) {
    const arrowLength = clamp(12 + 26 * (load / Math.max(1, num(results.breakingLoad, 1))), 12, 40);
    arrow(ctx, x - 26, bottom + 12, x - 26, bottom + 12 + arrowLength, { color: theme.cosine, width: 2.5, head: 8 });
    label(ctx, numbers ? `F = ${load.toFixed(0)} N` : "F", x - 34, bottom + 20, { color: theme.cosine, font: theme.fontStrong, align: "right" });
    if (!broken) {
      arrow(ctx, x - 26, bottom - 4, x - 26, bottom - 4 - arrowLength, { color: theme.sine, width: 2.5, head: 8 });
      label(ctx, "pull of wire", x - 34, bottom - 12, { color: theme.sine, font: theme.font, align: "right" });
    }
  }

  // Where the end was, and how far it has come down.
  if (!broken) {
    ctx.save();
    ctx.strokeStyle = theme.reference;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.25;
    segment(ctx, x + 6, top + rest, x + 50, top + rest);
    segment(ctx, x + 20, bottom, x + 50, bottom);
    ctx.restore();
    if (stretch > 5) arrow(ctx, x + 40, top + rest, x + 40, bottom, { color: theme.angle, width: 2, head: 6 });
    label(ctx, numbers ? `ΔL = ${materialsFigures(num(results.extension))} mm` : "ΔL", x + 54, (top + rest + bottom) / 2, { color: theme.angle, font: theme.fontStrong });
  }
  label(ctx, "L", x + 14, top + rest / 2, { color: theme.text, font: theme.fontStrong });

  const foot = scene.y + scene.height;
  const at = compact ? layout.width / 2 : 14;
  const align = compact ? ("center" as const) : ("left" as const);
  const size = factor > 1 ? `${factor} times too large` : "at true scale";
  const note = compact ? `Stretch ${size}, thickness not to scale` : `Stretch drawn ${size}`;
  label(ctx, broken ? "The wire has broken" : note, at, foot - (compact ? 10 : -8), { color: theme.muted, font: theme.font, align });
  if (!compact) label(ctx, "Thickness not to scale", at, foot + 26, { color: theme.muted, font: theme.font });
}

function drawLoadGraph({ ctx, layout, results, theme, numbers }: View) {
  const { chart } = layout;
  const [, m] = wireOf(results);
  const plane = materialsLoadPlane(layout, results);
  const region = Math.round(num(results.region));
  const start = isElastic(results) || materialsIsBrittle(m);
  const mm = num(results.length, 1) * 1000;
  const newtons = num(results.breakingLoad, 1) / m.ultimate;
  // Under a hanging load the wire breaks at the top of the curve.
  const points = materialsCurve(m).filter(([e]) => e <= m.ultimateStrain + 1e-12).map(([e, s]) => [e * mm, s * newtons] as const);
  const here = [num(results.strain) * mm, Math.min(num(results.load), num(results.breakingLoad))] as const;

  label(ctx, start ? "Load against extension: the start" : "Load against extension: the whole curve", chart.x, chart.y - 14, { color: theme.text, font: theme.font });
  // The area under the graph so far is the work done by the load.
  ctx.save();
  clipToPlane(ctx, plane);
  ctx.fillStyle = theme.sine;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  trace(ctx, plane, [...points.filter(([e]) => e < here[0]), here, [here[0], 0]]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawPlane(ctx, plane, theme, { yLabel: "F (N)" });
  axisName(ctx, chart, "extension ΔL (mm)", theme);
  ctx.save();
  clipToPlane(ctx, plane);
  ctx.strokeStyle = theme.curve;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  trace(ctx, plane, points);
  ctx.stroke();
  ctx.restore();

  const mark = (e: number, load: number, words: string, colour: string, below = false) => {
    const [px, py] = plane.toPx(e, load);
    dot(ctx, px, py, 4.5, colour, true);
    label(ctx, words, px + (below ? 9 : -9), py + (below ? 10 : -9), { color: colour, font: theme.font, align: below ? "left" : "right" });
  };
  if (materialsIsBrittle(m)) mark(m.ultimateStrain * mm, m.ultimate * newtons, "breaks here", theme.cosine);
  else if (start) {
    mark((m.proportional / m.youngs) * mm, m.proportional * newtons, "proportional limit", theme.angle, true);
    mark(materialsYieldStrain(m) * mm, m.yieldStress * newtons, "yield point", theme.secant);
  } else {
    mark(materialsYieldStrain(m) * mm, m.yieldStress * newtons, "yield point", theme.secant, true);
    mark(m.ultimateStrain * mm, m.ultimate * newtons, "breaks here", theme.cosine);
  }

  const [px, py] = plane.toPx(here[0], here[1]);
  if (region === MATERIALS_REGION.broken) cross(ctx, px, py, theme.cosine);
  else dot(ctx, px, py, 5.5, theme.point);

  const row = (words: string, line: 0 | 1, colour: string) => label(ctx, words, chart.x + chart.width / 2, layout.height - 12 - 18 * line, { color: colour, font: theme.font, align: "center" });
  if (numbers && region !== MATERIALS_REGION.broken) row(`shaded area = work done = ${materialsFigures(num(results.work))} J`, 1, theme.sine);
  row(REGION_WORDS[region] ?? "", 0, regionInk(theme, region));
}

// ── Scene 2: the curves ─────────────────────────────────────────────────────

const inkOf = (theme: LabTheme, id: ElasticWireId) =>
  ({ steel: theme.curve, copper: theme.secant, aluminium: theme.sine, nylon: theme.angle, glass: theme.cosine })[id];

/** Where each name goes: at this strain (%) and stress (MPa), beside its own curve. */
const START_NAMES: Record<ElasticWireId, [number, number, CanvasTextAlign]> = {
  steel: [0.175, 268, "left"],
  copper: [0.26, 216, "left"],
  aluminium: [0.2, 121, "left"],
  nylon: [0.34, 24, "right"],
  glass: [0.09, 50, "left"],
};
const WHOLE_NAMES: Partial<Record<ElasticWireId, [number, number, CanvasTextAlign]>> = {
  steel: [18, 428, "left"],
  copper: [32, 325, "left"],
  aluminium: [16, 136, "left"],
  nylon: [50, 44, "center"],
};

function drawCurves({ ctx, layout, results, theme, numbers }: View) {
  const [picked, m] = wireOf(results);
  const stress = num(results.stress);
  const region = Math.round(num(results.region));
  label(ctx, `Five wires with the same stress: ${stress.toFixed(1)} MPa`, layout.width / 2, 14, { color: theme.text, font: theme.fontStrong, align: "center" });

  const parts = [
    { plane: startPlane(layout), names: START_NAMES, title: "The start of the curves", from: 0 },
    { plane: wholePlane(layout), names: WHOLE_NAMES, title: "The whole curves, on another scale", from: 1 },
  ] as const;
  for (const { plane, names, title, from } of parts) {
    label(ctx, title, plane.rect.x, plane.rect.y - 14, { color: theme.text, font: theme.font });
    drawPlane(ctx, plane, theme, { yLabel: "stress (MPa)" });
    axisName(ctx, plane.rect, "strain (%)", theme);
    ctx.save();
    clipToPlane(ctx, plane);
    ctx.strokeStyle = theme.reference;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.25;
    const [x0, y] = plane.toPx(0, stress);
    segment(ctx, x0, y, plane.rect.x + plane.rect.width, y);
    ctx.setLineDash([]);
    for (const id of ELASTIC_WIRE_ORDER) {
      const wire = ELASTIC_WIRES[id];
      ctx.strokeStyle = inkOf(theme, id);
      ctx.lineWidth = id === picked ? 3.5 : 1.5;
      ctx.beginPath();
      trace(ctx, plane, materialsCurve(wire).map(([e, s]) => [e * 100, s / 1e6] as const));
      ctx.stroke();
    }
    // Where each wire is now; one that could not take the stress is crossed out where it broke.
    for (const id of ELASTIC_WIRE_ORDER) {
      const wire = ELASTIC_WIRES[id];
      const gone = materialsRegion(wire, stress * 1e6) === MATERIALS_REGION.broken;
      const e = (gone ? wire.ultimateStrain : materialsStrain(wire, stress * 1e6)) * 100;
      const s = gone ? wire.ultimate / 1e6 : stress;
      if (e > plane.xDomain[1]) continue;
      const [px, py] = plane.toPx(e, s);
      if (gone) cross(ctx, px, py, inkOf(theme, id));
      else dot(ctx, px, py, id === picked ? 6 : 4, inkOf(theme, id));
    }
    ctx.restore();
    for (const id of ELASTIC_WIRE_ORDER) {
      const at = names[id];
      if (!at) continue;
      const [px, py] = plane.toPx(at[0], at[1]);
      label(ctx, ELASTIC_WIRES[id].label.toLowerCase(), px, py, { color: inkOf(theme, id), font: id === picked ? theme.fontStrong : theme.font, align: at[2] });
    }
    // The named points of the picked curve: the first two in the start, the last two in the whole.
    const named: [string, number, number][] = materialsIsBrittle(m)
      ? from === 0 ? [["D", m.ultimateStrain, m.ultimate]] : []
      : from === 0
        ? [["A", m.proportional / m.youngs, m.proportional], ["B", materialsYieldStrain(m), m.yieldStress]]
        : [["D", m.ultimateStrain, m.ultimate], ["E", m.fractureStrain, m.fractureStress]];
    for (const [letter, e, s] of named) {
      if (e * 100 > plane.xDomain[1]) continue;
      const [px, py] = plane.toPx(e * 100, s / 1e6);
      dot(ctx, px, py, 4, theme.text, true);
      label(ctx, letter, px + 10, py + 11, { color: theme.text, font: theme.fontStrong, align: "center" });
    }
  }

  const row = (words: string, line: number, colour: string) => label(ctx, words, layout.width / 2, layout.height - 12 - 18 * line, { color: colour, font: theme.font, align: "center" });
  const name = ELASTIC_WIRES[picked].label;
  if (numbers) row(region === MATERIALS_REGION.broken ? `${name}: broken, at ${num(results.ultimateStress).toFixed(0)} MPa` : `${name}: strain ${materialsFigures(num(results.strainPercent))}%, ${["elastic", "elastic", "plastic"][region]}`, 0, regionInk(theme, region));
  if (materialsIsBrittle(m)) row(`${name} is brittle: D, it breaks at the end of the line`, layout.compact ? 1.2 : 1.1, theme.text);
  else if (layout.compact) {
    row("D ultimate strength · E breaks in a testing machine", 1, theme.text);
    row("A proportional limit · B yield point", 2, theme.text);
  } else row("A proportional limit · B yield point · D ultimate strength · E breaks in a testing machine", 1.1, theme.text);
}

export const materialsRenderer: SimulationRenderer<MaterialsLayout> = {
  id: "materials",
  layout: (width, _graphs, layers) => computeMaterialsLayout(width, layers.has("curves")),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view: View = { ctx, layout, results: input.results, theme: input.theme, numbers: input.layers.has("labels") };
    if (layout.curves) drawCurves(view);
    else {
      if (input.layers.has("wire")) drawWire(view);
      if (input.layers.has("graph")) drawLoadGraph(view);
    }
  },

  /** A press or a drag on a graph hangs on the load at that height, to the nearest newton. */
  pick(layout, _x, y, locked, results) {
    const planes: [string, Plane, number][] = layout.curves
      ? [["start", startPlane(layout), num(results.area, 1)], ["whole", wholePlane(layout), num(results.area, 1)]]
      : [["load", materialsLoadPlane(layout, results), 1]];
    const hit = locked ? planes.find(([id]) => id === locked) : planes.find(([, plane]) => plane.contains(_x, y, 4));
    if (!hit) return null;
    const [region, plane, newtons] = hit;
    const load = clamp(Math.round(plane.fromPx(_x, y)[1] * newtons), MATERIALS_LIMITS.load[0], MATERIALS_LIMITS.load[1]);
    return { writes: [{ variable: "load", value: load }], region, press: "sweep" };
  },
};
