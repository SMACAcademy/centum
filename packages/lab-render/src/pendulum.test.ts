// The five XI-13 scenes of `pendulum`: numbers, fixed scales, and pictures that follow the model.
import { MEASURE_LENGTHS, MEASURE_WATCH_ORDER, PENDULUM_LIMITS, pendulumModel, type PendulumParams, type PendulumState, SHM_WORLD_ORDER } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { ANGULAR_BAR, computePendulumLayout, DRIVEN_AXES, MEASURE_AXES, pendulumRenderer, type PendulumScene } from "./pendulum/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES: readonly PendulumScene[] = ["swing", "measure", "damp", "driven", "angular"];
const layersOf = (scene: PendulumScene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<PendulumParams> = {}, seconds = 0) => {
  const all = { ...pendulumModel.defaultParams, ...params };
  let state: PendulumState = pendulumModel.initialize(all);
  if (seconds > 0) state = pendulumModel.advance(state, seconds, all);
  return pendulumModel.derive(state, all);
};
const render = (r: ReturnType<typeof results>, scene: PendulumScene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  pendulumRenderer.draw(rec.ctx, computePendulumLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (scene: PendulumScene, params: Partial<PendulumParams> = {}, seconds = 0) => render(results(params, seconds), scene).texts().join(" | ");
const ends = (key: keyof typeof PENDULUM_LIMITS) => [PENDULUM_LIMITS[key][0], pendulumModel.defaultParams[key], PENDULUM_LIMITS[key][1]];
const size = ({ tail, tip }: { tail: number[]; tip: number[] }) => Math.hypot(tip[0]! - tail[0]!, tip[1]! - tail[1]!);

describe("swing", () => {
  it("says openly how far the formula is off", () => {
    expect(words("swing")).toContain("2π√(L/g) = 1.795 s | solid: true period = 1.800 s");
    expect(words("swing")).toContain("Small swing: the formula is 0.3% too short");
    expect(words("swing", { swingStart: 60 })).toContain("Wide swing: the formula is off, 7.3% too short");
    expect(words("swing", { swingWorld: "moon" })).toContain("on the Moon");
    expect(words("swing", { swingWorld: "mars" })).toContain("A simple pendulum on Mars");
  });

  it("splits the weight into its two parts", () => {
    for (const swingStart of [2, 30, 60]) {
      const [along, weight, pull] = arrowHeads(render(results({ swingStart }), "swing"));
      expect(size(along!) / size(weight!)).toBeCloseTo(Math.cos((swingStart * Math.PI) / 180), 6);
      expect(size(pull!) / size(weight!)).toBeCloseTo(Math.sin((swingStart * Math.PI) / 180), 6);
      // The pull points back to the middle.
      expect(pull!.tip[0]).toBeLessThan(pull!.tail[0]);
    }
  });
});

describe("measure", () => {
  it("shows the timing, the slope and g, and that the errors are made up", () => {
    const text = words("measure");
    for (const part of ["38.22 s", "for 20 oscillations", "T = 1.911 s", "slope 4.04 s²/m", "= 9.77 m/s²", "7 lengths timed so far, 20 oscillations each", "Made-up errors"]) expect(text).toContain(part);
    expect(words("measure", { measureCount: 1, measureLength: 0.3, measureWatch: "exact" })).toMatch(/for 1 oscillation \|.*1 length timed so far, 1 oscillation each.*A perfect watch/);
  });

  it("counts the oscillations while it runs, and stops the watch at the end", () => {
    expect(words("measure", {}, 4)).toMatch(/4.00 s \| for 2 oscillations/);
    expect(words("measure", {}, 45)).toMatch(/38.22 s \| for 20 oscillations/);
  });

  it("has room for every point", () => {
    for (const measureCount of [1, 5, 20]) for (const measureLength of MEASURE_LENGTHS) expect(results({ measureCount, measureLength }).measureSquare).toBeLessThan(MEASURE_AXES[1]);
  });
});

describe("damp and driven", () => {
  it("write the amplitude, the time to halve it and the two periods", () => {
    expect(words("damp")).toMatch(/amplitude now 0.100 m; ring: halved after 3.47 s \| period 1.258 s; without drag 1.257 s/);
    expect(words("damp", { dampB: 0 })).toContain("No drag: the swing goes on for ever");
  });

  it("name resonance only near the largest amplitude, and keep the peak on the graph", () => {
    expect(words("driven")).toMatch(/amplitude 0.018 m at 0.60 Hz.*f₀ = 0.796 Hz; ring: the peak, at 0.794 Hz.*Too slow for resonance/);
    expect(words("driven", { drivenRate: 0.79 })).toContain("Resonance:");
    expect(words("driven", { drivenRate: 1.2 })).toContain("Too fast");
    for (const drivenK of ends("drivenK")) expect(results({ drivenForce: 0.25, drivenB: 0.5, drivenK }).drivenPeak).toBeLessThan(DRIVEN_AXES[1]);
  });
});

describe("angular", () => {
  it("writes the three periods, and they fit on the bars", () => {
    const text = words("angular");
    for (const part of ["1.571 s", "1.269 s", "1.555 s", "I = ½MR² = 0.00500 kg m²", "simple pendulum of 0.40 m"]) expect(text).toContain(part);
    expect(results({ angularKappa: 0.04, angularMass: 2, angularRadius: 0.15 }).angularPeriod).toBeLessThan(ANGULAR_BAR);
  });
});

describe("Centum", () => {
  const CASES: Record<PendulumScene, Partial<PendulumParams>[]> = {
    swing: SHM_WORLD_ORDER.flatMap((swingWorld) => ends("swingLength").flatMap((swingLength) => ends("swingStart").flatMap((swingStart) => ends("swingMass").map((swingMass) => ({ swingWorld, swingLength, swingStart, swingMass }))))),
    measure: MEASURE_WATCH_ORDER.flatMap((measureWatch) => [1, 5, 20].flatMap((measureCount) => MEASURE_LENGTHS.map((measureLength) => ({ measureWatch, measureCount, measureLength })))),
    damp: ends("dampAmp").flatMap((dampAmp) => ends("dampB").flatMap((dampB) => ends("dampMass").flatMap((dampMass) => ends("dampK").map((dampK) => ({ dampAmp, dampB, dampMass, dampK }))))),
    driven: ends("drivenForce").flatMap((drivenForce) => [...ends("drivenRate"), 0.63].flatMap((drivenRate) => ends("drivenB").flatMap((drivenB) => ends("drivenK").map((drivenK) => ({ drivenForce, drivenRate, drivenB, drivenK }))))),
    angular: ends("angularTwist").flatMap((angularTwist) => ends("angularRadius").flatMap((angularRadius) => ends("angularMass").flatMap((angularMass) => ends("rodLength").map((rodLength) => ({ angularTwist, angularRadius, angularMass, rodLength }))))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const seconds of [0, 0.9, 7.7]) expectReadable(render(results(params, seconds), scene, width), computePendulumLayout(width, layersOf(scene)));
  });

  it("moves with Play; for reduced motion what has no slider for the time stands still", () => {
    for (const scene of SCENES) expect(render(results({}, 0.3), scene).calls).not.toEqual(render(results(), scene).calls);
    for (const scene of ["measure", "driven", "angular"] as const) expect(render(results({}, 0.3), scene, 800, true).calls).toEqual(render(results(), scene).calls);
  });

  it("chooses the moment, the length or the frequency from a press on a graph", () => {
    const press = (scene: PendulumScene, share: number) => {
      const layout = computePendulumLayout(800, layersOf(scene));
      return pendulumRenderer.pick!(layout, layout.chart.x + share * layout.chart.width, layout.chart.y + 30, undefined, results())?.writes[0];
    };
    expect(press("swing", 0.25)).toEqual({ variable: "swingT", value: 2 });
    expect(press("measure", 0.77)).toEqual({ variable: "measureLength", value: 1 });
    expect(press("measure", 0.01)).toEqual({ variable: "measureLength", value: 0.3 });
    expect(press("damp", 0.5)).toEqual({ variable: "dampT", value: 5 });
    expect(press("driven", 0.01)).toEqual({ variable: "drivenRate", value: 0.2 });
    expect(press("angular", 0.5)).toBeUndefined();
  });
});
