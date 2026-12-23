// Ported from Lumen physics-engine@83050d8 (fluids.test.ts). Centum: absolute and gauge pressure in a deep tank, a window, a
// tank of another shape, a block as dense as the liquid, the floor's share of the weight, and two scenes that keep apart.
import { describe, expect, it } from "vitest";
import { FLUID_ATMOSPHERE, FLUID_G, FLUID_TANK, FLUID_TANK_ORDER } from "./fluid-constants";
import { FLUIDS_BLOCK, FLUIDS_TANK_DEPTH, FLUIDS_VESSEL_ORDER, fluidsModel as model, type FluidsParams, type FluidsState } from "./fluids";

const P = model.defaultParams;
const S = model.initialize(P);
const derive = (over: Partial<FluidsParams> = {}, state: Partial<FluidsState> = {}) => model.derive({ ...S, ...state }, { ...P, ...over });

describe("pressure", () => {
  it("is 49 kPa gauge and 150 kPa absolute 5 m down in water", () => {
    const r = derive();
    expect(r.gaugePressure).toBeCloseTo(49, 12);
    expect(r.absolutePressure).toBeCloseTo(150, 12);
    expect(r.windowForce).toBeCloseTo(4410, 9);
    expect(FLUID_G).toBe(9.8);
    expect(FLUID_ATMOSPHERE).toBe(1.01e5);
  });

  it("starts from the atmosphere at the surface and rises in a straight line", () => {
    expect(derive({}, { depth: 0 })).toMatchObject({ gaugePressure: 0, absolutePressure: 101, windowForce: 0, atmospheres: 1 });
    const at = (depth: number) => derive({}, { depth }).absolutePressure;
    expect(at(8) - at(6)).toBeCloseTo(at(4) - at(2), 10);
    expect(at(FLUIDS_TANK_DEPTH) - 101).toBeCloseTo(derive().floorPressure, 10);
  });

  it("reaches two atmospheres 10.3 m down in water, deeper in oil", () => {
    expect(derive({}, { depth: 10.3 }).atmospheres).toBeCloseTo(2, 2);
    expect(derive({ fluid: "oil" }, { depth: 10.3 }).atmospheres).toBeLessThan(1.95);
  });

  it("does not depend on the shape of the tank", () => {
    const { vessel: _v, ...straight } = derive();
    for (const vessel of FLUIDS_VESSEL_ORDER) {
      const { vessel: _w, ...rest } = derive({ vessel });
      expect(rest).toEqual(straight);
    }
  });
});

describe("the block", () => {
  it("floats with the ratio of the densities under, its weight held by the liquid", () => {
    const r = derive();
    expect(r).toMatchObject({ outcome: FLUIDS_BLOCK.floats, apparentWeight: 0 });
    expect(r.percentUnder).toBeCloseTo(60, 12);
    expect(r.volumeUnder).toBeCloseTo(12, 12);
    expect(r.weight).toBeCloseTo(117.6, 10);
    expect(r.displacedMass).toBeCloseTo(r.blockMass, 12);
    expect(derive({ bath: "seawater", blockDensity: 917 }).percentUnder).toBeCloseTo(89.03, 2);
  });

  it("sinks when denser, and loses the weight of the liquid it displaces", () => {
    const r = derive({ blockDensity: 2700, blockVolume: 10 });
    expect(r).toMatchObject({ outcome: FLUIDS_BLOCK.sinks, percentUnder: 100, volumeUnder: 10 });
    expect(r.weight).toBeCloseTo(264.6, 10);
    expect(r.buoyantForce).toBeCloseTo(98, 10);
    expect(r.apparentWeight).toBeCloseTo(166.6, 10);
    expect(derive({ bath: "mercury", blockDensity: 7800 }).outcome).toBe(FLUIDS_BLOCK.floats);
  });

  it("stays at any depth when it is exactly as dense as the liquid", () => {
    expect(derive({ blockDensity: 1000 })).toMatchObject({ outcome: FLUIDS_BLOCK.hangs, percentUnder: 100, apparentWeight: 0 });
  });

  it("is pushed up by the difference of pressure between its two faces", () => {
    const r = derive({ blockDensity: 2700 });
    const side = r.blockSide / 100;
    expect(r.bathDensity * FLUID_G * side * side ** 2).toBeCloseTo(r.buoyantForce, 9);
  });
});

describe("controls", () => {
  it("keeps the two scenes apart", () => {
    const base = derive();
    const other = derive({ bath: "mercury", blockDensity: 7800, blockVolume: 5 });
    for (const key of ["gaugePressure", "absolutePressure", "windowForce", "fluidDensity"] as const) expect(other[key]).toBe(base[key]);
    const deep = derive({ fluid: "oil" }, { depth: 12 });
    for (const key of ["weight", "buoyantForce", "percentUnder", "bathDensity"] as const) expect(deep[key]).toBe(base[key]);
  });

  it("moves only the picture on Play", () => {
    const { t: _a, ...played } = model.derive(model.advance(S, 2.5, P), P);
    const { t: _b, ...still } = derive();
    expect(played).toEqual(still);
    expect(model.step(S, P, -1).t).toBe(0);
    expect(model.step(S, P, 1).t).toBe(0.25);
  });

  it("keeps the probe in the tank and numbers every output", () => {
    expect(model.setVariable(S, "depth", 40, P).depth).toBe(12);
    expect(model.getVariable(S, "depth")).toBe(5);
    for (const id of FLUID_TANK_ORDER)
      for (const blockDensity of [100, FLUID_TANK[id].density, 8000]) {
        const r = derive({ fluid: id, bath: id, blockDensity });
        for (const key of model.outputs) expect(Number.isFinite(r[key]), `${id} ${key}`).toBe(true);
      }
  });
});
