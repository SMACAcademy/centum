import type { LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition, type Condition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { acCircuitModel, type AcParams, type AcState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-7 (rulings-2-phy12-07). Each probe reads the numbers a learner sees in the printed prompt
 * with its own regular expressions (not the kit's readers) and works the answer by its own route: impedances as the
 * length of the phasor sum of V_R, V_L and V_C for a 1 A current, phases from that sum's angle, rms values from the
 * definition, resonance from X_L = X_C. CBSE items are also worked by hand with the constants their conventions state
 * (√2 = 1.414, 1/√2 = 0.707, π = 3.14, √3 = 1.732) and must give the same key. Seeds start after the report's 1–3,
 * and every branch a generator can take is forced to appear. The lab is run on the accircuit model.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const CH = 'phy12-07';

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `${CH}.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};

/** The first capture of `re` in `text`, as a number; fails the probe if the prompt does not print it. */
function num(text: string, re: RegExp): number {
  const m = re.exec(text);
  expect(m, `${re} in: ${text}`).not.toBeNull();
  return Number(m![1]);
}
/** A value printed as \dfrac{k}{\pi} in henry, or in microfarad. */
const overPiH = (t: string) => num(t, /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\text\{H\}/) / Math.PI;
const overPiUF = (t: string) => (num(t, /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\mu\\text\{F\}/) / Math.PI) * 1e-6;

/** The phasor sum of V_R, V_L and V_C for a 1 A current along the reference: its length is |Z|, its angle the voltage’s lead. */
function phasorSum(R: number, XL: number, XC: number) {
  const vr = [R, 0];
  const vl = [0, XL]; // a quarter turn ahead of I
  const vc = [0, -XC]; // a quarter turn behind I
  const x = vr[0]! + vl[0]! + vc[0]!;
  const y = vr[1]! + vl[1]! + vc[1]!;
  return { Z: Math.sqrt(x * x + y * y), lead: Math.atan2(y, x) };
}

interface Expectation {
  /** The answer from the printed prompt, worked independently. */
  x: number;
  /** For a CBSE item: the same answer worked by hand with the constants the conventions state. */
  hand?: number;
  /** The working constants the hand route used; the conventions must state each one. */
  uses?: ('root2' | 'invroot2' | 'pi' | 'root3')[];
}

const CONSTANT_TEXT = { root2: '√2 = 1.414', invroot2: '1/√2 = 0.707', pi: 'π = 3.14', root3: '√3 = 1.732' } as const;

function expectNumeric(q: Question, e: Expectation) {
  const nq = q as NumericQuestion;
  const { x } = e;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(x), 1e-300));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  expect(nq.conventions.join(' '), `${q.id}: states its precision`).toMatch(/significant figures/);
  for (const err of nq.errors) expect(Math.abs(err.value - x), `${q.id}: wrong option ${err.value} too near the answer`).toBeGreaterThan(0.02 * Math.abs(x));
  if (q.exams.includes('cbse12')) {
    // content-plan §4: no calculators in the board exam, so the key must come out by hand.
    expect(nq.conventions.join(' '), `${q.id}: a CBSE item never says a calculator may be used`).not.toMatch(/calculator/);
    const hand = e.hand ?? x;
    expect(roundSig(hand, nq.sigFigs ?? 3), `${q.id}: by hand ${hand} vs key ${nq.answer} | ${q.prompt}`).toBe(nq.answer);
    for (const c of e.uses ?? []) expect(nq.conventions.join(' '), `${q.id}: states ${CONSTANT_TEXT[c]}`).toContain(CONSTANT_TEXT[c]);
  }
}

/** The R, X_L and X_C a prompt prints as “R = a Ω, X_L = b Ω and X_C = c Ω”. */
function rlc(t: string) {
  return { R: num(t, /R = (\d+(?:\.\d+)?) Ω/), XL: num(t, /X_L = (\d+(?:\.\d+)?) Ω/), XC: num(t, /X_C = (\d+(?:\.\d+)?) Ω/) };
}

const NUMERIC: Record<string, (q: Question) => Expectation> = {
  'rms-peak': (q) => {
    if (/rms voltage of/.test(q.prompt)) {
      const V = num(q.prompt, /rms voltage of (\d+) V/);
      return { x: V * Math.SQRT2, hand: V * 1.414, uses: ['root2'] };
    }
    const i0 = num(q.prompt, /peak value of ([\d.]+) A/);
    return { x: i0 / Math.SQRT2, hand: i0 * 0.707, uses: ['invroot2'] };
  },
  'ac-equation': (q) => {
    const a = num(q.prompt, /v = (\d+)\\sqrt\{2\}/);
    const w = num(q.prompt, /\\sin\((\d+)\\pi t\)/);
    if (/rms value/.test(q.prompt)) return { x: a };
    if (/frequency of the supply/.test(q.prompt)) return { x: (w * Math.PI) / (2 * Math.PI) };
    if (/time period/.test(q.prompt)) return { x: ((2 * Math.PI) / (w * Math.PI)) * 1000 };
    const d = num(q.prompt, /t = \\dfrac\{1\}\{(\d+)\}/);
    const angle = (w * Math.PI) / d;
    const x = a * Math.SQRT2 * Math.sin(angle);
    const handSin = Math.abs(angle - Math.PI / 6) < 1e-12 ? 0.5 : 1 / 1.414;
    return { x, hand: a * 1.414 * handSin, uses: ['root2'] };
  },
  'rms-heating': (q) => {
    if (/rated/.test(q.prompt)) {
      const P = num(q.prompt, /rated (\d+) W/);
      const V = num(q.prompt, /W, (\d+) V/);
      return { x: (P / V) * Math.SQRT2, hand: (P / V) * 1.414, uses: ['root2'] };
    }
    const R = num(q.prompt, /A (\d+) Ω resistor/);
    const im = num(q.prompt, /peak value (\d+) A/);
    // The mean of i² over a cycle, by averaging sin² over 360 equal steps.
    const meanSq = Array.from({ length: 360 }, (_, k) => (im * Math.sin((2 * Math.PI * k) / 360)) ** 2).reduce((s, v) => s + v, 0) / 360;
    return { x: meanSq * R };
  },
  'generator-peak': (q) => {
    const N = num(q.prompt, /coil of (\d+) turns/);
    const A = num(q.prompt, /area (\d+) cm²/) * 1e-4;
    const B = num(q.prompt, /field of ([\d.]+) T/);
    const revs = /revolutions per second/.test(q.prompt);
    const w = revs ? 2 * Math.PI * num(q.prompt, /makes (\d+) revolutions/) : num(q.prompt, /turns at (\d+) rad\/s/);
    const wHand = revs ? 2 * 3.14 * num(q.prompt, /makes (\d+) revolutions/) : w;
    const rms = /rms value of the emf/.test(q.prompt);
    const peak = N * B * A * w;
    const uses: Expectation['uses'] = [...(revs ? (['pi'] as const) : []), ...(rms ? (['root2'] as const) : [])];
    return { x: rms ? peak / Math.SQRT2 : peak, hand: rms ? (N * B * A * wHand) / 1.414 : N * B * A * wHand, uses };
  },
  'generator-instant': (q) => {
    const N = num(q.prompt, /coil of (\d+) turns/);
    const A = num(q.prompt, /area (\d+) cm²/) * 1e-4;
    const w = num(q.prompt, /turns at (\d+) rad\/s/);
    const B = num(q.prompt, /field of ([\d.]+) T/);
    const angle = num(q.prompt, /an angle of (\d+)° with the field/);
    // θ between the normal and B; the plane is at right angles to the normal.
    const theta = /plane of the coil/.test(q.prompt) ? 90 - angle : angle;
    const x = N * B * A * w * Math.sin((theta * Math.PI) / 180);
    const handSin = theta === 30 ? 0.5 : 1.732 / 2;
    return { x, hand: N * B * A * w * handSin, uses: ['root3'] };
  },
  'inductive-reactance': (q) => {
    if (/\\pi\}/.test(q.prompt)) return { x: 2 * Math.PI * 50 * overPiH(q.prompt) };
    return { x: num(q.prompt, /frequency (\d+) rad\/s/) * num(q.prompt, /(\d+) mH/) * 1e-3 };
  },
  'inductor-current': (q) => {
    const V = num(q.prompt, /to a (\d+) V, 50 Hz/);
    const I = V / (2 * Math.PI * 50 * overPiH(q.prompt));
    const peak = /peak value/.test(q.prompt);
    return { x: peak ? I * Math.SQRT2 : I, hand: peak ? I * 1.414 : I, uses: peak ? ['root2'] : [] };
  },
  'capacitive-reactance': (q) => {
    if (/\\pi\}/.test(q.prompt)) return { x: 1 / (2 * Math.PI * 50 * overPiUF(q.prompt)) };
    return { x: 1 / (num(q.prompt, /frequency (\d+) rad\/s/) * num(q.prompt, /A (\d+) µF/) * 1e-6) };
  },
  'capacitor-current': (q) => {
    const V = num(q.prompt, /across a (\d+) V, 50 Hz/);
    const I = V * 2 * Math.PI * 50 * overPiUF(q.prompt);
    const peak = /peak value/.test(q.prompt);
    return { x: peak ? I * Math.SQRT2 : I, hand: peak ? I * 1.414 : I, uses: peak ? ['root2'] : [] };
  },
  'lcr-impedance': (q) => {
    const R = num(q.prompt, /resistance is (\d+) Ω/);
    const XL = num(q.prompt, /inductive reactance (\d+) Ω/);
    const XC = num(q.prompt, /capacitive reactance (\d+) Ω/);
    return { x: phasorSum(R, XL, XC).Z };
  },
  'lcr-current': (q) => {
    const R = num(q.prompt, /^An? (\d+) Ω resistor/);
    const V = num(q.prompt, /across a (\d+) V, 50 Hz/);
    const XL = 2 * Math.PI * 50 * overPiH(q.prompt);
    const XC = 1 / (2 * Math.PI * 50 * overPiUF(q.prompt));
    return { x: V / phasorSum(R, XL, XC).Z };
  },
  'element-voltages': (q) => {
    const { R, XL, XC } = rlc(q.prompt);
    const V = num(q.prompt, /AC supply of (\d+) V/);
    const I = V / phasorSum(R, XL, XC).Z;
    const across = /across the (\w+)\?/.exec(q.prompt)![1];
    return { x: I * (across === 'inductor' ? XL : across === 'capacitor' ? XC : R) };
  },
  'voltmeter-supply': (q) => {
    const read = /read (\d+) V(?:, (\d+) V)? and (\d+) V/.exec(q.prompt)!;
    expect(read, q.prompt).not.toBeNull();
    // RL: (V_R, V_L); LCR: (V_R, V_L, V_C).
    const [VR, VL, VC] = read[2] ? [Number(read[1]), Number(read[2]), Number(read[3])] : [Number(read[1]), Number(read[3]), 0];
    return { x: phasorSum(VR, VL, VC).Z };
  },
  'resonant-frequency': (q) => {
    if (/\\pi\}/.test(q.prompt)) {
      const L = overPiH(q.prompt);
      const C = overPiUF(q.prompt);
      // Where ωL = 1/(ωC), by bisection on the sign of the net reactance.
      return { x: rootOfReactance(L, C) / (2 * Math.PI) };
    }
    return { x: rootOfReactance(num(q.prompt, /L = ([\d.]+) H/), num(q.prompt, /C = ([\d.]+) µF/) * 1e-6) };
  },
  'resonance-voltage': (q) => {
    const L = num(q.prompt, /L = ([\d.]+) H/);
    const C = num(q.prompt, /C = ([\d.]+) µF/) * 1e-6;
    const R = num(q.prompt, /R = (\d+) Ω/);
    const V = num(q.prompt, /source of (\d+) V \(rms\)/);
    const w0 = rootOfReactance(L, C);
    const { Z } = phasorSum(R, w0 * L, 1 / (w0 * C));
    const I = V / Z;
    if (/rms current/.test(q.prompt)) return { x: I };
    if (/average power/.test(q.prompt)) return { x: I * I * R };
    const x = /inductor/.test(q.prompt) ? I * w0 * L : I / (w0 * C);
    expect(x, `${q.id}: the element voltage exceeds the supply`).toBeGreaterThan(V);
    return { x };
  },
  tuning: (q) => {
    const w = num(q.prompt, /frequency of (\d+) rad\/s/);
    if (q.prompt.includes('inductor to resonate')) return { x: 1e6 / (w * w * num(q.prompt, /([\d.]+) H inductor/)) };
    return { x: 1 / (w * w * num(q.prompt, /([\d.]+) µF capacitor/) * 1e-6) };
  },
  'power-factor': (q) => {
    const { R, XL, XC } = rlc(q.prompt);
    return { x: Math.cos(phasorSum(R, XL, XC).lead) };
  },
  'average-power': (q) => {
    const { R, XL, XC } = rlc(q.prompt);
    const V = num(q.prompt, /to a (\d+) V AC supply/);
    const { Z, lead } = phasorSum(R, XL, XC);
    return { x: V * (V / Z) * Math.cos(lead) };
  },
  'wattless-current': (q) => {
    if (/power factor of/.test(q.prompt)) {
      const I = num(q.prompt, /current of ([\d.]+) A/);
      const pf = num(q.prompt, /power factor of ([\d.]+)\./);
      return { x: I * Math.sin(Math.acos(pf)) };
    }
    const R = num(q.prompt, /resistance (\d+) Ω/);
    const XL = num(q.prompt, /reactance (\d+) Ω/);
    const V = num(q.prompt, /to a (\d+) V \(rms\)/);
    const { Z, lead } = phasorSum(R, XL, 0);
    return { x: (V / Z) * Math.sin(lead) };
  },
  'transformer-voltage': (q) => {
    if (/How many turns/.test(q.prompt)) {
      const Vs = num(q.prompt, /output of (\d+) V/);
      const Vp = num(q.prompt, /from a (\d+) V \(rms\)/);
      const Np = num(q.prompt, /primary has (\d+) turns/);
      // A whole number of turns is shown as one, with no decimal point.
      expect((q as NumericQuestion).display, q.id).not.toContain('.');
      return { x: (Np * Vs) / Vp };
    }
    const Np = num(q.prompt, /has (\d+) turns on its primary/);
    const Ns = num(q.prompt, /and (\d+) turns on its secondary/);
    const Vp = num(q.prompt, /rms voltage (\d+) V/);
    expect(q.prompt.includes(Ns > Np ? 'step-up' : 'step-down'), q.prompt).toBe(true);
    return { x: (Vp * Ns) / Np };
  },
  'transformer-current': (q) => {
    const Np = num(q.prompt, /(\d+) primary turns/);
    const Ns = num(q.prompt, /(\d+) secondary turns/);
    const Vp = num(q.prompt, /(\d+) V \(rms\) mains/);
    if (/lamp/.test(q.prompt)) {
      const Is = num(q.prompt, /current of (\d+) A/);
      // Power in = power out at V_s = V_p N_s/N_p.
      return { x: (Is * ((Vp * Ns) / Np)) / Vp };
    }
    return { x: num(q.prompt, /delivers (\d+) W/) / Vp };
  },
  'transmission-loss': (q) => {
    const P = num(q.prompt, /produces (\d+) kW/) * 1000;
    const V1 = num(q.prompt, /kW at (\d+) V/);
    const k = num(q.prompt, /ratio 1 : (\d+)/);
    const r = num(q.prompt, /resistance (\d+) Ω/);
    const I = P / (V1 * k);
    return { x: I * I * r };
  },
  'quality-factor': (q) => {
    const L = num(q.prompt, /L = ([\d.]+) H/);
    const C = num(q.prompt, /C = ([\d.]+) µF/) * 1e-6;
    const R = num(q.prompt, /R = (\d+) Ω/);
    return { x: (rootOfReactance(L, C) * L) / R };
  },
  bandwidth: (q) => {
    const L = num(q.prompt, /L = ([\d.]+) H/);
    const C = num(q.prompt, /C = ([\d.]+) µF/) * 1e-6;
    const R = num(q.prompt, /R = (\d+) Ω/);
    // The half-power points: where |ωL − 1/(ωC)| = R, one each side of ω₀ (bisection).
    const w0 = rootOfReactance(L, C);
    const g = (w: number) => Math.abs(w * L - 1 / (w * C)) - R;
    const bisect = (lo: number, hi: number) => {
      for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2;
        if (g(lo) * g(mid) <= 0) hi = mid;
        else lo = mid;
      }
      return (lo + hi) / 2;
    };
    const dw = bisect(w0, w0 * 1e3) - bisect(w0 * 1e-3, w0);
    return { x: /in hertz/.test(q.prompt) ? dw / (2 * Math.PI) : dw };
  },
  'lc-current': (q) => {
    const C = num(q.prompt, /A (\d+) µF capacitor/) * 1e-6;
    const V0 = num(q.prompt, /charged to (\d+) V/);
    const L = num(q.prompt, /ideal (\d+) mH/) * 1e-3;
    // Energy: q²/2C + Li²/2 = q₀²/2C.
    const q0 = C * V0;
    const qNow = /half its starting value/.test(q.prompt) ? q0 / 2 : 0;
    return { x: Math.sqrt((q0 * q0 - qNow * qNow) / (L * C)) };
  },
};

/** The angular frequency at which ωL = 1/(ωC), by bisection on the sign of the net reactance. */
function rootOfReactance(L: number, C: number): number {
  let lo = 1e-3;
  let hi = 1e9;
  for (let i = 0; i < 300; i++) {
    const mid = Math.sqrt(lo * hi);
    if (mid * L - 1 / (mid * C) > 0) hi = mid;
    else lo = mid;
  }
  return Math.sqrt(lo * hi);
}

const MCQ: Record<string, (q: Question) => void> = {
  'phase-single': (q) => {
    const el = /pure (resistor|inductor|capacitor)/.exec(q.prompt)![1]!;
    // The current’s phase against the voltage: 0 for R, a quarter cycle behind for L, ahead for C.
    const currentLead = el === 'resistor' ? 0 : el === 'inductor' ? -1 : 1;
    const ofCurrent = /How does the current/.test(q.prompt);
    const lead = ofCurrent ? currentLead : -currentLead;
    const other = ofCurrent ? 'the voltage' : 'the current';
    expect(chosen(q), q.prompt).toBe(lead === 0 ? `It is in phase with ${other}` : lead > 0 ? `It leads ${other} by π/2` : `It lags ${other} by π/2`);
    const key = (q as McqQuestion).errors.find((e) => e.key)!;
    const keyText = (q as McqQuestion).options.find((o) => o.id === key.value)!.text;
    if (lead !== 0) expect(keyText, 'the key wrong option swaps lag and lead').toBe(lead > 0 ? `It lags ${other} by π/2` : `It leads ${other} by π/2`);
  },
  'frequency-change': (q) => {
    const I0 = num(q.prompt, /current of ([\d.]+) A/);
    const f2 = num(q.prompt, /changed to (\d+) Hz/);
    const want = I0 * (f2 / 50); // I = V·2πfC ∝ f
    expect(Math.abs(Number(chosen(q).replace(' A', '')) - want), q.prompt).toBeLessThanOrEqual(1e-9 + 0.0005);
  },
  'lcr-phase': (q) => {
    const { R, XL, XC } = rlc(q.prompt);
    const lead = phasorSum(R, XL, XC).lead;
    const deg = Math.round((Math.abs(lead) * 180) / Math.PI);
    expect(chosen(q), q.prompt).toBe(`The current ${lead > 0 ? 'lags' : 'leads'} the voltage by ${deg}°`);
    // The stated tan 37° = 3/4 and tan 53° = 4/3 give the same degree.
    expect([37, 53]).toContain(deg);
  },
  'resonance-side': (q) => {
    const L = num(q.prompt, /L = ([\d.]+) H/);
    const C = num(q.prompt, /C = ([\d.]+) µF/) * 1e-6;
    const w = num(q.prompt, /frequency (\d+) rad\/s/);
    const net = w * L - 1 / (w * C);
    const want = Math.abs(net) < 1e-9 ? 'It is resistive' : net > 0 ? 'It is inductive: the current lags' : 'It is capacitive: the current leads';
    expect(chosen(q).startsWith(want), `${q.prompt} → ${chosen(q)}`).toBe(true);
  },
};

describe('phy12-07 probes: every generator is covered', () => {
  it('has a probe for each of the 29 templates', () => {
    const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
    expect(names).toHaveLength(29);
    for (const name of names) expect(name in NUMERIC || name in MCQ, name).toBe(true);
  });
});

describe('phy12-07 probes: answers recomputed from the printed prompt (seeds 4–203)', () => {
  it.each(Object.keys(NUMERIC))('%s', (name) => {
    for (const seed of SEEDS) {
      const q = build(name, seed);
      expectNumeric(q, NUMERIC[name]!(q));
    }
  });
  it.each(Object.keys(MCQ))('%s', (name) => {
    for (const seed of SEEDS) MCQ[name]!(build(name, seed));
  });
  it('a figure never prints the number asked for', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        const q = buildQuestion(t, seed).question as NumericQuestion;
        if (q.kind !== 'numeric' || !q.figure || q.figure.type !== 'circuit') continue;
        const printed = [...Object.values(q.figure.labels), q.figure.ariaSummary].join(' ').match(/\d+(?:\.\d+)?/g) ?? [];
        for (const p of printed) expect(Math.abs(Number(p) - q.answer) > 0.01 * q.answer, `${q.id}: figure prints ${p}`).toBe(true);
      }
    }
  });
});

describe('phy12-07 probes: wrong options are the results of their named mistakes', () => {
  const errorFor = (q: Question, mistake: RegExp) => (q as NumericQuestion).errors.find((e) => mistake.test(e.mistake));
  it('rms against peak: a √2 the wrong way, a 2 for √2, the peak as rms', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const q = build('rms-peak', seed) as NumericQuestion;
      const given = q.unit === 'V' ? num(q.prompt, /rms voltage of (\d+) V/) : num(q.prompt, /peak value of ([\d.]+) A/);
      const wrongWay = q.unit === 'V' ? given / Math.SQRT2 : given * Math.SQRT2;
      const byTwo = q.unit === 'V' ? 2 * given : given / 2;
      expect(errorFor(q, /√2$|by √2/)?.value).toBeCloseTo(wrongWay, 9);
      expect(errorFor(q, /2 instead of √2|Halved/)?.value).toBeCloseTo(byTwo, 9);
      expect(q.errors.some((e) => Math.abs(e.value - given) < 1e-9), 'the given value as the answer').toBe(true);
    }
  });
  it('series LCR: reactances added, Pythagoras skipped, V/R', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const q = build('lcr-current', seed) as NumericQuestion;
      const R = num(q.prompt, /^An? (\d+) Ω resistor/);
      const V = num(q.prompt, /across a (\d+) V, 50 Hz/);
      const XL = 2 * Math.PI * 50 * overPiH(q.prompt);
      const XC = 1 / (2 * Math.PI * 50 * overPiUF(q.prompt));
      const has = (v: number) => q.errors.some((e) => Math.abs(e.value - v) <= 1e-9 * v);
      for (const [label, v] of [
        ['V/R', V / R],
        ['X_L + X_C', V / Math.hypot(R, XL + XC)],
        ['R + |X|', V / (R + Math.abs(XL - XC))],
      ] as const) {
        if (Math.abs(v - q.exact!) > 0.02 * q.exact!) expect(has(v), `${q.id}: ${label}`).toBe(true);
      }
    }
  });
  it('power: I²Z, VI and V²/R are each what the mistake gives', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const q = build('average-power', seed) as NumericQuestion;
      const { R, XL, XC } = rlc(q.prompt);
      const V = num(q.prompt, /to a (\d+) V AC supply/);
      const Z = phasorSum(R, XL, XC).Z;
      const I = V / Z;
      expect(errorFor(q, /I²Z/)?.value ?? I * I * Z).toBeCloseTo(I * I * Z, 6);
      expect(errorFor(q, /power factor/)?.value ?? V * I).toBeCloseTo(V * I, 6);
      expect(errorFor(q, /V²\/R/)?.value ?? (V * V) / R).toBeCloseTo((V * V) / R, 6);
    }
  });
  it('wattless: the cos φ slip gives I cos φ, the power component', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const q = build('wattless-current', seed) as NumericQuestion;
      const e = errorFor(q, /cos φ/);
      if (!e) continue;
      // The power and wattless components make the whole current by Pythagoras.
      const whole = /power factor of/.test(q.prompt)
        ? num(q.prompt, /current of ([\d.]+) A/)
        : num(q.prompt, /to a (\d+) V \(rms\)/) / Math.hypot(num(q.prompt, /resistance (\d+) Ω/), num(q.prompt, /reactance (\d+) Ω/));
      expect(Math.hypot(e.value, q.exact!), q.id).toBeCloseTo(whole, 9);
    }
  });
});

describe('phy12-07 probes: every branch is reached', () => {
  const seen = (name: string, key: (q: Question) => string) => new Set(SEEDS.map((s) => key(build(name, s))));
  const lcrSide = (q: Question) => {
    const { XL, XC } = rlc(q.prompt);
    return XL > XC ? 'inductive' : 'capacitive';
  };

  it('rms-peak: rms to peak and peak to rms', () => expect(seen('rms-peak', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['V', 'A'])));
  it('ac-equation: rms, frequency, period, and both instants', () => {
    expect(seen('ac-equation', (q) => (/rms value/.test(q.prompt) ? 'rms' : /frequency of/.test(q.prompt) ? 'f' : /period/.test(q.prompt) ? 'T' : /\{1\}\{(\d+)\}/.exec(q.prompt)![1]! === String(4 * num(q.prompt, /\\sin\((\d+)\\pi/)) ? 'π/4' : 'π/6'))).toEqual(
      new Set(['rms', 'f', 'T', 'π/4', 'π/6']),
    );
  });
  it('rms-heating: peak current from a rating, and heat from a peak current', () => expect(seen('rms-heating', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['A', 'W'])));
  it('generator-peak: rad/s or rev/s, peak or rms', () => {
    expect(seen('generator-peak', (q) => `${/revolutions/.test(q.prompt) ? 'rev' : 'rad'}-${/rms value/.test(q.prompt) ? 'rms' : 'peak'}`)).toEqual(new Set(['rev-rms', 'rev-peak', 'rad-rms', 'rad-peak']));
  });
  it('generator-instant: the plane or the normal, at 30° or 60°', () => {
    expect(seen('generator-instant', (q) => `${/plane of the coil/.test(q.prompt) ? 'plane' : 'normal'}-${num(q.prompt, /angle of (\d+)°/)}`)).toEqual(new Set(['plane-30', 'plane-60', 'normal-30', 'normal-60']));
  });
  it('phase-single: each element, asked both ways', () => {
    expect(seen('phase-single', (q) => `${/pure (\w+)/.exec(q.prompt)![1]}-${/How does the current/.test(q.prompt) ? 'i' : 'v'}`).size).toBe(6);
  });
  it.each(['inductive-reactance', 'capacitive-reactance'])('%s: over π at 50 Hz, and at a given ω', (name) => {
    expect(seen(name, (q) => (/\\pi\}/.test(q.prompt) ? 'pi' : 'omega'))).toEqual(new Set(['pi', 'omega']));
  });
  it.each(['inductor-current', 'capacitor-current'])('%s: rms and peak', (name) => {
    expect(seen(name, (q) => (/peak value/.test(q.prompt) ? 'peak' : 'rms'))).toEqual(new Set(['peak', 'rms']));
  });
  it('frequency-change: up and down in frequency', () => {
    expect(seen('frequency-change', (q) => (num(q.prompt, /changed to (\d+) Hz/) > 50 ? 'up' : 'down'))).toEqual(new Set(['up', 'down']));
  });
  it.each(['lcr-impedance', 'power-factor', 'average-power'])('%s: inductive and capacitive', (name) => {
    expect(seen(name, (q) => (name === 'lcr-impedance' ? (num(q.prompt, /inductive reactance (\d+)/) > num(q.prompt, /capacitive reactance (\d+)/) ? 'inductive' : 'capacitive') : lcrSide(q)))).toEqual(new Set(['inductive', 'capacitive']));
  });
  it('lcr-current: inductive and capacitive', () => {
    expect(seen('lcr-current', (q) => (2 * Math.PI * 50 * overPiH(q.prompt) > 1 / (2 * Math.PI * 50 * overPiUF(q.prompt)) ? 'inductive' : 'capacitive'))).toEqual(new Set(['inductive', 'capacitive']));
  });
  it('lcr-phase: lags and leads, by 37° and 53°', () => expect(seen('lcr-phase', chosen).size).toBe(4));
  it('element-voltages: each element, inductive and capacitive', () => {
    expect(seen('element-voltages', (q) => `${/across the (\w+)\?/.exec(q.prompt)![1]}-${lcrSide(q)}`).size).toBe(6);
  });
  it('voltmeter-supply: RL and LCR', () => expect(seen('voltmeter-supply', (q) => (/capacitor/.test(q.prompt) ? 'LCR' : 'RL'))).toEqual(new Set(['RL', 'LCR'])));
  it('resonant-frequency: ω₀ and f₀', () => expect(seen('resonant-frequency', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['rad/s', 'Hz'])));
  it('resonance-voltage: V_L, V_C, I and P', () => expect(seen('resonance-voltage', (q) => (q as NumericQuestion).unit + /capacitor\?/.test(q.prompt))).toEqual(new Set(['Vfalse', 'Vtrue', 'Afalse', 'Wfalse'])));
  it('tuning: C and L', () => expect(seen('tuning', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['µF', 'H'])));
  it('resonance-side: below, at and above ω₀', () => expect(seen('resonance-side', (q) => chosen(q).split(':')[0]!)).toEqual(new Set(['It is inductive', 'It is capacitive', 'It is resistive'])));
  it('wattless-current: from a power factor, and for a coil', () => expect(seen('wattless-current', (q) => (/power factor of/.test(q.prompt) ? 'pf' : 'coil'))).toEqual(new Set(['pf', 'coil'])));
  it('transformer-voltage: V_s and N_s, step-up and step-down', () => {
    expect(seen('transformer-voltage', (q) => `${(q as NumericQuestion).unit}-${/step-up/.test(q.prompt) ? 'up' : 'down'}`)).toEqual(new Set(['V-up', 'V-down', '1-up', '1-down']));
  });
  it('transformer-current: from the lamp current and from the power', () => expect(seen('transformer-current', (q) => (/lamp/.test(q.prompt) ? 'lamp' : 'power'))).toEqual(new Set(['lamp', 'power'])));
  it('bandwidth: hertz and rad/s', () => expect(seen('bandwidth', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['Hz', 'rad/s'])));
  it('lc-current: the largest current and at half charge', () => expect(seen('lc-current', (q) => (/half/.test(q.prompt) ? 'half' : 'max'))).toEqual(new Set(['half', 'max'])));
});

describe('phy12-07 probes: scope (content-plan §3.2 row 7)', () => {
  const entranceOnly = new Set(pack.concepts.filter((c) => !c.exams.includes('cbse12')).map((c) => c.id));
  const ENTRANCE_WORDS = /quality factor|bandwidth|half-power|oscillat|\bQ = |Q factor/;

  it('Q, bandwidth and LC oscillations are the only concepts outside CBSE', () => {
    expect(entranceOnly).toEqual(new Set(['sharpness', 'lc-oscillations']));
  });

  it('no level but the optional Entrance form can serve an entrance item, by its pool or in 40 planned sessions', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (const id of level.source.handwrittenIds ?? []) {
        const q = pack.handwritten.find((x) => x.id === id)!;
        expect(q.exams, `${level.id} ${id}`).toContain('cbse12');
        expect(entranceOnly.has(q.conceptId), `${level.id} ${id}`).toBe(false);
      }
      // The whole template pool, even where the hand-written list is long enough today.
      for (const t of levelTemplates(level, templates)) {
        expect(t.exams, `${level.id} ${t.id}`).toContain('cbse12');
        expect(entranceOnly.has(t.conceptId), `${level.id} ${t.id}`).toBe(false);
      }
      for (let i = 0; i < 40; i++) {
        for (const q of planSession(pack, templates, level, `probe-${i}`, 1).questions) {
          expect(q.exams, `${level.id} ${q.id}`).toContain('cbse12');
          expect(entranceOnly.has(q.conceptId), `${level.id} ${q.id}`).toBe(false);
        }
      }
    }
  });

  it('the checkpoint draws only CBSE board-exam templates', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    for (const t of levelTemplates(checkpoint, templates)) expect(t.exams, t.id).toContain('cbse12');
  });

  it('no CBSE item, generated, hand-written or a lesson check, speaks of Q, bandwidth or LC oscillations', () => {
    const cbse: Question[] = pack.handwritten.filter((q) => q.exams.includes('cbse12'));
    for (const lesson of pack.lessons) for (const b of lesson.blocks) if (b.type === 'check' && b.question.exams.includes('cbse12')) cbse.push(b.question);
    for (const t of templates.filter((x) => x.exams.includes('cbse12'))) for (const seed of SEEDS.slice(0, 30)) cbse.push(buildQuestion(t, seed).question);
    for (const q of cbse) {
      const text = [
        q.prompt,
        ...q.hints,
        q.explanation,
        ...q.working.map((w) => w.text),
        ...(q.kind === 'mcq' || q.kind === 'multi' ? q.options.map((o) => o.text) : []),
        ...(q.kind === 'statements' ? q.statements : []),
        ...(q.kind === 'match' ? [...q.listI, ...q.listII].map((i) => i.text) : []),
        ...(q.case ? [q.case.text] : []),
      ].join(' ');
      expect(ENTRANCE_WORDS.test(text), `${q.id}: ${text.slice(0, 160)}`).toBe(false);
    }
  });

  it('the series LCR circuit stays phasors only for CBSE: no differential equation in a CBSE item', () => {
    const cbse = pack.handwritten.filter((q) => q.exams.includes('cbse12') && q.conceptId === 'lcr-series');
    // The model answers and working, not the explanation (which says no differential equation is needed).
    for (const q of cbse) expect(JSON.stringify({ ...q, explanation: '' }), q.id).not.toMatch(/d\^2q|d²q|d²i|\\dfrac\{d\^2/);
  });

  it('every entrance template and item carries no cbse12, and LC oscillations are JEE Advanced only', () => {
    for (const t of templates.filter((x) => entranceOnly.has(x.conceptId))) {
      expect(t.exams, t.id).not.toContain('cbse12');
      if (t.conceptId === 'lc-oscillations') expect(t.exams, t.id).toEqual(['jee-adv']);
    }
    for (const q of pack.handwritten.filter((x) => entranceOnly.has(x.conceptId))) expect(q.exams, q.id).not.toContain('cbse12');
  });
});

// ── The Discover lab, run on the accircuit model ─────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const BASE: AcParams = { ...acCircuitModel.defaultParams, ...(lab.simulation.params as Partial<AcParams>) };
const STATE_KEYS = new Set(acCircuitModel.stateVariables as readonly string[]);
type Res = ReturnType<typeof acCircuitModel.derive>;
type Run = { state: AcState; params: AcParams; r: Res };
function at(set: Record<string, unknown>, from: Run | null = null): Run {
  let state = from?.state ?? acCircuitModel.initialize(BASE);
  const params = { ...(from?.params ?? BASE) };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = acCircuitModel.setVariable(state, k, v as number, params);
  return { state, params, r: acCircuitModel.derive(state, params) };
}
const flat = (r: Res) => r as unknown as Record<string, number>;
const holds = (c: Condition, r: Res, mode?: string) => evaluateCondition(c, { results: flat(r), ...(mode ? { mode } : {}) });
const card = (id: string) => lab.activities.explain.find((e) => e.id === id)!;
/** The text a label readout shows: its unavailable text if one applies, else its label for the value. */
function labelText(id: string, r: Res) {
  const q = lab.quantities.find((x) => x.id === id)!;
  const u = (q.unavailable ?? []).find((x) => holds(x.when, r));
  if (u) return u.text;
  return (q.format as { kind: 'label'; labels: Record<string, string> }).labels[String(flat(r)[q.result])]!;
}
const deg = (rad: number) => (rad * 180) / Math.PI;

describe('phy12-07 probes: the lab says what the model shows', () => {
  it('each Watch step’s numbers', () => {
    let s: Run | null = null;
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps).toHaveLength(8);
    const [r1, l2, c3, lcr4, res5, l6, t7, lc8] = steps as [Res, Res, Res, Res, Res, Res, Res, Res];
    expect(r1.vpeak).toBeCloseTo(311, 0);
    expect(r1.irms).toBeCloseTo(2.2, 6);
    expect(r1.phase).toBe(0);
    expect(l2.xl).toBeCloseTo(31.4, 1);
    expect(l2.phase).toBeCloseTo(Math.PI / 2, 9);
    expect(c3.xc).toBeCloseTo(318, 0);
    expect(c3.phase).toBeCloseTo(-Math.PI / 2, 9);
    expect(lcr4.xl).toBeCloseTo(63, 0);
    expect(lcr4.xc).toBeCloseTo(159, 0);
    expect(lcr4.z).toBeCloseTo(97, 0);
    expect(lcr4.irms).toBeCloseTo(2.4, 1);
    expect(lcr4.phase).toBeLessThan(0); // the current leads
    expect(res5.atResonance).toBe(1);
    expect(res5.powerFactor).toBeGreaterThanOrEqual(0.99);
    expect(res5.irms).toBeCloseTo(23, 0);
    expect(res5.vl / 100).toBeCloseTo(23, 0);
    expect(res5.vl / res5.vrms).toBeCloseTo(10, 0);
    expect(l6.circuit).toBe(1);
    expect(l6.irms).toBeCloseTo(7, 1);
    expect(l6.power).toBe(0);
    expect(t7.vs).toBeCloseTo(4600, 6);
    expect(t7.lineCurrent).toBeCloseTo(2.2, 1);
    expect(t7.lineLoss).toBeLessThan(0.1);
    expect(lc8.lcPeriod * 1000).toBeCloseTo(6.3, 1);
  });

  it('each Predict outcome and its explanation', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r, at({ [p.variable]: p.to }, given).r] as const;
    };
    const [l1, l2] = run('inductor-frequency');
    expect([l1.irms, l2.irms, l1.xl, l2.xl].map((v) => Number(v.toFixed(1)))).toEqual([7.0, 3.5, 31.4, 62.8]);
    const [c1, c2] = run('capacitor-frequency');
    expect([c1.irms, c2.irms].map((v) => Number(v.toFixed(2)))).toEqual([0.69, 1.38]);
    expect([c1.xc, c2.xc].map((v) => Math.round(v))).toEqual([318, 159]);
    const [r1, r2] = run('towards-resonance');
    expect(Number(r1.irms.toFixed(1))).toBe(2.4);
    expect(Math.round(r2.irms)).toBe(23);
    expect(Math.round(r1.xc)).toBe(159);
    expect(Math.round(r1.xl)).toBe(63);
    const [t1, t2] = run('more-turns');
    expect([t1.vs, t2.vs]).toEqual([11.5, 23]);
  });

  it('the experiment’s largest current is at 159 Hz, where Z = R', () => {
    const rows = [100, 140, 159, 180, 250].map((f) => at({ circuit: 'LCR', vrms: 230, resistance: 10, inductance: 100, capacitance: 10, freq: f }).r);
    const best = rows.reduce((a, b) => (b.irms > a.irms ? b : a));
    expect(best.freq).toBe(159);
    expect(best.z).toBeCloseTo(10, 1);
  });

  it('every observe, challenge and Explain card can be reached on the slider grid', () => {
    expect(holds(lab.activities.observe.find((o) => o.id === 'lagging')!.condition, at({ circuit: 'LCR', freq: 400 }).r)).toBe(true);
    expect(holds(lab.activities.observe.find((o) => o.id === 'find-resonance')!.condition, at({ circuit: 'LCR', inductance: 100, capacitance: 10, freq: 159 }).r)).toBe(true);
    expect(holds(lab.activities.observe.find((o) => o.id === 'no-power')!.condition, at({ circuit: 'C' }).r)).toBe(true);
    expect(holds(lab.activities.observe.find((o) => o.id === 'step-up')!.condition, at({ np: 100, ns: 1000, vrms: 230 }).r)).toBe(true);

    const challenge = (id: string) => lab.activities.challenges.find((c) => c.id === id)!;
    const mains = challenge('mains-resonance');
    expect(holds(mains.goal, at({ ...(mains.given as Record<string, unknown>), inductance: 1000, capacitance: 10 }).r)).toBe(true);
    const charger = challenge('charger');
    expect(holds(charger.goal, at({ ...(charger.given as Record<string, unknown>), ns: 50 }).r)).toBe(true);
    const half = challenge('half-power-factor');
    const hits = [];
    for (let f = 10; f <= 2000; f++) if (holds(half.goal, at({ ...(half.given as Record<string, unknown>), freq: f }).r)) hits.push(f);
    expect(hits.some((f) => Math.abs(f - 105) <= 2)).toBe(true);
    expect(hits.some((f) => Math.abs(f - 242) <= 2)).toBe(true);
    const r104 = at({ ...(half.given as Record<string, unknown>), freq: 105 }).r;
    const r242 = at({ ...(half.given as Record<string, unknown>), freq: 242 }).r;
    expect(r104.phase).toBeLessThan(0); // capacitive, the current leads
    expect(r242.phase).toBeGreaterThan(0); // inductive, the current lags

    const shows = (id: string, r: Res, mode?: string) => !card(id).when || holds(card(id).when!, r, mode);
    expect(shows('one-element', at({ circuit: 'L' }).r)).toBe(true);
    expect(shows('lcr', at({ circuit: 'LCR', freq: 100 }).r)).toBe(true);
    expect(shows('at-resonance', at({ circuit: 'LCR', inductance: 100, capacitance: 10, resistance: 10, freq: 159 }).r)).toBe(true);
    expect(shows('transformer', at({ np: 100, ns: 2000 }).r, 'transformer')).toBe(true);
    expect(shows('transformer-overloaded', at({ np: 1000, ns: 50 }).r, 'transformer')).toBe(true);
    expect(shows('lc', at({}).r, 'lc')).toBe(true);
  });

  it('near resonance the cards and the current label never claim “in step” while the current is far out of phase', () => {
    for (const R of [1, 5, 20, 100, 200]) {
      for (const L of [10, 100, 500, 1000]) {
        for (const C of [1, 10, 100]) {
          const f0 = 1 / (2 * Math.PI * Math.sqrt(L * 1e-3 * C * 1e-6));
          const freqs = [Math.floor(f0) - 1, Math.floor(f0), Math.ceil(f0), Math.ceil(f0) + 1, 10, 2000].filter((f) => f >= 10 && f <= 2000);
          for (const f of freqs) {
            const { r } = at({ circuit: 'LCR', resistance: R, inductance: L, capacitance: C, freq: f });
            const lcr = holds(card('lcr').when!, r);
            const res = holds(card('at-resonance').when!, r);
            expect(lcr !== res, `exactly one LCR card at R ${R}, L ${L}, C ${C}, f ${f}`).toBe(true);
            if (res) {
              expect(Math.abs(deg(r.phase)), 'in step').toBeLessThan(8.2);
              expect(r.z / R, 'Z practically R').toBeLessThan(1.011);
            }
            const said = labelText('currentPhase', r);
            if (Math.abs(deg(r.phase)) > 8.2) expect(said.startsWith(r.phase > 0 ? 'lags' : 'leads'), `${said} at φ = ${deg(r.phase).toFixed(1)}°`).toBe(true);
          }
        }
      }
    }
  });

  it('the CBSE modes carry no Entrance equation, and every Entrance readout says so', () => {
    for (const mode of lab.modes.filter((m) => m.id !== 'lc')) for (const eq of mode.equations) expect(['quality-factor', 'lc-oscillation'], `${mode.id} ${eq}`).not.toContain(eq);
    for (const id of ['quality', 'bandwidth', 'lcPeriod', 'lcShare']) expect(lab.quantities.find((q) => q.id === id)!.name, id).toMatch(/\(Entrance\)/);
    expect(lab.modes.find((m) => m.id === 'lc')!.label).toMatch(/Entrance/);
  });

  it('the phase readout follows the chapter’s convention: positive when the current lags', () => {
    expect(at({ circuit: 'L' }).r.phase).toBeGreaterThan(0);
    expect(at({ circuit: 'C' }).r.phase).toBeLessThan(0);
    expect(labelText('currentPhase', at({ circuit: 'L' }).r)).toBe('lags the voltage');
    expect(labelText('currentPhase', at({ circuit: 'C' }).r)).toBe('leads the voltage');
    // The lesson, the cards and the quick sheet all note NCERT's opposite sign.
    const lesson = JSON.stringify(pack.lessons.find((l) => l.conceptId === 'lcr-series'));
    expect(lesson).toMatch(/NCERT writes/);
    expect(pack.quickSheet.traps.join(' ')).toMatch(/NCERT/);
  });
});
