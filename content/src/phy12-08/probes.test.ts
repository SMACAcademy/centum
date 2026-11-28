import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { planSession } from '@centum/learning';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-8 (rulings-2-phy12-08). Each probe reads the numbers a learner sees in the printed prompt,
 * with its own parser (not the kit's), and recomputes the answer by its own route: the bands from the reprint's
 * table, directions by searching all six axes for the one that makes E × B point along the travel, and so on.
 * Seeds start after the report's 1–3, and every branch a generator can take is forced to appear.
 */

const SEEDS = Array.from({ length: 160 }, (_, i) => i + 4);

/** Every a\pi\times10^{b} in printed TeX, as a × 10^b (the π left out), in order. */
function piTerms(text: string): number[] {
  return [...text.matchAll(/(\d+(?:\.\d+)?)?\\pi\\times10\^\{(-?\d+)\}/g)].map((m) => Number(`${m[1] ?? '1'}e${m[2]}`));
}

/** Plain numbers in printed text, with TeX a\times10^{b} read exactly; π terms, powers and subscripts are skipped. */
function nums(text: string): number[] {
  const t = text
    .replace(/(\d+(?:\.\d+)?)?\\pi\\times10\^\{-?\d+\}/g, ' ')
    .replace(/(\d+(?:\.\d+)?)\\times10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${a}e${b} `)
    .replace(/\^\{[^}]*\}|\^\w|_\{[^}]*\}|_\w/g, ' ');
  return [...t.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:e-?\d+)?/g)].map((m) => Number(m[0]));
}

const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
/** A displayed value such as “4.0 × 10¹⁰ Hz” or “250 Hz”. */
function fromDisplay(text: string): number {
  const m = /(\d+(?:\.\d+)?)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(text)!;
  const exp = m[2] ? [...m[2]].map((c) => SUP[c]).join('') : '0';
  return Number(`${m[1]}e${exp}`);
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-08.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const chosen = (q: Question) => {
  const m = q as McqQuestion;
  return m.options.find((o) => o.id === m.answer)!.text;
};

/** A numeric question's exact value and shown answer agree with an independent value x. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(x), 1e-300));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  expect(nq.conventions.join(' '), `${q.id}: states its precision`).toMatch(/significant figures/);
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

/**
 * The bands by the reprint's table of the spectrum (wavelength in metres): gamma below 10⁻³ nm, X-rays to 1 nm,
 * ultraviolet to 400 nm, visible to 700 nm, infrared to 1 mm, microwaves to 0.1 m, radio beyond.
 */
const TABLE: [string, number][] = [
  ['Gamma rays', 1e-12],
  ['X-rays', 1e-9],
  ['Ultraviolet rays', 4e-7],
  ['Visible light', 7e-7],
  ['Infrared waves', 1e-3],
  ['Microwaves', 0.1],
  ['Radio waves', Infinity],
];
const tableBand = (lambda: number) => TABLE.find(([, max]) => lambda < max)![0];
/**
 * The wider ranges the reprint's own sections quote (UV down to 0.6 nm, X-rays 10 nm to 10⁻⁴ nm, gamma from 10⁻¹⁰ m
 * down, microwaves the gigahertz range), joined to the table's. A wavelength a generator uses must sit in exactly one
 * band by these, so no reading of the reprint makes another option right.
 */
const WIDE: [string, number, number][] = [
  ['Gamma rays', 0, 1e-10],
  ['X-rays', 1e-13, 1e-8],
  ['Ultraviolet rays', 6e-10, 4e-7],
  ['Visible light', 4e-7, 7e-7],
  ['Infrared waves', 7e-7, 1e-3],
  ['Microwaves', 3e-4, 0.3],
  ['Radio waves', 0.1, Infinity],
];
const ORDER = TABLE.map(([name]) => name);
function expectBand(q: Question, lambda: number) {
  const wide = WIDE.filter(([, lo, hi]) => lambda >= lo && lambda <= hi).map(([name]) => name);
  expect(wide, `${q.id}: ${lambda} m is unambiguous | ${q.prompt}`).toEqual([tableBand(lambda)]);
  expect(chosen(q), `${q.id}: ${q.prompt}`).toBe(tableBand(lambda));
}

const C = 3e8;
type Probe = (q: Question) => void;

const NUMERIC: Record<string, Probe> = {
  'id-field-rate': (q) => {
    const [cm2, rate, eps0] = nums(q.prompt);
    expect(eps0).toBe(8.854e-12);
    expectNumeric(q, eps0! * cm2! * 1e-4 * rate!);
  },
  'id-capacitor': (q) => {
    const [Rcm, dmm, rate, eps0] = nums(q.prompt);
    // E = V/d between the plates, so i_d = ε₀ (πR²) (dV/dt)/d.
    expectNumeric(q, (eps0! * Math.PI * (Rcm! / 100) ** 2 * rate!) / (dmm! / 1000));
  },
  'b-between-plates': (q) => {
    const [mu0] = piTerms(q.prompt);
    const [Rcm, i, rcm] = nums(q.prompt);
    expect(rcm!, 'the point is inside the plates').toBeLessThan(Rcm!);
    // Ampère–Maxwell on a loop of radius r: the enclosed displacement current is i r²/R².
    const r = rcm! / 100;
    const R = Rcm! / 100;
    expectNumeric(q, (mu0! * Math.PI * i! * (r * r) / (R * R)) / (2 * Math.PI * r));
  },
  'wavelength-from-frequency': (q) => {
    const m = / at ([\d.]+) (kHz|MHz|GHz)\./.exec(q.prompt)!;
    const nu = Number(m[1]) * { kHz: 1e3, MHz: 1e6, GHz: 1e9 }[m[2] as 'kHz' | 'MHz' | 'GHz'];
    const [, c] = nums(q.prompt);
    const lambda = c! / nu;
    // The source's name implies its band; the wavelength must agree with the table (rulings-2 R2-07).
    const named = /radar|microwave/.test(q.prompt) ? 'Microwaves' : 'Radio waves';
    expect(tableBand(lambda), q.prompt).toBe(named);
    expectNumeric(q, lambda);
  },
  'frequency-from-wavelength': (q) => {
    const m = /wavelength \$([\d.]+)\$ (nm|µm|cm|m) in vacuum/.exec(q.prompt)!;
    const lambda = Number(m[1]) * { nm: 1e-9, µm: 1e-6, cm: 1e-2, m: 1 }[m[2] as 'nm' | 'µm' | 'cm' | 'm'];
    const c = nums(q.prompt).at(-1)!;
    expectNumeric(q, c / lambda);
  },
  'medium-speed': (q) => {
    const [er, mr, c] = nums(q.prompt);
    expectNumeric(q, c! / Math.sqrt(er! * mr!));
  },
  'radar-echo': (q) => {
    const [us, c] = nums(q.prompt);
    expectNumeric(q, (c! * us! * 1e-6) / 2 / 1000);
  },
  'tuning-band': (q) => {
    const [f1, f2, c] = nums(q.prompt);
    expect(f1!).toBeLessThan(f2!);
    expectNumeric(q, c! / (f1! * 1e6) - c! / (f2! * 1e6));
  },
  'c-from-constants': (q) => {
    const [mu0] = piTerms(q.prompt);
    const er = Number(/\\varepsilon_r = ([\d.]+)/.exec(q.prompt)?.[1] ?? '1');
    const eps0 = nums(q.prompt).at(-1)!;
    expectNumeric(q, 1 / Math.sqrt(mu0! * Math.PI * er * eps0));
  },
  'b-from-e': (q) => {
    const E0 = Number(/amplitude ([\d.]+) V m⁻¹/.exec(q.prompt)![1]);
    expect(nums(q.prompt).at(-1)).toBe(C);
    expectNumeric(q, E0 / C);
  },
  'e-from-b': (q) => {
    const nT = Number(/amplitude ([\d.]+) nT/.exec(q.prompt)![1]);
    expect(nums(q.prompt).at(-1)).toBe(C);
    expectNumeric(q, C * nT * 1e-9);
  },
  'wave-equation': (q) => {
    const [k, w] = piTerms(q.prompt);
    expect(Math.abs((w! * Math.PI) / (k! * Math.PI) - C), 'ω/k = c').toBeLessThan(1e-6 * C);
    expectNumeric(q, q.prompt.includes('Find the wavelength') ? (2 * Math.PI) / (k! * Math.PI) : (w! * Math.PI) / (2 * Math.PI));
  },
  'energy-density': (q) => {
    if (q.prompt.includes('µT')) {
      const [mu0] = piTerms(q.prompt);
      const B = Number(/amplitude ([\d.]+) µT/.exec(q.prompt)![1]) * 1e-6;
      expectNumeric(q, (B * B) / (2 * mu0! * Math.PI));
    } else {
      const E0 = Number(/amplitude ([\d.]+) V m⁻¹/.exec(q.prompt)![1]);
      const eps0 = nums(q.prompt).at(-1)!;
      expectNumeric(q, 0.5 * eps0 * E0 * E0);
    }
  },
  intensity: (q) => {
    const [x, c, eps0] = nums(q.prompt);
    if (q.prompt.includes('Find the intensity')) expectNumeric(q, 0.5 * c! * eps0! * x! * x!);
    else expectNumeric(q, Math.sqrt((2 * x!) / (c! * eps0!)));
  },
};

type Vec = [number, number, number];
const AXIS: Record<string, Vec> = { '+x': [1, 0, 0], '−x': [-1, 0, 0], '+y': [0, 1, 0], '−y': [0, -1, 0], '+z': [0, 0, 1], '−z': [0, 0, -1] };
const crossV = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const same = (a: Vec, b: Vec) => a.every((v, i) => v === b[i]);
/** The one axis that completes E × B = k, found by trying all six. */
function completing(k: Vec, given: Vec, givenIsE: boolean): string {
  const hits = Object.entries(AXIS).filter(([, v]) => same(givenIsE ? crossV(given, v) : crossV(v, given), k));
  expect(hits).toHaveLength(1);
  return hits[0]![0];
}

const USE_BAND: [RegExp, string][] = [
  [/water purifiers/, 'Ultraviolet rays'],
  [/radar that guides aircraft/, 'Microwaves'],
  [/remote control/, 'Infrared waves'],
  [/kitchen oven/, 'Microwaves'],
  [/broken bone/, 'X-rays'],
  [/destroying cancer cells/, 'Gamma rays'],
  [/FM radio/, 'Radio waves'],
  [/physiotherapy/, 'Infrared waves'],
  [/cornea/, 'Ultraviolet rays'],
  [/crops/, 'Infrared waves'],
  [/speed guns/, 'Microwaves'],
];

const MCQ: Record<string, Probe> = {
  'source-frequency': (q) => {
    const [f] = nums(q.prompt);
    expect(Math.abs(fromDisplay(chosen(q)) - f!), q.prompt).toBeLessThanOrEqual(1e-9 * f!);
    for (const o of (q as McqQuestion).options) if (o.text !== chosen(q)) expect(Math.abs(fromDisplay(o.text) - f!)).toBeGreaterThan(0.04 * f!);
  },
  'band-from-wavelength': (q) => {
    const m = /wavelength of \$([^$]+)\$ (nm|µm|cm|m) in vacuum/.exec(q.prompt)!;
    const lambda = nums(`$${m[1]}$`)[0]! * { nm: 1e-9, µm: 1e-6, cm: 1e-2, m: 1 }[m[2] as 'nm' | 'µm' | 'cm' | 'm'];
    expectBand(q, lambda);
  },
  'band-from-frequency': (q) => {
    const [f, c] = nums(q.prompt);
    expectBand(q, c! / f!);
  },
  'wave-equation-band': (q) => {
    const [k, w] = piTerms(q.prompt);
    expect(Math.abs(w! / k! - C)).toBeLessThan(1e-6 * C);
    expectBand(q, 2 / k!);
  },
  'band-use': (q) => {
    const hit = USE_BAND.filter(([re]) => re.test(q.prompt));
    expect(hit, q.prompt).toHaveLength(1);
    expect(chosen(q)).toBe(hit[0]![1]);
    // X-rays also treat some cancers (the reprint says so), so they must not be a wrong option for cancer.
    if (q.prompt.includes('cancer')) expect((q as McqQuestion).options.map((o) => o.text)).not.toContain('X-rays');
  },
  'spectrum-order': (q) => {
    const words = /order of (increasing|decreasing) (wavelength|frequency)\?/.exec(q.prompt)!;
    const longFirst = (words[1] === 'increasing') === (words[2] === 'frequency');
    const names = (q as McqQuestion).options[0]!.text.split(', ').map((s) => ORDER.find((b) => b.toLowerCase() === s.toLowerCase())!);
    expect(names.every(Boolean), q.prompt).toBe(true);
    const sorted = [...names].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const expected = (longFirst ? sorted.reverse() : sorted).join(', ');
    expect(chosen(q).toLowerCase()).toBe(expected.toLowerCase());
  },
  'e-b-direction': (q) => {
    const k = /travels along ([+−][xyz])/.exec(q.prompt)![1]!;
    const g = /its (electric|magnetic) field at a point is along ([+−][xyz])/.exec(q.prompt)!;
    expect(chosen(q)).toBe(completing(AXIS[k]!, AXIS[g[2]!]!, g[1] === 'electric'));
  },
  'field-vector': (q) => {
    const k = /along ([+−][xyz])\. At/.exec(q.prompt)![1]!;
    const e = /V m⁻¹ along ([+−][xyz])/.exec(q.prompt)![1]!;
    const E = Number(/is ([\d.]+) V m⁻¹/.exec(q.prompt)![1]);
    const dir = completing(AXIS[k]!, AXIS[e]!, true);
    const pick = chosen(q);
    expect(pick.startsWith(`along ${dir},`), `${q.prompt} → ${pick}`).toBe(true);
    expect(Math.abs(nums(pick)[0]! - E / C)).toBeLessThanOrEqual(0.01 * (E / C));
  },
};

describe('phy12-08 probes: every generator is covered', () => {
  it('has a probe for each of the 22 templates', () => {
    const names = templates.map((t) => t.id.replace('phy12-08.', ''));
    expect(names).toHaveLength(22);
    for (const name of names) expect(name in NUMERIC || name in MCQ, name).toBe(true);
  });
});

describe('phy12-08 probes: answers recomputed from the printed prompt (seeds 4–163)', () => {
  it.each(Object.keys(NUMERIC))('%s', (name) => {
    for (const seed of SEEDS) NUMERIC[name]!(build(name, seed));
  });
  it.each(Object.keys(MCQ))('%s', (name) => {
    for (const seed of SEEDS) MCQ[name]!(build(name, seed));
  });
});

describe('phy12-08 probes: every branch is reached', () => {
  const seen = (name: string, key: (q: Question) => string) => new Set(SEEDS.map((s) => key(build(name, s))));

  it('wave-equation: wavelength and frequency', () => {
    expect(seen('wave-equation', (q) => (q.prompt.includes('Find the wavelength') ? 'λ' : 'ν'))).toEqual(new Set(['λ', 'ν']));
  });
  it('energy-density: from E₀ and from B₀', () => {
    expect(seen('energy-density', (q) => (q.prompt.includes('µT') ? 'B' : 'E'))).toEqual(new Set(['B', 'E']));
  });
  it('intensity: I from E₀ and E₀ from I', () => {
    expect(seen('intensity', (q) => (q.prompt.includes('Find the intensity') ? 'I' : 'E'))).toEqual(new Set(['I', 'E']));
  });
  it('c-from-constants: vacuum and a medium', () => {
    expect(seen('c-from-constants', (q) => (q.prompt.includes('varepsilon_r') ? 'medium' : 'vacuum'))).toEqual(new Set(['medium', 'vacuum']));
  });
  it('medium-speed: μ_r = 1 and μ_r > 1', () => {
    expect(seen('medium-speed', (q) => (nums(q.prompt)[1] === 1 ? '1' : '>1'))).toEqual(new Set(['1', '>1']));
  });
  it('e-b-direction: E given and B given', () => {
    expect(seen('e-b-direction', (q) => (q.prompt.includes('electric field at a point') ? 'E' : 'B'))).toEqual(new Set(['E', 'B']));
  });
  it('spectrum-order: all four orders', () => {
    expect(seen('spectrum-order', (q) => /order of ([a-z ]+)\?/.exec(q.prompt)![1]!)).toEqual(new Set(['increasing wavelength', 'decreasing wavelength', 'increasing frequency', 'decreasing frequency']));
  });
  it.each(['band-from-wavelength', 'band-from-frequency', 'wave-equation-band'])('%s: all seven bands', (name) => {
    expect(seen(name, chosen)).toEqual(new Set(ORDER));
  });
  it('band-use: all eleven uses', () => {
    expect(seen('band-use', (q) => USE_BAND.findIndex(([re]) => re.test(q.prompt)).toString()).size).toBe(USE_BAND.length);
  });
  it('source-frequency: all three sources', () => {
    expect(seen('source-frequency', (q) => q.prompt.split(' with a frequency')[0]!).size).toBe(3);
  });
  it('wavelength-from-frequency: all five sources', () => {
    expect(seen('wavelength-from-frequency', (q) => q.prompt.split(' at ')[0]!).size).toBe(5);
  });
});

describe('phy12-08 probes: scope and depth (content-plan §3.2 row 8)', () => {
  const entranceOnly = new Set(pack.concepts.filter((c) => !c.exams.includes('cbse12')).map((c) => c.id));

  it('no level but the optional Entrance form can serve an entrance item, by its source or in 40 planned sessions', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      const s = level.source;
      for (const id of s.handwrittenIds ?? []) expect(pack.handwritten.find((q) => q.id === id)!.exams, `${level.id} ${id}`).toContain('cbse12');
      const pool = s.templateIds ? templates.filter((t) => s.templateIds!.includes(t.id)) : templates.filter((t) => !s.stages || s.stages.includes(t.learningStage));
      for (const t of pool) {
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

  it('CBSE items keep displacement current to the basic idea: no numeric, no field between the plates, no energy density', () => {
    const cbse: Question[] = [...pack.handwritten.filter((q) => q.exams.includes('cbse12'))];
    for (const t of templates.filter((x) => x.exams.includes('cbse12'))) for (const seed of SEEDS.slice(0, 20)) cbse.push(build(t.id.replace('phy12-08.', ''), seed));
    for (const q of cbse) {
      if (q.conceptId === 'displacement-current') expect(q.kind, q.id).not.toBe('numeric');
      expect(q.prompt, q.id).not.toMatch(/energy density|intensity|from their common axis|dE\/dt|V m⁻¹ s⁻¹/);
    }
  });

  it('the storyboard and board item 19 split 3 marks the same way, labelled figure first', () => {
    const sb = pack.lessons.flatMap((l) => l.blocks).find((b) => b.type === 'storyboard' && b.id === 'sb-displacement-current');
    expect(sb?.type).toBe('storyboard');
    if (sb?.type !== 'storyboard') return;
    expect(sb.steps.reduce((s, x) => s + (x.marks ?? 0), 0)).toBe(3);
    expect(sb.steps[0]!.md).toMatch(/label/i);
    const q19 = pack.handwritten.find((q) => q.id === 'hw:phy12-08:19')!;
    expect(q19.marks).toBe(3);
    expect(q19.kind === 'long' && q19.model.map((m) => m.marks)).toEqual(sb.steps.map((s) => s.marks));
  });
});

describe('phy12-08 probes: wording a learner sees', () => {
  it('no “Visible light have”, and no received radio signal or sunlight given a field of a few V m⁻¹', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        const q = buildQuestion(t, seed).question;
        const text = [q.prompt, ...(q.kind === 'mcq' ? q.errors.map((e) => e.why) : [])].join(' ');
        expect(text, q.id).not.toMatch(/Visible light have/);
        expect(q.prompt, q.id).not.toMatch(/radio signal arriving|sunlight reaching/);
      }
    }
  });
});
