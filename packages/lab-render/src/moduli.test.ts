// Ported from Lumen simulation-renderer@83050d8 (moduli.test.ts). Centum: a view for each mode, changes that grow with the
// load, the pair of shear forces, a fluid that flows, the comparison; readable colours; reduced motion.
import { ELASTIC_BULK_ORDER, moduliModel, type ModuliParams, type ModuliState } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeModuliLayout, moduliBar, moduliFigures, moduliRenderer, moduliShearFactor, moduliSqueezeFactor, moduliStretchFactor } from "./moduli/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const S = moduliModel.initialize(moduliModel.defaultParams);
const results = (params: Partial<ModuliParams> = {}, state: Partial<ModuliState> = {}) => moduliModel.derive({ ...S, ...state }, { ...moduliModel.defaultParams, ...params });
const render = (r: ReturnType<typeof results>, layers: string[], width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  moduliRenderer.draw(rec.ctx, computeModuliLayout(width), { results: r, trace: null, layers: new Set(layers), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const words = (r: ReturnType<typeof results>, layer: string) => render(r, [layer, "labels"]).texts().join(" | ");
/** Width and height of everything drawn with straight lines. */
const xs = (rec: ReturnType<typeof render>) => rec.of("lineTo").map((c) => (c.args as [number, number])[0]);

describe("numbers", () => {
  it("gives three figures, with powers of ten when very small or large", () => {
    expect([160, 2.2, 1.5, 1e-4, 9.999e-5, 0.0625, 0].map(moduliFigures)).toEqual(["160", "2.20", "1.50", "1.00 × 10⁻⁴", "1.00 × 10⁻⁴", "0.0625", "0"]);
  });

  it("magnifies by a factor of the material, not of the load", () => {
    expect(ELASTIC_BULK_ORDER.map((_, i) => moduliSqueezeFactor(i))).toEqual([2000, 2000, 1000, 500, 20, 1]);
    expect(moduliShearFactor(1, 10)).toBe(2000);
    expect(moduliShearFactor(4, 10)).toBe(1);
    expect(moduliStretchFactor(0)).toBe(500);
  });

  it("draws bars in proportion for Y and G, and a power of ten to each eighth for B", () => {
    expect(moduliBar("youngs", 200) / moduliBar("youngs", 110)).toBeCloseTo(200 / 110, 12);
    expect(moduliBar("bulk", 160) - moduliBar("bulk", 16)).toBeCloseTo(1 / 8, 12);
    expect(moduliBar("shear", 0)).toBe(0);
  });
});

describe("the squeeze", () => {
  it("gives the pressure, B and the volume lost, and says how much the change is magnified", () => {
    const text = words(results(), "squeeze");
    expect(text).toContain("A 10 cm cube of water, pressed on every face");
    expect(text).toContain("Δp = 33.0 MPa, B = 2.20 GPa");
    expect(text).toContain("volume down by 1.50%: 15.0 cm³");
    expect(text).toContain("Change drawn 20 times too large");
    expect(words(results({ cube: "air" }, { pressure: 0.1 }), "squeeze")).toContain("Change drawn at true scale");
  });

  it("presses inwards on every face", () => {
    const rec = render(results({}, { pressure: 100 }), ["squeeze"]);
    // Each arrow is a stroke and a filled head; the head's first point is the tip.
    const [cx, cy] = [400, 168];
    const calls = rec.calls;
    let heads = 0;
    calls.forEach((c, i) => {
      // An arrow head is moveTo, lineTo, lineTo, closePath, fill.
      if (c.method !== "moveTo" || calls[i + 3]?.method !== "closePath" || calls[i + 4]?.method !== "fill") return;
      heads++;
      const far = (p: unknown[]) => Math.max(Math.abs((p[0] as number) - cx), Math.abs((p[1] as number) - cy));
      expect(far(c.args)).toBeLessThan(far(calls[i + 1]!.args));
    });
    expect(heads).toBe(12);
  });

  it("gives no number for air past Boyle's law", () => {
    const text = words(results({ cube: "air" }), "squeeze");
    expect(text).toContain("Above 10 MPa air no longer follows Boyle’s law");
    expect(text).not.toContain("volume down");
  });
});

describe("the shear", () => {
  it("gives the stress, the angle and the slide, with equal and opposite forces", () => {
    const text = words(results(), "shear");
    expect(text).toContain("F/A = 4.20 MPa, θ = 1.00 × 10⁻⁴ rad");
    expect(text).toContain("the top slides Δx = 10.0 µm");
    expect(text).toContain("Slide drawn 2000 times too large");
    expect(text.split(" | ").filter((t) => t === "F")).toHaveLength(2);
  });

  it("slides further for a larger force", () => {
    const reach = (shearForce: number) => Math.max(...xs(render(results({}, { shearForce }), ["shear"])));
    expect(reach(90)).toBeGreaterThan(reach(60));
    expect(reach(60)).toBeGreaterThan(reach(42));
  });

  it("lets water flow, on and on while Play runs", () => {
    const water = (t: number) => results({ block: "water" }, { t });
    expect(words(water(0), "shear")).toContain("Water has no shear modulus");
    expect(words(water(0), "shear")).not.toMatch(/Δx|θ|too large/);
    expect(render(water(1.3), ["shear"]).calls).not.toEqual(render(water(0), ["shear"]).calls);
    expect(render(water(1.3), ["shear"], 800, true).calls).toEqual(render(water(0), ["shear"], 800, true).calls);
  });
});

describe("the thinning", () => {
  it("gives both strains and Poisson's ratio", () => {
    const text = words(results(), "thinning");
    expect(text).toContain("ΔL/L = 7.00 × 10⁻⁴, Δd/d = 2.03 × 10⁻⁴");
    expect(text).toContain("thinner by 0.203 µm, Poisson’s ratio 0.29");
    expect(text).toContain("Both changes drawn 500 times too large");
  });

  it("gives no strain past the proportional limit", () => {
    const text = words(results({ wire: "copper" }, { tension: 200 }), "thinning");
    expect(text).toContain("past the proportional limit, 160 MPa");
    expect(text).not.toContain("ΔL/L");
  });
});

describe("the comparison", () => {
  it("lists every material for the modulus shown, and none for a fluid that has none", () => {
    const text = words(results(), "compare");
    for (const name of ["Steel", "Copper", "Aluminium", "Glass", "Water", "Air"]) expect(text).toContain(name);
    expect(text).toContain("Young’s modulus Y, in GPa");
    expect(text.split(" | ").filter((t) => t === "none")).toHaveLength(2);
    expect(words(results({ picked: "water", shown: "bulk" }), "compare")).toContain("none: it flows");
  });
});

describe("Centum", () => {
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);

  it.each(ELASTIC_BULK_ORDER)("%s: words in readable colours, and every line inside the canvas", (id) => {
    const wire = id === "water" || id === "air" ? "aluminium" : id;
    for (const width of [325, 800])
      for (const layer of ["squeeze", "shear", "thinning", "compare"])
        for (const load of [0, 5, 100, 300])
          for (const shown of ["youngs", "bulk"] as const) {
            const rec = render(results({ cube: id, block: id, picked: id, wire, shown, blockSide: 5 }, { pressure: load, shearForce: load, tension: load }), [layer, "labels"], width);
            for (const call of rec.of("fillText")) {
              const [text, x, y] = call.args as [string, number, number];
              expect(TEXT_INKS.has(String(call.fillStyle)), `${text} in ${String(call.fillStyle)}`).toBe(true);
              expect(text).not.toMatch(/_|NaN|undefined/);
              const w = text.length * 6;
              const fits = (x >= 0 && x + w <= width) || (x - w / 2 >= 0 && x + w / 2 <= width) || (x - w >= 0 && x <= width);
              expect(fits, `"${text}" at ${x} of ${width}`).toBe(true);
              expect(y).toBeLessThanOrEqual(390);
            }
            for (const call of [...rec.of("moveTo"), ...rec.of("lineTo")]) {
              const [x, y] = call.args as [number, number];
              expect(x, `${id} ${layer} ${load}`).toBeGreaterThanOrEqual(0);
              expect(x, `${id} ${layer} ${load}`).toBeLessThanOrEqual(width);
              expect(y).toBeGreaterThanOrEqual(0);
              expect(y).toBeLessThanOrEqual(390);
            }
          }
  });

  it("holds the pictures still with reduced motion, fully loaded", () => {
    for (const layer of ["squeeze", "shear", "thinning", "compare"]) {
      expect(render(results({}, { t: 1 }), [layer]).calls).not.toEqual(render(results(), [layer]).calls);
      expect(render(results({}, { t: 1 }), [layer], 800, true).calls).toEqual(render(results(), [layer]).calls);
    }
  });
});
