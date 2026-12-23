// Ported from Lumen physics-engine (gasbox.test.ts: the ideal gas). Centum: scenes that keep apart, gas laws, a mixture, and the
// pressure counted from the hits of a crowd.
import { fact } from "@centum/facts";
import { describe, expect, it } from "vitest";
import { GAS_KB, GAS_NA, GAS_R, GAS_SPECIES, gasKinetic, gasMeanSpeed, gasRms, type GasSpecies } from "./gas-constants";
import { GAS_CROWD, crowdFold, crowdPlace, crowdSinceHit, gasCrowd } from "./gascrowd";
import { GASBOX_GAS_ORDER, GASBOX_LAW_MOST, GASBOX_LAW_ORDER, GASBOX_LIMITS, gasboxModel as model, type GasboxParams, gasboxPace } from "./gasbox";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<GasboxParams> = {}) => model.derive(START, { ...P, ...over });
const ends = (key: keyof typeof GASBOX_LIMITS) => [GASBOX_LIMITS[key][0], P[key], GASBOX_LIMITS[key][1]];

describe("the constants", () => {
  it("are those of the facts module, and k = R/N_A is 1.38 × 10⁻²³ J/K", () => {
    expect(GAS_R).toBe(fact("R_gas").value);
    expect(GAS_NA).toBe(fact("NA").value);
    expect(GAS_KB / 1e-23).toBeCloseTo(1.3804, 4);
  });

  it("give one energy by both routes, for every gas: ½mv²rms = (3/2)kT", () => {
    for (const id of Object.keys(GAS_SPECIES) as GasSpecies[]) {
      const mass = GAS_SPECIES[id].molar / 1000 / GAS_NA;
      expect((0.5 * mass * gasRms(300, GAS_SPECIES[id].molar) ** 2) / gasKinetic(300)).toBeCloseTo(1, 12);
    }
    expect(gasMeanSpeed(300, 28) / gasRms(300, 28)).toBeCloseTo(Math.sqrt(8 / (3 * Math.PI)), 12);
  });
});

describe("the box", () => {
  it("has 103.9 kPa in the first picture, by both routes", () => {
    const r = derive();
    expect(r.boxPressure).toBeCloseTo(103.925, 6);
    expect(r.boxNumber / 1e25).toBeCloseTo(2.5096, 3);
    expect(r.boxKe / 1e-21).toBeCloseTo(6.2116, 3);
    expect(r.boxRms).toBeCloseTo(516.95, 1);
    for (const boxGas of GASBOX_GAS_ORDER)
      for (const boxTemp of ends("boxTemp"))
        for (const boxVolume of ends("boxVolume"))
          for (const boxAmount of ends("boxAmount")) {
            const s = derive({ boxGas, boxTemp, boxVolume, boxAmount });
            expect(s.boxKinetic).toBeCloseTo(s.boxPressure, 6);
            // P = (2/3) n × energy.
            expect(((2 / 3) * s.boxNumber * s.boxKe) / 1000).toBeCloseTo(s.boxPressure, 6);
          }
  });

  it("gives every gas the same pressure and energy, but not the same speed", () => {
    const [he, n2, co2] = GASBOX_GAS_ORDER.map((boxGas) => derive({ boxGas }));
    expect(he!.boxPressure).toBe(n2!.boxPressure);
    expect(co2!.boxKe).toBe(he!.boxKe);
    expect(he!.boxRms).toBeGreaterThan(n2!.boxRms);
    expect(n2!.boxRms).toBeGreaterThan(co2!.boxRms);
  });

  it("agrees with the hits of many molecules on one wall", () => {
    // Free flight between two walls for 1 s: each hit of a molecule gives 2mvₓ.
    const side = 0.3;
    const crowd = gasCrowd(20_000, 7);
    const speed = gasRms(300, 28);
    const mass = 0.028 / GAS_NA;
    let push = 0;
    for (const m of crowd) push += 2 * mass * Math.abs(m.ux * speed) * Math.floor((Math.abs(m.ux * speed) / side + 1) / 2);
    const pascal = (push / side ** 2 / crowd.length) * GAS_NA;
    expect(pascal / ((GAS_R * 300) / side ** 3)).toBeCloseTo(1, 1);
  });
});

describe("one law at a time", () => {
  it("lets the third quantity follow, and keeps its ratio constant along the line", () => {
    const boyle = derive();
    expect(boyle).toMatchObject({ law: 0, lawT: 300, lawV: 15 });
    expect(boyle.lawP).toBeCloseTo(166.28, 6);
    expect(derive({ lawVolume: 30 }).lawP).toBeCloseTo(boyle.lawP / 2, 9);
    expect(derive({ lawVolume: 30 }).lawProduct).toBeCloseTo(boyle.lawProduct, 9);
    const charles = derive({ law: "charles" });
    expect(charles.lawV).toBeCloseTo(20.785, 6);
    expect(charles.lawP).toBeCloseTo(120, 9);
    expect(derive({ law: "charles", lawTemp: 420 }).lawVolumeRatio).toBeCloseTo(charles.lawVolumeRatio, 12);
    const pressure = derive({ law: "pressure" });
    expect(derive({ law: "pressure", lawTemp: 450 }).lawP).toBeCloseTo(1.5 * pressure.lawP, 9);
    expect(derive({ law: "pressure", lawTemp: 450 }).lawPressureRatio).toBeCloseTo(pressure.lawPressureRatio, 12);
  });

  it("has one slider that does nothing in each law", () => {
    expect(derive({ lawPressure: 190 })).toEqual(derive());
    expect(derive({ law: "charles", lawVolume: 33 })).toEqual(derive({ law: "charles" }));
    expect(derive({ law: "pressure", lawPressure: 190 })).toEqual(derive({ law: "pressure" }));
  });

  it("obeys PV = μRT and stays inside the cylinder and below 600 kPa", () => {
    for (const law of GASBOX_LAW_ORDER)
      for (const lawTemp of ends("lawTemp"))
        for (const lawVolume of ends("lawVolume"))
          for (const lawPressure of ends("lawPressure"))
            for (const lawAmount of ends("lawAmount")) {
              const r = derive({ law, lawTemp, lawVolume, lawPressure, lawAmount });
              expect(r.lawP * r.lawV).toBeCloseTo(lawAmount * GAS_R * lawTemp, 6);
              expect(r.lawV).toBeLessThan(GASBOX_LAW_MOST);
              expect(r.lawP).toBeLessThan(600);
            }
  });
});

describe("two gases in one box", () => {
  it("adds two pressures, shared like the molecules and not like the masses", () => {
    const r = derive();
    expect(r.mixLightP).toBeCloseTo(39.9072, 6);
    expect(r.mixHeavyP).toBeCloseTo(79.8144, 6);
    expect(r.mixP).toBeCloseTo(119.7216, 6);
    expect(r.mixLightShare).toBeCloseTo(100 / 3, 9);
    expect((100 * r.mixLightP) / r.mixP).toBeCloseTo(r.mixLightShare, 9);
    expect(derive({ mixHeavy: 1.2 }).mixLightP).toBe(r.mixLightP);
    expect(r.mixLightRms / r.mixHeavyRms).toBeCloseTo(Math.sqrt(8), 12);
  });
});

describe("the crowd", () => {
  it("is always the same one, inside the box, with no average velocity and the right rms speed", () => {
    expect(gasCrowd(48)).toEqual(GAS_CROWD);
    for (const count of [2, 10, 20, 48]) {
      const part = GAS_CROWD.slice(0, count);
      expect(part.reduce((s, m) => s + m.ux, 0)).toBeCloseTo(0, 12);
      expect(part.reduce((s, m) => s + m.uy, 0)).toBeCloseTo(0, 12);
    }
    // Two of three directions.
    expect(GAS_CROWD.reduce((s, m) => s + m.ux ** 2 + m.uy ** 2, 0) / 48).toBeCloseTo(2 / 3, 12);
    for (const m of GAS_CROWD) for (const run of [0, 0.7, 31.3]) for (const at of crowdPlace(m, run, run)) expect(at >= 0 && at <= 1).toBe(true);
  });

  it("knows how long ago a molecule hit the far wall", () => {
    expect(crowdFold(1.25)).toBeCloseTo(0.75, 12);
    expect(crowdFold(-0.25)).toBeCloseTo(0.25, 12);
    const right = { x: 0.5, y: 0.5, ux: 1, uy: 0 };
    expect(crowdSinceHit(right, 0.4)).toBeNull();
    expect(crowdSinceHit(right, 0.6)).toBeCloseTo(0.1, 12);
    expect(crowdSinceHit(right, 2.4)).toBeCloseTo(1.9, 12);
    expect(crowdSinceHit(right, 2.6)).toBeCloseTo(0.1, 12);
    const left = { ...right, ux: -1 };
    expect(crowdSinceHit(left, 1.4)).toBeNull();
    expect(crowdSinceHit(left, 1.6)).toBeCloseTo(0.1, 12);
  });
});

describe("the model", () => {
  it("keeps the scenes apart: no control of one moves another", () => {
    const groups = {
      box: { boxGas: "he", boxTemp: 400, boxVolume: 14, boxAmount: 0.6 },
      law: { law: "charles", lawTemp: 210, lawVolume: 33, lawPressure: 180, lawAmount: 0.7 },
      mix: { mixLight: 1, mixHeavy: 0.2, mixTemp: 410, mixVolume: 44 },
    } as const;
    const before = derive();
    for (const [name, changes] of Object.entries(groups)) {
      const after = derive(changes);
      for (const key of model.outputs) if (!key.startsWith(name)) expect(after[key], `${name} moved ${key}`).toBe(before[key]);
    }
  });

  it("lists every output, all finite, and clamps what is out of range", () => {
    const r = derive({ boxTemp: 9999, lawVolume: NaN, mixVolume: -5 });
    expect(Object.keys(r).sort()).toEqual([...model.outputs].sort());
    for (const v of Object.values(r)) expect(Number.isFinite(v)).toBe(true);
    expect(r).toMatchObject({ boxTemp: 500, lawV: 10, mixVolume: 20 });
  });

  it("moves the dots with Play, at the speed of the gas, and leaves them in place when a slider moves", () => {
    const s = model.advance(START, 2, P);
    expect(s.boxAcross).toBeCloseTo(2 * gasboxPace(gasRms(300, 28), 24, 48)[0], 12);
    const hot = { ...P, boxTemp: 450 };
    expect(model.derive(s, hot).boxAcross).toBe(model.derive(s, P).boxAcross);
    const more = (params: GasboxParams) => model.advance(s, 1, params).boxUp - s.boxUp;
    expect(more(hot) / more(P)).toBeCloseTo(Math.sqrt(1.5), 9);
    expect(model.step(START, P, -1)).toEqual(START);
    expect(model.step(START, P, 1).t).toBe(0.25);
  });
});
