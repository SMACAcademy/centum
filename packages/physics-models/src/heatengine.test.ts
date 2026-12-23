// Ported from Lumen physics-engine (heatengine.test.ts). Centum: three cycles with controls of their own, checked against the area
// inside the loop and the first law on every side.
import { describe, expect, it } from "vitest";
import { GAS_ORDER, GAS_R, GASES } from "./gas-constants";
import { engineBox, engineCarnot, type EngineLoop, enginePoint, HEATENGINE_BOX, HEATENGINE_FRIDGE_RATIO, HEATENGINE_LIMITS, heatengineModel as model, type HeatengineParams } from "./heatengine";

const P = model.defaultParams;
const derive = (over: Partial<HeatengineParams> = {}, stroke = 0.5) => model.derive({ t: 0, stroke }, { ...P, ...over });
const ends = (key: keyof typeof HEATENGINE_LIMITS) => [HEATENGINE_LIMITS[key][0], P[key], HEATENGINE_LIMITS[key][1]];

/** ∮P dV round the loop, J. */
function inside(loop: EngineLoop, n = 8000) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [enginePoint(loop, (4 * i) / n), enginePoint(loop, (4 * (i + 1)) / n)];
    sum += ((a.p + b.p) / 2) * (b.v - a.v);
  }
  return sum;
}

describe("the rectangle", () => {
  it("does 480 J for 4100 J of heat in the first picture", () => {
    const r = derive();
    expect(r).toMatchObject({ cycleWork: 480, cycleIn: 4100, cycleOut: 3620, workOut: 1280, workBack: -800 });
    expect(r.cycleEta).toBeCloseTo(11.707, 3);
    expect(r.cornerA).toBeCloseTo(300.7, 1);
    expect(r.cornerC).toBeCloseTo(866, 0);
    expect(r.glowing).toBe(1);
  });

  it("has the area inside as its work, and Q₁ − Q₂ too, for each gas and corner", () => {
    for (const cycleGas of GAS_ORDER)
      for (const highPressure of ends("highPressure"))
        for (const largeVolume of ends("largeVolume")) {
          const r = derive({ cycleGas, highPressure, largeVolume });
          expect(r.cycleWork).toBeCloseTo(inside(engineBox(highPressure, largeVolume)), 6);
          expect(r.cycleIn - r.cycleOut).toBeCloseTo(r.cycleWork, 8);
          expect(r.workOut + r.workBack).toBeCloseTo(r.cycleWork, 8);
          expect(r.cycleEta).toBeLessThan(r.cycleLimit);
          expect(r.cornerC).toBeLessThan(1210);
          // Heat in from the temperatures of the corners.
          const { cv } = GASES[cycleGas];
          const nR = HEATENGINE_BOX.moles * GAS_R;
          expect(r.cycleIn).toBeCloseTo(nR * (cv * (r.cornerB - r.cornerA) + (cv + 1) * (r.cornerC - r.cornerB)), 6);
        }
  });
});

describe("the Carnot engine", () => {
  it("turns 36% of the heat into work between 500 K and 320 K", () => {
    const r = derive();
    expect(r.carnotEta).toBe(36);
    expect(r.carnotIn).toBeCloseTo(2881.4, 1);
    expect(r.carnotOut).toBeCloseTo(1844.1, 1);
    expect(r.carnotWork).toBeCloseTo(1037.3, 1);
  });

  it("has the area inside as its work, and an efficiency that depends on the temperatures only", () => {
    for (const hotTemp of ends("hotTemp"))
      for (const coldTemp of ends("coldTemp"))
        for (const expansion of ends("expansion")) {
          const r = derive({ hotTemp, coldTemp, expansion });
          expect(r.carnotWork / inside(engineCarnot(hotTemp, coldTemp, expansion))).toBeCloseTo(1, 4);
          expect(r.carnotEta).toBeCloseTo((100 * r.carnotWork) / r.carnotIn, 8);
          expect(r.carnotEta).toBeCloseTo(100 * (1 - coldTemp / hotTemp), 8);
          expect(r.carnotWork).toBeGreaterThan(0);
        }
  });

  it("adds up over the four strokes, each with Q = ΔU + W", () => {
    const strokes = [0.5, 1.5, 2.5, 3.5].map((stroke) => derive({}, stroke));
    expect(strokes.map((r) => r.strokeNow)).toEqual([0, 1, 2, 3]);
    for (const r of strokes) expect(r.strokeHeat).toBeCloseTo(r.strokeEnergy + r.strokeWork, 8);
    const sum = (key: "strokeHeat" | "strokeWork" | "strokeEnergy") => strokes.reduce((s, r) => s + r[key], 0);
    expect(sum("strokeEnergy")).toBeCloseTo(0, 8);
    expect(sum("strokeWork")).toBeCloseTo(derive().carnotWork, 6);
    expect(sum("strokeHeat")).toBeCloseTo(derive().carnotWork, 6);
    // Hot on the first stroke, cold on the third, in between on the others.
    expect(strokes[0]!.gasTemp).toBeCloseTo(500, 8);
    expect(strokes[2]!.gasTemp).toBeCloseTo(320, 8);
    for (const r of [strokes[1]!, strokes[3]!]) expect(r.gasTemp > 320 && r.gasTemp < 500).toBe(true);
  });

  it("closes: the end of each side is the start of the next", () => {
    const loop = engineCarnot(500, 320, 2);
    for (const k of [1, 2, 3, 4]) {
      const [before, after] = [enginePoint(loop, k - 1e-9), enginePoint(loop, k)];
      expect(before.v).toBeCloseTo(after.v, 6);
      expect(before.p).toBeCloseTo(after.p, 5);
    }
    expect(derive({}, 4)).toMatchObject({ strokeNow: 0, gasVolume: 5 });
  });
});

describe("the refrigerator", () => {
  it("moves 9.17 J for each joule of work between 275 K and 305 K", () => {
    const r = derive();
    expect(r.cop).toBeCloseTo(9.1667, 4);
    expect(r.pumped).toBeCloseTo(1584.8, 1);
    expect(r.fridgeWork).toBeCloseTo(172.9, 1);
    expect(r.motor).toBeCloseTo(9.818, 3);
  });

  it("gives the room the heat and the work, and needs less work for a smaller gap", () => {
    for (const insideTemp of ends("insideTemp"))
      for (const roomTemp of ends("roomTemp")) {
        const r = derive({ insideTemp, roomTemp });
        expect(r.dumped).toBeCloseTo(r.pumped + r.fridgeWork, 8);
        expect(r.cop).toBeCloseTo(r.pumped / r.fridgeWork, 8);
        expect(r.fridgeWork / inside(engineCarnot(roomTemp, insideTemp, HEATENGINE_FRIDGE_RATIO))).toBeCloseTo(1, 3);
      }
    expect(derive({ insideTemp: 285 }).cop).toBeGreaterThan(derive({ insideTemp: 255 }).cop);
  });
});

describe("the model", () => {
  it("keeps the scenes apart: no control of one moves another", () => {
    const own = { cycle: ["cycleWork", "cycleIn", "cycleEta", "cornerC"], carnot: ["carnotIn", "carnotEta", "gasVolume"], fridge: ["pumped", "cop", "motor"] } as const;
    const changes: Record<string, Partial<HeatengineParams>> = {
      cycle: { cycleGas: "di", highPressure: 120, largeVolume: 13 },
      carnot: { hotTemp: 420, coldTemp: 260, expansion: 1.5 },
      fridge: { insideTemp: 255, roomTemp: 312, leak: 30 },
    };
    const before = derive();
    for (const [name, over] of Object.entries(changes)) {
      const after = derive(over);
      for (const [other, keys] of Object.entries(own)) for (const key of keys) if (other !== name) expect(after[key], `${name} moved ${key}`).toBe(before[key]);
    }
  });

  it("lists every output, all finite, and clamps what is out of range", () => {
    const r = derive({ hotTemp: 5000, coldTemp: NaN, insideTemp: 400 }, 9);
    expect(Object.keys(r).sort()).toEqual([...model.outputs].sort());
    for (const v of Object.values(r)) expect(Number.isFinite(v)).toBe(true);
    expect(r).toMatchObject({ hotTemp: 600, coldTemp: 250, insideTemp: 285, stroke: 4 });
    // The two bodies of a scene can never change places.
    expect(HEATENGINE_LIMITS.coldTemp[1]).toBeLessThan(HEATENGINE_LIMITS.hotTemp[0]);
    expect(HEATENGINE_LIMITS.insideTemp[1]).toBeLessThan(HEATENGINE_LIMITS.roomTemp[0]);
  });

  it("goes round with Play and steps by a quarter of a side", () => {
    const s = model.advance({ t: 0, stroke: 3.9 }, 1, P);
    expect(s.stroke).toBeCloseTo(0.3, 12);
    expect(model.step({ t: 0, stroke: 0 }, P, -1).stroke).toBe(3.75);
    expect(model.step({ t: 0, stroke: 3.75 }, P, 1).stroke).toBe(0);
    expect(model.getVariable(model.setVariable({ t: 0, stroke: 1 }, "stroke", 7, P), "stroke")).toBe(4);
  });
});
