import type { LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition, type Condition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { efieldModel, type EfieldParams, type EfieldState } from '@centum/physics-models';
import { UNITS, formatNumber, formatSignificant, isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-1 (rulings-2-phy12-01). Each probe reads the numbers a learner sees in the printed prompt
 * with its own regular expressions (not the kit's readNumbers) and works the answer by its own route: forces and
 * fields as vector sums over the charges at coordinates of its own choosing, every direction taken from the signs and
 * positions the prompt prints, torques as r × F summed over the two ends, Gauss items from q/ε₀, and the constant the
 * prompt states (1/4πε₀ = 9 × 10⁹, ε₀ = 8.854 × 10⁻¹², e = 1.6 × 10⁻¹⁹ C, mₑ = 9.1 × 10⁻³¹ kg). CBSE items are also
 * worked by hand with √2 = 1.414 and √3 = 1.732 where the conventions give them, and must give the same key. Seeds
 * start after the report's 1–3, and every branch a generator can take is forced to appear. The lab is run on the
 * efield model, and its Explain cards are filled as the app fills them.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const CH = 'phy12-01';
const K9 = 9e9;
const E0 = 8.854e-12;
const QE = 1.6e-19;
const ME = 9.1e-31;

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

/** The captures of `re` in `text`; fails the probe if the prompt does not print them. */
function grab(text: string, re: RegExp): string[] {
  const m = re.exec(text);
  expect(m, `${re} in: ${text}`).not.toBeNull();
  return m!.slice(1);
}
/** A printed signed number: "+4", "−4" (U+2212) or "-4". */
const signedNum = (s: string) => Number(s.replace('−', '-').replace('+', ''));
/** A value printed as TeX: a plain number, or a\times10^{b}. */
function texNum(s: string): number {
  const m = /^(-?[\d.]+)\\times10\^\{(-?\d+)\}$/.exec(s.trim());
  if (m) return Number(m[1]) * 10 ** Number(m[2]);
  expect(/^-?[\d.]+$/.test(s.trim()), `a plain number: ${s}`).toBe(true);
  return Number(s);
}

type V2 = [number, number];
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const len = (a: V2) => Math.hypot(a[0], a[1]);
/** Coulomb's field (N/C) at p from charge q (C) at c, by k q r̂ / r² with the stated k. */
function fieldFrom(q: number, c: V2, p: V2): V2 {
  const d: V2 = [p[0] - c[0], p[1] - c[1]];
  const r = len(d);
  return [(K9 * q * d[0]) / r ** 3, (K9 * q * d[1]) / r ** 3];
}
const fieldOf = (cs: { q: number; at: V2 }[], p: V2) => cs.reduce<V2>((s, c) => add(s, fieldFrom(c.q, c.at, p)), [0, 0]);

interface Expectation {
  /** The answer from the printed prompt, worked independently. */
  x: number;
  /** For a CBSE item: the same answer worked by hand with the constants the conventions state. */
  hand?: number;
  uses?: ('root2' | 'root3')[];
  /** The Coulomb constant the prompt must state. */
  constant?: 'k' | 'eps0';
}
const CONSTANT_TEXT = { root2: '√2 = 1.414', root3: '√3 = 1.732' } as const;
const K_TEXT = '1/(4πε₀) = 9 × 10⁹';
const EPS_TEXT = 'ε₀ = 8.854 × 10⁻¹²';

function expectNumeric(q: Question, e: Expectation) {
  const nq = q as NumericQuestion;
  const { x } = e;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(x), 1e-300));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  const conv = nq.conventions.join(' ');
  expect(conv, `${q.id}: states its precision`).toMatch(/significant figures/);
  for (const err of nq.errors) expect(Math.abs(err.value - x), `${q.id}: wrong option ${err.value} too near the answer`).toBeGreaterThan(0.02 * Math.abs(x));
  // es-authoring: k and 1/4πε₀ differ by 0.13%, so the prompt states the one its answer used, and only that one.
  if (e.constant === 'k') expect(conv.includes(K_TEXT) && !conv.includes(EPS_TEXT), `${q.id}: states k only`).toBe(true);
  if (e.constant === 'eps0') expect(conv.includes(EPS_TEXT) && !conv.includes(K_TEXT), `${q.id}: states ε₀ only`).toBe(true);
  if (q.exams.includes('cbse12')) {
    expect(conv, `${q.id}: a CBSE item never says a calculator may be used`).not.toMatch(/calculator/);
    const hand = e.hand ?? x;
    expect(roundSig(hand, nq.sigFigs ?? 3), `${q.id}: by hand ${hand} vs key ${nq.answer} | ${q.prompt}`).toBe(nq.answer);
    for (const c of e.uses ?? []) expect(conv, `${q.id}: states ${CONSTANT_TEXT[c]}`).toContain(CONSTANT_TEXT[c]);
  }
}

const SUB = { '₁': 0, '₂': 1, '₃': 2 } as const;

/** The printed equilateral triangle: side (m) and signed charges (C), q₁ top, q₂ bottom left, q₃ bottom right. */
function triangleOf(p: string) {
  const [a] = grab(p, /side (\d+) cm/);
  const qs = grab(p, /q₁ = ([+−]\d+) µC at the top, q₂ = ([+−]\d+) µC at the bottom left and q₃ = ([+−]\d+) µC at the bottom right/).map((s) => signedNum(s) * 1e-6);
  const side = Number(a) / 100;
  // My own frame: the base on y = 0 from x = 0 to x = side; the apex above its midpoint.
  const at: V2[] = [
    [side / 2, (side * Math.sqrt(3)) / 2],
    [0, 0],
    [side, 0],
  ];
  return { side, qs, at };
}
/** The net force on charge i (N) from the others. */
const forceOn = (qs: number[], at: V2[], i: number) =>
  qs.reduce<V2>((s, q, j) => (j === i ? s : add(s, fieldFrom(q, at[j]!, at[i]!))), [0, 0]).map((v) => v * qs[i]!) as V2;

const NUMERIC: Record<string, (q: Question) => Expectation> = {
  'coulomb-force': (q) => {
    const [a, b, r] = grab(q.prompt, /spheres to [+−](\d+) µC and [+−](\d+) µC and holds them with their centres (\d+) cm apart/);
    return { x: (K9 * Number(a) * 1e-6 * Number(b) * 1e-6) / (Number(r) / 100) ** 2, constant: 'k' };
  },
  'coulomb-scale': (q) => {
    expect(q.prompt, q.id).not.toMatch(/made 1 times/);
    const [F0] = grab(q.prompt, /a force of (\d+) N on each other/);
    const a = /first charge is made (\d+) times as large/.exec(q.prompt)?.[1];
    if (!a) expect(q.prompt).toMatch(/The first charge is left as it was/);
    const b = /the second (\d+) times as large/.exec(q.prompt)?.[1];
    if (!b) expect(q.prompt).toMatch(/the second is left as it was/);
    const [c] = grab(q.prompt, /changed to ([\d.]+) times what it was/);
    // Coulomb's law at the old and new values, with any common k and r: the ratio is all that matters.
    const old = (K9 * 1 * 1) / 1 ** 2;
    const now = (K9 * Number(a ?? 1) * Number(b ?? 1)) / Number(c) ** 2;
    return { x: (Number(F0) * now) / old };
  },
  'coulomb-distance': (q) => {
    const [a, b, F] = grab(q.prompt, /of \+(\d+) µC and \+(\d+) µC repel each other with a force of ([\d.]+) N in air/);
    return { x: Math.sqrt((K9 * Number(a) * 1e-6 * Number(b) * 1e-6) / Number(F)) * 100, constant: 'k' };
  },
  'line-force': (q) => {
    const qs = grab(q.prompt, /q₁ = ([+−]\d+) µC, q₂ = ([+−]\d+) µC, q₃ = ([+−]\d+) µC/).map((s) => signedNum(s) * 1e-6);
    const [d12, d23] = grab(q.prompt, /from q₁ to q₂ is (\d+) cm and from q₂ to q₃ is (\d+) cm/).map(Number);
    const [who] = grab(q.prompt, /net force on q([₁₂₃])\?$/);
    // My frame: q₃ at the origin, the others to its left.
    const at: V2[] = [[-(d12! + d23!) / 100, 0], [-d23! / 100, 0], [0, 0]];
    return { x: len(forceOn(qs, at, SUB[who as keyof typeof SUB])), constant: 'k' };
  },
  'balance-point': (q) => {
    const [q1, q2, d] = grab(q.prompt, /q₁ = ([+−]\d+) µC and q₂ = ([+−]\d+) µC are fixed (\d+) cm apart/).map(signedNum);
    expect(Math.sign(q1!), 'like charges').toBe(Math.sign(q2!));
    // Equal pulls: |q₁|/x² = |q₂|/(d − x)², so x = d√|q₁| / (√|q₁| + √|q₂|).
    const s1 = Math.sqrt(Math.abs(q1!));
    const s2 = Math.sqrt(Math.abs(q2!));
    return { x: (d! * s1) / (s1 + s2) };
  },
  'triangle-force': (q) => {
    const { side, qs, at } = triangleOf(q.prompt);
    const x = len(forceOn(qs, at, 0));
    const F = (K9 * qs[0]! * qs[0]!) / side ** 2;
    const like = Math.sign(qs[1]!) === Math.sign(qs[2]!);
    return like ? { x, hand: 1.732 * F, uses: ['root3'], constant: 'k' } : { x, hand: F, constant: 'k' };
  },
  'point-field': (q) => {
    const [, size, , r] = grab(q.prompt, /carries a charge of ([+−])(\d+) nC\. A test charge of \+(\d+) nC is placed (\d+) cm from it in air/);
    return { x: len(fieldFrom(Number(size) * 1e-9, [0, 0], [Number(r) / 100, 0])), constant: 'k' };
  },
  'field-force': (q) => {
    if ((q as NumericQuestion).unit === 'N') {
      const [E, , size] = grab(q.prompt, /field of \$(.+?)\$ N\/C points to the right\. A small drop carrying ([+−])(\d+) µC/);
      return { x: Number(size) * 1e-6 * texNum(E!) };
    }
    const [, size, F] = grab(q.prompt, /a charge of ([+−])(\d+) µC, held at a point P, feels an electric force of \$(.+?)\$ N/);
    // The printed force is rounded to 3 figures; the key is the field the generator built it from, which the printed
    // force reproduces to that rounding.
    const fromPrint = texNum(F!) / (Number(size) * 1e-6);
    const nq = q as NumericQuestion;
    expect(Math.abs(fromPrint - nq.exact!) / nq.exact!, q.id).toBeLessThan(2e-3);
    expect(roundSig(fromPrint, 3), q.id).toBe(nq.answer);
    return { x: nq.exact! };
  },
  'midpoint-field': (q) => {
    const [q1, q2, d] = grab(q.prompt, /q₁ = ([+−]\d+) nC and q₂ = ([+−]\d+) nC are (\d+) cm apart/).map(signedNum);
    const D = d! / 100;
    return { x: len(fieldOf([{ q: q1! * 1e-9, at: [0, 0] }, { q: q2! * 1e-9, at: [D, 0] }], [D / 2, 0])), constant: 'k' };
  },
  'null-point': (q) => {
    const [q1, q2, d] = grab(q.prompt, /q₁ = ([+−]\d+) µC and q₂ = ([+−]\d+) µC are fixed (\d+) cm apart/).map(signedNum);
    const like = Math.sign(q1!) === Math.sign(q2!);
    expect(q.prompt.includes('between them'), q.id).toBe(like);
    // My own search: bisection for E = 0 along the line, from the smaller charge, inside the gap or beyond it.
    const small = Math.abs(q1!) < Math.abs(q2!) ? 0 : d!;
    const big = small === 0 ? d! : 0;
    const away = Math.sign(small - big);
    const charges = [
      { q: q1! * 1e-6, at: [0, 0] as V2 },
      { q: q2! * 1e-6, at: [d! / 100, 0] as V2 },
    ];
    const Ex = (s: number) => fieldOf(charges, [(small + (like ? -away : away) * s) / 100, 0])[0];
    let lo = 1e-6;
    let hi = like ? d! - 1e-6 : 10 * d!;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(Ex(mid)) === Math.sign(Ex(lo))) lo = mid;
      else hi = mid;
    }
    return { x: (lo + hi) / 2 };
  },
  'square-field': (q) => {
    const [a] = grab(q.prompt, /side (\d+) cm/);
    const qs = grab(q.prompt, /q₁ = ([+−]\d+) nC \(top left\), q₂ = ([+−]\d+) nC \(top right\), q₃ = ([+−]\d+) nC \(bottom right\), q₄ = ([+−]\d+) nC \(bottom left\)/).map((s) => signedNum(s) * 1e-9);
    const s = Number(a) / 100;
    // My frame: the bottom-left corner at the origin.
    const at: V2[] = [[0, s], [s, s], [s, 0], [0, 0]];
    const x = len(fieldOf(qs.map((v, i) => ({ q: v, at: at[i]! })), [s / 2, s / 2]));
    const one = (K9 * Math.abs(qs[0]!)) / (s * s / 2);
    const both = Math.sign(qs[0]!) !== Math.sign(qs[2]!) && Math.sign(qs[1]!) !== Math.sign(qs[3]!);
    return both ? { x, hand: 2 * 1.414 * one, uses: ['root2'], constant: 'k' } : { x, hand: 2 * one, constant: 'k' };
  },
  'dipole-moment': (q) => {
    const [size, unit, d] = grab(q.prompt, /Charges of \+(\d+) (nC|µC) and −\d+ (?:nC|µC) are held (\d+) cm apart/);
    return { x: Number(size) * (unit === 'nC' ? 1e-9 : 1e-6) * (Number(d) / 100) };
  },
  'dipole-far-field': (q) => {
    const [p, r] = grab(q.prompt, /moment \$(.+?)\$ C m lies in air\. Find the size of its electric field at a point .*?, (\d+) cm from its centre/);
    const R = Number(r) / 100;
    // A very short pair of the printed moment, summed charge by charge.
    const d = R * 1e-6;
    const Q = texNum(p!) / d;
    const P: V2 = /on its axis/.test(q.prompt) ? [R, 0] : [0, R];
    const x = len(fieldOf([{ q: -Q, at: [-d / 2, 0] }, { q: Q, at: [d / 2, 0] }], P));
    const exact = /on its axis/.test(q.prompt) ? (2 * K9 * texNum(p!)) / R ** 3 : (K9 * texNum(p!)) / R ** 3;
    expect(Math.abs(x - exact) / exact, 'the point dipole is the short pair').toBeLessThan(1e-8);
    return { x: exact, constant: 'k' };
  },
  'dipole-exact': (q) => {
    const [size, sep] = grab(q.prompt, /Charges of −(\d+) nC and \+\d+ nC are (\d+) cm apart/);
    const [r] = grab(q.prompt, /P is (\d+) cm from their midpoint O/);
    const h = Number(sep) / 200;
    const R = Number(r) / 100;
    const Q = Number(size) * 1e-9;
    const axial = /on the axis of the pair, on the side of the positive charge/.test(q.prompt);
    expect(axial || /on the perpendicular bisector/.test(q.prompt), q.id).toBe(true);
    const P: V2 = axial ? [R, 0] : [0, R];
    return { x: len(fieldOf([{ q: -Q, at: [-h, 0] }, { q: Q, at: [h, 0] }], P)), constant: 'k' };
  },
  'dipole-torque': (q) => {
    const [size, d] = grab(q.prompt, /charges \+(\d+) µC and −\d+ µC, (\d+) cm apart/);
    const [E, th] = grab(q.prompt, /field of \$(.+?)\$ N\/C with its axis at (\d+)° to the field/);
    const Q = Number(size) * 1e-6;
    const half = Number(d) / 200;
    const t = (Number(th) * Math.PI) / 180;
    const field = texNum(E!);
    // r × F about the centre for each end, E along +x: +q at +half(cos t, sin t), −q opposite.
    const tz = (r: V2, F: V2) => r[0] * F[1] - r[1] * F[0];
    const plus: V2 = [half * Math.cos(t), half * Math.sin(t)];
    const minus: V2 = [-plus[0], -plus[1]];
    const x = Math.abs(tz(plus, [Q * field, 0]) + tz(minus, [-Q * field, 0]));
    const hand = Q * 2 * half * field * (Number(th) === 90 ? 1 : 0.5);
    return { x, hand };
  },
  'torque-angle': (q) => {
    const [p, E, tau] = grab(q.prompt, /moment \$(.+?)\$ C m sits in a uniform field of \$(.+?)\$ N\/C and feels a torque of \$(.+?)\$ N m/).map(texNum);
    // asin is steep at 1, so a ratio within rounding of 1 is 1 (the printed τ is pE to 3 figures, exactly).
    const ratio = tau! / (p! * E!);
    const s = ratio > 1 - 1e-12 ? 1 : ratio;
    const acute = (Math.asin(s) * 180) / Math.PI;
    if (Math.abs(acute - 90) > 1e-6) expect(/acute|obtuse/.test(q.prompt), `${q.id}: says which of the two angles`).toBe(true);
    return { x: Number((/obtuse/.test(q.prompt) ? 180 - acute : acute).toFixed(9)) };
  },
  'plane-flux': (q) => {
    const [A, E, ang, ref] = grab(q.prompt, /area (\d+) cm² is held in a uniform electric field of (\d+) N\/C, so that the field makes (\d+)° with the (plane|normal)/);
    const fromNormal = ref === 'normal' ? Number(ang) : 90 - Number(ang);
    const cos = { 0: 1, 60: 0.5 }[fromNormal]!;
    expect(cos, `${q.id}: angle with the normal ${fromNormal}`).toBeDefined();
    return { x: Number(E) * Number(A) * 1e-4 * cos };
  },
  'gauss-flux': (q) => {
    const [a, b] = grab(q.prompt, /around two point charges, ([+−]\d+) µC and ([+−]\d+) µC\. A third charge, [+−]\d+ µC, lies outside it/).map(signedNum);
    return { x: ((a! + b!) * 1e-6) / E0, constant: 'eps0' };
  },
  'cube-face-flux': (q) => {
    const [c] = grab(q.prompt, /charge of ([+−]\d+) nC sits at the centre of a closed cubical box/).map(signedNum);
    return { x: (c! * 1e-9) / E0 / 6, constant: 'eps0' };
  },
  'line-field': (q) => {
    const [lam, unit, r] = grab(q.prompt, /along it, λ = [+−](\d+) (µC|nC)\/m\. What is the size of its electric field at a point (\d+) cm from the wire/);
    return { x: (2 * K9 * Number(lam) * (unit === 'nC' ? 1e-9 : 1e-6)) / (Number(r) / 100), constant: 'k' };
  },
  'sheet-charge': (q) => {
    const [, E] = grab(q.prompt, /(\d+) cm from the sheet \(far from its edges\) is \$(.+?)\$ N\/C/);
    return { x: 2 * E0 * texNum(E!), constant: 'eps0' };
  },
  'shell-field': (q) => {
    const [R, , Q, r] = grab(q.prompt, /radius (\d+) cm carries a charge of ([+−])(\d+) nC spread evenly over it\. What is the size of its electric field at a point (\d+) cm from its centre/);
    expect(Number(r), 'outside the shell').toBeGreaterThan(Number(R));
    return { x: (K9 * Number(Q) * 1e-9) / (Number(r) / 100) ** 2, constant: 'k' };
  },
  'wire-density': (q) => {
    const [L, Q, r] = grab(q.prompt, /rod (\d+) m long with ([\d.]+) µC, spread evenly along it\. .*? a point (\d+) cm from the middle of the rod/);
    return { x: (2 * K9 * ((Number(Q) * 1e-6) / Number(L))) / (Number(r) / 100), constant: 'k' };
  },
  'electron-count': (q) => {
    const [sign, c, way] = grab(q.prompt, /charge of \$(-?)(.+?)\$ C\. How many electrons were (removed from|added to)/);
    expect(way, 'a negative charge means electrons added').toBe(sign === '-' ? 'added to' : 'removed from');
    return { x: texNum(c!) / QE };
  },
  'ring-axis': (q) => {
    const [R, Q, x] = grab(q.prompt, /radius (\d+) cm carries (\d+) nC spread evenly round it\. .*? on its axis, (\d+) cm from its centre/).map(Number);
    // The axial part of each of 720 equal elements; the parts across the axis cancel in pairs.
    const r = R! / 100;
    const X = x! / 100;
    const dq = (Q! * 1e-9) / 720;
    let sum = 0;
    for (let i = 0; i < 720; i++) sum += (K9 * dq * X) / (r * r + X * X) ** 1.5;
    return { x: sum, constant: 'k' };
  },
  'plate-deflection': (q) => {
    const [v, E, L] = grab(q.prompt, /moving at \$(.+?)\$ m\/s, parallel to the plates\. The field between them is (\d+) N\/C, at right angles to the plates, and the plates are (\d+) cm long/);
    const t = Number(L) / 100 / texNum(v!);
    return { x: 0.5 * ((QE * Number(E)) / ME) * t * t * 1000 };
  },
};

const RIGHT = 'To the right (+x)';
const LEFT = 'To the left (−x)';
const UP = 'Up the page (+y)';
const DOWN = 'Down the page (−y)';
const wayOf = (v: V2) => {
  const n = len(v);
  if (Math.abs(v[0]) / n > 0.999999) return v[0] > 0 ? RIGHT : LEFT;
  if (Math.abs(v[1]) / n > 0.999999) return v[1] > 0 ? UP : DOWN;
  return 'oblique';
};

const MCQ: Record<string, (q: Question) => void> = {
  'force-direction': (q) => {
    const { qs, at } = triangleOf(q.prompt);
    expect(chosen(q), q.prompt).toBe(wayOf(forceOn(qs, at, 0)));
  },
  'dipole-field-direction': (q) => {
    const [pw, side] = grab(q.prompt, /moment p pointing (up the page|down the page|to the right|to the left), as in the figure\. P is on its perpendicular bisector, (to the right of|to the left of|above|below) its centre O/);
    const u: V2 = { 'up the page': [0, 1], 'down the page': [0, -1], 'to the right': [1, 0], 'to the left': [-1, 0] }[pw!] as V2;
    const s: V2 = { 'to the right of': [1, 0], 'to the left of': [-1, 0], above: [0, 1], below: [0, -1] }[side!] as V2;
    expect(Math.abs(u[0] * s[0] + u[1] * s[1]), 'P is on the bisector').toBe(0);
    const d = 0.002;
    const E = fieldOf([{ q: -1e-6, at: [(-d / 2) * u[0], (-d / 2) * u[1]] }, { q: 1e-6, at: [(d / 2) * u[0], (d / 2) * u[1]] }], [0.5 * s[0], 0.5 * s[1]]);
    expect(chosen(q), q.prompt).toBe(wayOf(E));
  },
  'torque-direction': (q) => {
    const [th, turn] = grab(q.prompt, /makes (\d+)° with E, turned (anticlockwise|clockwise)/);
    const t = ((turn === 'anticlockwise' ? 1 : -1) * Number(th) * Math.PI) / 180;
    // +q at +(cos t, sin t), −q opposite; E along +x; torque z of r × F about the centre.
    const tz = Math.cos(t) * 0 - Math.sin(t) * 1 + (-Math.cos(t) * 0 - -Math.sin(t) * -1);
    const answer = chosen(q);
    expect(answer.startsWith(tz < 0 ? 'Into the page' : 'Out of the page'), `${q.prompt} → ${answer}`).toBe(true);
    // Clockwise from an anticlockwise p (and the other way) is the turn back towards E.
    expect(answer.endsWith(tz < 0 ? 'clockwise' : 'anticlockwise'), answer).toBe(true);
    for (const o of (q as McqQuestion).options) expect(o.text, 'no option claims a direction of turning it does not have').not.toMatch(/towards E/);
  },
};

describe('phy12-01 probes: every generator is covered', () => {
  it('has a probe for each of the 29 templates', () => {
    const names = templates.map((t) => t.id.replace(`${CH}.`, ''));
    expect(names).toHaveLength(29);
    for (const name of names) expect(name in NUMERIC || name in MCQ, name).toBe(true);
  });
});

describe('phy12-01 probes: answers recomputed from the printed prompt (seeds 4–203)', () => {
  it.each(Object.keys(NUMERIC))('%s', (name) => {
    for (const seed of SEEDS) {
      const q = build(name, seed);
      expectNumeric(q, NUMERIC[name]!(q));
    }
  });
  it.each(Object.keys(MCQ))('%s', (name) => {
    for (const seed of SEEDS) MCQ[name]!(build(name, seed));
  });
  it('a charge figure never prints the number asked for', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        const q = buildQuestion(t, seed).question as NumericQuestion;
        if (q.kind !== 'numeric' || !q.figure || q.figure.type !== 'charges') continue;
        const printed = [...Object.values(q.figure.labels), q.figure.ariaSummary].join(' ').match(/\d+(?:\.\d+)?/g) ?? [];
        for (const p of printed) expect(Math.abs(Number(p) - Math.abs(q.answer)) > 0.01 * Math.abs(q.answer), `${q.id}: figure prints ${p}`).toBe(true);
      }
    }
  });
});

describe('phy12-01 probes: wrong options are the results of their named mistakes', () => {
  const errorFor = (q: Question, mistake: RegExp) => (q as NumericQuestion).errors.find((e) => mistake.test(e.mistake));
  it('triangle: 2F for the scalar sum, and the other angle’s resultant', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const q = build('triangle-force', seed);
      const { side, qs } = triangleOf(q.prompt);
      const F = (K9 * qs[0]! * qs[0]!) / side ** 2;
      const like = Math.sign(qs[1]!) === Math.sign(qs[2]!);
      expect(errorFor(q, /as numbers/)!.value).toBeCloseTo(2 * F, 9);
      expect(errorFor(q, /Used (60|120)° between/)!.value).toBeCloseTo(like ? F : Math.sqrt(3) * F, 9);
    }
  });
  it('null point between unlike charges: the zero sought in the gap, and the root left out', () => {
    for (const seed of SEEDS.slice(0, 80)) {
      const q = build('null-point', seed);
      const [q1, q2, d] = grab(q.prompt, /q₁ = ([+−]\d+) µC and q₂ = ([+−]\d+) µC are fixed (\d+) cm apart/).map(signedNum);
      if (Math.sign(q1!) === Math.sign(q2!)) continue;
      const ratio = Math.max(Math.abs(q1!), Math.abs(q2!)) / Math.min(Math.abs(q1!), Math.abs(q2!));
      expect(errorFor(q, /between the charges/)!.value).toBeCloseTo(d! / (1 + Math.sqrt(ratio)), 9);
      const noRoot = errorFor(q, /without the square root/);
      // For a ratio of 4 the no-root slip, d/3, is the same number as the in-the-gap slip, so only one is kept.
      if (ratio !== 4) expect(noRoot!.value).toBeCloseTo(d! / (ratio - 1), 9);
    }
  });
  it('dipole torque: the cos θ slip is a size, as the question asks for a size', () => {
    for (const seed of SEEDS) {
      const q = build('dipole-torque', seed);
      const e = errorFor(q, /cos θ/);
      if (!e) continue;
      expect(e.value).toBeGreaterThan(0);
      expect(e.value / (q as NumericQuestion).exact!).toBeCloseTo(Math.sqrt(3), 9);
    }
  });
  it('plane flux: the angle slip at 90° is exactly zero, and sin 60° otherwise', () => {
    for (const seed of SEEDS) {
      const q = build('plane-flux', seed) as NumericQuestion;
      const e = errorFor(q, /angle with the surface|sin θ/);
      if (!e) continue;
      const face = q.exact! / (/makes (60|30)°/.test(q.prompt) ? 0.5 : 1);
      expect([0, (face * Math.sqrt(3)) / 2].some((v) => Math.abs(e.value - v) <= 1e-12 * Math.max(1, face)), `${q.prompt}: ${e.value}`).toBe(true);
    }
  });
  it('coulomb-scale: the one-charge slip only when both charges change', () => {
    for (const seed of SEEDS) {
      const q = build('coulomb-scale', seed);
      const both = /first charge is made/.test(q.prompt) && /the second \d+ times/.test(q.prompt);
      if (!both) expect(errorFor(q, /first charge only/), q.prompt).toBeUndefined();
    }
  });
});

describe('phy12-01 probes: every branch is reached', () => {
  const seen = (name: string, key: (q: Question) => string) => new Set(SEEDS.map((s) => key(build(name, s))));
  it('coulomb-scale: first unchanged, second unchanged, both changed; closer and further', () => {
    expect(seen('coulomb-scale', (q) => (/first charge is left/.test(q.prompt) ? 'first-same' : /second is left/.test(q.prompt) ? 'second-same' : 'both'))).toEqual(new Set(['first-same', 'second-same', 'both']));
    expect(seen('coulomb-scale', (q) => grab(q.prompt, /changed to ([\d.]+) times/)[0]!)).toEqual(new Set(['0.5', '2', '3']));
  });
  it('line-force: the force on each of the three charges', () => expect(seen('line-force', (q) => grab(q.prompt, /net force on q([₁₂₃])\?$/)[0]!)).toEqual(new Set(['₁', '₂', '₃'])));
  it('force-direction: to the right and to the left', () => expect(seen('force-direction', chosen)).toEqual(new Set([RIGHT, LEFT])));
  it('balance-point: the smaller charge first and second', () => {
    expect(seen('balance-point', (q) => {
      const [a, b] = grab(q.prompt, /q₁ = ([+−]\d+) µC and q₂ = ([+−]\d+) µC/).map((s) => Math.abs(signedNum(s)));
      return a! < b! ? 'q1-small' : 'q2-small';
    })).toEqual(new Set(['q1-small', 'q2-small']));
  });
  it('triangle-force: two pushes, two pulls, and a push with a pull', () => {
    expect(seen('triangle-force', (q) => {
      const { qs } = triangleOf(q.prompt);
      if (Math.sign(qs[1]!) !== Math.sign(qs[2]!)) return 'mixed';
      return Math.sign(qs[0]!) === Math.sign(qs[1]!) ? 'pushes' : 'pulls';
    })).toEqual(new Set(['pushes', 'pulls', 'mixed']));
  });
  it('field-force: the force from a field, and the field from a force', () => expect(seen('field-force', (q) => (q as NumericQuestion).unit)).toEqual(new Set(['N', 'N/C'])));
  it('midpoint-field: like and unlike charges', () => {
    expect(seen('midpoint-field', (q) => {
      const [a, b] = grab(q.prompt, /q₁ = ([+−])\d+ nC and q₂ = ([+−])\d+ nC/);
      return a === b ? 'like' : 'unlike';
    })).toEqual(new Set(['like', 'unlike']));
  });
  it('null-point: like and unlike, the smaller charge first and second', () => {
    expect(seen('null-point', (q) => {
      const [a, b] = grab(q.prompt, /q₁ = ([+−]\d+) µC and q₂ = ([+−]\d+) µC/).map(signedNum);
      return `${Math.sign(a!) === Math.sign(b!) ? 'like' : 'unlike'}-${Math.abs(a!) < Math.abs(b!) ? 'q1' : 'q2'}`;
    })).toEqual(new Set(['like-q1', 'like-q2', 'unlike-q1', 'unlike-q2']));
  });
  it('square-field: one unlike diagonal and two', () => expect(seen('square-field', (q) => String(q.conventions.some((c) => c.includes('√2'))))).toEqual(new Set(['true', 'false'])));
  it('dipole-moment: nC and µC', () => expect(seen('dipole-moment', (q) => grab(q.prompt, /\+\d+ (nC|µC)/)[0]!)).toEqual(new Set(['nC', 'µC'])));
  it.each(['dipole-far-field', 'dipole-exact'])('%s: on the axis and on the equatorial line', (name) => {
    expect(seen(name, (q) => (/on (its|the) axis/.test(q.prompt) ? 'axis' : 'equator'))).toEqual(new Set(['axis', 'equator']));
  });
  it('dipole-field-direction: p each of the four ways', () => expect(seen('dipole-field-direction', chosen)).toEqual(new Set([RIGHT, LEFT, UP, DOWN])));
  it.each(['dipole-torque', 'torque-angle'])('%s: 30°, 90° and 150°', (name) => {
    expect(seen(name, (q) => String((q as NumericQuestion).unit === '°' ? (q as NumericQuestion).exact : grab(q.prompt, /axis at (\d+)°/)[0]))).toEqual(new Set(['30', '90', '150']));
  });
  it('torque-direction: p turned each way, acute and obtuse', () => {
    expect(seen('torque-direction', (q) => `${/anticlockwise \(up\)/.test(q.prompt) ? 'up' : 'down'}-${Number(grab(q.prompt, /makes (\d+)°/)[0]) < 90 ? 'acute' : 'obtuse'}`)).toEqual(new Set(['up-acute', 'up-obtuse', 'down-acute', 'down-obtuse']));
  });
  it('plane-flux: the angle from the normal or from the plane, face-on and at 60°', () => {
    expect(seen('plane-flux', (q) => grab(q.prompt, /makes (\d+)° with the (plane|normal)/).join('-'))).toEqual(new Set(['0-normal', '60-normal', '90-plane', '30-plane']));
  });
  it('gauss-flux and cube-face-flux: positive and negative flux', () => {
    for (const name of ['gauss-flux', 'cube-face-flux']) expect(seen(name, (q) => String(Math.sign((q as NumericQuestion).exact!))), name).toEqual(new Set(['1', '-1']));
  });
  it('line-field: nC/m and µC/m', () => expect(seen('line-field', (q) => grab(q.prompt, /(µC|nC)\/m/)[0]!)).toEqual(new Set(['nC', 'µC'])));
  it('electron-count: electrons removed and added', () => expect(seen('electron-count', (q) => grab(q.prompt, /electrons were (removed|added)/)[0]!)).toEqual(new Set(['removed', 'added'])));
});

describe('phy12-01 probes: scope (content-plan §3.2 row 1, cbse-physics §3.1 and §6.2)', () => {
  const entranceOnly = new Set(pack.concepts.filter((c) => !c.exams.includes('cbse12')).map((c) => c.id));

  it('quantisation and the ring and plates extras are the only concepts outside CBSE, with no cbse12 tag at all', () => {
    expect(entranceOnly).toEqual(new Set(['quantisation', 'beyond']));
    for (const t of templates.filter((x) => entranceOnly.has(x.conceptId))) expect(t.exams, t.id).not.toContain('cbse12');
    for (const q of pack.handwritten.filter((x) => entranceOnly.has(x.conceptId))) expect(q.exams, q.id).not.toContain('cbse12');
    for (const l of pack.lessons) for (const b of l.blocks) if (b.type === 'check' && entranceOnly.has(b.question.conceptId)) expect(b.question.exams, b.question.id).not.toContain('cbse12');
    for (const line of pack.syllabus.filter((s) => s.covers.some((c) => entranceOnly.has(c)))) expect(line.exams, line.line).not.toContain('cbse12');
  });

  it('no level but the optional Entrance form can serve an entrance item, by its pool or in 40 planned sessions', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (const id of level.source.handwrittenIds ?? []) {
        const q = pack.handwritten.find((x) => x.id === id)!;
        expect(q.exams, `${level.id} ${id}`).toContain('cbse12');
        expect(entranceOnly.has(q.conceptId), `${level.id} ${id}`).toBe(false);
      }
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

  it('the checkpoint draws only CBSE board-exam templates, the cube face among them', () => {
    const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint')!;
    const pool = levelTemplates(checkpoint, templates);
    for (const t of pool) expect(t.exams, t.id).toContain('cbse12');
    expect(pool.map((t) => t.id)).toContain(`${CH}.cube-face-flux`);
  });

  it('Gauss’s theorem is a statement for CBSE: no CBSE item asks for its proof', () => {
    const cbse = pack.handwritten.filter((q) => q.exams.includes('cbse12') && q.conceptId === 'gauss-law');
    for (const q of cbse) expect(JSON.stringify(q), q.id).not.toMatch(/prove Gauss|proof of Gauss|derive Gauss/i);
    expect(pack.concepts.find((c) => c.id === 'gauss-law')!.depth).toBe('statement-only');
  });
});

// ── The Discover lab, run on the efield model ────────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const BASE: EfieldParams = { ...efieldModel.defaultParams, ...(lab.simulation.params as Partial<EfieldParams>) };
const STATE_KEYS = new Set(efieldModel.stateVariables as readonly string[]);
type Res = Record<string, number>;
function at(set: Record<string, unknown>): Res {
  let state: EfieldState = efieldModel.initialize(BASE);
  const params = { ...BASE };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = efieldModel.setVariable(state, k, v as number, params);
  return efieldModel.derive(state, params) as unknown as Res;
}
const SOURCE_INDEX: Record<string, number> = { line: 0, sheet: 1, shell: 2 };
const holds = (c: Condition, r: Res, mode: string) => evaluateCondition(c, { results: r, mode });
const quantity = (id: string) => lab.quantities.find((x) => x.id === id)!;
const standIn = (id: string, r: Res) => (quantity(id).unavailable ?? []).find((u) => evaluateCondition(u.when, { results: r }));

/** The card text as the app fills it (apps/web/src/ui/lab/format.ts fillQuantities): value, then its unit symbol. */
function fill(body: string, r: Res): string {
  let out = body.replace(/\{\{(\w+)\}\}/g, (_m, id: string) => {
    const q = quantity(id);
    const u = standIn(id, r);
    if (u) return u.text;
    const raw = r[q.result]!;
    const f = q.format;
    const text = f.kind === 'sig' ? formatSignificant(raw, f.figures) : f.kind === 'number' ? formatNumber(raw, f.digits) : f.kind === 'label' ? f.labels[String(raw)]! : String(raw);
    const unit = q.unit && f.kind !== 'label' && f.kind !== 'angle' ? UNITS[q.unit].symbol : '';
    return unit ? `${text} ${unit}` : text;
  });
  // A unit written straight after a value that carries it is dropped, as the app does.
  for (const q of lab.quantities) if (q.unit) out = out.replaceAll(`${UNITS[q.unit].symbol} ${UNITS[q.unit].symbol}`, UNITS[q.unit].symbol);
  return out;
}

/** States across every mode: signs, a dipole, P near and far, the dipole at several angles, tilts past 90°, Gauss radii. */
function* states(): Generator<{ mode: string; set: Record<string, unknown> }> {
  for (const [q1, q2] of [[2, -3], [2, 2], [-1, 1], [0, 3], [2, 0], [-2, -2]]) {
    for (const [px, py] of [[0, 0], [0, 8], [10, 0], [-5, 0], [3, -4]]) {
      for (const q3 of [1, 0, -2]) {
        for (const mode of ['forces', 'field']) yield { mode, set: { q1, q2, q3, sep: 10, px, py } };
      }
    }
  }
  for (const theta of [0, 30, 90, 150, 180]) for (const fieldE of [0, 50000]) yield { mode: 'dipole', set: { theta, fieldE } };
  for (const tilt of [0, 60, 90, 120, 180]) yield { mode: 'flux', set: { tilt, fieldE: 20000, area: 200 } };
  for (const gaussR of [1, 4, 10, 12, 40]) for (const [q1, q2] of [[2, -2], [-3, 1], [0, 0]]) yield { mode: 'gauss', set: { q1, q2, q3: 0, sep: 10, gaussR } };
  yield { mode: 'gauss', set: { q1: 2, q2: -2, q3: 1, sep: 10, px: -2, py: 4, gaussR: 5 } };
  for (const source of ['line', 'sheet', 'shell']) for (const dist of [0.5, 5, 10, 20, 40]) yield { mode: 'sources', set: { source, amount: 2, dist } };
  for (const [fieldE, speed] of [[1000, 30000], [100000, 1000]]) yield { mode: 'plates', set: { fieldE, speed } };
}

describe('phy12-01 probes: the lab’s Explain cards', () => {
  it('a card shows only when none of its values is a stand-in, and reads cleanly when filled', () => {
    const shown = new Set<string>();
    for (const { mode, set } of states()) {
      const r = at(set);
      if (typeof set.source === 'string') expect(r.source).toBe(SOURCE_INDEX[set.source]);
      for (const card of lab.activities.explain) {
        if (card.when && !holds(card.when, r, mode)) continue;
        shown.add(card.id);
        for (const [, id] of card.body.matchAll(/\{\{(\w+)\}\}/g)) expect(standIn(id!, r), `${card.id}: ${id} is a stand-in at ${JSON.stringify(set)}`).toBeUndefined();
        const text = fill(card.body, r);
        expect(text, card.id).not.toMatch(/\{\{|NaN|undefined|Infinity|∞/);
        // A negative area is never said to be "passed through", and a negative flux never said to "leave".
        expect(text, card.id).not.toMatch(/passes through −|−[\d.]+[^.]* of flux leaves/);
        // The line and the sheet are never asked about the inside of a shell.
        if (r.source !== 2) expect(text, card.id).not.toMatch(/Inside the shell/);
      }
    }
    for (const card of lab.activities.explain) expect(shown.has(card.id), `${card.id} is reachable`).toBe(true);
  });

  it('the Gauss card’s claim holds: the flux changes only when the sphere grows past a charge', () => {
    const flux = (gaussR: number) => at({ q1: 2, q2: -2, q3: 0, sep: 10, gaussR }).gaussFlux!;
    expect(flux(8)).toBe(flux(4));
    expect(flux(12)).toBe(0);
    expect(flux(4)).toBeCloseTo(2e-6 / E0, 3);
  });

  // Plan 2C final review I1: a charge on the surface is neither in nor out; the flux there is not defined.
  it('a charge on the Gaussian sphere makes q_enc, Φ and Φ/area stand-ins, and the Gauss card stays hidden', () => {
    for (const set of [{ q1: 2, q2: -2, q3: 0, sep: 10, gaussR: 10 }, { q1: 2, q2: -2, q3: 1, sep: 10, px: -2, py: 4, gaussR: 5 }]) {
      const r = at(set);
      for (const id of ['qEnclosed', 'gaussFlux', 'avgField']) expect(standIn(id, r), `${id} at ${JSON.stringify(set)}`).toBeDefined();
      const card = lab.activities.explain.find((c) => c.id === 'gauss')!;
      expect(holds(card.when!, r, 'gauss')).toBe(false);
    }
  });

  // Plan 2C final review M1 (graded up): a charge that hits a plate never leaves, so it has no shift on leaving.
  it('the shift on leaving the plates is a stand-in when the charge hits a plate, and a value when it gets through', () => {
    const hits = at({ fieldE: 100000, speed: 1000 });
    expect(hits.hitsPlate).toBe(1);
    expect(standIn('exitDeflection', hits)).toBeDefined();
    const through = at({ fieldE: 1000, speed: 30000 });
    expect(through.hitsPlate).toBe(0);
    expect(standIn('exitDeflection', through)).toBeUndefined();
  });

  it('the flux card’s claim holds: A cos θ and Φ both turn negative past 90°', () => {
    const r = at({ tilt: 120, fieldE: 20000, area: 200 });
    expect(r.projectedArea).toBeCloseTo(-100, 9);
    expect(r.flux).toBeCloseTo(-200, 9);
  });

  it('the dipole card’s fieldAlongP is the cosine of the angle between E and p', () => {
    for (const [px, py] of [[10, 0], [0, 10], [6, 8]]) {
      const r = at({ q1: -1, q2: 1, sep: 2, px, py });
      const cos = r.fieldX! / r.field!; // p points along +x here
      expect(r.fieldAlongP).toBeCloseTo(cos, 12);
      expect(Math.abs(r.fieldAlongP!)).toBeLessThanOrEqual(1);
    }
  });

  it('the torque direction in the model’s convention is p × E, as the torque item says', () => {
    // θ anticlockwise from E (along +x): p × E has z = −pE sin θ, into the page, and τ turns p clockwise towards E.
    for (const theta of [30, 90, 150]) {
      const r = at({ theta, fieldE: 50000, dipoleCharge: 1, dipoleLength: 2 });
      const t = (theta * Math.PI) / 180;
      const p = r.dipoleP!;
      const z = p * Math.cos(t) * 0 - p * Math.sin(t) * 50000;
      expect(r.torque).toBeCloseTo(-z, 12);
    }
  });
});
