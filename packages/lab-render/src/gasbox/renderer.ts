// Ported from Lumen simulation-renderer (gasbox/renderer.ts: the cylinder with its crowd). Centum:
// - The canvas says that the dots are few, too big and too slow. Lumen's did not.
// - The push on the piston is drawn to one scale. Lumen's arrows stopped growing, without a word, at 233 kPa of 3300.
// - Hits on the piston can be seen, and the pressure is set beside what makes it: how crowded the gas is, and how lively.
// - One gas law at a time, and two gases in one box, are scenes of their own.
/** An ideal gas in a cylinder, one scene for each layer. Numbers are written only with the labels layer. */

import {
  GAS_CROWD,
  GAS_NA,
  GAS_R,
  GAS_SPECIES,
  GASBOX_GAS_ORDER,
  GASBOX_LAW_MOST,
  GASBOX_LAW_ORDER,
  GASBOX_LIMITS,
  GASBOX_MIX,
  gasboxPace,
  gasboxPressure,
} from "@centum/physics-models";
import { block, caption, disc, flowFigures, flowPlain, flowView, type FlowView, line, type Point, title, trace, words } from "../flow/draw";
import { type CylinderPlace, drawCylinder, drop, gasFixed, type GasWalls } from "../gasprocess/parts";
import type { Rect } from "../graph";
import { clamp, num } from "../shared/draw";
import { createPlane, drawPlane } from "../shared/plane";
import type { SimulationRenderer } from "../types";
import { dotCount, dotNote, drawDots, drawGauge, drawHits, drawLyingBox, type LyingBox, pistonAt } from "./parts";

export type GasboxScene = "box" | "laws" | "mix";
const SCENES: readonly GasboxScene[] = ["box", "laws", "mix"];

export interface GasboxLayout {
  width: number;
  height: number;
  compact: boolean;
  scene: GasboxScene;
  /** The lying cylinder of `box` and `mix`. */
  box: LyingBox;
  /** Where the bars stand: left, top and width. */
  bars: { x: number; y: number; width: number };
  /** The graph of `laws`. */
  chart: Rect;
}

export function computeGasboxLayout(width: number, layers: ReadonlySet<string> = new Set()): GasboxLayout {
  const compact = width < 560;
  const scene = SCENES.find((s) => layers.has(s)) ?? "box";
  const height = { box: [386, 474], laws: [418, 578], mix: [386, 438] }[scene][compact ? 1 : 0]!;
  const most = scene === "mix" ? GASBOX_LIMITS.mixVolume[1] : GASBOX_LIMITS.boxVolume[1];
  const box: LyingBox = compact ? { x: 14, y: 40, length: width - 68, height: 128, most } : { x: 22, y: 46, length: Math.min(430, width * 0.55), height: 212, most };
  const bars = compact ? { x: 14, y: 226, width: width - 28 } : { x: box.x + box.length + 62, y: 62, width: width - box.x - box.length - 62 - 18 };
  const left = compact ? 46 : 372;
  return { width, height, compact, scene, box, bars, chart: { x: left, y: compact ? 288 : 60, width: width - left - 16, height: compact ? 160 : 240 } };
}

/** Ends of the bars: the same whatever the sliders say. Molecules in a cubic metre, joules and kPa. */
export const GASBOX_BARS = { crowd: 8e25, energy: 1.1e-20, pressure: 540, mix: 460 } as const;

/** A still picture shows the first places of the dots. */
const run = (v: FlowView, key: string) => (v.clock === 0 ? 0 : v.r(key));

function drawBox(v: FlowView, { box, bars }: GasboxLayout) {
  const { theme, r, numbers } = v;
  const gas = GAS_SPECIES[GASBOX_GAS_ORDER[r("boxGas", 1)] ?? "n2"];
  const [T, V, moles, P] = [r("boxTemp", 300), r("boxVolume", 24), r("boxAmount", 1), r("boxPressure", 104)];
  title(v, `${gas.name.replace(/^./, (c) => c.toUpperCase())}: its hits make the pressure`);

  const space = drawLyingBox(v, box, V, P, [12, 24, 36, 48]);
  const crowd = GAS_CROWD.slice(0, dotCount(moles));
  const [across, up] = [run(v, "boxAcross"), run(v, "boxUp")];
  drawDots(v, space, crowd, across, up, { ink: theme.curve, radius: 4 });
  drawHits(v, space, crowd, across, up, gasboxPace(r("boxRms", 517), V, box.most));

  const row = (i: number) => bars.y + 44 * i;
  drawGauge(v, bars.x, row(0), bars.width, "how crowded: n", `${flowFigures(r("boxNumber"))} per m³`, r("boxNumber") / GASBOX_BARS.crowd, theme.curve);
  drawGauge(v, bars.x, row(1), bars.width, "how lively: ½mv²", `${flowFigures(r("boxKe"))} J`, r("boxKe") / GASBOX_BARS.energy, theme.secant);
  drawGauge(v, bars.x, row(2), bars.width, "pressure P", `${gasFixed(P, 1)} kPa`, P / GASBOX_BARS.pressure, theme.angle);
  words(v, "P = ⅔ × n × average ½mv²", bars.x, row(3) + 2, theme.text);

  if (numbers) {
    caption(v, `P = μRT/V = ${gasFixed(moles, 1)} × 8.314 × ${gasFixed(T)} ÷ ${flowPlain(V)} L = ${gasFixed(P, 1)} kPa`, 3, theme.angle);
    caption(v, `rms speed ${gasFixed(r("boxRms"))} m/s; the average velocity is zero`, 2, theme.muted);
  }
  caption(v, "Strokes on the piston: hits just now. Arrow: its push", 1, theme.angle);
  caption(v, dotNote(crowd.length, moles * GAS_NA), 0, theme.muted);
}

// ── One law at a time ───────────────────────────────────────────────────────

/** Ends of the axes, L, kPa and K: the same for every setting. */
export const GASBOX_AXES = { litres: 60, kpa: 600, kelvin: 500 } as const;
const LAWS = [
  { name: "Boyle’s law: T is fixed", walls: "bath", idle: "The pressure slider does nothing here: P follows" },
  { name: "Charles’s law: P is fixed", walls: "loaded", idle: "The volume slider does nothing here: V follows" },
  { name: "Pressure and temperature: V is fixed", walls: "locked", idle: "The pressure slider does nothing here: P follows" },
] as const satisfies readonly { name: string; walls: GasWalls; idle: string }[];

const lawPlane = (chart: Rect, law: number) => createPlane(chart, [0, law === 0 ? 45 : GASBOX_AXES.kelvin], [0, law === 1 ? GASBOX_AXES.litres : GASBOX_AXES.kpa]);

function drawLaws(v: FlowView, { chart, compact }: GasboxLayout) {
  const { theme, r, numbers } = v;
  const law = clamp(Math.round(r("law")), 0, 2);
  const [T, V, P, moles] = [r("lawT", 300), r("lawV", 15), r("lawP", 166), r("lawAmount", 1)];
  title(v, LAWS[law]!.name);

  // The cylinder.
  const place: CylinderPlace = { x: compact ? 40 : 48, floor: compact ? 206 : 268, wide: 92, scale: compact ? 2.4 : 3.3, most: GASBOX_LAW_MOST };
  drawCylinder(v, place, V, LAWS[law]!.walls);
  const tall = V * place.scale;
  const crowd = GAS_CROWD.slice(0, dotCount(moles));
  drawDots(v, { x: place.x + 2, y: place.floor - tall, width: place.wide - 4, height: tall - 2 }, crowd, run(v, "lawAcross"), run(v, "lawUp"), { ink: theme.text, radius: 3 }, true);
  const text = place.x + place.wide + 32;
  const middle = place.floor - 100;
  const held = ["T", "P", "V"][law]!;
  [["P", `${gasFixed(P, 1)} kPa`, theme.angle], ["V", `${gasFixed(V, 1)} L`, theme.sine], ["T", `${gasFixed(T)} K`, theme.secant]].forEach(([name, value, ink], i) =>
    words(v, `${name}${numbers ? ` = ${value}` : ""}${name === held ? "  (fixed)" : ""}`, text, middle + 20 * i, ink!, "left", true),
  );
  words(v, `${gasFixed(moles, 1)} mol of nitrogen`, text, middle + 60, theme.text);
  words(v, "height of gas to scale", text, middle + 80, theme.muted);

  // The graph.
  const plane = lawPlane(chart, law);
  drawPlane(v.ctx, plane, theme);
  words(v, law === 1 ? "V, L" : "P, kPa", chart.x, chart.y - 12, theme.text);
  words(v, law === 0 ? "V, L" : "T, K", chart.x + chart.width, chart.y + chart.height + 28, theme.text, "right");
  words(v, "0", chart.x, chart.y + chart.height + 11, theme.muted, "center");
  const [from, to] = law === 0 ? GASBOX_LIMITS.lawVolume : GASBOX_LIMITS.lawTemp;
  const height = (amount: number, x: number) => (law === 0 ? gasboxPressure(amount, T, x) : law === 1 ? (amount * GAS_R * x) / P : gasboxPressure(amount, x, V));
  const curve = (amount: number, a: number, b: number): Point[] => Array.from({ length: 61 }, (_, i) => a + ((b - a) * i) / 60).map((x) => plane.toPx(x, height(amount, x)));
  const ink = law === 1 ? theme.sine : theme.angle;
  if (Math.abs(moles - 1) > 0.04) {
    trace(v, curve(1, from, to), theme.muted, 1.5);
    const [x, y] = plane.toPx(to, height(1, to));
    words(v, "1 mol", x + 9, y, theme.muted);
  }
  if (law > 0) {
    trace(v, curve(moles, 0, from), ink, 2, { dash: [4, 5] });
    disc(v, ...plane.toPx(0, 0), 3.5, ink);
  }
  trace(v, curve(moles, from, to), ink, 3);
  const at = plane.toPx(law === 0 ? V : T, law === 1 ? V : P);
  drop(v, plane, at);
  line(v, chart.x, at[1], at[0], at[1], theme.muted, 1, [3, 4]);
  disc(v, ...at, 5.5, theme.text);

  caption(v, LAWS[law]!.idle, 3, theme.muted);
  const same = law === 0 ? `P × V = ${gasFixed(r("lawProduct"))} J` : law === 1 ? `V ÷ T = ${r("lawVolumeRatio").toFixed(4)} L/K` : `P ÷ T = ${r("lawPressureRatio").toFixed(3)} kPa/K`;
  caption(v, numbers ? `${same} at every point of the line` : ["P × V", "V ÷ T", "P ÷ T"][law]! + " is the same at every point", 2, ink);
  caption(v, law === 0 ? "Half the volume: twice the pressure" : "Dashed: points to 0 K; nitrogen is liquid below 77 K", 1);
  caption(v, dotNote(crowd.length, moles * GAS_NA), 0, theme.muted);
}

// ── Two gases ───────────────────────────────────────────────────────────────

function drawMix(v: FlowView, { box, bars }: GasboxLayout) {
  const { theme, r, numbers } = v;
  const [light, heavy, V, P] = [r("mixLight", 0.4), r("mixHeavy", 0.8), r("mixVolume", 25), r("mixP", 120)];
  title(v, "Helium and oxygen share one box");

  const space = drawLyingBox(v, box, V, P, [10, 20, 30, 40, 50]);
  const [across, up] = [run(v, "mixAcross"), run(v, "mixUp")];
  // At one temperature the speeds go as 1/√M.
  const slower = r("mixHeavyRms", 484) / r("mixLightRms", 1368);
  const pace = gasboxPace(r("mixLightRms", 1368), V, box.most);
  const [few, many] = [GAS_CROWD.slice(0, dotCount(light)), GAS_CROWD.slice(-dotCount(heavy))];
  drawDots(v, space, many, across * slower, up * slower, { ink: theme.cosine, radius: 5, ring: true });
  drawDots(v, space, few, across, up, { ink: theme.sine, radius: 3.5 });
  drawHits(v, space, few, across, up, pace);
  drawHits(v, space, many, across, up, pace, slower);

  const names = GASBOX_MIX.map((id) => GAS_SPECIES[id].name);
  const row = (i: number) => bars.y + 44 * i;
  disc(v, bars.x + 5, row(0), 3.5, theme.sine);
  drawGauge(v, bars.x + 16, row(0), bars.width - 16, `${names[0]} alone`, `${gasFixed(r("mixLightP"), 1)} kPa`, 0, theme.sine);
  disc(v, bars.x + 5, row(1), 4.5, theme.cosine, { ring: 2 });
  drawGauge(v, bars.x + 16, row(1), bars.width - 16, `${names[1]} alone`, `${gasFixed(r("mixHeavyP"), 1)} kPa`, 0, theme.cosine);
  drawGauge(v, bars.x + 16, row(2), bars.width - 16, "both together", `${gasFixed(P, 1)} kPa`, 0, theme.angle);
  const wide = bars.width - 16;
  const [a, b] = [r("mixLightP") / GASBOX_BARS.mix, r("mixHeavyP") / GASBOX_BARS.mix].map((s) => wide * s) as [number, number];
  const left = bars.x + 16;
  // The two parts laid end to end reach as far as the total.
  block(v, left, row(0) + 10, a, 9, theme.sine, 0.85);
  block(v, left + a, row(1) + 10, b, 9, theme.cosine, 0.85);
  block(v, left, row(2) + 10, a, 9, theme.sine, 0.85);
  block(v, left + a, row(2) + 10, b, 9, theme.cosine, 0.85);
  // Short dashes between a bar and the name of the next one.
  for (const [x, i] of [[left + a, 0], [left + a + b, 1]] as const) line(v, x, row(i) + 21, x, row(i) + 35, theme.muted, 1, [3, 3]);

  if (numbers) {
    caption(v, `${gasFixed(r("mixLightP"), 1)} + ${gasFixed(r("mixHeavyP"), 1)} = ${gasFixed(P, 1)} kPa`, 3, theme.angle);
    caption(v, `${gasFixed(r("mixLightShare"))}% of the molecules, ${gasFixed(r("mixLightShare"))}% of the pressure: helium`, 2, theme.sine);
  }
  caption(v, `Same average ½mv²; helium is ${gasFixed(1 / slower, 1)} times as fast`, 1);
  caption(v, dotNote(few.length + many.length, (light + heavy) * GAS_NA), 0, theme.muted);
}

export const gasboxRenderer: SimulationRenderer<GasboxLayout> = {
  id: "gasbox",
  layout: (width, _graphs, layers) => computeGasboxLayout(width, layers),

  draw(ctx, layout, input) {
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = flowView(ctx, layout, input.results, input.theme, input.layers, input.reducedMotion ?? false);
    ({ box: drawBox, laws: drawLaws, mix: drawMix })[layout.scene](view, layout);
  },

  /** A drag of the piston sets the volume; a press on the graph moves the gas along its law. */
  pick({ scene, box, chart }, x, y, locked, results) {
    const set = (region: string, variable: string, value: number, [lo, hi]: readonly [number, number], step: number) => ({
      writes: [{ variable, value: clamp(Number((Math.round(value / step) * step).toFixed(2)), lo, hi) }],
      region,
      press: "sweep" as const,
    });
    if (scene === "laws") {
      const law = num(results.law);
      const plane = lawPlane(chart, law);
      if (locked !== "chart" && (locked || !plane.contains(x, y, 8))) return null;
      const [across] = plane.fromPx(x, y);
      return law === 0 ? set("chart", "lawVolume", across, GASBOX_LIMITS.lawVolume, 0.5) : set("chart", "lawTemp", across, GASBOX_LIMITS.lawTemp, 5);
    }
    const key = scene === "mix" ? "mixVolume" : "boxVolume";
    const near = Math.abs(x - pistonAt(box, num(results[key], 24)) - 4) < 20 && y > box.y - 8 && y < box.y + box.height + 8;
    if (locked !== "piston" && (locked || !near)) return null;
    return set("piston", key, ((x - box.x) / box.length) * box.most, GASBOX_LIMITS[key], 0.5);
  },
};
