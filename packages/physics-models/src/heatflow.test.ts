// Ported from Lumen physics-engine (heatflow.test.ts). Centum: scenes that keep apart, laws kept inside their range, spectra on
// absolute scales, and one table of materials.
import { describe, expect, it } from "vitest";
import { HEAT_BAR_ORDER, HEAT_BARS, HEAT_CONDUCTOR_ORDER, HEAT_CONDUCTORS, heatWaterDensity } from "./heat-constants";
import { HEATFLOW_BAR_START, HEATFLOW_COOL_END, HEATFLOW_LIMITS, HEATFLOW_STRIP, heatflowGlow, heatflowModel as model, type HeatflowParams, type HeatflowResults, heatflowSpectrum } from "./heatflow";

const P = model.defaultParams;
const derive = (over: Partial<HeatflowParams> = {}, coolTime = 10) => model.derive({ t: 0, coolTime }, { ...P, ...over });

describe("the three scales", () => {
  it("has the fixed points and body temperature right", () => {
    expect(derive({ celsius: 0 })).toMatchObject({ fahrenheit: 32, kelvin: 273.15 });
    expect(derive({ celsius: 100 })).toMatchObject({ fahrenheit: 212, kelvin: 373.15 });
    expect(derive()).toMatchObject({ celsius: 37, fahrenheit: 98.6, kelvin: 310.15 });
    expect(derive({ celsius: -40 }).fahrenheit).toBe(-40);
    expect(derive({ celsius: -273 }).kelvin).toBeCloseTo(0.15, 12);
  });
});

describe("the bar and the strip", () => {
  it("lengthens 10 m of steel by 4.8 mm in 40 K", () => {
    const r = derive();
    expect(r).toMatchObject({ growthMm: 4.8, growth: 0.0048, barTemp: 60, alphaShown: 1.2 });
    expect(r.newLength).toBeCloseTo(10.0048, 12);
    expect(r.areaPercent).toBeCloseTo(2 * r.lengthPercent, 12);
    expect(r.volumePercent).toBeCloseTo(3 * r.lengthPercent, 12);
  });

  it("stays between 0 and 100 °C, where the coefficients hold and no bar melts", () => {
    expect(HEATFLOW_LIMITS.deltaT.map((d) => HEATFLOW_BAR_START + d)).toEqual([0, 100]);
    expect(HEAT_BAR_ORDER.map((id) => HEAT_BARS[id].alpha)).toEqual(HEAT_BAR_ORDER.map((id) => HEAT_BARS[id].alpha).sort((a, b) => a - b));
  });

  it("bends the strip by the arc whose outer side is the longer one", () => {
    const r = derive();
    expect(r.mismatch).toBeCloseTo(0.24, 12);
    expect(r.stripTurn).toBeCloseTo(0.144, 12);
    // For a small turn the free end moves by half the length times the angle.
    expect(r.tipShift).toBeCloseTo((HEATFLOW_STRIP.length * 1000 * r.stripTurn) / 2, 1);
    expect(r.curl).toBe(1);
    expect(derive({ deltaT: -20 })).toMatchObject({ curl: -1 });
    expect(derive({ deltaT: -20 }).stripTurn).toBeLessThan(0);
    expect(derive({ deltaT: 0 })).toMatchObject({ curl: 0, tipShift: 0, growthMm: 0 });
  });
});

describe("water", () => {
  it("is densest near 4 °C, with measured densities on both sides", () => {
    expect(heatWaterDensity(0)).toBeCloseTo(999.84, 2);
    expect(heatWaterDensity(4)).toBeCloseTo(999.97, 2);
    expect(heatWaterDensity(10)).toBeCloseTo(999.7, 2);
    expect(heatWaterDensity(20)).toBeCloseTo(998.21, 2);
    expect(derive({ waterTemp: 4 })).toMatchObject({ waterTrend: 0 });
    expect(derive({ waterTemp: 2 }).waterTrend).toBe(-1);
    expect(derive({ waterTemp: 10 }).waterTrend).toBe(1);
  });

  it("takes up more room on either side of 4 °C", () => {
    expect(derive({ waterTemp: 0 }).extraVolume).toBeCloseTo(0.13, 2);
    expect(derive({ waterTemp: 20 }).extraVolume).toBeCloseTo(1.77, 2);
    expect(derive({ waterTemp: 10 }).waterVolume).toBeCloseTo(1000.3, 2);
  });
});

describe("the rod", () => {
  it("carries 30.8 W through 0.5 m of copper, 4 cm² across, between 100 and 0 °C", () => {
    expect(derive()).toMatchObject({ rodHeat: 30.8, gradient: 200, rodMiddle: 50 });
    expect(derive().rodHeat * derive().rodResistance).toBeCloseTo(100, 9);
  });

  it("carries heat from the hotter end, whichever it is, and none between equal ends", () => {
    expect(derive({ rodLeft: 0, rodRight: 100 }).rodHeat).toBe(-30.8);
    expect(derive({ rodLeft: 40, rodRight: 40 })).toMatchObject({ rodHeat: 0, gradient: 0 });
  });

  it("lists the conductors from best to worst", () => {
    const ks = HEAT_CONDUCTOR_ORDER.map((id) => HEAT_CONDUCTORS[id].k);
    expect(ks).toEqual([...ks].sort((a, b) => b - a));
  });
});

describe("the slabs", () => {
  it("lets 13.9 W through each square metre of an insulated roof, against 107 W without the wool", () => {
    const r = derive();
    expect(r).toMatchObject({ resistanceA: 0.1875, resistanceB: 1.25, resistance: 1.4375 });
    expect(r.slabHeat).toBeCloseTo(13.913, 3);
    expect(r.aloneHeat).toBeCloseTo(106.667, 3);
    expect(r.jointTemp).toBeCloseTo(42.391, 3);
    expect(r.cut).toBeCloseTo(86.96, 2);
    expect(100 * (1 - r.slabHeat / r.aloneHeat)).toBeCloseTo(r.cut, 9);
  });

  it("carries the same heat through both, and shares the drop as the resistances", () => {
    const r = derive({ slabA: "copper", slabB: "steel", thickA: 10, thickB: 20, slabLeft: 0, slabRight: 100, slabArea: 0.01 });
    expect(r.slabHeat).toBeLessThan(0);
    expect((r.kA * r.slabArea * (r.slabLeft - r.jointTemp)) / 0.1).toBeCloseTo(r.slabHeat, 6);
    expect((r.kB * r.slabArea * (r.jointTemp - r.slabRight)) / 0.2).toBeCloseTo(r.slabHeat, 6);
    expect(r.dropA + r.dropB).toBeCloseTo(-100, 9);
  });

  it("is not moved by the rod's sliders, nor the rod by the slabs'", () => {
    const of = (r: HeatflowResults, from: keyof HeatflowResults, to: keyof HeatflowResults) => model.outputs.slice(model.outputs.indexOf(from), model.outputs.indexOf(to)).map((k) => r[k as keyof HeatflowResults]);
    expect(of(derive({ rodMaterial: "wood", rodLeft: 20, rodRight: 90, rodLength: 1, rodArea: 9 }), "slabA", "daytime")).toEqual(of(derive(), "slabA", "daytime"));
    expect(of(derive({ slabA: "wood", slabLeft: 1, slabRight: 9, thickA: 2, slabArea: 0.5 }), "rodMaterial", "slabA")).toEqual(of(derive(), "rodMaterial", "slabA"));
  });
});

describe("the breeze", () => {
  it("blows from the sea by day and from the land by night", () => {
    expect(derive()).toMatchObject({ warmerLand: 1, breeze: 1 });
    expect(derive({ daytime: "night" })).toMatchObject({ warmerLand: 0, breeze: -1 });
  });
});

describe("radiation", () => {
  it("has its peak at 1 µm for a lamp's filament and at 0.5 µm for the Sun", () => {
    expect(derive()).toMatchObject({ peakWavelength: 1, peakBand: 0, glow: 3 });
    expect(derive({ bodyTemp: 5800 })).toMatchObject({ peakWavelength: 0.5, peakBand: 1, glow: 4 });
    expect(derive({ bodyTemp: 10000 }).peakBand).toBe(2);
    expect([700, 900, 1300, 2500, 5800, 9000].map(heatflowGlow)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("radiates sixteen times as much at twice the temperature, and nothing net at 300 K", () => {
    expect(derive({ bodyTemp: 1000 }).radiated).toBeCloseTo(56700, 6);
    expect(derive({ bodyTemp: 2000 }).radiated / derive({ bodyTemp: 1000 }).radiated).toBeCloseTo(16, 10);
    expect(derive({ bodyTemp: 300 })).toMatchObject({ netRadiated: 0, timesRoom: 1 });
  });

  it("has a spectrum that peaks where Wien says, holds σT⁴, and is higher for a hotter body at every wavelength", () => {
    for (const T of [300, 2900, 5800]) {
      const peak = 2898 / T;
      expect(heatflowSpectrum(peak, T)).toBeGreaterThan(heatflowSpectrum(peak * 1.03, T));
      expect(heatflowSpectrum(peak, T)).toBeGreaterThan(heatflowSpectrum(peak * 0.97, T));
      let sum = 0;
      for (let u = -3; u < 6; u += 0.001) sum += heatflowSpectrum(peak * Math.exp(u), T) * peak * Math.exp(u) * 0.001;
      expect(sum / (5.67e-8 * T ** 4)).toBeCloseTo(1, 2);
    }
    for (const um of [0.2, 0.5, 2, 10, 100]) expect(heatflowSpectrum(um, 1100)).toBeGreaterThan(heatflowSpectrum(um, 1000));
  });
});

describe("cooling", () => {
  it("has 33.4 K of its 55 K left after 10 minutes", () => {
    const r = derive();
    expect(r.excess).toBeCloseTo(55 * Math.exp(-0.5), 12);
    expect(r.coolTemp).toBeCloseTo(58.36, 2);
    expect(r.coolingRate).toBeCloseTo(1.668, 3);
    expect(derive({}, 10 + r.halfTime).excess).toBeCloseTo(r.excess / 2, 12);
  });

  it("says when the law would not do in still air", () => {
    expect(derive().stillAir).toBe(0);
    expect(derive({}, 20).stillAir).toBe(1);
  });

  it("follows the clock, waits after an hour and starts again", () => {
    expect(model.advance({ t: 0, coolTime: 10 }, 2, P)).toEqual({ t: 2, coolTime: 12 });
    let s = model.advance({ t: 0, coolTime: 59.5 }, 1, P);
    expect(model.derive(s, P).coolTime).toBe(HEATFLOW_COOL_END);
    expect(model.getVariable(s, "coolTime")).toBe(HEATFLOW_COOL_END);
    for (let i = 0; i < 4; i++) s = model.advance(s, 1, P);
    expect(s.coolTime).toBeLessThan(2);
    expect(model.step({ t: 0, coolTime: 0 }, P, -1)).toEqual({ t: 0, coolTime: 0 });
  });
});

describe("the model as a whole", () => {
  it("has a finite number for every output, and never −0, at both ends of every slider", () => {
    for (const [key, ends] of Object.entries(HEATFLOW_LIMITS))
      for (const end of ends)
        for (const coolTime of [0, 60]) {
          const r = derive({ [key]: end }, coolTime);
          for (const k of model.outputs) expect(Number.isFinite(r[k as keyof HeatflowResults]) && !Object.is(r[k as keyof HeatflowResults], -0), `${k} at ${key} ${end}`).toBe(true);
        }
  });

  it("sets only the cup's clock", () => {
    const s = model.initialize(P);
    expect(model.setVariable(s, "coolTime", 99, P).coolTime).toBe(60);
    expect(model.setVariable(s, "other", 1, P)).toBe(s);
  });
});
