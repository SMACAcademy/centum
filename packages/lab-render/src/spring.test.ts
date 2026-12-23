// The four XI-13 scenes of `spring`: numbers, fixed scales, and pictures that follow the model.
import { SPRING_LIMITS, SPRING_SHOW_ORDER, SPRINGS_SIDE_ORDER, springModel, type SpringParams, type SpringState } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { CIRCLE_AXES, computeSpringLayout, SPRING_AXES, springRenderer, type SpringScene } from "./spring/renderer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES: readonly SpringScene[] = ["motion", "circle", "energy", "springs"];
const layersOf = (scene: SpringScene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<SpringParams> = {}, seconds = 0) => {
  const all = { ...springModel.defaultParams, ...params };
  let state: SpringState = springModel.initialize(all);
  if (seconds > 0) state = springModel.advance(state, seconds, all);
  return springModel.derive(state, all);
};
const render = (r: ReturnType<typeof results>, scene: SpringScene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  springRenderer.draw(rec.ctx, computeSpringLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "rad", graphs: [], reducedMotion });
  return rec;
};
const words = (scene: SpringScene, params: Partial<SpringParams> = {}, seconds = 0, width = 800) => render(results(params, seconds), scene, width).texts().join(" | ");
const ends = (key: keyof typeof SPRING_LIMITS) => [SPRING_LIMITS[key][0], springModel.defaultParams[key], SPRING_LIMITS[key][1]];

describe("motion", () => {
  it("writes ω, T and the moment, and says what a does at the end and in the middle", () => {
    const text = words("motion");
    for (const part of ["ω = √(k/m) = √(32/0.5) = 8.00 rad/s", "T = 2π/ω = 0.785 s", "now 0.080 m", "now −5.12 m/s²", "it stops for a moment, but a is greatest"]) expect(text).toContain(part);
    expect(words("motion", {}, Math.PI / 16)).toContain("v is greatest, a is zero");
    expect(words("motion", {}, 0.1)).toContain("On the way in");
    expect(words("motion", {}, 0.3)).toContain("On the way out");
  });

  it("draws a against x, in step with x, and v to one scale", () => {
    const [, a] = [0, arrowHeads(render(results(), "motion")).at(-1)!];
    const half = arrowHeads(render(results({ motionAmp: 0.04 }), "motion")).at(-1)!;
    expect(a.tip[0]).toBeLessThan(a.tail[0]);
    expect((a.tip[0] - a.tail[0]) / (half.tip[0] - half.tail[0])).toBeCloseTo(2, 6);
  });
});

describe("every setting", () => {
  it("fits on the axes, which never change", () => {
    for (const motionMass of ends("motionMass")) for (const motionK of ends("motionK")) {
      const r = results({ motionAmp: 0.1, motionMass, motionK });
      expect(r.motionTop).toBeLessThan(SPRING_AXES.v);
      expect(r.motionMost).toBeLessThan(SPRING_AXES.a);
    }
    const quick = results({ circleAmp: 0.1, circlePeriod: 1.5 });
    expect(quick.circleSpeed).toBeLessThan(CIRCLE_AXES.velocity);
    expect(quick.circlePull).toBeLessThan(CIRCLE_AXES.acceleration);
    expect(results({ energyAmp: 0.1, energyK: 50 }).energyTotal).toBeLessThan(SPRING_AXES.energy);
    expect(results({ springsMass: 2, springsK1: 10, springsK2: 10 }).springsSeries).toBeLessThan(SPRING_AXES.period);
  });
});

describe("circle", () => {
  it("keeps the shadow right under the point", () => {
    for (const seconds of [0, 0.7, 2.9]) {
      const [point, shadow] = render(results({}, seconds), "circle").of("arc").map((c) => c.args as number[]);
      expect(point![0]).toBeCloseTo(shadow![0]!, 6);
    }
    expect(words("circle", {}, 0.5)).toMatch(/φ = 1.05 rad.*ωt = 3.14 × 0.50 = 1.57 rad.*ωt \+ φ = 2.62 rad/);
  });

  it("shows the arrow of the point and its part along the diameter", () => {
    for (const [circleShow, key, per] of [["velocity", "circleV", 150], ["acceleration", "circleA", 36]] as const) {
      const r = results({ circleShow }, 0.4);
      const [full, part] = arrowHeads(render(r, "circle"));
      expect(part!.tip[0] - part!.tail[0]).toBeCloseTo(r[key] * per, 6);
      expect(full!.tip[0] - full!.tail[0]).toBeCloseTo(r[key] * per, 6);
    }
    expect(arrowHeads(render(results(), "circle"))).toHaveLength(0);
  });
});

describe("energy", () => {
  it("writes numbers that add up", () => {
    for (const seconds of [0, 0.05, 0.11, 0.3, 1.7]) {
      const sum = /KE ([\d.]+) \+ PE ([\d.]+) = ([\d.]+) J/.exec(words("energy", {}, seconds))!.slice(1).map(Number) as [number, number, number];
      expect(sum[0] + sum[1]).toBeCloseTo(sum[2], 9);
      expect(sum[2]).toBe(0.2);
    }
    expect(words("energy")).toContain("½kA² = ½ × 40 × 0.1² = 0.200 J; T = 0.702 s");
  });
});

describe("springs", () => {
  it("names each arrangement with its spring constant and period", () => {
    const text = words("springs");
    for (const part of ["One spring: k₁ = 30 N/m", "In series: k₁k₂/(k₁ + k₂) = 12 N/m", "In parallel: k₁ + k₂ = 50 N/m", "T = 0.889 s", "T = 1.405 s", "T = 0.688 s"]) expect(text).toContain(part);
    expect(words("springs", { springsSide: "both" })).toContain("One on each side: k₁ + k₂ = 50 N/m");
  });
});

describe("Centum", () => {
  const CASES: Record<SpringScene, Partial<SpringParams>[]> = {
    motion: ends("motionAmp").flatMap((motionAmp) => ends("motionMass").flatMap((motionMass) => ends("motionK").flatMap((motionK) => [-2, 0, 3].map((motionPhase) => ({ motionAmp, motionMass, motionK, motionPhase }))))),
    circle: SPRING_SHOW_ORDER.flatMap((circleShow) => ends("circleAmp").flatMap((circleAmp) => ends("circlePeriod").flatMap((circlePeriod) => [-Math.PI, -1, 0, 2].map((circlePhase) => ({ circleShow, circleAmp, circlePeriod, circlePhase }))))),
    energy: ends("energyAmp").flatMap((energyAmp) => ends("energyMass").flatMap((energyMass) => ends("energyK").map((energyK) => ({ energyAmp, energyMass, energyK })))),
    springs: SPRINGS_SIDE_ORDER.flatMap((springsSide) => ends("springsMass").flatMap((springsMass) => ends("springsK1").flatMap((springsK1) => ends("springsK2").map((springsK2) => ({ springsSide, springsMass, springsK1, springsK2 }))))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const seconds of [0, 0.33, 1.7]) expectReadable(render(results(params, seconds), scene, width), computeSpringLayout(width, layersOf(scene)));
  });

  it("moves with Play; for reduced motion the blocks on two springs stand still", () => {
    for (const scene of SCENES) expect(render(results({}, 0.3), scene).calls).not.toEqual(render(results(), scene).calls);
    expect(render(results({}, 0.3), "springs", 800, true).calls).toEqual(render(results(), "springs").calls);
  });

  it("chooses the moment from a press on a graph", () => {
    for (const [scene, variable, value] of [["motion", "motionT", 1.5], ["circle", "circleT", 2], ["energy", "energyT", 1.5]] as const) {
      const layout = computeSpringLayout(800, layersOf(scene));
      const { x, y, width } = layout.chart;
      expect(springRenderer.pick!(layout, x + width / 2, y + 20, undefined, results())?.writes).toEqual([{ variable, value }]);
      expect(springRenderer.pick!(layout, x + 2 * width, y, "chart", results())?.writes[0]!.value).toBe(2 * value);
      expect(springRenderer.pick!(layout, x - 60, y, undefined, results())).toBeNull();
    }
    expect(springRenderer.pick!(computeSpringLayout(800, layersOf("springs")), 500, 60, undefined, results())).toBeNull();
  });
});
