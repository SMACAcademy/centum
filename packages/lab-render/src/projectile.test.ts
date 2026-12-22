// Ported from Lumen simulation-renderer@83050d8 (projectile.test.ts). Centum: words in theme roles with text contrast,
// and the two new layers (componentsAlong, rangeGraph).
import { projectileModel } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeProjectileLayout, projectileRenderer } from "./projectile/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const deg = (d: number) => (d * Math.PI) / 180;
const layout = computeProjectileLayout(900);
const results = (t: number, over: Partial<typeof projectileModel.defaultParams> = {}) =>
  projectileModel.derive({ t }, { ...projectileModel.defaultParams, ...over });

const ALL = ["ground", "path", "projectile", "ghosts", "shadows", "velocity", "components", "apex", "range", "labels"];

const render = (t: number, layers: string[] = ALL, over: Partial<typeof projectileModel.defaultParams> = {}) => {
  const rec = recordingContext();
  projectileRenderer.draw(rec.ctx, layout, {
    results: results(t, over),
    trace: null,
    layers: new Set(layers),
    highlight: null,
    theme: fallbackTheme,
    angleUnit: "deg",
    graphs: [],
  });
  return rec;
};

describe("projectile layout", () => {
  it("gives the field a sensible shape at any width", () => {
    expect(layout.field.width).toBeGreaterThan(700);
    expect(layout.height).toBeGreaterThan(layout.field.y + layout.field.height);
    const narrow = computeProjectileLayout(360);
    expect(narrow.compact).toBe(true);
    expect(narrow.field.height).toBeGreaterThan(150);
  });
});

describe("what the projectile renderer draws", () => {
  it("reports the flight from the model's own numbers", () => {
    const texts = render(0.6, ALL, { u: 20, angle: deg(45), g: 10 }).texts();
    expect(texts).toContain("u = 20.0 m/s at 45°");
    expect(texts).toContain("t = 0.60 s");
    expect(texts).toContain("range = 40.0 m"); // u² sin2θ / g
    expect(texts).toContain("max height = 10.0 m");
  });

  it("leaves one ghost per strobe interval, and none ahead of the projectile", () => {
    const ghosts = (t: number) => render(t, ["ghosts"], { strobe: 0.2 }).of("arc").length;
    expect(ghosts(0)).toBe(1);
    expect(ghosts(0.85)).toBe(5); // 0, 0.2, 0.4, 0.6, 0.8
  });

  it("draws the flown part of the path solid and the rest dashed", () => {
    const dashes = render(0.8, ["path"]).of("setLineDash").map((c) => c.args[0]);
    expect(dashes).toContainEqual([5, 5]); // the flight still to come
    expect(dashes).toContainEqual([]); // the part already flown
    // Before launch there is nothing flown yet, so only the dashed preview.
    expect(render(0, ["path"]).of("setLineDash").map((c) => c.args[0])).toEqual([[5, 5]]);
  });

  it("shows the velocity split into components only when asked", () => {
    const withComponents = render(0.5, ["projectile", "velocity", "components"]).of("moveTo").length;
    const whole = render(0.5, ["projectile", "velocity"]).of("moveTo").length;
    expect(withComponents).toBeGreaterThan(whole);
  });

  it("draws nothing of a layer that is switched off", () => {
    expect(render(0.5, ["ground"]).of("arc")).toEqual([]);
    expect(render(0.5, ["ground"]).texts()).toEqual([]);
  });
});

describe("picking", () => {
  it("dragging the field finds the moment the projectile was there", () => {
    const r = results(0);
    const mid = { x: layout.field.x + layout.field.width * 0.5, y: layout.field.y + layout.field.height * 0.5 };
    const hit = projectileRenderer.pick!(layout, mid.x, mid.y, undefined, r);
    expect(hit?.region).toBe("field");
    expect(hit?.writes[0]!.variable).toBe("t");
    const t = hit!.writes[0]!.value;
    expect(t).toBeGreaterThan(0);
    expect(t).toBeLessThanOrEqual(results(0).timeOfFlight + 1e-9);
  });

  it("finds nothing outside the field", () => {
    expect(projectileRenderer.pick!(layout, 4, layout.height - 2, undefined, results(0))).toBeNull();
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const GRAPHED = [...ALL, "componentsAlong", "rangeGraph"];
  const drawn = (layers: string[], over: Partial<typeof projectileModel.defaultParams> = {}, t = 0.8, width = 900) => {
    const rec = recordingContext();
    const set = new Set(layers);
    projectileRenderer.draw(rec.ctx, projectileRenderer.layout(width, [], set, {}), { results: results(t, over), trace: null, layers: set, highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [] });
    return rec;
  };

  it.each([
    ["the whole flight", ALL],
    ["the components along the path and the range graph", GRAPHED],
  ])("draws %s with words only in colours readable as text", (_name, layers) => {
    const rec = drawn(layers);
    expect(rec.texts().length).toBeGreaterThan(0);
    for (const call of rec.of("fillText")) expect(TEXT_INKS.has(String(call.fillStyle)), `${String(call.args[0])} in ${String(call.fillStyle)}`).toBe(true);
  });

  it("makes room for the range graph below the field only when it is shown", () => {
    const plain = computeProjectileLayout(900);
    const graphed = computeProjectileLayout(900, new Set(["rangeGraph"]));
    expect(plain.graph).toBeNull();
    expect(graphed.graph!.y).toBeGreaterThan(graphed.field.y + graphed.field.height);
    expect(graphed.height).toBeGreaterThan(graphed.graph!.y + graphed.graph!.height);
    const phone = computeProjectileLayout(360, new Set(["rangeGraph"]));
    expect(phone.graph!.x + phone.graph!.width).toBeLessThanOrEqual(360);
  });

  it("reads this launch's range and greatest height off the graph", () => {
    const texts = drawn(["rangeGraph", "labels"], { u: 20, angle: deg(30), g: 10 }).texts();
    expect(texts).toContain("at 30°: R = 34.6 m, H = 5.0 m"); // u² sin 2θ / g, (u sin θ)² / 2g
  });

  it("draws vₓ and v_y at every ghost with componentsAlong", () => {
    const count = (layers: string[]) => drawn(layers, { strobe: 0.2 }).of("moveTo").length;
    expect(count(["ghosts", "componentsAlong"])).toBeGreaterThan(count(["ghosts"]));
  });
});
