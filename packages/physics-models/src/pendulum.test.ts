// Ported from Lumen physics-engine (shm.test.ts: pendulum, damped and driven motion, torsion and rod). Centum: the exact formulas are
// checked against step-by-step solutions of the equations of motion.
import { fact } from "@centum/facts";
import { describe, expect, it } from "vitest";
import {
  dampedPlace,
  drivenAmplitude,
  MEASURE_LENGTHS,
  MEASURE_SLIPS,
  PENDULUM_LIMITS,
  pendulumModel as model,
  type PendulumParams,
  type PendulumState,
} from "./pendulum";
import { SHM_WORLDS, shmPendulumAngle, shmSn, shmWideFactor } from "./shm";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<PendulumParams> = {}, state: Partial<PendulumState> = {}) => model.derive({ ...START, ...state }, { ...P, ...over });
const DEG = Math.PI / 180;

/** Runge–Kutta steps for y″ = f(y, y′, t). */
function solve(f: (y: number, u: number, t: number) => number, y: number, u: number, end: number, dt = 1e-3): number {
  for (let i = 0; i < Math.round(end / dt); i++) {
    const t = i * dt;
    const [k1, l1] = [u, f(y, u, t)];
    const [k2, l2] = [u + (l1 * dt) / 2, f(y + (k1 * dt) / 2, u + (l1 * dt) / 2, t + dt / 2)];
    const [k3, l3] = [u + (l2 * dt) / 2, f(y + (k2 * dt) / 2, u + (l2 * dt) / 2, t + dt / 2)];
    const [k4, l4] = [u + l3 * dt, f(y + k3 * dt, u + l3 * dt, t + dt)];
    y += ((k1 + 2 * k2 + 2 * k3 + k4) * dt) / 6;
    u += ((l1 + 2 * l2 + 2 * l3 + l4) * dt) / 6;
  }
  return y;
}

describe("the simple pendulum", () => {
  it("has T = 1.795 s for 0.8 m, and 1.800 s in truth from 12°", () => {
    const r = derive();
    expect(r.swingFormula).toBeCloseTo(1.7952, 4);
    expect(r.swingTrue).toBeCloseTo(1.8001, 4);
    expect(r.swingExcess).toBeCloseTo(0.275, 3);
    expect(SHM_WORLDS.earth.g).toBe(fact("g").value);
  });

  it("does not ask for the mass, but the pull does", () => {
    const [light, heavy] = [derive({ swingMass: 0.1 }), derive({ swingMass: 1 })];
    expect(heavy.swingTrue).toBe(light.swingTrue);
    expect(heavy.swingPull / light.swingPull).toBeCloseTo(10, 9);
    expect(light.swingPull).toBeCloseTo(0.1 * 9.8 * Math.sin(12 * DEG), 12);
  });

  it("swings as θ″ = −(g/L) sin θ says, also from 60°", () => {
    for (const start of [2, 12, 60])
      for (const t of [0.5, 1.3, 4]) expect(shmPendulumAngle(start * DEG, Math.sqrt(9.8 / 0.8), t)).toBeCloseTo(solve((y) => -(9.8 / 0.8) * Math.sin(y), start * DEG, 0, t), 7);
  });

  it("is slower in a wide swing: 0.05% at 5°, 1.7% at 30°, 7.3% at 60°", () => {
    expect([5, 30, 60].map((a) => Number((100 * (shmWideFactor(a * DEG) - 1)).toFixed(2)))).toEqual([0.05, 1.74, 7.32]);
    expect(shmSn(0.7, 0)).toBe(Math.sin(0.7));
    // Back at the start after one true period.
    const r = derive({ swingStart: 60 });
    expect(derive({ swingStart: 60 }, { swingT: r.swingTrue }).swingAngle).toBeCloseTo(60 * DEG, 6);
  });

  it("is 2.47 times as slow on the Moon", () => {
    expect(derive({ swingWorld: "moon" }).swingFormula / derive().swingFormula).toBeCloseTo(Math.sqrt(9.8 / 1.6), 12);
    expect(derive({ swingWorld: "mars" }).swingG).toBe(3.7);
  });
});

describe("the school experiment", () => {
  it("finds g = 9.8 from the slope with an exact watch", () => {
    for (const measureLength of MEASURE_LENGTHS) expect(derive({ measureLength, measureWatch: "exact" }).measureG).toBeCloseTo(9.8, 1);
    expect(derive({ measureWatch: "exact", measureLength: 1 }).measureTotal).toBe(40.14);
  });

  it("is within 1% by hand with 20 oscillations, and worse with fewer", () => {
    const off = (measureCount: number) => Math.max(...MEASURE_LENGTHS.map((measureLength) => Math.abs(derive({ measureCount, measureLength }).measureSingle / 9.8 - 1)));
    expect(Math.abs(derive().measureOff)).toBeLessThan(1);
    expect(off(20)).toBeLessThan(0.02);
    expect(off(5)).toBeGreaterThan(off(20));
    expect(off(1)).toBeGreaterThan(0.15);
    // The slope too is worse with one oscillation, however many lengths are timed.
    for (const measureLength of MEASURE_LENGTHS) expect(Math.abs(derive({ measureCount: 1, measureLength }).measureOff)).toBeGreaterThan(2 * Math.abs(derive({ measureLength }).measureOff));
    expect(Math.max(...MEASURE_SLIPS.map(Math.abs))).toBeLessThanOrEqual(0.2);
  });
});

describe("damped", () => {
  it("obeys m a = −kx − bv", () => {
    for (const [b, m, k] of [[0.4, 1, 25], [2, 0.5, 10], [0, 2, 40]] as const) {
      const gamma = b / (2 * m);
      for (const t of [0.6, 2.5, 7]) expect(dampedPlace(0.1, b, m, k, t)).toBeCloseTo(solve((y, u) => -(k * y + b * u) / m, 0.1, -gamma * 0.1, t), 8);
    }
  });

  it("halves its amplitude in 3.47 s, always the same time, and is hardly slower", () => {
    const r = derive();
    expect(r.dampHalf).toBeCloseTo(3.4657, 4);
    for (const dampT of [1, 5]) expect(derive({}, { dampT: dampT + r.dampHalf }).dampNow / derive({}, { dampT }).dampNow).toBeCloseTo(0.5, 12);
    expect(r.dampFree).toBeCloseTo(1.2566, 4);
    expect(r.dampPeriod).toBeGreaterThan(r.dampFree);
    expect(r.dampPeriod / r.dampFree).toBeLessThan(1.001);
    expect(derive({}, { dampT: 5 }).dampEnergy).toBeCloseTo(100 * Math.exp(-2), 9);
    expect(derive({ dampB: 0 })).toMatchObject({ dampHalf: 0, dampNow: 0.1, dampShare: 100 });
  });
});

describe("driven", () => {
  it("settles to the steady amplitude and lag of the formulas", () => {
    for (const [rate, b] of [[0.6, 0.5], [0.79, 0.5], [1.2, 2]] as const) {
      const r = derive({ drivenRate: rate, drivenB: b });
      const w = 2 * Math.PI * rate;
      for (const t of [60, 60.31]) expect(solve((y, u, s) => 0.2 * Math.cos(w * s) - 25 * y - b * u, 0, 0, t)).toBeCloseTo(r.drivenAmp * Math.cos(w * t - r.drivenLag), 6);
    }
  });

  it("is largest a little below the natural frequency, more so with more damping", () => {
    for (const drivenB of [0.5, 1.5, 3]) {
      const r = derive({ drivenB });
      const rates = Array.from({ length: 14001 }, (_, i) => 0.2 + i * 1e-4);
      const top = rates.reduce((best, f) => (drivenAmplitude(0.2, f, drivenB, 25) > drivenAmplitude(0.2, best, drivenB, 25) ? f : best));
      expect(r.drivenBest).toBeCloseTo(top, 3);
      expect(r.drivenBest).toBeLessThan(r.drivenNatural);
      // `top` is the best of a grid of 0.0001 Hz, so it lies a hair below the exact peak.
      expect(r.drivenPeak).toBeCloseTo(drivenAmplitude(0.2, top, drivenB, 25), 6);
    }
    expect(derive({ drivenB: 3 }).drivenBest / derive().drivenNatural).toBeCloseTo(Math.sqrt(1 - 4.5 / 25), 9);
  });
});

describe("turning bodies", () => {
  it("has 1.57 s for the disc: I = 0.005 kg m², κ = 0.08 N m/rad", () => {
    const r = derive();
    expect(r.angularInertia).toBeCloseTo(0.005, 12);
    expect(r.angularPeriod).toBeCloseTo(Math.PI / 2, 9);
    expect(derive({ angularTwist: 90 }).angularPeriod).toBe(r.angularPeriod);
  });

  it("swings a rod as a simple pendulum of two thirds of its length", () => {
    const r = derive();
    // T = 2π√(I/mgd) with I = mL²/3 and d = L/2.
    expect(r.rodPeriod).toBeCloseTo(2 * Math.PI * Math.sqrt((0.6 ** 2 / 3) / (9.8 * 0.3)), 12);
    expect(r.rodPeriod).toBeCloseTo(2 * Math.PI * Math.sqrt(r.rodEqual / 9.8), 12);
    expect(r.rodPeriod).toBeLessThan(r.rodSimple);
  });
});

it("gives finite numbers for every setting, and keeps the scenes apart", () => {
  const scene = (id: string) => /^(swing|measure|damp|driven|angular|rod)/.exec(id)![0].replace("rod", "angular");
  const plain = derive();
  for (const key of Object.keys(PENDULUM_LIMITS) as (keyof typeof PENDULUM_LIMITS)[])
    for (const value of [-1e9, NaN, ...PENDULUM_LIMITS[key], 1e9]) {
      const r = derive({ [key]: value });
      for (const id of model.outputs as readonly (keyof typeof r)[]) {
        expect(Number.isFinite(r[id]), id).toBe(true);
        if (!/^(t|watch|turns.*)$/.test(id) && scene(id) !== scene(key)) expect(r[id], `${id} moved by ${key}`).toBe(plain[id]);
      }
    }
  const state = model.advance(START, 0.4, P);
  expect(model.setVariable(state, "swingT", 99, P)).toEqual({ ...state, swingT: 8 });
  expect(model.getVariable(state, "dampT")).toBeCloseTo(0.4, 12);
  expect(model.step(START, P, -1).swingT).toBe(0);
});
