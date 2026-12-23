// The eight XI-10 scenes of `heatflow`: numbers, directions, and scales that are the same for every material.
import { HEAT_BAR_ORDER, HEAT_CONDUCTOR_ORDER, HEATFLOW_LIMITS, HEATFLOW_STRIP, heatflowModel, type HeatflowParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeHeatflowLayout, heatflowArc, heatflowRenderer } from "./heatflow/renderer";
import { heatflowColour } from "./heatflow/transfer";
import { arrowHeads, expectReadable } from "./testing/checks";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const SCENES = ["scales", "bar", "water", "rod", "slabs", "breeze", "radiation", "cooling"] as const;
type Scene = (typeof SCENES)[number];
const layersOf = (scene: Scene) => new Set<string>([scene, "labels"]);
const results = (params: Partial<HeatflowParams> = {}, t = 0, coolTime = 10) => heatflowModel.derive({ t, coolTime }, { ...heatflowModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, scene: Scene, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  heatflowRenderer.draw(rec.ctx, computeHeatflowLayout(width, layersOf(scene)), { results: r, trace: null, layers: layersOf(scene), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (params: Partial<HeatflowParams>, scene: Scene, coolTime = 10) => render(results(params, 0, coolTime), scene).texts().join(" | ");

describe("the scales", () => {
  it("reads body temperature three ways", () => {
    expect(words({}, "scales")).toMatch(/37 °C .*98\.6 °F .*310\.15 K/);
  });
});

describe("the bar and the strip", () => {
  it("gives the growth, and says that it is drawn too large", () => {
    expect(words({}, "bar")).toContain("L = 10 m, ΔL = αLΔT = 4.80 mm");
    expect(words({}, "bar")).toContain("Growth drawn 100 times too large");
    expect(words({ deltaT: -20 }, "bar")).toContain("cooled from 20 °C to 0 °C");
    expect(words({ deltaT: 0 }, "bar")).toContain("the strip is straight");
  });

  it("bends towards the steel, underneath, when it is warmed; the brass outside is the longer", () => {
    const tip = heatflowArc(0, 0, 200, 0.144).at(-1)!;
    expect(tip[1]).toBeGreaterThan(0);
    // In a picture with 1 px for 1 mm the free end is where the readout says.
    expect(tip[1]).toBeCloseTo(results().tipShift, 6);
    const length = (offset: number) => {
      const p = heatflowArc(0, 0, 200, 0.144, offset);
      return p.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - p[i]![0], y - p[i]![1]), 0);
    };
    expect(length(-1)).toBeGreaterThan(length(1));
    expect(heatflowArc(0, 0, 200, results({ deltaT: -20 }).stripTurn).at(-1)![1]).toBeLessThan(0);
    expect(HEATFLOW_STRIP.length).toBe(0.2);
  });
});

describe("water", () => {
  it("shrinks when warmed below 4 °C and expands above it", () => {
    expect(words({ waterTemp: 1 }, "water")).toContain("Below 4 °C: water shrinks when it is warmed");
    expect(words({}, "water")).toContain("10 °C: 999.70 kg/m³, 0.27 cm³ above the mark");
    expect(words({ waterTemp: 4 }, "water")).toContain("At 4 °C water is densest");
    expect(words({}, "water")).toContain("starts at 998, not 0");
  });
});

describe("the rod", () => {
  it("sends the heat from the hotter end", () => {
    const [right] = arrowHeads(render(results(), "rod"));
    expect(right!.tip[0]).toBeGreaterThan(right!.tail[0]);
    const [left] = arrowHeads(render(results({ rodLeft: 10, rodRight: 90 }), "rod"));
    expect(left!.tip[0]).toBeLessThan(left!.tail[0]);
    expect(words({}, "rod")).toContain("H = kA(T₁ − T₂)/L = 30.8 W");
    expect(words({ rodLeft: 10, rodRight: 90 }, "rod")).toContain(" W, right to left");
    expect(arrowHeads(render(results({ rodLeft: 50, rodRight: 50 }), "rod"))).toHaveLength(0);
  });

  it("marks copper and wood far apart on one scale", () => {
    const mark = (rodMaterial: HeatflowParams["rodMaterial"]) => (render(results({ rodMaterial }), "rod").of("arc").at(-1)!.args as number[])[0]!;
    expect(mark("copper") - mark("wood")).toBeGreaterThan(200);
  });
});

describe("the slabs", () => {
  it("has the joint, the heat and what the second slab saves", () => {
    const text = words({}, "slabs");
    expect(text).toContain("joint at 42.4 °C");
    expect(text).toContain("A + B: 0.188 + 1.25 = 1.44 K/W");
    expect(text).toContain("without B: 107 W, so B keeps back 87.0%");
    const [back] = arrowHeads(render(results({ slabLeft: 10, slabRight: 40 }), "slabs"));
    expect(back!.tip[0]).toBeLessThan(back!.tail[0]);
    expect(words({ slabLeft: 30, slabRight: 30 }, "slabs")).toContain("no heat flows");
  });
});

describe("the breeze", () => {
  it("blows to the land by day and to the sea by night, and air rises over the warm side", () => {
    const [wind, rise, , sink] = arrowHeads(render(results(), "breeze"));
    expect(wind!.tip[0]).toBeLessThan(wind!.tail[0]);
    expect(rise!.tip[1]).toBeLessThan(rise!.tail[1]);
    expect(rise!.tip[0]).toBeLessThan(400);
    expect(sink!.tip[1]).toBeGreaterThan(sink!.tail[1]);
    const [night, up] = arrowHeads(render(results({ daytime: "night" }), "breeze"));
    expect(night!.tip[0]).toBeGreaterThan(night!.tail[0]);
    expect(up!.tip[0]).toBeGreaterThan(400);
  });
});

describe("radiation", () => {
  it("names the glow and the band, and moves the peak to the left for a hotter body", () => {
    expect(words({}, "radiation")).toContain("strongest at 1.00 µm: infrared");
    expect(words({ bodyTemp: 5800 }, "radiation")).toContain("strongest at 0.500 µm: visible light");
    expect(words({ bodyTemp: 5800 }, "radiation")).not.toContain("Sun");
    const peak = (bodyTemp: number) => (render(results({ bodyTemp }), "radiation").of("arc").at(-1)!.args as number[]).slice(0, 2);
    const [cool, hot] = [peak(1500), peak(6000)];
    expect(hot[0]!).toBeLessThan(cool[0]!);
    expect(hot[1]!).toBeLessThan(cool[1]!);
    expect(heatflowColour(700, fallbackTheme)).toBe(fallbackTheme.reference);
  });
});

describe("cooling", () => {
  it("gives the excess and the rate, and says where still air would do", () => {
    expect(words({}, "cooling")).toContain("after 10.0 min: 33.4 K above the room");
    expect(words({}, "cooling")).toContain("cooling at 1.67 K per minute");
    expect(words({}, "cooling")).toContain("Without the fan the law would be rough here");
    expect(words({}, "cooling", 40)).toContain("Within 30 K the law is fair in still air too");
  });
});

describe("Centum", () => {
  const ends = (key: keyof typeof HEATFLOW_LIMITS) => [HEATFLOW_LIMITS[key][0], heatflowModel.defaultParams[key], HEATFLOW_LIMITS[key][1]];
  const CASES: Record<Scene, Partial<HeatflowParams>[]> = {
    scales: ends("celsius").map((celsius) => ({ celsius })),
    bar: HEAT_BAR_ORDER.flatMap((barMaterial) => ends("deltaT").flatMap((deltaT) => ends("barLength").map((barLength) => ({ barMaterial, deltaT, barLength })))),
    water: [0, 4, 10, 20].map((waterTemp) => ({ waterTemp })),
    rod: HEAT_CONDUCTOR_ORDER.flatMap((rodMaterial) => ends("rodLength").flatMap((rodLength) => ends("rodArea").flatMap((rodArea) => [[100, 0], [0, 100], [30, 29], [50, 50]].map(([rodLeft, rodRight]) => ({ rodMaterial, rodLength, rodArea, rodLeft, rodRight }))))),
    slabs: HEAT_CONDUCTOR_ORDER.flatMap((slabA) => (["copper", "glass", "wool"] as const).flatMap((slabB) => [1, 30].flatMap((thickA) => [1, 30].flatMap((thickB) => [[100, 0], [0, 100], [50, 50]].map(([slabLeft, slabRight]) => ({ slabA, slabB, thickA, thickB, slabLeft, slabRight })))))),
    breeze: [{ daytime: "day" }, { daytime: "night" }],
    radiation: [300, 700, 1000, 2900, 5800, 10000].flatMap((bodyTemp) => ends("emissivity").map((emissivity) => ({ bodyTemp, emissivity }))),
    cooling: ends("startTemp").flatMap((startTemp) => ends("roomTemp").flatMap((roomTemp) => ends("coolingConstant").map((coolingConstant) => ({ startTemp, roomTemp, coolingConstant })))),
  };

  it.each(SCENES)("%s: words in readable colours, and everything inside the canvas", (scene) => {
    const times = scene === "cooling" ? [0, 10, 60] : [10];
    for (const width of [325, 800]) for (const params of CASES[scene]) for (const coolTime of times) expectReadable(render(results(params, 1.7, coolTime), scene, width), computeHeatflowLayout(width, layersOf(scene)));
  });

  it("moves the heat, the air and the fan with Play, and holds them still for reduced motion", () => {
    for (const scene of ["rod", "breeze", "cooling"] as const) {
      expect(render(results({}, 1), scene).calls).not.toEqual(render(results(), scene).calls);
      expect(render(results({}, 1), scene, 800, true).calls).toEqual(render(results(), scene).calls);
    }
  });
});
