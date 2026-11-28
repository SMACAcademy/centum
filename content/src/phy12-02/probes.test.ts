import type { LabSpec, LongQuestion, McqQuestion, NumericQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { applyGivenValues, evaluateCondition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { capacitorModel, type CapacitorParams, type CapacitorState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-2 (rulings-2-phy12-02). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser (not the kit's readNumbers), reads the constant from the printed conventions (k or ε₀, so a
 * question that forgets to state it fails), and recomputes the answer by its own route, with every sign: superposition
 * by hand for potentials and energies, a bisection for points of zero potential, a slab capacitor as an air capacitor
 * in series with a dielectric one, charge sharing by the energy-loss formula C₁C₂V₁²/2(C₁ + C₂), and so on. Seeds
 * start after the report's 1–3, and every branch a generator can take is forced to appear. The lab is run on the
 * capacitor model itself, from states other than the fresh one.
 */

const SEEDS = Array.from({ length: 400 }, (_, i) => i + 4);

// ── Reading the printed question ─────────────────────────────────────────────────────────────────────────────────
const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
/** Every number in printed text, with a sign written right before it (− or +), and “a × 10ⁿ” read as one number. */
function nums(text: string): number[] {
  return [...text.matchAll(/(?<![\w.])([−+-]?)(\d+(?:\.\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/g)].map((m) => {
    const value = Number(`${m[2]}e${m[3] ? [...m[3]].map((c) => SUP[c]).join('') : '0'}`);
    return m[1] === '−' || m[1] === '-' ? -value : value;
  });
}
const conv = (q: Question) => q.conventions.join(' ');
/** The value of k the conventions print, or a failure if they print none. */
function kOf(q: Question): number {
  const m = conv(q).match(/1\/\(4πε₀\) = (\d+) × 10⁹ N m² C⁻²/);
  expect(m, `${q.id} states k: ${conv(q)}`).not.toBeNull();
  return Number(m![1]) * 1e9;
}
function eps0Of(q: Question): number {
  const m = conv(q).match(/ε₀ = (\d+(?:\.\d+)?) × 10⁻¹² C² N⁻¹ m⁻²/);
  expect(m, `${q.id} states ε₀: ${conv(q)}`).not.toBeNull();
  return Number(m![1]) * 1e-12;
}
function eOf(q: Question): number {
  const m = conv(q).match(/e = (\d+(?:\.\d+)?) × 10⁻¹⁹ C/);
  expect(m, `${q.id} states e: ${conv(q)}`).not.toBeNull();
  return Number(m![1]) * 1e-19;
}
/** The size of one display unit in SI. */
const UNIT: Record<string, number> = { J: 1, mJ: 1e-3, 'µJ': 1e-6, V: 1, 'V/m': 1, pF: 1e-12, 'µF': 1e-6, 'µC': 1e-6, nC: 1e-9, 'J/m³': 1, cm: 1 };
const inUnit = (q: NumericQuestion, si: number) => {
  expect(UNIT[q.unit], `${q.id}: unit ${q.unit}`).toBeDefined();
  return si / UNIT[q.unit]!;
};

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-02.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
/** The params of a charge or circuit figure. */
const paramsOf = (q: Question) => (q.figure as { params?: Record<string, number> } | undefined)?.params;
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};

/** A numeric question's exact value and shown answer agree with an independent value x (in the question's unit). */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  expect(conv(q), `${q.id}: states its precision`).toMatch(/significant figures/);
  if (x < 0) expect(conv(q), `${q.id}: a negative answer says the sign is wanted`).toMatch(/Give the sign/);
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: a wrong value equals the answer`).toBeGreaterThan(0.02 * Math.abs(x));
}
/** The named mistake `id` is offered with this value, which lies more than 3% from the answer. */
function expectMistake(q: Question, id: string, value: number) {
  const nq = q as NumericQuestion;
  const e = nq.errors.find((x) => x.misconceptionId === id && Math.abs(x.value - value) <= 1e-9 * Math.max(1, Math.abs(value)));
  if (!e) return; // dropped only when it sits within 2% of the answer or of another option
  expect(Math.abs(e.value - nq.answer), `${q.id}: ${id}`).toBeGreaterThan(0.03 * Math.abs(nq.answer));
}

/** Builds `name` at every seed, checks it with `probe`, and returns the branch labels it met. */
function sweep(name: string, probe: (q: Question) => string): Set<string> {
  const seen = new Set<string>();
  for (const seed of SEEDS) seen.add(probe(build(name, seed)));
  return seen;
}
const expectBranches = (seen: Set<string>, want: string[]) => {
  for (const b of want) expect([...seen], b).toContain(b);
};

// ── Potential ───────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-02 probes: potential', () => {
  it('point-potential: V = kq/r with the sign of q', () => {
    const seen = sweep('point-potential', (q) => {
      const [charge, r] = nums(q.prompt) as [number, number];
      const V = (kOf(q) * charge * 1e-9) / (r / 100);
      expectNumeric(q, inUnit(q as NumericQuestion, V));
      expectMistake(q, 'potential-sign-dropped', -V);
      return charge > 0 ? 'positive' : 'negative';
    });
    expectBranches(seen, ['positive', 'negative']);
  });

  it('work-from-infinity: the agent does qV_P, signed', () => {
    const seen = sweep('work-from-infinity', (q) => {
      const [Q, charge, r] = nums(q.prompt) as [number, number, number];
      expect(Q, q.id).toBeGreaterThan(0);
      expect(q.prompt, q.id).toMatch(/slowly/);
      const W = charge * 1e-9 * ((kOf(q) * Q * 1e-6) / (r / 100));
      expectNumeric(q, inUnit(q as NumericQuestion, W));
      expectMistake(q, 'work-sign-agent-field', inUnit(q as NumericQuestion, -W));
      return `${charge > 0 ? 'pushed' : 'pulled'} ${(q as NumericQuestion).unit}`;
    });
    expectBranches(seen, ['pushed mJ', 'pulled mJ', 'pushed µJ', 'pulled µJ']);
  });

  it('work-a-to-b: W = q(V_B − V_A), whatever the path', () => {
    const seen = sweep('work-a-to-b', (q) => {
      const [Q, charge, rA, rB] = nums(q.prompt) as [number, number, number, number];
      const k = kOf(q);
      const W = charge * 1e-9 * (k * Q * 1e-6) * (1 / (rB / 100) - 1 / (rA / 100));
      expectNumeric(q, inUnit(q as NumericQuestion, W));
      expectMistake(q, 'pd-order-reversed', inUnit(q as NumericQuestion, -W));
      return `${Q > 0 ? '+Q' : '−Q'} ${W > 0 ? 'W>0' : 'W<0'}`;
    });
    expectBranches(seen, ['+Q W>0', '+Q W<0', '−Q W>0', '−Q W<0']);
  });

  it('potential-sign: the sign of ΔV, or of the agent’s work, from V ∝ Q/r', () => {
    const seen = sweep('potential-sign', (q) => {
      const source = q.prompt.startsWith('A positive') ? 1 : q.prompt.startsWith('A negative') ? -1 : 0;
      expect(source, q.id).not.toBe(0);
      const work = /sign of the work/.test(q.prompt);
      let rP: number;
      let rQ: number;
      if (work) {
        const m = q.prompt.match(/from a point Q, (\d+) cm from O, to a point P, (\d+) cm from O/)!;
        [rQ, rP] = [Number(m[1]), Number(m[2])];
      } else {
        const m = q.prompt.match(/Point P is (\d+) cm from O and point Q is (\d+) cm from O/)!;
        [rP, rQ] = [Number(m[1]), Number(m[2])];
      }
      const dV = source / rP - source / rQ;
      const test = /small positive test/.test(q.prompt) ? 1 : -1;
      const value = work ? test * dV : dV;
      expect(chosen(q), `${q.id} | ${q.prompt}`).toBe(value > 0 ? 'Positive' : 'Negative');
      expect(conv(q)).toMatch(/zero at infinity/);
      return work ? `work ${source > 0 ? '+' : '−'}source ${test > 0 ? '+' : '−'}test` : `pd ${source > 0 ? '+' : '−'}source`;
    });
    expectBranches(seen, ['pd +source', 'pd −source', 'work +source +test', 'work +source −test', 'work −source +test', 'work −source −test']);
  });

  it('line-potential: the signed sum, with P where the prompt and the figure put it', () => {
    const seen = sweep('line-potential', (q) => {
      const [q1, q2, d, r1, r2] = nums(q.prompt) as [number, number, number, number, number];
      const between = /\(between them\)/.test(q.prompt);
      const beyond = /\(beyond the second charge\)/.test(q.prompt);
      expect(between !== beyond, q.id).toBe(true);
      expect(between ? r1 + r2 : r1 - r2, `${q.id}: the distances fit the gap`).toBe(d);
      const k = kOf(q);
      const V = k * 1e-9 * (q1 / (r1 / 100) + q2 / (r2 / 100));
      expectNumeric(q, V);
      expectMistake(q, 'potential-signs-ignored', k * 1e-9 * (Math.abs(q1) / (r1 / 100) + Math.abs(q2) / (r2 / 100)));
      expect(q.figure!.type).toBe('charges');
      expect(paramsOf(q)).toMatchObject({ n: 2, d12: d, p: r1, s1: Math.sign(q1), s2: Math.sign(q2) });
      return between ? 'between' : 'beyond';
    });
    expectBranches(seen, ['between', 'beyond']);
  });

  it('zero-potential: found by bisection on the signed sum, never the reprint’s own pairs', () => {
    /** The root of f in (lo, hi), where f changes sign. */
    const bisect = (f: (x: number) => number, lo: number, hi: number) => {
      for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2;
        if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const seen = sweep('zero-potential', (q) => {
      const [qa, qb, d] = nums(q.prompt) as [number, number, number];
      expect(qa, q.id).toBeGreaterThan(0);
      expect(qb, q.id).toBeLessThan(0);
      const ratio = qa / -qb;
      expect((ratio === 1.5 && d === 15) || (Math.abs(ratio - 5 / 3) < 1e-12 && d === 16), `${q.id} rebuilds a reprint problem`).toBe(false);
      const outside = /outside the pair/.test(q.prompt);
      // x measured from the positive charge, along the line towards the negative one.
      const V = (x: number) => qa / Math.abs(x) + qb / Math.abs(d - x);
      const answer = outside ? bisect(V, d + 1e-9, 1e6) - d : bisect(V, 1e-9, d - 1e-9);
      expectNumeric(q, answer);
      return outside ? 'outside' : 'between';
    });
    expectBranches(seen, ['outside', 'between']);
  });

  it('square-potential: kΣq/r with r half the diagonal, and the corner signs drawn as printed', () => {
    sweep('square-potential', (q) => {
      const [a, b, c, dd, diag] = nums(q.prompt) as [number, number, number, number, number];
      expect(conv(q)).toMatch(/vacuum/);
      const V = (kOf(q) * 1e-9 * (a + b + c + dd)) / (diag / 2 / 100);
      expectNumeric(q, V);
      expect(paramsOf(q)).toMatchObject({ s1: Math.sign(a), s2: Math.sign(b), s3: Math.sign(c), s4: Math.sign(dd) });
      return 'one';
    });
  });

  it('dipole-potential: kp cos θ/r² at every angle, with its sign', () => {
    const seen = sweep('dipole-potential', (q) => {
      const [plus, minus, sep, r, theta] = nums(q.prompt) as [number, number, number, number, number];
      expect(minus, q.id).toBe(-plus);
      expect(conv(q)).toMatch(/short/);
      const p = plus * 1e-9 * (sep / 1000);
      const V = (kOf(q) * p * Math.cos((theta * Math.PI) / 180)) / (r / 100) ** 2;
      expectNumeric(q, V);
      // The figure, drawn only for P on the axis, never prints the answer.
      if (q.figure) expect(theta, q.id).toBe(0);
      return `${theta}°`;
    });
    expectBranches(seen, ['0°', '60°', '120°', '180°']);
  });

  it('field-from-potential: ΔV/d between planes, V/r beside a sphere', () => {
    const seen = sweep('field-from-potential', (q) => {
      const n = nums(q.prompt);
      if (q.prompt.startsWith('In a region of uniform')) {
        const [V1, V2, d] = n as [number, number, number];
        expectNumeric(q, Math.abs(V1 - V2) / (d / 100));
        return 'planes';
      }
      const [r, Vp] = n as [number, number];
      expectNumeric(q, Vp / (r / 100));
      return 'sphere';
    });
    expectBranches(seen, ['planes', 'sphere']);
  });

  it('conductor-potential: kQ/R at the centre and inside, kQ/r outside', () => {
    const seen = sweep('conductor-potential', (q) => {
      const n = nums(q.prompt);
      const [R, Q] = n as [number, number];
      const k = kOf(q);
      const r = /at its centre/.test(q.prompt) ? 0 : n[2]!;
      const V = r <= R ? (k * Q * 1e-9) / (R / 100) : (k * Q * 1e-9) / (r / 100);
      expectNumeric(q, V);
      if (r <= R) expectMistake(q, 'conductor-potential-zero-inside', 0);
      return `${r === 0 ? 'centre' : r < R ? 'inside' : 'outside'} ${Q > 0 ? '+' : '−'}`;
    });
    expectBranches(seen, ['centre +', 'inside +', 'outside +', 'centre −', 'outside −']);
  });
});

// ── Energy ──────────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-02 probes: energy of charges', () => {
  it('pair-energy: kq₁q₂/r with its sign', () => {
    const seen = sweep('pair-energy', (q) => {
      const [q1, q2, r] = nums(q.prompt) as [number, number, number];
      const U = (kOf(q) * q1 * q2 * 1e-12) / (r / 100);
      expectNumeric(q, inUnit(q as NumericQuestion, U));
      return U > 0 ? 'like' : 'unlike';
    });
    expectBranches(seen, ['like', 'unlike']);
  });

  it('triangle-energy: brought in one at a time, every pair once', () => {
    sweep('triangle-energy', (q) => {
      const [q1, q2, q3, a] = nums(q.prompt) as [number, number, number, number];
      const k = kOf(q);
      const side = a / 100;
      // q₁ costs nothing; q₂ works against q₁; q₃ against q₁ and q₂.
      const W = q2 * 1e-6 * ((k * q1 * 1e-6) / side) + q3 * 1e-6 * ((k * q1 * 1e-6) / side + (k * q2 * 1e-6) / side);
      expectNumeric(q, inUnit(q as NumericQuestion, W));
      expectMistake(q, 'pe-double-counted', inUnit(q as NumericQuestion, 2 * W));
      return 'one';
    });
  });

  it('separate-work: U_final − U_initial, always moved slowly', () => {
    const seen = sweep('separate-work', (q) => {
      const n = nums(q.prompt);
      const [q1, q2, r1] = n as [number, number, number];
      expect(q.prompt, q.id).toMatch(/slowly/);
      const k = kOf(q);
      const U1 = (k * q1 * q2 * 1e-12) / (r1 / 100);
      const far = /infinitely far/.test(q.prompt);
      const U2 = far ? 0 : (k * q1 * q2 * 1e-12) / (n[3]! / 100);
      expectNumeric(q, inUnit(q as NumericQuestion, U2 - U1));
      return `${far ? 'infinity' : 'finite'} ${q2 > 0 ? 'like' : 'unlike'}`;
    });
    expectBranches(seen, ['infinity like', 'infinity unlike', 'finite like', 'finite unlike']);
  });

  it('accelerated-charge: |q|ΔV in eV, or in J with the stated e', () => {
    const seen = sweep('accelerated-charge', (q) => {
      const [dV] = nums(q.prompt) as [number];
      const n = /alpha|doubly/.test(q.prompt) ? 2 : 1;
      if (/2e/.test(conv(q))) expect(n, q.id).toBe(2);
      const nq = q as NumericQuestion;
      const particle = q.prompt.split(' starts')[0]!;
      if (nq.unit === 'J') {
        expectNumeric(q, n * dV * eOf(q));
        return `${particle} J`;
      }
      expect(nq.unit).toBe('eV');
      expectNumeric(q, n * dV);
      return `${particle} eV`;
    });
    expectBranches(seen, ['An electron J', 'An electron eV', 'A proton J', 'A proton eV', 'An alpha particle J', 'An alpha particle eV', 'A doubly charged positive ion J', 'A doubly charged positive ion eV']);
  });

  it('dipole-energy: −pE cos θ, and the work pE(cos θ₁ − cos θ₂) to turn it', () => {
    const cos = (deg: number) => Math.cos((deg * Math.PI) / 180);
    const seen = sweep('dipole-energy', (q) => {
      const n = nums(q.prompt);
      const [plus, minus, d, E, t1] = n as [number, number, number, number, number];
      expect(minus, q.id).toBe(-plus);
      const pE = plus * 1e-6 * (d / 1000) * E;
      if (/turn it slowly/.test(q.prompt)) {
        const W = pE * (cos(t1) - cos(n[5]!));
        expectNumeric(q, inUnit(q as NumericQuestion, W));
        return 'turn';
      }
      expect(conv(q)).toMatch(/zero when the moment is at right angles/);
      expectNumeric(q, inUnit(q as NumericQuestion, -pE * cos(t1)));
      return `energy ${t1}°`;
    });
    expectBranches(seen, ['turn', 'energy 0°', 'energy 60°', 'energy 120°', 'energy 180°']);
  });

  it('dipole-stable: least energy along E, greatest against it, zero across it', () => {
    const seen = sweep('dipole-stable', (q) => {
      const want = /least potential energy/.test(q.prompt) ? 'With p along E' : /greatest/.test(q.prompt) ? 'With p opposite to E' : 'With p at right angles to E';
      expect(chosen(q), q.id).toBe(want);
      return want;
    });
    expect(seen.size).toBe(3);
  });
});

// ── Capacitors ──────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-02 probes: capacitors', () => {
  it('parallel-plate: ε₀A/d with A in m² and d in m', () => {
    const seen = sweep('parallel-plate', (q) => {
      const [A, d] = nums(q.prompt) as [number, number];
      const cm2 = /cm²/.test(q.prompt);
      const C = (eps0Of(q) * (cm2 ? A * 1e-4 : A)) / (d / 1000);
      expectNumeric(q, inUnit(q as NumericQuestion, C));
      return cm2 ? 'cm²' : 'm²';
    });
    expectBranches(seen, ['cm²', 'm²']);
  });

  it('plate-charge: Q = CV, or C = Q/V', () => {
    const seen = sweep('plate-charge', (q) => {
      const n = nums(q.prompt);
      if ((q as NumericQuestion).unit === 'µC') {
        const [C, V] = n as [number, number];
        expectNumeric(q, C * V);
        expect(q.figure!.type).toBe('circuit');
        return 'Q';
      }
      const [V, Q] = n as [number, number];
      expectNumeric(q, Q / V);
      return 'C';
    });
    expectBranches(seen, ['Q', 'C']);
  });

  it('dielectric-fill: K × (A′/A)/(d′/d) × C₀', () => {
    const seen = sweep('dielectric-fill', (q) => {
      const [C0, K] = nums(q.prompt) as [number, number];
      const change = /twice their distance/.test(q.prompt) ? 'gap2' : /three times their distance/.test(q.prompt) ? 'gap3' : /half the area/.test(q.prompt) ? 'area2' : 'none';
      const factor = { gap2: 1 / 2, gap3: 1 / 3, area2: 1 / 2, none: 1 }[change];
      expectNumeric(q, K * C0 * factor);
      return change;
    });
    expectBranches(seen, ['gap2', 'gap3', 'area2', 'none']);
  });

  it('dielectric-battery: connected keeps V (Q rises K times); disconnected keeps Q (V falls K times)', () => {
    const seen = sweep('dielectric-battery', (q) => {
      const [C0, V, K] = nums(q.prompt) as [number, number, number];
      const connected = /still connected/.test(q.prompt);
      if (connected) expectNumeric(q, inUnit(q as NumericQuestion, K * C0 * 1e-12 * V));
      else expectNumeric(q, V / K);
      // The figure's switch matches the story.
      expect(paramsOf(q), q.id).toMatchObject({ closed: connected ? 1 : 0 });
      return connected ? 'connected' : 'disconnected';
    });
    expectBranches(seen, ['connected', 'disconnected']);
  });

  it('partial-slab: an air capacitor of gap d − t in series with a dielectric one of gap t', () => {
    sweep('partial-slab', (q) => {
      const [d, C0, K, t] = nums(q.prompt) as [number, number, number, number];
      expect(t, q.id).toBeLessThan(d);
      // ε₀A = C₀d. Air part: ε₀A/(d − t); slab part: Kε₀A/t; in series.
      const air = (C0 * d) / (d - t);
      const slab = (K * C0 * d) / t;
      expectNumeric(q, 1 / (1 / air + 1 / slab));
      return 'one';
    });
  });

  it('series-combo and parallel-combo: reciprocals add in series, capacitances in parallel', () => {
    const series = sweep('series-combo', (q) => {
      const cs = nums(q.prompt);
      expectNumeric(q, 1 / cs.reduce((s, c) => s + 1 / c, 0));
      return `${cs.length}`;
    });
    expectBranches(series, ['2', '3']);
    const parallel = sweep('parallel-combo', (q) => {
      const n = nums(q.prompt);
      const V = n[n.length - 1]!;
      const cs = n.slice(0, -1);
      expectNumeric(q, cs.reduce((s, c) => s + c, 0) * V);
      return `${cs.length}`;
    });
    expectBranches(parallel, ['2', '3']);
  });

  it('series-voltage: one Q on every capacitor, V_i = Q/C_i', () => {
    const seen = sweep('series-voltage', (q) => {
      const n = nums(q.prompt);
      const V = n[n.length - 1]!;
      const cs = n.slice(0, -1);
      const Q = V / cs.reduce((s, c) => s + 1 / c, 0);
      if ((q as NumericQuestion).unit === 'µC') {
        expectNumeric(q, Q);
        return 'charge';
      }
      const i = /across C₃\?/.test(q.prompt) ? 2 : /across C₂\?/.test(q.prompt) ? 1 : 0;
      expect(q.prompt, q.id).toMatch(/across C[₁₂₃]\?$/);
      expectNumeric(q, Q / cs[i]!);
      return `V${i + 1}`;
    });
    expectBranches(seen, ['charge', 'V1', 'V2', 'V3']);
  });

  it('mixed-network: C₁ in series with C₂ ∥ C₃, every quantity it asks', () => {
    const seen = sweep('mixed-network', (q) => {
      const [C1, C2, C3, E] = nums(q.prompt) as [number, number, number, number];
      const pair = C2 + C3;
      const ceq = 1 / (1 / C1 + 1 / pair);
      const Q = ceq * E;
      const V1 = Q / C1;
      const V2 = E - V1;
      const want = /equivalent capacitance/.test(q.prompt) ? ['ceq', ceq] : /C₁ hold/.test(q.prompt) ? ['q1', Q] : /across C₁/.test(q.prompt) ? ['v1', V1] : /C₂ hold/.test(q.prompt) ? ['q2', C2 * V2] : ['v2', V2];
      expectNumeric(q, want[1] as number);
      return want[0] as string;
    });
    expectBranches(seen, ['ceq', 'q1', 'v1', 'q2', 'v2']);
  });

  it('stored-energy: the formula only, in each of its three forms', () => {
    const seen = sweep('stored-energy', (q) => {
      const n = nums(q.prompt);
      expect(q.prompt, q.id).not.toMatch(/deriv|show that|obtain/i);
      let U: number;
      let form: string;
      if (/is charged to/.test(q.prompt)) {
        const [C, V] = n as [number, number];
        U = 0.5 * C * 1e-6 * V * V;
        form = 'CV';
      } else if (/µF capacitor holds/.test(q.prompt)) {
        const [C, Q] = n as [number, number];
        U = (Q * 1e-6) ** 2 / (2 * C * 1e-6);
        form = 'QC';
      } else {
        const [Q, V] = n as [number, number];
        U = 0.5 * Q * 1e-6 * V;
        form = 'QV';
      }
      expectNumeric(q, inUnit(q as NumericQuestion, U));
      expectMistake(q, 'energy-no-half', inUnit(q as NumericQuestion, 2 * U));
      return form;
    });
    expectBranches(seen, ['CV', 'QC', 'QV']);
  });

  it('share-charge: the common voltage, and the loss C₁C₂V₁²/2(C₁ + C₂)', () => {
    const seen = sweep('share-charge', (q) => {
      const [C1, V1, C2] = nums(q.prompt) as [number, number, number];
      if ((q as NumericQuestion).unit === 'V') {
        expectNumeric(q, (C1 * V1) / (C1 + C2));
        return 'V';
      }
      const lost = (C1 * C2 * 1e-6 * V1 * V1) / (2 * (C1 + C2));
      expectNumeric(q, inUnit(q as NumericQuestion, lost));
      return 'loss';
    });
    expectBranches(seen, ['V', 'loss']);
  });

  it('energy-dielectric: ½KC₀V² with the battery on, Q²/2KC₀ with it off', () => {
    const seen = sweep('energy-dielectric', (q) => {
      const [C0, V, K] = nums(q.prompt) as [number, number, number];
      const connected = /still connected/.test(q.prompt);
      if (!connected) expect(q.prompt, q.id).toMatch(/The battery is then disconnected, and a slab/);
      const C = C0 * 1e-12;
      const U = connected ? 0.5 * K * C * V * V : (C * V) ** 2 / (2 * K * C);
      expectNumeric(q, inUnit(q as NumericQuestion, U));
      return connected ? 'connected' : 'disconnected';
    });
    expectBranches(seen, ['connected', 'disconnected']);
  });

  it('energy-density: ½ε₀(V/d)² with d in metres', () => {
    sweep('energy-density', (q) => {
      const [V, d] = nums(q.prompt) as [number, number];
      const E = V / (d / 1000);
      expectNumeric(q, 0.5 * eps0Of(q) * E * E);
      expectMistake(q, 'energy-density-mm', 0.5 * eps0Of(q) * (V / d) ** 2);
      return 'one';
    });
  });

  it('entrance extras: metal slab, battery work, side-by-side, never cbse12, calculator allowed', () => {
    for (const name of ['metal-slab', 'battery-work', 'side-by-side']) expect(byId(name).exams, name).not.toContain('cbse12');
    sweep('metal-slab', (q) => {
      const [C0, d, t] = nums(q.prompt) as [number, number, number];
      expect(conv(q)).toMatch(/calculator/);
      expectNumeric(q, (C0 * d) / (d - t));
      return 'one';
    });
    const battery = sweep('battery-work', (q) => {
      const [C, V] = nums(q.prompt) as [number, number];
      const W = C * 1e-6 * V * V;
      const heat = /heat/.test(q.prompt);
      expectNumeric(q, inUnit(q as NumericQuestion, heat ? W / 2 : W));
      return heat ? 'heat' : 'battery';
    });
    expectBranches(battery, ['heat', 'battery']);
    sweep('side-by-side', (q) => {
      const [C0, K1, K2] = nums(q.prompt) as [number, number, number];
      // Two halves of plate area A/2 each, in parallel: KC₀/2 each.
      expectNumeric(q, (K1 * C0) / 2 + (K2 * C0) / 2);
      return 'one';
    });
  });

  it('a figure never prints the answer in the answer’s unit', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 100)) {
        const q = buildQuestion(t, seed).question;
        if (!q.figure || q.kind !== 'numeric' || q.figure.type === 'graph') continue;
        const nq = q as NumericQuestion;
        const text = [...Object.values(q.figure.labels), q.figure.ariaSummary].join(' ');
        for (const m of text.matchAll(/([−+-]?\d+(?:\.\d+)?)\s*(µF|µC|nC|pF|pC|V|mJ|µJ|J|cm|mm)(?![\w/])/g)) {
          if (m[2] !== nq.unit) continue;
          expect(Math.abs(Math.abs(nums(m[1]!)[0]!) - Math.abs(nq.answer)) > 0.01 * Math.abs(nq.answer), `${q.id} prints ${nq.answer} ${nq.unit}: ${text}`).toBe(true);
        }
      }
    }
  });
});

// ── Hand-written items ──────────────────────────────────────────────────────────────────────────────────────────
const hw = (n: number) => pack.handwritten.find((q) => q.id === `hw:phy12-02:${String(n).padStart(2, '0')}`)!;
/** The marks a long answer prints for each part, [n marks] or [1 mark], and the marks its model points give each part. */
function partMarks(q: LongQuestion): { printed: number[]; model: number[] } {
  const printed = [...q.prompt.matchAll(/\[(\d+) marks?\]/g)].map((m) => Number(m[1]));
  const model: number[] = [];
  for (const point of q.model) {
    if (/^\([a-z]\)/.test(point.text)) model.push(0);
    model[model.length - 1] = (model[model.length - 1] ?? 0) + point.marks;
  }
  return { printed, model };
}

describe('phy12-02 probes: hand-written items', () => {
  it('hw:06 — like charges on adjacent corners: V = 0 at the centre but E = 2√2 kq/r², not zero', () => {
    const q = hw(6) as McqQuestion;
    // Corners (−1, 1), (1, 1) carry +1; (1, −1), (−1, −1) carry −1; the centre is at the origin.
    const corners: [number, number, number][] = [
      [-1, 1, 1],
      [1, 1, 1],
      [1, -1, -1],
      [-1, -1, -1],
    ];
    const V = corners.reduce((s, [x, y, c]) => s + c / Math.hypot(x, y), 0);
    const E = corners.reduce<[number, number]>(([ex, ey], [x, y, c]) => [ex - (c * x) / Math.hypot(x, y) ** 3, ey - (c * y) / Math.hypot(x, y) ** 3], [0, 0]);
    expect(V).toBeCloseTo(0, 12);
    expect(Math.hypot(E[0]!, E[1]!)).toBeCloseTo(2 * Math.SQRT2 * (1 / 2), 12); // 2√2 kq/r² with r² = 2
    expect(E[1]!).toBeLessThan(0);
    expect(chosen(q)).toBe('V = 0 but E is not zero');
    expect(q.prompt).not.toMatch(/\+q, −q, \+q and −q/);
  });

  it('hw:25, hw:30, hw:32, hw:33 and hw:31 give the right numbers', () => {
    const text = (n: number) => (hw(n) as LongQuestion).model.map((m) => m.text).join(' ');
    // hw:25: 4 µF and 12 µF in series on 20 V.
    const c25 = 1 / (1 / 4 + 1 / 12);
    expect(c25).toBeCloseTo(3, 12);
    expect(text(25)).toMatch(/60 µC/);
    expect(text(25)).toMatch(/= 15 V/);
    // hw:30(b): 6 µF in series with 4 ∥ 8 µF on 24 V.
    const c30 = 1 / (1 / 6 + 1 / 12);
    expect(c30 * 24).toBeCloseTo(96, 12);
    expect(0.5 * c30 * 1e-6 * 24 ** 2).toBeCloseTo(1.152e-3, 12);
    expect(text(30)).toMatch(/96 µC/);
    expect(text(30)).toMatch(/1\.152 × 10⁻³ J/);
    // hw:31(b): 120 V to 40 V over 20 cm along x.
    expect(-(40 - 120) / 0.2).toBeCloseTo(400, 12);
    expect(text(31)).toMatch(/400 V\/m/);
    expect(text(31)).toMatch(/along \+x/);
    // hw:32: 3 µF at 150 V shared with 2 µF.
    const lost = (3e-6 * 2e-6 * 150 ** 2) / (2 * 5e-6);
    expect(lost).toBeCloseTo(0.0135, 12);
    expect(text(32)).toMatch(/90 V/);
    expect(text(32)).toMatch(/0\.0135 J/);
    // hw:33: +8 nC and −2 nC, 15 cm apart: zero 3 cm from −2 nC between them, 5 cm beyond it.
    expect(8 / 12 - 2 / 3).toBeCloseTo(0, 12);
    expect(8 / 20 - 2 / 5).toBeCloseTo(0, 12);
    expect(text(33)).toMatch(/r₂ = 3 cm/);
    expect(text(33)).toMatch(/r₂ = 5 cm/);
  });

  it('the 5-mark answers print their part marks, which the model points add up to (3 + 2; 2 + 2 + 1)', () => {
    const q30 = partMarks(hw(30) as LongQuestion);
    expect(q30.printed).toEqual([3, 2]);
    expect(q30.model).toEqual([3, 2]);
    const q31 = partMarks(hw(31) as LongQuestion);
    expect(q31.printed).toEqual([2, 2, 1]);
    expect(q31.model).toEqual([2, 2, 1]);
    for (const n of [30, 31]) {
      const q = hw(n) as LongQuestion;
      expect(q.marks).toBe(5);
      for (const m of q.model) expect(m.marks * 2, `${q.id}: half-mark steps`).toBe(Math.round(m.marks * 2));
    }
    // The slab derivation earns a mark for its labelled diagram.
    expect((hw(30) as LongQuestion).model[0]!.text).toMatch(/^\(a\) Labelled diagram/);
    // hw:31 states the sign convention its derivation relies on.
    expect(hw(31).prompt).toMatch(/dV being the change in potential going along the field/);
  });

  it('every long answer adds to its stated marks in half-mark steps', () => {
    for (const q of pack.handwritten.filter((x): x is LongQuestion => x.kind === 'long')) {
      const total = q.model.reduce((s, m) => s + m.marks, 0);
      expect(total, q.id).toBe(Number(q.prompt.match(/\((\d+) marks\)\s*$/)![1]));
      for (const m of q.model) expect(m.marks * 2, q.id).toBe(Math.round(m.marks * 2));
    }
  });
});

// ── Scope ───────────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-02 probes: scope', () => {
  const textOf = (q: Question) => [q.prompt, q.explanation, ...q.working.map((w) => w.text), ...(q.kind === 'long' ? q.model.map((m) => m.text) : []), ...(q.kind === 'order' ? (q as OrderQuestion).items.map((i) => i.text) : [])].join(' ');

  it('no CBSE item builds the stored energy up charge by charge (dQ′, ∫ Q′/C), and the Entrance one does', () => {
    const generated = templates.flatMap((t) => SEEDS.slice(0, 20).map((s) => buildQuestion(t, s).question));
    const checks = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));
    for (const q of [...pack.handwritten, ...checks, ...generated]) {
      if (!q.exams.includes('cbse12')) continue;
      expect(/dQ′|Q′\/C|\\int_0\^Q/.test(textOf(q)), `${q.id} derives the stored energy`).toBe(false);
    }
    const entrance = pack.handwritten.find((q) => q.kind === 'order' && q.conceptId === 'capacitor-energy')!;
    expect(entrance.exams).not.toContain('cbse12');
    expect(entrance.learningStage).toBe('entrance');
  });

  it('no level but Entrance form, and never the checkpoint or the challenge, serves an Entrance item', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (const q of levelTemplates(level, templates)) expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
      for (let i = 0; i < 40; i++) {
        for (const q of planSession(pack, templates, level, `probe-${i}`, 1 + (i % 3)).questions) {
          expect(q.exams, `${level.id} → ${q.id}`).toContain('cbse12');
          expect(q.learningStage, `${level.id} → ${q.id}`).not.toBe('entrance');
        }
      }
    }
  });

  it('the conductor-in-a-field view is Entrance everywhere it is named', () => {
    const lab = pack.labs[0]!;
    const arrangement = lab.variables.find((v) => v.id === 'arrangement')!;
    const shell = arrangement.control.type === 'choice' ? arrangement.control.options.find((o) => o.value === 'shell') : undefined;
    expect(shell?.label).toMatch(/Entrance/);
    expect(lab.modes.find((m) => m.id === 'conductor')!.label).toMatch(/Entrance/);
    expect(lab.activities.observe.find((o) => o.id === 'shielded')!.prompt).toMatch(/^Entrance view/);
    expect(lab.activities.explain.find((e) => e.id === 'conductor')!.title).toMatch(/Entrance/);
  });
});

// ── The lab, from lived-in states ────────────────────────────────────────────────────────────────────────────────
describe('phy12-02 probes: the Discover lab', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-02.lab.capacitors') as LabSpec;
  const BASE: CapacitorParams = { ...capacitorModel.defaultParams, ...(lab.simulation.params as Partial<CapacitorParams>) };
  const STATE = new Set(capacitorModel.stateVariables as readonly string[]);
  type Snap = { state: CapacitorState; params: CapacitorParams };
  const fresh = (): Snap => ({ state: capacitorModel.initialize(BASE), params: { ...BASE } });
  function set(s: Snap, values: Record<string, unknown>): Snap {
    let state = s.state;
    const params = { ...s.params };
    for (const [k, v] of Object.entries(values)) {
      if (STATE.has(k)) state = capacitorModel.setVariable(state, k, v as number, params);
      else (params as Record<string, unknown>)[k] = v;
    }
    return { state, params };
  }
  const results = (s: Snap) => capacitorModel.derive(s.state, s.params) as unknown as Record<string, number>;
  const given = (s: Snap, g: Record<string, number | string> | undefined): Snap => {
    const out = applyGivenValues(lab, g, capacitorModel, s.params as unknown as Record<string, string | number | boolean>, s.state);
    return { state: out.state, params: out.params as unknown as CapacitorParams };
  };
  /** States a learner can leave the lab in before opening an activity: after the Watch, and after fiddling while connected. */
  const lived = (): Snap[] => {
    let watched = fresh();
    for (const w of lab.watch) watched = set(watched, w.set as Record<string, unknown>);
    const fiddled = set(fresh(), { area: 250, gap: 3, k: 4, voltage: 12, battery: 1 });
    return [fresh(), watched, fiddled];
  };

  it('the slab Predicts show their stated numbers from every lived-in state', () => {
    for (const start of lived()) {
      for (const [id, a, b] of [
        ['slab-disconnected', 100, 20],
        ['slab-connected', 8.854, 35.416],
      ] as const) {
        const p = lab.activities.predict.find((x) => x.id === id)!;
        const g = given(start, p.given as Record<string, number | string>);
        expect(results(set(g, { [p.variable]: p.from }))[p.quantity], id).toBeCloseTo(a, 3);
        expect(results(set(g, { [p.variable]: p.to }))[p.quantity], id).toBeCloseTo(b, 3);
      }
    }
  });

  it('the quarter-voltage challenge is solved by K = 4 from every lived-in state', () => {
    const c = lab.activities.challenges.find((x) => x.id === 'quarter-voltage')!;
    for (const start of lived()) {
      const g = given(start, c.given as Record<string, number | string>);
      expect(results(g).plateVoltage).toBeCloseTo(100, 6);
      const solved = results(set(g, { k: 4 }));
      expect(evaluateCondition(c.goal, { results: solved })).toBe(true);
    }
  });

  it('every challenge’s stated solution meets its goal', () => {
    const at = (c: string, values: Record<string, unknown>) => {
      const ch = lab.activities.challenges.find((x) => x.id === c)!;
      return evaluateCondition(ch.goal, { results: results(set(given(fresh(), ch.given as Record<string, number | string>), values)) });
    };
    expect(at('hundred-pf', { area: 340, gap: 3 })).toBe(true);
    expect(at('three-microfarad', { c1: 6, c2: 3, c3: 3 })).toBe(true);
    expect(at('three-microfarad', { c1: 4, c2: 6, c3: 6 })).toBe(true);
  });

  it('Explain cards: every placeholder names a quantity, and no unit is printed twice or left off', () => {
    for (const card of lab.activities.explain) {
      for (const m of card.body.matchAll(/\{\{(\w+)\}\}( µJ)?/g)) {
        const q = lab.quantities.find((x) => x.id === m[1]);
        expect(q, `${card.id}: ${m[1]}`).toBeDefined();
        // A quantity without a unit says "in µJ" in its name, so the card must write µJ after it; one with a unit must not.
        if (!q!.unit && q!.format.kind === 'number') expect(m[2], `${card.id}: ${m[1]} needs µJ after it`).toBe(' µJ');
        if (q!.unit) expect(m[2], `${card.id}: ${m[1]} already carries ${q!.unit}`).toBeUndefined();
      }
    }
  });

  it('every stand-in readout says so, in each arrangement and network', () => {
    const shown = (id: string, r: Record<string, number>) => lab.quantities.find((q) => q.id === id)!.unavailable?.find((u) => evaluateCondition(u.when, { results: r }))?.text;
    const close = results(set(fresh(), { arrangement: 'two', q1: 4, q2: -6, separation: 6, px: 3, py: 0 }));
    expect(close.tooClose).toBe(1);
    for (const id of ['potential', 'field', 'work', 'testEnergy']) expect(shown(id, close), id).toMatch(/not shown/);
    // A probe beside a charge of zero is not "on a charge".
    const zero = results(set(fresh(), { arrangement: 'two', q1: 4, q2: 0, separation: 6, px: 3, py: 0 }));
    expect(zero.tooClose).toBe(0);
    const sphereOut = results(set(fresh(), { arrangement: 'shell', px: 10, py: 0 }));
    for (const id of ['potential', 'potentialA', 'testEnergy']) expect(shown(id, sphereOut), id).toMatch(/x = 0/);
    expect(shown('field', sphereOut)).toBeUndefined();
    expect(shown('work', sphereOut), 'a potential difference needs no zero').toBeUndefined();
    const sphereIn = results(set(fresh(), { arrangement: 'shell', px: 2, py: 1 }));
    expect(shown('field', sphereIn)).toMatch(/conductor rule/);
    expect(shown('pairEnergy', sphereIn)).toMatch(/none/);
  });
});
