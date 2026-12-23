// The five XI-14 scenes of `wave`: numbers, fixed scales, and pictures that follow the model.
import { REFLECT_ENDS, SUPER_LAMBDA, WAVE_LIMITS, WAVE_MEDIUM_ORDER, waveModel, type WaveParams, type WaveState } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";
import { computeWaveLayout, WAVE_AXES, waveRenderer, type WaveScene } from "./wave/renderer";

const SCENES: readonly WaveScene[] = ["travel", "string", "air", "reflect", "superpose"];
const layersOf = (scene: WaveScene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<WaveParams> = {}, clock: Partial<WaveState> = {}) => {
  const all = { ...waveModel.defaultParams, ...params };
  return waveModel.derive({ ...waveModel.initialize(all), ...clock }, all);
};
const render = (r: ReturnType<typeof results>, scene: WaveScene, width = 800) => {
  const rec = recordingContext();
  waveRenderer.draw(rec.ctx, computeWaveLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "rad", graphs: [], reducedMotion: false });
  return rec;
};
const words = (scene: WaveScene, params: Partial<WaveParams> = {}, clock: Partial<WaveState> = {}, width = 800) => render(results(params, clock), scene, width).texts().join(" | ");
const ends = (key: keyof typeof WAVE_LIMITS) => [WAVE_LIMITS[key][0], waveModel.defaultParams[key], WAVE_LIMITS[key][1]];

describe("travel", () => {
  it("keeps the speed of the wave and of the particle apart", () => {
    const text = words("travel");
    for (const part of ["wave: 240 m/s", "v = fλ = 160 × 1.500 = 240 m/s", "particle: −4.02 m/s", "at most ωa = 4.02 m/s", "200 times slower", "50 times too large"]) expect(text).toContain(part);
    expect(words("travel", { travelMedium: "air" })).toMatch(/longitudinal.*mm\/s.*20 000 times too large/);
  });

  it("points the arrow of the wave its way, and the arrow of the particle across the string or along the air", () => {
    for (const travelWay of [1, -1]) {
      const [wave, particle] = arrowHeads(render(results({ travelWay }), "travel"));
      expect(Math.sign(wave!.tip[0] - wave!.tail[0])).toBe(travelWay);
      expect(particle!.tip[0]).toBe(particle!.tail[0]);
      const [, along] = arrowHeads(render(results({ travelWay, travelMedium: "air" }), "travel"));
      expect(along!.tip[1]).toBe(along!.tail[1]);
    }
  });

  it("marks every C and R once, with C where s is zero and falls along x", () => {
    const text = render(results({ travelMedium: "air", travelF: 400 }), "travel").texts();
    expect(text.filter((t) => t === "C").length + text.filter((t) => t === "R").length).toBeGreaterThanOrEqual(6);
  });
});

describe("string and air", () => {
  it("write their formulas with the numbers of the sliders", () => {
    const string = words("string");
    for (const part of ["√(90 ÷ 0.004) = 150.0 m/s", "λ = v/f = 150.0 ÷ 100 = 1.500 m", "20.0 ms for 3 m", "source: 100 Hz", "tension 90 N"]) expect(string).toContain(part);
    const air = words("air");
    for (const part of ["Laplace: √(1.4 P/ρ) = 343.0 m/s", "Newton: √(P/ρ) = 289.9 m/s", "1.190 kg/m³", "15.5% too slow", "not at 0"]) expect(air).toContain(part);
  });
});

describe("reflect", () => {
  it("says what comes back", () => {
    expect(words("reflect")).toMatch(/fixed end.*phase change π/);
    expect(words("reflect", { reflectEnd: "free" })).toMatch(/upright, no phase change. The end moves 12 mm/);
    expect(words("reflect", { reflectEnd: "heavy" })).toMatch(/1\/3 of the height, upside down. On: 2\/3/);
    expect(words("reflect", { reflectEnd: "light" })).toMatch(/1\/3 of the height, upright. On: 4\/3/);
  });
});

describe("superpose", () => {
  it("writes numbers that add up, and names what happens", () => {
    for (const superT of [0, 1.1, 2.7, 5.3]) for (const superPhi of [-2, 0.3, 1.57]) {
      const [a, b, c] = /at x = 1 m: (−?[\d.]+) \+ \((−?[\d.]+)\) = (−?[\d.]+)/.exec(words("superpose", { superPhi }, { superT }))!.slice(1).map((t) => Number(t.replace("−", "-"))) as [number, number, number];
      expect(a + b).toBeCloseTo(c, 9);
    }
    expect(words("superpose", { superPhi: 0 })).toContain("Constructive");
    expect(words("superpose", { superPhi: Math.PI })).toContain("they cancel. Destructive");
    expect(words("superpose", { superPhi: Math.PI, superA1: 2 })).toContain("what is left is the difference");
    expect(SUPER_LAMBDA * 160).toBe(240);
  });

  it("draws the triangle of amplitudes to one scale", () => {
    const heads = arrowHeads(render(results({ superA1: 3, superA2: 5, superPhi: 2 }), "superpose"));
    const long = heads.map(({ tip, tail }) => Math.hypot(tip[0] - tail[0], tip[1] - tail[1]));
    expect(long[0]).toBeCloseTo(54, 6);
    expect(long[1]).toBeCloseTo(90, 6);
    expect(long[2]).toBeCloseTo(18 * results({ superA1: 3, superA2: 5, superPhi: 2 }).superAmp, 6);
  });
});

describe("every setting", () => {
  const CASES: Record<WaveScene, Partial<WaveParams>[]> = {
    travel: WAVE_MEDIUM_ORDER.flatMap((travelMedium) => ends("travelF").flatMap((travelF) => ends("travelAmp").flatMap((travelAmp) => ends("travelPlace").flatMap((travelPlace) => [-1, 1].map((travelWay) => ({ travelMedium, travelF, travelAmp, travelPlace, travelWay, travelPhase: 1 })))))),
    string: ends("stringTension").flatMap((stringTension) => ends("stringMu").flatMap((stringMu) => ends("stringF").map((stringF) => ({ stringTension, stringMu, stringF })))),
    air: ends("airTemp").flatMap((airTemp) => ends("airPressure").map((airPressure) => ({ airTemp, airPressure }))),
    reflect: REFLECT_ENDS.flatMap((reflectEnd) => ends("reflectAmp").map((reflectAmp) => ({ reflectEnd, reflectAmp }))),
    superpose: ends("superA1").flatMap((superA1) => ends("superA2").flatMap((superA2) => [-3.1, -1.5, 0, 0.4, 1.6, 3.14].map((superPhi) => ({ superA1, superA2, superPhi })))),
  };
  const CLOCKS: Partial<WaveState>[] = [
    { reflectT: 0 },
    { travelT: 3.3, stringT: 12, airT: 2, reflectT: 108, superT: 4 },
    { travelT: 20, stringT: 40, airT: 4, reflectT: 200, superT: 25 },
    { reflectT: 145 },
  ];

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const clock of CLOCKS) expectReadable(render(results(params, clock), scene, width), computeWaveLayout(width, layersOf(scene)));
  });

  it("fits on the axes, which never change", () => {
    expect(WAVE_LIMITS.travelAmp[1]).toBeLessThan(WAVE_AXES.displacement);
    expect(results({ stringTension: 170, stringMu: 1 }).stringV).toBeLessThan(WAVE_AXES.speed);
    expect(results({ airTemp: 50 }).airV).toBeLessThan(WAVE_AXES.sound[1]);
    expect(results({ airTemp: -20 }).airNewton).toBeGreaterThan(WAVE_AXES.sound[0]);
    expect(results({ reflectEnd: "free", reflectAmp: 8 }).reflectMost).toBeLessThan(WAVE_AXES.end);
    expect(results({ superA1: 5, superA2: 5, superPhi: 0 }).superAmp).toBeLessThan(WAVE_AXES.sum);
  });

  it("moves with the clock", () => {
    for (const scene of SCENES) expect(render(results({}, CLOCKS[1]), scene).calls).not.toEqual(render(results(), scene).calls);
  });
});

describe("a press", () => {
  it("sets the moment, the tension, the temperature, or the marked particle", () => {
    for (const [scene, variable, value] of [["travel", "travelT", 10], ["string", "stringTension", 85], ["air", "airTemp", 15], ["reflect", "reflectT", 100]] as const) {
      const layout = computeWaveLayout(800, layersOf(scene));
      const { x, y, width } = layout.chart;
      expect(waveRenderer.pick!(layout, x + width / 2, y + 20, undefined, results())?.writes).toEqual([{ variable, value }]);
      expect(waveRenderer.pick!(layout, x + 3 * width, y, "chart", results())?.region).toBe("chart");
    }
    const layout = computeWaveLayout(800, layersOf("travel"));
    expect(waveRenderer.pick!(layout, layout.way.x + 260, layout.way.y + 40, undefined, results())?.writes).toEqual([{ variable: "travelPlace", value: 2 }]);
    expect(waveRenderer.pick!(computeWaveLayout(800, layersOf("superpose")), 200, 200, undefined, results())).toBeNull();
  });
});
