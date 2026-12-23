// Ported from Lumen simulation-renderer@83050d8 (orbitfield.test.ts). Centum: the force between the bodies, the push of the
// weighing machine, satellites at their own rates; words in readable colours; reduced motion holds the pictures still.
import { orbitFieldModel, type OrbitFieldParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeOrbitFieldLayout, orbitFieldArrowLength, orbitFieldRenderer, orbitFieldSci } from "./orbitfield/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const results = (params: Partial<OrbitFieldParams> = {}, t = 0) => orbitFieldModel.derive({ t }, { ...orbitFieldModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, layers: string[], width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  orbitFieldRenderer.draw(rec.ctx, computeOrbitFieldLayout(width), { results: r, trace: null, layers: new Set(layers), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (r: ReturnType<typeof results>, layers: string[], width = 800) => render(r, layers, width).texts().join(" | ");

const DISTANCE = ["gcurve", "approx", "labels"];
const ENERGY = ["orbit", "bars", "labels"];

describe("number formatting", () => {
  it("writes three figures, with powers of ten for very large and very small numbers", () => {
    expect([3.126e9, -6.253e9, 2.338e-3, 9.999e9, 4.356, 0.01072, 1234, 0].map(orbitFieldSci)).toEqual([
      "3.13 × 10⁹", "−6.25 × 10⁹", "2.34 × 10⁻³", "1.00 × 10¹⁰", "4.36", "0.0107", "1230", "0",
    ]);
  });

  it("draws field arrows on a log scale, longer for a stronger field", () => {
    expect(orbitFieldArrowLength(1)).toBeGreaterThan(orbitFieldArrowLength(1e-3));
    expect(orbitFieldArrowLength(1e-3)).toBeGreaterThan(orbitFieldArrowLength(1e-5));
    expect(orbitFieldArrowLength(0)).toBe(0);
  });
});

describe("the distance view", () => {
  it("gives g at a height, and how badly the small-height formula does there", () => {
    const text = words(results(), DISTANCE);
    expect(text).toContain("height 3200 km: g = 4.36 m/s², or 0.444 g₀");
    expect(text).toContain("g₀(1 − 2h/R) gives 0.00 m/s² (−100.0%)");
  });

  it("gives g at a depth, without the small-height line", () => {
    const text = words(results({ probeR: 3200 }), DISTANCE);
    expect(text).toContain("depth 3200 km: g = 4.90 m/s², or 0.500 g₀");
    expect(text).not.toContain("gives");
  });

  it("writes no value of g without the labels", () => {
    expect(words(results(), ["gcurve", "approx"])).not.toMatch(/4\.36/);
  });
});

describe("the latitude view", () => {
  it("gives the spin's share of g, for the real day and a shorter one", () => {
    expect(words(results(), ["globe", "labels"])).toContain("g′ = g₀ − ω²R cos²λ = 9.775 m/s² | one turn in 24 h: ω²R cos²λ = 0.0254 m/s²");
    expect(words(results({ latitude: 0, dayLength: 1.5 }), ["globe", "labels"])).toContain("one turn in 1.5 h");
    expect(words(results({ latitude: 60 }), ["globe"])).toContain("λ = 60°");
  });
});

describe("the field view", () => {
  it("gives the force on both bodies, and the pull on a kilogram between them", () => {
    const text = words(results(), ["field", "labels"]);
    expect(text).toContain("384 000 km apart: F = 1.99 × 10²⁰ N on each");
    expect(text).toContain("192 000 km out: 0.0107 N/kg to the Earth");
    expect(text.split(" | ").filter((t) => t === "F")).toHaveLength(2);
    expect(words(results({ fieldShare: 0.95 }), ["field", "labels"])).toContain("N/kg to the Moon");
    expect(words(results({ fieldShare: 0.9 }), ["field", "labels"])).toContain("the two pulls cancel");
  });

  it("marks the null point only with the labels", () => {
    expect(words(results(), ["field", "labels"])).toContain("null point");
    expect(words(results(), ["field"])).not.toContain("null point");
  });
});

describe("the weighing machine", () => {
  it("reads mg on the ground, m(g + a) in a lift and zero in orbit", () => {
    expect(words(results({ frame: "ground" }), ["balance", "labels"])).toContain("the machine reads 588 N (60.0 kg)");
    const lift = words(results({ frame: "lift", liftAccel: 2 }), ["balance", "labels"]);
    expect(lift).toContain("the machine reads 708 N (72.2 kg)");
    expect(lift).toContain("floor speeds up at 2.00 m/s²");
    const station = words(results(), ["balance", "labels"]);
    expect(station).toContain("In a space station 400 km up");
    expect(station).toContain("the machine reads 0 N (0.0 kg)");
    expect(station).toContain("g here 8.68 m/s², floor speeds down at 8.68 m/s²");
  });

  it("draws the machine's push only while it pushes", () => {
    expect(render(results({ frame: "ground" }), ["balance"]).texts()).toContain("N");
    expect(render(results(), ["balance"]).texts()).not.toContain("N");
  });
});

describe("the energy view", () => {
  it("draws K, U, E and E′, and gives the cost of climbing from 2R to 4R", () => {
    const text = words(results(), ENERGY);
    expect(text).toContain("Orbits 6400 km and 19 200 km up");
    expect(text).toContain("v = 5.59 km/s, once round in 240 min");
    expect(text).toContain("E′ − E = 3.13 × 10⁹ J");
    for (const name of ["K", "U", "E", "E′"]) expect(text.split(" | ")).toContain(name);
  });

  it("makes U twice as deep as K is tall, inside its box at both ends of the range", () => {
    for (const params of [{ targetHeight: 6400 }, { orbitHeight: 200, targetHeight: 40000 }, { orbitHeight: 40000, targetHeight: 200 }]) {
      const { bars } = computeOrbitFieldLayout(325);
      const boxes = render(results(params), ["bars"], 325).of("fillRect").map((c) => c.args as [number, number, number, number]);
      expect(boxes[1]![3] / boxes[0]![3]).toBeCloseTo(2, 9);
      expect(boxes[2]![3] / boxes[0]![3]).toBeCloseTo(1, 9);
      for (const [x, y, w, h] of boxes) {
        expect(x).toBeGreaterThanOrEqual(bars.x);
        expect(x + w).toBeLessThanOrEqual(bars.x + bars.width);
        expect(y).toBeGreaterThanOrEqual(bars.y - 1);
        expect(y + h).toBeLessThanOrEqual(bars.y + bars.height + 1);
      }
    }
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const VIEWS: [string, Partial<OrbitFieldParams>, string[]][] = [
    ["g far out", { probeR: 25600 }, DISTANCE],
    ["g near the surface", { probeR: 6464 }, DISTANCE],
    ["g at the centre", { probeR: 0 }, DISTANCE],
    ["equator, short day", { latitude: 0, dayLength: 1.5 }, ["globe", "labels"]],
    ["near a pole", { latitude: 89 }, ["globe", "labels"]],
    ["field near the Earth, heavy partner", { fieldShare: 0.05, partnerMass: 81 }, ["field", "labels"]],
    ["field near the Moon, far apart", { fieldShare: 0.95, separation: 768000 }, ["field", "labels"]],
    ["ground", { frame: "ground" }, ["balance", "labels"]],
    ["lift going up", { frame: "lift", liftAccel: 4.9 }, ["balance", "labels"]],
    ["lift falling", { frame: "lift", liftAccel: -9.8 }, ["balance", "labels"]],
    ["high station", { frame: "station", stationHeight: 35800 }, ["balance", "labels"]],
    ["low orbit to high", { orbitHeight: 200, targetHeight: 40000 }, ENERGY],
    ["high orbit to low", { orbitHeight: 40000, targetHeight: 200 }, ENERGY],
  ];

  it.each(VIEWS)("%s: words in readable colours, inside the canvas on a phone", (_name, params, layers) => {
    for (const width of [325, 800]) {
      const { height } = computeOrbitFieldLayout(width);
      const rec = render(results(params), layers, width);
      expect(rec.texts().length).toBeGreaterThan(3);
      for (const call of rec.of("fillText")) {
        const [text, x, y] = call.args as [string, number, number];
        expect(TEXT_INKS.has(String(call.fillStyle)), `${text} in ${String(call.fillStyle)}`).toBe(true);
        expect(text).not.toContain("_");
        const w = text.length * 6;
        const fits = (x >= 0 && x + w <= width) || (x - w / 2 >= 0 && x + w / 2 <= width) || (x - w >= 0 && x <= width);
        expect(fits, `"${text}" at ${x} of ${width}`).toBe(true);
        expect(y, text).toBeGreaterThanOrEqual(0);
        expect(y, text).toBeLessThanOrEqual(height);
      }
    }
  });

  it("holds the pictures still with reduced motion", () => {
    for (const layers of [["globe"], ["balance"], ["orbit", "bars"]]) {
      expect(render(results({}, 1), layers).calls).not.toEqual(render(results({}, 2), layers).calls);
      expect(render(results({}, 1), layers, 800, true).calls).toEqual(render(results({}, 2), layers, 800, true).calls);
    }
  });
});
