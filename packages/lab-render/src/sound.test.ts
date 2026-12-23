// The four XI-14 scenes of `sound`: numbers, true places, and pictures that follow the model.
import { SOUND_LIMITS, soundModel, type SoundParams, type SoundState, STAND_SYSTEMS } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeSoundLayout, soundRenderer, type SoundScene } from "./sound/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES: readonly SoundScene[] = ["standing", "tube", "beats", "doppler"];
const layersOf = (scene: SoundScene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<SoundParams> = {}, clock: Partial<SoundState> = {}) => {
  const all = { ...soundModel.defaultParams, ...params };
  return soundModel.derive({ ...soundModel.initialize(all), ...clock }, all);
};
const render = (r: ReturnType<typeof results>, scene: SoundScene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  soundRenderer.draw(rec.ctx, computeSoundLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "rad", graphs: [], reducedMotion });
  return rec;
};
const texts = (scene: SoundScene, params: Partial<SoundParams> = {}, clock: Partial<SoundState> = {}, width = 800) => render(results(params, clock), scene, width).texts();
const words = (...args: Parameters<typeof texts>) => texts(...args).join(" | ");
const ends = (key: keyof typeof SOUND_LIMITS) => [SOUND_LIMITS[key][0], soundModel.defaultParams[key], SOUND_LIMITS[key][1]];

describe("standing", () => {
  it("names the harmonic and the overtone, and letters every node and antinode", () => {
    expect(words("standing")).toContain("2nd harmonic, 1st overtone: 400 Hz");
    expect(words("standing", { standN: 1 })).toContain("1st harmonic, the fundamental: 200 Hz");
    expect(words("standing", { standSystem: "closed", standN: 3, standL: 0.5 })).toContain("5th harmonic, 2nd overtone: 850 Hz");
    for (const standSystem of STAND_SYSTEMS) for (const standN of [1, 2, 3, 4, 5]) {
      const [r, all] = [results({ standSystem, standN }), texts("standing", { standSystem, standN })];
      expect(all.filter((t) => t === "N")).toHaveLength(r.standNodes);
      expect(all.filter((t) => t === "A")).toHaveLength(r.standAnti);
    }
  });
});

describe("tube", () => {
  it("writes the lengths and the three sums", () => {
    const text = words("tube");
    for (const part of ["l₁ = 16.7 cm", "l₂ = 52.4 cm", "2 × 480 × 0.357", "v = 342.7 m/s", "343.0 m/s", "320.6 m/s, too small", "= 1.15 cm; 0.3d = 1.20 cm", "Quiet"]) expect(text).toContain(part);
    expect(words("tube", { tubeColumn: 16.7 })).toContain("Loud: the 1st resonance");
    expect(words("tube", { tubeColumn: 52.4 })).toContain("Loud: the 2nd resonance");
  });
});

describe("beats", () => {
  it("writes the beats and the mean, and says loud or silent", () => {
    expect(words("beats")).toMatch(/\|250 − 253\| = 3 a second.*251.5 Hz.*loud/);
    expect(words("beats", {}, { beatT: 1 / 6 })).toContain("almost silent");
    expect(words("beats", { beatF2: 250 })).toContain("no beats");
  });
});

describe("doppler", () => {
  it("writes the formula with its signs", () => {
    expect(words("doppler")).toContain("600 × (343 + 0)/(343 − 40) = 679.2 Hz");
    expect(words("doppler", { dopVs: -40, dopVo: -20 })).toContain("600 × (343 − 20)/(343 + 40) = 506.0 Hz");
    expect(words("doppler", { dopVs: 0 })).toContain("the same note");
  });

  it("points the arrows towards the other for a positive speed", () => {
    const [source, listener] = arrowHeads(render(results({ dopVo: 50 }), "doppler"));
    expect(source!.tip[0]).toBeGreaterThan(source!.tail[0]);
    expect(listener!.tip[0]).toBeLessThan(listener!.tail[0]);
  });

  it("draws crests that are (v − v_s)/f apart in front of the source and (v + v_s)/f behind it", () => {
    const circles = render(results({}, { dopT: 5 }), "doppler").of("arc").map((c) => c.args as number[]).filter(([, , radius]) => radius! > 14);
    const right = circles.map(([x, , radius]) => x! + radius!).sort((a, b) => a - b);
    const left = circles.map(([x, , radius]) => x! - radius!).sort((a, b) => a - b);
    const scale = 760 / 9;
    for (let i = 1; i < right.length; i++) {
      expect((right[i]! - right[i - 1]!) / scale).toBeCloseTo(303 / 600, 6);
      expect((left[i]! - left[i - 1]!) / scale).toBeCloseTo(383 / 600, 6);
    }
  });
});

describe("every setting", () => {
  const CASES: Record<SoundScene, Partial<SoundParams>[]> = {
    standing: STAND_SYSTEMS.flatMap((standSystem) => [1, 2, 3, 4, 5].flatMap((standN) => [0.3, 0.6, 0.85, 1, 1.05, 1.2].flatMap((standL) => [0, 1].map((i) => ({ standSystem, standN, standL, standV: ends("standV")[i]!, standAir: ends("standAir")[i]! }))))),
    tube: ends("tubeF").flatMap((tubeF) => ends("tubeColumn").flatMap((tubeColumn) => ends("tubeD").flatMap((tubeD) => ends("tubeTemp").map((tubeTemp) => ({ tubeF, tubeColumn, tubeD, tubeTemp }))))),
    beats: [244, 249.5, 256].flatMap((beatF1) => [244, 249, 256].map((beatF2) => ({ beatF1, beatF2 }))),
    doppler: ends("dopF").flatMap((dopF) => ends("dopVs").flatMap((dopVs) => ends("dopVo").map((dopVo) => ({ dopF, dopVs, dopVo })))),
  };
  const CLOCKS: Partial<SoundState>[] = [{}, { t: 0.5, beatT: 0.13, dopT: 7 }, { t: 0.8, beatT: 1, dopT: 16 }];

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const clock of CLOCKS) expectReadable(render(results(params, clock), scene, width), computeSoundLayout(width, layersOf(scene)));
  });

  it("moves with the clock; with reduced motion the vibration stands still", () => {
    for (const scene of SCENES) expect(render(results({}, CLOCKS[1]), scene).calls).not.toEqual(render(results(), scene).calls);
    expect(render(results({}, { t: 0.5 }), "standing", 800, true).calls).toEqual(render(results(), "standing").calls);
  });
});

describe("a press", () => {
  it("sets the water level, or the moment", () => {
    for (const [scene, variable, value] of [["tube", "tubeColumn", 52.5], ["beats", "beatT", 0.5], ["doppler", "dopT", 8]] as const) {
      const layout = computeSoundLayout(800, layersOf(scene));
      const { x, y, width, height } = layout.chart;
      expect(soundRenderer.pick!(layout, x + width / 2, y + height / 2, undefined, results())?.writes).toEqual([{ variable, value }]);
      expect(soundRenderer.pick!(layout, 5, 5, undefined, results())).toBeNull();
    }
    expect(soundRenderer.pick!(computeSoundLayout(800, layersOf("standing")), 200, 200, undefined, results())).toBeNull();
  });
});
