import { curveParams, diodeForwardCurrent, sceneProblems, type CircuitFigure, type CurveFigure, type LongQuestion, type McqQuestion, type NumericQuestion, type OrderQuestion, type Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { semiconductorModel, type SemiconductorParams, type SemiconductorState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-14 (rulings-2-phy12-14). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser and re-solves the circuit from first principles (Kirchhoff's rules with the diode model the
 * prompt states, the turns ratio, √2 between rms and peak), never with the template's code or @centum/modern-sim.
 * Seeds start after the report's 1–3; every branch a generator can take is forced to appear; every wrong option is
 * checked against its named mistake; every diode and rectifier item is probed for its bias, which diode conducts and
 * the sign of its output; and the Discover lab's Watch steps, predictions, challenges and cards are run on the model.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const SI = 0.7;
const GE = 0.2;

/** The numbers in a prompt, in order: a minus sign kept, subscripts (D₁) and words ignored, 4:1 read as 4 and 1. */
function nums(prompt: string): number[] {
  return [...prompt.replace(/−/g, '-').matchAll(/(?<![\w.])-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-14.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
/** Every question the template builds over the probe seeds (rejected seeds skipped). */
const built = (name: string): Question[] =>
  SEEDS.flatMap((seed) => {
    try {
      return [buildQuestion(byId(name), seed).question];
    } catch {
      return [];
    }
  });
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};
/** The option a named mistake leads to, or undefined if the item does not offer it. */
const option = (q: Question, mistake: string) => {
  const m = q as McqQuestion;
  const e = m.errors.find((x) => x.mistake.startsWith(mistake));
  return e ? m.options.find((o) => o.id === e.value)!.text : undefined;
};
/** The number in an option such as “12.4 mA”. */
const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);
/** An option reading `x` mA, to the three figures it is shown with. */
function expectMilliamps(text: string | undefined, x: number, what: string) {
  expect(text, what).toBeDefined();
  expect(text!, what).toMatch(/ mA$/);
  expect(Math.abs(lead(text!) - x), `${what}: ${text} vs ${x}`).toBeLessThanOrEqual(0.006 * Math.abs(x) + 1e-12);
}

/** A numeric question's exact value and shown answer agree with x, off any rounding boundary. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
}

/** The wrong value named `mistake` is `value` exactly, if the kit kept it (it drops values within 2% of the answer). */
function expectError(q: Question, mistake: string, value: number) {
  const nq = q as NumericQuestion;
  const e = nq.errors.find((x) => x.mistake.startsWith(mistake));
  if (!e) {
    expect(Math.abs(value - nq.exact!), `${q.id}: "${mistake}" missing though ${value} is far from the answer`).toBeLessThanOrEqual(0.02 * Math.abs(nq.exact!) + 1e-9 * Math.abs(value));
    return;
  }
  expect(Math.abs(e.value - value), `${q.id}: "${mistake}" shows ${e.value}, the mistake gives ${value}`).toBeLessThanOrEqual(1e-9 * Math.abs(value));
}

const material = (prompt: string) => (/germanium/.test(prompt) ? 'germanium' : 'silicon');
const kneeOf = (m: string) => (m === 'germanium' ? GE : SI);
const scene = (q: Question) => (q.figure as CircuitFigure | undefined)?.scene;
const reversedFigure = (q: Question) => (q.figure as CircuitFigure).params.reversed === 1;

describe('phy12-14 probes: one diode in a loop', () => {
  it('series-ideal: I = E/R, forward biased and drawn so', () => {
    for (const q of built('series-ideal')) {
      const [E, R] = nums(q.prompt);
      expect(q.prompt).toMatch(/diode forward biased/);
      expect(scene(q)).toBe('diode-forward');
      expectNumeric(q, (E! / R!) * 1000);
      expectError(q, 'Gave the current in amperes', E! / R!);
      expectError(q, 'Took 0.7 V across the diode', ((E! - SI) / R!) * 1000);
      expectError(q, 'Said a diode blocks the current', 0);
    }
  });

  it('series-knee: I = (E − V_D)/R with each material’s stated forward voltage; both materials appear', () => {
    const seen = new Set<string>();
    for (const q of built('series-knee')) {
      const [R, E, Vk] = nums(q.prompt);
      const m = material(q.prompt);
      seen.add(m);
      expect(Vk).toBe(kneeOf(m));
      expect(scene(q)).toBe('diode-forward');
      expectNumeric(q, ((E! - Vk!) / R!) * 1000);
      expectError(q, 'Left out the diode’s forward voltage', (E! / R!) * 1000);
      expectError(q, 'Added the forward voltage to the emf', ((E! + Vk!) / R!) * 1000);
      expectError(q, 'Gave the current in amperes', (E! - Vk!) / R!);
    }
    expect([...seen].sort()).toEqual(['germanium', 'silicon']);
  });

  it('resistor-voltage: V_R = E − V_D, whatever the resistance', () => {
    const seen = new Set<string>();
    for (const q of built('resistor-voltage')) {
      const [E, , Vk] = nums(q.prompt);
      seen.add(material(q.prompt));
      expect(Vk).toBe(kneeOf(material(q.prompt)));
      expectNumeric(q, E! - Vk!);
      expectError(q, 'Put the whole emf across the resistor', E!);
      expectError(q, 'Added the diode’s voltage', E! + Vk!);
      expectError(q, 'Gave the diode’s voltage', Vk!);
    }
    expect(seen.size).toBe(2);
  });

  it('reverse-series: p side to the negative terminal is reverse bias: 0 mA, each wrong option its mistake', () => {
    const seen = new Set<string>();
    for (const q of built('reverse-series')) {
      const [E, R, Vk] = nums(q.prompt);
      seen.add(material(q.prompt));
      expect(q.prompt).toMatch(/p side joined to the cell’s negative terminal/);
      expect(scene(q)).toBe('diode-reverse');
      expect(chosen(q)).toBe('0 mA');
      expectMilliamps(option(q, 'Treated the diode as forward biased'), ((E! - Vk!) / R!) * 1000, q.id);
      expectMilliamps(option(q, 'Ignored the diode altogether'), (E! / R!) * 1000, q.id);
      expectMilliamps(option(q, 'Added the forward voltage to the emf'), ((E! + Vk!) / R!) * 1000, q.id);
    }
    expect(seen.size).toBe(2);
  });

  it('reverse-diode-voltage: no current, so the blocking diode takes the whole emf, n side positive', () => {
    for (const q of built('reverse-diode-voltage')) {
      const [E, , Vk] = nums(q.prompt);
      expect(q.prompt).toMatch(/reverse biased/);
      expect(scene(q)).toBe('diode-reverse');
      expectNumeric(q, E!);
      expect(q.working.at(-1)!.text).toMatch(/n side positive/);
      expectError(q, 'Said no voltage is across a diode', 0);
      expectError(q, 'Took the forward voltage off', E! - Vk!);
      expectError(q, 'Gave the forward voltage', Vk!);
    }
  });

  it('limiting-resistor: R = (E − V_D)/I with I in amperes', () => {
    for (const q of built('limiting-resistor')) {
      const [I, E, Vk] = nums(q.prompt);
      expect(Vk).toBe(kneeOf(material(q.prompt)));
      expectNumeric(q, (E! - Vk!) / (I! / 1000));
      expectError(q, 'Left out the diode’s forward voltage', E! / (I! / 1000));
      expectError(q, 'Added the forward voltage', (E! + Vk!) / (I! / 1000));
      expectError(q, 'Left the current in milliamperes', (E! - Vk!) / I!);
    }
  });

  it('forward-drop: V_D = E − IR with I in amperes, a silicon or germanium value; no negative “mA slip” (R2-08)', () => {
    const seen = new Set<string>();
    for (const q of built('forward-drop')) {
      const [R, E, I] = nums(q.prompt);
      const VD = E! - (I! / 1000) * R!;
      const m = material(q.prompt);
      seen.add(m);
      if (m === 'silicon') expect(VD).toBeGreaterThanOrEqual(0.6);
      else expect(VD).toBeLessThanOrEqual(0.35);
      expectNumeric(q, VD);
      expectError(q, 'Gave the resistor’s voltage', (I! / 1000) * R!);
      expectError(q, 'Took the whole emf across the diode', E!);
      expect((q as NumericQuestion).errors.map((e) => e.mistake)).not.toContain('Left the current in milliamperes');
    }
    expect(seen.size).toBe(2);
  });

  it('dynamic-resistance: r_d = ΔV/ΔI from the two printed points, never the reprint’s pair; the figure marks the same points', () => {
    for (const q of built('dynamic-resistance')) {
      const [I1, V1, I2, V2] = nums(q.prompt);
      expect(I1 === 10 && V1 === 0.7 && I2 === 20 && V2 === 0.8).toBe(false);
      const r = (V2! - V1!) / ((I2! - I1!) / 1000);
      expectNumeric(q, r);
      expectError(q, 'Divided one voltage by its current', (V2! / I2!) * 1000);
      expectError(q, 'Divided the first voltage by its current', (V1! / I1!) * 1000);
      expectError(q, 'Left the current change in milliamperes', r / 1000);
      const fig = q.figure as CurveFigure;
      expect(fig.params.V1).toBeCloseTo(V1!, 9);
      expect(fig.params.V2).toBeCloseTo(V2!, 9);
      expect(fig.labels.p1).toBe(`(${V1} V, ${I1} mA)`);
      expect(fig.labels.p2).toBe(`(${V2} V, ${I2} mA)`);
    }
  });

  it('dynamic-resistance: the marked points sit at the labelled currents, on the drawn curve (seeds 1–300)', () => {
    let count = 0;
    for (let seed = 1; seed <= 300; seed++) {
      let q: Question;
      try {
        q = buildQuestion(byId('dynamic-resistance'), seed).question;
      } catch {
        continue;
      }
      count++;
      const [I1, , I2] = nums(q.prompt);
      const fig = q.figure as CurveFigure;
      const p = curveParams(fig);
      // The drawer marks p1 and p2 at (V, I(V)) on its curve: I(V) must be the labelled current.
      expect(diodeForwardCurrent(p, p.V1!), `seed ${seed}: p1 ${fig.labels.p1}`).toBeCloseTo(I1!, 6);
      expect(diodeForwardCurrent(p, p.V2!), `seed ${seed}: p2 ${fig.labels.p2}`).toBeCloseTo(I2!, 6);
      expect(sceneProblems(fig), `seed ${seed}`).toEqual([]);
    }
    expect(count).toBeGreaterThanOrEqual(200);
  });
});

describe('phy12-14 probes: two or more diodes', () => {
  it('two-diodes-series: both forward voltages come off; mixed and alike pairs both appear', () => {
    const kinds = new Set<string>();
    for (const q of built('two-diodes-series')) {
      const [R, E, k1, k2] = nums(q.prompt);
      const mixed = /germanium/.test(q.prompt);
      kinds.add(mixed ? 'mixed' : 'alike');
      const drop = mixed ? k1! + k2! : 2 * k1!;
      if (mixed) expect([k1, k2]).toEqual([SI, GE]);
      else expect(k1).toBe(SI);
      expectNumeric(q, ((E! - drop) / R!) * 1000);
      expectError(q, 'Took the forward voltage of only one diode', ((E! - k1!) / R!) * 1000);
      expectError(q, 'Left out the forward voltages', (E! / R!) * 1000);
      expectError(q, 'Gave the current in amperes', (E! - drop) / R!);
    }
    expect([...kinds].sort()).toEqual(['alike', 'mixed']);
  });

  it('opposed-diodes: P is positive, so D₁ conducts and D₂ blocks; one forward voltage in the loop', () => {
    for (const q of built('opposed-diodes')) {
      const [E, R, Vk] = nums(q.prompt);
      expect(q.prompt).toMatch(/D₁ has its p side at P/);
      expect(q.prompt).toMatch(/P is joined to the positive terminal/);
      expectMilliamps(chosen(q), ((E! - Vk!) / R!) * 1000, q.id);
      expect(option(q, 'Said the opposing diodes block each other')).toBe('0 mA');
      expectMilliamps(option(q, 'Left out D₁’s forward voltage'), (E! / R!) * 1000, q.id);
      expectMilliamps(option(q, 'Subtracted two forward voltages'), ((E! - 2 * Vk!) / R!) * 1000, q.id);
      // R2-07: doubling the current is the result of no mistake a learner makes here.
      for (const o of (q as McqQuestion).options) expect(Math.abs(lead(o.text) - ((2 * (E! - Vk!)) / R!) * 1000) / (((2 * (E! - Vk!)) / R!) * 1000), `${q.id}: ${o.text}`).toBeGreaterThan(0.01);
    }
  });

  it('parallel-branches: each case re-solved by node analysis at J; both cases appear; Entrance, not CBSE (R2-01)', () => {
    const cases = new Set<string>();
    expect(byId('parallel-branches').exams).not.toContain('cbse12');
    expect(byId('parallel-branches').learningStage).toBe('entrance');
    for (const q of built('parallel-branches')) {
      const [E, R1, R2, R3, Vk] = nums(q.prompt);
      const both = /D₂ with its p side toward the junction J/.test(q.prompt);
      cases.add(both ? 'both' : 'one');
      let I: number;
      if (both) {
        // Both on: (E − V_J)/R₁ = (V_J − V_D)/R₂ + (V_J − V_D)/R₃, and each branch current must come out positive.
        const VJ = (E! / R1! + Vk! / R2! + Vk! / R3!) / (1 / R1! + 1 / R2! + 1 / R3!);
        expect((VJ - Vk!) / R2!).toBeGreaterThan(0);
        expect((VJ - Vk!) / R3!).toBeGreaterThan(0);
        I = (E! - VJ) / R1!;
        expectError(q, 'Ignored D₂’s branch', ((E! - Vk!) / (R1! + R2!)) * 1000);
      } else {
        // D₂ off: its n side at J is above its p side at 0 V through R₃.
        I = (E! - Vk!) / (R1! + R2!);
        expect(E! - I * R1!).toBeGreaterThan(0);
        expectError(q, 'Put all three resistors in series', ((E! - Vk!) / (R1! + R2! + R3!)) * 1000);
      }
      expectNumeric(q, I * 1000);
    }
    expect([...cases].sort()).toEqual(['both', 'one']);
  });

  it('bias-from-potentials: forward exactly when the p side is higher; both answers, and a both-negative forward case, appear', () => {
    const seen = new Set<string>();
    for (const q of built('bias-from-potentials')) {
      const [Vp, , Vn] = nums(q.prompt);
      const forward = Vp! > Vn!;
      seen.add(forward ? (Vp! < 0 && Vn! < 0 ? 'forward, both negative' : 'forward') : 'reverse');
      expect(Math.abs(Vp! - Vn!)).toBeGreaterThan(SI);
      expect(chosen(q)).toBe(forward ? 'Forward biased, and it conducts' : 'Reverse biased, and it does not conduct');
    }
    expect([...seen].sort()).toEqual(['forward', 'forward, both negative', 'reverse']);
  });
});

describe('phy12-14 probes: rectifiers', () => {
  it('half-wave and full-wave frequency: f and 2f, shown as whole numbers; never 50 Hz', () => {
    for (const q of built('half-wave-frequency')) {
      const [f] = nums(q.prompt);
      expect(f).not.toBe(50);
      expectNumeric(q, f!);
      expect((q as NumericQuestion).display, q.id).toBe(String(f));
      expectError(q, 'Doubled the frequency', 2 * f!);
      expectError(q, 'Halved the frequency', f! / 2);
    }
    for (const q of built('full-wave-frequency')) {
      const [f] = nums(q.prompt);
      expect(f).not.toBe(50);
      expectNumeric(q, 2 * f!);
      expect((q as NumericQuestion).display, q.id).toBe(String(2 * f!));
      expectError(q, 'Gave the input frequency', f!);
      expectError(q, 'Halved the frequency', f! / 2);
      expectError(q, 'Counted four pulses a cycle', 4 * f!);
    }
  });

  it('pulse-interval and pulses-in-time: one pulse every half-cycle', () => {
    for (const q of built('pulse-interval')) {
      const [f] = nums(q.prompt);
      expectNumeric(q, 1000 / (2 * f!));
      expectError(q, 'Took one pulse a cycle', 1000 / f!);
      expectError(q, 'Took a quarter of the cycle', 1000 / (4 * f!));
      expectError(q, 'Gave the time in seconds', 1 / (2 * f!));
    }
    for (const q of built('pulses-in-time')) {
      const [f, t] = nums(q.prompt);
      expectNumeric(q, Math.round(2 * f! * t!));
      expect((q as NumericQuestion).display).toBe(String(Math.round(2 * f! * t!)));
      expectError(q, 'Counted one pulse a cycle', Math.round(f! * t!));
      expectError(q, 'Counted four pulses a cycle', Math.round(4 * f! * t!));
    }
  });

  it('half-wave-peak: V_m − 0.7 V across the load, X positive in the figure', () => {
    for (const q of built('half-wave-peak')) {
      const [Vm, Vk] = nums(q.prompt);
      expect(Vk).toBe(SI);
      expect(scene(q)).toBe('half-wave');
      expect(reversedFigure(q)).toBe(false);
      expectNumeric(q, Vm! - Vk!);
      expectError(q, 'Left out the diode’s forward voltage', Vm!);
      expectError(q, 'Added the forward voltage', Vm! + Vk!);
      expectError(q, 'Gave the rms value', (Vm! - Vk!) / Math.SQRT2);
    }
  });

  it('centre-tap-peak: half the secondary, less one forward voltage; ideal and silicon both appear', () => {
    const kinds = new Set<string>();
    for (const q of built('centre-tap-peak')) {
      const [Vs, Vk = 0] = nums(q.prompt);
      kinds.add(Vk === 0 ? 'ideal' : 'silicon');
      expect(scene(q)).toBe('full-wave');
      expect(reversedFigure(q)).toBe(false);
      expectNumeric(q, Vs! / 2 - Vk);
      if (Vk === 0) {
        expectError(q, 'Used the whole secondary', Vs!);
        expectError(q, 'Took 0.7 V off an ideal diode', Vs! / 2 - SI);
        expectError(q, 'Halved twice', Vs! / 4);
      } else {
        expectError(q, 'Used the whole secondary', Vs! - Vk);
        expectError(q, 'Left out the forward voltage', Vs! / 2);
        expectError(q, 'Subtracted two forward voltages', Vs! / 2 - 2 * Vk);
      }
    }
    expect([...kinds].sort()).toEqual(['ideal', 'silicon']);
  });

  it('conducting-diode: all four cases, each from which diode has its p side higher, and the load current that follows', () => {
    const cases = new Set<string>();
    for (const q of built('conducting-diode')) {
      const toward = /both diodes point toward the secondary/.test(q.prompt);
      expect(toward || /both diodes point away from the secondary/.test(q.prompt), q.prompt).toBe(true);
      expect(reversedFigure(q)).toBe(toward);
      const aPositive = /end A of the secondary is positive/.test(q.prompt);
      expect(aPositive || /end B of the secondary is positive/.test(q.prompt)).toBe(true);
      cases.add(`${toward ? 'toward' : 'away'}, ${aPositive ? 'A' : 'B'}`);
      // Away from the secondary: each diode's p side is on its end, so the positive end's diode conducts and the current
      // reaches X through it: X to Y in the load. Toward it: each p side is at X, so the diode on the negative end
      // conducts, and the current leaves X through it: it comes up the load from Y to X.
      const d = toward ? (aPositive ? 'D₂' : 'D₁') : aPositive ? 'D₁' : 'D₂';
      const way = toward ? 'from Y to X' : 'from X to Y';
      expect(chosen(q), q.prompt).toBe(`${d}; current passes through R_L ${way}`);
      expect((q as McqQuestion).options.map((o) => o.text).sort()).toEqual(
        ['D₁; current passes through R_L from X to Y', 'D₁; current passes through R_L from Y to X', 'D₂; current passes through R_L from X to Y', 'D₂; current passes through R_L from Y to X'].sort(),
      );
    }
    expect(cases.size).toBe(4);
  });

  it('output-polarity: X positive with the diodes pointing away from the secondary, Y positive pointing toward it', () => {
    const seen = new Set<boolean>();
    for (const q of built('output-polarity')) {
      const toward = /pointing toward the secondary/.test(q.prompt);
      seen.add(toward);
      expect(reversedFigure(q)).toBe(toward);
      expect(chosen(q)).toBe(toward ? 'Y is positive with respect to X in both half-cycles' : 'X is positive with respect to Y in both half-cycles');
      // The "block everything" option names turned-round diodes only when they are turned round.
      const none = (q as McqQuestion).errors.find((e) => (q as McqQuestion).options.find((o) => o.id === e.value)!.text.startsWith('Neither'))!;
      expect(/turned-round/.test(none.mistake), q.prompt).toBe(toward);
    }
    expect(seen.size).toBe(2);
  });

  it('half-wave-reversed: one half-cycle only, X positive with the diode toward X, Y positive turned round', () => {
    const seen = new Set<boolean>();
    for (const q of built('half-wave-reversed')) {
      const back = /points back toward the secondary/.test(q.prompt);
      seen.add(back);
      expect(reversedFigure(q)).toBe(back);
      expect(chosen(q)).toBe(back ? 'In one half-cycle only, with Y positive with respect to X' : 'In one half-cycle only, with X positive with respect to Y');
    }
    expect(seen.size).toBe(2);
  });

  it('breakdown-rating: the secondary’s peak, (mains/ratio)√2', () => {
    for (const q of built('breakdown-rating')) {
      const [ratio, one, mains] = nums(q.prompt);
      expect(one).toBe(1);
      const Vm = (mains! / ratio!) * Math.SQRT2;
      expectNumeric(q, Vm);
      expectError(q, 'Used the rms value', mains! / ratio!);
      expectError(q, 'Doubled the peak', 2 * Vm);
      expectError(q, 'Used the mains peak', mains! * Math.SQRT2);
    }
  });

  it('half-wave and centre-tap load currents: (V_m − 0.7)/R with V_m from the rms value (half of it for the centre tap)', () => {
    for (const q of built('half-wave-load-current')) {
      const [R, rms, Vk] = nums(q.prompt);
      const I = ((rms! * Math.SQRT2 - Vk!) / R!) * 1000;
      expectNumeric(q, I);
      expectError(q, 'Used the rms value as the peak', ((rms! - Vk!) / R!) * 1000);
      expectError(q, 'Left out the forward voltage', ((rms! * Math.SQRT2) / R!) * 1000);
      expectError(q, 'Gave the current in amperes', I / 1000);
    }
    for (const q of built('centre-tap-load-current')) {
      const [R, rms, Vk] = nums(q.prompt);
      const half = (rms! * Math.SQRT2) / 2;
      expectNumeric(q, ((half - Vk!) / R!) * 1000);
      expectError(q, 'Used the whole secondary', ((rms! * Math.SQRT2 - Vk!) / R!) * 1000);
      expectError(q, 'Used the rms value as the peak', ((rms! / 2 - Vk!) / R!) * 1000);
      expectError(q, 'Left out the forward voltage', (half / R!) * 1000);
    }
  });
});

describe('phy12-14 probes: Entrance extras', () => {
  it('average-output: V_m/π and 2V_m/π; each wrong value its mistake (the rms of the input is V_m/√2)', () => {
    const kinds = new Set<string>();
    for (const q of built('average-output')) {
      const [Vm] = nums(q.prompt);
      const full = /full-wave/.test(q.prompt);
      kinds.add(full ? 'full' : 'half');
      expectNumeric(q, ((full ? 2 : 1) * Vm!) / Math.PI);
      expectError(q, full ? 'Used the half-wave result' : 'Used the full-wave result', ((full ? 1 : 2) * Vm!) / Math.PI);
      expectError(q, 'Took half the peak', Vm! / 2);
      expectError(q, 'Gave the rms value of the input', Vm! / Math.SQRT2);
    }
    expect(kinds.size).toBe(2);
  });

  it('centre-tap-piv: the whole secondary', () => {
    for (const q of built('centre-tap-piv')) {
      const [Vs] = nums(q.prompt);
      expectNumeric(q, Vs!);
      expectError(q, 'Took half the secondary', Vs! / 2);
      expectError(q, 'Doubled the whole secondary', 2 * Vs!);
    }
  });
});

describe('phy12-14 probes: every generated item', () => {
  const all = templates.map((t) => ({ t, qs: built(t.id.replace('phy12-14.', '')) }));

  it('every template builds over the probe seeds', () => {
    for (const { t, qs } of all) expect(qs.length, t.id).toBeGreaterThan(150);
  });

  it('offers no wrong value of the wrong sign, and no two wrong values a learner could not tell apart (R2-08)', () => {
    for (const { qs } of all) {
      for (const q of qs.filter((x): x is NumericQuestion => x.kind === 'numeric')) {
        const vals = q.errors.map((e) => e.value);
        for (const v of vals) if (v !== 0) expect(Math.sign(v), `${q.id}: ${v}`).toBe(Math.sign(q.exact!));
        for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) expect(Math.abs(vals[i]! - vals[j]!), q.id).toBeGreaterThan(1e-6 * Math.abs(vals[i]!));
      }
    }
  });

  it('names each mistake once in an item, and every option is a different text', () => {
    for (const { qs } of all) {
      for (const q of qs) {
        if (q.kind !== 'numeric' && q.kind !== 'mcq') continue;
        const mistakes = q.errors.map((e) => e.mistake);
        expect(new Set(mistakes).size, `${q.id}: ${mistakes.join(' / ')}`).toBe(mistakes.length);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(q.options.length);
      }
    }
  });

  it('no prompt is fed at 50 Hz (the reprint’s exercise), and a whole-number answer is shown as one', () => {
    for (const { qs } of all) {
      for (const q of qs) {
        expect(q.prompt, q.id).not.toMatch(/\b50 Hz/);
        if (q.kind === 'numeric' && q.conventions.some((c) => /whole number/.test(c))) expect(q.display, q.id).toMatch(/^\d+$/);
      }
    }
  });

  it('every generator is CBSE except the Entrance three: parallel branches, the average output and the centre-tap PIV (R2-01)', () => {
    const entrance = templates.filter((t) => !t.exams.includes('cbse12')).map((t) => t.id.replace('phy12-14.', ''));
    expect(entrance.sort()).toEqual(['average-output', 'centre-tap-piv', 'parallel-branches']);
  });
});

describe('phy12-14 probes: hand-written items', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:phy12-14:${String(k).padStart(2, '0')}`)!;

  it('item 9: indium in germanium is p-type, nₑ = (2.4 × 10¹⁹)²/(6.0 × 10²²) = 9.6 × 10¹⁵ m⁻³', () => {
    expect(roundSig((2.4e19 * 2.4e19) / 6e22, 2)).toBe(9.6e15);
    expect((hw(9) as LongQuestion).model[2]!.text).toMatch(/9\.6 × 10¹⁵/);
  });

  it('item 17: D₁ on, D₂ reverse biased (J at 8 V over its p side), 12/300 A = 40 mA', () => {
    const I = 12 / (100 + 200);
    expect(I).toBeCloseTo(0.04, 12);
    expect(12 - I * 100).toBeCloseTo(8, 9);
    expect((hw(17) as LongQuestion).model.map((m) => m.text).join(' ')).toMatch(/40 mA/);
  });

  it('item 19 (centre-tap order): half-cycle 1 is A positive with D₁; the feedback does not promise credit the item does not give (R2-05)', () => {
    const q = hw(19) as OrderQuestion;
    expect(q.answer).toEqual(['circuit', 'first', 'second', 'output']);
    expect(q.items.find((i) => i.id === 'first')!.text).toMatch(/^Half-cycle 1: A is positive.*D₁ conducts/);
    expect(q.items.find((i) => i.id === 'second')!.text).toMatch(/^Half-cycle 2: B is positive.*D₂ conducts/);
    const why = q.errors.find((e) => e.value === 'second')!.why;
    expect(why).toMatch(/numbered/);
    expect(why).not.toMatch(/is accepted if/);
  });

  it('item 22 (case study): A positive gives D₁; 100 Hz in gives 200 Hz out; half the secondary; four 1-mark points', () => {
    const q = hw(22) as LongQuestion;
    expect(q.prompt).toMatch(/set to 100 Hz/);
    expect(q.model.map((m) => m.marks)).toEqual([1, 1, 1, 1]);
    expect(q.model[0]!.text).toMatch(/D₁ alone conducts/);
    expect(q.model[1]!.text).toMatch(/200 Hz/);
    expect(q.model[2]!.text).toMatch(/half the secondary/);
    expect(q.exams).toContain('cbse12');
  });

  it('items 27 and 28 (average output and PIV) are Entrance, for JEE only', () => {
    for (const k of [27, 28]) {
      expect(hw(k).exams, String(k)).toEqual(['jee-main', 'jee-adv']);
      expect(hw(k).learningStage).toBe('entrance');
    }
    expect(chosen(hw(27))).toBe('2');
  });
});

describe('phy12-14 probes: the Discover lab against the semiconductor model', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-14.lab.semiconductor')!;
  const paramKeys = new Set(lab.variables.filter((v) => v.binding.kind === 'param').map((v) => v.binding.key));
  const base = { ...semiconductorModel.defaultParams, ...(lab.simulation.params ?? {}) } as SemiconductorParams;

  /** The model's results after the given settings, each routed to a param or to the state as the lab binds it. */
  const derive = (set: Record<string, string | number>, from: { params: SemiconductorParams; state: SemiconductorState } = { params: base, state: semiconductorModel.initialize(base) }) => {
    let params = { ...from.params };
    let state = from.state;
    for (const [key, value] of Object.entries(set)) {
      if (paramKeys.has(key)) params = { ...params, [key]: value } as SemiconductorParams;
      else state = semiconductorModel.setVariable(state, key, Number(value), params);
    }
    return { params, state, r: semiconductorModel.derive(state, params) as unknown as Record<string, number> };
  };

  it('every Watch step says what the model shows', () => {
    let at = { params: base, state: semiconductorModel.initialize(base) };
    const r = lab.watch.map((step) => {
      const next = derive(step.set ?? {}, at);
      at = { params: next.params, state: next.state };
      return next.r;
    });
    expect(r[0]).toMatchObject({ bandGap: 1.1, solidClass: 1 });
    expect(r[1]).toMatchObject({ bandGap: 5.4, solidClass: 2 });
    expect(r[2]).toMatchObject({ bandsOverlap: 1, solidClass: 0 });
    expect(r[3]!.semiType).toBe(1);
    expect(r[3]!.nh).toBeLessThan(r[3]!.ni! / 1e6);
    expect(r[4]!.semiType).toBe(2);
    expect(r[5]).toMatchObject({ barrier: 0.7, biasState: 0 });
    expect(r[6]!.effBarrier).toBeCloseTo(5.7, 9);
    expect(r[6]!.depletion).toBeGreaterThan(r[5]!.depletion!);
    expect(Math.abs(r[6]!.currentMicro!)).toBeLessThan(0.1);
    expect(r[7]!.current).toBeCloseTo(11, 0);
    expect(r[8]).toMatchObject({ rippleFreq: 50 });
    expect(r[8]!.outPeak).toBeCloseTo(9.3, 9);
    expect(r[9]!.rippleFreq).toBe(100);
    expect(r[9]!.outPeak).toBeCloseTo(9.3, 6);
    expect(r[9]!.ripple).toBeLessThan(0.2);
  });

  it('the unbiased depletion layer is about a tenth of a micrometre in both diodes, as the reprint says (R2-02)', () => {
    for (const device of ['silicon', 'germanium']) {
      const w = derive({ device, bias: 0 }).r.depletion!;
      expect(w, device).toBeGreaterThan(0.05);
      expect(w, device).toBeLessThan(0.15);
    }
  });

  it('every prediction’s explanation matches the model', () => {
    const at = (id: string, value: number) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      return derive({ ...(p.given as Record<string, string | number>), [p.variable]: value }).r;
    };
    expect(at('more-donors', 4).nh! / at('more-donors', 1).nh!).toBeCloseTo(0.25, 6);
    expect(at('reverse-widens', 0).depletion).toBeCloseTo(0.095, 3);
    expect(at('reverse-widens', -5).depletion).toBeCloseTo(0.27, 2);
    expect(at('past-knee', 0.6).current).toBeCloseTo(1.1, 1);
    expect(at('past-knee', 0.7).current).toBeCloseTo(7.5, 1);
    expect(at('add-filter', 0).ripple).toBeCloseTo(9.3, 6);
    expect(at('add-filter', 1).ripple).toBeCloseTo(0.77, 2);
    expect(at('bigger-capacitor', 100).ripple).toBeCloseTo(0.77, 2);
    expect(at('bigger-capacitor', 1000).ripple).toBeCloseTo(0.09, 2);
  });

  it('every challenge can be met where its success line says, and not short of it', () => {
    const goal = (id: string) => lab.activities.challenges.find((c) => c.id === id)!;
    const meets = (id: string, value: number) => {
      const c = goal(id);
      return evaluateCondition(c.goal, { results: derive({ ...(c.given as Record<string, string | number>), [c.controls![0]!]: value }).r });
    };
    expect(meets('p-type-holes', 2)).toBe(true);
    expect(meets('p-type-holes', 1.5)).toBe(false);
    expect(meets('ten-to-twenty', 0.72)).toBe(true);
    expect(meets('ten-to-twenty', 0.75)).toBe(true);
    expect(meets('ten-to-twenty', 0.7)).toBe(false);
    expect(meets('ten-to-twenty', 0.76)).toBe(false);
    expect(goal('smooth-supply').success).toMatch(/440 µF/);
    expect(meets('smooth-supply', 440)).toBe(true);
    expect(meets('smooth-supply', 400)).toBe(false);
  });

  it('the experiment’s insight holds: nₑnₕ stays nᵢ² as the doping changes', () => {
    for (const ppm of [0.5, 1, 2, 4, 8]) {
      const r = derive({ material: 'silicon', dopant: 'pentavalent', ppm }).r;
      expect(r.carrierProduct! / (r.ni! * r.ni!)).toBeCloseTo(1, 9);
    }
  });

  it('the exam form works germanium, not the reprint’s silicon example, and agrees with the model (R2-03)', () => {
    const text = lab.examForm.map((s) => s.md).join(' ');
    expect(text).toMatch(/Germanium/);
    expect(text).not.toMatch(/1\.5\\times10\^\{16\}/);
    const r = derive({ material: 'germanium', dopant: 'pentavalent', ppm: 2 }).r;
    expect(r.donors).toBeCloseTo(8.8e22, -18);
    expect(roundSig(r.nh!, 2)).toBe(6.5e15);
    expect(text).toMatch(/6\.5\\times10\^\{15\}/);
  });

  it('“What this lab simplifies” names every place the lab differs from the reprint, with the model’s own values', () => {
    const card = lab.activities.explain.find((c) => c.id === 'simplified')!.body;
    const si = derive({ device: 'silicon', bias: -5 }).r;
    const ge = derive({ device: 'germanium', bias: -5 }).r;
    expect(card).toMatch(/0\.3 V for germanium/);
    expect(card).toContain(`${si.cutIn!.toFixed(2)} V`);
    expect(card).toContain(`${ge.cutIn!.toFixed(2)} V`);
    expect(card).toContain(`${Math.abs(si.currentMicro!).toFixed(2)} µA`);
    expect(card).toContain(`${Math.abs(ge.currentMicro!)} µA`);
    expect(card).toMatch(/fixed 0\.7 V/);
    expect(card).toMatch(/50 Hz/);
    expect(card).not.toMatch(/tenths of a micrometre/);
  });
});
