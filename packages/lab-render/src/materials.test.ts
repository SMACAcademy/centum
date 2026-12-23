// Ported from Lumen simulation-renderer@83050d8 (materials.test.ts). Centum: a stretch that grows with the load, the graph of
// load against extension, five curves under one stress, words in readable colours inside the canvas on a phone.
import { ELASTIC_WIRE_ORDER, ELASTIC_WIRES, materialsModel, type MaterialsParams } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { elasticFactor, materialsFigures, materialsLoadPlane, materialsMagnification, materialsRenderer } from "./materials/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const WIRE = ["wire", "graph", "labels"];
const CURVES = ["curves", "labels"];
const results = (load = 80, over: Partial<MaterialsParams> = {}) => materialsModel.derive({ load }, { ...materialsModel.defaultParams, ...over });
const layoutOf = (layers: string[], width: number) => materialsRenderer.layout(width, [], new Set(layers), {});
const render = (r: ReturnType<typeof results>, layers = WIRE, width = 800) => {
  const rec = recordingContext();
  materialsRenderer.draw(rec.ctx, layoutOf(layers, width), { results: r, trace: null, layers: new Set(layers), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [] });
  return rec;
};
const words = (r: ReturnType<typeof results>, layers = WIRE, width = 800) => render(r, layers, width).texts().join(" | ");

describe("magnification", () => {
  it("is 1, 2 or 5 times a power of ten, and never draws more than it may", () => {
    expect([elasticFactor(0.001, 0.5), elasticFactor(0.0016, 0.4), elasticFactor(0.3, 0.4), elasticFactor(2, 0.4), elasticFactor(0, 1)]).toEqual([500, 200, 1, 1, 1]);
    for (const id of ELASTIC_WIRE_ORDER) expect(materialsMagnification(ELASTIC_WIRES[id])).toBeGreaterThanOrEqual(10);
  });

  it("is said on the scene, and is the same at every elastic load, so the load hangs lower as it grows", () => {
    const boxTop = (load: number) => (render(results(load), ["wire"]).of("fillRect")[0]!.args as number[])[1]!;
    for (const load of [10, 80, 150, 190]) expect(words(results(load))).toContain("Stretch drawn 200 times too large");
    expect(boxTop(80)).toBeGreaterThan(boxTop(10));
    expect(boxTop(150)).toBeGreaterThan(boxTop(80));
    expect(boxTop(190)).toBeGreaterThan(boxTop(150));
    expect(words(results(270))).toContain("Stretch drawn at true scale");
  });

  it("writes three figures", () => {
    expect([1.0186, 0.040744, 25.94, 118.2, 0].map(materialsFigures)).toEqual(["1.02", "0.0407", "25.9", "118", "0"]);
  });
});

describe("the wire", () => {
  it("gives the load, the extension and the work", () => {
    const text = words(results());
    expect(text).toContain("A 2.0 m steel wire, 1.0 mm thick");
    expect(text).toContain("F = 80 N");
    expect(text).toContain("ΔL = 1.02 mm");
    expect(text).toContain("shaded area = work done = 0.0407 J");
    expect(text).toContain("elastic and proportional");
  });

  it("names what the wire is doing", () => {
    expect(words(results(180))).toContain("elastic, but not proportional");
    expect(words(results(270))).toContain("plastic: it stays longer");
    expect(words(results(330))).toContain("The wire has broken");
    expect(words(results(330))).not.toContain("ΔL =");
  });

  it("pulls up on the load as hard as the load pulls down", () => {
    const heads = render(results(), ["wire"]).of("lineTo").map((c) => c.args as [number, number]);
    expect(heads.length).toBeGreaterThan(8);
    expect(words(results(), ["wire"])).toContain("pull of wire");
    expect(words(results(330), ["wire"])).not.toContain("pull of wire");
  });

  it("writes no numbers without the labels", () => {
    expect(words(results(), ["wire", "graph"])).not.toMatch(/80 N|1\.02|0\.0407/);
  });
});

describe("the curves", () => {
  it("shows all five materials under one stress, with the points of the one picked", () => {
    const text = words(results(), CURVES);
    expect(text).toContain("Five wires with the same stress: 101.9 MPa");
    for (const id of ELASTIC_WIRE_ORDER) expect(text).toContain(id);
    for (const letter of ["A", "B", "D", "E"]) expect(text.split(" | ")).toContain(letter);
    expect(text).toContain("Steel: strain 0.0509%, elastic");
  });

  it("says a brittle material and a broken one", () => {
    expect(words(results(20, { material: "glass" }), CURVES)).toContain("Glass is brittle");
    expect(words(results(80, { material: "nylon" }), CURVES)).toContain("Nylon: broken, at 75 MPa");
  });
});

describe("dragging on a graph", () => {
  it("hangs on the load at that height, in whole newtons, within the slider", () => {
    const r = results();
    const layout = layoutOf(WIRE, 800);
    const plane = materialsLoadPlane(layout, r);
    const [x, y] = plane.toPx(1, 120);
    expect(materialsRenderer.pick!(layout, x, y, undefined, r)).toEqual({ writes: [{ variable: "load", value: 120 }], region: "load", press: "sweep" });
    expect(materialsRenderer.pick!(layout, x, 9999, "load", r)!.writes[0]!.value).toBe(0);
    expect(materialsRenderer.pick!(layout, 5, 5, undefined, r)).toBeNull();
  });

  it("reads a stress on either set of curves", () => {
    const r = results();
    const layout = layoutOf(CURVES, 800);
    // Half way up the first graph is 150 MPa: 150 × 0.7854 = 118 N.
    expect(materialsRenderer.pick!(layout, layout.chart.x + 20, layout.chart.y + layout.chart.height / 2, undefined, r)!.writes[0]!.value).toBe(118);
    expect(materialsRenderer.pick!(layout, layout.whole.x + 20, layout.whole.y + layout.whole.height / 2, undefined, r)!.writes[0]!.value).toBe(196);
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const loads = [0, 1, 30, 80, 180, 270, 750];
  it.each(ELASTIC_WIRE_ORDER)("%s: words in readable colours and everything inside the canvas, at every load", (material) => {
    for (const layers of [WIRE, CURVES])
      for (const width of [325, 800])
        for (const load of loads)
          for (const over of [{ length: 1, diameter: 1.5 }, { length: 3, diameter: 0.5 }]) {
            const { height } = layoutOf(layers, width);
            const rec = render(results(load, { material, ...over }), layers, width);
            for (const call of rec.of("fillText")) {
              const [text, x, y] = call.args as [string, number, number];
              expect(TEXT_INKS.has(String(call.fillStyle)), `${text} in ${String(call.fillStyle)}`).toBe(true);
              expect(text).not.toMatch(/_|NaN|undefined/);
              const w = text.length * 6;
              const fits = (x >= 0 && x + w <= width) || (x - w / 2 >= 0 && x + w / 2 <= width) || (x - w >= 0 && x <= width);
              expect(fits, `"${text}" at ${x} of ${width}`).toBe(true);
              expect(y, text).toBeGreaterThanOrEqual(0);
              expect(y, text).toBeLessThanOrEqual(height);
            }
            for (const [x, y, w, h] of rec.of("fillRect").map((c) => c.args as [number, number, number, number])) {
              expect(x + w).toBeLessThanOrEqual(width);
              expect(y + h, `${material} ${load}`).toBeLessThanOrEqual(height);
            }
          }
  });

  it("keeps the hanging load clear of the note below it", () => {
    for (const material of ELASTIC_WIRE_ORDER)
      for (const width of [325, 800])
        for (let load = 0; load <= 750; load += 5) {
          const { scene } = layoutOf(WIRE, width);
          const [, y, , h] = render(results(load, { material, length: 3 }), ["wire"], width).of("fillRect")[0]!.args as number[];
          expect(y! + h!, `${material} ${load} N at ${width}`).toBeLessThanOrEqual(scene.y + scene.height - 14);
        }
  });
});
