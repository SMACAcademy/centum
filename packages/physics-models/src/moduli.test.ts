// Ported from Lumen physics-engine@83050d8 (moduli.test.ts). Centum: views that do not move each other, k = 1/B for air too,
// the limits of Hooke's and Boyle's laws, the depth of water, the comparison, and one table of materials for both labs.
import { describe, expect, it } from "vitest";
import { ELASTIC_BULK_ORDER, ELASTIC_BULKS, ELASTIC_WIRES } from "./elastic-constants";
import { materialsModel } from "./materials";
import { moduliModel as model, type ModuliParams, type ModuliState } from "./moduli";

const P = model.defaultParams;
const S = model.initialize(P);
const derive = (state: Partial<ModuliState> = {}, over: Partial<ModuliParams> = {}) => model.derive({ ...S, ...state }, { ...P, ...over });

describe("the squeeze", () => {
  it("takes 1.5% off water under 33 MPa, which is 3.4 km of water", () => {
    const r = derive();
    expect(r.volumePercent).toBeCloseTo(1.5, 12);
    expect(r.volumeDecrease).toBeCloseTo(15, 10);
    expect(r.newVolume).toBeCloseTo(985, 9);
    expect(r.depth).toBeCloseTo(33e6 / 9800, 9);
    expect(r.compressibility).toBeCloseTo(4.545e-10, 13);
  });

  it("barely changes steel: 0.0625% at 100 MPa", () => {
    expect(derive({ pressure: 100 }, { cube: "steel" }).volumePercent).toBeCloseTo(0.0625, 12);
  });

  it("halves air with one more atmosphere, and its B and k follow its pressure", () => {
    const r = derive({ pressure: 0.1 }, { cube: "air" });
    expect(r.volumePercent).toBeCloseTo(50, 10);
    expect(r.bulkNow).toBeCloseTo(2e-4, 15);
    expect(r.compressibility * r.bulkNow * 1e9).toBeCloseTo(1, 12);
    expect((0.1e6 / r.volumeStrain) / 1e9).toBeCloseTo(r.bulkNow, 12);
  });

  it("says when air is past Boyle's law", () => {
    expect(derive({ pressure: 10 }, { cube: "air" }).beyondBoyle).toBe(0);
    expect(derive({ pressure: 10.1 }, { cube: "air" }).beyondBoyle).toBe(1);
    expect(derive({ pressure: 100 }).beyondBoyle).toBe(0);
  });
});

describe("the shear", () => {
  it("slides a 10 cm copper cube 10 µm under 42 kN", () => {
    const r = derive();
    expect(r.shearStress).toBeCloseTo(4.2, 12);
    expect(r.shearStrain).toBeCloseTo(1e-4, 15);
    expect(r.slide).toBeCloseTo(10, 10);
  });

  it("slides a cube of twice the side half as far: Δx = F/GL", () => {
    expect(derive({}, { blockSide: 20 }).slide).toBeCloseTo(5, 10);
  });

  it("has a fluid flow", () => {
    expect(derive({}, { block: "water" })).toMatchObject({ flows: 1, shearModulus: 0, shearStrain: 0 });
  });
});

describe("the thinning", () => {
  it("makes a 1 mm steel wire 0.203 µm thinner under 110 N", () => {
    const r = derive();
    expect(r.wireStress).toBeCloseTo(140.06, 2);
    expect(r.longStrain).toBeCloseTo(7.003e-4, 7);
    expect(r.wireExtension).toBeCloseTo(1.4006, 4);
    expect(r.thinner).toBeCloseTo(0.2031, 4);
    expect(r.lateralStrain / r.longStrain).toBeCloseTo(0.29, 12);
  });

  it("adds volume as ε(1 − 2σ), checked against the new length and thickness", () => {
    const r = derive();
    expect((1 + r.longStrain) * (1 - r.lateralStrain) ** 2 - 1).toBeCloseTo(r.wireVolumeStrain, 6);
  });

  it("stops at the proportional limit, 157 N for this wire", () => {
    expect(derive({ tension: 157 }).overLimit).toBe(0);
    expect(derive({ tension: 158 }).overLimit).toBe(1);
  });

  it("agrees with the wire lab about the same wire", () => {
    for (const wire of ["steel", "copper", "aluminium", "glass"] as const) {
      const here = derive({ tension: 30 }, { wire });
      const there = materialsModel.derive({ load: 30 }, { material: wire, length: 2, diameter: 1 });
      expect(here.wireExtension).toBeCloseTo(there.extension, 12);
      expect(here.wireLimit).toBe(there.proportionalLimit);
    }
  });
});

describe("the comparison", () => {
  it("gives a modulus as a multiple of steel's", () => {
    expect(derive({}, { picked: "copper" }).timesSteel).toBeCloseTo(0.55, 12);
    expect(derive({}, { picked: "copper", shown: "shear" }).timesSteel).toBeCloseTo(0.5, 12);
    expect(derive({}, { picked: "water", shown: "bulk" }).timesSteel).toBeCloseTo(2.2 / 160, 12);
    expect(derive({}, { picked: "water" })).toMatchObject({ pickedFluid: 1, pickedYoungs: 0, timesSteel: 0 });
  });

  it("holds realistic values: each solid's three moduli and Poisson's ratio nearly fit together", () => {
    for (const id of ELASTIC_BULK_ORDER) {
      const m = ELASTIC_BULKS[id];
      if (m.fluid) continue;
      // For an even material Y = 2G(1 + σ) = 3B(1 − 2σ); table values agree with that to about a quarter.
      expect(Math.abs((2 * m.shear * (1 + m.poisson)) / m.youngs - 1)).toBeLessThan(0.25);
      expect(Math.abs((3 * m.bulk * (1 - 2 * m.poisson)) / m.youngs - 1)).toBeLessThan(0.25);
      expect(m.youngs).toBe(ELASTIC_WIRES[id as "steel"].youngs);
    }
  });
});

describe("controls", () => {
  it("moves only the picture on Play: off and on again in four seconds", () => {
    const at = (t: number) => derive({ t }).pulse;
    expect([at(0), at(2), at(4)].map((v) => Number(v.toFixed(9)))).toEqual([1, 0, 1]);
    const { pulse: _a, flow: _b, ...rest } = derive({ t: 1.3 });
    const { pulse: _c, flow: _d, ...still } = derive();
    expect(rest).toEqual(still);
    expect(model.advance(S, 1, P)).toEqual({ ...S, t: 1 });
    expect(model.step(S, P, -1).t).toBe(0);
  });

  it("keeps each view's load and material to itself", () => {
    const base = derive();
    const squeezed = derive({ pressure: 80 }, { cube: "glass", cubeSide: 5 });
    for (const key of ["shearStrain", "slide", "longStrain", "thinner", "pickedBulk", "timesSteel"] as const) expect(squeezed[key]).toBe(base[key]);
  });

  it("keeps every load to its slider", () => {
    expect(model.setVariable(S, "pressure", 500, P).pressure).toBe(100);
    expect(model.setVariable(S, "shearForce", -3, P).shearForce).toBe(0);
    expect(model.setVariable(S, "tension", 1000, P).tension).toBe(300);
  });

  it("numbers every output for every material", () => {
    for (const id of ELASTIC_BULK_ORDER)
      for (const load of [0, 300]) {
        const r = derive({ pressure: load, shearForce: load, tension: load }, { cube: id, block: id, picked: id });
        for (const key of model.outputs) expect(Number.isFinite(r[key]), `${id} ${load} ${key}`).toBe(true);
      }
  });
});
