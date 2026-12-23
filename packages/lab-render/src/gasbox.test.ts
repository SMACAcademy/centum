// The three XI-12 scenes of `gasbox`: numbers, fixed scales, and dots that only Play moves.
import { GASBOX_GAS_ORDER, GASBOX_LAW_ORDER, GASBOX_LIMITS, gasboxModel, type GasboxParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeGasboxLayout, GASBOX_AXES, GASBOX_BARS, gasboxRenderer } from "./gasbox/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["box", "laws", "mix"] as const;
type Scene = (typeof SCENES)[number];
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
/** The model after some seconds of Play. */
const results = (params: Partial<GasboxParams> = {}, seconds = 0) => {
  const all = { ...gasboxModel.defaultParams, ...params };
  let state = gasboxModel.initialize(all);
  for (let t = 0; t < seconds - 1e-9; t += 0.05) state = gasboxModel.advance(state, 0.05, all);
  return gasboxModel.derive(state, all);
};
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  gasboxRenderer.draw(rec.ctx, computeGasboxLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<GasboxParams>, scene: Scene) => render(results(params), scene).texts().join(" | ");
const ends = (key: keyof typeof GASBOX_LIMITS) => [GASBOX_LIMITS[key][0], gasboxModel.defaultParams[key], GASBOX_LIMITS[key][1]];

describe("box", () => {
  it("writes the equation with its numbers, and says what the dots are", () => {
    const text = words({}, "box");
    for (const part of ["P = μRT/V = 1.0 × 8.314 × 300 ÷ 24 L = 103.9 kPa", "rms speed 517 m/s; the average velocity is zero", "20 dots for 6.02 × 10²³ molecules, too big, too slow"]) expect(text).toContain(part);
  });

  it("draws one dot for each 0.05 mol, whatever the volume", () => {
    const dots = (params: Partial<GasboxParams>) => render(results(params), "box").of("arc").length;
    expect([dots({ boxAmount: 0.5 }), dots({}), dots({ boxVolume: 12 }), dots({ boxAmount: 1.5 })]).toEqual([10, 20, 20, 30]);
  });

  it("pushes on the piston in step with the pressure", () => {
    const push = (params: Partial<GasboxParams>) => {
      const [arrow] = arrowHeads(render(results(params), "box"));
      return arrow!.tip[0] - arrow!.tail[0];
    };
    expect(push({ boxVolume: 12 }) / push({})).toBeCloseTo(2, 6);
    expect(push({ boxTemp: 450 }) / push({})).toBeCloseTo(1.5, 6);
  });

  it("has room on the bars for every setting", () => {
    for (const boxGas of GASBOX_GAS_ORDER)
      for (const boxTemp of GASBOX_LIMITS.boxTemp)
        for (const boxVolume of GASBOX_LIMITS.boxVolume)
          for (const boxAmount of GASBOX_LIMITS.boxAmount) {
            const r = results({ boxGas, boxTemp, boxVolume, boxAmount });
            expect(r.boxNumber).toBeLessThan(GASBOX_BARS.crowd);
            expect(r.boxKe).toBeLessThan(GASBOX_BARS.energy);
            expect(r.boxPressure).toBeLessThan(GASBOX_BARS.pressure);
          }
  });

  it("sets the volume from a drag of the piston only", () => {
    const layout = computeGasboxLayout(800, layersOf("box"));
    const at = (litres: number) => layout.box.x + (layout.box.length * litres) / 48;
    const y = layout.box.y + 80;
    expect(gasboxRenderer.pick!(layout, at(24) + 4, y, undefined, results())?.writes[0]).toEqual({ variable: "boxVolume", value: 24.5 });
    expect(gasboxRenderer.pick!(layout, at(12), y, "piston", results())?.writes[0]).toEqual({ variable: "boxVolume", value: 12 });
    expect(gasboxRenderer.pick!(layout, at(2), y, "piston", results())?.writes[0]).toEqual({ variable: "boxVolume", value: 12 });
    expect(gasboxRenderer.pick!(layout, at(5), y, undefined, results())).toBeNull();
  });
});

describe("laws", () => {
  it("names what is fixed, the constant ratio and the slider that does nothing", () => {
    expect(words({}, "laws")).toMatch(/T = 300 K {2}\(fixed\).*The pressure slider does nothing here: P follows.*P × V = 2494 J at every point/);
    expect(words({ law: "charles" }, "laws")).toMatch(/P = 120.0 kPa {2}\(fixed\).*The volume slider does nothing here: V follows.*V ÷ T = 0.0693 L\/K/);
    expect(words({ law: "pressure" }, "laws")).toMatch(/V = 15.0 L {2}\(fixed\).*P ÷ T = 0.554 kPa\/K.*Dashed: points to 0 K; nitrogen is liquid below 77 K/);
  });

  it("keeps its axes, puts the point on the line, and marks 1 mol when the amount is another", () => {
    const { chart } = computeGasboxLayout(800, layersOf("laws"));
    for (const lawAmount of [0.5, 1, 1.5]) {
      const r = results({ law: "charles", lawAmount, lawTemp: 400 });
      const [x, y] = render(r, "laws").of("arc").at(-1)!.args as [number, number];
      expect(x).toBeCloseTo(chart.x + (400 / GASBOX_AXES.kelvin) * chart.width, 6);
      expect(y).toBeCloseTo(chart.y + (1 - (lawAmount * 8.314 * 400) / 120 / GASBOX_AXES.litres) * chart.height, 6);
      expect(render(r, "laws").texts().includes("1 mol")).toBe(lawAmount !== 1);
    }
  });

  it("moves the gas along its law from a press on the graph", () => {
    const layout = computeGasboxLayout(800, layersOf("laws"));
    const { x, y, width } = layout.chart;
    const press = (law: GasboxParams["law"], share: number) => gasboxRenderer.pick!(layout, x + share * width, y + 60, undefined, results({ law }))?.writes[0];
    expect(press("boyle", 20 / 45)).toEqual({ variable: "lawVolume", value: 20 });
    expect(press("charles", 0.8)).toEqual({ variable: "lawTemp", value: 400 });
    expect(press("pressure", 0.1)).toEqual({ variable: "lawTemp", value: 200 });
  });
});

describe("mix", () => {
  it("adds the partial pressures", () => {
    const text = words({}, "mix");
    for (const part of ["39.9 + 79.8 = 119.7 kPa", "33% of the molecules, 33% of the pressure: helium", "helium is 2.8 times as fast", "24 dots for 7.23 × 10²³"]) expect(text).toContain(part);
    expect(results({ mixLight: 1.2, mixHeavy: 1.2, mixVolume: 20, mixTemp: 450 }).mixP).toBeLessThan(GASBOX_BARS.mix);
  });
});

describe("Centum", () => {
  const CASES: Record<Scene, Partial<GasboxParams>[]> = {
    box: GASBOX_GAS_ORDER.flatMap((boxGas) => ends("boxTemp").flatMap((boxTemp) => ends("boxVolume").flatMap((boxVolume) => ends("boxAmount").map((boxAmount) => ({ boxGas, boxTemp, boxVolume, boxAmount }))))),
    laws: GASBOX_LAW_ORDER.flatMap((law) => ends("lawTemp").flatMap((lawTemp) => ends("lawVolume").flatMap((lawVolume) => ends("lawPressure").flatMap((lawPressure) => ends("lawAmount").map((lawAmount) => ({ law, lawTemp, lawVolume, lawPressure, lawAmount })))))),
    mix: ends("mixLight").flatMap((mixLight) => ends("mixHeavy").flatMap((mixHeavy) => ends("mixTemp").flatMap((mixTemp) => ends("mixVolume").map((mixVolume) => ({ mixLight, mixHeavy, mixTemp, mixVolume }))))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const seconds of [0, 1.7]) expectReadable(render(results(params, seconds), scene, width), computeGasboxLayout(width, layersOf(scene)));
  });

  it("moves the dots with Play, and stands still for reduced motion", () => {
    for (const scene of SCENES) {
      expect(render(results({}, 1), scene).calls).not.toEqual(render(results(), scene).calls);
      expect(render(results({}, 1), scene, 800, true).calls).toEqual(render(results(), scene).calls);
    }
  });

  it("does not throw the dots about when a slider moves during Play", () => {
    const params = { ...gasboxModel.defaultParams };
    let state = gasboxModel.initialize(params);
    for (let i = 0; i < 200; i++) state = gasboxModel.advance(state, 0.05, params);
    const places = (boxTemp: number) => render(gasboxModel.derive(state, { ...params, boxTemp }), "box").of("arc").map((c) => (c.args as number[]).slice(0, 2));
    expect(places(310)).toEqual(places(300));
  });
});
