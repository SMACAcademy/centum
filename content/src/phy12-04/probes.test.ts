import type { CircuitFigure, LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { lorentzModel, type LorentzParams, type LorentzState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-4 (rulings-2-phy12-04). Each probe reads the numbers and direction words a learner sees in
 * the printed prompt with its own parser (not the kit's readNumbers or wordAfter), and recomputes the answer by its
 * own route: closed-form formulas with the stated constants for sizes, and a cross product on the page axes the
 * prompt states (x to the right, y up the page, z out of it) for every direction. Seeds start after the report's 1–3,
 * and every branch a generator can take is forced to appear. The lab is run on the lorentz model itself.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const MU0 = 4 * Math.PI * 1e-7;
const E = 1.6e-19;
const MP = 1.7e-27;
const ME = 9.1e-31;

// ── Reading the printed prompt ───────────────────────────────────────────────────────────────────────────────────
const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
/** Every unsigned number in printed text, “a × 10ⁿ” read as one; superscript powers on units (cm²) are not digits. */
function nums(text: string): number[] {
  return [...text.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/g)].map((m) => Number(`${m[1]}e${m[2] ? [...m[2]].map((c) => SUP[c]).join('') : '0'}`));
}

type V3 = [number, number, number];
const WORDS: [string, V3][] = [
  ['to the right', [1, 0, 0]],
  ['to the left', [-1, 0, 0]],
  ['up the page', [0, 1, 0]],
  ['down the page', [0, -1, 0]],
  ['out of the page', [0, 0, 1]],
  ['into the page', [0, 0, -1]],
];
/** The direction word right after `lead` in the prompt. */
function dirAfter(text: string, lead: string): V3 {
  const hit = WORDS.find(([w]) => text.includes(`${lead} ${w}`));
  if (!hit) throw new Error(`no direction after “${lead}” in: ${text}`);
  return hit[1];
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** The axis label an option ends with for a vector along one axis: “(+x)”, “(⊙, +z)”. */
function axisLabel(v: V3): string {
  const i = [0, 1, 2].reduce((best, k) => (Math.abs(v[k]!) > Math.abs(v[best]!) ? k : best), 0);
  expect(Math.abs(v[i]!), 'a direction along one axis').toBeGreaterThan(0);
  return `${v[i]! > 0 ? '+' : '−'}${'xyz'[i]})`;
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-04.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};
const conv = (q: Question) => q.conventions.join(' ');

/** A numeric question's exact value and shown answer agree with an independent value x (in the question's unit). */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  expect(conv(q), `${q.id}: states its precision`).toMatch(/significant figures/);
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: a wrong value equals the answer`).toBeGreaterThan(0.02 * Math.abs(x));
}
/** The named mistake `id` is offered, and lies more than 3% from the answer (outside the 1% marking tolerance). */
function expectMistake(q: Question, id: string) {
  const nq = q as NumericQuestion;
  const e = nq.errors.find((x) => x.misconceptionId === id);
  expect(e, `${q.id}: offers ${id} | ${q.prompt}`).toBeDefined();
  expect(Math.abs(e!.value - nq.answer), `${q.id}: ${id} too close`).toBeGreaterThan(0.03 * Math.abs(nq.answer));
}
const unitIn = (q: Question) => (conv(q).includes('in mT') ? 1e3 : conv(q).includes('in µT') ? 1e6 : 1);

// ── Forces ───────────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-04 probes: forces on charges and currents', () => {
  it('charge-force: F = |q|vB sin θ from the printed charge, speed, angle and field (mT read as 10⁻³ T)', () => {
    const branches: string[] = [];
    for (const seed of SEEDS) {
      const q = build('charge-force', seed);
      const [c, v, th, B] = nums(q.prompt);
      const field = /\d mT/.test(q.prompt) ? B! / 1000 : B!;
      expect(c, 'printed charge').toBe(/alpha/.test(q.prompt) ? 3.2e-19 : 1.6e-19);
      expectNumeric(q, c! * v! * field * Math.sin((th! * Math.PI) / 180));
      branches.push(`${/proton|electron|alpha/.exec(q.prompt)![0]}|${/\d mT/.test(q.prompt)}|${th}`);
    }
    const b = branches.join(' ');
    for (const k of ['proton', 'electron', 'alpha', '|true|', '|false|', '|30', '|90', '|150']) expect(b, k).toContain(k);
  });

  it('charge-force-direction: F = q v × B on the stated axes, for both signs and for B in and out of the page', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('charge-force-direction', seed);
      expect(conv(q)).toMatch(/x to the right.*y up the page.*⊙ means out of the page/);
      const v = dirAfter(q.prompt, 'moves');
      const B = dirAfter(q.prompt, 'field pointing');
      const sign = q.prompt.startsWith('A proton') ? 1 : q.prompt.startsWith('An electron') ? -1 : NaN;
      expect(chosen(q).endsWith(axisLabel(scale(cross(v, B), sign))), `${q.id}: ${q.prompt} → ${chosen(q)}`).toBe(true);
      branches.add(`${sign}|${B[2] !== 0}`);
    }
    expect(branches.size).toBe(4);
  });

  it('crossed-fields: the speed at which q(E + v × B) = 0, for E down, B into the page and v to the right', () => {
    const kinds = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('crossed-fields', seed);
      expect(q.prompt).toMatch(/moves to the right \(\+x\).*points down the page \(−y\).*points into the page \(⊗\)/);
      const [Ek, Bm] = nums(q.prompt);
      const Ev: V3 = [0, -Ek! * 1e3, 0];
      const Bv: V3 = [0, 0, -Bm! * 1e-3];
      // F_y = q(E_y + v B) for v along +x: zero at v = −E_y/B_z… solved on the vectors, not quoted.
      const unit = cross([1, 0, 0], Bv)[1];
      const v = -Ev[1] / unit;
      expect(add(Ev, scale(cross([v, 0, 0], Bv), 1))[1]).toBeCloseTo(0, 6);
      expectNumeric(q, v);
      kinds.add(/protons|electrons|alpha/.exec(q.prompt)![0]);
    }
    expect(kinds.size).toBe(3);
  });

  it('wire-force and levitate-wire: BIL sin θ, and I = mg/BL with the printed g', () => {
    const angles = new Set<number>();
    for (const seed of SEEDS) {
      const q = build('wire-force', seed);
      const [L, I, B, th] = nums(q.prompt);
      expectNumeric(q, B! * I! * (L! / 100) * Math.sin((th! * Math.PI) / 180));
      angles.add(th!);
      const r = build('levitate-wire', seed);
      const [m, Lr, Br, g] = nums(r.prompt);
      expect(g).toBe(9.8);
      expectNumeric(r, ((m! / 1000) * g!) / (Br! * (Lr! / 100)));
    }
    expect([...angles].sort((a, b) => a - b)).toEqual([30, 90, 150]);
  });

  it('wire-force-direction: F = I l × B on the stated axes, B in the plane and out of it', () => {
    const branches = new Set<boolean>();
    for (const seed of SEEDS) {
      const q = build('wire-force-direction', seed);
      const l = dirAfter(q.prompt, 'a current');
      const B = dirAfter(q.prompt, 'field pointing');
      expect(chosen(q).endsWith(axisLabel(cross(l, B))), `${q.id}: ${q.prompt}`).toBe(true);
      branches.add(B[2] !== 0);
    }
    expect(branches.size).toBe(2);
  });
});

// ── Fields of currents ───────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-04 probes: fields of currents', () => {
  it('element-field: (μ₀/4π) I dl / r² at right angles, with the printed μ₀/4π', () => {
    for (const seed of SEEDS) {
      const q = build('element-field', seed);
      expect(conv(q)).toContain('μ₀/4π = 10⁻⁷ T m/A');
      const [dl, I, r] = nums(q.prompt);
      expectNumeric(q, (1e-7 * I! * (dl! / 100)) / (r! / 100) ** 2);
    }
  });

  it('wire-field: μ₀I/2πr in µT', () => {
    for (const seed of SEEDS) {
      const q = build('wire-field', seed);
      const [I, r] = nums(q.prompt);
      expectNumeric(q, ((MU0 * I!) / (2 * Math.PI * (r! / 100))) * 1e6);
    }
  });

  it('wire-field-direction: B along ẑ × r̂ (times the sign of the current), at all four sides and both currents', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('wire-field-direction', seed);
      const s = q.prompt.includes('current out of the page') ? 1 : q.prompt.includes('current into the page') ? -1 : NaN;
      const rhat: V3 = q.prompt.includes('above the wire') ? [0, 1, 0] : q.prompt.includes('below the wire') ? [0, -1, 0] : q.prompt.includes('to the left of the wire') ? [-1, 0, 0] : q.prompt.includes('to the right of the wire') ? [1, 0, 0] : [NaN, NaN, NaN];
      expect(chosen(q).endsWith(axisLabel(scale(cross([0, 0, 1], rhat), s))), `${q.id}: ${q.prompt}`).toBe(true);
      branches.add(`${s}|${rhat.join(',')}`);
    }
    expect(branches.size).toBe(8);
  });

  it('two-wires-field: the vector sum of the two wires’ fields at the point, same and opposite currents', () => {
    const branches = new Set<boolean>();
    for (const seed of SEEDS) {
      const q = build('two-wires-field', seed);
      const [d, I1, I2, a] = nums(q.prompt);
      const same = q.prompt.includes('in the same direction');
      // P at x = 0, Q at x = d, both along z; the point at x = a. B of a wire = μ₀I/2πr (ẑ × r̂), r̂ from wire to point.
      const fromP = scale(cross([0, 0, 1], [1, 0, 0]), (MU0 * I1!) / (2 * Math.PI * (a! / 100)));
      const fromQ = scale(cross([0, 0, same ? 1 : -1], [-1, 0, 0]), (MU0 * I2!) / (2 * Math.PI * ((d! - a!) / 100)));
      expectNumeric(q, Math.hypot(...add(fromP, fromQ)) * 1e6);
      branches.add(same);
    }
    expect(branches.size).toBe(2);
  });

  it('loop-centre: μ₀NI/2R, a single loop or a coil, radius or diameter, µT or mT by size', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('loop-centre', seed);
      const k = nums(q.prompt);
      const single = q.prompt.startsWith('A single');
      const [N, size, I] = single ? [1, k[0]!, k[1]!] : [k[0]!, k[1]!, k[2]!];
      const R = (q.prompt.includes('diameter') ? size / 2 : size) / 100;
      const B = (MU0 * N * I) / (2 * R);
      expect(unitIn(q), `${q.id}: unit by size`).toBe(B < 1e-3 ? 1e6 : 1e3);
      expectNumeric(q, B * unitIn(q));
      branches.add(`${single}|${q.prompt.includes('diameter')}|${unitIn(q)}`);
    }
    for (const b of ['true|false|1000000', 'false|true|1000', 'false|false|1000000', 'false|false|1000']) expect([...branches], b).toContain(b);
  });

  it('loop-axis: μ₀NIR²/2(R² + x²)^3/2, every Pythagorean pair', () => {
    const pairs = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('loop-axis', seed);
      const [N, R, I, x] = nums(q.prompt);
      const r = R! / 100;
      const X = x! / 100;
      expect(Number.isInteger(Math.hypot(R!, x!)), 'R² + x² a perfect square').toBe(true);
      expectNumeric(q, ((MU0 * N! * I! * r * r) / (2 * (r * r + X * X) ** 1.5)) * unitIn(q));
      pairs.add(`${R},${x}`);
    }
    expect(pairs.size).toBe(6);
  });

  it('loop-axis-distance: x = R√(f^(−2/3) − 1) for each printed fraction', () => {
    const fractions = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('loop-axis-distance', seed);
      const [R, a, b] = nums(q.prompt);
      expectNumeric(q, R! * Math.sqrt((a! / b!) ** (-2 / 3) - 1));
      fractions.add(`${a}/${b}`);
    }
    expect(fractions.size).toBe(5);
  });

  it('solenoid-field (Entrance only): μ₀(N/L)I in mT', () => {
    expect(byId('solenoid-field').exams).not.toContain('cbse12');
    for (const seed of SEEDS) {
      const q = build('solenoid-field', seed);
      expect(q.prompt.startsWith('(Entrance)')).toBe(true);
      const [L, , N, I] = nums(q.prompt);
      expectNumeric(q, MU0 * (N! / (L! / 100)) * I! * 1e3);
    }
  });
});

// ── Parallel currents, coils, meters ─────────────────────────────────────────────────────────────────────────────
describe('phy12-04 probes: parallel currents, coils and meters', () => {
  it('parallel-force: μ₀I₁I₂/2πd per metre, attraction for like currents', () => {
    for (const seed of SEEDS) {
      const q = build('parallel-force', seed);
      const [d, I1, I2] = nums(q.prompt);
      expectNumeric(q, (MU0 * I1! * I2!) / (2 * Math.PI * (d! / 100)));
      const last = q.working.at(-1)!.text;
      expect(last, q.id).toContain(q.prompt.includes('same direction') ? 'attraction' : 'repulsion');
    }
  });

  it('three-wires: F on B = I_B ẑ × (field of A + field of C), every combination of directions', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('three-wires', seed);
      const [d, IB, IA, IC] = nums(q.prompt);
      const sA = /A carries [\d.]+ A in the same direction/.test(q.prompt) ? 1 : -1;
      const sC = /C carries [\d.]+ A in the same direction/.test(q.prompt) ? 1 : -1;
      const k = MU0 / (2 * Math.PI * (d! / 100));
      // A at −d, C at +d, B at 0; r̂ from each wire to B.
      const field = add(scale(cross([0, 0, sA], [1, 0, 0]), k * IA!), scale(cross([0, 0, sC], [-1, 0, 0]), k * IC!));
      const F = scale(cross([0, 0, 1], field), IB!);
      expectNumeric(q, Math.abs(F[0]));
      expect(q.working.at(-1)!.text, q.id).toContain(`towards ${F[0] < 0 ? 'A' : 'C'}`);
      branches.add(`${sA}|${sC}`);
    }
    expect(branches.size).toBe(4);
  });

  it('torque and torque-plane-angle: NIAB sin θ from the normal; the plane angle α gives sin(90° − α)', () => {
    const angles = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('torque', seed);
      const [a, b, N, I, B, th] = nums(q.prompt);
      expectNumeric(q, N! * I! * ((a! * b!) / 1e4) * B! * Math.sin((th! * Math.PI) / 180));
      const p = build('torque-plane-angle', seed);
      const [Np, r, Bp, Ip, al] = nums(p.prompt);
      expectNumeric(p, Np! * Ip! * Math.PI * (r! / 100) ** 2 * Bp! * Math.sin(((90 - al!) * Math.PI) / 180));
      angles.add(`${th}|${al}`);
    }
    const all = [...angles].join(' ');
    for (const k of ['30|', '90|', '150|', '|0', '|30', '|60']) expect(all, k).toContain(k);
  });

  it('moment and dipole-far-field: NIπr², and (μ₀/4π)2m/x³ within 10⁻³ of the loop’s own axial field', () => {
    const radiusOrDiameter = new Set<boolean>();
    for (const seed of SEEDS) {
      const q = build('moment', seed);
      const [N, size, I] = nums(q.prompt);
      const r = (q.prompt.includes('diameter') ? size! / 2 : size!) / 100;
      expectNumeric(q, N! * I! * Math.PI * r * r);
      radiusOrDiameter.add(q.prompt.includes('diameter'));
      const f = build('dipole-far-field', seed);
      const [Nf, rf, If, x] = nums(f.prompt);
      const m = Nf! * If! * Math.PI * (rf! / 100) ** 2;
      const B = 1e-7 * ((2 * m) / (x! / 100) ** 3);
      expectNumeric(f, B * 1e6);
      const R = rf! / 100;
      const X = x! / 100;
      const loop = (MU0 * Nf! * If! * R * R) / (2 * (R * R + X * X) ** 1.5);
      expect(Math.abs(loop - B) / B).toBeLessThan(1e-3);
    }
    expect(radiusOrDiameter.size).toBe(2);
  });

  it('sensitivity: φ = NABI/k, and its working prints no TeX outside math', () => {
    for (const seed of SEEDS) {
      const q = build('sensitivity', seed);
      const [N, A, B, k, I] = nums(q.prompt);
      const phi = (N! * (A! / 1e4) * B! * I! * 1e-6) / k!;
      expectNumeric(q, phi);
      expect(phi).toBeGreaterThanOrEqual(0.02 - 1e-12);
      expect(phi).toBeLessThanOrEqual(1 + 1e-12);
      for (const w of q.working) expect(w.text.replace(/\$[^$]*\$/g, ''), q.id).not.toMatch(/\\[a-z]/);
    }
  });

  it('shunt: S = IgG/(I − Ig), its figure never labels S, and S ≈ IgG/I (for I ≫ Ig) is always inside the 1% tolerance (R2-02)', () => {
    for (const seed of SEEDS) {
      const q = build('shunt', seed);
      const [G, Ig, I] = nums(q.prompt);
      const S = ((Ig! / 1000) * G!) / (I! - Ig! / 1000);
      expectNumeric(q, S);
      expect((q.figure as CircuitFigure).labels.S).toBeUndefined();
      expect(I! / (Ig! / 1000)).toBeGreaterThanOrEqual(200);
      expect(Math.abs(((Ig! / 1000) * G!) / I! - (q as NumericQuestion).answer)).toBeLessThan(0.01 * (q as NumericQuestion).answer);
    }
  });

  it('series-resistance: R = V/Ig − G, and forgetting G is always a visible, named mistake (R2-03)', () => {
    for (const seed of SEEDS) {
      const q = build('series-resistance', seed);
      const [G, Ig, V] = nums(q.prompt);
      expect(V! / (Ig! / 1000)).toBeGreaterThanOrEqual(5 * G!);
      expectNumeric(q, V! / (Ig! / 1000) - G!);
      expectMistake(q, 'series-forgets-g');
      expectMistake(q, 'series-added-g');
    }
  });

  it('ammeter-resistance: the coil and shunt in parallel, IgG/I; one error for “in series or G”', () => {
    for (const seed of SEEDS) {
      const q = build('ammeter-resistance', seed);
      const [G, Ig, zero, I] = nums(q.prompt);
      expect(zero).toBe(0);
      const S = ((Ig! / 1000) * G!) / (I! - Ig! / 1000);
      expectNumeric(q, (S * G!) / (S + G!));
      expect((q as NumericQuestion).errors.map((e) => e.misconceptionId)).toEqual(['ammeter-series-sum']);
    }
  });

  it('voltmeter-range: Ig from the first meter, then R₂ = V₂/Ig − G; scaling R alone is always caught (R2-03)', () => {
    for (const seed of SEEDS) {
      const q = build('voltmeter-range', seed);
      const [G, R1, V1, V2] = nums(q.prompt);
      expect(R1).toBeGreaterThanOrEqual(4 * G!);
      const Ig = V1! / (G! + R1!);
      expectNumeric(q, V2! / Ig - G!);
      expectMistake(q, 'voltmeter-range-scaled');
    }
  });
});

// ── Charge motion in B (Entrance) ────────────────────────────────────────────────────────────────────────────────
describe('phy12-04 probes: charge motion in B (Entrance)', () => {
  const particle = (prompt: string) => {
    const [m, q] = nums(prompt);
    return { m: m!, q: q!, name: /proton|deuteron|alpha|electron/.exec(prompt)![0] };
  };
  const MASS: Record<string, number> = { proton: MP, deuteron: 2 * MP, alpha: 4 * MP, electron: ME };
  const CHARGE: Record<string, number> = { proton: E, deuteron: E, alpha: 2 * E, electron: E };
  const printed = (p: { m: number; q: number; name: string }) => {
    expect(p.m / MASS[p.name]!).toBeCloseTo(1, 9);
    expect(p.q / CHARGE[p.name]!).toBeCloseTo(1, 9);
  };

  it('every Entrance template is tagged Entrance, never cbse12, and says so in its prompt', () => {
    for (const name of ['charge-sense', 'charge-radius', 'charge-period', 'helix', 'radius-from-voltage', 'solenoid-field']) {
      expect(byId(name).exams, name).not.toContain('cbse12');
      expect(byId(name).learningStage, name).toBe('entrance');
      for (const seed of SEEDS.slice(0, 20)) expect(build(name, seed).prompt.startsWith('(Entrance)'), name).toBe(true);
    }
  });

  it('charge-sense: the sense of the circle from the force at entry (centre on the F side), seen from +z', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('charge-sense', seed);
      const v = dirAfter(q.prompt, 'moving');
      const B = dirAfter(q.prompt, 'field pointing');
      const s = /electron/.test(q.prompt) ? -1 : 1;
      const F = scale(cross(v, B), s);
      // The charge sits at −F̂ from the centre; L_z = (−F̂ × v)_z > 0 means anticlockwise on the page.
      const Lz = cross(scale(F, -1), v)[2];
      expect(chosen(q), `${q.id}: ${q.prompt}`).toBe(`A circle, ${Lz > 0 ? 'anticlockwise' : 'clockwise'}, at a steady speed`);
      branches.add(`${/proton|electron|alpha/.exec(q.prompt)![0]}|${B[2]}`);
    }
    expect(branches.size).toBe(6);
  });

  it('charge-radius: r = mv/|q|B in cm from the printed mass and charge', () => {
    const names = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('charge-radius', seed);
      const p = particle(q.prompt);
      printed(p);
      const [, , v, B] = nums(q.prompt);
      const field = /\d mT/.test(q.prompt) ? B! / 1000 : B!;
      expectNumeric(q, ((p.m * v!) / (p.q * field)) * 100);
      names.add(p.name);
    }
    expect(names.size).toBe(4);
  });

  it('charge-period: T = 2πm/|q|B in µs or ν = 1/T in MHz', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('charge-period', seed);
      const p = particle(q.prompt);
      printed(p);
      const [, , , B] = nums(q.prompt);
      const field = /\d mT/.test(q.prompt) ? B! / 1000 : B!;
      const T = (2 * Math.PI * p.m) / (p.q * field);
      const freq = q.prompt.includes('turns it makes per second');
      expectNumeric(q, freq ? 1 / T / 1e6 : T * 1e6);
      branches.add(`${p.name}|${freq}`);
    }
    expect(branches.size).toBe(8);
  });

  it('helix: radius m v sin θ/|q|B and pitch v cos θ · 2πm/|q|B, every angle and both asks', () => {
    const branches = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('helix', seed);
      const p = particle(q.prompt);
      printed(p);
      const [, , B, v, th] = nums(q.prompt);
      const t = (th! * Math.PI) / 180;
      const pitch = q.prompt.includes('the pitch');
      expectNumeric(q, (pitch ? v! * Math.cos(t) * ((2 * Math.PI * p.m) / (p.q * B!)) : (p.m * v! * Math.sin(t)) / (p.q * B!)) * 100);
      branches.add(`${pitch}|${th}`);
    }
    expect(branches.size).toBe(6);
  });

  it('radius-from-voltage: r = √(2mV/|q|)/B for every particle', () => {
    const names = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('radius-from-voltage', seed);
      const p = particle(q.prompt);
      printed(p);
      const [, , V, B] = nums(q.prompt);
      const field = /\d mT/.test(q.prompt) ? B! / 1000 : B!;
      expectNumeric(q, (Math.sqrt((2 * p.m * V!) / p.q) / field) * 100);
      names.add(p.name);
    }
    expect(names.size).toBe(4);
  });
});

// ── Hand-written items and scope ─────────────────────────────────────────────────────────────────────────────────
describe('phy12-04 probes: hand-written items and scope', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:phy12-04:${String(k).padStart(2, '0')}`)!;

  it('the worked hand-written numbers come out as keyed', () => {
    expect(chosen(hw(7))).toBe(`${0.2 * 4 * 0.5 * 0.5} N`);
    expect(chosen(hw(17))).toMatch(/^2 × 10⁻⁷ N, pulling/);
    expect(2 / 0.002 - 100).toBeCloseTo(900, 9);
    expect(chosen(hw(24))).toBe('900 Ω in series');
    // Item 34: S = 0.005 × 30 / (1.5 − 0.005) ≈ 0.100 Ω, R = 15/0.005 − 30 = 2970 Ω.
    expect(((0.005 * 30) / 1.495).toFixed(3)).toBe('0.100');
    expect(15 / 0.005 - 30).toBeCloseTo(2970, 9);
    expect(chosen(hw(35))).toBe('r_α = 2rₚ');
    // Item 9: dl along +y, r along +x: dl × r is −z, into the page.
    expect(chosen(hw(9)).endsWith('(⊗)')).toBe(true);
    expect(axisLabel(cross([0, 1, 0], [1, 0, 0]))).toBe('−z)');
    // Item 5: E down, B into, v right; for either sign qE + qv × B = 0 at v = E/B, so protons also pass.
    for (const s of [1, -1]) expect(add(scale([0, -1, 0], s), scale(cross([1, 0, 0], [0, 0, -1]), s))[1]).toBe(0);
    expect(chosen(hw(5))).toBe('They also pass straight through');
  });

  it('crossed E and B and the shunt formula are CBSE (R2-01, R2-02); charge motion and the solenoid’s numbers are not', () => {
    expect(byId('crossed-fields').exams).toContain('cbse12');
    expect(byId('shunt').exams).toContain('cbse12');
    expect(hw(33).exams).toContain('cbse12');
    for (const q of pack.handwritten) {
      if (q.conceptId === 'charge-motion') expect(q.exams, q.id).not.toContain('cbse12');
      if (q.conceptId === 'solenoid' && q.exams.includes('cbse12')) expect(['ar', 'mcq'], q.id).toContain(q.kind);
    }
  });

  it('no level but Entrance form, and not the checkpoint, can serve an Entrance item: whole pools and 40 planned sessions', () => {
    const entranceOnly = new Set(['charge-motion']);
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const listed = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)!);
      // The whole template pool, as if the hand-written list had run short.
      const pool: { exams: readonly string[]; conceptId: string; kind: string; id: string; learningStage: string }[] = [...listed, ...levelTemplates(level, templates)];
      for (const q of pool) {
        expect(q.exams, `${level.id} ${q.id}`).toContain('cbse12');
        expect(q.learningStage, `${level.id} ${q.id}`).not.toBe('entrance');
        expect(entranceOnly.has(q.conceptId), `${level.id} ${q.id}`).toBe(false);
        if (q.conceptId === 'solenoid') expect(q.kind, `${level.id} ${q.id}`).not.toBe('numeric');
      }
      for (let i = 0; i < 40; i++) {
        for (const q of planSession(pack, templates, level, `probe-${i}`, 1).questions) {
          expect(q.exams, `${level.id} ${q.id}`).toContain('cbse12');
          expect(entranceOnly.has(q.conceptId), `${level.id} ${q.id}`).toBe(false);
        }
      }
    }
  });
});

// ── The lab, run on the lorentz model ────────────────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const BASE: LorentzParams = { ...lorentzModel.defaultParams, ...(lab.simulation.params as Partial<LorentzParams>) };
type Run = { state: LorentzState; params: LorentzParams; r: Record<string, number> };
/** The model's results after applying `set` (by variable id, through each variable's binding) on top of `from`. */
function at(set: Record<string, unknown>, from?: Run): Run {
  let state = from?.state ?? lorentzModel.initialize(BASE);
  const params = { ...(from?.params ?? BASE) };
  for (const [id, value] of Object.entries(set)) {
    const v = lab.variables.find((x) => x.id === id);
    expect(v, `variable ${id}`).toBeDefined();
    if (v!.binding.kind === 'param') (params as Record<string, unknown>)[v!.binding.key] = value;
  }
  for (const [id, value] of Object.entries(set)) {
    const v = lab.variables.find((x) => x.id === id)!;
    if (v.binding.kind === 'state') state = lorentzModel.setVariable(state, v.binding.key, value as number, params);
  }
  return { state, params, r: lorentzModel.derive(state, params) as unknown as Record<string, number> };
}
const shownIn = (mode: string, r: Record<string, number>) => lab.activities.explain.filter((e) => !e.when || evaluateCondition(e.when, { results: r, mode })).map((e) => e.id);
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('phy12-04 probes: the lab', () => {
  it('every Watch step says what the model shows (numbers recomputed here)', () => {
    let s: Run | undefined;
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    // 1: proton, 1000 km/s, 100 mT into the page: qvB = 1.6e-14 N, up the page, so the path bends up.
    expect(rel(steps[0]!.magneticForce!, E * 1e6 * 0.1)).toBeLessThan(1e-9);
    expect(steps[0]!.selectorDeflect).toBe(1);
    expect(cross([1, 0, 0], [0, 0, -1])[1]).toBe(1);
    // 2: E = 100 kV/m balances: straight through at E/B = 1000 km/s.
    expect(rel(steps[1]!.electricForce!, E * 1e5)).toBeLessThan(1e-9);
    expect(steps[1]!.selectorDeflect).toBe(0);
    expect(rel(steps[1]!.selectorSpeed!, 1000)).toBeLessThan(1e-9);
    // 3–4: BIL = 0.5 × 10 × 0.5 = 2.5 N into the page (current up, B to the right: ŷ × x̂ = −ẑ), then 1.25 N at 30°.
    expect(rel(steps[2]!.wireForce!, 2.5)).toBeLessThan(1e-9);
    expect(steps[2]!.wireForceDir).toBe(2);
    expect(cross([0, 1, 0], [1, 0, 0])[2]).toBe(-1);
    expect(rel(steps[3]!.wireForce!, 1.25)).toBeLessThan(1e-9);
    // 5–6: 2 × 10⁻⁷ × 100 / 0.1 = 2 × 10⁻⁴ N/m, attracting, then repelling.
    expect(rel(steps[4]!.forcePerLength!, 2e-4)).toBeLessThan(1e-9);
    expect(steps[4]!.attract).toBe(1);
    expect(rel(steps[5]!.forcePerLength!, 2e-4)).toBeLessThan(1e-9);
    expect(steps[5]!.attract).toBe(-1);
    // 7: m = 100 × 10 × 4 × 10⁻⁴ = 0.4 A m², τ = mB = 0.2 N m with the plane along B.
    expect(rel(steps[6]!.moment!, 0.4)).toBeLessThan(1e-9);
    expect(rel(steps[6]!.torque!, 0.2)).toBeLessThan(1e-9);
    // 8: φ = NAB I / k = 100 × 4e-4 × 0.5 × 1e-4 / 5e-6 = 0.4 rad ≈ 23°, 0.229° per µA, on the scale.
    expect(rel(steps[7]!.deflection!, 0.4)).toBeLessThan(1e-9);
    expect(Math.round((0.4 * 180) / Math.PI)).toBe(23);
    expect(steps[7]!.sensitivity!).toBeCloseTo(0.229, 3);
    expect(steps[7]!.offScale).toBe(0);
    // 9: μ₀I/2πr = 2 × 10⁻⁷ × 10 / 0.1 = 20 µT, anticlockwise for the current as drawn (out of the page).
    expect(rel(steps[8]!.sourceField!, 20)).toBeLessThan(1e-9);
    expect(steps[8]!.fieldDir).toBe(3);
    // 10: r = mv/qB = 1.7e-27 × 1e6 / (1.6e-19 × 0.1) = 10.6 cm, T = 2πm/qB = 0.668 µs, with E off.
    expect(steps[9]!.efield).toBe(0);
    expect(steps[9]!.radius!).toBeCloseTo(10.625, 6);
    expect(steps[9]!.period!).toBeCloseTo((2 * Math.PI * MP) / (E * 0.1) * 1e6, 9);
    expect(steps[9]!.period!.toFixed(3)).toBe('0.668');
  });

  it('every Predict outcome is what the model does', () => {
    const expected: Record<string, [number, number]> = { 'longer-wire': [0.5, 1], 'farther-wires': [4e-4, 2e-4], 'more-turns': [0.1146, 0.2292], 'faster-same-period': [0.6676, 0.6676] };
    for (const p of lab.activities.predict) {
      const base = at({ ...(p.given ?? {}) });
      const a = at({ [p.variable]: p.from }, base).r[p.quantity]!;
      const b = at({ [p.variable]: p.to }, base).r[p.quantity]!;
      const [ea, eb] = expected[p.id]!;
      expect(rel(a, ea), p.id).toBeLessThan(1e-3);
      expect(rel(b, eb), p.id).toBeLessThan(1e-3);
    }
    // Faster, same period: the radii in the explanation are 10.6 and 42.5 cm.
    const base = at({ particle: 'proton', field: 100, pitchAngle: Math.PI / 2 });
    expect(at({ speed: 1000 }, base).r.radius!.toFixed(1)).toBe('10.6');
    expect(at({ speed: 4000 }, base).r.radius!.toFixed(1)).toBe('42.5');
  });

  it('every Challenge is reachable with the value its success text names, and the experiment’s insight holds', () => {
    const goal = (id: string) => lab.activities.challenges.find((c) => c.id === id)!;
    const meets = (id: string, set: Record<string, unknown>) => {
      const c = goal(id);
      const r = at(set, at({ ...(c.given ?? {}) })).r;
      return evaluateCondition(c.goal, { results: r, mode: c.mode });
    };
    expect(meets('half-newton', { angle: Math.PI / 6 })).toBe(true);
    expect(meets('half-newton', { angle: (5 * Math.PI) / 6 })).toBe(true);
    expect(meets('define-ampere', { current: 1, current2: 1 })).toBe(true);
    expect(meets('one-degree', { turns: 436 })).toBe(true);
    // N = (π/180) k / (AB × 10⁻⁶) = 436.3 by hand.
    expect(((Math.PI / 180) * 5e-6) / (4e-4 * 0.5 * 1e-6)).toBeCloseTo(436.3, 1);
    expect(meets('five-centimetres', { field: 213 })).toBe(true);
    expect(meets('five-centimetres', { field: 212 })).toBe(true);
    const wire = at({ current: 10, length: 50, fieldT: 0.5 });
    const F = (deg: number) => at({ angle: (deg * Math.PI) / 180 }, wire).r.wireForce!;
    expect(F(0)).toBe(0);
    expect(F(30)).toBeCloseTo(1.25, 9);
    expect(F(150)).toBeCloseTo(1.25, 9);
    expect(F(90)).toBeCloseTo(2.5, 9);
  });

  it('every Observe step can be done', () => {
    const done = (id: string, set: Record<string, unknown>) => evaluateCondition(lab.activities.observe.find((o) => o.id === id)!.condition, { results: at(set).r });
    expect(done('straight-through', { efield: 100 })).toBe(true);
    expect(done('no-wire-force', { angle: 0 })).toBe(true);
    expect(done('no-wire-force', { angle: Math.PI })).toBe(true);
    expect(done('repel', { sense: 'opposite' })).toBe(true);
    expect(done('stable-coil', { angle: 0 })).toBe(true);
    expect(done('clockwise', { particle: 'electron' })).toBe(true);
    expect(done('clockwise', { fieldDirection: 'out' })).toBe(true);
  });

  it('every Explain card is reachable in its own view and only there (R2-06)', () => {
    const want: [string, string, Record<string, unknown>][] = [
      ['two-forces', 'charge', {}],
      ['wire', 'wire', {}],
      ['parallel', 'parallel', {}],
      ['coil', 'torque', {}],
      ['meters', 'galvanometer', {}],
      ['element', 'field', { source: 'element' }],
      ['ampere', 'field', { source: 'wire' }],
      ['loop', 'field', { source: 'loop' }],
      ['solenoid', 'field', { source: 'solenoid' }],
      ['circle', 'orbit', {}],
      ['circle', 'helix', {}],
    ];
    for (const [card, mode, set] of want) expect(shownIn(mode, at(set).r), `${card} in ${mode}`).toContain(card);
    // Not where it would be false.
    expect(shownIn('charge', at({ efield: 100 }).r)).not.toContain('circle');
    expect(shownIn('torque', at({ current: 0 }).r)).not.toContain('coil');
    expect(shownIn('parallel', at({ current2: 0 }).r)).not.toContain('parallel');
    expect(shownIn('charge', at({ efield: 0 }).r)).not.toContain('two-forces');
    // At most the field view's one source card at a time.
    for (const source of ['element', 'wire', 'loop', 'solenoid']) expect(shownIn('field', at({ source }).r).filter((id) => ['element', 'ampere', 'loop', 'solenoid'].includes(id)).length).toBe(1);
  });

  it('every stand-in readout carries its unavailable rule, and the rule fires exactly when the readout means nothing', () => {
    const fires = (quantity: string, r: Record<string, number>) => (lab.quantities.find((q) => q.id === quantity)!.unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r }));
    expect(fires('equilibrium', at({ current: 0 }).r)).toBe(true);
    expect(fires('equilibrium', at({ fieldT: 0 }).r)).toBe(true);
    expect(fires('equilibrium', at({}).r)).toBe(false);
    expect(fires('radius', at({ pitchAngle: 0 }).r)).toBe(true);
    expect(fires('period', at({ pitchAngle: 0 }).r)).toBe(true);
    expect(fires('pitch', at({ pitchAngle: 0 }).r)).toBe(true);
    expect(fires('period', at({}).r)).toBe(false);
    expect(fires('deflection', at({ meterCurrent: 300, turns: 500 }).r)).toBe(true);
    expect(fires('deflection', at({}).r)).toBe(false);
    for (const [q, source] of [['lineIntegral', 'wire'], ['enclosed', 'wire'], ['centreField', 'loop'], ['turnsPerMetre', 'solenoid']] as const) {
      expect(fires(q, at({ source }).r), q).toBe(false);
      for (const other of ['element', 'wire', 'loop', 'solenoid'].filter((x) => x !== source)) expect(fires(q, at({ source: other }).r), `${q} ${other}`).toBe(true);
    }
  });

  it('the model’s directions agree with the cross product: proton anticlockwise with B into the page, an electron clockwise', () => {
    expect(at({ particle: 'proton', fieldDirection: 'into' }).r.sense).toBe(1);
    expect(at({ particle: 'electron', fieldDirection: 'into' }).r.sense).toBe(-1);
    expect(at({ particle: 'proton', fieldDirection: 'out' }).r.sense).toBe(-1);
    // Proton moving +x, B −z: F along +y, centre above: L_z = (−ŷ × x̂)_z = +1, anticlockwise.
    expect(cross(scale(cross([1, 0, 0], [0, 0, -1]), -1), [1, 0, 0])[2]).toBe(1);
    // A current element up the page with P to its right: dl × r = ŷ × x̂ = −ẑ, into the page (code 2).
    expect(at({ source: 'element', angle: Math.PI / 2 }).r.fieldDir).toBe(2);
    expect(cross([0, 1, 0], [1, 0, 0])[2]).toBe(-1);
  });
});
