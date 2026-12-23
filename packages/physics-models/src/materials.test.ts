// Ported from Lumen physics-engine@83050d8 (materials.test.ts). Centum: the five parts of the curve, work against energy
// stored, the permanent set, and loads that reach every breaking point.
import { describe, expect, it } from "vitest";
import { ELASTIC_WIRE_ORDER, ELASTIC_WIRES } from "./elastic-constants";
import {
  MATERIALS_LIMITS,
  MATERIALS_REGION,
  materialsArea,
  materialsCurve,
  materialsModel as model,
  type MaterialsParams,
  materialsPermanentStrain,
  materialsStoredDensity,
  materialsStrain,
  materialsWorkDensity,
  materialsYieldStrain,
} from "./materials";

const P = model.defaultParams;
const derive = (load: number, over: Partial<MaterialsParams> = {}) => model.derive({ load }, { ...P, ...over });

describe("a steel wire, 2 m long and 1 mm thick, under 80 N", () => {
  it("has the stress, strain, extension and energy a hand calculation gives", () => {
    const r = derive(80);
    // A = π(0.5 mm)² = 0.7854 mm²; σ = 80/A = 101.9 MPa; ε = σ/200 GPa; ΔL = 2 m × ε; U = ½FΔL.
    expect(r.area).toBeCloseTo(0.7854, 4);
    expect(r.stress).toBeCloseTo(101.86, 2);
    expect(r.strain).toBeCloseTo(5.093e-4, 7);
    expect(r.extension).toBeCloseTo(1.0186, 4);
    expect(r.energyStored).toBeCloseTo(0.5 * 80 * 1.0186e-3, 6);
    expect(r.work).toBeCloseTo(r.energyStored, 12);
    expect(r.energyDensity).toBeCloseTo(0.5 * 101.86e3 * 5.093e-4, 2);
    expect(r.loadMass).toBeCloseTo(80 / 9.8, 12);
    expect(r).toMatchObject({ region: MATERIALS_REGION.proportional, permanentPercent: 0, whole: 3 });
  });

  it("is the first picture of the lab", () => {
    expect(model.initialize(P)).toEqual({ load: 80 });
  });

  it("stretches as FL/AY: half as much at half the length, a quarter as much at twice the diameter", () => {
    expect(derive(20, { length: 1 }).extension).toBeCloseTo(derive(20).extension / 2, 12);
    expect(derive(20, { diameter: 1 }).extension).toBeCloseTo(derive(20, { diameter: 0.5 }).extension / 4, 12);
  });
});

describe("the curve", () => {
  it.each(ELASTIC_WIRE_ORDER)("%s: rises without a jump, and stress ÷ strain is Y up to the proportional limit", (id) => {
    const m = ELASTIC_WIRES[id];
    let last = 0;
    for (let i = 1; i <= 2000; i++) {
      const e = materialsStrain(m, (m.ultimate * i) / 2000);
      expect(e).toBeGreaterThan(last);
      last = e;
    }
    expect(last).toBeCloseTo(m.ultimateStrain, 12);
    for (const s of [m.proportional, m.yieldStress]) expect(materialsStrain(m, s * (1 + 1e-9))).toBeCloseTo(materialsStrain(m, s), 6);
    expect(m.proportional / materialsStrain(m, m.proportional)).toBeCloseTo(m.youngs, -3);
    expect(materialsStrain(m, m.yieldStress)).toBeCloseTo(materialsYieldStrain(m), 12);
  });

  it.each(ELASTIC_WIRE_ORDER)("%s: the work is the area under it, summed strip by strip", (id) => {
    const m = ELASTIC_WIRES[id];
    for (const top of [0.5, 0.9, 1].flatMap((k) => [k * m.yieldStress, m.yieldStress + k * (m.ultimate - m.yieldStress)])) {
      let area = 0;
      let [e0, s0] = [0, 0];
      const n = 40000;
      for (let i = 1; i <= n; i++) {
        // Finer steps near the top, where the curve is flat.
        const s = top * (1 - (1 - i / n) ** 2);
        const e = materialsStrain(m, s);
        area += ((s + s0) / 2) * (e - e0);
        [e0, s0] = [e, s];
      }
      expect(materialsWorkDensity(m, top) / area).toBeCloseTo(1, 4);
    }
  });

  it("draws the same curve as it calculates, and goes on to fracture", () => {
    const m = ELASTIC_WIRES.steel;
    const points = materialsCurve(m);
    for (const [e, s] of points.filter(([x]) => x <= m.ultimateStrain)) expect(materialsStrain(m, s)).toBeCloseTo(e, 6);
    expect(points.at(-1)![0]).toBeCloseTo(m.fractureStrain, 12);
    expect(points.at(-1)![1]).toBeCloseTo(m.fractureStress, 3);
  });
});

describe("past the yield point", () => {
  it("gives back only part of the work, and stays longer", () => {
    const r = derive(270);
    expect(r.region).toBe(MATERIALS_REGION.plastic);
    expect(r.energyStored).toBeLessThan(r.work / 10);
    expect(r.permanentPercent).toBeGreaterThan(1);
    expect(r.permanentPercent).toBeLessThan(r.strainPercent);
    expect(r.ratioNow).toBeLessThan(r.youngs);
  });

  it("begins from nothing: no jump in the permanent set or the stored energy at the yield point", () => {
    const m = ELASTIC_WIRES.copper;
    expect(materialsPermanentStrain(m, m.yieldStress * (1 + 1e-9))).toBeCloseTo(0, 6);
    expect(materialsStoredDensity(m, m.yieldStress * (1 + 1e-9)) / materialsStoredDensity(m, m.yieldStress)).toBeCloseTo(1, 6);
  });

  it("names the four parts of the loading at 1 mm: 157, 196 and 314 N for steel", () => {
    const r = derive(0);
    expect([r.proportionalLoad, r.yieldLoad, r.breakingLoad].map((v) => Math.round(v))).toEqual([157, 196, 314]);
    expect([157, 158, 196, 197, 314, 315].map((load) => derive(load).region)).toEqual([0, 1, 1, 2, 2, 3]);
  });

  it("breaks glass with no plastic part", () => {
    const r = derive(39, { material: "glass" });
    expect(r).toMatchObject({ region: 0, ductile: 0, permanentPercent: 0 });
    expect(derive(40, { material: "glass" }).broken).toBe(1);
  });
});

describe("controls", () => {
  it("can load every wire it offers to breaking", () => {
    for (const id of ELASTIC_WIRE_ORDER) expect(ELASTIC_WIRES[id].ultimate * materialsArea(MATERIALS_LIMITS.diameter[1])).toBeLessThan(MATERIALS_LIMITS.load[1]);
  });

  it("plays up to the break and stops there", () => {
    let state = { load: 0 };
    for (let i = 0; i < 200; i++) state = model.advance(state, 0.1, P);
    expect(derive(state.load).broken).toBe(1);
    expect(state.load).toBeLessThan(325);
    expect(model.advance({ load: 600 }, 0.1, P).load).toBe(600);
  });

  it("steps in whole newtons and keeps to the slider", () => {
    expect(model.step({ load: 80 }, P, 1).load).toBe(96);
    expect(model.step({ load: 3 }, P, -1).load).toBe(0);
    expect(model.setVariable({ load: 0 }, "load", 9999, P).load).toBe(750);
  });

  it("numbers every output at both ends of every slider", () => {
    for (const material of ELASTIC_WIRE_ORDER)
      for (const load of [0, 80, 750]) {
        const r = derive(load, { material });
        for (const key of model.outputs) expect(Number.isFinite(r[key]), `${material} ${load} ${key}`).toBe(true);
      }
  });
});
