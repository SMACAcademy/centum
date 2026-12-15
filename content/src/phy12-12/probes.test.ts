import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { hydrogenModel, type HydrogenParams, type HydrogenState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-12 (rulings-2-phy12-12). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser (the "Take …" sentence of constants removed first) and recomputes the answer from first
 * principles with the values the prompt states (k = 9 × 10⁹, e = 1.6 × 10⁻¹⁹, h = 6.63 × 10⁻³⁴, mₑ = 9.1 × 10⁻³¹,
 * ε₀ = 8.854 × 10⁻¹², Eₙ = −13.6/n² eV, r₁ = 5.3 × 10⁻¹¹ m, v₁ = 2.2 × 10⁶ m/s, R = 1.097 × 10⁷ m⁻¹), never with the
 * template's code or @centum/modern-sim. Seeds start after the report's 1–3, every branch a generator can take is
 * forced to appear, wrong options are checked against their named mistakes, and the Discover lab's Watch steps,
 * predictions, challenges and cards are run on the model.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const K = 9e9;
const E = 1.6e-19;
const H = 6.63e-34;
const ME = 9.1e-31;
const EPS0 = 8.854e-12;
const E1 = 13.6;
const R1 = 5.3e-11;
const V1 = 2.2e6;
const RH = 1.097e7;
const MEV = 1.6e-13;
const FM = 1e-15;

const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/** The numbers in a prompt, in order, after the sentence of constants is cut off. `a × 10ⁿ` is one number; −x is negative. */
function nums(prompt: string): number[] {
  const body = prompt.split(' Take ')[0]!.split(' Use rₙ = ')[0]!;
  const t = body.replace(/(\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, a: string, b: string) => ` ${a}e${[...b].map((c) => SUP[c]).join('')} `);
  return [...t.matchAll(/(−)?(?<![\w.])(\d+(?:\.\d+)?(?:e-?\d+)?)/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2]));
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-12.${name}`);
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
const option = (q: Question, mistake: string) => {
  const m = q as McqQuestion;
  const e = m.errors.find((x) => x.mistake.startsWith(mistake));
  return e ? m.options.find((o) => o.id === e.value)!.text : undefined;
};

/** A numeric question's exact value and shown answer agree with x, off any rounding boundary. */
function expectNumeric(q: Question, x: number, rel = 1e-9) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(rel * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
}

/** The wrong value named `mistake` is `value`, and it is offered unless it is within 2% of the answer. */
function expectError(q: Question, mistake: string, value: number) {
  const nq = q as NumericQuestion;
  const e = nq.errors.filter((x) => x.mistake.startsWith(mistake));
  expect(e.length, `${q.id}: "${mistake}" offered ${e.length} times`).toBeLessThanOrEqual(1);
  if (e.length === 0) {
    expect(Math.abs(value - nq.exact!), `${q.id}: "${mistake}" missing though ${value} is far from the answer`).toBeLessThanOrEqual(0.02 * Math.abs(nq.exact!));
    return;
  }
  expect(Math.abs(e[0]!.value - value), `${q.id}: "${mistake}" shows ${e[0]!.value}, the mistake gives ${value}`).toBeLessThanOrEqual(1e-9 * Math.abs(value));
}

/** The independent phrase for a factor in a change MCQ. */
function factorText(f: number): string {
  if (Math.abs(f - 1) < 1e-9) return 'It stays the same';
  if (f > 1) return `It becomes ${Number(f.toFixed(3))} times as large`;
  return `It falls to 1/${Number((1 / f).toFixed(3))} of its value`;
}

const level = (n: number) => -E1 / (n * n);

describe('phy12-12 probes: the alpha particle', () => {
  it('closest-approach: d = 2Zke²/K, with all four slips offered', () => {
    const seen = new Set<string>();
    for (const q of built('closest-approach')) {
      const [MeV, Z] = nums(q.prompt);
      seen.add(`${Z} ${MeV}`);
      const KJ = MeV! * MEV;
      const d = (2 * Z! * K * E * E) / KJ;
      expectNumeric(q, d / FM);
      expectError(q, 'Gave the alpha particle charge e', d / 2 / FM);
      expectError(q, 'Gave the distance in metres', d);
      expectError(q, 'Used the energy in eV as joules', (2 * Z! * K * E * E) / (MeV! * 1e6) / FM);
      expectError(q, 'Used e instead of e²', (2 * Z! * K * E) / KJ / FM);
      expect((q as NumericQuestion).errors).toHaveLength(4);
    }
    // 7.7 MeV on gold is the reprint's own example.
    expect(seen.has('79 7.7')).toBe(false);
  });

  it('closest-approach-change: both branches, d ∝ 1/K and d ∝ Z, each wrong option its mistake', () => {
    const branches = new Set<string>();
    for (const q of built('closest-approach-change')) {
      const n = nums(q.prompt);
      if (/foil is replaced/.test(q.prompt)) {
        branches.add('Z');
        const [, Z1, Z2] = n;
        expect(chosen(q)).toBe(factorText(Z2! / Z1!));
        expect(option(q, 'Took a larger charge')).toBe(factorText(Z1! / Z2!));
        expect(option(q, 'Squared the change')).toBe(factorText((Z2! / Z1!) ** 2));
      } else {
        branches.add('K');
        const [K1, , K2] = n;
        expect(chosen(q)).toBe(factorText(K1! / K2!));
        expect(option(q, 'Took d to grow')).toBe(factorText(K2! / K1!));
        expect(option(q, 'Used the inverse square')).toBe(factorText((K1! / K2!) ** 2));
      }
      expect(option(q, 'Took d to be')).toBe('It stays the same');
    }
    expect([...branches].sort()).toEqual(['K', 'Z']);
  });

  it('alpha-energy: K = 2Zke²/d in MeV, with all three slips, and never the reprint’s 30 fm on gold', () => {
    for (const q of built('alpha-energy')) {
      const [Z, dfm] = nums(q.prompt);
      expect(`${Z} ${dfm}`, q.id).not.toBe('79 30');
      const KJ = (2 * Z! * K * E * E) / (dfm! * FM);
      expectNumeric(q, KJ / MEV);
      expectError(q, 'Gave the alpha particle charge e', KJ / 2 / MEV);
      expectError(q, 'Stopped at joules', KJ);
      expectError(q, 'Left the distance in fm', (2 * Z! * K * E * E) / dfm! / MEV);
      expect((q as NumericQuestion).errors).toHaveLength(3);
    }
  });
});

describe('phy12-12 probes: Bohr’s orbits', () => {
  it('orbit-radius: rₙ = n²r₁, both slips offered', () => {
    for (const q of built('orbit-radius')) {
      const [n] = nums(q.prompt);
      expectNumeric(q, n! * n! * R1);
      expectError(q, 'Took the radius as proportional to n', n! * R1);
      expectError(q, 'Divided by n²', R1 / (n! * n!));
      expect((q as NumericQuestion).errors).toHaveLength(2);
    }
  });

  it('orbit-number: n = √(r/r₁) from the printed radius', () => {
    for (const q of built('orbit-number')) {
      const [r] = nums(q.prompt);
      const n = Math.sqrt(r! / R1);
      expect(Math.abs(n - Math.round(n)), q.prompt).toBeLessThan(0.01);
      expectNumeric(q, Math.round(n));
      expectError(q, 'Took the ratio of radii as n', Math.round(n) ** 2);
    }
  });

  it('orbit-speed: vₙ = v₁/n, both slips offered', () => {
    for (const q of built('orbit-speed')) {
      const [n] = nums(q.prompt);
      expectNumeric(q, V1 / n!);
      expectError(q, 'Took the speed to grow with n', V1 * n!);
      expectError(q, 'Divided by n²', V1 / (n! * n!));
    }
  });

  it('angular-momentum: L = nh/2π, and no two slips on one value (n²h/2π = nh/π at n = 2)', () => {
    const levels = new Set<number>();
    for (const q of built('angular-momentum')) {
      const [n] = nums(q.prompt);
      levels.add(n!);
      expectNumeric(q, (n! * H) / (2 * Math.PI));
      expectError(q, 'Left out the 2π', n! * H);
      expectError(q, 'Divided by π instead of 2π', (n! * H) / Math.PI);
      if (n! > 2) expectError(q, 'Used n² instead of n', (n! * n! * H) / (2 * Math.PI));
      else expect((q as NumericQuestion).errors.some((e) => e.mistake.startsWith('Used n²')), q.id).toBe(false);
    }
    expect([...levels].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('radius-from-constants: rₙ = ε₀n²h²/(πmₑe²), r₁ = 5.32 × 10⁻¹¹ m, every slip offered', () => {
    for (const q of built('radius-from-constants')) {
      const [n] = nums(q.prompt);
      const r = (EPS0 * n! * n! * H * H) / (Math.PI * ME * E * E);
      expectNumeric(q, r);
      if (n === 1) expect((q as NumericQuestion).answer).toBe(5.32e-11);
      expectError(q, 'Multiplied by π instead of dividing', r * Math.PI * Math.PI);
      expectError(q, 'Used e instead of e²', r * E);
      if (n! > 1) expectError(q, 'Used n instead of n²', r / n!);
      expect((q as NumericQuestion).errors).toHaveLength(n! > 1 ? 3 : 2);
    }
  });

  it('speed-from-constants: vₙ = e²/(2ε₀nh), every slip offered', () => {
    for (const q of built('speed-from-constants')) {
      const [n] = nums(q.prompt);
      const v = (E * E) / (2 * EPS0 * n! * H);
      expectNumeric(q, v);
      expectError(q, 'Left out the 2', 2 * v);
      expectError(q, 'Squared h', v / H);
      if (n! > 1) expectError(q, 'Took the speed to grow with n', v * n! * n!);
    }
  });

  it('bohr-change: r ∝ n², v ∝ 1/n, L ∝ n for every pair, and every quantity asked', () => {
    const asked = new Set<string>();
    for (const q of built('bohr-change')) {
      const [n1, n2] = nums(q.prompt);
      const f = n2! / n1!;
      if (/radius/.test(q.prompt)) {
        asked.add('r');
        expect(chosen(q)).toBe(factorText(f * f));
        expect(option(q, 'Took the radius as proportional to n')).toBe(factorText(f));
        expect(option(q, 'Used n³')).toBe(factorText(f ** 3));
      } else if (/speed/.test(q.prompt)) {
        asked.add('v');
        expect(chosen(q)).toBe(factorText(1 / f));
        expect(option(q, 'Used 1/n²')).toBe(factorText(1 / (f * f)));
      } else {
        asked.add('L');
        expect(chosen(q)).toBe(factorText(f));
        expect(option(q, 'Used n²')).toBe(factorText(f * f));
      }
    }
    expect([...asked].sort()).toEqual(['L', 'r', 'v']);
  });

  it('orbit-debroglie: λ = 2πrₙ/n = 2πnr₁, every slip offered', () => {
    for (const q of built('orbit-debroglie')) {
      const [n] = nums(q.prompt);
      const rn = n! * n! * R1;
      expectNumeric(q, (2 * Math.PI * rn) / n!);
      expectError(q, 'Used the radius instead of the circumference', rn / n!);
      if (n! > 1) {
        expectError(q, 'Fitted one wavelength into the orbit', 2 * Math.PI * rn);
        expectError(q, 'Used r₁ for every orbit', (2 * Math.PI * R1) / n!);
      }
    }
  });
});

describe('phy12-12 probes: energies', () => {
  it('level-energy: Eₙ = −13.6/n² eV, all three slips offered', () => {
    for (const q of built('level-energy')) {
      const [n] = nums(q.prompt);
      expectNumeric(q, level(n!));
      expectError(q, 'Divided by n instead of n²', -E1 / n!);
      expectError(q, 'Dropped the minus sign', -level(n!));
      expectError(q, 'Multiplied by n²', -E1 * n! * n!);
    }
  });

  it('kinetic-potential: K = −E and U = 2E from an energy hydrogen really has, never the reprint’s −13.6 eV', () => {
    const asked = new Set<string>();
    const hydrogenLevels = [2, 3, 4, 5, 6].map((n) => roundSig(level(n), 3));
    for (const q of built('kinetic-potential')) {
      const [total] = nums(q.prompt);
      expect(hydrogenLevels, q.prompt).toContain(total);
      if (/kinetic energy in this orbit/.test(q.prompt)) {
        asked.add('K');
        expectNumeric(q, -total!);
        expectError(q, 'Took the kinetic energy to equal the total energy', total!);
        expectError(q, 'Halved the total energy', -total! / 2);
        expectError(q, 'Gave the size of the potential energy', -2 * total!);
      } else {
        asked.add('U');
        expectNumeric(q, 2 * total!);
        expectError(q, 'Took the potential energy to equal the total energy', total!);
        expectError(q, 'Dropped the minus sign', -2 * total!);
        expectError(q, 'Halved the total energy', total! / 2);
      }
    }
    expect([...asked].sort()).toEqual(['K', 'U']);
  });

  it('ionisation-energy: 13.6/n² eV, from the ground state too', () => {
    const levels = new Set<number>();
    for (const q of built('ionisation-energy')) {
      const n = /ground state/.test(q.prompt) ? 1 : nums(q.prompt)[0]!;
      levels.add(n);
      expectNumeric(q, E1 / (n * n));
      expectError(q, 'Gave the level’s energy', level(n));
      if (n > 1) {
        expectError(q, 'Found the energy to reach this level from the ground state', E1 + level(n));
        expectError(q, 'Divided by n instead of n²', E1 / n);
      }
    }
    expect(levels.has(1)).toBe(true);
  });

  it('energy-from-constants: Eₙ = −mₑe⁴/(8n²ε₀²h²), E₁ = −2.16 × 10⁻¹⁸ J with the stated constants, every slip offered', () => {
    for (const q of built('energy-from-constants')) {
      const n = Number(/orbit n = (\d+)/.exec(q.prompt)![1]);
      const En = -(ME * E ** 4) / (8 * n * n * EPS0 * EPS0 * H * H);
      expectNumeric(q, En);
      if (n === 1) expect((q as NumericQuestion).answer).toBe(-2.16e-18);
      expectError(q, 'Dropped the minus sign', -En);
      expectError(q, 'Did not square ε₀', En * EPS0);
      if (n > 1) expectError(q, 'Used n instead of n²', En * n);
      expect((q as NumericQuestion).errors).toHaveLength(n > 1 ? 3 : 2);
      // The explanation says why the reprint's −2.18 × 10⁻¹⁸ J differs.
      expect(q.explanation).toMatch(/2\.18/);
    }
  });

  it('level-from-energy: n² = 13.6/|E| from the printed energy', () => {
    for (const q of built('level-from-energy')) {
      const [energy] = nums(q.prompt);
      const n = Math.sqrt(E1 / Math.abs(energy!));
      expect(Math.abs(n - Math.round(n)), q.prompt).toBeLessThan(0.01);
      expectNumeric(q, Math.round(n));
      expectError(q, 'Stopped at n²', Math.round(n) ** 2);
    }
  });
});

describe('phy12-12 probes: levels and photons', () => {
  it('excitation-energy: 13.6(1/n₁² − 1/n₂²), each slip the number it names', () => {
    for (const q of built('excitation-energy')) {
      const [n1, n2] = nums(q.prompt);
      const dE = level(n2!) - level(n1!);
      expectNumeric(q, dE);
      expectError(q, 'Subtracted the wrong way round', -dE);
      expectError(q, 'Put the difference of the n values into −13.6/n²', E1 / (n2! - n1!) ** 2);
      expectError(q, 'Gave the size of the upper level’s energy', -level(n2!));
    }
  });

  it('emitted-photon-energy: hν = Eᵢ − E_f in J, every slip offered, and the figure shows the levels, not the answer', () => {
    for (const q of built('emitted-photon-energy')) {
      const [n2, n1] = nums(q.prompt);
      const dEeV = level(n2!) - level(n1!);
      expectNumeric(q, dEeV * E);
      expectError(q, 'Stopped at electronvolts', dEeV);
      expectError(q, 'Divided by 1.6 × 10⁻¹⁹', dEeV / E);
      expectError(q, 'Added the sizes of the two energies', (-level(n2!) - level(n1!)) * E);
      expect((q as NumericQuestion).errors).toHaveLength(3);
      const shown = (q as NumericQuestion).display.replace(/ × 10.*/, '');
      expect(JSON.stringify(q.figure), q.id).not.toContain(shown);
    }
  });

  it('transition-frequency: ν = (Eᵢ − E_f)/h, every slip offered, and never the reprint’s 2.3 eV gap', () => {
    for (const q of built('transition-frequency')) {
      const [upper, lower] = nums(q.prompt);
      const gap = upper! - lower!;
      expect(Math.abs(gap - 2.3), q.prompt).toBeGreaterThan(1e-9);
      expectNumeric(q, (gap * E) / H);
      expectError(q, 'Used the energy in eV as joules', gap / H);
      expectError(q, 'Added the sizes of the two energies', (-(upper! + lower!) * E) / H);
      expectError(q, 'Multiplied by h instead of dividing', gap * E * H);
    }
  });

  it('line-count: n(n − 1)/2 lines', () => {
    for (const q of built('line-count')) {
      const [n] = nums(q.prompt);
      expectNumeric(q, (n! * (n! - 1)) / 2);
      expectError(q, 'Counted only one route down', n! - 1);
      expectError(q, 'Counted each level with itself', (n! * (n! + 1)) / 2);
    }
  });

  it('electron-impact: the highest level the stated electrons reach, then n(n − 1)/2; never the reprint’s 12.5 eV', () => {
    const tops = new Set<number>();
    for (const q of built('electron-impact')) {
      const [beam] = nums(q.prompt);
      expect(beam, q.prompt).not.toBe(12.5);
      let top = 1;
      while (level(top + 1) - level(1) <= beam!) top++;
      tops.add(top);
      expectNumeric(q, (top * (top - 1)) / 2);
      expectError(q, 'Gave the highest level instead', top);
      expectError(q, 'Counted only one route down', top - 1);
      // The working compares the beam with the two gaps to enough figures that the comparison reads true.
      const highest = q.working.find((w) => w.title === 'Highest level')!.text;
      const [below, , above] = [...highest.matchAll(/(\d+(?:\.\d+)?)\\,\\text\{eV\}/g)].map((m) => Number(m[1]));
      expect(below!, highest).toBeLessThan(beam!);
      expect(above!, highest).toBeGreaterThan(beam!);
    }
    expect(tops.size).toBeGreaterThanOrEqual(3);
  });
});

describe('phy12-12 probes: Entrance extras', () => {
  it('series-wavelength: 1/λ = R(1/n_f² − 1/n_i²), in nm', () => {
    for (const q of built('series-wavelength')) {
      const [ni, nf] = nums(q.prompt);
      const lambda = 1 / (RH * (1 / (nf! * nf!) - 1 / (ni! * ni!)));
      expectNumeric(q, lambda / 1e-9);
      expectError(q, 'Gave the wavelength in metres', lambda);
      expectError(q, 'Used 1/n instead of 1/n²', 1 / (RH * (1 / nf! - 1 / ni!)) / 1e-9);
    }
  });

  it('series-limit: n_f²/R for the shortest, the first line for the longest', () => {
    const asked = new Set<string>();
    for (const q of built('series-limit')) {
      const nf = Number(/end on n = (\d)/.exec(q.prompt)![1]);
      const limit = (nf * nf) / RH;
      const first = 1 / (RH * (1 / (nf * nf) - 1 / ((nf + 1) * (nf + 1))));
      const shortest = /shortest/.test(q.prompt);
      asked.add(shortest ? 'limit' : 'first');
      expectNumeric(q, (shortest ? limit : first) / 1e-9);
      expectError(q, shortest ? 'Gave the first line' : 'Gave the series limit', (shortest ? first : limit) / 1e-9);
    }
    expect(asked.size).toBe(2);
  });

  it('hydrogenic-ion: 13.6Z²/n² eV and n²r₁/Z, every slip offered', () => {
    const asked = new Set<string>();
    for (const q of built('hydrogenic-ion')) {
      const [Z, n] = nums(q.prompt);
      if (/to free/.test(q.prompt)) {
        asked.add('energy');
        expectNumeric(q, (E1 * Z! * Z!) / (n! * n!));
        expectError(q, 'Used Z instead of Z²', (E1 * Z!) / (n! * n!));
        expectError(q, 'Left out Z', E1 / (n! * n!));
      } else {
        asked.add('radius');
        expectNumeric(q, (n! * n! * R1) / Z!);
        expectError(q, 'Multiplied by Z', n! * n! * R1 * Z!);
        expectError(q, 'Divided by Z²', (n! * n! * R1) / (Z! * Z!));
        expect((q as NumericQuestion).errors).toHaveLength(2);
      }
    }
    expect([...asked].sort()).toEqual(['energy', 'radius']);
  });

  it('series-region: lines to n = 1 are ultraviolet and to n = 3 infrared', () => {
    for (const q of built('series-region')) {
      const [ni, nf] = nums(q.prompt);
      const lambda = 1 / (RH * (1 / (nf! * nf!) - 1 / (ni! * ni!))) / 1e-9;
      expect(chosen(q), q.prompt).toBe(lambda < 380 ? 'In the ultraviolet' : 'In the infrared');
    }
  });
});

describe('phy12-12 probes: every generated item', () => {
  it('offers no two wrong values a learner could not tell apart, and none that is the answer', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (const q of built(t.id.replace('phy12-12.', '')) as NumericQuestion[]) {
        const vals = q.errors.map((e) => e.value);
        for (const v of vals) expect(Math.abs(v - q.exact!), `${q.id}: ${v}`).toBeGreaterThan(0.02 * Math.abs(q.exact!));
        for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) expect(Math.abs(vals[i]! - vals[j]!), `${q.id}: ${vals[i]} and ${vals[j]}`).toBeGreaterThan(1e-6 * Math.abs(vals[i]!));
      }
    }
  });

  it('states every constant as the reprint or the sample paper prints it', () => {
    for (const t of templates) {
      for (const q of built(t.id.replace('phy12-12.', '')).slice(0, 20)) {
        const take = q.prompt.split(' Take ')[1] ?? '';
        for (const bad of [/h = 6\.6 ×/, /h = 6\.626/, /mₑ = 9\.11/, /e = 1\.602/, /−13\.61/, /r₁ = 5\.29/]) expect(take, q.id).not.toMatch(bad);
      }
    }
  });
});

describe('phy12-12 probes: hand-written items and lesson checks', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:phy12-12:${String(k).padStart(2, '0')}`)!;
  const checks = pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])));
  const chk = (k: number) => checks.find((q) => q.id === `chk:phy12-12:${String(k).padStart(2, '0')}`)!;
  const text = (q: Question, mistake: string) => {
    const m = q as McqQuestion;
    return m.options.find((o) => o.id === m.errors.find((e) => e.mistake.startsWith(mistake))!.value)!.text;
  };

  it('item 25: 5.0 MeV on gold stops at 4.55 × 10⁻¹⁴ m', () => {
    expect(roundSig((2 * 79 * K * E * E) / (5.0 * MEV), 3)).toBe(4.55e-14);
  });

  it('item 20: 3 → 2 gives 1.89 eV = 3.02 × 10⁻¹⁹ J, and 3.40 eV ionises from n = 2', () => {
    expect(roundSig(level(3) - level(2), 3)).toBe(1.89);
    expect(roundSig(1.89 * E, 3)).toBe(3.02e-19);
    expect(roundSig(-level(2), 3)).toBe(3.4);
  });

  it('item 13 and check 8: U = 2E and E = −K, each wrong option its mistake', () => {
    expect(chosen(hw(13))).toBe('−3.02 eV');
    expect(chosen(chk(8))).toBe('−3.4 eV');
    expect(text(chk(8), 'Gave the potential energy')).toBe('−6.8 eV');
  });

  it('check 3: “added the sizes of K and U” is 3K, not 2K', () => {
    expect(chosen(chk(3))).toBe('E = −K');
    expect(text(chk(3), 'Added the sizes of K and U')).toBe('E = 3K');
  });

  it('item 14 and 15: 11 eV, 8.5 eV and 11.5 eV match no gap from n = 1; 10.2 eV does', () => {
    const gaps = [2, 3, 4, 5, 6, 7].map((n) => level(n) - level(1));
    for (const e of [11, 8.5, 11.5]) for (const g of gaps) expect(Math.abs(g - e)).toBeGreaterThan(0.1);
    expect(roundSig(gaps[0]!, 3)).toBe(10.2);
    expect(chosen(hw(15))).toBe('10.2 eV');
  });

  it('item 22: λ ∝ n; one wave per orbit gives n², r₁ for every orbit gives 1/n', () => {
    const q = hw(22);
    expect(chosen(q)).toBe('It is proportional to n');
    expect(text(q, 'Fitted one wavelength into every orbit')).toBe('It is proportional to n²');
    expect(text(q, 'Used the ground-state radius for every orbit')).toBe('It is proportional to 1/n');
  });

  it('item 24: L = 3h/2π, each wrong option tagged with the mistake it shows', () => {
    const q = hw(24) as McqQuestion;
    expect(q.conceptId).toBe('bohr-orbits');
    expect(chosen(q)).toBe('3h/2π');
    const tag = (mistake: string) => q.errors.find((e) => e.mistake.startsWith(mistake))!.misconceptionId;
    expect(tag('Left out 2π')).toBe('L-no-2pi');
    expect(tag('Used n²')).toBe('L-proportional-n2');
    expect(tag('Gave every orbit the same L')).toBe('L-same');
  });

  it('item 21 (Entrance): λ_L/λ_B = 5/27', () => {
    const lyman = 1 / (1 - 1 / 4);
    const balmer = 1 / (1 / 4 - 1 / 9);
    expect(lyman / balmer).toBeCloseTo(5 / 27, 12);
    expect(chosen(hw(21))).toBe('5/27');
  });

  it('the ordering items’ wrong orders are tagged as derivation-order slips', () => {
    expect((hw(10) as { errors: { misconceptionId: string }[] }).errors[0]!.misconceptionId).toBe('radius-derivation-order');
    expect((hw(11) as { errors: { misconceptionId: string }[] }).errors[0]!.misconceptionId).toBe('energy-derivation-order');
  });

  it('cards and lessons: the worked numbers', () => {
    expect(roundSig((2 * 47 * K * E * E) / (6.0 * MEV) / FM, 2)).toBe(23); // card 5 and the silver example
    expect(roundSig(9 * R1, 2)).toBe(4.8e-10); // card 15, r₃
    expect(roundSig(V1 / 3, 2)).toBe(7.3e5); // lesson, v₃
    expect(roundSig((3 * H) / (2 * Math.PI), 2)).toBe(3.2e-34); // lesson, L₃
    expect(roundSig((1.89 * E) / H, 3)).toBe(4.56e14); // card 22
    expect(roundSig((K * E * E) / (2 * 3.4 * E), 2)).toBe(2.1e-10); // nuclear-model example
  });
});

describe('phy12-12 probes: the Discover lab against the hydrogen model', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-12.lab.atom')!;
  const params: HydrogenParams = { species: 'H' };
  const derive = (set: Partial<HydrogenState>) => {
    let state = hydrogenModel.initialize(params);
    if (set.lower !== undefined) state = hydrogenModel.setVariable(state, 'lower', set.lower, params);
    if (set.upper !== undefined) state = hydrogenModel.setVariable(state, 'upper', set.upper, params);
    return hydrogenModel.derive(state, params);
  };

  function runWatch() {
    let state = hydrogenModel.initialize(params);
    return lab.watch.map((step) => {
      for (const [key, value] of Object.entries(step.set ?? {})) state = hydrogenModel.setVariable(state, key, Number(value), params);
      return hydrogenModel.derive(state, params);
    });
  }

  it('every Watch step says what the model shows', () => {
    const r = runWatch();
    expect(r[0]).toMatchObject({ upper: 3, lower: 2 });
    expect(roundSig(r[1]!.ionisationEnergy, 3)).toBe(13.6);
    expect(roundSig(r[2]!.photonEnergy, 3)).toBe(1.89);
    expect(r[3]!.upper).toBe(5);
    expect(r[3]!.photonEnergy).toBeGreaterThan(r[2]!.photonEnergy);
    expect(r[3]!.wavelength).toBeLessThan(r[2]!.wavelength);
    expect(roundSig(r[4]!.photonEnergy, 3)).toBe(13.1);
    expect(r[4]!.region).toBe(0);
    expect(r[5]!.photonEnergy).toBeLessThan(1);
    expect(r[5]!.region).toBe(2);
    expect(r[6]!.radiusUpper / r[6]!.radiusLower).toBeCloseTo(9, 12);
    expect(r[7]).toMatchObject({ upper: 6, lower: 2 });
  });

  it('every prediction’s explanation matches the model', () => {
    const p = (id: string) => lab.activities.predict.find((x) => x.id === id)!;
    const at = (id: string, value: number) => {
      const x = p(id);
      return derive({ ...(x.given as Partial<HydrogenState>), [x.variable]: value });
    };
    expect(roundSig(at('higher-start', 3).photonEnergy, 3)).toBe(1.89);
    expect(roundSig(at('higher-start', 5).photonEnergy, 3)).toBe(2.86);
    expect(roundSig(at('level-energy', 2).energyUpper, 2)).toBe(-3.4);
    expect(roundSig(at('level-energy', 6).energyUpper, 2)).toBe(-0.38);
    expect(roundSig(at('higher-landing', 1).photonEnergy, 3)).toBe(13.1);
    expect(roundSig(at('higher-landing', 3).photonEnergy, 2)).toBe(0.97);
  });

  it('both challenges can be met, at the jumps their success lines give', () => {
    const first = lab.activities.challenges.find((c) => c.id === 'first-excitation')!;
    expect(evaluateCondition(first.goal, { results: derive({ upper: 2, lower: 1 }) })).toBe(true);
    expect(evaluateCondition(first.goal, { results: derive({ upper: 3, lower: 2 }) })).toBe(false);
    const least = lab.activities.challenges.find((c) => c.id === 'smallest-photon')!;
    const r43 = derive({ upper: 4, lower: 3 });
    expect(evaluateCondition(least.goal, { results: r43 })).toBe(true);
    expect(roundSig(r43.photonEnergy, 2)).toBe(0.66);
    // It is the least energetic jump the controls allow.
    for (let lower = 1; lower <= 3; lower++) for (let upper = lower + 1; upper <= 6; upper++) expect(derive({ upper, lower }).photonEnergy).toBeGreaterThanOrEqual(r43.photonEnergy - 1e-12);
  });

  it('the experiment finds n²|Eₙ| = 13.6 eV and r ∝ n², and the exam form agrees', () => {
    for (let n = 2; n <= 6; n++) {
      const r = derive({ upper: n, lower: 1 });
      expect(n * n * -r.energyUpper).toBeCloseTo(13.6, 12);
      expect(r.radiusUpper / r.radiusLower).toBeCloseTo(n * n, 12);
    }
    const r32 = derive({ upper: 3, lower: 2 });
    expect(roundSig(r32.energyUpper, 3)).toBe(-1.51);
    expect(roundSig(r32.energyLower, 3)).toBe(-3.4);
    expect(roundSig(r32.photonEnergy * E, 3)).toBe(3.02e-19);
  });
});
