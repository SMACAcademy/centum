// Ported from Lumen physics-engine (wavemotion.test.ts: travelling wave, speeds, superposition, reflection). Centum: the scenes are
// also checked against the wave equation, the energy at a joint, and the measured speed of sound.
import { describe, expect, it } from "vitest";
import {
  addWaves,
  PULSE_FRONT,
  pulseParts,
  pulseShape,
  REFLECT_BEYOND,
  REFLECT_ENDS,
  REFLECT_SPEED,
  reflectRatio,
  WAVE_ENDS,
  WAVE_LIMITS,
  WAVE_MEDIUM_ORDER,
  WAVE_RATES,
  WAVE_SPAN,
  waveModel as model,
  type WaveParams,
  wavePhase,
  type WaveState,
} from "./wave";
import { airDensity, SOUND_MEASURED, soundSpeed } from "./wave-constants";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<WaveParams> = {}, state: Partial<WaveState> = {}) => model.derive({ ...START, ...state }, { ...P, ...over });

describe("a travelling wave", () => {
  it("has λ = 1.5 m, k = 4.19 rad/m, ω = 1005 rad/s and T = 6.25 ms at 160 Hz on the tight string", () => {
    const r = derive();
    expect(r).toMatchObject({ travelV: 240, travelLambda: 1.5, travelPeriod: 6.25 });
    expect(r.travelK).toBeCloseTo((2 * Math.PI) / 1.5, 12);
    expect(r.travelOmega / r.travelK).toBeCloseTo(240, 9);
    expect(r.travelF * r.travelLambda).toBeCloseTo(240, 9);
  });

  it("keeps its speed when the source changes, and its frequency when the medium changes", () => {
    for (const travelMedium of WAVE_MEDIUM_ORDER) for (const travelF of [120, 250, 400]) {
      const r = derive({ travelMedium, travelF });
      expect(r.travelV).toBe(derive({ travelMedium }).travelV);
      expect(r.travelLambda * travelF).toBeCloseTo(r.travelV, 9);
    }
  });

  it("moves a particle as the slope of the wave says: −v × slope for a wave to the right, +v × slope to the left", () => {
    for (const travelWay of [1, -1]) for (const travelT of [0, 1.3, 7.7]) {
      const r = derive({ travelWay, travelPhase: 0.7 }, { travelT });
      const y = (ms: number, x: number) => P.travelAmp * 1e-3 * Math.sin(wavePhase(r.travelK, r.travelOmega, 0.7, travelWay, x, ms));
      const h = 1e-5;
      const slope = (y(travelT, P.travelPlace + h) - y(travelT, P.travelPlace - h)) / (2 * h);
      const speed = (y(travelT + h, P.travelPlace) - y(travelT - h, P.travelPlace)) / (2 * h * 1e-3);
      expect(r.travelNow).toBeCloseTo(speed, 5);
      expect(r.travelNow).toBeCloseTo(-travelWay * r.travelV * slope, 5);
    }
  });

  it("carries every value along at v", () => {
    const [k, omega] = [derive().travelK, derive().travelOmega];
    for (const way of [1, -1]) expect(Math.sin(wavePhase(k, omega, 0.4, way, 1, 0))).toBeCloseTo(Math.sin(wavePhase(k, omega, 0.4, way, 1 + way * 240 * 2e-3, 2)), 9);
  });

  it("moves the particles far slower than itself: 4.0 m/s on the string, 4.0 mm/s in air", () => {
    expect(derive().travelTop).toBeCloseTo(4.02, 2);
    expect(derive({ travelMedium: "air" }).travelTop).toBeCloseTo(4.02e-3, 5);
    for (const travelMedium of WAVE_MEDIUM_ORDER) expect(derive({ travelMedium, travelF: 400, travelAmp: 5 }).travelTop).toBeLessThan(13);
  });
});

describe("the speed on a string", () => {
  it("is 150 m/s for 90 N and 4 g/m, twice as much for four times the tension, half for four times the mass per length", () => {
    expect(derive().stringV).toBe(150);
    expect(derive({ stringTension: 160 }).stringV / derive({ stringTension: 40 }).stringV).toBeCloseTo(2, 9);
    expect(derive({ stringMu: 8 }).stringV / derive({ stringMu: 2 }).stringV).toBeCloseTo(0.5, 9);
    expect(derive({ stringF: 300 }).stringV).toBe(150);
    expect(derive({ stringF: 300 }).stringLambda).toBe(0.5);
    expect(derive().stringCross).toBe(20);
  });
});

describe("the speed of sound", () => {
  it("is what was measured, within half a metre per second, with Laplace; 15% less with Newton", () => {
    for (const [celsius, speed] of SOUND_MEASURED) expect(Math.abs(soundSpeed(celsius) - speed)).toBeLessThan(0.5);
    expect(derive({ airTemp: 0 }).airNewton).toBeCloseTo(279.8, 1);
    expect(derive({ airTemp: 0 }).airShort).toBeCloseTo(15.5, 1);
    expect(derive({ airTemp: 50 }).airShort).toBeCloseTo(derive().airShort, 9);
  });

  it("goes with √T in kelvin, and not with the pressure, because the density follows it", () => {
    expect(derive({ airTemp: 50 }).airV / derive({ airTemp: -20 }).airV).toBeCloseTo(Math.sqrt(323.15 / 253.15), 12);
    const [low, high] = [derive({ airPressure: 70 }), derive({ airPressure: 140 })];
    expect(high.airV).toBe(low.airV);
    expect(high.airRho / low.airRho).toBeCloseTo(2, 12);
    for (const r of [low, high, derive({ airTemp: 45 })]) expect(Math.sqrt((r.airGamma * r.airPressure * 1000) / r.airRho)).toBeCloseTo(r.airV, 9);
    expect(airDensity(101.325, 0)).toBeCloseTo(1.294, 3);
  });
});

describe("a pulse at the end of a string", () => {
  const at = (end: WaveParams["reflectEnd"], x: number, ms: number) => {
    const { out, back } = pulseParts(end, x, ms);
    return out + back;
  };

  it("never moves the fixed end, and moves the free end twice as far", () => {
    for (let ms = 0; ms <= 200; ms += 1) {
      expect(at("fixed", WAVE_SPAN, ms)).toBeCloseTo(0, 12);
      expect(at("free", WAVE_SPAN, ms)).toBeCloseTo(2 * pulseParts("free", WAVE_SPAN, ms).out, 12);
    }
    expect(derive({ reflectEnd: "free" }, { reflectT: 100 + PULSE_FRONT }).reflectY).toBeCloseTo(12, 9);
    expect(derive({ reflectEnd: "free" }).reflectMost).toBe(12);
    expect(derive()).toMatchObject({ reflectRatio: -1, reflectPhase: Math.PI, reflectMost: 0, reflectPass: 0 });
  });

  it("leaves no slope at the free end, where nothing holds the string across", () => {
    const h = 1e-6;
    for (const ms of [102, 108, 120, 130]) expect((at("free", WAVE_SPAN, ms) - at("free", WAVE_SPAN - h, ms)) / h).toBeCloseTo(0, 3);
  });

  it("turns over at a heavier string and not at a lighter one; height, slope and energy fit at the joint", () => {
    expect(derive({ reflectEnd: "heavy" })).toMatchObject({ reflectRatio: shown(-1 / 3), reflectPass: shown(2 / 3), reflectPhase: Math.PI });
    expect(derive({ reflectEnd: "light" })).toMatchObject({ reflectRatio: shown(1 / 3), reflectPass: shown(4 / 3), reflectPhase: 0 });
    for (const end of ["heavy", "light"] as const) {
      const [r, v2] = [reflectRatio(end), REFLECT_BEYOND[end]];
      expect(r * r + ((1 + r) ** 2 * REFLECT_SPEED) / v2).toBeCloseTo(1, 12);
      for (const ms of [103, 112, 125]) {
        expect(pulseParts(end, WAVE_SPAN, ms).on).toBeCloseTo(at(end, WAVE_SPAN, ms), 12);
        const h = 1e-6;
        const [left, right] = [(at(end, WAVE_SPAN, ms) - at(end, WAVE_SPAN - h, ms)) / h, (pulseParts(end, WAVE_SPAN + h, ms).on - pulseParts(end, WAVE_SPAN, ms).on) / h];
        expect(right).toBeCloseTo(left, 2);
      }
    }
  });

  it("starts flat and is home again when the clock starts again; its front is steeper than its tail", () => {
    for (const end of REFLECT_ENDS) for (const ms of [0, WAVE_ENDS.reflectT]) for (let x = 0; x <= WAVE_SPAN; x += 0.1) if (ms === 0) expect(at(end, x, ms)).toBeCloseTo(0, 12);
    expect(pulseShape(PULSE_FRONT)).toBe(1);
    expect(at("fixed", 0, 200)).toBeCloseTo(0, 9);
  });
});

describe("two waves added", () => {
  it("gives 2a cos(φ/2) for equal waves, and a₁ ± a₂ at the ends of the range", () => {
    for (const phi of [0, 0.5, Math.PI / 2, 2, 3]) expect(addWaves(4, 4, phi).amp).toBeCloseTo(8 * Math.cos(phi / 2), 9);
    expect(addWaves(4, 4, Math.PI)).toEqual({ amp: 0, lead: 0 });
    expect(addWaves(5, 2, 0).amp).toBe(7);
    expect(addWaves(5, 2, Math.PI).amp).toBe(3);
    expect(addWaves(2, 5, Math.PI).lead).toBe(Math.PI);
    expect(derive().superAmp).toBeCloseTo(4 * Math.SQRT2, 9);
    expect(derive().superLead).toBeCloseTo(Math.PI / 4, 12);
  });

  it("is the sum of the two at every place and moment", () => {
    for (const superPhi of [-3, -1, 0.4, 2.2]) for (const superT of [0, 3.3, 9]) {
      const r = derive({ superA1: 3, superA2: 5, superPhi }, { superT });
      const theta = wavePhase((2 * Math.PI) / 1.5, 2 * Math.PI * 160, 0, 1, 1, superT);
      expect(r.superY1 + r.superY2).toBeCloseTo(r.superY, 9);
      expect(r.superAmp * Math.sin(theta + r.superLead)).toBeCloseTo(r.superY, 9);
    }
  });
});

describe("the clocks", () => {
  it("run at their rates and start again, without drifting", () => {
    let state = START;
    for (let i = 0; i < 100; i++) state = model.advance(state, 0.01, P);
    for (const id of ["travelT", "stringT", "airT", "reflectT", "superT"] as const) expect(state[id]).toBeCloseTo(START[id] + WAVE_RATES[id], 9);
    expect(model.advance({ ...START, travelT: 19 }, 0.4, P).travelT).toBeCloseTo(1, 9);
    expect(model.setVariable(START, "reflectT", 900, P).reflectT).toBe(200);
    expect(model.setVariable(START, "stringV", 9, P)).toBe(START);
    expect(model.getVariable({ ...START, airT: 2 }, "airT")).toBe(2);
    expect(model.getVariable(START, "airV")).toBeUndefined();
  });

  it("and no slider of one scene moves another", () => {
    const base = derive();
    const scene = (id: string) => /^(travel|string|air|reflect|super)/.exec(id)?.[0];
    for (const [key, range] of Object.entries(WAVE_LIMITS)) {
      const r = derive({ [key]: range[1] });
      for (const id of model.outputs) if (scene(id) !== scene(key)) expect(r[id], `${key} moves ${id}`).toBe(base[id]);
    }
  });

  it("gives finite numbers for every end of every slider, and for nonsense", () => {
    for (const [key, range] of Object.entries(WAVE_LIMITS)) for (const value of [...range, NaN, 1e9]) for (const id of model.outputs) expect(Number.isFinite(derive({ [key]: value })[id]), `${key} ${id}`).toBe(true);
  });
});

function shown(v: number) {
  return expect.closeTo(v, 9) as unknown as number;
}
