// Ported from Lumen physics-engine@83050d8 (cmass.test.ts). Centum: the five scenes kept, Lumen's opening values pinned here for
// its hand-worked cases, the block let go on the spring, and the labs' own openings.
import { describe, expect, it } from "vitest";
import { CMASS_INITIAL, CMASS_RANGES, cmassLoop, cmassModel as model, type CmassState } from "./cmass";

const deg = (d: number) => (d * Math.PI) / 180;
/** Lumen's opening values, which most of the values below were worked for. */
const LUMEN: CmassState = {
  ...CMASS_INITIAL,
  mA: 1, mB: 2, mC: 1, xB: 0.3,
  shellSpeed: 20, shellAngle: deg(45),
  puckM1: 1, puckM2: 1, puckU: 2, puckOffset: 0.5,
  springK: 200, springX2: 0.2,
  loopV0: 8, loopR: 1, loopMass: 0.5,
};
const derive = (state: Partial<CmassState> = {}) => model.derive({ ...LUMEN, ...state }, {});

describe("the centre of mass of a rod", () => {
  it("is the mass-weighted average position, Σmx / Σm", () => {
    // 2 kg at 0 and 3 kg at 1 m: (0 + 3) / 5 = 0.6 m.
    expect(derive({ mA: 2, mB: 0, mC: 3 }).xcm).toBeCloseTo(0.6, 12);
    // 1 kg at each end and 2 kg at 0.3 m: (0.6 + 1) / 4 = 0.4 m.
    expect(derive({ mA: 1, mB: 2, mC: 1, xB: 0.3 })).toMatchObject({ rodMass: 4 });
    expect(derive({ mA: 1, mB: 2, mC: 1, xB: 0.3 }).xcm).toBeCloseTo(0.4, 12);
    expect(derive({ mA: 1, mB: 2, mC: 1, xB: 0.2 }).xcm).toBeCloseTo(0.35, 12);
    expect(derive({ mA: 1, mB: 2, mC: 1, xB: 0.8 }).xcm).toBeCloseTo(0.65, 12);
  });
});

describe("the exploding shell", () => {
  it("would land R = u² sin 2θ / g away: 40.8 m at 20 m/s and 45°", () => {
    const r = derive({ shellSpeed: 20, shellAngle: deg(45) });
    expect(r.shellRange).toBeCloseTo(400 / 9.8, 9);
    expect(r.shellHeight).toBeCloseTo(200 / 19.6, 9);
    expect(r.shellFlight).toBeCloseTo((40 * Math.SQRT1_2) / 9.8, 9);
  });

  it("sends one half 3R/2 when the other is stopped dead at the top", () => {
    const r = derive({ shellSpeed: 20, shellAngle: deg(45), fragShare: 0.5, fragVelocity: 0 });
    expect(r.land1).toBeCloseTo(r.shellRange / 2, 9);
    expect(r.land2).toBeCloseTo((3 * r.shellRange) / 2, 9);
    expect(r.land2).toBeCloseTo(61.22, 2);
    expect(r.frag2Velocity).toBeCloseTo(2 * 20 * Math.SQRT1_2, 9);
  });

  it("keeps the centre of mass on the old parabola however it bursts", () => {
    for (const [share, v1] of [[0.5, 0], [0.25, -10], [0.8, 30]] as const) {
      const flight = derive({ fragShare: share, fragVelocity: v1 }).shellFlight;
      expect(derive({ fragShare: share, fragVelocity: v1 }).cmLand).toBeCloseTo(derive().shellRange, 9);
      for (const t of [0.3, flight / 2 + 0.1, flight - 0.05]) {
        const r = derive({ fragShare: share, fragVelocity: v1, t });
        expect(share * r.frag1X + (1 - share) * r.frag2X, `${share} at ${t}`).toBeCloseTo(r.cmX, 9);
      }
    }
  });

  it("bursts at the top and lands both pieces together", () => {
    const flight = derive().shellFlight;
    expect(derive({ t: flight / 2 - 0.01 }).shellExploded).toBe(0);
    expect(derive({ t: flight / 2 + 0.01 }).shellExploded).toBe(1);
    expect(derive({ t: flight + 0.01 })).toMatchObject({ shellLanded: 1, cmY: 0, fragY: 0 });
  });
});

describe("a glancing collision of two pucks", () => {
  it("sends equal masses off at right angles when it is elastic", () => {
    for (const offset of [0.2, 0.5, 0.8]) {
      const r = derive({ puckM1: 1, puckM2: 1, puckE: 1, puckOffset: offset });
      expect(r.puckSeparation, `${offset}`).toBeCloseTo(Math.PI / 2, 12);
      expect(r.keLost).toBeCloseTo(0, 12);
    }
  });

  it("sends the struck puck along the line of centres: 30° below for an offset of 0.5", () => {
    const r = derive({ puckM1: 1, puckM2: 1, puckU: 2, puckE: 1, puckOffset: 0.5 });
    expect(r.puckDeflect2).toBeCloseTo(deg(30), 12);
    expect(r.puckDir1).toBeCloseTo(deg(60), 12);
    expect(r.puckV2).toBeCloseTo(Math.sqrt(3), 12);
    expect(r.puckV1).toBeCloseTo(1, 12);
  });

  it("conserves momentum in both directions, elastic or not", () => {
    for (const [m1, m2, e, offset] of [[1, 1, 0.5, 0.6], [2, 0.5, 0.2, 0.3], [0.5, 3, 1, 0.7]] as const) {
      const r = derive({ puckM1: m1, puckM2: m2, puckE: e, puckOffset: offset, puckU: 3 });
      expect(r.pxAfter).toBeCloseTo(r.pxBefore, 12);
      expect(r.pyAfter).toBeCloseTo(0, 12);
    }
  });

  it("loses ½·(m₁m₂/(m₁+m₂))(1 − e²)uₙ²: 0.48 J for 1 kg on 1 kg at 2 m/s, offset 0.6, e = 0.5", () => {
    const r = derive({ puckM1: 1, puckM2: 1, puckU: 2, puckE: 0.5, puckOffset: 0.6 });
    expect(r.keBefore).toBe(2);
    expect(r.keLost).toBeCloseTo(0.48, 12);
    expect(r.keLostPercent).toBeCloseTo(24, 10);
    // Head on: 0.5 and 1.5 m/s afterwards.
    const head = derive({ puckM1: 1, puckM2: 1, puckU: 2, puckE: 0.5, puckOffset: 0 });
    expect(head.puckV1x).toBeCloseTo(0.5, 12);
    expect(head.puckV2x).toBeCloseTo(1.5, 12);
    expect(head.keLost).toBeCloseTo(0.75, 12);
    expect(head.puckSeparation).toBe(0);
  });

  it("brings the pucks into contact at the meeting time", () => {
    const r = derive({ puckOffset: 0.5, puckU: 2 });
    const at = derive({ puckOffset: 0.5, puckU: 2, t: r.puckMeet });
    expect(Math.hypot(at.puck1X - at.puck2X, at.puck1Y - at.puck2Y)).toBeCloseTo(0.2, 9);
    expect(derive({ t: r.puckMeet - 0.01 }).puckCollided).toBe(0);
  });
});

describe("work by a spring", () => {
  it("is the area under F = −kx: ½kx²", () => {
    expect(derive({ springK: 200, springX1: 0, springX2: 0.2 })).toMatchObject({ springForce: -40 });
    expect(derive({ springK: 200, springX1: 0, springX2: 0.2 }).workHand).toBeCloseTo(4, 12);
    expect(derive({ springK: 200, springX1: 0, springX2: 0.2 }).workSpring).toBeCloseTo(-4, 12);
    expect(derive({ springK: 200, springX1: 0.1, springX2: 0.3 }).workHand).toBeCloseTo(8, 12);
  });

  it("is positive for the spring as it relaxes, and nothing from −x to +x", () => {
    expect(derive({ springX1: 0.2, springX2: 0 }).workSpring).toBeCloseTo(4, 12);
    expect(derive({ springX1: -0.2, springX2: 0.2 }).workSpring).toBe(0);
    expect(derive({ springX1: 0, springX2: -0.2 }).workSpring).toBeCloseTo(-4, 12);
  });
});

describe("the block let go on the spring", () => {
  const start = { springK: 40, springX2: 0.3, springMass: 2.5 };

  it("trades ½kx² for ½mv² and keeps the total: 1.8 J, so 1.2 m/s at the natural length", () => {
    expect(derive(start).springVmax).toBeCloseTo(1.2, 12);
    const period = 2 * Math.PI * Math.sqrt(2.5 / 40);
    for (const t of [0, 0.2, 0.7, 3.3]) {
      const r = derive({ ...start, t });
      expect(r.springKinetic + r.springNow, `${t}`).toBeCloseTo(1.8, 12);
      expect(r.springTotal).toBeCloseTo(1.8, 12);
    }
    const middle = derive({ ...start, t: period / 4 });
    expect(middle.springX).toBeCloseTo(0, 12);
    expect(middle.springV).toBeCloseTo(-1.2, 12);
    expect(middle.springNow).toBeCloseTo(0, 12);
    expect(derive({ ...start, t: period / 2 }).springX).toBeCloseTo(-0.3, 12);
  });

  it("obeys F = ma as it runs", () => {
    const h = 1e-4;
    for (const t of [0.1, 0.9]) {
      const a = (derive({ ...start, t: t + h }).springV - derive({ ...start, t: t - h }).springV) / (2 * h);
      expect(2.5 * a).toBeCloseTo(derive({ ...start, t }).springForce, 5);
    }
  });
});

describe("the vertical circle", () => {
  it("needs √(5gr) at the bottom and √(gr) at the top: 7 m/s and 3.13 m/s for r = 1 m", () => {
    const r = derive({ loopR: 1, loopV0: 7 });
    expect(r.loopMinBottom).toBeCloseTo(7, 9);
    expect(r.loopMinTop).toBeCloseTo(Math.sqrt(9.8), 12);
    expect(r.loopFate).toBe(2);
    expect(r.loopTop).toBeCloseTo(Math.sqrt(9.8), 6);
    expect(r.tensionTop).toBeCloseTo(0, 9);
    expect(derive({ loopR: 1, loopV0: 6.9 }).loopFate).toBe(1);
  });

  it("pulls 6mg harder at the bottom than at the top", () => {
    const r = derive({ loopR: 1, loopV0: 8, loopMass: 0.5 });
    expect(r.tensionBottom).toBeCloseTo(36.9, 9);
    expect(r.tensionTop).toBeCloseTo(7.5, 9);
    expect(r.tensionDiff).toBeCloseTo(29.4, 9);
    expect(derive({ loopR: 1.5, loopV0: 9.5, loopMass: 1.2 }).tensionDiff).toBeCloseTo(6 * 1.2 * 9.8, 9);
  });

  it("goes slack where cos φ = (2gr − v₀²)/(3gr): 1.56 m up at 6 m/s", () => {
    const r = derive({ loopR: 1, loopV0: 6 });
    expect(r.loopFate).toBe(1);
    expect(Math.cos(r.leaveAngle)).toBeCloseTo((19.6 - 36) / 29.4, 12);
    expect(r.leaveHeight).toBeCloseTo(45.8 / 29.4, 12);
    expect(derive({ loopR: 1, loopV0: 4 })).toMatchObject({ loopFate: 0, leaveHeight: 0 });
  });

  it("follows the circle until then, and falls inside it afterwards", () => {
    const early = cmassLoop(6, 1, 0.5, 0.1);
    expect(Math.hypot(early.x, early.y)).toBeCloseTo(1, 9);
    expect(early.slack).toBe(0);
    // Energy holds on the string: v² = v₀² − 2g·(height above the bottom).
    expect(early.speed ** 2).toBeCloseTo(36 - 2 * 9.8 * (early.y + 1), 4);
    const late = cmassLoop(6, 1, 0.5, 1.2);
    expect(late.slack).toBe(1);
    expect(late.tension).toBe(0);
    expect(Math.hypot(late.x, late.y)).toBeLessThanOrEqual(1 + 1e-3);
  });

  it("swings like a pendulum below the centre when too slow", () => {
    const r = derive({ loopR: 1, loopV0: 3 });
    expect(r.swingAngle).toBeCloseTo(Math.acos(1 - 9 / 19.6), 12);
    for (const t of [0.4, 1.3, 3]) {
      const s = derive({ loopR: 1, loopV0: 3, t });
      expect(Math.abs(s.loopPhi), `${t}`).toBeLessThanOrEqual(r.swingAngle + 1e-3);
      expect(s.loopTension).toBeGreaterThan(0);
    }
  });
});

describe("the labs' own openings", () => {
  const open = (state: Partial<CmassState> = {}) => model.derive({ ...model.initialize({}), ...state }, {});

  it("XI-6: 1 kg and 4 kg balance 0.8 m from the 1 kg; the shell would land 69.3 m away and halves land at 34.6 m and 103.9 m", () => {
    expect(open().xcm).toBeCloseTo(0.8, 12);
    const r = open();
    expect(r.shellHeight).toBeCloseTo(10, 9);
    expect(r.shellRange).toBeCloseTo(80 * Math.sin(deg(60)), 9);
    expect(r.shellRange).toBeCloseTo(69.28, 2);
    expect(r.land1).toBeCloseTo(34.64, 2);
    expect(r.land2).toBeCloseTo(103.92, 2);
  });

  it("XI-5: the pucks leave at 1.5 and 2 m/s, a 3-4-5 triangle; the loop's tensions are 45.58 N and 4.42 N", () => {
    const r = open();
    expect(r.puckV1).toBeCloseTo(1.5, 12);
    expect(r.puckV2).toBeCloseTo(2, 12);
    expect(r.puckSeparation).toBeCloseTo(Math.PI / 2, 12);
    expect(r.loopFate).toBe(2);
    expect(r.tensionBottom).toBeCloseTo(45.58, 10);
    expect(r.tensionTop).toBeCloseTo(4.42, 10);
  });
});

describe("the model", () => {
  it("clamps every variable to its range", () => {
    const s = model.setVariable(CMASS_INITIAL, "loopV0", 99, {});
    expect(s.loopV0).toBe(10);
    expect(model.setVariable(CMASS_INITIAL, "springK", -5, {}).springK).toBe(20);
    expect(model.setVariable(CMASS_INITIAL, "nope", 3, {})).toBe(CMASS_INITIAL);
    expect(model.getVariable(CMASS_INITIAL, "xB")).toBe(0.4);
  });

  it("runs the clock to its end and stops", () => {
    let s = model.initialize({});
    for (let i = 0; i < 300; i++) s = model.advance(s, 0.1, {});
    expect(s.t).toBe(6);
    expect(model.step({ ...s, t: 3.24 }, {}, 1).t).toBeCloseTo(3.3, 12);
    expect(model.step({ ...s, t: 0 }, {}, -1).t).toBe(0);
  });

  it("numbers every output at the corners of every range", () => {
    const keys = Object.keys(CMASS_RANGES) as (keyof CmassState)[];
    for (const corner of [0, 1]) {
      for (const t of [0, 2.5, 6]) {
        const state = Object.fromEntries(keys.map((k) => [k, CMASS_RANGES[k][corner]])) as unknown as CmassState;
        const r = model.derive({ ...state, t }, {});
        for (const key of model.outputs) {
          expect(Number.isFinite(r[key]), `${corner} ${t} ${key}`).toBe(true);
          expect(Object.is(r[key], -0), `−0 in ${key}`).toBe(false);
        }
      }
    }
  });
});
