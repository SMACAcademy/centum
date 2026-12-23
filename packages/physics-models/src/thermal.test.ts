// Ported from Lumen physics-engine (thermal.test.ts). Centum: kilojoules, an ordinary heater, and the method of mixtures.
import { describe, expect, it } from "vitest";
import { HEAT_COPPER, HEAT_SOLID_ORDER, HEAT_SOLIDS, HEAT_SUBSTANCE_ORDER, HEAT_SUBSTANCES, HEAT_WATER } from "./heat-constants";
import { THERMAL_FAST, THERMAL_HEAT_MAX, THERMAL_LIMITS, THERMAL_PAUSE, THERMAL_PHASE, thermalMarks, thermalModel as model, type ThermalParams, type ThermalResults, thermalShare } from "./thermal";

const P = model.defaultParams;
const derive = (over: Partial<ThermalParams> = {}, heat = 31, t = 0) => model.derive({ t, heat }, { ...P, ...over });

describe("the heating curve", () => {
  it("has corners at 6.18, 56.1, 118.9, 457.9 and 487.9 kJ for 0.15 kg of water", () => {
    const m = thermalMarks("water", 0.15);
    expect([m.toMelting, m.melted, m.toBoiling, m.boiled, m.total].map((v) => Number(v.toFixed(2)))).toEqual([6.18, 56.13, 118.92, 457.92, 487.92]);
  });

  it("climbs at Q/ms, and half as fast for twice the mass", () => {
    expect(derive({ mass: 0.1 }, 2.06).temperature).toBeCloseTo(-10, 9);
    expect(derive({ mass: 0.2 }, 2.06).temperature).toBeCloseTo(-15, 9);
    expect(derive({ mass: 0.1 }, thermalMarks("water", 0.1).melted + 4.186).temperature).toBeCloseTo(10, 9);
  });

  it("stands still while the state changes, and quotes no specific heat there", () => {
    const r = derive();
    expect(r).toMatchObject({ temperature: 0, phase: THERMAL_PHASE.melting, changing: 1, specificHeat: 0, boiledPercent: 0 });
    expect(r.meltedPercent).toBeCloseTo(49.7, 1);
    expect(derive({}, 288.42)).toMatchObject({ temperature: 100, phase: THERMAL_PHASE.boiling, meltedPercent: 100, boiledPercent: 50 });
  });

  it("needs mL for the flat parts: 50 kJ to melt and 339 kJ to boil away", () => {
    expect(derive()).toMatchObject({ meltingHeat: 49.95, warmingHeat: 62.79, boilingHeat: 339 });
  });

  it.each(HEAT_SUBSTANCE_ORDER)("%s passes through the five states in order and never cools", (substance) => {
    const seen: number[] = [];
    let last = -Infinity;
    const { total } = thermalMarks(substance, P.mass);
    for (let i = 0; i <= 400; i++) {
      const r = derive({ substance }, (total * i) / 400);
      if (seen.at(-1) !== r.phase) seen.push(r.phase);
      expect(r.temperature).toBeGreaterThanOrEqual(last - 1e-9);
      last = r.temperature;
    }
    expect(seen).toEqual([0, 1, 2, 3, 4]);
    expect(last).toBeCloseTo(HEAT_SUBSTANCES[substance].boils + 100, 9);
  });

  it("uses no more heat than the run needs, and says that it is over", () => {
    const r = derive({ substance: "mercury" }, 300);
    expect(r.done).toBe(1);
    expect(r.heat).toBeCloseTo(thermalMarks("mercury", 0.15).total, 9);
    expect(derive().done).toBe(0);
    // The slider reaches the end of the largest run.
    expect(THERMAL_HEAT_MAX).toBeGreaterThan(thermalMarks("water", THERMAL_LIMITS.mass[1]).total);
  });
});

describe("the heater", () => {
  it("gives 60 kJ each minute at 1000 W", () => {
    expect(derive({}, 60).minutes).toBeCloseTo(1, 12);
    expect(derive({ power: 500 }, 60).minutes).toBeCloseTo(2, 12);
  });

  it("runs 20 times faster than life, waits at the end and starts again", () => {
    expect(model.advance({ t: 0, heat: 0 }, 1, P).heat).toBeCloseTo(THERMAL_FAST, 12);
    const { total } = thermalMarks("water", P.mass);
    const over = model.advance({ t: 0, heat: total - 1 }, 1, P);
    expect(model.derive(over, P)).toMatchObject({ done: 1 });
    expect(model.derive(over, P).heat).toBeCloseTo(total, 9);
    let s = over;
    for (let i = 0; i < THERMAL_PAUSE + 1; i++) s = model.advance(s, 1, P);
    expect(s.heat).toBeLessThan(total / 4);
  });

  it("steps through the run in twentieths", () => {
    const { total } = thermalMarks("water", P.mass);
    expect(model.step({ t: 0, heat: 0 }, P, 1).heat).toBeCloseTo(total / 20, 9);
    expect(model.step({ t: 0, heat: 0 }, P, -1).heat).toBe(0);
    expect(model.step({ t: 0, heat: 660 }, P, -1).heat).toBeCloseTo((total * 19) / 20, 9);
  });
});

describe("the mixture", () => {
  it("settles at 37.8 °C for 0.2 kg of aluminium at 100 °C in 0.2 kg of water at 25 °C and 0.1 kg of copper", () => {
    const r = derive();
    expect(r.solidCapacity).toBe(180);
    expect(r.waterCapacity).toBeCloseTo(875.84, 9);
    expect(r.finalTemp).toBeCloseTo(37.786, 3);
    expect(r.heatLost).toBeCloseTo(11.199, 3);
  });

  it("loses as much heat as it gains, whatever the sliders", () => {
    for (const mixSolid of HEAT_SOLID_ORDER)
      for (const solidMass of THERMAL_LIMITS.solidMass)
        for (const waterMass of THERMAL_LIMITS.waterMass)
          for (const cupMass of THERMAL_LIMITS.cupMass)
            for (const waterTemp of THERMAL_LIMITS.waterTemp) {
              const r = derive({ mixSolid, solidMass, waterMass, cupMass, waterTemp });
              expect(r.heatToWater + r.heatToCup).toBeCloseTo(r.heatLost, 9);
              expect(r.heatLost).toBeCloseTo((solidMass * HEAT_SOLIDS[mixSolid].heat * r.solidFall) / 1000, 9);
              expect(r.heatLost).toBeCloseTo(((waterMass * HEAT_WATER + cupMass * HEAT_COPPER) * r.waterRise) / 1000, 9);
              expect(r.finalTemp).toBeGreaterThan(waterTemp);
              expect(r.finalTemp).toBeLessThan(r.solidTemp);
            }
  });

  it("is on the way in the first picture, comes to rest, and starts again", () => {
    const first = derive();
    expect(first.solidNow).toBeGreaterThan(first.waterNow + 20);
    expect(first.waterNow).toBeGreaterThan(26);
    const rest = derive({}, 31, 8);
    expect(rest.settled).toBe(1);
    expect(rest.solidNow).toBeCloseTo(rest.finalTemp, 9);
    expect(rest.waterNow).toBeCloseTo(rest.finalTemp, 9);
    expect(thermalShare(10)).toBe(0);
  });

  it("is not moved by the heater's sliders, nor the curve by the mixture's", () => {
    const keys = (r: ThermalResults, from: number, to: number) => model.outputs.slice(from, to).map((k) => r[k as keyof ThermalResults]);
    const split = model.outputs.indexOf("mixSolid");
    expect(keys(derive({ substance: "lead", mass: 0.05, power: 300 }), split, 99)).toEqual(keys(derive(), split, 99));
    expect(keys(derive({ mixSolid: "lead", solidMass: 0.05, waterMass: 0.5 }), 1, split)).toEqual(keys(derive(), 1, split));
  });
});

describe("the model as a whole", () => {
  it("clamps the heat and leaves other names alone", () => {
    const s = model.initialize(P);
    expect(model.setVariable(s, "heat", -5, P).heat).toBe(0);
    expect(model.setVariable(s, "heat", 1e9, P).heat).toBe(THERMAL_HEAT_MAX);
    expect(model.setVariable(s, "other", 5, P)).toBe(s);
    expect(model.getVariable(s, "heat")).toBe(31);
  });

  it("has a finite number for every output, and never −0", () => {
    for (const substance of HEAT_SUBSTANCE_ORDER)
      for (const heat of [0, 5, 100, 660])
        for (const [key, ends] of Object.entries(THERMAL_LIMITS))
          for (const end of ends) {
            const r = derive({ substance, [key]: end }, heat, 3);
            for (const k of model.outputs) expect(Number.isFinite(r[k as keyof ThermalResults]) && !Object.is(r[k as keyof ThermalResults], -0), k).toBe(true);
          }
  });
});
