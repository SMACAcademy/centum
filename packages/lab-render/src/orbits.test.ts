// Ported from Lumen simulation-renderer@83050d8 (orbit.test.ts). Centum: the path flown and no more, the velocity along it,
// the gauge in km/s, the Kepler view with its equal areas and graph; words in readable colours; reduced motion.
import { orbitsModel, type OrbitsParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeOrbitsLayout, ORBITS_SECTOR, orbitsDuration, orbitsKeplerView, orbitsPath, orbitsRenderer, orbitsSector, orbitsView } from "./orbits/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const LAUNCH = ["launch", "gauge", "labels"];
const KEPLER = ["kepler", "law", "labels"];
const results = (over: Partial<OrbitsParams> = {}, t = 0, tk = 0) => orbitsModel.derive({ t, tk }, { ...orbitsModel.defaultParams, ...over });
const render = (r: ReturnType<typeof results>, layers = LAUNCH, width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  const set = new Set(layers);
  orbitsRenderer.draw(rec.ctx, orbitsRenderer.layout(width, [], set, {}), { results: r, trace: null, layers: set, highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return rec;
};
const text = (r: ReturnType<typeof results>, layers = LAUNCH, width = 800) => render(r, layers, width).texts().join(" | ");

describe("the launch view", () => {
  it("says what the launch does", () => {
    expect(text(results())).toContain("An ellipse: once round in 4.8 hours");
    expect(text(results({ launchSpeed: 7.07 }))).toContain("A circle: once round in 118 min");
    expect(text(results({ launchSpeed: 4 }))).toContain("Falls back: hits the ground after 14 min");
    expect(text(results({ launchSpeed: 11 }))).toContain("Escapes: it never comes back");
  });

  it("names the two ends of an ellipse, and of nothing else", () => {
    expect(text(results())).toContain("nearest 8000 km | farthest 20 791 km");
    for (const launchSpeed of [4, 7.07, 11]) expect(text(results({ launchSpeed }))).not.toMatch(/nearest|farthest/);
  });

  it("marks the circular and escape speeds on the gauge in km/s", () => {
    const words = text(results());
    for (const part of ["v = 8.50 km/s", "circle 7.07", "escape 10.00", "falls back", "goes round", "escapes"]) expect(words).toContain(part);
  });

  it("writes nothing without the labels", () => {
    expect(render(results(), ["launch", "gauge"]).texts()).toEqual([]);
  });

  it("draws the path that is flown: to the ground, once round, or outwards only", () => {
    const fall = orbitsPath(results({ launchSpeed: 4 }));
    expect(Math.hypot(...fall[fall.length - 1]!)).toBeCloseTo(6400, 6);
    for (const [x, y] of fall) expect(Math.hypot(x, y)).toBeGreaterThan(6399.999);
    const round = orbitsPath(results());
    expect(round[360]![0]).toBeCloseTo(round[0]![0], 6);
    const gone = orbitsPath(results({ launchSpeed: 11 }));
    expect(gone[0]![0]).toBeCloseTo(8000, 6);
    expect(Math.hypot(...gone[360]!)).toBeCloseTo(64000, 3);
    for (const [, y] of gone) expect(y).toBeGreaterThanOrEqual(0);
  });

  it("puts the satellite on that path at every moment", () => {
    for (const [launchSpeed, times] of [[4, [2, 8]], [6.8, [10, 60]], [8.5, [40, 200]], [11, [10, 60]]] as const) {
      const path = orbitsPath(results({ launchSpeed }));
      for (const t of times) {
        const r = results({ launchSpeed }, t);
        const gap = Math.min(...path.map(([x, y]) => Math.hypot(x - r.x, y - r.y)));
        expect(gap, `${launchSpeed} km/s at ${t} min`).toBeLessThan(250);
      }
    }
  });

  it("fits the whole path in the sky, and keeps still while the satellite moves", () => {
    for (const width of [325, 800]) {
      const { scene } = computeOrbitsLayout(width);
      for (const launchSpeed of [2, 7.07, 8.5, 9.5, 11]) {
        const view = orbitsView(results({ launchSpeed }), scene);
        expect(orbitsView(results({ launchSpeed }, 9), scene)).toEqual(view);
        for (const [x, y] of orbitsPath(results({ launchSpeed }))) {
          expect(view.originX + x * view.scale).toBeGreaterThanOrEqual(scene.x);
          expect(view.originX + x * view.scale).toBeLessThanOrEqual(scene.x + scene.width);
          expect(view.originY - y * view.scale).toBeGreaterThanOrEqual(scene.y);
          expect(view.originY - y * view.scale).toBeLessThanOrEqual(scene.y + scene.height);
        }
      }
    }
  });

  it("gives times a person would say", () => {
    expect([orbitsDuration(93.4), orbitsDuration(285.9), orbitsDuration(14400)]).toEqual(["93 min", "4.8 hours", "10.0 days"]);
  });
});

describe("the Kepler view", () => {
  it("puts the Earth at a focus and says how long each shaded piece takes", () => {
    const words = text(results(), KEPLER);
    for (const part of ["The Earth is at one focus", "nearest", "farthest", "Shaded: equal areas, each swept in 57 min", "T² (h²) against a³ (10²² m³)"]) expect(words).toContain(part);
    const { scene } = computeOrbitsLayout(800, "kepler");
    const view = orbitsKeplerView(results(), scene);
    // The focus is ae from the centre of the ellipse, towards the nearest point.
    expect(view.originX - (scene.x + scene.width / 2)).toBeCloseTo(25600 * 0.6 * view.scale, 9);
  });

  it("shades pieces of equal area wherever they are", () => {
    const area = (points: [number, number][]) => Math.abs(points.reduce((sum, [x, y], i) => sum + (x * points[(i + 1) % points.length]![1] - y * points[(i + 1) % points.length]![0]) / 2, 0));
    const whole = Math.PI * 25600 ** 2 * 0.8;
    for (const from of [-ORBITS_SECTOR / 2, 0.5 - ORBITS_SECTOR / 2, 0.21]) {
      expect(area(orbitsSector(25600, 0.6, from, from + ORBITS_SECTOR)) / whole).toBeCloseTo(ORBITS_SECTOR, 2);
    }
  });

  it("draws the Earth's line beside a heavier planet's", () => {
    expect(text(results({ planetMass: 2 }), KEPLER)).toMatch(/2 × Earth’s mass.*The planet is at one focus.*round the Earth/);
    expect(text(results(), KEPLER)).not.toContain("round the Earth");
  });
});

describe("dragging", () => {
  it("round a closed orbit gives the time, from Kepler's equation", () => {
    for (const launchSpeed of [6.8, 8.5]) {
      const layout = computeOrbitsLayout(800);
      const r = results({ launchSpeed }, 0);
      const view = orbitsView(r, layout.scene);
      for (const t of [0.1, 0.4, 0.8].map((f) => f * r.period)) {
        const there = results({ launchSpeed }, t);
        const hit = orbitsRenderer.pick!(layout, view.originX + there.x * view.scale, view.originY - there.y * view.scale, undefined, r)!;
        expect(hit.writes[0]!.variable).toBe("t");
        expect(hit.writes[0]!.value).toBeCloseTo(t, 6);
      }
    }
  });

  it("works on the Kepler ellipse, on its own clock", () => {
    const layout = computeOrbitsLayout(800, "kepler");
    const view = orbitsKeplerView(results(), layout.scene);
    const there = results({}, 0, 4);
    const hit = orbitsRenderer.pick!(layout, view.originX + there.kx * view.scale, view.originY - there.ky * view.scale, undefined, results())!;
    expect(hit.writes[0]!.variable).toBe("tk");
    expect(hit.writes[0]!.value).toBeCloseTo(4, 6);
  });

  it("does nothing on the planet, or on a path that does not close", () => {
    const layout = computeOrbitsLayout(800);
    const { originX, originY } = orbitsView(results(), layout.scene);
    expect(orbitsRenderer.pick!(layout, originX, originY, undefined, results())).toBeNull();
    for (const launchSpeed of [4, 11]) expect(orbitsRenderer.pick!(layout, 60, 60, undefined, results({ launchSpeed }))).toBeNull();
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const VIEWS: [string, ReturnType<typeof results>, string[]][] = [
    ["ellipse", results({}, 60), LAUNCH],
    ["fall", results({ launchSpeed: 1 }, 3), LAUNCH],
    ["landed", results({ launchSpeed: 4 }, 99), LAUNCH],
    ["circle, low", results({ launchHeight: 200, launchSpeed: 7.79 }), LAUNCH],
    ["escape", results({ launchSpeed: 15 }, 99), LAUNCH],
    ["high and heavy", results({ launchHeight: 36000, launchSpeed: 4.34, planetMass: 1.75 }, 20), LAUNCH],
    ["nearly escaping", results({ launchSpeed: 10 }, 30), LAUNCH],
    ["Kepler", results({}, 0, 3), KEPLER],
    ["Kepler, large and heavy", results({ semiMajor: 45000, eccentricity: 0, planetMass: 2 }, 0, 9), KEPLER],
    ["Kepler, small", results({ semiMajor: 16500 }), KEPLER],
  ];

  it.each(VIEWS)("%s: words in readable colours, inside the canvas on a phone, and the same with reduced motion", (_name, r, layers) => {
    for (const width of [325, 800]) {
      const { height } = orbitsRenderer.layout(width, [], new Set(layers), {});
      const rec = render(r, layers, width);
      expect(rec.texts().length).toBeGreaterThan(5);
      for (const call of rec.of("fillText")) {
        const [words, x, y] = call.args as [string, number, number];
        expect(TEXT_INKS.has(String(call.fillStyle)), `${words} in ${String(call.fillStyle)}`).toBe(true);
        expect(words).not.toContain("_");
        const w = words.length * 6;
        const fits = (x >= 0 && x + w <= width) || (x - w / 2 >= 0 && x + w / 2 <= width) || (x - w >= 0 && x <= width);
        expect(fits, `"${words}" at ${x} of ${width}`).toBe(true);
        expect(y, words).toBeGreaterThanOrEqual(0);
        expect(y, words).toBeLessThanOrEqual(height);
      }
      expect(render(r, layers, width, true).calls).toEqual(rec.calls);
    }
  });
});
