// The XI-9 tank: pushes that point the right way, two parallel lines, forces that balance, the probe under the pointer.
import { FLUID_TANK_ORDER, FLUIDS_VESSEL_ORDER, fluidsModel, type FluidsParams, type FluidsState } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeFluidsLayout, fluidsRenderer } from "./fluids/renderer";
import { recordingContext } from "./testing/recorder";
import { arrowHeads, expectReadable } from "./testing/checks";
import { fallbackTheme } from "./theme";

const S = fluidsModel.initialize(fluidsModel.defaultParams);
const results = (params: Partial<FluidsParams> = {}, state: Partial<FluidsState> = {}) => fluidsModel.derive({ ...S, ...state }, { ...fluidsModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, layer: "tank" | "block", width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  fluidsRenderer.draw(rec.ctx, computeFluidsLayout(width, layer === "block"), { results: r, trace: null, layers: new Set([layer, "labels"]), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (r: ReturnType<typeof results>, layer: "tank" | "block") => render(r, layer).texts().join(" | ");

describe("the tank", () => {
  it("gives the gauge and the absolute pressure at the probe", () => {
    const text = words(results(), "tank");
    expect(text).toContain("5 m down: gauge pressure ρgh = 49.0 kPa");
    expect(text).toContain("absolute: 101 + 49.0 = 150 kPa");
  });

  it("pushes on the probe from every side with equal arrows, longer when it is deeper", () => {
    const at = (depth: number) => arrowHeads(render(results({}, { depth }), "tank")).slice(0, 4).map((a) => Math.hypot(a.tip[0] - a.tail[0], a.tip[1] - a.tail[1]));
    const [shallow, deep] = [at(1), at(11)];
    for (const long of deep) expect(long).toBeCloseTo(deep[0]!, 6);
    expect(deep[0]).toBeGreaterThan(shallow[0]!);
    const y = computeFluidsLayout(800).tank.y + (5 / 12) * computeFluidsLayout(800).tank.height;
    for (const a of arrowHeads(render(results(), "tank")).slice(0, 4)) expect(Math.abs(a.tip[1] - y)).toBeLessThanOrEqual(Math.abs(a.tail[1] - y) + 1e-9);
  });

  it("pushes the window outwards, and not at all at the surface", () => {
    const window = arrowHeads(render(results(), "tank"))[4]!;
    expect(window.tip[0]).toBeGreaterThan(window.tail[0]);
    expect(window.tip[1]).toBeCloseTo(window.tail[1], 6);
    expect(arrowHeads(render(results({}, { depth: 0 }), "tank"))).toHaveLength(4);
  });

  it("says that mercury is drawn on a larger scale", () => {
    expect(words(results({ fluid: "mercury" }), "tank")).toContain("on a scale 10 times larger");
    expect(words(results({ fluid: "oil" }), "tank")).not.toContain("10 times");
  });

  it("moves the probe with the pointer, in the tank and on the graph", () => {
    const layout = computeFluidsLayout(800);
    const pick = fluidsRenderer.pick!;
    expect(pick(layout, layout.tank.x + 20, layout.tank.y + layout.tank.height / 2, undefined, {} as never)).toMatchObject({ writes: [{ variable: "depth", value: 6 }], region: "tank" });
    expect(pick(layout, layout.chart.x + layout.chart.width, layout.chart.y + 20, undefined, {} as never)).toMatchObject({ writes: [{ variable: "depth", value: 12 }], region: "chart" });
    expect(pick(layout, layout.tank.x + 20, 5000, "tank", {} as never)).toMatchObject({ writes: [{ variable: "depth", value: 12 }] });
    expect(pick(computeFluidsLayout(800, true), 400, 200, undefined, {} as never)).toBeNull();
  });
});

describe("the block", () => {
  it("floats with equal and opposite forces", () => {
    const rec = render(results(), "block");
    const [weight, upthrust, ...rest] = arrowHeads(rec);
    expect(rest).toHaveLength(0);
    expect(weight!.tip[1] - weight!.tail[1]).toBeCloseTo(60, 6);
    expect(upthrust!.tail[1] - upthrust!.tip[1]).toBeCloseTo(60, 6);
    expect(rec.texts().join()).toContain("floats with 60.0% under the water");
  });

  it("is held up by the floor as well when it sinks: the two upward arrows add up to the weight", () => {
    const rec = render(results({ blockDensity: 2700 }), "block");
    const [weight, upthrust, floor] = arrowHeads(rec);
    expect(upthrust!.tail[1] - floor!.tip[1]).toBeCloseTo(weight!.tip[1] - weight!.tail[1], 6);
    expect(rec.texts().join()).toContain("push of the floor");
  });

  it("stays where it is put when it is as dense as the liquid", () => {
    expect(words(results({ blockDensity: 1000 }), "block")).toContain("it stays where it is put");
  });
});

describe("Centum", () => {
  it.each(FLUID_TANK_ORDER)("%s: words in readable colours, and everything inside the canvas", (id) => {
    for (const width of [325, 800])
      for (const t of [0, 1.7]) {
        for (const vessel of FLUIDS_VESSEL_ORDER) for (const depth of [0, 5, 12]) expectReadable(render(results({ fluid: id, vessel }, { depth, t }), "tank", width), computeFluidsLayout(width));
        for (const blockDensity of [100, 600, 1000, 2700, 8000]) for (const blockVolume of [5, 50]) expectReadable(render(results({ bath: id, blockDensity, blockVolume }, { t }), "block", width), computeFluidsLayout(width, true));
      }
  });

  it("moves with Play, and holds still with reduced motion", () => {
    for (const layer of ["tank", "block"] as const)
      for (const params of [{}, { blockDensity: 2700 }]) {
        expect(render(results(params, { t: 1 }), layer).calls).not.toEqual(render(results(params), layer).calls);
        expect(render(results(params, { t: 1 }), layer, 800, true).calls).toEqual(render(results(params), layer).calls);
        if (layer === "tank") break;
      }
  });
});
