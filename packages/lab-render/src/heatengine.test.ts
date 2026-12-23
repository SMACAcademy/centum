// The three XI-11 scenes of `heatengine`: loops on fixed axes, the way round, and energies that add up.
import { engineBox, engineCarnot, GAS_ORDER, HEATENGINE_LIMITS, heatengineModel, type HeatengineParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeHeatengineLayout, HEATENGINE_AXES, heatengineRenderer } from "./heatengine/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["cycle", "carnot", "fridge"] as const;
type Scene = (typeof SCENES)[number];
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<HeatengineParams> = {}, stroke = 0.5, t = 0) => heatengineModel.derive({ t, stroke }, { ...heatengineModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  heatengineRenderer.draw(rec.ctx, computeHeatengineLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<HeatengineParams>, scene: Scene, stroke = 0.5) => render(results(params, stroke), scene).texts().join(" | ");

describe("the rectangle", () => {
  it("gives the area, the heats and the efficiency, marked as an extra", () => {
    const text = words({}, "cycle");
    for (const part of ["W = 60 kPa × 8 L = 480 J, the area inside", "Q₁ − Q₂ = 4100 − 3620 = 480 J", "Entrance extra: efficiency W/Q₁ = 11.7%", "A 301 K", "C 866 K", "steel that hot glows red"]) expect(text).toContain(part);
    expect(words({ highPressure: 110, largeVolume: 12 }, "cycle")).toContain("0.40 mol of gas; A is at 100 kPa and 10 L");
  });

  it("goes round clockwise", () => {
    // Up the left side, right along the top, down, and back to the left.
    const [up, right, down, left] = arrowHeads(render(results(), "cycle"));
    expect(up!.tip[1]).toBeLessThan(up!.tail[1]);
    expect(right!.tip[0]).toBeGreaterThan(right!.tail[0]);
    expect(down!.tip[1]).toBeGreaterThan(down!.tail[1]);
    expect(left!.tip[0]).toBeLessThan(left!.tail[0]);
  });

  it("moves corner C with a press on the diagram", () => {
    const layout = computeHeatengineLayout(800, layersOf("cycle"));
    const { x, y, width, height } = layout.chart;
    const [litres, kpa] = HEATENGINE_AXES.cycle;
    expect(heatengineRenderer.pick!(layout, x + (15 / litres) * width, y + (1 - 130 / kpa) * height, undefined, results())!.writes).toEqual([
      { variable: "largeVolume", value: 15 },
      { variable: "highPressure", value: 130 },
    ]);
    expect(heatengineRenderer.pick!(computeHeatengineLayout(800, layersOf("carnot")), x + 50, y + 50, undefined, results())).toBeNull();
  });
});

describe("the Carnot engine", () => {
  it("names the stroke, what the cylinder stands on, and the efficiency", () => {
    expect(words({}, "carnot")).toMatch(/hot body, 500 K.*A → B \| isothermal expansion.*Q = 2881 J \| W = 2881 J/);
    expect(words({}, "carnot", 1.5)).toMatch(/insulating stand.*B → C \| adiabatic expansion.*Q = 0 J/);
    expect(words({}, "carnot", 2.5)).toMatch(/cold body, 320 K.*C → D \| isothermal compression.*Q = −1844 J/);
    expect(words({}, "carnot", 3.5)).toContain("adiabatic compression");
    expect(words({}, "carnot")).toContain("W = Q₁ − Q₂ = 1037 J, the area inside");
    expect(words({}, "carnot")).toContain("η = 1 − T₂/T₁ = 1 − 320/500 = 36.0%");
  });

  it("lets heat in from the hot body and out to the cold one", () => {
    const [into] = arrowHeads(render(results(), "carnot"));
    expect(into!.tip[1]).toBeLessThan(into!.tail[1]);
    const [out] = arrowHeads(render(results({}, 2.5), "carnot"));
    expect(out!.tip[1]).toBeGreaterThan(out!.tail[1]);
  });
});

describe("the refrigerator", () => {
  it("gives the coefficient of performance and the least power", () => {
    const text = words({}, "fridge");
    for (const part of ["Q₁ = Q₂ + W = 1585 + 173 = 1758 J in one round", "Q₂/W = T₂/(T₁ − T₂) = 275/30 = 9.17", "To move 90 W of heat the motor needs 9.8 W or more"]) expect(text).toContain(part);
  });

  it("goes round the other way: back along the warm isotherm, out along the cold one", () => {
    const [warm, cold] = arrowHeads(render(results(), "fridge"));
    expect(warm!.tip[0]).toBeLessThan(warm!.tail[0]);
    expect(cold!.tip[0]).toBeGreaterThan(cold!.tail[0]);
  });
});

describe("Centum", () => {
  const ends = (key: keyof typeof HEATENGINE_LIMITS) => [HEATENGINE_LIMITS[key][0], heatengineModel.defaultParams[key], HEATENGINE_LIMITS[key][1]];

  it("has room on its fixed axes for the largest loops", () => {
    const fits = (scene: Scene, loop: { v: readonly number[]; p: readonly number[] }) => {
      expect(Math.max(...loop.v)).toBeLessThan(HEATENGINE_AXES[scene][0]);
      expect(Math.max(...loop.p)).toBeLessThan(HEATENGINE_AXES[scene][1]);
    };
    fits("cycle", engineBox(HEATENGINE_LIMITS.highPressure[1], HEATENGINE_LIMITS.largeVolume[1]));
    fits("carnot", engineCarnot(HEATENGINE_LIMITS.hotTemp[1], HEATENGINE_LIMITS.coldTemp[0], HEATENGINE_LIMITS.expansion[1]));
    fits("fridge", engineCarnot(HEATENGINE_LIMITS.roomTemp[1], HEATENGINE_LIMITS.insideTemp[0], 2));
  });

  const CASES: Record<Scene, Partial<HeatengineParams>[]> = {
    cycle: GAS_ORDER.flatMap((cycleGas) => ends("highPressure").flatMap((highPressure) => ends("largeVolume").map((largeVolume) => ({ cycleGas, highPressure, largeVolume })))),
    carnot: ends("hotTemp").flatMap((hotTemp) => ends("coldTemp").flatMap((coldTemp) => ends("expansion").map((expansion) => ({ hotTemp, coldTemp, expansion })))),
    fridge: ends("insideTemp").flatMap((insideTemp) => ends("roomTemp").flatMap((roomTemp) => ends("leak").map((leak) => ({ insideTemp, roomTemp, leak })))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const place of [0, 0.5, 1.99, 2.5, 3.5]) expectReadable(render(results(params, place, place / 0.4), scene, width), computeHeatengineLayout(width, layersOf(scene)));
  });

  it("runs the point round with Play, and holds it still for reduced motion", () => {
    for (const scene of ["cycle", "fridge"] as const) {
      expect(render(results({}, 0.5, 2), scene).calls).not.toEqual(render(results(), scene).calls);
      expect(render(results({}, 0.5, 2), scene, 800, true).calls).toEqual(render(results(), scene).calls);
    }
  });
});
