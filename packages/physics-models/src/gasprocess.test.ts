// Ported from Lumen physics-engine (heatengine.test.ts). Centum: scenes that keep apart, temperatures kept inside their range, and
// each formula checked against a sum over small steps.
import { fact } from "@centum/facts";
import { describe, expect, it } from "vitest";
import { GAS_ORDER, GAS_R, GASES } from "./gas-constants";
import {
  GASPROCESS_CONTACT_END,
  GASPROCESS_HOTTEST,
  GASPROCESS_LIMITS,
  GASPROCESS_ORDER,
  GASPROCESS_START,
  gasCurve,
  gasPressure,
  gasProcessEnd,
  gasprocessModel as model,
  type GasprocessParams,
  gasShare,
} from "./gasprocess";

const P = model.defaultParams;
const derive = (over: Partial<GasprocessParams> = {}, contactTime = 0.5) => model.derive({ t: 0, contactTime }, { ...P, ...over });
const ends = (key: keyof typeof GASPROCESS_LIMITS) => [GASPROCESS_LIMITS[key][0], P[key], GASPROCESS_LIMITS[key][1]];

/** ∫P dV by the trapezium rule. */
function area(pressure: (v: number) => number, from: number, to: number, n = 4000) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n];
    sum += ((pressure(a) + pressure(b)) / 2) * (b - a);
  }
  return sum;
}

describe("the gas constant", () => {
  it("is the one of the facts module", () => {
    expect(GAS_R).toBe(fact("R_gas").value);
    expect(GAS_R).toBe(8.314);
    for (const id of GAS_ORDER) expect((GASES[id].cv + 1) / GASES[id].cv).toBeCloseTo(GASES[id].gamma, 12);
  });
});

describe("one process", () => {
  it("does 1729 J in the first picture, all of it from heat", () => {
    const r = derive();
    expect(r.work).toBeCloseTo(8.314 * 300 * Math.LN2, 6);
    expect(r.work).toBeCloseTo(1728.85, 2);
    expect(r).toMatchObject({ heat: r.work, energy: 0, t2: 300, v2: 20, heatWay: 1, workWay: 1, energyWay: 0, stopped: 0, cold: 0 });
    expect(r.p1).toBeCloseTo(249.42, 6);
    expect(r.p2).toBeCloseTo(124.71, 6);
  });

  it("obeys Q = ΔU + W and PV = nRT everywhere, and never leaves 120 to 600 K", () => {
    for (const process of GASPROCESS_ORDER)
      for (const gas of GAS_ORDER)
        for (const startTemp of ends("startTemp"))
          for (const finalVolume of [...ends("finalVolume"), 10])
            for (const endTemp of ends("endTemp")) {
              const r = derive({ process, gas, startTemp, finalVolume, endTemp });
              expect(r.heat).toBeCloseTo(r.energy + r.work, 8);
              expect(r.energy).toBeCloseTo(GASES[gas].cv * GAS_R * (r.t2 - r.t1), 6);
              expect(r.p2 * r.v2).toBeCloseTo(GAS_R * r.t2, 6);
              expect(r.t2).toBeGreaterThan(120);
              expect(r.t2).toBeLessThanOrEqual(GASPROCESS_HOTTEST + 1e-9);
              expect(Math.max(r.p1, r.p2)).toBeLessThan(640);
            }
  });

  it("has the area under each path as its work", () => {
    for (const gas of GAS_ORDER)
      for (const finalVolume of [7, 13, 25]) {
        const { gamma } = GASES[gas];
        const p1 = gasPressure(300, GASPROCESS_START);
        expect(derive({ gas, finalVolume }).work).toBeCloseTo(area((v) => gasCurve(p1, 1, v), 10, finalVolume), 2);
        expect(derive({ process: "adiabatic", gas, finalVolume }).work).toBeCloseTo(area((v) => gasCurve(p1, gamma, v), 10, finalVolume), 2);
      }
    expect(derive({ process: "isobaric", finalVolume: 15 }).work).toBeCloseTo(249.42 * 5, 8);
    expect(derive({ process: "isochoric" }).work).toBe(0);
  });

  it("cools on an adiabatic expansion and warms on a compression, with no heat", () => {
    const r = derive({ process: "adiabatic" });
    expect(r.t2).toBeCloseTo(300 / 2 ** (2 / 3), 6);
    expect(r).toMatchObject({ heat: 0, heatWay: 0, workWay: 1, energyWay: -1, cold: 0 });
    expect(r.work).toBe(-r.energy);
    expect(derive({ process: "adiabatic", finalVolume: 25 }).cold).toBe(1);
    const back = derive({ process: "adiabatic", finalVolume: 7 });
    expect(back.t2).toBeGreaterThan(300);
    expect(back).toMatchObject({ workWay: -1, energyWay: 1 });
  });

  it("stops the piston where the heater reaches 600 K, and says so", () => {
    const r = derive({ process: "isobaric", finalVolume: 25 });
    expect(r).toMatchObject({ stopped: 1, v2: 20, t2: 600 });
    expect(derive({ process: "isobaric", finalVolume: 20 }).stopped).toBe(0);
    expect(derive({ process: "isobaric", finalVolume: 7 }).heatWay).toBe(-1);
  });

  it("does not let the volume slider move a locked piston", () => {
    expect(derive({ process: "isochoric", finalVolume: 7 })).toMatchObject({ v2: 10, work: 0 });
    expect(derive({ process: "isochoric" }).heat).toBeCloseTo(1.5 * 8.314 * 150, 8);
    expect(derive({ process: "isochoric", endTemp: 300 })).toMatchObject({ heatWay: 0, energyWay: 0 });
  });
});

describe("isotherm and adiabat", () => {
  it("start at one point, where the adiabat is γ times as steep", () => {
    for (const compareGas of GAS_ORDER) {
      const r = derive({ compareGas });
      expect(r.adiaSlope / r.isoSlope).toBeCloseTo(r.compareGamma, 12);
      const h = 1e-5;
      const slope = (x: number) => (gasCurve(r.compareP1, x, 10 - h) - gasCurve(r.compareP1, x, 10 + h)) / (2 * h);
      expect(slope(1)).toBeCloseTo(r.isoSlope, 5);
      expect(slope(r.compareGamma)).toBeCloseTo(r.adiaSlope, 5);
    }
  });

  it("has the lower pressure on the adiabat after an expansion and the higher one after a compression", () => {
    const out = derive();
    expect(out.isoPressure).toBeCloseTo(149.65, 2);
    expect(out.adiaPressure).toBeCloseTo(94.27, 2);
    expect(out.adiaTemp).toBeCloseTo(226.8, 1);
    const back = derive({ compareVolume: 7 });
    expect(back.adiaPressure).toBeGreaterThan(back.isoPressure);
    for (const compareVolume of [7, 9, 10, 14, 25]) expect(derive({ compareVolume }).extraWork).toBeGreaterThanOrEqual(0);
    expect(derive({ compareVolume: 10 })).toMatchObject({ isoWork: 0, adiaWork: 0, extraWork: 0 });
  });
});

describe("two bodies in contact", () => {
  it("end at 320 K after 20 kJ, and the heat lost is the heat gained", () => {
    const r = derive();
    expect(r).toMatchObject({ commonTemp: 320, passedInAll: 20, flow: 1, settled: 0 });
    for (const time of [0, 0.3, 2, 5]) {
      const s = derive({}, time);
      expect(500 * (360 - s.tempA)).toBeCloseTo(1000 * (s.tempB - 300), 8);
    }
    expect(derive({}, 0)).toMatchObject({ tempA: 360, tempB: 300, passed: 0 });
  });

  it("agrees with a sum over small steps of time", () => {
    let [a, b] = [360, 300];
    const dt = 0.001;
    for (let i = 0; i < 30_000; i++) {
      const heat = 10 * (a - b) * dt;
      a -= heat / 500;
      b += heat / 1000;
    }
    expect(derive({}, 0.5).tempA).toBeCloseTo(a, 2);
    expect(derive({}, 0.5).tempB).toBeCloseTo(b, 2);
  });

  it("is always over in the time that the graph shows, and passes no heat between equal bodies", () => {
    for (const capacityA of ends("capacityA")) for (const capacityB of ends("capacityB")) expect(derive({ bodyA: 370, bodyB: 280, capacityA, capacityB }, GASPROCESS_CONTACT_END).settled).toBe(1);
    expect(derive({ bodyA: 320, bodyB: 320 }, 0)).toMatchObject({ flow: 0, settled: 1, passed: 0 });
    expect(derive({ bodyA: 290, bodyB: 350 }).flow).toBe(-1);
  });
});

describe("slow and free expansion", () => {
  it("ends in the same state, but only the slow one does work", () => {
    const r = derive();
    expect(r.slowWork).toBeCloseTo(8.314 * 320 * Math.log(2.5), 6);
    expect(r).toMatchObject({ freeWork: 0, freeHeat: 0, freeEnergy: 0, backWork: r.slowWork, slowHeat: r.slowWork });
    expect(r.freeP2 * r.freeV2).toBeCloseTo(r.freeP1 * 10, 8);
  });
});

describe("the model", () => {
  it("keeps the scenes apart: no control of one moves another", () => {
    const groups: Record<string, [keyof GasprocessParams, string | number][]> = {
      process: [["process", "adiabatic"], ["gas", "di"], ["startTemp", 380], ["finalVolume", 8], ["endTemp", 250]],
      compare: [["compareGas", "di"], ["compareTemp", 280], ["compareVolume", 8]],
      contact: [["bodyA", 290], ["bodyB", 340], ["capacityA", 900], ["capacityB", 300]],
      free: [["freeTemp", 260], ["freeVolume", 14]],
    };
    const own = {
      process: ["gamma", "p1", "p2", "v2", "t2", "work", "heat", "energy"],
      compare: ["compareGamma", "compareP1", "isoPressure", "adiaPressure", "isoWork"],
      contact: ["tempA", "tempB", "commonTemp", "passed"],
      free: ["freeP1", "freeP2", "slowWork", "backWork"],
    } as const;
    const before = derive();
    for (const [name, changes] of Object.entries(groups)) {
      const after = derive(Object.fromEntries(changes) as Partial<GasprocessParams>);
      for (const [other, keys] of Object.entries(own)) for (const key of keys) if (other !== name) expect(after[key], `${name} moved ${key}`).toBe(before[key]);
    }
  });

  it("lists every output, all finite, and clamps what is out of range", () => {
    const r = derive({ startTemp: 9999, finalVolume: NaN, compareVolume: -5 });
    expect(Object.keys(r).sort()).toEqual([...model.outputs].sort());
    for (const v of Object.values(r)) expect(Number.isFinite(v)).toBe(true);
    expect(r).toMatchObject({ t1: 400, v2: 7, compareV2: 7 });
  });

  it("runs the contact clock with Play, rests at the end and starts again", () => {
    let s = model.initialize(P);
    s = model.advance(s, 2, P);
    expect(s.contactTime).toBeCloseTo(1, 12);
    s = model.setVariable(s, "contactTime", 99, P);
    expect(model.getVariable(s, "contactTime")).toBe(GASPROCESS_CONTACT_END);
    s = model.advance(s, 60, P);
    expect(model.derive(s, P).contactTime).toBe(GASPROCESS_CONTACT_END);
    expect(model.advance(s, 0.1, P).contactTime).toBe(0);
    expect(model.step({ t: 0, contactTime: 0 }, P, -1).contactTime).toBe(0);
  });

  it("shows the finished process in a still picture, and runs it again with Play", () => {
    expect(gasShare(0)).toBe(1);
    expect(gasShare(0.5)).toBe(0);
    expect(gasShare(2.5)).toBeCloseTo(0.5, 12);
    expect(gasShare(5)).toBe(1);
    expect(gasProcessEnd("isothermal", "mono", 300, 10, 0).work).toBe(0);
  });
});
