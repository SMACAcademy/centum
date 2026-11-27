import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { MATERIALS } from '@centum/facts';
import { buildQuestion, type Template } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { templates } from './templates';

/**
 * Examiner probes for XII-3 (rulings-1). Each probe reads the numbers a learner sees in the printed prompt, with its
 * own parser, and recomputes the answer by a route independent of the template (Thevenin for the bridge, node
 * voltage for two loops, analytic formulas elsewhere). Seeds start after the report's 1–3, and every branch a
 * generator can take is forced to appear.
 */

const SEEDS = Array.from({ length: 160 }, (_, i) => i + 4);

/** Numbers in printed text: plain and decimal, and TeX a\times10^{b}. Unicode subscripts and powers are not digits. */
function nums(text: string): number[] {
  const t = text.replace(/(\d+(?:\.\d+)?)\\times10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${a}e${b} `);
  return [...t.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:e-?\d+)?/g)].map((m) => Number(m[0]));
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-03.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};

const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const label = (q: Question, id: string) => (q.figure?.type === 'circuit' ? q.figure.labels[id] : undefined);
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};

/** A numeric question's exact value and shown answer agree with an independent value x. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(x)));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

type Probe = (q: Question) => void;

const NUMERIC: Record<string, Probe> = {
  'charge-time': (q) => {
    const [c, t] = nums(q.prompt);
    expectNumeric(q, c! / t!);
  },
  'electron-count': (q) => {
    const [I, t, e] = nums(q.prompt);
    expectNumeric(q, (I! * t!) / e!);
  },
  'ohm-v-ir': (q) => {
    const [R, I] = nums(q.prompt);
    expectNumeric(q, I! * R!);
  },
  'wire-resistance': (q) => {
    const [l, mm2, rho] = nums(q.prompt);
    const material = Object.values(MATERIALS).find((m) => q.prompt.includes(`${m.name.toLowerCase()} wire`))!;
    expect(material, q.prompt).toBeDefined();
    expect(Math.abs(rho! - material.rho0) / material.rho0, 'the facts value is printed').toBeLessThan(1e-9);
    expect(q.prompt.startsWith(/^[aeiou]/i.test(material.name) ? 'An ' : 'A ')).toBe(true);
    expectNumeric(q, (rho! * l!) / (mm2! * 1e-6));
  },
  conductivity: (q) => {
    const [rho] = nums(q.prompt);
    expectNumeric(q, 1 / rho!);
  },
  'drift-speed': (q) => {
    const [mm2, I, n, e] = nums(q.prompt);
    expectNumeric(q, I! / (n! * e! * mm2! * 1e-6));
  },
  mobility: (q) => {
    const [V, L, v] = nums(q.prompt);
    const mu = (v! * L!) / V!;
    expect(mu, 'a metal-like mobility').toBeLessThanOrEqual(1e-2);
    expectNumeric(q, mu);
  },
  'relaxation-time': (q) => {
    const [n, rho, m, e] = nums(q.prompt);
    expectNumeric(q, m! / (n! * e! * e! * rho!));
  },
  'temp-resistance': (q) => {
    const [R0, T0, a, T] = nums(q.prompt);
    expectNumeric(q, R0! * (1 + a! * (T! - T0!)));
  },
  'temp-alpha': (q) => {
    const [R1, T1, R2, T2, Tref] = nums(q.prompt);
    expect(Tref).toBe(T1);
    expectNumeric(q, (R2! - R1!) / (R1! * (T2! - T1!)));
  },
  'temp-find-t': (q) => {
    const [R0, T0, a, R] = nums(q.prompt);
    const T = T0! + (R! / R0! - 1) / a!;
    expect(T - T0!, 'a believable rise for a motor coil').toBeLessThanOrEqual(150 + 1e-9);
    expectNumeric(q, T);
  },
  'power-v2r': (q) => {
    const [R, V] = nums(q.prompt);
    expectNumeric(q, (V! * V!) / R!);
  },
  'energy-cost': (q) => {
    const [P, h, days, rate] = nums(q.prompt);
    expectNumeric(q, (P! / 1000) * h! * days! * rate!);
  },
  'heater-voltage': (q) => {
    const [P1, Vr, V2] = nums(q.prompt);
    const R = (Vr! * Vr!) / P1!;
    expectNumeric(q, (V2! * V2!) / R);
  },
  'line-loss': (q) => {
    const [kW, V, Rc] = nums(q.prompt);
    const I = (kW! * 1000) / V!;
    expectNumeric(q, I * I * Rc!);
  },
  'terminal-voltage': (q) => {
    const [emf, r, R] = nums(q.prompt);
    expectNumeric(q, (emf! * R!) / (R! + r!));
  },
  'internal-resistance': (q) => {
    const [emf, R, V] = nums(q.prompt);
    expectNumeric(q, (R! * (emf! - V!)) / V!);
  },
  charging: (q) => {
    const [emf, r, I] = nums(q.prompt);
    expectNumeric(q, emf! + I! * r!);
  },
  'max-power': (q) => {
    const [emf, r] = nums(q.prompt);
    // Scan loads: the largest ε²R/(R + r)² must be the answer, ε²/4r.
    let best = 0;
    for (let k = 1; k <= 1000; k++) {
      const R = (r! * k) / 250;
      best = Math.max(best, (emf! * emf! * R) / (R + r!) ** 2);
    }
    expect(Math.abs(best - (emf! * emf!) / (4 * r!))).toBeLessThan(1e-9 * best);
    expectNumeric(q, (emf! * emf!) / (4 * r!));
  },
  'cells-series': (q) => {
    const [k, emf, r, R] = nums(q.prompt);
    expectNumeric(q, (k! * emf!) / (R! + k! * r!));
  },
  'cells-parallel': (q) => {
    const [e1, r1, e2, r2] = nums(q.prompt);
    // Open-circuit voltage: the current round the pair is (e1 − e2)/(r1 + r2); V = e1 − I r1.
    expectNumeric(q, e1! - ((e1! - e2!) / (r1! + r2!)) * r1!);
  },
  'mixed-grouping': (q) => {
    const [N, emf, r, m, k, R] = nums(q.prompt);
    expect(N).toBe(m! * k!);
    expectNumeric(q, (k! * emf!) / (R! + (k! * r!) / m!));
  },
  'series-parallel': (q) => {
    const [a, b] = nums(q.prompt);
    expectNumeric(q, q.prompt.includes('in parallel') ? 1 / (1 / a! + 1 / b!) : a! + b!);
  },
  'mixed-network': (q) => {
    const [E, R1, R2, R3] = nums(q.prompt);
    expectNumeric(q, E! / (R1! + 1 / (1 / R2! + 1 / R3!)));
  },
  junction: (q) => {
    const [I1, I2, I3] = nums(q.prompt);
    const I4 = I1! + I2! - I3!;
    expect(label(q, 'I4')).toBe('I₄ = ?');
    expectNumeric(q, I4);
  },
  'loop-two-cells': (q) => {
    const [e1, r1, e2, r2, R] = nums(q.prompt);
    expectNumeric(q, Math.abs(e1! - e2!) / (R! + r1! + r2!));
  },
  'two-loop': (q) => {
    const [E1, R1, E2, R2, R3] = nums(q.prompt);
    // Node voltage at A (bottom wire 0 V), both cells + towards A.
    const VA = (E1! / R1! + E2! / R2!) / (1 / R1! + 1 / R2! + 1 / R3!);
    expectNumeric(q, VA / R3!);
    // The explanation must say which way the right cell works.
    const I2 = (E2! - VA) / R2!;
    expect(q.explanation.includes('being charged'), q.prompt).toBe(I2 < 0);
  },
  'potential-difference': (q) => {
    const [I, R1, E, R2] = nums(q.prompt);
    // Walking A → B: −IR₁, then the cell (+ε crossing − to +, so when + faces B), then −IR₂.
    const rise = q.prompt.includes('positive terminal towards B') ? E! : -E!;
    expectNumeric(q, I! * (R1! + R2!) - rise);
  },
  'bridge-unknown': (q) => {
    // Arms as printed: R₁ in AD, R₂ in AB, R₃ in DC; find R₄ in BC.
    const R1 = Number(/R₁ = (\d+) Ω in arm AD/.exec(q.prompt)![1]);
    const R2 = Number(/R₂ = (\d+) Ω in arm AB/.exec(q.prompt)![1]);
    const R3 = Number(/R₃ = (\d+) Ω in arm DC/.exec(q.prompt)![1]);
    expect(q.prompt).toContain('R₄ in arm BC');
    expect(label(q, 'R4')).toBe('R₄ = ?');
    expectNumeric(q, (R3 * R2) / R1);
  },
  'bridge-current': (q) => {
    const [R1, R2, R3, R4, E, G] = nums(q.prompt);
    // Thevenin across B–D: an independent route from the template's node equations.
    const Vth = E! * (R4! / (R2! + R4!) - R3! / (R1! + R3!));
    const Rth = (R2! * R4!) / (R2! + R4!) + (R1! * R3!) / (R1! + R3!);
    expectNumeric(q, (Math.abs(Vth) / (Rth + G!)) * 1000);
  },
  'metre-bridge': (q) => {
    const [R, l] = nums(q.prompt);
    expectNumeric(q, (R! * l!) / (100 - l!));
  },
};

const MCQ: Record<string, (q: Question) => string> = {
  'stretched-wire': (q) => {
    const [R0, k] = nums(q.prompt);
    return `${k! * k! * R0!} Ω`;
  },
  'drift-change': (q) => {
    const p = q.prompt;
    if (p.includes('potential difference across it is doubled')) return 'It doubles';
    if (p.includes('twice as long')) return 'It halves';
    if (p.includes('twice the cross-section')) return 'It stays the same';
    if (p.includes('same current') && p.includes('half')) return 'It doubles';
    throw new Error(`unknown case: ${p}`);
  },
  'bulbs-series': (q) => {
    const [P1, V1, P2, V2] = nums(q.prompt);
    const R1 = (V1! * V1!) / P1!;
    const R2 = (V2! * V2!) / P2!;
    return `The ${R1 > R2 ? P1 : P2} W bulb`;
  },
  'cell-reversed': (q) => {
    const [k, emf] = nums(q.prompt);
    const reversed = q.prompt.includes('two cells are') ? 2 : 1;
    return `${(k! - 2 * reversed) * emf!} V`;
  },
  'bridge-balanced': (q) => {
    const R1 = Number(/R₁ = ([\d.]+) Ω \(arm AD\)/.exec(q.prompt)![1]);
    const R2 = Number(/R₂ = ([\d.]+) Ω \(AB\)/.exec(q.prompt)![1]);
    const R3 = Number(/R₃ = ([\d.]+) Ω \(DC\)/.exec(q.prompt)![1]);
    const R4 = Number(/R₄ = ([\d.]+) Ω \(BC\)/.exec(q.prompt)![1]);
    expect(q.prompt).toContain('A positive and C negative');
    // Compare cross products, so a balanced bridge is exact.
    const d = R2 * R3 - R1 * R4;
    return d === 0 ? 'No current flows through G' : d < 0 ? 'Current flows from B to D' : 'Current flows from D to B';
  },
  'metre-swap': (q) => {
    const [l] = nums(q.prompt);
    return `${100 - l!} cm`;
  },
};

describe('phy12-03 probes: every generator is covered', () => {
  it('has a probe for each of the 37 templates', () => {
    const names = templates.map((t) => t.id.replace('phy12-03.', ''));
    expect(names).toHaveLength(37);
    for (const name of names) expect(name in NUMERIC || name in MCQ, name).toBe(true);
  });
});

describe('phy12-03 probes: answers recomputed from the printed prompt (seeds 4–163)', () => {
  it.each(Object.keys(NUMERIC))('%s', (name) => {
    for (const seed of SEEDS) NUMERIC[name]!(build(name, seed));
  });
  it.each(Object.keys(MCQ))('%s', (name) => {
    for (const seed of SEEDS) {
      const q = build(name, seed);
      expect(chosen(q), `${q.id}: ${q.prompt}`).toBe(MCQ[name]!(q));
    }
  });
});

describe('phy12-03 probes: every branch is reached', () => {
  const seen = (name: string, key: (q: Question) => string) => new Set(SEEDS.map((s) => key(build(name, s))));

  it('bridge-balanced: balanced, B → D and D → B', () => {
    expect(seen('bridge-balanced', chosen)).toEqual(new Set(['No current flows through G', 'Current flows from B to D', 'Current flows from D to B']));
  });
  it('potential-difference: the cell either way round, and V_A − V_B of either sign', () => {
    expect(seen('potential-difference', (q) => (q.prompt.includes('towards B') ? 'B' : 'A'))).toEqual(new Set(['A', 'B']));
    expect(seen('potential-difference', (q) => ((q as NumericQuestion).answer < 0 ? '−' : '+'))).toEqual(new Set(['−', '+']));
  });
  it('series-parallel: both arrangements', () => {
    expect(seen('series-parallel', (q) => (q.prompt.includes('in parallel') ? 'p' : 's'))).toEqual(new Set(['p', 's']));
  });
  it('cell-reversed: one and two cells reversed', () => {
    expect(seen('cell-reversed', (q) => (q.prompt.includes('two cells are') ? '2' : '1'))).toEqual(new Set(['1', '2']));
  });
  it('two-loop: a charging branch (I₂ < 0) and a helping one (I₂ > 0)', () => {
    const sign = (q: Question) => {
      const [E1, R1, E2, R2, R3] = nums(q.prompt);
      const VA = (E1! / R1! + E2! / R2!) / (1 / R1! + 1 / R2! + 1 / R3!);
      return (E2! - VA) / R2! < 0 ? 'charging' : 'helping';
    };
    expect(seen('two-loop', sign)).toEqual(new Set(['charging', 'helping']));
  });
  it('drift-change: all four cases', () => {
    const caseOf = (q: Question) =>
      q.prompt.includes('doubled') ? 'voltage' : q.prompt.includes('twice as long') ? 'length' : q.prompt.includes('twice the cross-section') ? 'area, same V' : 'area, same I';
    expect(seen('drift-change', caseOf)).toEqual(new Set(['voltage', 'length', 'area, same V', 'area, same I']));
  });
  it('bulbs-series: the dimmer-rated bulb listed first and second', () => {
    expect(seen('bulbs-series', (q) => (nums(q.prompt)[0]! < nums(q.prompt)[2]! ? 'low first' : 'high first'))).toEqual(new Set(['low first', 'high first']));
  });
  it('wire-resistance: every material, with its article', () => {
    expect(seen('wire-resistance', (q) => q.prompt.split(' wire')[0]!)).toEqual(new Set(['A copper', 'An aluminium', 'A nichrome', 'A manganin']));
  });
});

describe('phy12-03 probes: wording a learner sees', () => {
  it('no generator prints “a 8”, “a 11”, “a 18” or “a aluminium”', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        const q = buildQuestion(t, seed).question;
        expect(q.prompt, q.id).not.toMatch(/\b[Aa] (8|11|18)\b|\b[Aa] aluminium/);
      }
    }
  });
});
