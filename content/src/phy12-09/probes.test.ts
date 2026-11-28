import type { LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { evaluateCondition } from '@centum/lab';
import { planSession } from '@centum/learning';
import { buildQuestion, type Template } from '@centum/generators';
import { traceSystem, traceThinElement } from '@centum/optics-sim';
import { rayOpticsModel, type RayOpticsParams, type RayOpticsState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-9 (rulings-2-phy12-09). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser and recomputes the answer by hand-style arithmetic (and, for signed images, by ray tracing with
 * @centum/optics-sim), on seeds after the report's 1–3. Every branch a generator can take is forced to appear, the
 * answer form (signed value or size) is checked against what the prompt asks, wrong options are checked against
 * their named mistakes, and no seed may print a worked example or exercise of the reprint. The lab is run on the
 * rayoptics model: Watch, Predict, Challenge and Explain must say only what the model shows.
 */

const CH = 'phy12-09';
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);

/** Numbers in printed text, signed when a minus sign (− or -) stands right before them; TeX a\times10^{b} read as one. */
function nums(text: string): number[] {
  const t = text.replace(/(\d+(?:\.\d+)?)\\times10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${a}e${b} `);
  return [...t.matchAll(/(?<![\w.])([−-]?)(\d+(?:\.\d+)?(?:e-?\d+)?)/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2]));
}
/** Sizes only: the numbers without their signs. */
const sizes = (text: string) => nums(text).map(Math.abs);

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
const conv = (q: Question) => q.conventions.join(' ');

/** A numeric question's exact value and shown answer agree with an independent value x, and no wrong option equals it. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-7 * Math.max(1, Math.abs(x)));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

/** Every wrong option is the value its named mistake gives (mistake text → independently recomputed value). */
function expectMistakes(q: Question, named: Record<string, number>) {
  for (const e of (q as NumericQuestion).errors) {
    const want = named[e.mistake];
    expect(want, `${q.id}: unexpected mistake "${e.mistake}"`).toBeDefined();
    expect(Math.abs(e.value - want!), `${q.id}: "${e.mistake}" gives ${want}, option shows ${e.value}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want!)));
  }
}

const isConcave = (p: string) => p.includes('concave');
/** 1/v from the mirror equation (u < 0 for a real object). */
const mirrorV = (u: number, f: number) => 1 / (1 / f - 1 / u);
/** 1/v from the lens formula. */
const lensV = (u: number, f: number) => 1 / (1 / f + 1 / u);
const deg = (x: number) => (x * Math.PI) / 180;

type Probe = (q: Question, tag: (t: string) => void) => void;

const PROBES: Record<string, Probe> = {
  'mirror-focal': (q, tag) => {
    const [R] = sizes(q.prompt);
    const concave = isConcave(q.prompt);
    tag(concave ? 'concave' : 'convex');
    expect(conv(q)).toMatch(/with its sign/);
    expectNumeric(q, concave ? -R! / 2 : R! / 2);
  },
  'mirror-image': (q, tag) => {
    const [a, F] = sizes(q.prompt);
    const concave = isConcave(q.prompt);
    const f = concave ? -F! : F!;
    const v = mirrorV(-a!, f);
    tag(`${concave ? 'concave' : 'convex'}-${v < 0 ? 'real' : 'virtual'}`);
    expect(conv(q)).toMatch(/Give v with its sign/);
    expect(Math.abs(traceThinElement({ kind: concave ? 'concave-mirror' : 'convex-mirror', f, u: -a! }).v - v)).toBeLessThan(1e-6 * Math.abs(v));
    expectNumeric(q, v);
    expectMistakes(q, { 'Put u in as a positive number': mirrorV(a!, f), 'Used the lens formula': lensV(-a!, f), 'Gave v the wrong sign': -v, 'Gave 1/v as v': 1 / v });
    expect(!(concave && a === 27 && F === 18), 'the reprint’s exercise').toBe(true);
    if (q.figure?.type === 'optics') for (const key of ['image', 'v', 'hi']) expect(q.figure.labels[key], `${q.id} labels ${key}`).toBeUndefined();
  },
  'mirror-height': (q, tag) => {
    const [h, a, F] = sizes(q.prompt);
    const concave = isConcave(q.prompt);
    const f = concave ? -F! : F!;
    const v = mirrorV(-a!, f);
    const m = -v / -a!;
    tag(`${concave ? 'concave' : 'convex'}-${v < 0 ? 'real' : 'virtual'}`);
    expect(conv(q)).toMatch(/with its sign \(negative means inverted\)/);
    expectNumeric(q, m * h!);
    expectMistakes(q, { 'Used m = v/u': (v / -a!) * h!, 'Left out the sign': Math.abs(m * h!), 'Turned the ratio upside down': (-(-a!) / v) * h! });
    expect(!(concave && a === 27 && F === 18), 'the reprint’s exercise').toBe(true);
    if (q.figure?.type === 'optics') expect(q.figure.labels.hi).toBeUndefined();
  },
  'mirror-object': (q, tag) => {
    const [k, F] = sizes(q.prompt);
    const real = q.prompt.includes('real image');
    tag(real ? 'real' : 'erect');
    const want = real ? -k! : k!;
    // Search the object position whose image has magnification `want`, using the mirror equation only.
    const u = -F! * (1 - 1 / want);
    expect(Math.abs(-mirrorV(u, -F!) / u - want)).toBeLessThan(1e-9);
    expect(u).toBeLessThan(0);
    expect(conv(q)).toMatch(/Give u with its sign/);
    expectNumeric(q, u);
  },
  'light-speed': (q, tag) => {
    const [x, c] = nums(q.prompt);
    expect(c).toBe(3e8);
    if (q.prompt.includes('find the speed')) {
      tag('speed');
      expectNumeric(q, c! / x!);
    } else {
      tag('index');
      const index = c! / x!;
      expect(index, 'a believable plastic').toBeGreaterThanOrEqual(1.3);
      expect(index).toBeLessThanOrEqual(1.7);
      expectNumeric(q, index);
    }
  },
  'apparent-depth': (q, tag) => {
    const [x, y] = nums(q.prompt);
    if (q.prompt.includes('Find the refractive index')) {
      tag('index');
      expectNumeric(q, x! / y!);
    } else if (q.prompt.includes('raised')) {
      tag('raised');
      expectNumeric(q, x! - x! / y!);
    } else {
      tag('apparent');
      expectNumeric(q, x! / y!);
    }
    if (q.prompt.includes('pond')) expect((q as NumericQuestion).unit).toBe('m');
  },
  'slab-shift': (q, tag) => {
    const [t, n] = nums(q.prompt);
    tag(q.prompt.includes('glass') ? 'glass' : 'water');
    expect(!(q.prompt.includes('glass') && t === 15), 'the reprint’s exercise').toBe(true);
    expectNumeric(q, t! * (1 - 1 / n!));
  },
  'critical-index': (q, tag) => {
    const [x] = nums(q.prompt);
    if (q.prompt.startsWith('The critical angle')) {
      tag('find-n');
      expectNumeric(q, 1 / Math.sin(deg(x!)));
    } else {
      tag('find-sin');
      expectNumeric(q, 1 / x!);
    }
  },
  'tir-check': (q, tag) => {
    const [n, i, i2, s] = nums(q.prompt);
    expect(i2).toBe(i);
    expect(Math.abs(Math.sin(deg(i!)) - s!)).toBeLessThan(5e-4);
    const total = n! * Math.sin(deg(i!)) > 1;
    tag(total ? 'tir' : 'escapes');
    expect(chosen(q), q.prompt).toBe(total ? `It is totally reflected back into the ${q.prompt.match(/inside (.+?) \(/)![1]}` : 'It passes into the air, bending away from the normal');
  },
  'light-circle': (q, tag) => {
    const [h, n] = nums(q.prompt);
    const r = h! / Math.sqrt(n! * n! - 1);
    const area = q.prompt.includes('area');
    tag(`${area ? 'area' : 'radius'}-${n === 1.5 ? 'glass' : 'water'}`);
    expect(conv(q)).toMatch(/calculator may be used/);
    expectNumeric(q, area ? Math.PI * r * r : r);
  },
  'surface-image': (q, tag) => {
    const [n2, R, d] = nums(q.prompt);
    const v = n2! / ((n2! - 1) / R! - 1 / d!);
    tag(v > 0 ? 'real' : 'virtual');
    expect(conv(q)).toMatch(/Give v with its sign/);
    expectNumeric(q, v);
    expectMistakes(q, {
      'Swapped n₁ and n₂': 1 / ((n2! - 1) / R! - n2! / d!),
      'Took R as negative': n2! / (-(n2! - 1) / R! - 1 / d!),
      'Gave the value of n₂/v as 1/v': 1 / ((n2! - 1) / R! - 1 / d!),
      'Put u in as a positive number': n2! / ((n2! - 1) / R! + 1 / d!),
    });
  },
  'lens-focal-uv': (q, tag) => {
    const [v, a] = nums(q.prompt);
    tag(v === a ? 'at-2f' : 'other');
    expectNumeric(q, 1 / (1 / v! + 1 / a!));
  },
  'lens-image': (q, tag) => {
    const [a, F] = sizes(q.prompt);
    const concave = isConcave(q.prompt);
    const f = concave ? -F! : F!;
    const v = lensV(-a!, f);
    tag(`${concave ? 'concave' : 'convex'}-${v > 0 ? 'real' : 'virtual'}`);
    expect(conv(q)).toMatch(/Give v with its sign/);
    expect(Math.abs(traceThinElement({ kind: concave ? 'concave-lens' : 'convex-lens', f, u: -a! }).v - v)).toBeLessThan(1e-6 * Math.abs(v));
    expectNumeric(q, v);
    expectMistakes(q, { 'Put u in as a positive number': lensV(a!, f), 'Used the mirror formula': mirrorV(-a!, f), 'Gave v the wrong sign': -v, 'Gave the concave lens a positive f': lensV(-a!, F!), 'Gave 1/v as v': 1 / v });
    if (q.figure?.type === 'optics') for (const key of ['image', 'v', 'hi']) expect(q.figure.labels[key], `${q.id} labels ${key}`).toBeUndefined();
  },
  'lens-height': (q, tag) => {
    const [h, a, F] = sizes(q.prompt);
    const concave = isConcave(q.prompt);
    const f = concave ? -F! : F!;
    const v = lensV(-a!, f);
    tag(`${concave ? 'concave' : 'convex'}-${v > 0 ? 'real' : 'virtual'}`);
    expect(conv(q)).toMatch(/with its sign \(negative means inverted\)/);
    expectNumeric(q, (v / -a!) * h!);
    expectMistakes(q, { 'Used m = −v/u': (-v / -a!) * h!, 'Left out the sign': Math.abs((v / -a!) * h!), 'Turned the ratio upside down': (-a! / v) * h! });
  },
  'lens-maker-f': (q, tag) => {
    const p = q.prompt;
    const index = nums(p).at(-1)!;
    expect(index).toBe(1.5);
    const [a, second] = nums(p);
    let R1: number;
    let R2: number;
    if (p.includes('plano-convex')) [R1, R2] = [a!, Infinity];
    else if (p.includes('plano-concave')) [R1, R2] = [-a!, Infinity];
    else {
      const b = p.includes('each have') ? a! : second!;
      [R1, R2] = p.includes('concave') ? [-a!, b] : [a!, -b];
    }
    const shape = (p.match(/(equiconvex|equiconcave|biconvex|biconcave|plano-convex|plano-concave)/) ?? [''])[0];
    tag(shape);
    const f = 1 / ((index - 1) * (1 / R1 - 1 / R2));
    expect(conv(q)).toMatch(/Give f with its sign/);
    expectNumeric(q, f);
    const r2Wrong = (q as NumericQuestion).errors.find((e) => e.mistake === 'Gave R₂ the wrong sign');
    if (r2Wrong) expect(r2Wrong.why, `${q.id}: R₂ sign stated for this shape`).toMatch(R2 > 0 ? /R₂ > 0/ : /R₂ < 0/);
  },
  'lens-maker-n': (q, tag) => {
    const p = q.prompt;
    const ns = nums(p);
    const f = ns.at(-1)!;
    const a = ns[0]!;
    const b = p.includes('each have') ? a : ns[1]!;
    tag(a === b ? 'equal' : 'unequal');
    const n = 1 + 1 / (f * (1 / a + 1 / b));
    expect(!(Math.abs(n - 1.5) < 1e-9 && a * b === 150 && a + b === 25), 'the reprint’s worked example').toBe(true);
    expectNumeric(q, n);
  },
  'lens-in-liquid': (q, tag) => {
    const [ng, fa, nw] = nums(q.prompt);
    tag(String(ng));
    expect(!(ng === 1.5 && fa === 20), 'the reprint’s worked example').toBe(true);
    expect(conv(q)).toMatch(/calculator may be used/);
    expectNumeric(q, (fa! * (ng! - 1)) / (ng! / nw! - 1));
  },
  'lens-power': (q, tag) => {
    const convex = q.prompt.includes('convex');
    const [x] = nums(q.prompt);
    if (q.prompt.includes('What is its power')) {
      tag(`${convex ? 'convex' : 'concave'}-power`);
      expect(x, 'f = 0.5 m is the reprint’s worked example').not.toBe(50);
      expectNumeric(q, 100 / (convex ? x! : -x!));
    } else {
      tag(`${convex ? 'convex' : 'concave'}-focal`);
      expect(Math.sign(x!)).toBe(convex ? 1 : -1);
      expectNumeric(q, 100 / x!);
    }
    expect(conv(q)).toMatch(/with its sign/);
  },
  'contact-pair': (q, tag) => {
    const [F1, F2] = nums(q.prompt);
    const concave = q.prompt.includes('thin concave');
    const askPower = q.prompt.includes('power P');
    tag(`${concave ? 'concave' : 'convex'}-${askPower ? 'P' : 'f'}`);
    expect(!(F1 === 30 && F2 === 20 && concave), 'the reprint’s exercise').toBe(true);
    const P = 100 / F1! + 100 / (concave ? -F2! : F2!);
    expectNumeric(q, askPower ? P : 100 / P);
    expect(conv(q)).toMatch(/with its sign/);
  },
  'contact-image': (q, tag) => {
    const [F1, F2, a] = nums(q.prompt);
    const f = 1 / (1 / F1! - 1 / F2!);
    const v = lensV(-a!, f);
    tag(v > 0 ? 'real' : 'virtual');
    expect(Math.abs(traceSystem([{ kind: 'convex-lens', f: F1!, x: 0 }, { kind: 'concave-lens', f: -F2!, x: 0 }], -a!).v - v)).toBeLessThan(1e-6 * Math.abs(v));
    expect(conv(q)).toMatch(/Give v with its sign/);
    expectNumeric(q, v);
  },
  'prism-deviation': (q, tag) => {
    const ns = nums(q.prompt);
    if (q.prompt.includes('angle of deviation')) {
      tag('deviation');
      const [A, i, e] = ns;
      // The printed emergence is what glass of n = 1.5 really gives, to the whole degree.
      const r1 = Math.asin(Math.sin(deg(i!)) / 1.5);
      const eTrue = (Math.asin(1.5 * Math.sin(deg(A!) - r1)) * 180) / Math.PI;
      expect(Math.abs(eTrue - e!)).toBeLessThanOrEqual(0.5);
      expectNumeric(q, i! + e! - A!);
    } else {
      tag('r2');
      const [A, r1] = ns;
      expectNumeric(q, A! - r1!);
    }
  },
  'thin-prism': (q) => {
    const [A, n] = nums(q.prompt);
    expectNumeric(q, (n! - 1) * A!);
  },
  'prism-index': (q, tag) => {
    const [A, D, top, sTop, half, sHalf] = nums(q.prompt);
    tag(String(A));
    expect(top).toBe((A! + D!) / 2);
    expect(half).toBe(A! / 2);
    expect(Math.abs(Math.sin(deg(top!)) - sTop!)).toBeLessThan(5e-4);
    expect(Math.abs(Math.sin(deg(half!)) - sHalf!)).toBeLessThan(5e-4);
    expect(!(A === 60 && D === 40), 'the reprint’s exercise').toBe(true);
    expectNumeric(q, sTop! / sHalf!);
  },
  magnifier: (q, tag) => {
    const [f] = nums(q.prompt);
    const near = q.prompt.includes('least distance');
    tag(near ? 'near' : 'infinity');
    expectNumeric(q, near ? 1 + 25 / f! : 25 / f!);
  },
  microscope: (q) => {
    const [fo, fe, L, D] = nums(q.prompt);
    expect(D).toBe(25);
    expectNumeric(q, (L! / fo!) * (D! / fe!));
  },
  'microscope-object': (q) => {
    const [fo, fe, s] = nums(q.prompt);
    const u = 1 / (1 / (s! - fe!) - 1 / fo!);
    // With the object there, the final image is at infinity.
    expect(Math.abs(traceSystem([{ kind: 'convex-lens', f: fo!, x: 0 }, { kind: 'convex-lens', f: fe!, x: s! }], u).v)).toBeGreaterThan(1e6);
    expect(conv(q)).toMatch(/Give u with its sign/);
    expectNumeric(q, u);
  },
  telescope: (q, tag) => {
    const [fo, fe] = nums(q.prompt);
    const power = q.prompt.includes('magnifying power');
    tag(power ? 'power' : 'length');
    expect(!(fo === 144 || fo === 140), 'the reprint’s exercises').toBe(true);
    expectNumeric(q, power ? fo! / fe! : fo! + fe!);
  },
  'telescope-image': (q) => {
    const [fo, , H, X] = nums(q.prompt);
    expect(q.prompt).toMatch(/Find the size of the image/);
    expect(conv(q)).toMatch(/without a sign/);
    expectNumeric(q, fo! * (H! / (X! * 1000)));
  },
  'telescope-near': (q) => {
    const [fo, fe, D] = nums(q.prompt);
    expect(D).toBe(25);
    expectNumeric(q, (fo! / fe!) * (1 + fe! / D!));
  },
  'two-lens': (q, tag) => {
    const [a, f1, F2, s] = nums(q.prompt);
    const concave = q.prompt.includes('thin concave');
    const f2 = concave ? -F2! : F2!;
    const v1 = lensV(-a!, f1!);
    const u2 = v1 - s!;
    const v2 = lensV(u2, f2);
    tag(`${concave ? 'concave' : 'convex'}-${u2 > 0 ? 'virtual-object' : 'real-object'}`);
    expect(conv(q)).toMatch(/Give v with its sign/);
    expectNumeric(q, v2);
    expectMistakes(q, {
      'Treated the lenses as in contact': lensV(-a!, 1 / (1 / f1! + 1 / f2)),
      'Did not measure the first image from the second lens': lensV(v1, f2),
      'Gave the virtual object a negative u₂': lensV(-u2, f2),
    });
  },
  displacement: (q) => {
    const [Dist, d] = nums(q.prompt);
    expect(!(Dist === 90 && d === 20), 'the reprint’s exercise').toBe(true);
    expectNumeric(q, (Dist! * Dist! - d! * d!) / (4 * Dist!));
  },
};

/** Natures by region, recomputed from v and m. */
function natureMirror(concave: boolean, a: number, F: number): string {
  const f = concave ? -F : F;
  const v = mirrorV(-a, f);
  const m = -v / -a;
  if (!concave) return 'Virtual, erect and diminished, between P and F behind the mirror';
  if (v > 0) return 'Virtual, erect and magnified, behind the mirror';
  if (Math.abs(Math.abs(m) - 1) < 1e-9) return 'Real, inverted and the same size, at C';
  return Math.abs(m) < 1 ? 'Real, inverted and diminished, between F and C' : 'Real, inverted and magnified, beyond C';
}
function natureLens(concave: boolean, a: number, F: number): string {
  const f = concave ? -F : F;
  const v = lensV(-a, f);
  const m = v / -a;
  if (concave) return 'Virtual, erect and diminished, between F₁ and O';
  if (v < 0) return 'Virtual, erect and magnified, on the same side as the object';
  if (Math.abs(Math.abs(m) - 1) < 1e-9) return 'Real, inverted and the same size, at 2F₂';
  return Math.abs(m) < 1 ? 'Real, inverted and diminished, between F₂ and 2F₂' : 'Real, inverted and magnified, beyond 2F₂';
}

const EXPECTED_TAGS: Record<string, string[]> = {
  'mirror-focal': ['concave', 'convex'],
  'mirror-image': ['concave-real', 'concave-virtual', 'convex-virtual'],
  'mirror-height': ['concave-real', 'concave-virtual', 'convex-virtual'],
  'mirror-object': ['real', 'erect'],
  'light-speed': ['speed', 'index'],
  'apparent-depth': ['index', 'raised', 'apparent'],
  'slab-shift': ['glass', 'water'],
  'critical-index': ['find-n', 'find-sin'],
  'tir-check': ['tir', 'escapes'],
  'light-circle': ['area-glass', 'area-water', 'radius-glass', 'radius-water'],
  'surface-image': ['real', 'virtual'],
  'lens-focal-uv': ['at-2f', 'other'],
  'lens-image': ['convex-real', 'convex-virtual', 'concave-virtual'],
  'lens-height': ['convex-real', 'convex-virtual', 'concave-virtual'],
  'lens-maker-f': ['equiconvex', 'biconvex', 'biconcave', 'plano-convex', 'plano-concave'],
  'lens-maker-n': ['equal', 'unequal'],
  'lens-in-liquid': ['1.5', '1.52', '1.62'],
  'lens-power': ['convex-power', 'concave-power', 'convex-focal', 'concave-focal'],
  'contact-pair': ['concave-P', 'concave-f', 'convex-P', 'convex-f'],
  'contact-image': ['real', 'virtual'],
  'prism-deviation': ['deviation', 'r2'],
  'prism-index': ['50', '60'],
  magnifier: ['near', 'infinity'],
  telescope: ['power', 'length'],
  'two-lens': ['concave-real-object', 'concave-virtual-object', 'convex-real-object', 'convex-virtual-object'],
};

describe('phy12-09 probes: answers recomputed from the printed prompt', () => {
  it('has a probe for every numeric template', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) expect(PROBES[t.id.replace(`${CH}.`, '')], t.id).toBeDefined();
  });

  it.each(Object.keys(PROBES))('%s', (name) => {
    const seen = new Set<string>();
    for (const seed of SEEDS) PROBES[name]!(build(name, seed), (t) => seen.add(t));
    for (const t of EXPECTED_TAGS[name] ?? []) expect([...seen], `${name} never takes branch ${t}`).toContain(t);
  });

  it('mirror-nature names the image its region gives, in every region', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('mirror-nature', seed);
      const [a, F] = sizes(q.prompt);
      const want = natureMirror(isConcave(q.prompt), a!, F!);
      seen.add(want);
      expect(chosen(q), q.prompt).toBe(want);
    }
    expect(seen.size).toBe(5);
  });

  it('lens-nature names the image its region gives, in every region', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('lens-nature', seed);
      const [a, F] = sizes(q.prompt);
      const want = natureLens(isConcave(q.prompt), a!, F!);
      seen.add(want);
      expect(chosen(q), q.prompt).toBe(want);
    }
    expect(seen.size).toBe(5);
  });

  it('a numeric answer that can be negative is always asked for with its sign', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      const qs = SEEDS.slice(0, 80).map((s) => buildQuestion(t, s).question as NumericQuestion);
      if (qs.some((q) => q.exact! < 0)) for (const q of qs) expect(conv(q), `${q.id}: ${q.prompt}`).toMatch(/with its sign/);
    }
  });

  it('only entrance items say a calculator may be used', () => {
    for (const t of templates) {
      const q = buildQuestion(t, 7).question;
      if (/calculator/.test(conv(q))) expect(t.learningStage, t.id).toBe('entrance');
    }
  });
});

describe('phy12-09 probes: hand-written items', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:${CH}:${String(k).padStart(2, '0')}`)!;

  it('hw:12 options are the results of their named mistakes', () => {
    const q = hw(12) as McqQuestion;
    const text = (id: string) => q.options.find((o) => o.id === id)!.text;
    expect(text(q.answer)).toBe('a diverging lens of focal length 50 cm');
    const by = (m: string) => text(q.errors.find((e) => e.mistake === m)!.value);
    expect(by('Added the powers without signs')).toBe('a converging lens of focal length 12.5 cm'); // 3 + 5 = 8 D
    expect(by('Lost the sign of the result')).toBe('a converging lens of focal length 50 cm');
    expect(by('Read 1/P as centimetres')).toBe('a diverging lens of focal length 0.5 cm'); // 1/2 read as cm
  });

  it('hw:30 options are the results of their named mistakes', () => {
    const q = hw(30) as McqQuestion;
    const text = (id: string) => q.options.find((o) => o.id === id)!.text;
    const by = (m: string) => text(q.errors.find((e) => e.mistake === m)!.value);
    // Convex 20 cm, concave −10 cm, 10 cm apart: v₁ = 20, u₂ = +10, 1/v₂ = 1/(−10) + 1/10 = 0.
    expect(lensV(10, -10)).toBe(Infinity);
    expect(text(q.answer)).toMatch(/^At infinity/);
    expect(lensV(-Infinity, 1 / (1 / 20 - 1 / 10))).toBeCloseTo(-20); // as if in contact: 20 cm in front
    expect(by('Treated the lenses as in contact')).toBe('20 cm in front of the concave lens');
    expect(lensV(-10, -10)).toBeCloseTo(-5); // u₂ = −10: 5 cm in front
    expect(by('Gave the virtual object a negative u₂')).toBe('5 cm in front of the concave lens');
    expect(by('Ignored the second lens')).toBe('10 cm beyond the concave lens'); // the first lens's focus
  });

  it('hw:18 has no two steps that could be swapped', () => {
    const q = hw(18);
    expect(q.kind).toBe('order');
    if (q.kind === 'order') expect(q.answer).toEqual(['diagram', 'triangles', 'equate', 'signs', 'result']);
  });

  it('long answers add up to the marks their prompts state', () => {
    for (const q of pack.handwritten) {
      if (q.kind !== 'long') continue;
      const stated = q.prompt.match(/\((\d+) marks\)/);
      if (stated) expect(q.marks, q.id).toBe(Number(stated[1]));
    }
  });
});

describe('phy12-09 probes: scope', () => {
  const tpl = new Map(templates.map((t) => [t.id, t]));
  const entranceOnly = (q: Question) => !q.exams.includes('cbse12') || q.conceptId === 'lens-systems' || q.learningStage === 'entrance';

  it('no CBSE level and not the checkpoint ever draws an entrance concept or item', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance')) {
      for (let attempt = 1; attempt <= 40; attempt++) {
        for (const q of planSession(pack, templates, level, 'probe', attempt).questions) expect(entranceOnly(q), `${level.id} → ${q.id}`).toBe(false);
      }
    }
  });

  it('instrument items never carry JEE Advanced, and the near-point telescope is a CBSE item', () => {
    for (const t of templates.filter((x) => x.conceptId === 'microscope' || x.conceptId === 'telescope')) expect(t.exams, t.id).not.toContain('jee-adv');
    expect(tpl.get(`${CH}.telescope-near`)!.exams).toContain('cbse12');
  });
});

// ── The lab, run on the rayoptics model ────────────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const STATE_KEYS = new Set(['u', 'incidence', 'prismIncidence']);
const BASE: RayOpticsParams = { ...rayOpticsModel.defaultParams, ...(lab.simulation.params as Partial<RayOpticsParams>) };

/** The model's results after applying `set` (state and params by variable id) on top of `from`. */
function at(set: Record<string, unknown>, from: { state: RayOpticsState; params: RayOpticsParams } = { state: rayOpticsModel.initialize(BASE), params: BASE }) {
  let state = from.state;
  const params = { ...from.params };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = rayOpticsModel.setVariable(state, k, v as number, params);
  return { state, params, r: rayOpticsModel.derive(state, params) as unknown as Record<string, number> };
}
const shown = (r: Record<string, number>) => lab.activities.explain.filter((e) => !e.when || evaluateCondition(e.when, { results: r })).map((e) => e.id);

describe('phy12-09 probes: the lab', () => {
  it('every Watch step says what the model shows', () => {
    let s = at({});
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps[0]!.f).toBe(-15);
    expect(steps[1]!.v).toBeCloseTo(-20, 9);
    expect(steps[1]!.m).toBeCloseTo(-1 / 3, 9);
    expect(steps[2]!.v).toBeCloseTo(30, 9);
    expect(steps[2]!.m).toBeCloseTo(3, 9);
    expect(steps[2]!.real).toBe(0);
    expect(steps[3]!.lensFocal).toBeCloseTo(20, 9);
    expect(steps[3]!.v).toBeCloseTo(60, 9);
    expect(steps[3]!.m).toBeCloseTo(-2, 9);
    expect(steps[4]!.refraction).toBeCloseTo(48.6, 1);
    expect(steps[5]!.tir).toBe(1);
    expect(steps[5]!.critical).toBeCloseTo(41.8, 1);
    expect(steps[6]!.atMinimum).toBe(1);
    expect(steps[6]!.minIncidence).toBeCloseTo(48.6, 1);
    expect(steps[6]!.minDeviation).toBeCloseTo(37.2, 1);
    expect(steps[7]!.telescopePower).toBe(20);
    expect(steps[7]!.scopeLength).toBe(105);
  });

  it('every Predict explanation gives the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r[p.quantity]!, at({ [p.variable]: p.to }, given).r[p.quantity]!];
    };
    const [e1, e2] = run('closer-object');
    expect(e1).toBeCloseTo(1 / 3, 9);
    expect(e2).toBeCloseTo(3, 9);
    const [f1, f2] = run('denser-glass');
    expect(f1).toBeCloseTo(20, 9);
    expect(f2).toBeCloseTo(12.5, 9);
    const [d1, d2] = run('sharper-prism');
    expect(Math.round(d1!)).toBe(30);
    expect(Math.round(d2!)).toBe(37);
    const [m1, m2] = run('shorter-objective');
    expect(m1).toBeCloseTo(80, 9);
    expect(m2).toBeCloseTo(160, 9);
  });

  it('every Challenge success line is what the model shows at the goal', () => {
    expect(at({ element: 'convex-lens', radius: 20, index: 1.5, partner: 0, u: -30 }).r.m).toBeCloseTo(-2, 9);
    expect(at({ element: 'convex-lens', radius: 20, index: 1.5, partner: 0, u: -30 }).r.v).toBeCloseTo(60, 9);
    expect(at({ instrument: 'telescope', objective: 100, eyepiece: 5 }).r.magnifyingPower).toBe(20);
    const sym = at({ prismAngle: 60, index: 1.5, prismIncidence: 48.5 }).r;
    expect(sym.atMinimum).toBe(1);
    expect(sym.minDeviation).toBeCloseTo(37.2, 1);
  });

  it('the experiment rows all give f = −15 cm', () => {
    for (const u of [-90, -60, -45, -25]) {
      const r = at({ element: 'concave-mirror', radius: 30, u }).r;
      expect((r.u! * r.v!) / (r.u! + r.v!)).toBeCloseTo(-15, 9);
    }
  });

  it('no Explain card shows a number the model reports only as a placeholder', () => {
    // Plane mirror (f = ∞ reported as 0): no "f = 0 cm".
    const plane = at({ element: 'plane-mirror', u: -40 }).r;
    expect(shown(plane)).not.toContain('signs');
    expect(shown(plane)).toContain('plane-image');
    expect(plane.v).toBeCloseTo(40, 9);
    // Object at the focus of a concave mirror and of a convex lens (image at infinity reported as v = 0).
    for (const set of [{ element: 'concave-mirror', radius: 30, u: -15 }, { element: 'convex-lens', radius: 20, index: 1.5, partner: 0, u: -20 }]) {
      const r = at(set).r;
      expect(r.atInfinity).toBe(1);
      expect(shown(r)).toEqual(expect.arrayContaining(['at-focus']));
      for (const id of ['signs', 'mirror-image', 'lens-image']) expect(shown(r)).not.toContain(id);
    }
    // A lens pair of no power (f reported as 0).
    const afocal = at({ element: 'convex-lens', radius: 20, index: 1.5, partner: -5 }).r;
    expect(afocal.afocal).toBe(1);
    expect(shown(afocal)).not.toContain('signs');
    // Total internal reflection (r reported as 0): the Watch step at 45° in glass.
    const tir = at({ medium: 'glass', direction: 'out', incidence: 45 }).r;
    expect(shown(tir)).not.toContain('boundary');
    expect(shown(tir)).toContain('boundary-tir');
    // A ray trapped in the prism (deviation reported as 0), and a prism no ray gets through.
    const trapped = at({ prismAngle: 60, index: 1.5, prismIncidence: 10 }).r;
    expect(trapped.emerges).toBe(0);
    expect(shown(trapped)).toContain('prism-trapped');
    expect(shown(trapped)).not.toContain('through-prism');
    expect(at({ prismAngle: 60, index: 1.5, prismIncidence: 89 }).r.emerges, 'a larger incidence lets it out').toBe(1);
    const blocked = at({ prismAngle: 75, index: 2, prismIncidence: 60 }).r;
    expect(blocked.prismBlocked).toBe(1);
    expect(shown(blocked)).toContain('prism-blocked');
    expect(shown(blocked)).not.toContain('prism-trapped');
  });
});
