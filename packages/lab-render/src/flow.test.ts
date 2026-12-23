// The eight XI-9 scenes of `flow`: numbers, directions, and no number where a law has failed.
import { FLOW_LIMITS, FLOW_ROUND_ORDER, FLOW_WALL_ORDER, FLUID_VISCOUS_ORDER, flowModel, type FlowParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { flowFigures, flowTime } from "./flow/draw";
import { computeFlowLayout, flowRenderer } from "./flow/renderer";
import { flowDropScale, flowMeniscus } from "./flow/surface";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["lift", "pipe", "efflux", "shear", "fall", "reynolds", "drops", "capillary"] as const;
type Scene = (typeof SCENES)[number];
const results = (params: Partial<FlowParams> = {}, t = 0) => flowModel.derive({ t }, { ...flowModel.defaultParams, ...params });
const layersOf = (scene: Scene) => new Set<string>([scene, "streamlines", "labels"]);
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  flowRenderer.draw(rec.ctx, computeFlowLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<FlowParams>, scene: Scene, t = 0) => render(results(params, t), scene).texts().join(" | ");

describe("numbers", () => {
  it("gives three figures, and times in a unit that suits them", () => {
    expect([200, 0.4, 3.2e-4, 29600, 123456, -2.67, 0, 999.9].map(flowFigures)).toEqual(["200", "0.400", "3.20 × 10⁻⁴", "29600", "1.23 × 10⁵", "−2.67", "0", "1000"]);
    expect([29.7, 0.00123, 4.5e-6, 7200].map(flowTime)).toEqual(["29.7 s", "1.23 ms", "4.50 µs", "2.00 h"]);
  });
});

describe("the lift", () => {
  it("pushes down on the small piston, up on the large one, and lifts the car", () => {
    const [push, up, weight] = arrowHeads(render(results(), "lift"));
    expect(push!.tip[1]).toBeGreaterThan(push!.tail[1]);
    expect(up!.tip[1]).toBeLessThan(up!.tail[1]);
    expect(weight!.tip[1]).toBeGreaterThan(weight!.tail[1]);
    expect(words({}, "lift")).toContain("20 cm down here lifts the car 0.400 cm");
  });

  it("does not move for too small a push, and says what is needed", () => {
    const text = words({ effort: 100 }, "lift");
    expect(text).toContain("F₂ = 5000 N is less than the car’s 9800 N: no movement");
    expect(text).toContain("F₁ must be at least 196 N");
    expect(render(results({ effort: 100 }, 1.5), "lift").calls).toEqual(render(results({ effort: 100 }), "lift").calls);
  });
});

describe("the pipe", () => {
  it("has faster water and a lower column in the throat, with arrows as long as the speeds", () => {
    const [wide, throat] = arrowHeads(render(results(), "pipe"));
    const long = (a: typeof wide) => a!.tip[0] - a!.tail[0];
    expect(long(throat) / long(wide)).toBeCloseTo(2, 1);
    const text = words({}, "pipe");
    expect(text).toContain("h₂ = 40.2 cm");
    expect(text).toContain("960 Pa less pressure there");
    expect(text).toContain("smaller scale than the pipe");
    expect(words({ throatArea: 6 }, "pipe")).toContain("no throat: the same speed and pressure");
  });
});

describe("the tank with a hole", () => {
  it("sends the jet from h and from H − h to the same place", () => {
    const land = (holeDepth: number) => Math.max(...arrowHeads(render(results({ holeDepth }), "efflux")).map((a) => (a.tip[1] === 337 ? a.tip[0] : 0)));
    expect(land(0.3)).toBeCloseTo(land(0.7), 6);
    expect(land(0.5)).toBeGreaterThan(land(0.3));
    expect(words({}, "efflux")).toContain("v = √(2gh) = 2.42 m/s");
  });
});

describe("the plate", () => {
  it("is pulled forward and dragged back, with a velocity that grows with height", () => {
    const [pull, drag, ...profile] = arrowHeads(render(results(), "shear"));
    expect(pull!.tip[0]).toBeGreaterThan(pull!.tail[0]);
    expect(drag!.tip[0]).toBeLessThan(drag!.tail[0]);
    const long = profile.slice(0, 4).map((a) => a.tip[0] - a.tail[0]);
    expect(long).toEqual([...long].sort((a, b) => a - b));
    expect(words({}, "shear")).toContain("F = ηA(v/d) = 7.05 N");
    expect(words({}, "shear")).toMatch(/drawn about \d+ times too thick/);
  });

  it("gives no force once the layers do not slide steadily", () => {
    const text = words({ layerLiquid: "water", plateSpeed: 50, gap: 10 }, "shear");
    expect(text).toContain("the layers no longer slide steadily");
    expect(text).not.toMatch(/ N\b/);
  });
});

describe("the ball", () => {
  it("has drag and upthrust together as long as the weight at terminal velocity", () => {
    const gap = (t: number) => {
      const [weight, upthrust, drag] = arrowHeads(render(results({}, t), "fall"));
      return weight!.tip[1] - weight!.tail[1] - (upthrust!.tail[1] - drag!.tip[1]);
    };
    expect(gap(0)).toBeGreaterThan(5);
    expect(gap(6)).toBeCloseTo(0, 0);
    expect(words({}, "fall")).toContain("at 1.01 cm/s it needs 29.7 s to the mark");
    expect(words({}, "fall")).toContain("slow motion");
  });

  it("gives no speed, no drag and no graph where Stokes' law fails", () => {
    const text = words({ fallLiquid: "water" }, "fall");
    expect(text).toContain("Stokes’ law does not hold here");
    expect(text).not.toMatch(/cm\/s|terminal|^drag$|after release/);
    expect(arrowHeads(render(results({ fallLiquid: "water" }), "fall"))).toHaveLength(2);
  });
});

describe("the dye", () => {
  it("names the flow and the critical velocity, and says when Re is off the scale", () => {
    expect(words({}, "reynolds")).toContain("Re = ρvd/η = 1600: unsteady flow");
    expect(words({}, "reynolds")).toContain("critical velocity: 0.0500 m/s in this pipe");
    expect(words({}, "reynolds")).not.toContain("beyond this scale");
    expect(words({ pipeSpeed: 0.5 }, "reynolds")).toContain("beyond this scale");
  });

  it("keeps a straight thread in streamline flow, whatever the time", () => {
    const calm = { pipeSpeed: 0.03 };
    expect(render(results(calm, 1), "reynolds").calls).toEqual(render(results(calm), "reynolds").calls);
    expect(render(results({}, 1), "reynolds").calls).not.toEqual(render(results(), "reynolds").calls);
  });
});

describe("drops and bubbles", () => {
  it("counts two surfaces for a soap bubble only", () => {
    expect(words({}, "drops")).toContain("pressure inside is 4S/r = 16.7 Pa higher");
    expect(words({}, "drops")).toContain("film is drawn far too thick");
    expect(words({ round: "airBubble", dropRadius: 1 }, "drops")).toContain("2S/r = 145 Pa higher");
  });

  it("pushes the half one way and pulls it the other", () => {
    const heads = arrowHeads(render(results(), "drops"));
    expect(heads.map((a) => Math.sign(a.tip[0] - a.tail[0]))).toEqual([1, 1, 1, 1, -1, -1, -1, -1]);
  });

  it("draws the radius to scale and says when the drop would be flattened", () => {
    expect(flowDropScale(325)).toBeGreaterThan(5);
    expect(words({ round: "mercuryDrop", dropRadius: 5 }, "drops")).toContain("flattened by its weight");
    expect(words({ round: "waterDrop", dropRadius: 1 }, "drops")).not.toContain("flattened");
  });
});

describe("the narrow tube", () => {
  it("curves down in the middle for water, up for mercury, and is flat at 90°", () => {
    const middle = (deg: number) => flowMeniscus(0, 100, 10, (deg * Math.PI) / 180)[12]![1] - 100;
    expect(middle(0)).toBeCloseTo(10, 6);
    expect(middle(140)).toBeLessThan(0);
    expect(middle(90)).toBeCloseTo(0, 6);
    for (const deg of [0, 70, 140]) expect(flowMeniscus(0, 100, 10, (deg * Math.PI) / 180)[0]![1]).toBeCloseTo(100, 5);
  });

  it("gives the rise, the fall, and the tube that is too short", () => {
    expect(words({}, "capillary")).toContain("h = 2S cos θ/ρgr = 3.71 cm");
    expect(words({ wall: "mercuryGlass" }, "capillary")).toContain("pushed below the level outside");
    const short = words({ tubeRadius: 0.1, tubeHeight: 5 }, "capillary");
    expect(short).toContain("The formula asks for 14.8 cm; the tube has 5 cm");
    expect(short).toContain("does not overflow");
    expect(short).toContain("at the rim");
    expect(words({}, "capillary")).toContain("Bore drawn 10 times too wide");
  });
});

describe("Centum", () => {
  const ends = (key: keyof typeof FLOW_LIMITS) => [FLOW_LIMITS[key][0], flowModel.defaultParams[key], FLOW_LIMITS[key][1]];
  const CASES: Record<Scene, Partial<FlowParams>[]> = {
    lift: ends("effort").flatMap((effort) => ends("smallArea").flatMap((smallArea) => ends("largeArea").map((largeArea) => ({ effort, smallArea, largeArea })))),
    pipe: ends("inletSpeed").flatMap((inletSpeed) => ends("throatArea").map((throatArea) => ({ inletSpeed, throatArea }))),
    efflux: [0.05, 0.3, 0.5, 0.78, 0.82, 0.95].map((holeDepth) => ({ holeDepth })),
    shear: FLUID_VISCOUS_ORDER.flatMap((layerLiquid) => ends("plateSpeed").flatMap((plateSpeed) => ends("gap").map((gap) => ({ layerLiquid, plateSpeed, gap })))),
    fall: FLUID_VISCOUS_ORDER.flatMap((fallLiquid) => (["steel", "glass"] as const).flatMap((ball) => ends("ballRadius").map((ballRadius) => ({ fallLiquid, ball, ballRadius })))),
    reynolds: FLUID_VISCOUS_ORDER.flatMap((pipeLiquid) => ends("pipeSpeed").flatMap((pipeSpeed) => ends("pipeDiameter").map((pipeDiameter) => ({ pipeLiquid, pipeSpeed, pipeDiameter })))),
    drops: FLOW_ROUND_ORDER.flatMap((round) => ends("dropRadius").map((dropRadius) => ({ round, dropRadius }))),
    capillary: FLOW_WALL_ORDER.flatMap((wall) => ends("tubeRadius").flatMap((tubeRadius) => ends("tubeHeight").map((tubeHeight) => ({ wall, tubeRadius, tubeHeight })))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const t of [0, 1.7, 9]) expectReadable(render(results(params, t), scene, width), computeFlowLayout(width, layersOf(scene)));
  });

  it.each(SCENES)("%s: moves with Play; reduced motion holds a repeating picture still", (scene) => {
    expect(render(results({}, 1), scene).calls).not.toEqual(render(results(), scene).calls);
    // The fall is a set of readings, not decoration: the picture stays with the readouts.
    if (scene !== "fall") expect(render(results({}, 1), scene, 800, true).calls).toEqual(render(results(), scene).calls);
  });
});
