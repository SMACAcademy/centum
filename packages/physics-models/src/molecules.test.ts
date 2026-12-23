// Ported from Lumen physics-engine (gasbox.test.ts: speeds, degrees of freedom, free path). Centum: scenes that keep apart, sums over
// the spread of speeds, a free path counted among random targets, and the traps of temperature and √2.
import { describe, expect, it } from "vitest";
import { GAS_KB, GAS_R } from "./gas-constants";
import {
  MOLECULES_GAS_ORDER,
  MOLECULES_HOLD_ORDER,
  MOLECULES_KIND_ORDER,
  MOLECULES_KINDS,
  MOLECULES_LIMITS,
  MOLECULES_SLOWER,
  moleculesAwake,
  moleculesModel as model,
  type MoleculesParams,
  moleculesSpread,
} from "./molecules";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<MoleculesParams> = {}) => model.derive(START, { ...P, ...over });
const ends = (key: keyof typeof MOLECULES_LIMITS) => [MOLECULES_LIMITS[key][0], P[key], MOLECULES_LIMITS[key][1]];
const sum = (f: (v: number) => number, to: number, n = 20_000) => Array.from({ length: n }, (_, i) => f(((i + 0.5) * to) / n)).reduce((a, b) => a + b, 0) * (to / n);

describe("speeds", () => {
  it("are 484 m/s for oxygen and 1368 m/s for helium in the first picture, with one average energy", () => {
    const r = derive();
    expect(r.rmsA).toBeCloseTo(483.56, 1);
    expect(r.rmsB).toBeCloseTo(1367.7, 1);
    expect(r.rmsRatio).toBeCloseTo(Math.sqrt(8), 12);
    expect(r.keA).toBe(r.keB);
  });

  it("are spread so that all molecules are counted, with the right average, rms and most probable speed", () => {
    for (const speedGasA of MOLECULES_GAS_ORDER)
      for (const speedTempA of ends("speedTempA")) {
        const r = derive({ speedGasA, speedTempA });
        const f = (v: number) => moleculesSpread(v, r.probableA);
        const far = 8 * r.probableA;
        expect(sum(f, far)).toBeCloseTo(1, 6);
        expect(sum((v) => v * f(v), far) / r.averageA).toBeCloseTo(1, 6);
        expect(Math.sqrt(sum((v) => v * v * f(v), far)) / r.rmsA).toBeCloseTo(1, 6);
        expect(f(r.probableA)).toBeGreaterThan(Math.max(f(0.99 * r.probableA), f(1.01 * r.probableA)));
        expect(r.probableA).toBeLessThan(r.averageA);
        expect(r.averageA).toBeLessThan(r.rmsA);
      }
  });

  it("grow as the square root of the temperature", () => {
    expect(derive({ speedTempA: 500 }).rmsA / derive({ speedTempA: 250 }).rmsA).toBeCloseTo(Math.SQRT2, 12);
  });
});

describe("degrees of freedom", () => {
  it("are 3, 5 and 6 for rigid molecules, with γ = 5/3, 7/5 and 4/3", () => {
    const [mono, di, poly] = MOLECULES_KIND_ORDER.map((kind) => derive({ kind }));
    expect([mono!.freedom, di!.freedom, poly!.freedom]).toEqual([3, 5, 6]);
    expect([mono!.gamma, di!.gamma, poly!.gamma]).toEqual([5 / 3, 7 / 5, 4 / 3].map((g) => expect.closeTo(g, 12)));
    for (const r of [mono!, di!, poly!]) {
      expect(r.cp - r.cv).toBeCloseTo(GAS_R, 12);
      expect(r.cv).toBeCloseTo((r.freedom / 2) * GAS_R, 12);
      expect(r.moleculeEnergy / (0.5 * GAS_KB * 300)).toBeCloseTo(r.freedom, 9);
      expect(r.movingEnergy).toBe(mono!.movingEnergy);
    }
    expect(di!.cv).toBeCloseTo(20.785, 9);
    expect(di!.moleEnergy).toBeCloseTo(6235.5, 6);
  });

  it("gain two with a vibration, and none for a lone atom", () => {
    expect(derive({ motion: "vibrating" })).toMatchObject({ freedom: 7, vibration: 2 });
    expect(derive({ motion: "vibrating" }).gamma).toBeCloseTo(9 / 7, 12);
    expect(derive({ motion: "vibrating", kind: "poly" }).cv).toBeCloseTo(4 * GAS_R, 12);
    expect(derive({ motion: "vibrating", kind: "mono" })).toMatchObject({ freedom: 3, vibration: 0, vibrating: 1, awake: 0 });
  });

  it("match the measured heat capacities once the real vibrations are added", () => {
    // Fundamental wavenumbers, cm⁻¹, with how often each occurs.
    const waves: Record<string, [number, number][]> = { mono: [], di: [[2330, 1]], poly: [[2917, 1], [1534, 2], [3019, 3], [1306, 3]] };
    for (const kind of MOLECULES_KIND_ORDER) {
      const real = derive({ kind }).cv + waves[kind]!.reduce((s, [wave, times]) => s + times * GAS_R * moleculesAwake(1.4388 * wave, 300), 0);
      expect(Math.abs(real - MOLECULES_KINDS[kind].measured), kind).toBeLessThan(0.1);
    }
    expect(derive().awake).toBeLessThan(0.2);
    expect(derive({ freeTemp: 1000 }).awake).toBeCloseTo(42.4, 0);
    expect(moleculesAwake(3350, 1e6)).toBeCloseTo(1, 4);
  });
});

describe("the free path", () => {
  it("is 68 nm in the first picture, 184 diameters, with 7 × 10⁹ collisions a second", () => {
    const r = derive();
    expect(r.pathNumber / 1e25).toBeCloseTo(2.4148, 3);
    expect(r.freePath).toBeCloseTo(68.08, 1);
    expect(r.pathRatio).toBeCloseTo(184, 0);
    expect(r.pathRate / 1e9).toBeCloseTo(6.996, 2);
    expect(r.pathRate * r.pathTime).toBeCloseTo(1, 12);
  });

  it("does not depend on the temperature of a sealed gas, but grows with it at constant pressure", () => {
    const at = (pathHold: MoleculesParams["pathHold"], pathTemp: number) => derive({ pathHold, pathTemp });
    expect(at("volume", 450).freePath).toBeCloseTo(at("volume", 250).freePath, 9);
    expect(at("volume", 450).pathRate).toBeGreaterThan(at("volume", 250).pathRate);
    expect(at("pressure", 450).freePath / at("pressure", 300).freePath).toBeCloseTo(1.5, 9);
    expect(at("pressure", 450).pathRate).toBeLessThan(at("pressure", 300).pathRate);
    expect(at("volume", 300)).toMatchObject({ freePath: at("pressure", 300).freePath });
  });

  it("goes as 1/n and 1/d², and stays far longer than a molecule", () => {
    expect(derive({ pathPressure: 200 }).freePath).toBeCloseTo(derive().freePath / 2, 9);
    expect(derive({ pathDiameter: 0.25 }).freePath / derive({ pathDiameter: 0.5 }).freePath).toBeCloseTo(4, 9);
    for (const pathHold of MOLECULES_HOLD_ORDER)
      for (const pathPressure of ends("pathPressure"))
        for (const pathTemp of ends("pathTemp"))
          for (const pathDiameter of ends("pathDiameter")) {
            const r = derive({ pathHold, pathPressure, pathTemp, pathDiameter });
            expect(r.pathRatio).toBeGreaterThan(30);
            expect(r.freePath).toBeLessThan(460);
            expect(r.pathNumber).toBeLessThan(6e25);
          }
  });

  it("has √2 because the others move too: the average relative speed of two molecules is √2 times the average speed", () => {
    let seed = 5;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) + 0.5) / 4294967296;
    const gauss = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
    let [one, two] = [0, 0];
    for (let i = 0; i < 40_000; i++) {
      const [a, b] = [[gauss(), gauss(), gauss()], [gauss(), gauss(), gauss()]] as const;
      one += Math.hypot(...a);
      two += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    }
    expect(two / one).toBeCloseTo(Math.SQRT2, 1);
  });
});

describe("the model", () => {
  it("keeps the scenes apart: no control of one moves another", () => {
    const groups = {
      speeds: [{ speedGasA: "co2", speedTempA: 260, speedGasB: "n2", speedTempB: 480 }, ["speed", "rms", "ke", "average", "probable"]],
      freedom: [{ kind: "poly", motion: "vibrating", freeTemp: 900 }, ["kind", "vib", "free", "moving", "turning", "mole", "cv", "cp", "gamma", "awake"]],
      path: [{ pathHold: "pressure", pathPressure: 60, pathTemp: 440, pathDiameter: 0.3 }, ["path", "freePath"]],
    } as const;
    const before = derive();
    for (const [name, [changes, own]] of Object.entries(groups)) {
      const after = derive(changes as Partial<MoleculesParams>);
      const foreign = model.outputs.filter((key) => !own.some((o) => key.startsWith(o)) || (name === "freedom" && key === "freePath") || (name === "speeds" && key === "kind"));
      for (const key of foreign) expect(after[key], `${name} moved ${key}`).toBe(before[key]);
    }
  });

  it("lists every output, all finite, and clamps what is out of range", () => {
    const r = derive({ speedTempA: 9999, freeTemp: NaN, pathDiameter: -5 });
    expect(Object.keys(r).sort()).toEqual([...model.outputs].sort());
    for (const v of Object.values(r)) expect(Number.isFinite(v)).toBe(true);
    expect(r).toMatchObject({ speedTempA: 500, freeTemp: 200, pathDiameter: 0.25 });
  });

  it("moves each molecule with Play, the lighter gas faster, and one free path takes its real time, slowed", () => {
    const s = model.advance(START, 2, P);
    expect(s.runB / s.runA).toBeCloseTo(Math.sqrt(8), 9);
    expect(s.pathRun).toBeCloseTo(2 / (derive().pathTime * MOLECULES_SLOWER), 9);
    expect(model.step(START, P, -1)).toEqual(START);
    expect(model.step(START, P, 1).t).toBe(0.25);
  });
});
