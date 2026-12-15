import { bindingPerNucleon, type McqQuestion, type NumericQuestion, type Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { NUC_NUCLIDE_ORDER, NUC_NUCLIDES, nucleusModel, type NucleusParams, type NucleusState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';
import { NUCLIDES } from './templates/kit';

/**
 * Examiner probes for XII-13 (rulings-2-phy12-13). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser (TeX nuclides `$^{A}_{Z}\text{X}$`, the stated masses and the constants of the "Take …"
 * sentence) and recomputes the answer from first principles, never with the template's code or @centum/modern-sim.
 * Seeds start after the report's 1–3, every branch a generator can take is forced to appear, each wrong value or
 * option is checked against the mistake it names, and the Discover lab's Watch steps, predictions and challenges are
 * run on the nucleus model.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
/** 1 u in MeV, for the one slip ("gave the energy in MeV") whose prompt states no 931.5. */
const U_MEV = 931.5;

const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const NUM = String.raw`-?\d+(?:\.\d+)?(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?`;
/** "1.66 × 10⁻²⁷" as a number. */
const value = (s: string) => Number(s.replace(/ × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_m, b: string) => `e${[...b].map((c) => SUP[c]).join('')}`));
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The number printed straight after `label`. */
function after(prompt: string, label: string): number {
  const m = prompt.match(new RegExp(`${escape(label)}(${NUM})`));
  if (!m) throw new Error(`no "${label}" in: ${prompt}`);
  return value(m[1]!);
}

interface Nuc {
  A: number;
  Z: number;
  symbol: string;
}
const NUC = /\$\^\{(\d+)\}_\{(\d+)\}\\text\{(\w+)\}\$/g;
/** Every nuclide printed in TeX, in order. */
const nuclides = (text: string): Nuc[] => [...text.matchAll(NUC)].map((m) => ({ A: Number(m[1]), Z: Number(m[2]), symbol: m[3]! }));
/** The masses printed as `$^{A}_{Z}\text{X}$: 7.016003 u`, by "A-Z". */
function massesOf(prompt: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of prompt.matchAll(/\$\^\{(\d+)\}_\{(\d+)\}\\text\{\w+\}\$: ([\d.]+) u/g)) out.set(`${m[1]}-${m[2]}`, Number(m[3]));
  return out;
}
/** One side of a printed reaction, "2 $^{4}_{2}\text{He}$ + …", with repeats expanded. */
const side = (text: string): Nuc[] =>
  [...text.matchAll(/(?:(\d+) )?\$\^\{(\d+)\}_\{(\d+)\}\\text\{(\w+)\}\$/g)].flatMap((m) => Array.from({ length: m[1] ? Number(m[1]) : 1 }, () => ({ A: Number(m[2]), Z: Number(m[3]), symbol: m[4]! })));
/** The reaction printed after `marker` and up to the first full stop after its arrow. */
function reactionAfter(prompt: string, marker: string) {
  const start = prompt.indexOf(marker) + marker.length;
  const end = prompt.indexOf('.', prompt.indexOf('→', start));
  const [left, right] = prompt.slice(start, end).split('→');
  return { before: side(left!), after: side(right!) };
}
const key = (x: Nuc) => `${x.A}-${x.Z}`;

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-13.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
/** Every question the template builds over the probe seeds (rejected seeds skipped; most must build). */
function built(name: string): Question[] {
  const out = SEEDS.flatMap((seed) => {
    try {
      return [buildQuestion(byId(name), seed).question];
    } catch {
      return [];
    }
  });
  expect(out.length, `${name} builds on most probe seeds`).toBeGreaterThanOrEqual(150);
  return out;
}
const optionText = (q: Question, id: string) => (q as McqQuestion).options.find((o) => o.id === id)!.text;
const chosen = (q: Question) => optionText(q, (q as McqQuestion).answer);
const option = (q: Question, mistake: string) => {
  const e = (q as McqQuestion).errors.find((x) => x.mistake.startsWith(mistake));
  return e ? optionText(q, e.value as string) : undefined;
};

/** A numeric question's exact value and shown answer agree with x, off any rounding boundary. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
}

/**
 * The wrong value named `mistake` is `v` exactly. If the kit left it out, it must be within 2% of the answer or a true
 * repeat of a value already offered: the kit drops nothing else, however small (R2-02).
 */
function expectError(q: Question, mistake: string, v: number) {
  const nq = q as NumericQuestion;
  const e = nq.errors.find((x) => x.mistake.startsWith(mistake));
  if (!e) {
    const nearAnswer = Math.abs(v - nq.exact!) <= 0.02 * Math.abs(nq.exact!) + 1e-9 * Math.abs(v);
    const repeat = nq.errors.some((x) => Math.abs((x.value as number) - v) <= 1e-9 * Math.abs(v));
    expect(nearAnswer || repeat, `${q.id}: "${mistake}" missing though ${v} is far from the answer`).toBe(true);
    return;
  }
  expect(Math.abs((e.value as number) - v), `${q.id}: "${mistake}" shows ${e.value}, the mistake gives ${v}`).toBeLessThanOrEqual(1e-9 * Math.abs(v));
}

/** The reprint's own worked nuclides, kept out of the binding-energy items (originality). */
const REPRINT_WORKED = new Set(['16-8', '14-7', '56-26', '209-83', '63-29']);

describe('phy12-13 probes: size and density', () => {
  it('radius-from-a: R = R₀A^(1/3), each slip offered', () => {
    for (const q of built('radius-from-a')) {
      const [x] = nuclides(q.prompt);
      const R0 = after(q.prompt, 'R₀ = ');
      expectNumeric(q, R0 * Math.cbrt(x!.A));
      expectError(q, 'Multiplied R₀ by A', R0 * x!.A);
      expectError(q, 'Took the square root of A', R0 * Math.sqrt(x!.A));
      expectError(q, 'Gave R₀ as the radius', R0);
    }
  });

  it('radius-ratio: R₁/R₂ = (A₁/A₂)^(1/3), over a spread of pairs', () => {
    const pairs = new Set<string>();
    for (const q of built('radius-ratio')) {
      const [a, b] = nuclides(q.prompt);
      pairs.add(`${a!.A}/${b!.A}`);
      const ratio = a!.A / b!.A;
      expectNumeric(q, Math.cbrt(ratio));
      expectError(q, 'Took the ratio of the mass numbers', ratio);
      expectError(q, 'Turned the ratio upside down', 1 / Math.cbrt(ratio));
      expectError(q, 'Took the square root', Math.sqrt(ratio));
    }
    expect(pairs.size).toBeGreaterThanOrEqual(8);
  });

  it('mass-number-from-radius: A = k³ for a radius k times hydrogen’s', () => {
    for (const q of built('mass-number-from-radius')) {
      const k = after(q.prompt, 'nucleus is ');
      expectNumeric(q, k ** 3);
      expectError(q, 'Took A equal to the ratio of the radii', k);
      expectError(q, 'Squared the ratio', k ** 2);
      expectError(q, 'Multiplied the ratio by 3', 3 * k);
    }
  });

  it('nuclear-density: ρ = M/(4/3 π R³), about 2.3 × 10¹⁷ kg/m³, each slip offered', () => {
    for (const q of built('nuclear-density')) {
      const [x] = nuclides(q.prompt);
      const M = after(q.prompt, 'has a mass of ');
      const R0 = after(q.prompt, 'R₀ = ');
      const u = after(q.prompt, '1 u = ');
      const R = R0 * 1e-15 * Math.cbrt(x!.A);
      const rho = (M * u) / ((4 / 3) * Math.PI * R ** 3);
      expectNumeric(q, rho);
      expect(rho).toBeGreaterThan(2.2e17);
      expect(rho).toBeLessThan(2.4e17);
      expectError(q, 'Used R₀ as the radius', (M * u) / ((4 / 3) * Math.PI * (R0 * 1e-15) ** 3));
      expectError(q, 'Took the volume as πR³', (M * u) / (Math.PI * R ** 3));
      expectError(q, 'Left the mass in u', rho / u);
      expectError(q, 'Left R₀ in femtometres', rho * 1e-45);
    }
  });

  /** "It becomes 2.828 times as large" → 2.828; "It falls to 1/125 of its value" → 1/125; "It stays the same" → 1. */
  const factor = (text: string) => {
    if (/stays the same/.test(text)) return 1;
    const falls = text.match(/falls to 1\/([\d.]+)/);
    if (falls) return 1 / Number(falls[1]);
    return Number(text.match(/becomes ([\d.]+) times/)![1]);
  };
  const closeFactor = (shown: number, x: number) => Math.abs(shown - x) <= 5e-4 * x + 1e-12;

  it('size-change: radius by the cube root of the mass ratio, volume by the ratio, density not at all; every branch', () => {
    const seen = new Set<string>();
    for (const q of built('size-change')) {
      const [heavy, light] = nuclides(q.prompt);
      expect(heavy!.A, q.prompt).toBeGreaterThan(light!.A);
      const ratio = heavy!.A / light!.A;
      const k = Math.cbrt(ratio);
      const what = q.prompt.match(/what happens to the (\w+) of the nucleus/)![1]!;
      seen.add(what);
      const expectOption = (mistake: string, x: number) => {
        const text = option(q, mistake);
        expect(text, `${q.id}: no "${mistake}"`).toBeDefined();
        expect(closeFactor(factor(text!), x), `${q.id}: "${mistake}" shows ${text}, the mistake gives ${x}`).toBe(true);
      };
      if (what === 'radius') {
        expect(closeFactor(factor(chosen(q)), k), `${chosen(q)} vs ${k}`).toBe(true);
        expectOption('Took the radius as proportional to √A', Math.sqrt(ratio));
        expectOption('Thought every nucleus has the same size', 1);
        expectOption('Took the radius as proportional to A', ratio);
      } else if (what === 'volume') {
        expect(closeFactor(factor(chosen(q)), ratio), `${chosen(q)} vs ${ratio}`).toBe(true);
        expectOption('Followed the radius', k);
        expectOption('Let the volume grow like R²', k * k);
        expectOption('Thought the volume is fixed', 1);
        // R2-08: the volume slips are tagged as volume slips, the fixed volume as "every nucleus the same size".
        const tag = (m: string) => (q as McqQuestion).errors.find((e) => e.mistake.startsWith(m))!.misconceptionId;
        expect(tag('Followed the radius')).toBe('volume-not-cubed');
        expect(tag('Let the volume grow like R²')).toBe('volume-not-cubed');
        expect(tag('Thought the volume is fixed')).toBe('r0-not-r');
      } else {
        expect(what).toBe('density');
        expect(chosen(q)).toMatch(/stays the same/);
        expectOption('Thought heavier nuclei are denser', ratio);
        expectOption('Followed the radius', k);
        expectOption('Thought a bigger nucleus is less dense', 1 / ratio);
      }
    }
    expect([...seen].sort()).toEqual(['density', 'radius', 'volume']);
  });
});

describe('phy12-13 probes: mass and energy', () => {
  it('mass-energy-joules: E = mc², each mass with one believable object (R2-05)', () => {
    const things = new Map<string, Set<string>>();
    for (const q of built('mass-energy-joules')) {
      const m = q.prompt.match(/a mass of ([\d.]+) (mg|g), about that of ([^,]+),/)!;
      const kg = Number(m[1]) * (m[2] === 'mg' ? 1e-6 : 1e-3);
      const c = after(q.prompt, 'c = ');
      expectNumeric(q, kg * c * c);
      expectError(q, m[2] === 'mg' ? 'Turned milligrams into kilograms with 10⁻³' : 'Used the mass in grams as kilograms', (m[2] === 'mg' ? Number(m[1]) * 1e-3 : Number(m[1])) * c * c);
      expectError(q, 'Used E = mc', kg * c);
      const set = things.get(`${m[1]} ${m[2]}`) ?? new Set<string>();
      set.add(m[3]!);
      things.set(`${m[1]} ${m[2]}`, set);
      // The reprint's own 1 g → 9 × 10¹³ J is not used.
      expect(`${m[1]} ${m[2]}`).not.toMatch(/^1(\.0+)? g$/);
    }
    for (const [mass, set] of things) expect(set.size, `${mass} with ${[...set].join(', ')}`).toBe(1);
    expect(things.size).toBeGreaterThanOrEqual(5);
  });

  it('mass-from-power: m = Pt/c², each slip offered, and no source whose energy is not its own lost mass', () => {
    for (const q of built('mass-from-power')) {
      const P = q.prompt.includes(' MW') ? after(q.prompt, 'gives out ') * 1e6 : after(q.prompt, 'radiates ');
      const t = /each second/.test(q.prompt) ? 1 : /each hour/.test(q.prompt) ? 3600 : /each day \(24 hours\)/.test(q.prompt) ? 86400 : Number.NaN;
      const c = after(q.prompt, 'c = ');
      const m = (P * t) / (c * c);
      expectNumeric(q, m);
      expectError(q, 'Divided by c instead of c²', (P * t) / c);
      expectError(q, 'Multiplied by c² instead of dividing', P * t * c * c);
      if (t > 1) expectError(q, 'Used the time in hours', (P * (t / 3600)) / (c * c));
      if (q.prompt.includes(' MW')) expectError(q, 'Used the power in megawatts as watts', m / 1e6);
      expect(q.prompt).not.toMatch(/solar farm|sunlight/i);
    }
  });

  it('defect-to-mev: E = Δm × 931.5, each setting with mass losses it really has (R2-05)', () => {
    const leads = new Set<string>();
    for (const q of built('defect-to-mev')) {
      const dm = after(q.prompt, 'by ');
      const u = after(q.prompt, '1 u = ');
      expectNumeric(q, dm * u);
      expectError(q, 'Divided by 931.5', dm / u);
      const E = dm * u;
      if (/fission/.test(q.prompt)) {
        leads.add('fission');
        expect(E, q.prompt).toBeGreaterThan(150);
        expect(E).toBeLessThan(210);
      } else if (/fusion/.test(q.prompt)) {
        leads.add('fusion');
        expect(E, q.prompt).toBeGreaterThan(10);
        expect(E).toBeLessThan(30);
      } else if (/^A nucleus/.test(q.prompt)) {
        leads.add('nucleus');
        // The binding energy of a light nucleus from ⁴He to ¹²C in the kit's table, to the printed 3 figures.
        const light = NUCLIDES.filter((x) => x.A >= 4 && x.A <= 12).map((x) => x.Z * 1.007825 + (x.A - x.Z) * 1.008665 - x.mass);
        expect(light.some((d) => Math.abs(d - dm) <= 0.0005), `${dm} u`).toBe(true);
      } else {
        leads.add('reaction');
        expect(E, q.prompt).toBeGreaterThan(1);
        expect(E).toBeLessThan(30);
      }
    }
    expect([...leads].sort()).toEqual(['fission', 'fusion', 'nucleus', 'reaction']);
  });
});

describe('phy12-13 probes: mass defect and binding energy', () => {
  /** Z, A and the printed atomic or nuclear mass of the item's one nuclide, after `label`. */
  const subject = (q: Question, label: string) => {
    const [x] = nuclides(q.prompt);
    expect(REPRINT_WORKED.has(key(x!)), `${q.id} uses a reprint nuclide: ${q.prompt}`).toBe(false);
    return { ...x!, M: after(q.prompt, label) };
  };

  it('mass-defect: Δ = Z m(¹H) + (A − Z) mₙ − M, both slips offered', () => {
    for (const q of built('mass-defect')) {
      const { Z, A, M } = subject(q, ' is ');
      const mH = after(q.prompt, 'm(¹H) = ');
      const mn = after(q.prompt, 'mₙ = ');
      const d = Z * mH + (A - Z) * mn - M;
      expectNumeric(q, d);
      expectError(q, 'Took the atom’s mass minus its parts', -d);
      expectError(q, 'Counted every nucleon as a hydrogen atom', A * mH - M);
    }
  });

  it('binding-energy and binding-per-nucleon: E_b = Δ × 931.5, then ÷ A', () => {
    for (const name of ['binding-energy', 'binding-per-nucleon']) {
      for (const q of built(name)) {
        const { Z, A, M } = subject(q, ' is ');
        const d = Z * after(q.prompt, 'm(¹H) = ') + (A - Z) * after(q.prompt, 'mₙ = ') - M;
        const u = after(q.prompt, '1 u = ');
        const Eb = d * u;
        if (name === 'binding-energy') {
          expectNumeric(q, Eb);
          expectError(q, 'Stopped at the mass defect in u', d);
          expectError(q, 'Divided by 931.5', d / u);
          expectError(q, 'Divided by the mass number', Eb / A);
        } else {
          expectNumeric(q, Eb / A);
          expectError(q, 'Gave the total binding energy', Eb);
          expectError(q, 'Divided by the number of protons', Eb / Z);
          expectError(q, 'Left out the 931.5', d / A);
        }
      }
    }
  });

  it('binding-nuclear-mass: from a nuclear mass, with mₚ; each slip offered', () => {
    for (const q of built('binding-nuclear-mass')) {
      const { Z, A, M } = subject(q, ' is ');
      const mp = after(q.prompt, 'mₚ = ');
      const mn = after(q.prompt, 'mₙ = ');
      const u = after(q.prompt, '1 u = ');
      const d = Z * mp + (A - Z) * mn - M;
      expectNumeric(q, d * u);
      expectError(q, 'Stopped at the mass defect in u', d);
      expectError(q, 'Took the nucleus’s mass minus its parts', -d * u);
      expectError(q, 'Divided by the mass number', (d * u) / A);
      expectError(q, 'Counted every nucleon as a proton', (A * mp - M) * u);
    }
  });

  it('binding-joules: E = Δm (in kg) c², and the MeV slip is tagged as such (R2-08)', () => {
    for (const q of built('binding-joules')) {
      const { M: d } = subject(q, ' is ');
      const u = after(q.prompt, '1 u = ');
      const c = after(q.prompt, 'c = ');
      expectNumeric(q, d * u * c * c);
      expectError(q, 'Left the mass defect in u', d * c * c);
      expectError(q, 'Used E = Δm c', d * u * c);
      expectError(q, 'Gave the energy in MeV', d * U_MEV);
      expect((q as NumericQuestion).errors.find((e) => e.mistake === 'Gave the energy in MeV')?.misconceptionId).toBe('binding-in-mev');
    }
  });

  it('most-stable: the largest E_b/A, with each wrong choice its own rule', () => {
    for (const q of built('most-stable')) {
      const listed = [...q.prompt.matchAll(/\$\^\{(\d+)\}_\{(\d+)\}\\text\{(\w+)\}\$: ([\d.]+) MeV/g)].map((m) => ({ tex: m[0].slice(0, m[0].indexOf(':')), A: Number(m[1]), Z: Number(m[2]), E: Number(m[4]) }));
      expect(listed).toHaveLength(4);
      for (const x of listed) expect(REPRINT_WORKED.has(`${x.A}-${x.Z}`)).toBe(false);
      const best = (f: (x: (typeof listed)[number]) => number) => listed.reduce((a, b) => (f(b) > f(a) ? b : a));
      expect(chosen(q)).toBe(best((x) => x.E / x.A).tex);
      // The answer is clear: the next best E_b/A is at least 0.5% lower.
      const sorted = listed.map((x) => x.E / x.A).sort((a, b) => b - a);
      expect(sorted[1]! / sorted[0]!).toBeLessThan(0.995);
      expect(option(q, 'Picked the largest total binding energy')).toBe(best((x) => x.E).tex);
      expect(option(q, 'Took the smallest binding energy as the hardest to break')).toBe(best((x) => -x.E).tex);
      const byZ = option(q, 'Divided by the number of protons');
      if (byZ) expect(byZ).toBe(best((x) => x.E / x.Z).tex);
    }
  });

  it('neutron-separation: S = [m(A−1) + mₙ − m(A)] × 931.5, positive', () => {
    for (const q of built('neutron-separation')) {
      const [whole, rest] = nuclides(q.prompt);
      expect(rest!.A).toBe(whole!.A - 1);
      expect(rest!.Z).toBe(whole!.Z);
      const masses = massesOf(q.prompt);
      const dm = masses.get(key(rest!))! + after(q.prompt, 'mₙ = ') - masses.get(key(whole!))!;
      const S = dm * after(q.prompt, '1 u = ');
      expect(S).toBeGreaterThan(0);
      expectNumeric(q, S);
      expectError(q, 'Took the mass before minus the mass after', -S);
      expectError(q, 'Stopped at the mass in u', dm);
    }
  });
});

describe('phy12-13 probes: reactions', () => {
  /** Q in MeV from the printed reaction and masses (a neutron's mass is the stated mₙ). */
  function printedQ(prompt: string, marker: string) {
    const r = reactionAfter(prompt, marker);
    const masses = massesOf(prompt);
    const mn = after(prompt, 'mₙ = ');
    const mass = (x: Nuc) => (x.Z === 0 && x.A === 1 ? mn : masses.get(key(x))!);
    for (const x of [...r.before, ...r.after]) expect(Number.isFinite(mass(x)), `${key(x)} has a printed mass`).toBe(true);
    // A and Z balance on both sides.
    expect(r.before.reduce((s, x) => s + x.A, 0)).toBe(r.after.reduce((s, x) => s + x.A, 0));
    expect(r.before.reduce((s, x) => s + x.Z, 0)).toBe(r.after.reduce((s, x) => s + x.Z, 0));
    const before = r.before.reduce((s, x) => s + mass(x), 0);
    const afterSum = r.after.reduce((s, x) => s + mass(x), 0);
    const u = after(prompt, '1 u = ');
    return { r, dm: before - afterSum, Q: (before - afterSum) * u, u, mass };
  }
  /** Not one of the reprint's fusions: p + p → d, and D + D → ³He + n or T + p. */
  const notReprint = (r: { before: Nuc[]; after: Nuc[] }) => {
    const ks = `${r.before.map(key).sort().join(' ')} → ${r.after.map(key).sort().join(' ')}`;
    expect(['1-1 1-1 → 2-1', '2-1 2-1 → 1-0 3-2', '2-1 2-1 → 1-1 3-1'], ks).not.toContain(ks);
  };

  it('q-value: Q = (mass before − mass after) × 931.5, signed; the dropped particle is the one named', () => {
    const signs = new Set<boolean>();
    for (const q of built('q-value')) {
      const { r, dm, Q, u, mass } = printedQ(q.prompt, 'reaction ');
      notReprint(r);
      signs.add(Q > 0);
      expectNumeric(q, Q);
      expectError(q, 'Took the mass after minus the mass before', -Q);
      expectError(q, 'Stopped at the mass difference in u', dm);
      const dropped = (q as NumericQuestion).errors.find((e) => e.mistake.startsWith('Left the '));
      if (dropped) {
        const which = dropped.mistake.includes('neutron') ? r.after.find((x) => x.Z === 0)! : r.after.find((x) => x.A === 1 && x.Z === 1)!;
        expect(which, dropped.mistake).toBeDefined();
        expectError(q, dropped.mistake, (dm + mass(which)) * u);
      }
    }
    expect([...signs].sort()).toEqual([false, true]);
  });

  it('q-sign: exothermic or endothermic by the sign of Q, with |Q| to 3 figures; both branches', () => {
    const signs = new Set<boolean>();
    for (const q of built('q-sign')) {
      const { r, dm, Q } = printedQ(q.prompt, 'reaction ');
      notReprint(r);
      signs.add(Q > 0);
      const text = chosen(q);
      expect(text.startsWith(Q > 0 ? 'Exothermic: it releases ' : 'Endothermic: it needs '), `${text} for Q = ${Q}`).toBe(true);
      const shown = value(text.match(new RegExp(`(${NUM}) MeV`))![1]!);
      expect(shown).toBe(roundSig(Math.abs(Q), 3));
      const sizeOf = (mistake: string) => {
        const t = option(q, mistake);
        return t ? value(t.match(new RegExp(`(${NUM}) MeV`))![1]!) : undefined;
      };
      const noConv = sizeOf('Gave the mass difference in u as MeV');
      if (noConv !== undefined) expect(noConv).toBe(roundSig(Math.abs(dm), 3));
      const divided = sizeOf('Divided by 931.5');
      if (divided !== undefined) expect(divided).toBe(roundSig(Math.abs(dm) / 931.5, 3));
      const flipped = (q as McqQuestion).errors.find((e) => /mean energy (must be supplied|is released)/.test(e.mistake));
      expect(flipped, q.prompt).toBeDefined();
      const flippedText = optionText(q, flipped!.value as string);
      expect(flippedText.startsWith(Q > 0 ? 'Endothermic' : 'Exothermic'), flippedText).toBe(true);
    }
    expect([...signs].sort()).toEqual([false, true]);
  });

  it('fission-q: Q per fission in MeV, in J, and per nucleon; every branch, every slip (the J slips not lost as repeats)', () => {
    const asks = new Set<string>();
    for (const q of built('fission-q')) {
      const { dm, Q, u, mass } = printedQ(q.prompt, 'reaction ');
      const ba = nuclides(q.prompt).find((x) => x.symbol === 'Ba')!;
      const kr = nuclides(q.prompt).find((x) => x.symbol === 'Kr')!;
      if (/in J\?/.test(q.prompt)) {
        asks.add('J');
        const J = after(q.prompt, '1 MeV = ');
        expectNumeric(q, Q * J);
        expectError(q, 'Used 1.6 × 10⁻¹⁹ J for 1 MeV', Q * J * 1e-6);
        expectError(q, 'Left out the 931.5', dm * J);
        expect((q as NumericQuestion).errors).toHaveLength(2);
      } else if (/each of the 236/.test(q.prompt)) {
        asks.add('per nucleon');
        expectNumeric(q, Q / 236);
        expectError(q, 'Gave the energy per fission', Q);
        expectError(q, 'Left out the 931.5', dm / 236);
      } else {
        asks.add('MeV');
        expectNumeric(q, Q);
        expectError(q, 'Stopped at the mass difference in u', dm);
        expectError(q, 'Took the mass after minus the mass before', -Q);
        // The three freed neutrons left out of the mass after (R2-06).
        const mn = after(q.prompt, 'mₙ = ');
        const before = mn + mass({ A: 235, Z: 92, symbol: 'U' });
        expectError(q, 'Left out the three neutrons that come out', (before - mass(ba) - mass(kr)) * u);
      }
      expect(Q).toBeGreaterThan(150);
      expect(Q).toBeLessThan(200);
    }
    expect([...asks].sort()).toEqual(['J', 'MeV', 'per nucleon']);
  });

  it('fission-estimate: A₁e₁ + A₂e₂ − Ae₀, nucleons balanced, never the reprint’s 240 → 2 × 120', () => {
    for (const q of built('fission-estimate')) {
      const [parent] = nuclides(q.prompt);
      const e0 = after(q.prompt, 'binding energy of ');
      const [A1, A2] = [after(q.prompt, 'mass numbers '), after(q.prompt, ' and ')];
      const free = after(q.prompt, `${A2} and `);
      const e1 = after(q.prompt, 'binding energies of ');
      const e2 = after(q.prompt, ' MeV and ');
      expect(A1 + A2 + free, q.prompt).toBe(parent!.A);
      expect(A1 === 120 && A2 === 120).toBe(false);
      const E = A1 * e1 + A2 * e2 - parent!.A * e0;
      expectNumeric(q, E);
      const avgGain = (e1 + e2) / 2 - e0;
      expectError(q, 'Gave the average gain per nucleon', avgGain);
      expectError(q, 'Gave the fragments’ total binding energy', A1 * e1 + A2 * e2);
      expectError(q, `Multiplied the average gain per nucleon by all ${parent!.A} nucleons`, parent!.A * avgGain);
    }
  });

  it('fission-estimate: every stated E_b/A is the drawn curve’s value at its A, to the printed 0.1 MeV, so the lighter fragment is the more tightly bound', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = buildQuestion(byId('fission-estimate'), seed).question;
      const [parent] = nuclides(q.prompt);
      const [A1, A2] = [after(q.prompt, 'mass numbers '), after(q.prompt, ' and ')];
      const stated: [number, number][] = [
        [parent!.A, after(q.prompt, 'binding energy of ')],
        [A1, after(q.prompt, 'binding energies of ')],
        [A2, after(q.prompt, ' MeV and ')],
      ];
      // The figure draws the binding-energy curve and marks A1 and the parent on it.
      expect(q.figure, q.prompt).toMatchObject({ type: 'curve', scene: 'binding-energy', params: { A1, A2: parent!.A } });
      for (const [A, e] of stated) expect(Math.abs(e - bindingPerNucleon(A)), `A = ${A}: stated ${e}, curve ${bindingPerNucleon(A).toFixed(3)} (seed ${seed})`).toBeLessThanOrEqual(0.05 + 1e-9);
      // The order matches the curve: on its falling side the lighter fragment A2 lies higher than the heavier A1.
      expect(bindingPerNucleon(A2) > bindingPerNucleon(A1), `seed ${seed}`).toBe(true);
      expect(stated[2]![1], `seed ${seed}: ${q.prompt}`).toBeGreaterThan(stated[1]![1]);
    }
  });

  it('fusion-estimate: total binding after − before, free nucleons unbound', () => {
    for (const q of built('fusion-estimate')) {
      const r = reactionAfter(q.prompt.replace(', in MeV', '.'), 'fusion ');
      notReprint(r);
      const per = new Map<string, number>();
      for (const m of q.prompt.matchAll(/\$\^\{(\d+)\}_\{(\d+)\}\\text\{\w+\}\$: ([\d.]+) MeV/g)) per.set(`${m[1]}-${m[2]}`, Number(m[3]));
      const bound = (x: Nuc) => (x.A === 1 ? 0 : x.A * per.get(key(x))!);
      const before = r.before.reduce((s, x) => s + bound(x), 0);
      const afterSum = r.after.reduce((s, x) => s + bound(x), 0);
      expectNumeric(q, afterSum - before);
      expect(afterSum - before).toBeGreaterThan(0);
      expectError(q, 'Gave the product’s total binding energy', afterSum);
      expectError(q, 'Subtracted the wrong way round', before - afterSum);
      const product = r.after.find((x) => x.A > 1)!;
      expectError(q, 'Subtracted the binding energies per nucleon only', per.get(key(product))! - Math.max(...r.before.map((x) => (x.A === 1 ? 0 : per.get(key(x))!))));
      if (r.after.some((x) => x.A === 1)) expect(q.prompt).toMatch(/A free nucleon has no binding energy\./);
    }
  });

  it('releases-energy: only the keyed change loses mass, by the kit’s atomic masses', () => {
    const mass = (x: Nuc) => NUCLIDES.find((n) => n.A === x.A && n.Z === x.Z)!.mass;
    const Q = (text: string) => {
      const [left, right] = text.split('→');
      return side(left!).reduce((s, x) => s + mass(x), 0) - side(right!).reduce((s, x) => s + mass(x), 0);
    };
    for (const q of built('releases-energy')) {
      const m = q as McqQuestion;
      for (const o of m.options) expect(Q(o.text) > 0, `${o.text}`).toBe(o.id === m.answer);
      // Each wrong option names the nucleus it splits.
      for (const e of m.errors) {
        const [split] = nuclides(optionText(q, e.value as string).split('→')[0]!);
        expect(e.mistake).toContain(`$^{${split!.A}}_{${split!.Z}}\\text{${split!.symbol}}$`);
      }
    }
  });

  it('fuel-energy: E = (m/M) N_A × Q × 1.6 × 10⁻¹³ J, each slip offered; never 1 kg', () => {
    for (const q of built('fuel-energy')) {
      const Qm = after(q.prompt, 'releases about ');
      const g = after(q.prompt, 'released when ');
      const M = after(q.prompt, ' as ');
      const NA = after(q.prompt, 'N_A = ');
      const J = after(q.prompt, '1 MeV = ');
      const E = (g / M) * NA * Qm * J;
      expectNumeric(q, E);
      expectError(q, 'Used 1.6 × 10⁻¹⁹ J for 1 MeV', E * 1e-6);
      expectError(q, 'Did not divide by the molar mass', g * NA * Qm * J);
      expectError(q, 'Left out Avogadro’s number', (g / M) * Qm * J);
      expect(q.prompt).not.toMatch(/1 kg/);
      // R2-07: one gram gives as much as several tonnes of coal (about 3 × 10⁷ J/kg), not thousands of tonnes.
      expect(q.explanation).not.toMatch(/thousands of tonnes/);
    }
  });

  it('decay-product: α (A − 4, Z − 2), β⁻ (Z + 1), β⁺ (Z − 1); every mode', () => {
    const modes = new Set<string>();
    for (const q of built('decay-product')) {
      const [parent] = nuclides(q.prompt);
      const mode = /α particle/.test(q.prompt) ? 'alpha' : /\(β⁻\)/.test(q.prompt) ? 'beta-' : /\(β⁺\)/.test(q.prompt) ? 'beta+' : 'none';
      modes.add(mode);
      const [Z, A] = mode === 'alpha' ? [parent!.Z - 2, parent!.A - 4] : mode === 'beta-' ? [parent!.Z + 1, parent!.A] : [parent!.Z - 1, parent!.A];
      expect(chosen(q)).toBe(`Z = ${Z}, A = ${A}`);
      const texts = (q as McqQuestion).options.map((o) => o.text);
      expect(new Set(texts).size).toBe(4);
    }
    expect([...modes].sort()).toEqual(['alpha', 'beta+', 'beta-']);
  });
});

describe('phy12-13 probes: data', () => {
  it('the kit’s atomic masses agree with the nucleus model’s for every nuclide both hold (R2-09)', () => {
    let shared = 0;
    for (const A of NUC_NUCLIDE_ORDER) {
      const m = NUC_NUCLIDES[A]!;
      const k = NUCLIDES.find((x) => x.A === m.A && x.Z === m.Z);
      if (!k) continue;
      shared++;
      expect(k.mass, m.name).toBe(m.mass);
    }
    expect(shared).toBeGreaterThanOrEqual(10);
  });

  it('every kit nuclide is bound (positive mass defect), and its E_b/A lies on the real curve (1 to 8.8 MeV)', () => {
    for (const x of NUCLIDES.filter((n) => n.A > 1)) {
      const per = ((x.Z * 1.007825 + (x.A - x.Z) * 1.008665 - x.mass) * U_MEV) / x.A;
      expect(per, x.name).toBeGreaterThan(1);
      expect(per, x.name).toBeLessThan(8.8);
    }
  });
});

describe('phy12-13 probes: the Discover lab against the nucleus model', () => {
  const lab = pack.labs.find((l) => l.id.startsWith('phy12-13.lab'))!;
  const base: NucleusState = nucleusModel.initialize(nucleusModel.defaultParams);
  const derive = (state: Partial<NucleusState> = {}, params: Partial<NucleusParams> = {}) => nucleusModel.derive({ ...base, ...state }, { ...nucleusModel.defaultParams, ...lab.simulation.params, ...params } as NucleusParams);

  /** Runs the Watch steps in order, carrying state and params, and returns the model's results after each. */
  function runWatch() {
    let params = { ...nucleusModel.defaultParams, ...lab.simulation.params } as NucleusParams;
    let state = base;
    return lab.watch.map((step) => {
      for (const [k, v] of Object.entries(step.set ?? {})) {
        if (k === 'nuclide') params = { ...params, nuclide: Number(v) };
        else if (k === 'reaction' || k === 'parent') params = { ...params, [k]: v } as NucleusParams;
        else state = { ...state, [k]: Number(v) };
      }
      return nucleusModel.derive(state, params);
    });
  }

  it('every Watch step says what the model shows', () => {
    const r = runWatch();
    expect(r[0]!.radius).toBeCloseTo(3.0, 1);
    expect(r[1]!.radius).toBeCloseTo(7.4, 1);
    expect(r[1]!.radius / r[0]!.radius).toBeCloseTo(2.5, 1);
    expect(238 / 16).toBeCloseTo(15, 0);
    expect(r[2]!.density / 2.3e17).toBeCloseTo(1, 1);
    expect(r[2]!.density / r[0]!.density).toBeCloseTo(1, 12);
    expect(r[3]!.massDefect).toBeCloseTo(0.0304, 4);
    expect(r[3]!.bindingEnergy).toBeCloseTo(28.3, 1);
    expect(r[3]!.bindingPerNucleon).toBeCloseTo(7.07, 2);
    expect(r[4]!.bindingPerNucleon).toBeCloseTo(8.79, 2);
    // The most tightly bound nucleus in this lab.
    for (const A of NUC_NUCLIDE_ORDER) expect(derive({}, { nuclide: A }).bindingPerNucleon).toBeLessThanOrEqual(r[4]!.bindingPerNucleon);
    expect(r[5]!.bindingPerNucleon).toBeCloseTo(7.57, 2);
    expect(r[5]!.bindingEnergy).toBeGreaterThan(r[4]!.bindingEnergy);
    // R2-04: the marker at A = 56 is on the model's broad top.
    expect(r[6]!.curveA).toBe(56);
    expect(r[6]!.atPeak).toBe(1);
    expect(r[7]!.reactionDefect).toBeCloseTo(0.19, 2);
    expect(r[7]!.q).toBeCloseTo(173, 0);
    expect(r[8]!.q).toBeCloseTo(26.7, 1);
    expect(r[8]!.qPerNucleon).toBeGreaterThan(5 * r[7]!.qPerNucleon);
  });

  it('every prediction’s explanation matches the model', () => {
    const at = (id: string, v: number) => {
      const x = lab.activities.predict.find((p) => p.id === id)!;
      return derive({}, { ...(x.given as Partial<NucleusParams>), [x.variable]: v });
    };
    expect(at('density-heavy', 238).density / at('density-heavy', 4).density).toBeCloseTo(1, 12);
    expect(at('radius-heavy', 16).radius).toBeCloseTo(3.0, 1);
    expect(at('radius-heavy', 238).radius).toBeCloseTo(7.4, 1);
    expect(at('per-nucleon-heavy', 56).bindingPerNucleon).toBeCloseTo(8.79, 2);
    expect(at('per-nucleon-heavy', 238).bindingPerNucleon).toBeCloseTo(7.57, 2);
  });

  it('the challenges are won where their success text says', () => {
    const peak = lab.activities.challenges.find((c) => c.id === 'peak')!;
    const won = (c: typeof peak, curveA: number) => evaluateCondition(c.goal, { results: derive({ curveA }) });
    // R2-04: the broad top takes in the reprint's A = 56 and the model's own A = 61.
    expect(won(peak, 56)).toBe(true);
    expect(won(peak, 61)).toBe(true);
    expect(won(peak, 200)).toBe(false);
    expect(won(peak, 20)).toBe(false);
    expect(peak.success).toMatch(/A = 56/);
    const tight = lab.activities.challenges.find((c) => c.id === 'heavy-but-tight')!;
    const highest = Array.from({ length: 121 }, (_, i) => 120 + i).filter((A) => won(tight, A)).at(-1)!;
    // "Up to about A = 126 on this model."
    expect(Math.abs(highest - 126)).toBeLessThanOrEqual(1);
    expect(won(tight, 236)).toBe(false);
  });

  it('the D–T reaction is not offered, and the lab never calls the model’s top “A = 60” the exam answer', () => {
    const reaction = lab.variables.find((v) => v.id === 'reaction');
    if (reaction && 'options' in reaction) expect(JSON.stringify(reaction)).not.toMatch(/"dt"/);
    const words = JSON.stringify(lab);
    expect(words).not.toMatch(/a peak near A = 60/);
  });
});

describe('hand-written item 15: stated values sit on the drawn curve (final review, after fission-estimate v3)', () => {
  it('the parent (A = 232) and its equal fragments (A = 116) are bound at the curve’s values to 0.1 MeV', () => {
    const q = pack.handwritten.find((h) => h.id === 'hw:phy12-13:15')!;
    const parent = bindingPerNucleon(232).toFixed(1);
    const fragment = bindingPerNucleon(116).toFixed(1);
    expect(q.prompt).toContain(`232, bound at ${parent} MeV per nucleon`);
    expect(q.prompt).toContain(`fragments bound at ${fragment} MeV per nucleon`);
    const gain = Number(fragment) - Number(parent);
    const total = Math.round(232 * gain);
    expect(JSON.stringify(q)).toContain(`${total} MeV`);
  });
});
