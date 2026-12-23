// Ported from Lumen physics-engine@83050d8 (orbits.test.ts). Centum: real units, checked against hand-worked numbers; the
// velocity against a numerical derivative; long thin ellipses and barely escaping launches; the Kepler scene.
import { describe, expect, it } from "vitest";
import {
  ORBITS_ESCAPE_REACH,
  ORBITS_LIMITS,
  orbitsEccentricAnomaly,
  orbitsEllipseAt,
  orbitsLaunch,
  orbitsLaunchAt,
  orbitsModel as model,
  type OrbitsParams,
} from "./orbits";

const P = model.defaultParams;
const R = 6400;
const at = (over: Partial<OrbitsParams> = {}, t = 0, tk = 0) => model.derive({ t, tk }, { ...P, ...over });

describe("speeds at a given height", () => {
  it("1600 km up: 7.07 km/s for a circle, 10.0 km/s to escape", () => {
    // r = 8000 km: √(4.002 × 10¹⁴ ÷ 8 × 10⁶) = 7073 m/s.
    expect(at().circularSpeed).toBeCloseTo(7.0728, 4);
    expect(at().escapeSpeed).toBeCloseTo(10.0025, 4);
  });

  it("escape speed is always √2 times the circular speed, and both fall with height", () => {
    for (const launchHeight of [200, 6400, 36000]) expect(at({ launchHeight }).escapeSpeed / at({ launchHeight }).circularSpeed).toBeCloseTo(Math.SQRT2, 12);
    expect(at({ launchHeight: 19200 }).circularSpeed).toBeCloseTo(at({ launchHeight: 6400 }).circularSpeed / Math.SQRT2, 12);
  });

  it("twice the mass needs √2 times the speed", () => {
    expect(at({ planetMass: 2 }).circularSpeed / at().circularSpeed).toBeCloseTo(Math.SQRT2, 12);
  });

  it("the graze speed is the slowest launch that misses the ground", () => {
    const { grazeSpeed } = at();
    expect(grazeSpeed).toBeCloseTo(6.668, 3);
    expect(at({ launchSpeed: grazeSpeed + 0.001 }).crashes).toBe(0);
    expect(at({ launchSpeed: grazeSpeed - 0.001 }).crashes).toBe(1);
  });
});

describe("what a launch does", () => {
  it("falls back, circles, flies an ellipse or escapes, as the speed goes up", () => {
    const outcomes = [4, 6.6, 6.8, 7.07, 8.5, 10, 10.01, 12].map((launchSpeed) => at({ launchSpeed }).outcome);
    expect(outcomes).toEqual([0, 0, 2, 1, 2, 2, 3, 3]);
  });

  it("the speed slider can hit a circle at every height and mass", () => {
    for (const planetMass of [1, 1.5, 2]) {
      for (const launchHeight of [200, 1600, 9900, 36000]) {
        const { circularSpeed } = at({ planetMass, launchHeight });
        expect(at({ planetMass, launchHeight, launchSpeed: Math.round(circularSpeed * 100) / 100 }).outcome).toBe(1);
      }
    }
  });

  it("at 8.5 km/s from 1600 km: an ellipse from 8000 km out to 20 791 km, once round in 286 min", () => {
    const r = at();
    expect(r.nearest).toBeCloseTo(8000, 6);
    expect(r.launchNearest).toBe(1);
    // a = r ÷ (2 − v²r/GM), farthest = 2a − r.
    const a = 8000 / (2 - (8.5 ** 2 * 8000) / 4.002e5);
    expect(r.farthest).toBeCloseTo(2 * a - 8000, 6);
    expect(r.period).toBeCloseTo((2 * Math.PI * Math.sqrt(a ** 3 / 4.002e5)) / 60, 6);
    expect(r.launchEccentricity).toBeCloseTo(1 - 8000 / a, 9);
  });

  it("a slower launch makes the launch point the farthest one", () => {
    const r = at({ launchSpeed: 6.8 });
    expect(r.launchNearest).toBe(0);
    expect(r.farthest).toBeCloseTo(8000, 6);
    expect(r.nearest).toBeGreaterThan(R);
  });

  it("the sign of the energy decides: negative stays, zero or more leaves", () => {
    expect(at({ launchSpeed: 10 }).energyPerKg).toBeLessThan(0);
    expect(at({ launchSpeed: 10.01 }).energyPerKg).toBeGreaterThan(0);
    // A circle: −GM/2r = −25 MJ on each kilogram.
    expect(at({ launchSpeed: Math.sqrt(4.002e5 / 8000) }).energyPerKg / 1e6).toBeCloseTo(-25.0125, 6);
  });
});

describe("flying it", () => {
  const SPEEDS = [4, 6.8, 7.07, 8.5, 9.9, 10, 10.003, 10.01, 12, 15];

  it("starts at the launch point, moving straight across at the launch speed", () => {
    for (const launchSpeed of SPEEDS) {
      const r = at({ launchSpeed });
      expect(r.x).toBeCloseTo(8000, 5);
      expect(r.y).toBeCloseTo(0, 5);
      expect(r.vx).toBeCloseTo(0, 6);
      expect(r.vy).toBeCloseTo(launchSpeed, 6);
    }
  });

  it("the velocity is the rate the position changes, and energy and angular momentum hold", () => {
    for (const launchSpeed of SPEEDS) {
      const o = orbitsLaunch({ ...P, launchSpeed });
      for (const t of [60, 400, 1000]) {
        const [a, b, c] = [orbitsLaunchAt(o, t - 0.5), orbitsLaunchAt(o, t), orbitsLaunchAt(o, t + 0.5)];
        expect(b.vx).toBeCloseTo(c.x - a.x, 4);
        expect(b.vy).toBeCloseTo(c.y - a.y, 4);
        expect((b.vx ** 2 + b.vy ** 2) / 2 - o.mu / b.r).toBeCloseTo(o.energy, 6);
        expect((b.x * b.vy - b.y * b.vx) / o.h).toBeCloseTo(1, 8);
      }
    }
  });

  it("a launch that falls back stops on the ground, and the clock stops with it", () => {
    const params = { ...P, launchSpeed: 4 };
    const { impactTime } = model.derive({ t: 0, tk: 0 }, params);
    expect(impactTime).toBeGreaterThan(5);
    const end = model.advance({ t: impactTime - 1, tk: 0 }, 5, params);
    expect(end.t).toBeCloseTo(impactTime, 9);
    expect(model.derive(end, params)).toMatchObject({ landed: 1 });
    expect(model.derive(end, params).r).toBeCloseTo(R, 5);
    expect(model.derive({ t: impactTime * 0.9, tk: 0 }, params).landed).toBe(0);
    expect(at({ launchSpeed: 4 }).period).toBe(0);
  });

  it("a closed orbit comes back to where it started, and goes round again", () => {
    const { period } = at();
    expect(at({}, period - 1e-6).x).toBeCloseTo(8000, 3);
    expect(model.advance({ t: period - 5, tk: 0 }, 1, P).t).toBeCloseTo(5, 9);
    expect(model.step({ t: 0, tk: 0 }, P, 1).t).toBeCloseTo(period / 12, 9);
    expect(model.step({ t: 0, tk: 0 }, P, -1).t).toBeCloseTo((11 * period) / 12, 9);
    expect(at({}, period / 2).r).toBeCloseTo(at().farthest, 5);
  });

  it("an escape only ever gets further away, and is followed to ten Earth radii", () => {
    for (const launchSpeed of [10.003, 10.01, 12, 15]) {
      const params = { ...P, launchSpeed };
      const end = model.setVariable({ t: 0, tk: 0 }, "t", 1e9, params);
      expect(model.derive(end, params).r / ORBITS_ESCAPE_REACH).toBeCloseTo(1, 5);
      let last = 0;
      for (let i = 0; i <= 10; i++) {
        const { r } = model.derive({ t: (end.t * i) / 10, tk: 0 }, params);
        expect(r).toBeGreaterThan(last);
        last = r;
      }
    }
  });
});

describe("Kepler’s equation", () => {
  it("is solved for every ellipse, however thin", () => {
    for (const e of [0, 0.3, 0.9, 0.999, 0.999999]) {
      for (let i = 0; i <= 40; i++) {
        const m = (i / 40) * 2 * Math.PI * 0.99999;
        const E = orbitsEccentricAnomaly(m, e);
        expect(E - e * Math.sin(E), `e ${e}, M ${m}`).toBeCloseTo(m, 10);
      }
    }
  });
});

describe("the Kepler scene", () => {
  it("a = 25 600 km, e = 0.6: from 10 240 km to 40 960 km, once round in 11.3 h, four times as fast at the near end", () => {
    const r = at();
    expect(r.perigee).toBeCloseTo(10240, 6);
    expect(r.apogee).toBeCloseTo(40960, 6);
    expect(r.keplerPeriod).toBeCloseTo(11.3, 2);
    expect(r.perigeeSpeed).toBeCloseTo(7.908, 3);
    expect(r.perigeeSpeed / r.apogeeSpeed).toBeCloseTo(4, 9);
    expect(r.speedRatio).toBeCloseTo(4, 9);
    expect(r.kr).toBeCloseTo(r.perigee, 6);
    expect(r.kSpeed).toBeCloseTo(r.perigeeSpeed, 9);
  });

  it("T² ∝ a³: the ratio is 4π²/GM for every ellipse, and halves for twice the mass", () => {
    for (const semiMajor of [16500, 30000, 45000]) {
      for (const eccentricity of [0, 0.6]) {
        const r = at({ semiMajor, eccentricity });
        expect((r.keplerPeriod * 3600) ** 2 / (semiMajor * 1000) ** 3 / r.lawRatio).toBeCloseTo(1, 12);
        expect((r.periodSquared * 3600 ** 2) / (r.axisCubed * 1e22) / r.lawRatio).toBeCloseTo(1, 12);
      }
    }
    expect(at().lawRatio * 1e14).toBeCloseTo(9.865, 3);
    expect(at({ planetMass: 2 }).lawRatio / at().lawRatio).toBeCloseTo(0.5, 12);
    expect(at({ semiMajor: 42200 }).keplerPeriod).toBeCloseTo(23.9, 1);
  });

  it("sweeps equal areas in equal times, at the rate it reads out", () => {
    const T = at().keplerPeriod;
    const swept = (from: number, to: number) => {
      let area = 0;
      for (let i = 0; i < 400; i++) {
        const [p, q] = [i, i + 1].map((k) => orbitsEllipseAt(25600, 0.6, (from + ((to - from) * k) / 400) / T));
        area += (p!.x * q!.y - p!.y * q!.x) / 2;
      }
      return area;
    };
    for (const from of [0, 2, 5.2, 9]) expect(swept(from, from + 1) / at().areaRate).toBeCloseTo(1, 3);
  });

  it("the velocity is the rate the position changes", () => {
    for (const tk of [0.3, 3, 8]) {
      const [a, b, c] = [at({}, 0, tk - 1e-4), at({}, 0, tk), at({}, 0, tk + 1e-4)];
      expect(b.kvx).toBeCloseTo((c.kx - a.kx) / 0.72, 4);
      expect(b.kvy).toBeCloseTo((c.ky - a.ky) / 0.72, 4);
      expect(Math.hypot(b.kvx, b.kvy)).toBeCloseTo(b.kSpeed, 9);
    }
  });

  it("never lets the ellipse reach the ground", () => {
    expect(ORBITS_LIMITS.semiMajor[0] * (1 - ORBITS_LIMITS.eccentricity[1])).toBeGreaterThan(R);
  });
});

describe("as a model", () => {
  it("numbers every output, at both ends of every range and on both clocks", () => {
    for (let mask = 0; mask < 32; mask++) {
      const over = Object.fromEntries(Object.entries(ORBITS_LIMITS).map(([k, v], i) => [k, v[(mask >> i) & 1]])) as Partial<OrbitsParams>;
      for (const t of [0, 7, 5000]) {
        const r = at(over, t, t);
        for (const key of model.outputs) {
          expect(Number.isFinite(r[key]), `${key} for ${JSON.stringify(over)}`).toBe(true);
          expect(Object.is(r[key], -0), key).toBe(false);
        }
      }
    }
  });

  it("keeps the two clocks apart", () => {
    const next = model.setVariable({ t: 3, tk: 1 }, "tk", 2, P);
    expect(next).toEqual({ t: 3, tk: 2 });
    expect(model.setVariable(next, "t", 9, P)).toEqual({ t: 9, tk: 2 });
    expect(model.advance({ t: 0, tk: 0 }, 1, P)).toEqual({ t: 10, tk: 1 });
  });
});
