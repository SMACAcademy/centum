// Ported from Lumen physics-engine (wavemotion.test.ts: standing waves, tube, beats, Doppler). Centum: more checks of the traps.
import { describe, expect, it } from "vitest";
import {
  dopplerArrival,
  dopplerHeard,
  SOUND_ENDS,
  SOUND_LIMITS,
  soundModel as model,
  type SoundParams,
  type SoundState,
  STAND_SYSTEMS,
  standPoints,
  standShape,
  tubeLength,
  tubeLoudness,
} from "./sound";

const P = model.defaultParams;
const START = model.initialize(P);
const derive = (over: Partial<SoundParams> = {}, state: Partial<SoundState> = {}) => model.derive({ ...START, ...state }, { ...P, ...over });

describe("standing waves", () => {
  it("a string of 0.6 m at 240 m/s has 200, 400, 600 Hz …", () => {
    expect([1, 2, 3, 4, 5].map((standN) => derive({ standN }).standF)).toEqual([200, 400, 600, 800, 1000]);
    expect(derive()).toMatchObject({ standHarm: 2, standOver: 1, standF1: 200, standLambda: 0.6, standNodes: 3, standAnti: 2 });
  });

  it("an open pipe has the same notes; a closed one starts an octave lower and has odd harmonics only", () => {
    for (const standN of [1, 2, 3, 4, 5]) expect(derive({ standAir: 340, standSystem: "open", standN }).standF).toBe(derive({ standV: 340, standN }).standF);
    expect([1, 2, 3, 4, 5].map((standN) => derive({ standSystem: "closed", standL: 0.5, standN }).standF)).toEqual([170, 510, 850, 1190, 1530]);
    // The speed set for the string does not reach the air in a pipe, and the other way round.
    expect(derive({ standSystem: "closed", standV: 400 }).standSpeed).toBe(340);
    expect(derive({ standSystem: "open", standAir: 350 }).standSpeed).toBe(350);
    expect(derive({ standAir: 350 }).standSpeed).toBe(240);
    // The third harmonic is the second overtone of a string, but the first overtone of a closed pipe.
    expect(derive({ standN: 3 })).toMatchObject({ standHarm: 3, standOver: 2 });
    expect(derive({ standSystem: "closed", standN: 2 })).toMatchObject({ standHarm: 3, standOver: 1, standNodes: 2, standAnti: 2 });
  });

  it("nodes lie where nothing moves, antinodes where the swing is greatest, λ/4 apart; an open end is an antinode", () => {
    for (const standSystem of STAND_SYSTEMS) for (const standN of [1, 2, 3, 4, 5]) {
      const { standLambda, standF, standSpeed } = derive({ standSystem, standN, standL: 0.8 });
      const { nodes, antinodes } = standPoints(standSystem, standN);
      for (const u of nodes) expect(standShape(standSystem, standN, 0.8, 0.8 * u)).toBeCloseTo(0, 9);
      for (const u of antinodes) expect(Math.abs(standShape(standSystem, standN, 0.8, 0.8 * u))).toBeCloseTo(1, 9);
      const all = [...nodes, ...antinodes].sort((a, b) => a - b);
      all.slice(1).forEach((u, i) => expect(0.8 * (u - all[i]!)).toBeCloseTo(standLambda / 4, 9));
      expect(standF * standLambda).toBeCloseTo(standSpeed, 9);
      expect(antinodes.includes(1)).toBe(standSystem !== "string");
      expect(nodes.includes(0)).toBe(standSystem !== "open");
    }
  });
});

describe("the resonance tube", () => {
  it("at 480 Hz and 20 °C is loud at 16.7 cm and 52.4 cm, and gives 343 m/s without the end correction", () => {
    const r = derive();
    expect(r).toMatchObject({ tubeFirst: 16.7, tubeSecond: 52.4, tubeE: 1.2 });
    expect(r.tubeSpeed).toBeCloseTo(342.7, 1);
    expect(r.tubeTrue).toBeCloseTo(343.0, 1);
    expect(r.tubeNaive).toBeCloseTo(320.6, 1);
    expect(r.tubeFound).toBeCloseTo(1.15, 9);
  });

  it("finds the speed to 0.4% for every fork, width and temperature, though the lengths are read to 1 mm", () => {
    for (let tubeF = 300; tubeF <= 600; tubeF += 25) for (const tubeD of [2, 4, 6]) for (const tubeTemp of [0, 20, 40]) {
      const r = derive({ tubeF, tubeD, tubeTemp });
      expect(Math.abs(r.tubeSpeed / r.tubeTrue - 1)).toBeLessThan(0.004);
      expect(r.tubeNaive).toBeLessThan(r.tubeTrue);
      expect(r.tubeSecond).toBeLessThan(SOUND_LIMITS.tubeColumn[1]);
      expect(r.tubeFirst).toBeGreaterThan(SOUND_LIMITS.tubeColumn[0]);
    }
  });

  it("is loudest at the resonances, quiet halfway, and smooth between", () => {
    const lambda = derive().tubeLambda;
    for (const m of [1, 2, 3]) {
      const at = tubeLength(m, lambda, 1.2);
      expect(tubeLoudness(at, lambda, 1.2)).toBeCloseTo(1, 9);
      expect(tubeLoudness(at + 1, lambda, 1.2)).toBeLessThan(0.9);
      expect(tubeLoudness(at + lambda / 4, lambda, 1.2)).toBeCloseTo(0.1, 2);
    }
    expect(derive({ tubeColumn: 16.7 }).tubeNear).toBe(1);
    expect(derive({ tubeColumn: 52 }).tubeNear).toBe(2);
    expect(derive().tubeNear).toBe(0);
  });
});

describe("beats", () => {
  it("come |f₁ − f₂| times a second, whichever is higher; the slow factor has half that frequency", () => {
    expect(derive()).toMatchObject({ beatFreq: 3, beatMean: 251.5, beatSlow: 1.5 });
    expect(derive({ beatF1: 253, beatF2: 250 }).beatFreq).toBe(3);
    expect(derive({ beatF2: 250 })).toMatchObject({ beatFreq: 0, beatPeriod: 0, beatNow: 100 });
    const loud = (beatT: number) => derive({}, { beatT }).beatNow;
    for (const s of [0, 1 / 3, 2 / 3, 1]) expect(loud(s)).toBeCloseTo(100, 6);
    for (const s of [1 / 6, 1 / 2, 5 / 6]) expect(loud(s)).toBeCloseTo(0, 6);
  });

  it("the sum is the slow factor times a wave of the mean frequency", () => {
    for (const t of [0.013, 0.2, 0.77]) {
      const w = 2 * Math.PI * t;
      expect(Math.cos(250 * w) + Math.cos(253 * w)).toBeCloseTo(2 * Math.cos(1.5 * w) * Math.cos(251.5 * w), 9);
    }
  });
});

describe("the Doppler effect", () => {
  it("gives 679 Hz for a source of 600 Hz that comes at 40 m/s, and 670 Hz when the listener comes at 40 m/s", () => {
    const r = derive();
    expect(r.dopHeard).toBeCloseTo((600 * 343) / 303, 9);
    expect(r.dopHeard).toBeCloseTo(679.2, 1);
    expect(derive({ dopVs: 0, dopVo: 40 }).dopHeard).toBeCloseTo(670.0, 1);
    expect(derive({ dopVs: -40 }).dopHeard).toBeCloseTo(537.3, 1);
    expect(derive({ dopVs: 0 }).dopShift).toBe(0);
    expect(derive({ dopVs: 40, dopVo: -40 }).dopHeard).toBeCloseTo(600, 9);
  });

  it("changes the wavelength only when the source moves", () => {
    expect(derive({ dopVo: 90 }).dopAhead).toBe(derive().dopAhead);
    expect(derive().dopAhead).toBeCloseTo(0.505, 9);
    expect(derive().dopBehind).toBeCloseTo(383 / 600, 9);
    const r = derive({ dopVo: 25 });
    expect(r.dopMeet / r.dopAhead).toBeCloseTo(r.dopHeard, 9);
  });

  it("is the rate at which the crests of the picture reach the listener", () => {
    for (const [vs, vo] of [[40, 0], [-100, 60], [100, 100], [70, -50]] as const) {
      const gap = dopplerArrival(1000 / 600, vs, vo) - dopplerArrival(0, vs, vo);
      expect(1000 / gap).toBeCloseTo(dopplerHeard(600, 343, vo, vs), 6);
    }
    // The crest and the listener are at one place then.
    const at = dopplerArrival(3, 40, 20);
    expect(2.4 + 40 * 3e-3 + 343 * (at - 3) * 1e-3).toBeCloseTo(6.6 - 20 * at * 1e-3, 9);
  });

  it("keeps the source slower than sound, and the two apart while the clock runs", () => {
    expect(SOUND_LIMITS.dopVs[1]).toBeLessThan(343);
    expect(6.6 - 2.4 - 0.2 * SOUND_ENDS.dopT).toBeGreaterThan(0.9);
  });
});

describe("the model", () => {
  it("runs its clocks slowly, and no slider of one scene moves another", () => {
    const state = model.advance(START, 2, P);
    expect(state).toEqual({ t: 2, beatT: 0.5, dopT: 4 });
    const base = derive();
    const scene = (id: string) => /^(stand|tube|beat|dop)/.exec(id)?.[0];
    for (const [key, range] of Object.entries(SOUND_LIMITS)) {
      const r = derive({ [key]: range[0] });
      for (const id of model.outputs) if (scene(id) !== scene(key)) expect(r[id], `${key} moves ${id}`).toBe(base[id]);
    }
  });

  it("gives finite numbers for every end of every slider, and for nonsense", () => {
    for (const [key, range] of Object.entries(SOUND_LIMITS)) for (const value of [...range, NaN, -1e9]) for (const id of model.outputs) expect(Number.isFinite(derive({ [key]: value })[id]), `${key} ${id}`).toBe(true);
    expect(model.setVariable(START, "dopT", 99, P).dopT).toBe(16);
    expect(model.setVariable(START, "nothing", 1, P)).toBe(START);
  });
});
