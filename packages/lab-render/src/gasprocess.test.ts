// The four XI-11 scenes of `gasprocess`: numbers, signs in words, and axes that never change.
import { GAS_ORDER, GASPROCESS_LIMITS, GASPROCESS_ORDER, gasprocessModel, type GasprocessParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { GASPROCESS_AXES, gasSum } from "./gasprocess/parts";
import { computeGasprocessLayout, GASPROCESS_BARS, gasprocessRenderer } from "./gasprocess/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["process", "compare", "contact", "free"] as const;
type Scene = (typeof SCENES)[number];
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<GasprocessParams> = {}, t = 0, contactTime = 0.5) => gasprocessModel.derive({ t, contactTime }, { ...gasprocessModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  gasprocessRenderer.draw(rec.ctx, computeGasprocessLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<GasprocessParams>, scene: Scene, contactTime = 0.5) => render(results(params, 0, contactTime), scene).texts().join(" | ");
/** Centres of the round marks. */
const discs = (r: ReturnType<typeof results>, scene: Scene) => render(r, scene).of("arc").map((c) => (c.args as number[]).slice(0, 2) as [number, number]);

describe("one process", () => {
  it("says the signs of Q and W in words", () => {
    expect(words({}, "process")).toContain("Q is plus: heat goes into the gas");
    expect(words({}, "process")).toContain("W is plus: the gas pushes the piston out");
    expect(words({ process: "isobaric", finalVolume: 7 }, "process")).toMatch(/Q is minus: heat comes out.*W is minus: the piston is pushed in/);
    expect(words({ process: "adiabatic" }, "process")).toContain("Q = 0: no heat passes");
    expect(words({ process: "isochoric" }, "process")).toContain("W = 0: the piston does not move");
  });

  it("writes a first law that adds up in whole joules", () => {
    expect(words({}, "process")).toContain("Q = ΔU + W: 1729 = 0 + 1729 J");
    expect(gasSum(-1122.4, -748.3)).toEqual(["−1870", "−1122", "(−748)"]);
    expect(words({ process: "isobaric", finalVolume: 7 }, "process")).toContain("Q −1870 J");
  });

  it("says so when the heater stops the piston, when the gas is very cold and when a slider does nothing", () => {
    expect(words({ process: "isobaric", finalVolume: 25 }, "process")).toContain("The heater stops at 600 K, so the piston stops at 20 L");
    expect(words({ process: "adiabatic", finalVolume: 25, startTemp: 250 }, "process")).toContain("136 K: colder than any place on Earth, yet still a gas");
    expect(words({ process: "isochoric" }, "process")).toContain("The volume slider does nothing: the piston is locked");
  });

  it("keeps its axes: a larger expansion ends further to the right, on the same scale", () => {
    const { chart } = computeGasprocessLayout(800, layersOf("process"));
    const end = (finalVolume: number) => discs(results({ finalVolume }), "process")[1]!;
    for (const litres of [12, 20, 25]) {
      const [x, y] = end(litres);
      expect(x).toBeCloseTo(chart.x + (litres / GASPROCESS_AXES[0]) * chart.width, 6);
      expect(y).toBeCloseTo(chart.y + (1 - (8.314 * 300) / litres / GASPROCESS_AXES[1]) * chart.height, 6);
    }
  });

  it("has room on the bars for every energy", () => {
    for (const process of GASPROCESS_ORDER)
      for (const gas of GAS_ORDER)
        for (const startTemp of GASPROCESS_LIMITS.startTemp)
          for (const finalVolume of GASPROCESS_LIMITS.finalVolume)
            for (const endTemp of GASPROCESS_LIMITS.endTemp) {
              const r = results({ process, gas, startTemp, finalVolume, endTemp });
              for (const joules of [r.heat, r.energy]) {
                expect(joules / 1000).toBeGreaterThan(GASPROCESS_BARS[0]);
                expect(joules / 1000).toBeLessThan(GASPROCESS_BARS[1]);
              }
            }
  });

  it("sets the volume from a press on the diagram, or the temperature while the piston is locked", () => {
    const layout = computeGasprocessLayout(800, layersOf("process"));
    const { x, y, width, height } = layout.chart;
    const press = (r: ReturnType<typeof results>, px: number, py: number) => gasprocessRenderer.pick!(layout, px, py, undefined, r)?.writes[0];
    expect(press(results(), x + (15.1 / 27) * width, y + 50)).toEqual({ variable: "finalVolume", value: 15 });
    expect(press(results(), x + width, y + 50)).toEqual({ variable: "finalVolume", value: 25 });
    expect(press(results({ process: "isochoric" }), x + 50, y + (1 - 332.56 / 640) * height)).toEqual({ variable: "endTemp", value: 400 });
    expect(gasprocessRenderer.pick!(computeGasprocessLayout(800, layersOf("free")), x + 50, y + 50, undefined, results())).toBeNull();
  });
});

describe("isotherm and adiabat", () => {
  it("gives both pressures, the slopes and γ", () => {
    const text = words({}, "compare");
    for (const part of ["150 kPa", "94 kPa", "the isotherm falls 29.9 kPa", "the adiabat 49.9 kPa: γ = 1.67 times as steep", "Shaded: 413 J", "Without heat the gas cools"]) expect(text).toContain(part);
    expect(words({ compareVolume: 7 }, "compare")).toContain("Without heat the gas warms, so its pressure rises more");
    expect(words({ compareVolume: 10 }, "compare")).toContain("No change of volume: no work");
    expect(words({ compareVolume: 25, compareTemp: 250 }, "compare")).toContain("It cools to 136 K: colder than any place on Earth");
  });
});

describe("contact", () => {
  it("sends the heat from the hotter body, and none in equilibrium", () => {
    const [right] = arrowHeads(render(results(), "contact"));
    expect(right!.tip[0]).toBeGreaterThan(right!.tail[0]);
    const [left] = arrowHeads(render(results({ bodyA: 290, bodyB: 350 }), "contact"));
    expect(left!.tip[0]).toBeLessThan(left!.tail[0]);
    expect(arrowHeads(render(results({}, 0, 5), "contact"))).toHaveLength(0);
    expect(words({}, "contact")).toContain("after 0.5 min: 11.9 kJ has gone from A to B");
    expect(words({}, "contact")).toContain("C reads higher on A: not in equilibrium yet");
    expect(words({}, "contact", 5)).toContain("C reads the same on both: A and B are in equilibrium");
  });
});

describe("slow and free", () => {
  it("draws the slow path and shades its work, but only two states for the free one", () => {
    const text = words({}, "free");
    expect(text).toMatch(/Q = 2438 J \| W = 2438 J \| ΔU = 0/);
    expect(text).toMatch(/Q = 0 \| W = 0 \| ΔU = 0/);
    expect(text).toContain("no path");
    expect(text).toContain("To bring it back you must do at least 2438 J of work");
    // A curve has more than 50 points; in the right half there is none.
    const rec = render(results(), "free");
    const xs = rec.of("lineTo").map((c) => (c.args as number[])[0]!);
    expect(xs.filter((x) => x < 400).length).toBeGreaterThan(100);
    expect(xs.filter((x) => x > 400).length).toBeLessThan(60);
  });
});

describe("Centum", () => {
  const ends = (key: keyof typeof GASPROCESS_LIMITS) => [GASPROCESS_LIMITS[key][0], gasprocessModel.defaultParams[key], GASPROCESS_LIMITS[key][1]];
  const CASES: Record<Scene, Partial<GasprocessParams>[]> = {
    process: GASPROCESS_ORDER.flatMap((process) => GAS_ORDER.flatMap((gas) => ends("startTemp").flatMap((startTemp): Partial<GasprocessParams>[] => (process === "isochoric" ? ends("endTemp").map((endTemp) => ({ process, gas, startTemp, endTemp })) : [...ends("finalVolume"), 10, 11].map((finalVolume) => ({ process, gas, startTemp, finalVolume })))))),
    compare: GAS_ORDER.flatMap((compareGas) => ends("compareTemp").flatMap((compareTemp) => [...ends("compareVolume"), 9, 10, 11].map((compareVolume) => ({ compareGas, compareTemp, compareVolume })))),
    contact: [[370, 280], [280, 370], [320, 320]].flatMap(([bodyA, bodyB]) => ends("capacityA").flatMap((capacityA) => ends("capacityB").map((capacityB) => ({ bodyA, bodyB, capacityA, capacityB })))),
    free: ends("freeTemp").flatMap((freeTemp) => [...ends("freeVolume"), 16.5].map((freeVolume) => ({ freeTemp, freeVolume }))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const [t, contactTime] of [[0, 0], [0.7, 1], [2.5, 5]] as const) expectReadable(render(results(params, t, contactTime), scene, width), computeGasprocessLayout(width, layersOf(scene)));
  });

  it("moves the piston with Play, and shows the finished process for reduced motion", () => {
    for (const scene of ["process", "compare", "free"] as const) {
      expect(render(results({}, 2), scene).calls).not.toEqual(render(results(), scene).calls);
      expect(render(results({}, 2), scene, 800, true).calls).toEqual(render(results(), scene).calls);
    }
  });
});
