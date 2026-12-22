// Ported from Lumen simulation-renderer@83050d8 (rotation.test.ts). Centum: the force on the body, at an angle and turning with
// it; the sense of the turn; the body to scale; words in readable colours; reduced motion.
import { rotationModel } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { computeRotationLayout, rotationRenderer } from "./rotation/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const layout = computeRotationLayout(900);
const results = (state: { theta?: number; omega: number }, over: Partial<typeof rotationModel.defaultParams> = {}) =>
  rotationModel.derive({ theta: state.theta ?? 0, omega: state.omega, time: 0 }, { ...rotationModel.defaultParams, ...over });

/** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
const ALL = ["body", "axle", "marker", "force", "spin", "compare", "labels"];

const render = (state: Parameters<typeof results>[0], over = {}, layers: string[] = ALL, reducedMotion = false) => {
  const rec = recordingContext();
  rotationRenderer.draw(rec.ctx, layout, {
    results: results(state, over),
    trace: null,
    layers: new Set(layers),
    highlight: null,
    theme: fallbackTheme,
    angleUnit: "deg",
    graphs: [],
    reducedMotion,
  });
  return rec;
};

describe("rotation layout", () => {
  it("gives the wheel the whole box when the comparison is not shown", () => {
    const without = computeRotationLayout(900, false);
    expect(without.bars.height).toBe(0);
    expect(without.scene.width).toBeGreaterThan(computeRotationLayout(900, true).scene.width);
    // On a phone, where the comparison would sit below, the saving is the whole strip.
    expect(computeRotationLayout(400, false).height).toBeLessThan(computeRotationLayout(400, true).height - 100);
  });

  it("puts the comparison beside the wheel when there is room, below it when there is not", () => {
    expect(layout.bars.x).toBeGreaterThan(layout.scene.x + layout.scene.width);
    const narrow = computeRotationLayout(400);
    expect(narrow.compact).toBe(true);
    expect(narrow.bars.y).toBeGreaterThan(narrow.scene.y + narrow.scene.height);
  });
});

describe("what the rotation renderer draws", () => {
  it("reports the model's own torque, inertia and acceleration", () => {
    const texts = render({ omega: 0 }).texts();
    expect(texts).toEqual(expect.arrayContaining(["F = 5.0 N", "r = 0.40 m", "τ = 2.00 N m", "I = 0.500 kg m²", "α = 4.00 rad/s²"]));
    expect(render({ omega: 0 }, { forceAngle: Math.PI / 6 }).texts()).toEqual(expect.arrayContaining(["r sin φ = 0.20 m", "τ = 1.00 N m"]));
  });

  /** The force's arrow: the first filled head after the arm, as (tail, tip). */
  const forceArrow = (theta: number, over = {}) => {
    const rec = render({ theta, omega: 0 }, over, ["force"]);
    const head = rec.of("moveTo").at(-1)!.args as [number, number];
    const arm = rec.of("lineTo")[0]!.args as [number, number];
    return { arm, head };
  };

  it("an upward force on the right turns the body anticlockwise, and the force goes round with it", () => {
    const rest = forceArrow(0);
    expect(rest.head[1]).toBeLessThan(rest.arm[1] - 10); // up the screen
    expect(rest.head[0]).toBeCloseTo(rest.arm[0], 6);
    expect(rotationModel.derive({ theta: 0, omega: 0, time: 0 }, rotationModel.defaultParams).alpha).toBeGreaterThan(0);
    // A quarter turn on (positive, anticlockwise) the point pushed is above the axle and the push is to the left.
    const quarter = forceArrow(Math.PI / 2);
    expect(quarter.arm[1]).toBeLessThan(rest.arm[1] - 10);
    expect(quarter.head[0]).toBeLessThan(quarter.arm[0] - 10);
    // The body is drawn turned the same way: anticlockwise is a negative canvas rotation.
    expect(render({ theta: 0.3, omega: 0 }, {}, ["body"]).of("rotate")[0]!.args[0]).toBeCloseTo(-0.3, 12);
  });

  it("a slanted force shows its line and its lever arm; one at right angles needs neither", () => {
    expect(render({ omega: 0 }, { forceAngle: Math.PI / 4 }, ["force"]).of("stroke").length).toBe(render({ omega: 0 }, {}, ["force"]).of("stroke").length + 2);
  });

  it("draws a bigger body bigger", () => {
    const size = (radius: number) => Math.max(...render({ omega: 0 }, { radius }, ["body"]).of("arc").map((c) => c.args[2] as number));
    expect(size(1)).toBeCloseTo(2 * size(0.5), 6);
  });

  it("draws a hollow ring and a solid disc differently", () => {
    // A ring is stroked as an arc with no fill; a disc is filled.
    const ring = render({ omega: 0 }, { shape: "ring" }, ["body"]);
    const disc = render({ omega: 0 }, { shape: "disc" }, ["body"]);
    expect(disc.of("fill").length).toBeGreaterThan(ring.of("fill").length);
    expect(ring.of("stroke").length).toBeGreaterThan(1); // the hoop and its light spokes
  });

  it("a rod is drawn as a bar rather than a circle", () => {
    expect(render({ omega: 0 }, { shape: "rod" }, ["body"]).of("roundRect").length).toBe(1);
    expect(render({ omega: 0 }, { shape: "disc" }, ["body"]).of("roundRect")).toEqual([]);
  });

  it("draws the spin arc only when it is turning, on the side the marker is going to", () => {
    const arcs = (omega: number) => render({ omega }, {}, ["spin"]).of("arc");
    expect(arcs(0)).toEqual([]);
    // The marker starts at the left (canvas angle π); anticlockwise takes it down the screen, to smaller canvas angles… and clockwise up.
    const [, , , a1, a2] = arcs(6)[0]!.args as number[];
    expect(a2).toBeCloseTo(Math.PI, 9);
    expect(a1).toBeLessThan(Math.PI);
    const [, , , c1] = arcs(-6)[0]!.args as number[];
    expect(c1).toBeCloseTo(Math.PI, 9);
  });

  it("says when the spin is held at the lab's top speed", () => {
    expect(render({ omega: 40 }).texts()).toContain("held at the lab’s top speed");
    expect(render({ omega: 12 }).texts()).not.toContain("held at the lab’s top speed");
  });

  it("compares all five shapes, highlighting the current one", () => {
    const texts = render({ omega: 0 }, { shape: "ring" }, ["compare", "labels"]).texts();
    for (const name of ["rod", "sphere", "disc", "shell", "ring"]) expect(texts).toContain(name);
    expect(texts).toContain("I in kg m², same mass and radius");
  });

  it("draws nothing of a layer that is switched off", () => {
    expect(render({ omega: 4 }, {}, ["axle"]).texts()).toEqual([]);
  });

  it.each(["disc", "ring", "rod", "sphere", "shell"] as const)("writes the %s's words only in colours readable as text, and the same with reduced motion", (shape) => {
    const rec = render({ theta: 1, omega: 5 }, { shape, forceAngle: 1 });
    for (const call of rec.of("fillText")) expect(TEXT_INKS.has(String(call.fillStyle)), `${String(call.args[0])} in ${String(call.fillStyle)}`).toBe(true);
    expect(render({ theta: 1, omega: 5 }, { shape, forceAngle: 1 }, ALL, true).calls).toEqual(rec.calls);
  });

  it("keeps the largest body and its spin arc on a phone's canvas", () => {
    const rec = recordingContext();
    const narrow = computeRotationLayout(325, false);
    rotationRenderer.draw(rec.ctx, narrow, { results: results({ omega: 9 }, { radius: 1 }), trace: null, layers: new Set(ALL.filter((l) => l !== "compare")), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [] });
    for (const call of rec.of("arc")) {
      const [x, y, r] = call.args as [number, number, number];
      if (x === 0 || r < 20) continue;
      expect(x - r).toBeGreaterThanOrEqual(0);
      expect(x + r).toBeLessThanOrEqual(325);
      expect(y - r).toBeGreaterThanOrEqual(0);
      expect(y + r).toBeLessThanOrEqual(narrow.height);
    }
  });
});

describe("picking", () => {
  it("dragging the wheel turns it and stops the spin", () => {
    const { scene } = layout;
    const cx = scene.x + scene.width * 0.62;
    const cy = scene.y + scene.height * 0.5;
    const hit = rotationRenderer.pick!(layout, cx + 25, cy - 25, undefined, results({ omega: 5 }));
    expect(hit?.region).toBe("wheel");
    expect(hit?.writes.map((w) => w.variable)).toEqual(["theta", "omega"]);
    expect(hit?.writes[1]!.value).toBe(0);
    // Up and to the right of the axle is an eighth of a turn anticlockwise.
    expect(hit?.writes[0]!.value).toBeCloseTo(Math.PI / 4, 2);
  });

  it("finds nothing away from the wheel", () => {
    expect(rotationRenderer.pick!(layout, layout.bars.x + 30, layout.bars.y + 30, undefined, results({ omega: 0 }))).toBeNull();
  });
});
