// The two XI-10 scenes of `thermal`: the heating curve and the mixture.
import { HEAT_SOLID_ORDER, HEAT_SUBSTANCE_ORDER, THERMAL_HEAT_MAX, THERMAL_LIMITS, thermalMarks, thermalModel, type ThermalParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";
import { computeThermalLayout, THERMAL_MIX_AXIS, thermalAxis, thermalCut, thermalRenderer } from "./thermal/renderer";

type Scene = "curve" | "mix";
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<ThermalParams> = {}, heat = 31, t = 0) => thermalModel.derive({ t, heat }, { ...thermalModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800) => {
  const rec = recordingContext();
  thermalRenderer.draw(rec.ctx, computeThermalLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion: false });
  return rec;
};
const words = (params: Partial<ThermalParams>, scene: Scene, heat = 31, t = 0) => render(results(params, heat, t), scene).texts().join(" | ");

describe("the heating curve", () => {
  it("says what is happening, and what both changes of state take", () => {
    expect(words({}, "curve")).toContain("melting: 50% has turned to liquid");
    expect(words({}, "curve")).toContain("melting takes 50.0 kJ, boiling away 339 kJ");
    expect(words({}, "curve")).toContain("31.0 kJ in 0.517 min at this power");
    expect(words({}, "curve", 300)).toContain("boiling: 53% has turned to vapour");
  });

  it("is twice as long for twice the mass, on the same axis", () => {
    // The last corner, at 200 °C; the grid line at 200 °C goes on to the edge.
    const end = (mass: number) => Math.max(...render(results({ mass }), "curve").of("lineTo").map((c) => c.args as [number, number]).filter(([x, y]) => x < 779 && Math.abs(y - (74 + (15 / 240) * 232)) < 0.01).map(([x]) => x));
    expect((end(0.2) - 330) / (end(0.1) - 330)).toBeCloseTo(2, 5);
  });

  it("compares mercury and lead with water, and says that their axis is finer", () => {
    expect(words({}, "curve")).not.toContain("finer");
    expect(words({ substance: "mercury" }, "curve")).toContain("Heat axis about 9 times finer than for water");
    expect(words({ substance: "lead" }, "curve")).toContain("dashed: as much water");
    for (const id of HEAT_SUBSTANCE_ORDER) expect(thermalAxis(id)).toBeGreaterThan(thermalMarks(id, 0.2).total);
    expect(thermalCut([[0, 0], [10, 10], [20, 30]], 15)).toEqual([[0, 0], [10, 10], [15, 20]]);
  });

  it("switches the heater off at the end of the run and says so", () => {
    expect(arrowHeads(render(results(), "curve")).every((a) => a.tip[1] < a.tail[1])).toBe(true);
    const over = render(results({ substance: "lead" }, 500), "curve");
    expect(arrowHeads(over)).toHaveLength(0);
    expect(over.texts().join()).toContain("The run ends here, 100 K above the boiling point");
  });

  it("sets the heat from a press on the chart, up to the end of the run; the mixture's chart sets nothing", () => {
    const layout = computeThermalLayout(800, layersOf("curve"));
    const r = results({ mass: 0.1 });
    const { x, y, width } = layout.chart;
    const at = (px: number) => thermalRenderer.pick!(layout, px, y + 50, undefined, r)?.writes[0]?.value;
    expect(at(x + width / 4)).toBeCloseTo(thermalAxis("water") / 4, 6);
    expect(at(x + width)).toBeCloseTo(r.totalHeat, 6);
    expect(thermalRenderer.pick!(computeThermalLayout(800, layersOf("mix")), x + 20, y + 50, undefined, r)).toBeNull();
  });
});

describe("the mixture", () => {
  it("sends heat out of the solid until both are equally hot", () => {
    const [out, back] = arrowHeads(render(results(), "mix"));
    expect(out!.tip[0]).toBeLessThan(out!.tail[0]);
    expect(back!.tip[0]).toBeGreaterThan(back!.tail[0]);
    expect(arrowHeads(render(results({}, 31, 8), "mix"))).toHaveLength(0);
    const text = words({}, "mix");
    expect(text).toContain("both settle at 37.8 °C");
    expect(text).toContain("lost by the aluminium: 11.2 kJ");
    expect(text).toContain("gained: 10.7 kJ by the water, 0.494 kJ by the cup");
    expect(words({ cupMass: 0 }, "mix")).not.toContain("cup");
  });
});

describe("Centum", () => {
  it("has readable words, and everything inside the canvas, at both ends of every slider", () => {
    for (const width of [325, 800]) {
      for (const substance of HEAT_SUBSTANCE_ORDER)
        for (const mass of THERMAL_LIMITS.mass)
          for (const share of [0, 0.02, 0.1, 0.4, 0.7, 0.95, 1]) expectReadable(render(results({ substance, mass, power: 2000 }, share * thermalMarks(substance, mass).total), "curve", width), computeThermalLayout(width, layersOf("curve")));
      expectReadable(render(results({ substance: "mercury" }, THERMAL_HEAT_MAX), "curve", width), computeThermalLayout(width, layersOf("curve")));
      for (const mixSolid of HEAT_SOLID_ORDER)
        for (const solidMass of THERMAL_LIMITS.solidMass)
          for (const waterMass of THERMAL_LIMITS.waterMass)
            for (const waterTemp of THERMAL_LIMITS.waterTemp)
              for (const cupMass of THERMAL_LIMITS.cupMass)
                for (const solidTemp of THERMAL_LIMITS.solidTemp) {
                  const r = results({ mixSolid, solidMass, waterMass, waterTemp, cupMass, solidTemp }, 31, 2);
                  expect(r.heatLost).toBeLessThan(THERMAL_MIX_AXIS);
                  expectReadable(render(r, "mix", width), computeThermalLayout(width, layersOf("mix")));
                }
    }
  });

  it("moves with Play", () => {
    expect(render(results({}, 31, 1), "mix").calls).not.toEqual(render(results(), "mix").calls);
    expect(render(results({}, 80), "curve").calls).not.toEqual(render(results(), "curve").calls);
  });
});
