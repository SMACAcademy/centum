import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { singleSlit, ydse } from '@centum/optics-sim';
import { waveOpticsModel, type WaveOpticsParams, type WaveOpticsState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-10 (rulings-2-phy12-10). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser and recomputes the answer by a route independent of the template: fringe and minimum positions
 * from ydse() and singleSlit() of @centum/optics-sim (path differences, not λD/d), intensities from the phase, and the
 * rest from first principles. Seeds start after the report's 1–3, every branch a generator can take is forced to
 * appear, and the Discover lab's Watch steps and Explain cards are run against the waveoptics model.
 */

const SEEDS = Array.from({ length: 160 }, (_, i) => i + 4);
const DEG = Math.PI / 180;
const C = 3e8;

/** Numbers in printed text: plain and decimal, and TeX a\times10^{b}. Unicode subscripts and powers are not digits. */
function nums(text: string): number[] {
  const t = text.replace(/(\d+(?:\.\d+)?)\\times10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${a}e${b} `).replace(/\^\{-?\d+\}/g, ' ');
  return [...t.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:e-?\d+)?/g)].map((m) => Number(m[0]));
}

const ORDINALS = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const ordinal = (word: string) => {
  const k = ORDINALS.indexOf(word);
  if (k < 0) throw new Error(`not an ordinal: ${word}`);
  return k;
};

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-10.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};

/** A numeric question's exact value and shown answer agree with an independent value x, and no wrong value is the answer. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(x)));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

/** The wrong value whose named mistake starts with `mistake` equals `value` (the option is the result of its mistake). */
function expectError(q: Question, mistake: string, value: number) {
  const e = (q as NumericQuestion).errors.find((x) => x.mistake.startsWith(mistake));
  if (!e) return; // dropped by the kit for sitting within 2% of the answer
  expect(Math.abs(e.value - value), `${q.id}: ${mistake}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(value)));
}

/** A YDSE set-up as printed: "the slits are d mm apart, the screen is D m away and the light has wavelength λ nm". */
const setUpOf = (prompt: string) => {
  const m = /slits are ([\d.]+) mm apart(?:, the screen is| and the screen is) ([\d.]+) m away(?: and the light has wavelength (\d+) nm)?/.exec(prompt);
  if (!m) throw new Error(`no set-up in: ${prompt}`);
  return { d: Number(m[1]) * 1e-3, D: Number(m[2]), lambda: m[3] ? Number(m[3]) * 1e-9 : Number.NaN };
};

/** A medium a learner could believe for index n (house rules §16, rulings-2-phy12-10 R2-04). */
function believable(prompt: string, n: number) {
  if (/water/.test(prompt)) expect(n, prompt).toBe(1.33);
  if (/glass|plastic/.test(prompt)) expect(n >= 1.4 && n <= 1.9, prompt).toBe(true);
  if (/liquid/.test(prompt)) expect(n >= 1.25 && n <= 1.65, prompt).toBe(true);
  if (/crystal/.test(prompt)) expect(n >= 1.9, prompt).toBe(true);
}

type Probe = (q: Question) => void;

const NUMERIC: Record<string, Probe> = {
  'speed-in-medium': (q) => {
    const [n, c] = nums(q.prompt);
    expect(c).toBe(C);
    believable(q.prompt, n!);
    expectNumeric(q, c! / n!);
    expectError(q, 'Multiplied c by n', c! * n!);
  },
  'wavelength-in-medium': (q) => {
    const [lambda, n] = nums(q.prompt);
    believable(q.prompt, n!);
    // v = c/n at the same frequency ν = c/λ: λ_m = v/ν.
    expectNumeric(q, C / n! / (C / lambda!));
  },
  'frequency-in-medium': (q) => {
    const [lambda, n, c] = nums(q.prompt);
    believable(q.prompt, n!);
    // Inside: v = c/n and λ_m = λ/n, so ν = v/λ_m.
    expectNumeric(q, c! / n! / ((lambda! * 1e-9) / n!));
    expectError(q, 'Used c with the shortened wavelength', c! / ((lambda! * 1e-9) / n!));
    expectError(q, 'Used the speed in the medium with the wavelength in air', c! / n! / (lambda! * 1e-9));
  },
  'huygens-construction': (q) => {
    const [BC, AE, c] = nums(q.prompt);
    expect(BC! > AE!, 'the wave slows in the medium').toBe(true);
    const n = BC! / AE!;
    expect([1.25, 1.5, 1.6].some((x) => Math.abs(x - n) < 1e-9), `believable index ${n}`).toBe(true);
    // sin i = BC/AC, sin r = AE/AC with AC = 1: the ratio of sines, then v₂ = c/n.
    const AC = 10;
    const ratio = BC! / AC / (AE! / AC);
    if (q.prompt.includes('refractive index of the medium')) expectNumeric(q, ratio);
    else expectNumeric(q, c! / ratio);
  },
  'path-phase': (q) => {
    const [lambda, delta] = nums(q.prompt);
    expectNumeric(q, 2 * Math.PI * (delta! / lambda!));
    expectError(q, 'Used π instead of 2π', (Math.PI * delta!) / lambda!);
    expectError(q, 'Gave Δ/λ', delta! / lambda!);
  },
  'intensity-at-point': (q) => {
    const [lambda, Imax, delta] = nums(q.prompt);
    // Two equal amplitudes a with phase φ: resultant 2a cos(φ/2), so I/Imax = cos²(φ/2).
    const phi = (2 * Math.PI * delta!) / lambda!;
    expectNumeric(q, Imax! * Math.cos(phi / 2) ** 2);
    expectError(q, 'Used cos²φ', Imax! * Math.cos(phi) ** 2);
  },
  'intensity-at-height': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const [, , , Imax, yMm] = nums(q.prompt);
    const set = ydse({ d, D, lambda });
    const y = yMm! * 1e-3;
    // The exact path difference agrees with the small-angle one to far better than the 2 s.f. asked.
    const exact = set.pathDifference(y);
    const small = (lambda * y) / set.beta;
    expect(Math.abs(exact - small) / lambda, q.id).toBeLessThan(1e-4);
    expectNumeric(q, Imax! * Math.cos((Math.PI * small) / lambda) ** 2);
  },
  'unequal-slits': (q) => {
    const [I1, I2] = nums(q.prompt);
    const a1 = Math.sqrt(I1!);
    const a2 = Math.sqrt(I2!);
    expectNumeric(q, (a1 + a2) ** 2 / (a1 - a2) ** 2);
    expectError(q, 'Added and subtracted the intensities', (I1! + I2!) / (I1! - I2!));
  },
  'fringe-width': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const set = ydse({ d, D, lambda });
    expectNumeric(q, (set.yBright(3) - set.yBright(2)) * 1e3);
    if (q.figure?.type === 'optics') expect(Object.keys(q.figure.labels).sort()).toEqual(['D', 'O', 'S', 'S1', 'S2', 'd', 'lambda', 'screen']);
  },
  'nth-bright': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const k = ordinal(/the (\w+) bright fringe\?/.exec(q.prompt)![1]!);
    const set = ydse({ d, D, lambda });
    expectNumeric(q, set.yBright(-k) * -1e3);
    expectError(q, 'Counted the central fringe as the first', set.yBright(k - 1) * 1e3);
  },
  'nth-dark': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const k = ordinal(/the (\w+) dark fringe\?/.exec(q.prompt)![1]!);
    const set = ydse({ d, D, lambda });
    expectNumeric(q, set.yDark(k) * 1e3);
    // The reprint's form: (n + ½)λD/d with n = 0 for the first dark fringe (R2-03).
    expect(q.working.map((w) => w.text).join(' '), q.id).toContain('n = 0$ for the first dark fringe');
    expectError(q, 'Used (n + ½) with the first dark fringe as n = 1', set.yDark(k + 1) * 1e3);
  },
  'wavelength-from-fringes': (q) => {
    const { d, D } = setUpOf(q.prompt);
    const x = Number(/ ([\d.]+) mm apart\. Find/.exec(q.prompt)![1]) * 1e-3;
    const same = /The (\w+) and the (\w+) bright fringes on the same side/.exec(q.prompt);
    const opp = /The (\w+) bright fringe on one side of the central fringe and the (\w+) bright fringe on the other side/.exec(q.prompt);
    const [p, r] = (same ?? opp)!.slice(1, 3).map(ordinal) as [number, number];
    // Positions with any trial λ scale with λ: find the λ that puts the two fringes x apart.
    const trial = ydse({ d, D, lambda: 1e-6 });
    const gap = Math.abs(trial.yBright(r) - trial.yBright(same ? p : -p));
    expectNumeric(q, (1e-6 * x) / gap / 1e-9);
  },
  'angular-fringe-width': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const set = ydse({ d, D, lambda });
    // The angle between the central and the first bright fringe, seen from the slits (sin θ ≈ θ for small angles).
    const sinTheta = (set.yBright(1) - set.yBright(0)) / D;
    expect(Math.abs(Math.asin(sinTheta) - sinTheta) / sinTheta, 'small angle').toBeLessThan(1e-5);
    expectNumeric(q, sinTheta);
    expectError(q, 'Gave the fringe width in metres', set.beta);
  },
  'fringe-separation': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const m = /between the (\w+) bright fringe and the (\w+) dark fringe, (both on the same side|on opposite sides)/.exec(q.prompt)!;
    const p = ordinal(m[1]!);
    const k = ordinal(m[2]!);
    const set = ydse({ d, D, lambda });
    const dark = m[3]!.startsWith('both') ? set.yDark(k) : set.yDark(-k);
    expectNumeric(q, Math.abs(set.yBright(p) - dark) * 1e3);
  },
  'fringe-change': (q) => {
    const [beta] = nums(q.prompt);
    let f = 1;
    const t = q.prompt.toLowerCase();
    if (t.includes('separation is doubled')) f /= 2;
    if (t.includes('separation is halved')) f *= 2;
    if (t.includes('separation is made 1.5 times')) f /= 1.5;
    if (t.includes('to twice its distance')) f *= 2;
    if (t.includes('to half its distance')) f /= 2;
    if (t.includes('to 1.5 times its distance')) f *= 1.5;
    const light = /light of (\d+) nm is replaced by light of (\d+) nm/.exec(t);
    if (light) f *= Number(light[2]) / Number(light[1]);
    expect(Math.abs(f - 1), `${q.id}: changes that cancel (R2-06)`).toBeGreaterThan(1e-9);
    expectNumeric(q, beta! * f);
  },
  'fringe-in-medium': (q) => {
    const [inAir, n] = nums(q.prompt);
    believable(q.prompt, n!);
    // Any set-up with this width in air; in the liquid λ becomes λ/n.
    const lambda = 500e-9;
    const D = 1.5;
    const d = (lambda * D) / (inAir! * 1e-3);
    expectNumeric(q, ydse({ d, D, lambda: lambda / n! }).beta * 1e3);
  },
  'coinciding-fringes': (q) => {
    const [l1, l2] = nums(q.prompt);
    const { d, D } = setUpOf(q.prompt);
    const a = ydse({ d, D, lambda: l1! * 1e-9 });
    const b = ydse({ d, D, lambda: l2! * 1e-9 });
    // Walk outwards along both sets of bright fringes until two coincide.
    let y = Number.NaN;
    for (let i = 1, j = 1; i < 50 && j < 50; ) {
      const ya = a.yBright(i);
      const yb = b.yBright(j);
      if (Math.abs(ya - yb) <= 1e-12) {
        y = ya;
        break;
      }
      if (ya < yb) i++;
      else j++;
    }
    expectNumeric(q, y * 1e3);
    expect(q.prompt, 'no reprint phrasing (R2-07)').not.toMatch(/least distance from the central maximum/);
  },
  'sheet-shift': (q) => {
    const { d, D, lambda } = setUpOf(q.prompt);
    const [, , , t, mu] = nums(q.prompt);
    const set = ydse({ d, D, lambda });
    // The centre moves to where the geometric path difference cancels the sheet's extra (μ − 1)t: that many wavelengths.
    const shiftFringes = ((mu! - 1) * t! * 1e-6) / lambda;
    expectNumeric(q, shiftFringes * set.beta * 1e3);
    expectError(q, 'Used μt for the extra path', ((mu! * t! * 1e-6) / lambda) * set.beta * 1e3);
  },
  'slit-minimum-angle': (q) => {
    const [lambda, a] = nums(q.prompt);
    const k = ordinal(/the (\w+) minimum/.exec(q.prompt)![1]!);
    const s = singleSlit({ a: a! * 1e-3, D: 1, lambda: lambda! * 1e-9 });
    // With D = 1, yMin is sin θ; the question uses θ ≈ sin θ, equal to well within the 3 s.f. asked.
    expect(Math.abs(Math.asin(s.yMin(k)) - s.yMin(k)) / s.yMin(k)).toBeLessThan(1e-3);
    expectNumeric(q, s.yMin(k));
  },
  'minimum-on-screen': (q) => {
    const [lambda, a, D] = nums(q.prompt);
    const k = ordinal(/the (\w+) minimum\?/.exec(q.prompt)![1]!);
    const s = singleSlit({ a: a! * 1e-3, D: D!, lambda: lambda! * 1e-9 });
    expectNumeric(q, s.yMin(-k) * -1e3);
    expectError(q, 'Doubled the distance', (s.yMin(k) - s.yMin(-k)) * 1e3);
    if (q.figure?.type === 'optics') expect(Object.keys(q.figure.labels).sort()).toEqual(['D', 'O', 'a', 'lambda', 'screen']);
  },
  'central-width': (q) => {
    const [lambda, a, D] = nums(q.prompt);
    const s = singleSlit({ a: a! * 1e-3, D: D!, lambda: lambda! * 1e-9 });
    expectNumeric(q, (s.yMin(1) - s.yMin(-1)) * 1e3);
  },
  malus: (q) => {
    const [I0, theta] = nums(q.prompt);
    // Average of cos² over all directions is ½; then the analyser passes the component E cos θ.
    let avg = 0;
    for (let i = 0; i < 3600; i++) avg += Math.cos((i / 10) * DEG) ** 2;
    avg /= 3600;
    expectNumeric(q, I0! * avg * Math.cos(theta! * DEG) ** 2);
  },
  'three-polaroids': (q) => {
    const [I0, theta] = nums(q.prompt);
    const after1 = I0! / 2;
    const after2 = after1 * Math.cos(theta! * DEG) ** 2;
    const after3 = after2 * Math.cos((90 - theta!) * DEG) ** 2;
    expectNumeric(q, after3);
  },
  'brewster-angle': (q) => {
    const [iB] = nums(q.prompt);
    // n = tan i_B, then Snell's law for r.
    const n = Math.tan(iB! * DEG);
    expectNumeric(q, Math.asin(Math.sin(iB! * DEG) / n) / DEG);
  },
  'brewster-speed': (q) => {
    const [iB, , tan, c] = nums(q.prompt);
    expect(Math.abs(Math.tan(iB! * DEG) - tan!), `${q.id}: the printed tangent`).toBeLessThan(0.006);
    believable(q.prompt, tan!);
    expectNumeric(q, c! / tan!);
  },
};

const MCQ: Record<string, (q: Question) => string> = {
  'bright-or-dark': (q) => {
    const [lambda, delta] = nums(q.prompt);
    const I = 4 * Math.cos((Math.PI * delta!) / lambda!) ** 2;
    if (Math.abs(I - 4) < 1e-9) return 'A bright fringe: the waves arrive in phase, 4I₀';
    if (Math.abs(I) < 1e-9) return 'A dark fringe: the waves arrive in opposite phase, zero intensity';
    expect(Math.abs(I - 2), q.id).toBeLessThan(1e-9);
    return 'Neither: the intensity lies between, 2I₀';
  },
  'intensity-cases': (q) => {
    if (q.prompt.includes('same small source')) return 'Steady fringes: 4I₀ at the bright fringes and zero at the dark ones';
    if (q.prompt.includes('separate lamps')) return 'No steady fringes: an even intensity of about 2I₀';
    expect(q.prompt).toContain('one slit is covered');
    return 'No fringes: an even intensity of about I₀';
  },
  'central-width-change': (q) => {
    const base = { a: 0.2e-3, D: 1, lambda: 550e-9 };
    const after = q.prompt.includes('slit is made narrower')
      ? { ...base, a: 0.1e-3 }
      : q.prompt.includes('slit is made wider')
        ? { ...base, a: 0.4e-3 }
        : q.prompt.includes('red light is replaced by blue')
          ? { ...base, lambda: 450e-9 }
          : q.prompt.includes('blue light is replaced by red')
            ? { ...base, lambda: 650e-9 }
            : { ...base, D: 2 };
    const before = q.prompt.includes('red light is replaced by blue') ? { ...base, lambda: 650e-9 } : q.prompt.includes('blue light is replaced by red') ? { ...base, lambda: 450e-9 } : base;
    const wider = singleSlit(after).centralWidth > singleSlit(before).centralWidth;
    return wider ? 'Wider, and still twice as wide as each secondary maximum' : 'Narrower, and still twice as wide as each secondary maximum';
  },
};

describe('phy12-10 probes: every generator is covered', () => {
  it('has a probe for each of the 28 templates', () => {
    const names = templates.map((t) => t.id.replace('phy12-10.', ''));
    expect(names).toHaveLength(28);
    for (const name of names) expect(name in NUMERIC || name in MCQ, name).toBe(true);
  });
});

describe('phy12-10 probes: answers recomputed from the printed prompt (seeds 4–163)', () => {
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

describe('phy12-10 probes: every branch is reached', () => {
  const seen = (name: string, key: (q: Question) => string) => new Set(SEEDS.map((s) => key(build(name, s))));
  it('huygens-construction: the index and the speed', () => {
    expect(seen('huygens-construction', (q) => (q.prompt.includes('refractive index of the medium') ? 'n' : 'v'))).toEqual(new Set(['n', 'v']));
  });
  it('speed-in-medium: water, a liquid, glass, plastic and a crystal', () => {
    expect(seen('speed-in-medium', (q) => /into (water|a clear liquid|a glass block|a transparent plastic sheet|a crystal slab)/.exec(q.prompt)![1]!)).toEqual(
      new Set(['water', 'a clear liquid', 'a glass block', 'a transparent plastic sheet', 'a crystal slab']),
    );
  });
  it('bright-or-dark: bright, dark and between', () => {
    expect(seen('bright-or-dark', (q) => chosen(q).split(':')[0]!)).toEqual(new Set(['A bright fringe', 'A dark fringe', 'Neither']));
  });
  it('intensity-cases: one source, separate lamps and one slit covered', () => {
    expect(seen('intensity-cases', (q) => (q.prompt.includes('same small source') ? 'both' : q.prompt.includes('lamps') ? 'lamps' : 'one'))).toEqual(new Set(['both', 'lamps', 'one']));
  });
  it('nth-dark: the first dark fringe and a later one', () => {
    expect(seen('nth-dark', (q) => (q.prompt.includes('the first dark fringe?') ? 'first' : 'later'))).toEqual(new Set(['first', 'later']));
  });
  it('wavelength-from-fringes and fringe-separation: same side and opposite sides', () => {
    expect(seen('wavelength-from-fringes', (q) => (q.prompt.includes('same side') ? 'same' : 'opposite'))).toEqual(new Set(['same', 'opposite']));
    expect(seen('fringe-separation', (q) => (q.prompt.includes('same side') ? 'same' : 'opposite'))).toEqual(new Set(['same', 'opposite']));
  });
  it('fringe-change: two and three changes, each kind of change', () => {
    expect(seen('fringe-change', (q) => String(q.prompt.split(/, | and /).length - 1))).toEqual(new Set(['1', '2']));
    const kinds = seen('fringe-change', (q) => [q.prompt.includes('separation') ? 'd' : '', q.prompt.includes('screen') ? 'D' : '', q.prompt.includes('nm') ? 'λ' : ''].join(''));
    for (const k of ['d', 'D', 'λ']) expect([...kinds].some((x) => x.includes(k)), k).toBe(true);
  });
  it('central-width-change: all five changes', () => {
    expect(seen('central-width-change', (q) => /when (.*), everything/.exec(q.prompt)![1]!).size).toBe(5);
  });
  it('slit-minimum-angle and minimum-on-screen: the first, second and third minima', () => {
    expect(seen('slit-minimum-angle', (q) => /the (\w+) minimum/.exec(q.prompt)![1]!)).toEqual(new Set(['first', 'second', 'third']));
    expect(seen('minimum-on-screen', (q) => /the (\w+) minimum/.exec(q.prompt)![1]!)).toEqual(new Set(['first', 'second', 'third']));
  });
  it('brewster-speed: glass and water', () => {
    expect(seen('brewster-speed', (q) => (q.prompt.includes('water surface') ? 'water' : 'glass'))).toEqual(new Set(['water', 'glass']));
  });
});

describe('phy12-10 probes: scope (content-plan §3.2 row 10)', () => {
  const ENTRANCE_WORDS = /polari[sz]|polaroid|brewster|malus|2\\lambda D\/a|2λD\/a|\(μ − 1\)t|I_\{?max\}?\/I_\{?min/i;
  /** Every string a learner can see in the question, joined (prompt, options, hints, working, explanations, figure). */
  const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
  const text = (q: Question) => strings(q).join(' | ');

  it('no CBSE-tagged generated item mentions polarisation, Brewster, Malus, the central-width number, a sheet shift or Imax/Imin', () => {
    for (const t of templates.filter((x) => x.exams.includes('cbse12'))) {
      for (const seed of SEEDS.slice(0, 40)) {
        const q = build(t.id.replace('phy12-10.', ''), seed);
        expect(ENTRANCE_WORDS.test(text(q)), `${q.id}: ${text(q).match(ENTRANCE_WORDS)?.[0]}`).toBe(false);
      }
    }
  });

  it('no CBSE-tagged hand-written item does either, and every CBSE level and the checkpoint draws only such items', () => {
    for (const q of pack.handwritten.filter((x) => x.exams.includes('cbse12'))) expect(ENTRANCE_WORDS.test(text(q)), q.id).toBe(false);
    const entranceTemplates = new Set(templates.filter((t) => !t.exams.includes('cbse12')).map((t) => t.id));
    const entranceHandwritten = new Set(pack.handwritten.filter((q) => !q.exams.includes('cbse12')).map((q) => q.id));
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance')) {
      for (const id of level.source.templateIds ?? []) expect(entranceTemplates.has(id), `${level.id} → ${id}`).toBe(false);
      for (const id of level.source.handwrittenIds ?? []) expect(entranceHandwritten.has(id), `${level.id} → ${id}`).toBe(false);
      for (const stage of level.source.stages ?? []) expect(stage, level.id).not.toBe('entrance');
    }
  });
});

describe('phy12-10 probes: the Discover lab against the waveoptics model', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-10.lab.ydse')!;
  const PARAMS = new Set(['slits', 'light']);

  /** Runs the Watch steps in order, carrying the state, and returns the model's results after each. */
  function runWatch() {
    let state: WaveOpticsState = waveOpticsModel.initialize({ slits: 'both', light: 'mono', below: 'air' });
    let params: WaveOpticsParams = { slits: 'both', light: 'mono', below: 'air' };
    return lab.watch.map((step) => {
      for (const [key, value] of Object.entries(step.set ?? {})) {
        if (PARAMS.has(key)) params = { ...params, [key]: value };
        else state = waveOpticsModel.setVariable(state, key, Number(value), params);
      }
      return waveOpticsModel.derive(state, params);
    });
  }

  it('every Watch step says what the model shows', () => {
    const r = runWatch();
    expect(r[0]!.fringeWidth).toBeCloseTo(1.2, 9);
    expect(r[1]!.intensity).toBeCloseTo(4, 9);
    expect(r[1]!.fringe).toBe(2);
    expect(r[2]!.pathDiff).toBeCloseTo(300, 9);
    expect(r[2]!.pathWaves).toBeCloseTo(0.5, 9);
    expect(r[2]!.fringe).toBe(1);
    expect(r[2]!.intensity).toBeLessThan(1e-9);
    expect(r[3]!.pathDiff).toBeCloseTo(600, 9);
    expect(r[3]!.fringe).toBe(2);
    expect(r[4]!.fringeWidth).toBeCloseTo(2.4, 9);
    expect(r[5]!.fringe).toBe(3);
    expect(r[5]!.intensity).toBe(2);
    expect(r[6]!.fringe).toBe(4);
    expect(r[7]!.firstMinimum).toBeCloseTo(3, 9);
    expect(r[7]!.centralWidth).toBeCloseTo(6, 9);
    expect(r[8]!.refraction).toBeLessThan(40);
    expect(r[8]!.wavelengthIn).toBeCloseTo(400, 9);
    expect(r[8]!.frequency).toBeCloseTo(500, 9);
  });

  it('the fringe-width Explain card shows only with steady one-colour fringes', () => {
    const card = lab.activities.explain.find((e) => e.id === 'fringes')!;
    const at = (slits: WaveOpticsParams['slits'], light: WaveOpticsParams['light']) =>
      evaluateCondition(card.when!, { results: waveOpticsModel.derive(waveOpticsModel.initialize({ slits, light, below: 'air' }), { slits, light, below: 'air' }), mode: 'double' });
    expect(at('both', 'mono')).toBe(true);
    expect(at('lamps', 'mono')).toBe(false);
    expect(at('one', 'mono')).toBe(false);
    expect(at('both', 'white')).toBe(false);
  });

  it('the wavelets Explain card waits for a medium denser than air', () => {
    const card = lab.activities.explain.find((e) => e.id === 'wavelets')!;
    const params: WaveOpticsParams = { slits: 'both', light: 'mono', below: 'air' };
    const at = (index: number) => evaluateCondition(card.when!, { results: waveOpticsModel.derive(waveOpticsModel.setVariable(waveOpticsModel.initialize(params), 'index', index, params), params), mode: 'huygens' });
    expect(at(1)).toBe(false);
    expect(at(1.5)).toBe(true);
  });

  it('shows no polarisation, Brewster, resolving-power or thin-film number', () => {
    const shown = [...lab.quantities.map((x) => x.id), ...lab.variables.map((x) => x.id)];
    for (const banned of ['transmitted', 'malusFraction', 'brewsterAngle', 'thetaMin', 'filmIntensity', 'analyser', 'aperture', 'thickness']) expect(shown, banned).not.toContain(banned);
  });
});
