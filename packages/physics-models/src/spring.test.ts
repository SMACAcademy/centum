// Ported from Lumen physics-engine (shm.test.ts: the block on a spring). Centum: scenes that keep apart, and an energy check against
// a separate step-by-step solution of F = −kx.
import { fact } from "@centum/facts";
import { describe, expect, it } from "vitest";
import { shmClock, shmState, shmWithin } from "./shm";
import { SPRING_ENDS, SPRING_LIMITS, springModel as model, type SpringParams, type SpringState } from "./spring";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<SpringParams> = {}, state: Partial<SpringState> = {}) => model.derive({ ...START, ...state }, { ...P, ...over });
const ends = (key: keyof typeof SPRING_LIMITS) => [SPRING_LIMITS[key][0], P[key], SPRING_LIMITS[key][1]];

describe("the block and its graphs", () => {
  it("has ω = 8 rad/s in the first picture", () => {
    const r = derive();
    expect(r.motionOmega).toBe(8);
    expect(r.motionPeriod).toBeCloseTo(0.7854, 4);
    expect(r).toMatchObject({ motionX: 0.08, motionV: 0, motionA: -5.12, motionTop: 0.64, motionMost: 5.12, motionForce: -2.56 });
    expect(r.motionSag).toBeCloseTo((0.5 * fact("g").value) / 32, 12);
    // The stretch at rest of a hanging spring gives the same period: 2π√(stretch/g).
    expect(2 * Math.PI * Math.sqrt(r.motionSag / 9.8)).toBeCloseTo(r.motionPeriod, 12);
  });

  it("obeys a = −ω²x and v² = ω²(A² − x²), with v and a the slopes of x and v", () => {
    const h = 1e-5;
    for (const motionMass of ends("motionMass"))
      for (const motionK of ends("motionK"))
        for (const motionPhase of [-2, 0, 1])
          for (const motionT of [0.3, 1.1, 2.7]) {
            const set = { motionMass, motionK, motionPhase };
            const [before, r, after] = [motionT - h, motionT, motionT + h].map((t) => derive(set, { motionT: t }));
            expect(r!.motionA).toBeCloseTo(-(motionK / motionMass) * r!.motionX, 9);
            expect(r!.motionV ** 2).toBeCloseTo((motionK / motionMass) * (r!.motionAmp ** 2 - r!.motionX ** 2), 9);
            expect((after!.motionX - before!.motionX) / (2 * h)).toBeCloseTo(r!.motionV, 6);
            expect((after!.motionV - before!.motionV) / (2 * h)).toBeCloseTo(r!.motionA, 5);
          }
  });

  it("agrees with a step-by-step solution of m a = −kx", () => {
    let [x, v] = [0.08, 0];
    const dt = 1e-5;
    for (let i = 0; i < 200_000; i++) {
      v -= (32 / 0.5) * x * (dt / 2);
      x += v * dt;
      v -= (32 / 0.5) * x * (dt / 2);
    }
    const r = derive({}, { motionT: 2 });
    expect(r.motionX).toBeCloseTo(x, 7);
    expect(r.motionV).toBeCloseTo(v, 6);
  });

  it("has a period that does not depend on the amplitude", () => {
    expect(new Set(ends("motionAmp").map((motionAmp) => derive({ motionAmp }).motionPeriod)).size).toBe(1);
  });

  it("starts in the middle with φ = ±π/2, moving left for +π/2", () => {
    expect(derive({ motionPhase: Math.PI / 2 })).toMatchObject({ motionX: 0, motionV: -0.64, motionA: 0 });
    expect(derive({ motionPhase: -Math.PI / 2 }).motionV).toBe(0.64);
  });
});

describe("the reference circle", () => {
  it("has the block as its shadow, in place, velocity and acceleration", () => {
    for (const circleT of [0, 0.4, 1.7, 3.9]) {
      const r = derive({}, { circleT });
      expect(r.circleX).toBeCloseTo(r.circleAmp * Math.cos(r.circleAngle), 12);
      // The velocity of the point is ωA along the tangent, its acceleration ω²A towards the centre.
      expect(r.circleV).toBeCloseTo(-r.circleSpeed * Math.sin(r.circleAngle), 12);
      expect(r.circleA).toBeCloseTo(-r.circlePull * Math.cos(r.circleAngle), 12);
    }
    expect(derive().circleX).toBeCloseTo(0.04, 12);
  });

  it("leaves whole turns out", () => {
    expect(shmWithin(2 * Math.PI)).toBe(0);
    expect(shmWithin(-Math.PI / 2)).toBeCloseTo(1.5 * Math.PI, 12);
    expect(derive({}, { circleT: 2 }).circleTurned).toBe(0);
  });
});

describe("energy", () => {
  it("is ½kA² = 0.2 J in all, at every moment and setting", () => {
    expect(derive()).toMatchObject({ energyPe: 0.2, energyKe: 0, energyTotal: 0.2 });
    for (const energyAmp of ends("energyAmp"))
      for (const energyMass of ends("energyMass"))
        for (const energyK of ends("energyK"))
          for (const energyT of [0, 0.37, 1.9]) expect(derive({ energyAmp, energyMass, energyK }, { energyT }).energyTotal).toBeCloseTo(0.5 * energyK * energyAmp ** 2, 12);
  });

  it("comes and goes twice in a period", () => {
    const { energyHalf } = derive();
    for (const energyT of [0.1, 0.25]) expect(derive({}, { energyT: energyT + energyHalf }).energyKe).toBeCloseTo(derive({}, { energyT }).energyKe, 9);
    expect(derive({}, { energyT: energyHalf }).energyX).toBeCloseTo(-0.1, 9);
  });
});

describe("two springs", () => {
  it("act as 12 N/m in series and 50 N/m in parallel", () => {
    const r = derive();
    expect(r).toMatchObject({ springsSeriesK: 12, springsParallelK: 50 });
    expect([r.springsOne, r.springsSeries, r.springsParallel].map((T) => Number(T.toFixed(3)))).toEqual([0.889, 1.405, 0.688]);
  });

  it("add their squared periods in series, and their inverse squares in parallel", () => {
    for (const springsK1 of ends("springsK1"))
      for (const springsK2 of ends("springsK2")) {
        const r = derive({ springsK1, springsK2 });
        const [one, two] = [springsK1, springsK2].map((k) => 2 * Math.PI * Math.sqrt(0.6 / k)) as [number, number];
        expect(r.springsSeries ** 2).toBeCloseTo(one ** 2 + two ** 2, 9);
        expect(1 / r.springsParallel ** 2).toBeCloseTo(1 / one ** 2 + 1 / two ** 2, 9);
        expect(derive({ springsK1, springsK2, springsSide: "both" }).springsParallel).toBe(r.springsParallel);
      }
  });
});

describe("playing", () => {
  it("does not depend on the size of the steps", () => {
    const run = (dt: number) => {
      let state = START;
      for (let i = 0; i < Math.round(2.4 / dt); i++) state = model.advance(state, dt, P);
      return model.derive(state, P);
    };
    const [fine, coarse] = [run(0.01), run(0.1)];
    for (const key of ["motionX", "circleX", "energyKe", "turnsSeries"] as const) expect(fine[key]).toBeCloseTo(coarse[key], 9);
  });

  it("starts each graph again at its end, and keeps the clocks apart", () => {
    expect(shmClock(2.95, 0.1, 3)).toBeCloseTo(0.05, 9);
    expect(shmClock(0, -0.05, 3)).toBe(0);
    const set = model.setVariable(START, "motionT", 9, P);
    expect(set).toEqual({ ...START, motionT: SPRING_ENDS.motionT });
    expect(model.getVariable(set, "motionT")).toBe(3);
    expect(model.setVariable(START, "nothing", 1, P)).toBe(START);
  });
});

it("gives finite numbers for every setting, and holds a wild one in its range", () => {
  for (const key of Object.keys(SPRING_LIMITS) as (keyof typeof SPRING_LIMITS)[])
    for (const value of [-1e9, NaN, ...SPRING_LIMITS[key], 1e9]) {
      const r = derive({ [key]: value });
      for (const id of model.outputs) expect(Number.isFinite(r[id as keyof typeof r]), id).toBe(true);
      expect(r[key]).toBeGreaterThanOrEqual(SPRING_LIMITS[key][0]);
      expect(r[key]).toBeLessThanOrEqual(SPRING_LIMITS[key][1]);
    }
  expect(shmState(0.1, 2, 0, 0).v).toBe(0);
});
