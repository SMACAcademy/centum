// Ported from Lumen simulation-renderer@2fe2ebc (hydrogen.test.ts). Centum: words in theme roles with text contrast,
// a still emission with reduced motion, numbers to the lab spec's significant figures (3 by default: −13.6, −3.40 eV),
// and a series-limit marker the spec can turn off (rulings-2-phy12-12 R2-06, R2-07).
import { hydrogenModel, lineWavelength } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeHydrogenLayout, hydrogenRenderer, levelY, SPECTRUM_NM, wavelengthColor, wavelengthX } from "./hydrogen/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const ALL = ["levels", "series", "transition", "atom", "spectrum", "labels"];
const layout = computeHydrogenLayout(900);
const results = (upper: number, lower: number, species: "H" | "He+" | "Li2+" = "H", t = 0) =>
  hydrogenModel.derive({ upper, lower, t }, { species });

const render = (r = results(3, 2), layers = ALL, at = layout, reducedMotion = false) => {
  const rec = recordingContext();
  hydrogenRenderer.draw(rec.ctx, at, { results: r, trace: null, layers: new Set(layers), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};

describe("hydrogen layout", () => {
  it("puts the atom beside the levels on a desk, and stacks everything on a phone", () => {
    expect(layout.atom.x).toBeGreaterThan(layout.levels.x + layout.levels.width);
    expect(layout.spectrum.y).toBeGreaterThan(layout.levels.y + layout.levels.height);
    const phone = computeHydrogenLayout(375);
    expect(phone.compact).toBe(true);
    expect(phone.atom.y).toBeGreaterThan(phone.levels.y + phone.levels.height);
    expect(phone.spectrum.y).toBeGreaterThan(phone.atom.y + phone.atom.height);
    expect(phone.spectrum.x + phone.spectrum.width).toBeLessThanOrEqual(375);
  });

  it("gives the levels to the whole width when the atom is hidden", () => {
    const bare = computeHydrogenLayout(900, false);
    expect(bare.atom.width).toBe(0);
    expect(bare.levels.width).toBeGreaterThan(layout.levels.width);
  });

  it("stacks the levels in order, crowding towards zero, with n = 1 at the bottom", () => {
    const ys = [1, 2, 3, 4, 5, 6].map((n) => levelY(layout, n));
    expect(ys).toEqual([...ys].sort((a, b) => b - a));
    for (let i = 1; i < 5; i++) expect(ys[i]! - ys[i + 1]!).toBeLessThan(ys[i - 1]! - ys[i]!);
    // Even the most crowded pair stays far enough apart to read and to click.
    expect(ys[4]! - ys[5]!).toBeGreaterThan(10);
    expect(levelY(layout, 1)).toBeLessThan(layout.levels.y + layout.levels.height);
  });

  it("lays wavelengths out on a log scale across the strip", () => {
    expect(wavelengthX(layout, SPECTRUM_NM[0])).toBeCloseTo(layout.spectrum.x, 6);
    expect(wavelengthX(layout, SPECTRUM_NM[1])).toBeCloseTo(layout.spectrum.x + layout.spectrum.width, 6);
    // Equal ratios, equal distances.
    const d1 = wavelengthX(layout, 200) - wavelengthX(layout, 100);
    const d2 = wavelengthX(layout, 2000) - wavelengthX(layout, 1000);
    expect(d1).toBeCloseTo(d2, 6);
  });
});

describe("wavelengthColor", () => {
  it("paints visible light its own colour and labels the invisible with theme colours", () => {
    expect(wavelengthColor(656, fallbackTheme)).toBe("rgb(255, 0, 0)"); // H-α is red
    expect(wavelengthColor(530, fallbackTheme)).toMatch(/^rgb\(\d+, 255, 0\)$/);
    expect(wavelengthColor(450, fallbackTheme)).toMatch(/^rgb\(0, \d+, 255\)$/);
    expect(wavelengthColor(121, fallbackTheme)).toBe(fallbackTheme.curve);
    expect(wavelengthColor(1875, fallbackTheme)).toBe(fallbackTheme.secant);
  });
});

describe("what the hydrogen renderer draws", () => {
  it("names the series, the wavelength and the region", () => {
    const texts = render().texts().join(" ");
    expect(texts).toContain("Balmer series · 656 nm · visible");
    expect(texts).toContain("3 → 2");
    expect(texts).toContain("1.89 eV");
  });

  it("labels every level with its own energy, scaled by Z², to 3 significant figures as the reprint prints them", () => {
    // Centum: the reprint's −13.6/n² eV, read to 3 figures: −13.6, −3.40, −1.51, −0.850 eV (not −13.63 and −3.41).
    const texts = render().texts();
    for (const e of ["−13.6 eV", "−3.40 eV", "−1.51 eV", "−0.850 eV", "−0.544 eV", "−0.378 eV"]) expect(texts).toContain(e);
    expect(texts).not.toContain("−3.41 eV");
    expect(render(results(3, 2, "He+")).texts()).toContain("−54.4 eV");
    expect(render(results(2, 1)).texts()).toContain("10.2 eV");
    expect(render(results(3, 1)).texts()).toContain("12.1 eV");
  });

  it("says when the light is ultraviolet or infrared, and switches to µm for long waves", () => {
    expect(render(results(2, 1)).texts().join(" ")).toContain("Lyman series · 122 nm · ultraviolet");
    expect(render(results(4, 3)).texts().join(" ")).toContain("Paschen series · 1.88 µm · infrared");
  });

  it("is honest about what is and is not to scale", () => {
    const texts = render().texts();
    expect(texts).toContain("levels spaced to be readable, not to scale");
    expect(texts).toContain("orbits to scale: r ∝ n²/Z");
    expect(texts).toContain("r3 is 2.25 × r2");
  });

  it("draws one line per member of the series on the spectrum", () => {
    // Balmer from n = 3…6 is four lines, the current one drawn thickest.
    const rec = render(results(4, 2), ["spectrum"]);
    const widths = rec.calls.filter((c) => c.method === "stroke").length;
    expect(widths).toBeGreaterThanOrEqual(4);
  });

  it("sends the photon off only after the electron has dropped", () => {
    const before = render(results(3, 2, "H", 0.5), ["atom"]).of("lineTo").length;
    const after = render(results(3, 2, "H", 2), ["atom"]).of("lineTo").length;
    expect(before).toBe(0);
    expect(after).toBeGreaterThan(10);
  });

  it("draws nothing it was not asked for", () => {
    expect(render(results(3, 2), []).texts()).toEqual([]);
  });
});

describe("Centum: the lab spec's options", () => {
  const withOptions = (options: Record<string, number | string | boolean>) => hydrogenRenderer.layout(900, [], new Set(ALL), options);

  it("prints energies and wavelengths to the significant figures the spec asks", () => {
    const four = render(results(3, 2), ALL, withOptions({ figures: 4 })).texts();
    expect(four).toContain("−13.60 eV");
    expect(four).toContain("−3.400 eV");
    expect(four).toContain("1.889 eV");
    expect(four.join(" ")).toContain("Balmer series · 656.5 nm · visible");
    // No option, or a nonsense one, gives 3 figures.
    expect(withOptions({}).figures).toBe(3);
    for (const bad of [0, 2.5, 9, "3", true]) expect(withOptions({ figures: bad }).figures, String(bad)).toBe(3);
  });

  it("draws the series limit unless the spec turns it off", () => {
    expect(withOptions({}).seriesLimit).toBe(true);
    const on = render(results(4, 2), ["spectrum", "labels"], withOptions({}));
    expect(on.texts()).toContain("limit");
    const off = render(results(4, 2), ["spectrum", "labels"], withOptions({ seriesLimit: false }));
    expect(off.texts()).not.toContain("limit");
    // Without the marker there is one dashed segment fewer: none at all on the strip.
    expect(off.of("setLineDash").filter((c) => (c.args[0] as number[]).length > 0)).toHaveLength(0);
    expect(on.of("setLineDash").filter((c) => (c.args[0] as number[]).length > 0).length).toBeGreaterThan(0);
    // The lines themselves, and the line's wavelength, are still drawn.
    expect(off.texts().join(" ")).toContain("486 nm");
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const JUMPS: [string, ReturnType<typeof results>][] = [
    ["H-α, visible", results(3, 2)],
    ["Lyman, ultraviolet", results(2, 1)],
    ["Paschen, infrared", results(4, 3)],
    ["He⁺ 4 → 2", results(4, 2, "He+")],
  ];

  it.each(JUMPS)("draws the %s jump's words only in colours readable as text", (_name, r) => {
    const rec = render(r, ALL, computeHydrogenLayout(900));
    expect(rec.texts().length).toBeGreaterThan(0);
    for (const call of rec.of("fillText")) expect(TEXT_INKS.has(String(call.fillStyle)), `${String(call.args[0])} in ${String(call.fillStyle)}`).toBe(true);
  });

  // The emission cycle only shows the jump happening; no readout depends on the clock but where the electron is drawn.
  it("draws one still, with the photon leaving, at every moment of the cycle with reduced motion", () => {
    const at = (t: number) => render(results(3, 2, "H", t), ALL, layout, true).calls;
    const still = at(0);
    for (const t of [0.5, 1.2, 2, 2.9]) expect(at(t)).toEqual(still);
    expect(render(results(3, 2, "H", 0.5), ["atom"], layout, true).of("lineTo").length).toBeGreaterThan(10);
  });
});

describe("hydrogenRenderer.pick", () => {
  const r = results(3, 2);
  const x = layout.levels.x + layout.levels.width / 2;

  it("grabs the nearer end of the jump and moves it to the nearest level", () => {
    const hit = hydrogenRenderer.pick!(layout, x, levelY(layout, 3) + 2, undefined, r);
    expect(hit).toMatchObject({ region: "upper", writes: [{ variable: "upper", value: 3 }] });
    const drag = hydrogenRenderer.pick!(layout, x, levelY(layout, 5), "upper", r);
    expect(drag!.writes[0]).toEqual({ variable: "upper", value: 5 });
    const low = hydrogenRenderer.pick!(layout, x, levelY(layout, 1) - 3, undefined, r);
    expect(low).toMatchObject({ region: "lower", writes: [{ variable: "lower", value: 1 }] });
  });

  it("picks the series line nearest a click on the spectrum", () => {
    const y = layout.spectrum.y + layout.spectrum.height / 2;
    const hit = hydrogenRenderer.pick!(layout, wavelengthX(layout, lineWavelength(5, 2)) + 1, y, undefined, r);
    expect(hit).toMatchObject({ region: "spectrum", writes: [{ variable: "upper", value: 5 }] });
  });

  it("ignores clicks on the atom", () => {
    expect(hydrogenRenderer.pick!(layout, layout.atom.x + layout.atom.width / 2, layout.atom.y + 40, undefined, r)).toBeNull();
  });
});
