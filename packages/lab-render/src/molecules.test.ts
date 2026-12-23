// The three XI-12 scenes of `molecules`: numbers, fixed axes, and a path drawn to scale.
import { GAS_R, MOLECULES_GAS_ORDER, MOLECULES_KIND_ORDER, MOLECULES_LIMITS, moleculesModel, moleculesSpread, type MoleculesParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeMoleculesLayout, MOLECULES_AXES, MOLECULES_BAR, MOLECULES_FLIGHTS, MOLECULES_PATH_AXES, MOLECULES_PATH_SCALE, moleculesRenderer, moleculesTrack } from "./molecules/renderer";
import { expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["speeds", "freedom", "path"] as const;
type Scene = (typeof SCENES)[number];
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
/** The model after some seconds of Play. */
const results = (params: Partial<MoleculesParams> = {}, seconds = 0) => {
  const all = { ...moleculesModel.defaultParams, ...params };
  let state = moleculesModel.initialize(all);
  for (let t = 0; t < seconds - 1e-9; t += 0.05) state = moleculesModel.advance(state, 0.05, all);
  return moleculesModel.derive(state, all);
};
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  moleculesRenderer.draw(rec.ctx, computeMoleculesLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<MoleculesParams>, scene: Scene) => render(results(params), scene).texts().join(" | ");
const ends = (key: keyof typeof MOLECULES_LIMITS) => [MOLECULES_LIMITS[key][0], moleculesModel.defaultParams[key], MOLECULES_LIMITS[key][1]];

describe("speeds", () => {
  it("marks the two rms speeds, and calls the average speeds extra", () => {
    const text = words({}, "speeds");
    for (const part of ["A: rms 484 m/s", "B: rms 1368 m/s", "Average ½mv²: 6.21 × 10⁻²¹ J for A and for B", "Extra: average speeds 446 and 1260 m/s (below rms)", "Same temperature, same energy, but not the same speed"]) expect(text).toContain(part);
    expect(words({ speedTempB: 400 }, "speeds")).toContain("The hotter gas has more energy for each molecule");
    expect(words({ speedGasB: "o2" }, "speeds")).toContain("The same gas at the same temperature: one curve");
  });

  it("has room under its fixed axes for the top of every curve and every rms speed", () => {
    for (const speedGasA of MOLECULES_GAS_ORDER)
      for (const speedTempA of MOLECULES_LIMITS.speedTempA) {
        const r = results({ speedGasA, speedTempA });
        expect(moleculesSpread(r.probableA, r.probableA) * 1e4).toBeLessThan(MOLECULES_AXES[1]);
        expect(r.rmsA).toBeLessThan(MOLECULES_AXES[0]);
      }
  });
});

describe("freedom", () => {
  const tiles = (params: Partial<MoleculesParams>) => render(results(params), "freedom").texts().filter((t) => t === "½kT").length;

  it("lays one tile for each degree of freedom", () => {
    expect([tiles({ kind: "mono" }), tiles({}), tiles({ kind: "poly" })]).toEqual([3, 5, 6]);
    expect([tiles({ kind: "mono", motion: "vibrating" }), tiles({ motion: "vibrating" }), tiles({ kind: "poly", motion: "vibrating" })]).toEqual([3, 7, 8]);
  });

  it("gives the heat capacities, and how much of a vibration is real", () => {
    const text = words({}, "freedom");
    for (const part of ["Nitrogen, two atoms: f = 5", "20.8 J/(mol K)", "29.1 J/(mol K)", "measured at 300 K: 20.8", "(f + 2)/f = 7/5 = 1.40", "5 × ½kT = 1.04 × 10⁻²⁰ J"]) expect(text).toContain(part);
    expect(words({ motion: "vibrating" }, "freedom")).toContain("Really, at 300 K one vibration adds 0.2% of R");
    expect(words({ kind: "poly", motion: "vibrating" }, "freedom")).toContain("At 300 K the slowest of 9 vibrations adds 7.5% of R");
    expect(words({ kind: "mono", motion: "vibrating" }, "freedom")).toContain("One atom has nothing to vibrate against: no change");
  });

  it("has room on the bars for the largest Cₚ", () => {
    expect(results({ kind: "poly", motion: "vibrating" }).cp / GAS_R).toBeLessThan(MOLECULES_BAR);
  });
});

describe("path", () => {
  it("does not change the path when a sealed gas is heated, and does at one pressure", () => {
    const track = (params: Partial<MoleculesParams>) => moleculesTrack(computeMoleculesLayout(800, layersOf("path")).view, results(params).freePath).points;
    expect(track({ pathTemp: 450 })).toEqual(track({}));
    expect(track({ pathTemp: 450, pathHold: "pressure" })).not.toEqual(track({}));
    expect(words({ pathTemp: 450 }, "path")).toContain("Sealed in: heating changes neither n nor λ");
    expect(words({ pathTemp: 450, pathHold: "pressure" }, "path")).toContain("At one pressure; ring: the same gas at 300 K");
  });

  it("draws flights to scale, with the mean free path as their mean", () => {
    expect(MOLECULES_FLIGHTS.reduce((s, [, length]) => s + length, 0) / MOLECULES_FLIGHTS.length).toBeCloseTo(1, 9);
    const { points, left } = moleculesTrack({ x: 0, y: 0, width: 4000, height: 4000 }, 68);
    const total = points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]), 0);
    expect(left).toBe(false);
    expect(total / 12).toBeCloseTo(68 * MOLECULES_PATH_SCALE, 6);
  });

  it("says when the molecule leaves the picture, but only once it has", () => {
    const thin = { pathPressure: 50, pathDiameter: 0.25 };
    expect(words(thin, "path")).toContain("Here it leaves the picture");
    expect(render(results(thin, 0.05), "path").texts()).not.toContain("Here it leaves the picture");
    expect(words({}, "path")).not.toContain("Here it leaves the picture");
    expect(words({}, "path")).toContain("7.00 × 10⁹ collisions a second, one every 143 ps");
  });

  it("has room on its axes for every free path, and sets the pressure from a press", () => {
    for (const pathHold of ["volume", "pressure"] as const)
      for (const pathPressure of MOLECULES_LIMITS.pathPressure)
        for (const pathTemp of MOLECULES_LIMITS.pathTemp)
          for (const pathDiameter of MOLECULES_LIMITS.pathDiameter) {
            const r = results({ pathHold, pathPressure, pathTemp, pathDiameter });
            expect(r.freePath).toBeLessThan(MOLECULES_PATH_AXES[1]);
            expect(r.pathNumber / 1e25).toBeLessThan(MOLECULES_PATH_AXES[0]);
          }
    const layout = computeMoleculesLayout(800, layersOf("path"));
    const at = (n: number) => layout.chart.x + (n / MOLECULES_PATH_AXES[0]) * layout.chart.width;
    const press = (n: number, params: Partial<MoleculesParams> = {}) => moleculesRenderer.pick!(layout, at(n), layout.chart.y + 50, undefined, results(params))?.writes[0];
    expect(press(2.4148)).toEqual({ variable: "pathPressure", value: 100 });
    expect(press(1.6099, { pathHold: "pressure", pathTemp: 450 })).toEqual({ variable: "pathPressure", value: 100 });
    expect(press(5.9)).toEqual({ variable: "pathPressure", value: 200 });
  });
});

describe("Centum", () => {
  const CASES: Record<Scene, Partial<MoleculesParams>[]> = {
    speeds: MOLECULES_GAS_ORDER.flatMap((speedGasA) => MOLECULES_GAS_ORDER.flatMap((speedGasB) => ends("speedTempA").flatMap((speedTempA) => ends("speedTempB").map((speedTempB) => ({ speedGasA, speedGasB, speedTempA, speedTempB }))))),
    freedom: MOLECULES_KIND_ORDER.flatMap((kind) => (["rigid", "vibrating"] as const).flatMap((motion) => ends("freeTemp").map((freeTemp) => ({ kind, motion, freeTemp })))),
    path: (["volume", "pressure"] as const).flatMap((pathHold) => ends("pathPressure").flatMap((pathPressure) => ends("pathTemp").flatMap((pathTemp) => ends("pathDiameter").map((pathDiameter) => ({ pathHold, pathPressure, pathTemp, pathDiameter }))))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const seconds of [0, 1.7]) expectReadable(render(results(params, seconds), scene, width), computeMoleculesLayout(width, layersOf(scene)));
  });

  it("moves with Play, and stands still for reduced motion", () => {
    for (const scene of SCENES) {
      expect(render(results({}, 1), scene).calls).not.toEqual(render(results(), scene).calls);
      expect(render(results({}, 1), scene, 800, true).calls).toEqual(render(results(), scene).calls);
    }
  });
});
