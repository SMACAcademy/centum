import type { LabSpec, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { evaluateCondition } from '@centum/lab';
import { planSession } from '@centum/learning';
import { buildQuestion, type Template } from '@centum/generators';
import { MAGMATTER_MATERIAL_ORDER, magMatterModel, type MagMatterParams, type MagMatterState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-5 (docs/plans/rulings-2-phy12-05.md). Each probe reads the numbers a learner sees with its
 * own parser and recomputes the answer by its own route (hand formulas, the dipole field as 3(m·r̂)r̂ − m, the
 * substance lists of the reprint), on seeds after the report's 1–3. Every branch a generator can take is forced to
 * appear, numeric wrong options are checked against their named mistakes, and no seed may print the data of a worked
 * example or exercise of the reprint. The lab is run on the magmatter model: Watch, Predict, Challenge, Observe and
 * Explain must say only what the model shows, and no lab text may quote the model's illustrative data.
 */

const CH = 'phy12-05';
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const K = 1e-7; // μ₀/4π as printed

/** Numbers in printed text, signed when a minus sign stands right before them; TeX a\times10^{b} read as one. */
function nums(text: string): number[] {
  const t = text.replace(/(\d+(?:\.\d+)?)\\times10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${a}e${b} `);
  return [...t.matchAll(/(?<![\w.])([−-]?)(\d+(?:\.\d+)?(?:e-?\d+)?)/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2]));
}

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
const wrongTexts = (q: Question) => (q as McqQuestion).options.filter((o) => o.id !== (q as McqQuestion).answer).map((o) => o.text);
const conv = (q: Question) => q.conventions.join(' ');

/** A numeric question's exact value and shown answer agree with an independent value x, and no wrong option equals it. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-7 * Math.max(Math.abs(x), 1e-300));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

/** Every wrong option is the value its named mistake gives (mistake text → independently recomputed value). */
function expectMistakes(q: Question, named: Record<string, number>) {
  for (const e of (q as NumericQuestion).errors) {
    const want = named[e.mistake];
    expect(want, `${q.id}: unexpected mistake "${e.mistake}"`).toBeDefined();
    expect(Math.abs(e.value - want!), `${q.id}: "${e.mistake}" gives ${want}, option shows ${e.value}`).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(want!), 1e-30));
  }
}

const rad = (d: number) => (d * Math.PI) / 180;
/** The printed "sin X° = a" and "cos X° = b" values in a text. */
const printedTrig = (text: string) => {
  const out: Record<string, number> = {};
  for (const m of text.matchAll(/(sin|cos) (\d+)° = ([−-]?\d+(?:\.\d+)?)/g)) out[`${m[1]}${m[2]}`] = Number(m[3]!.replace('−', '-'));
  return out;
};

// ── The reprint's substances (5.5.1–5.5.3), and the classes they belong to ───────────────────────────────────────
type Kind = 'dia' | 'para' | 'ferro';
const CLASS_OF: Record<string, Kind> = {
  bismuth: 'dia', copper: 'dia', lead: 'dia', silicon: 'dia', water: 'dia', 'sodium chloride': 'dia', nitrogen: 'dia',
  aluminium: 'para', sodium: 'para', calcium: 'para', oxygen: 'para', 'copper chloride': 'para',
  iron: 'ferro', cobalt: 'ferro', nickel: 'ferro', gadolinium: 'ferro', alnico: 'ferro',
};
const NAME: Record<Kind, string> = { dia: 'Diamagnetic', para: 'Paramagnetic', ferro: 'Ferromagnetic' };
const classOf = (name: string) => CLASS_OF[name.replace(/ gas at STP$/, '')];

// ── Directions: a dipole's field 3(m·r̂)r̂ − m, with compass points as vectors ─────────────────────────────────────
const COMPASS: Record<string, [number, number]> = { North: [0, 1], East: [1, 0], South: [0, -1], West: [-1, 0] };
const toCompass = ([x, y]: [number, number]) => Object.entries(COMPASS).find(([, v]) => Math.abs(v[0] * x + v[1] * y - Math.hypot(x, y)) < 1e-9)?.[0];

type Probe = (q: Question, tag: (t: string) => void) => void;

const PROBES: Record<string, Probe> = {
  'field-lines': (q, tag) => {
    tag(q.prompt.includes('solenoid') ? 'solenoid' : 'magnet');
    const TRUE = [/form closed loops: inside the (magnet|solenoid) they run from the S (pole|end) to the N (pole|end)/, /crowd closer together, the field is stronger/, /tangent to a line at any point gives the direction of B/, /^No two of them ever cross/];
    expect(TRUE.some((r) => r.test(chosen(q))), chosen(q)).toBe(true);
    for (const w of wrongTexts(q)) expect(TRUE.some((r) => r.test(w)), w).toBe(false);
  },
  'bar-magnet': (q, tag) => {
    const a = chosen(q);
    if (q.prompt.includes(' cuts ')) {
      const [pieces] = nums(q.prompt);
      tag(`cut-${pieces === 2 ? 2 : 'many'}`);
      expect(a).toMatch(/magnet with a N pole and a S pole/);
    } else if (q.prompt.includes('two iron bars')) {
      tag('test');
      expect(a).toMatch(/repels/);
      for (const w of wrongTexts(q)) expect(w).not.toMatch(/repel/);
    } else if (q.prompt.includes('filings')) {
      tag('filings');
      expect(a).toMatch(/two ends/);
    } else {
      tag('hung');
      expect(a).toMatch(/north–south, with its N pole towards the geographic north/);
    }
  },
  'solenoid-equivalent': (q, tag) => {
    const a = chosen(q);
    const look = q.prompt.match(/at its (left|right) end, .* round (clockwise|anticlockwise)/);
    if (look) {
      tag(`pole-${look[1]}-${look[2]}`);
      // Seen from outside an end, a current circulating anticlockwise about the line of sight drives B out of that
      // end (right-hand rule), whichever end it is: a N pole.
      expect(a).toMatch(look[2] === 'anticlockwise' ? /N pole/ : /S pole/);
    } else if (q.prompt.includes('splits')) {
      tag('split');
      expect(a).toMatch(/N pole at one end and a S pole at the other/);
    } else {
      tag('why');
      expect(a).toMatch(/circulating currents/);
    }
  },
  'gauss-closed': (q, tag) => {
    const [phi] = nums(q.prompt);
    tag(q.prompt.match(/S (encloses only the N pole|encloses the whole|encloses one end|cuts through)/)![1]!);
    expect(chosen(q)).toBe('0 mWb');
    const byValue = (a: number, b: number) => a - b;
    expect(wrongTexts(q).map((w) => nums(w)[0]!).sort(byValue)).toEqual([-phi!, phi!, 2 * phi!].sort(byValue));
  },
  'gauss-surface': (q, tag) => {
    const cone = q.prompt.includes('cone');
    tag(cone ? 'cone' : 'hemisphere');
    const v = nums(q.prompt);
    const [rCm, hCm, B] = cone ? [v[0]!, v[1]!, v[2]!] : [v[0]!, 0, v[1]!];
    const r = rCm / 100;
    const h = hCm / 100;
    expect(conv(q)).toMatch(/mWb/);
    expectNumeric(q, B * Math.PI * r * r * 1000);
    expectMistakes(q, {
      'Used the area of the curved part': B * (cone ? Math.PI * r * Math.sqrt(r * r + h * h) : 2 * Math.PI * r * r) * 1000,
      'Took the flux through the curved part as zero': 0,
      'Put the radius in centimetres': B * Math.PI * rCm * rCm * 1000,
    });
  },
  'gauss-tilted': (q, tag) => {
    const cone = q.prompt.includes('cone');
    const into = q.prompt.includes('enters the closed surface');
    const v = nums(q.prompt);
    const [rCm, hCm, B, theta] = cone ? [v[0]!, v[1]!, v[2]!, v[3]!] : [v[0]!, 0, v[1]!, v[2]!];
    const t = printedTrig(q.prompt);
    const c = t[`cos${theta}`]!;
    const s = t[`sin${theta}`]!;
    expect(Math.abs(c - Math.cos(rad(theta))), 'printed cosine').toBeLessThan(0.002);
    tag(`${cone ? 'cone' : 'hemisphere'}-${into ? 'in' : 'out'}-${theta}`);
    expect(conv(q)).toMatch(/outward flux as positive/i);
    const r = rCm / 100;
    const h = hCm / 100;
    // The lines that cross the disc cross the curved part the other way: outward there if they enter by the disc.
    const curved = (into ? 1 : -1) * B * Math.PI * r * r * c * 1000;
    expectNumeric(q, curved);
    expectMistakes(q, {
      'Gave the curved part the disc’s sign': -curved,
      'Used sin θ': (curved / c) * s,
      'Took the flux through the curved part as zero': 0,
      'Used the area of the curved part': Math.sign(curved) * B * c * (cone ? Math.PI * r * Math.sqrt(r * r + h * h) : 2 * Math.PI * r * r) * 1000,
    });
  },
  'dipole-direction': (q, tag) => {
    const mDir = q.prompt.match(/N pole pointing (north|east|south|west)/)![1]!;
    const m = COMPASS[mDir[0]!.toUpperCase() + mDir.slice(1)]!;
    let rHat: [number, number];
    if (q.prompt.includes('beyond its N pole')) {
      tag('axis-n');
      rHat = m;
    } else if (q.prompt.includes('beyond its S pole')) {
      tag('axis-s');
      rHat = [-m[0], -m[1]];
    } else {
      const side = q.prompt.match(/due (north|east|south|west) of its centre/)![1]!;
      tag('equator');
      rHat = COMPASS[side[0]!.toUpperCase() + side.slice(1)]!;
      expect(Math.abs(rHat[0] * m[0] + rHat[1] * m[1]), 'the point is on the equator').toBe(0);
    }
    const dot = m[0] * rHat[0] + m[1] * rHat[1];
    const B: [number, number] = [3 * dot * rHat[0] - m[0], 3 * dot * rHat[1] - m[1]];
    expect(chosen(q)).toBe(toCompass(B));
  },
  'torque-orientation': (q, tag) => {
    if (q.prompt.includes('potential energy')) {
      const least = q.prompt.includes('the least');
      tag(least ? 'energy-least' : 'energy-greatest');
      const U = (d: number) => -Math.cos(rad(d));
      const pick = [0, 90, 180].reduce((best, d) => (least ? (U(d) < U(best) ? d : best) : U(d) > U(best) ? d : best));
      expect(chosen(q)).toContain(`θ = ${pick}°`);
      return;
    }
    const [theta] = nums(q.prompt);
    tag(`angle-${theta}`);
    const torque = Math.abs(Math.sin(rad(theta!)));
    if (torque > 0.5) expect(chosen(q)).toMatch(/torque on the magnet is the largest/);
    else if (Math.cos(rad(theta!)) > 0) expect(chosen(q)).toMatch(/No torque acts, and the magnet is in stable equilibrium/);
    else expect(chosen(q)).toMatch(/unstable equilibrium/);
  },
  'axial-field': (q) => {
    const [m, rCm] = nums(q.prompt);
    const r = rCm! / 100;
    const B = ((K * 2 * m!) / r ** 3) * 1e6;
    expect(conv(q)).toMatch(/10\^\{-7\}/);
    expect(m, 'the reprint exercise moment').not.toBe(0.48);
    expectNumeric(q, B);
    expectMistakes(q, {
      'Used the equatorial formula': B / 2,
      'Used 1/r² instead of 1/r³': ((K * 2 * m!) / r ** 2) * 1e6,
      'Used μ₀ in place of μ₀/4π': ((4 * Math.PI * K * 2 * m!) / r ** 3) * 1e6,
      'Put r in centimetres': ((K * 2 * m!) / rCm! ** 3) * 1e6,
    });
  },
  'equatorial-field': (q) => {
    const [m, rCm] = nums(q.prompt);
    const r = rCm! / 100;
    const B = ((K * m!) / r ** 3) * 1e6;
    expect(m, 'the reprint exercise moment').not.toBe(0.48);
    expectNumeric(q, B);
    expectMistakes(q, {
      'Used the axial formula': 2 * B,
      'Used 1/r² instead of 1/r³': ((K * m!) / r ** 2) * 1e6,
      'Used μ₀ in place of μ₀/4π': ((4 * Math.PI * K * m!) / r ** 3) * 1e6,
      'Put r in centimetres': ((K * m!) / rCm! ** 3) * 1e6,
    });
  },
  'dipole-compare': (q, tag) => {
    const v = nums(q.prompt);
    const axial = (m: number, r: number) => (2 * m) / r ** 3;
    const equatorial = (m: number, r: number) => m / r ** 3;
    if (q.prompt.includes('ratio')) {
      tag('ratio');
      const [ra, re] = [v[0]!, v[1]!];
      expectNumeric(q, axial(1, ra) / equatorial(1, re));
      expectMistakes(q, {
        'Left out the factor 2': equatorial(1, ra) / equatorial(1, re),
        'Put the factor 2 on the equator': equatorial(1, ra) / axial(1, re),
        'Used 1/r²': (2 / ra ** 2) / (1 / re ** 2),
        'Turned the distance ratio upside down': 2 * (ra / re) ** 3,
      });
    } else {
      tag('field');
      const [bp, ra, re] = [v[0]!, v[1]!, v[2]!];
      const m = bp / axial(1, ra); // the moment, in the units that make B_P = bp
      expectNumeric(q, equatorial(m, re));
      expectMistakes(q, {
        'Left out the factor 2': bp * (ra / re) ** 3,
        'Put the factor 2 on the equator': 2 * bp * (ra / re) ** 3,
        'Used 1/r²': 0.5 * bp * (ra / re) ** 2,
        'Turned the distance ratio upside down': 0.5 * bp * (re / ra) ** 3,
      });
    }
  },
  'magnet-torque': (q, tag) => {
    const v = nums(q.prompt);
    const t = printedTrig(q.prompt);
    if (q.prompt.startsWith('A bar magnet of')) {
      const [m, B, theta] = [v[0]!, v[1]!, v[2]!];
      tag(`torque-${theta === 90 ? 90 : 'oblique'}`);
      const s = theta === 90 ? 1 : t[`sin${theta}`]!;
      const c = theta === 90 ? 0 : t[`cos${theta}`]!;
      expect(!(B === 0.25 && theta === 30) && !(m === 0.32 && B === 0.15), 'reprint exercise data').toBe(true);
      expectNumeric(q, m * B * s);
      expectMistakes(q, { 'Used cos θ': m * B * c, 'Left out sin θ': m * B });
    } else {
      const [theta, B, tau] = [v[0]!, v[1]!, v[2]!];
      tag(`moment-${theta === 90 ? 90 : 'oblique'}`);
      const s = theta === 90 ? 1 : t[`sin${theta}`]!;
      const c = theta === 90 ? 0 : t[`cos${theta}`]!;
      expect(!(B === 0.25 && theta === 30), 'reprint exercise data').toBe(true);
      expectNumeric(q, tau / (B * s));
      expectMistakes(q, { 'Used cos θ': tau / (B * c), 'Left out sin θ': tau / B });
    }
  },
  'magnet-work': (q, tag) => {
    const v = nums(q.prompt);
    const along = q.prompt.includes('lies along');
    const [m, a, B, b] = along ? [v[0]!, 0, v[1]!, v[2]!] : [v[0]!, v[1]!, v[2]!, v[3]!];
    tag(`${a}-${b}`);
    const t = printedTrig(conv(q));
    const cos = (d: number) => (d === 0 ? 1 : t[`cos${d}`]!);
    expect(cos(b), `cos ${b}° is printed`).toBeDefined();
    expect(!(m === 1.5 && B === 0.22), 'reprint exercise data').toBe(true);
    // Work by the external torque = rise in U = −mB cos θ.
    const U = (d: number) => -m * B * cos(d);
    expectNumeric(q, U(b) - U(a));
    expectMistakes(q, {
      'Gave the final energy as the work': U(b),
      // U taken as +mB sin θ: W = mB sin θ₂ − mB sin θ₁.
      'Took the energy as mB sin θ, so W = mB(sin θ₂ − sin θ₁)': m * B * (Math.sin(rad(b)) - Math.sin(rad(a))),
      'Took U₁ − U₂': U(a) - U(b),
    });
  },
  'solenoid-torque': (q, tag) => {
    const v = nums(q.prompt);
    const [N, Acm, I, B, theta] = [v[0]!, v[1]!, v[2]!, v[3]!, v[4]!];
    tag(`${theta}`);
    const t = printedTrig(q.prompt);
    const m = N * I * Acm * 1e-4;
    expect([800, 2000], 'reprint exercise turns').not.toContain(N);
    expectNumeric(q, m * B * t[`sin${theta}`]!);
    expectMistakes(q, {
      'Used cos θ': m * B * t[`cos${theta}`]!,
      'Left out the number of turns': I * Acm * 1e-4 * B * t[`sin${theta}`]!,
      'Used the area in cm²': N * I * Acm * B * t[`sin${theta}`]!,
    });
  },
  magnetisation: (q, tag) => {
    const [L, A, x] = nums(q.prompt);
    const V = L! * A! * 1e-6;
    expect(conv(q)).toMatch(/2 significant figures/);
    if (q.prompt.includes('Find the magnetisation')) {
      tag('find-M');
      expectNumeric(q, x! / V);
      expectMistakes(q, {
        'Gave the moment as the magnetisation': x!,
        'Used the volume in cm³': x! / (L! * A!),
        'Divided by the cross-section only': x! / (A! * 1e-4),
        'Multiplied by the volume': x! * V,
      });
    } else {
      tag('find-m');
      expectNumeric(q, x! * V);
      expectMistakes(q, {
        'Divided by the volume': x! / V,
        'Used the volume in cm³': x! * L! * A!,
        'Multiplied by the cross-section only': x! * A! * 1e-4,
      });
    }
  },
  'magnetisation-atoms': (q, tag) => {
    const [L, A, density, mu, f] = nums(q.prompt);
    const V = L! * A! * 1e-6;
    const atomsLined = density! * V * (f! / 100);
    const total = atomsLined * mu!;
    if (q.prompt.includes('magnetisation of the rod')) {
      tag('M');
      expectNumeric(q, total / V);
      expectMistakes(q, {
        'Counted every atomic moment': density! * mu!,
        'Used the percentage as a whole number': f! * density! * mu!,
        'Multiplied by the rod’s volume': total,
      });
    } else {
      tag('m');
      expectNumeric(q, total);
      expectMistakes(q, {
        'Gave the magnetisation as the moment': total / V,
        'Counted every atomic moment': density! * V * mu!,
        'Used the volume in cm³': (total / V) * L! * A!,
        'Used the percentage as a whole number': f! * total,
      });
    }
  },
  bhm: (q, tag) => {
    const [n, I, mur] = nums(q.prompt);
    expect(!(n === 1000 && I === 2) && mur !== 400, 'the reprint example').toBe(true);
    const H = n! * I!;
    const mu0 = 4 * Math.PI * 1e-7;
    if (q.prompt.includes('intensity H')) {
      tag('H');
      expectNumeric(q, H);
      expectMistakes(q, { 'Let the core change H': mur! * H, 'Divided by μᵣ': H / mur! });
    } else if (q.prompt.includes('field B')) {
      tag('B');
      expectNumeric(q, mu0 * mur! * H);
      expectMistakes(q, { 'Left out the core': mu0 * H });
    } else {
      tag('M');
      // B = μ₀(H + M) and B = μ₀μᵣH, so M = (μᵣ − 1)H.
      expectNumeric(q, (mu0 * mur! * H) / mu0 - H);
      expectMistakes(q, { 'Took χ = μᵣ': mur! * H });
    }
  },
  'material-class': (q, tag) => {
    const named = q.prompt.match(/^How is (.+) classed/);
    let kind: Kind;
    if (named) {
      tag('substance');
      kind = classOf(named[1]!)!;
      expect(kind, `${named[1]} is a reprint example`).toBeDefined();
    } else if (q.prompt.includes('hangs a small sample')) {
      tag('behaviour');
      kind = q.prompt.includes('pushed weakly') ? 'dia' : q.prompt.includes('pulled weakly') ? 'para' : 'ferro';
      expect(q.prompt).toMatch(/pushed weakly|pulled weakly|pulled strongly/);
    } else {
      tag('atoms');
      kind = q.prompt.includes('no net magnetic moment of their own') ? 'dia' : q.prompt.includes('domains') ? 'ferro' : 'para';
    }
    expect(chosen(q)).toBe(NAME[kind]);
  },
  'material-behaviour': (q, tag) => {
    expect(q.prompt, 'no rod of water or of a salt').not.toMatch(/\brod\b/);
    if (q.prompt.includes('superconductor')) {
      tag('superconductor');
      expect(chosen(q)).toMatch(/pushed out of it completely/);
      return;
    }
    const kind = q.prompt.match(/\(a (dia|para|ferro)magnetic substance\)/)![1] as Kind;
    const substance = q.prompt.match(/of (.+?) \(a /)![1]!;
    expect(classOf(substance), `${substance} is a reprint ${kind}magnet`).toBe(kind);
    const a = chosen(q);
    if (q.prompt.endsWith('What does it do?')) {
      tag(`move-${kind}`);
      expect(a).toMatch({ dia: /pushed weakly towards the weaker/, para: /pulled weakly towards the stronger/, ferro: /pulled strongly towards the stronger/ }[kind]);
    } else if (q.prompt.includes('field lines')) {
      tag(`lines-${kind}`);
      expect(a).toMatch({ dia: /pushed out of it a little/, para: /crowd into it a little/, ferro: /crowd strongly into it/ }[kind]);
    } else {
      tag(`magnetised-${kind}`);
      expect(a).toMatch({ dia: /^Weakly, opposite/, para: /^Weakly, along/, ferro: /^Strongly, along/ }[kind]);
    }
  },
  'materials-identify': (q, tag) => {
    expect(q.prompt, 'no rod of water or of a salt').not.toMatch(/\brods?\b/);
    const kinds = ['P', 'Q', 'R'].map((rod) => {
      const m = q.prompt.match(new RegExp(`${rod} is (pushed weakly away|pulled weakly|pulled strongly)`))!;
      return (m[1] === 'pushed weakly away' ? 'dia' : m[1] === 'pulled weakly' ? 'para' : 'ferro') as Kind;
    });
    tag(kinds.join('-'));
    const names = chosen(q).split(', ').map((p) => p.slice(2));
    names.forEach((name, i) => expect(classOf(name), `${name} for ${kinds[i]}`).toBe(kinds[i]));
    for (const w of wrongTexts(q)) {
      const wrong = w.split(', ').map((p) => p.slice(2));
      expect(wrong.every((name, i) => classOf(name) === kinds[i]), w).toBe(false);
    }
  },
  'temperature-effect': (q, tag) => {
    const a = chosen(q);
    const run = q.prompt.match(/(cools|warms) it from (\d+) K to (\d+) K/);
    if (run) {
      const gas = q.prompt.includes('gas');
      tag(`${run[1]}${gas ? '-gas' : ''}`);
      const [T1, T2] = [Number(run[2]), Number(run[3])];
      if (gas) expect(T2, 'a gas stays above its boiling point').toBeGreaterThanOrEqual(150);
      // Fewer moments stay lined up the hotter it is: M rises on cooling.
      expect(a).toBe(T2 < T1 ? 'It increases' : 'It decreases');
    } else if (q.prompt.includes('Curie temperature')) {
      tag('ferro');
      expect(a).toMatch(/^Paramagnetically/);
    } else {
      tag('why');
      expect(a).toMatch(/thermal motion/i);
    }
  },
  'curie-law': (q, tag) => {
    const [chi1, a, b] = nums(q.prompt);
    const celsius = q.prompt.includes('°C');
    tag(celsius ? 'celsius' : 'kelvin');
    const [T1, T2] = celsius ? [a! + 273, b! + 273] : [a!, b!];
    expectNumeric(q, (chi1! * T1) / T2);
    expectMistakes(q, { 'Took χ proportional to T': (chi1! * T2) / T1, ...(celsius ? { 'Used the temperatures in °C': (chi1! * a!) / b! } : {}) });
  },
};

/** The branches each template must show over the probe seeds. */
const BRANCHES: Record<string, string[]> = {
  'field-lines': ['magnet', 'solenoid'],
  'bar-magnet': ['cut-2', 'cut-many', 'test', 'filings', 'hung'],
  'solenoid-equivalent': ['pole-left-clockwise', 'pole-left-anticlockwise', 'pole-right-clockwise', 'pole-right-anticlockwise', 'split', 'why'],
  'gauss-closed': ['encloses only the N pole', 'encloses the whole', 'encloses one end', 'cuts through'],
  'gauss-surface': ['hemisphere', 'cone'],
  'gauss-tilted': ['cone-in-37', 'cone-out-53', 'hemisphere-in-60', 'hemisphere-out-37'],
  'dipole-direction': ['axis-n', 'axis-s', 'equator'],
  'torque-orientation': ['angle-0', 'angle-90', 'angle-180', 'energy-least', 'energy-greatest'],
  'dipole-compare': ['ratio', 'field'],
  'magnet-torque': ['torque-90', 'torque-oblique', 'moment-90', 'moment-oblique'],
  'magnet-work': ['0-60', '0-90', '0-120', '0-180', '60-180', '90-180', '60-120'],
  'solenoid-torque': ['37', '53', '60'],
  magnetisation: ['find-M', 'find-m'],
  'magnetisation-atoms': ['M', 'm'],
  bhm: ['H', 'B', 'M'],
  'material-class': ['substance', 'behaviour', 'atoms'],
  'material-behaviour': ['superconductor', 'move-dia', 'move-para', 'move-ferro', 'lines-dia', 'lines-para', 'lines-ferro', 'magnetised-dia', 'magnetised-para', 'magnetised-ferro'],
  'materials-identify': ['dia-para-ferro', 'ferro-dia-para', 'para-ferro-dia'],
  'temperature-effect': ['cools', 'warms', 'cools-gas', 'warms-gas', 'ferro', 'why'],
  'curie-law': ['celsius', 'kelvin'],
};

describe('phy12-05 probes: every generator, recomputed from its printed prompt', () => {
  it('has a probe for every template', () => {
    for (const t of templates) expect(PROBES[t.id.replace(`${CH}.`, '')], t.id).toBeDefined();
  });

  for (const [name, probe] of Object.entries(PROBES)) {
    it(`${name}: seeds 4–203 agree, and every branch appears`, () => {
      const tags = new Set<string>();
      for (const seed of SEEDS) probe(build(name, seed), (t) => tags.add(t));
      for (const b of BRANCHES[name] ?? []) expect(tags, `${name} never shows ${b}`).toContain(b);
    });
  }
});

// ── Hand-written questions ───────────────────────────────────────────────────────────────────────────────────────
const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:${CH}:${String(k).padStart(2, '0')}`)!;

describe('phy12-05 probes: hand-written questions', () => {
  it('long answers add up to the marks their prompts state', () => {
    for (const q of pack.handwritten) {
      if (q.kind !== 'long') continue;
      const stated = q.prompt.match(/\((\d+) marks?\)/);
      expect(stated, q.id).not.toBeNull();
      expect(q.marks, q.id).toBe(Number(stated![1]));
    }
  });

  it('assertion–reason keys follow from judging A and R separately', () => {
    // [A true, R true, R explains A]
    const judged: Record<number, [boolean, boolean, boolean]> = {
      8: [true, true, true], // closed loops because there are no monopoles
      9: [true, false, false], // diamagnet atoms have no permanent moment
      10: [true, true, false], // R is about a uniform field
      11: [true, true, true],
      12: [false, false, false], // soft iron loses its magnetisation
      13: [true, true, false], // electric lines never cross either
      26: [true, true, true],
    };
    for (const [k, [a, r, explains]] of Object.entries(judged)) {
      const q = hw(Number(k));
      expect(q.kind).toBe('ar');
      const key = a && r ? (explains ? 'A' : 'B') : a ? 'C' : r ? 'E' : 'D';
      if (q.kind === 'ar') expect(q.answer, q.id).toBe(key);
    }
  });

  it('hw:25 orders by μᵣ = 1 + χ', () => {
    const chiSign: Record<string, number> = { superconductor: -1, bismuth: -1e-5, vacuum: 0, aluminium: 1e-5, iron: 1000 };
    const q = hw(25);
    if (q.kind === 'order') expect(q.answer).toEqual([...q.answer].sort((x, y) => chiSign[x]! - chiSign[y]!));
  });

  it('hw:24: χ = −1 gives μᵣ = 0, the superconductor', () => {
    expect(chosen(hw(24))).toMatch(/superconductor/i);
  });

  it('hw:03: only the set of reprint diamagnets is right', () => {
    const q = hw(3) as McqQuestion;
    const allDia = (t: string) => t.replace(' and ', ', ').split(', ').every((s) => classOf(s.toLowerCase()) === 'dia');
    expect(allDia(chosen(q))).toBe(true);
    for (const w of wrongTexts(q)) expect(allDia(w), w).toBe(false);
  });
});

// ── Scope ────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('phy12-05 probes: scope', () => {
  const QUALITATIVE = new Set(['bar-magnet', 'equivalent-solenoid', 'dipole-field', 'dipole-in-field', 'temperature']);
  const bad = (q: Question) =>
    !q.exams.includes('cbse12') || q.learningStage === 'entrance' || q.conceptId === 'intensity-susceptibility' || (q.kind === 'numeric' && QUALITATIVE.has(q.conceptId));

  it('no CBSE level and not the checkpoint ever draws an entrance, NCERT-only or qualitative-line numeric item', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (let attempt = 1; attempt <= 40; attempt++) {
        for (const q of planSession(pack, templates, level, 'probe', attempt).questions) expect(bad(q), `${level.id} → ${q.id}`).toBe(false);
      }
    }
  });

  it('the entrance level draws only entrance-tagged items', () => {
    const level = pack.ladder.find((l) => l.kind === 'entrance')!;
    for (let attempt = 1; attempt <= 20; attempt++) {
      for (const q of planSession(pack, templates, level, 'probe', attempt).questions) expect(q.exams, q.id).not.toContain('cbse12');
    }
  });
});

// ── The lab, run on the magmatter model ───────────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const STATE_KEYS = new Set(['r', 'theta']);
const BASE: MagMatterParams = { ...magMatterModel.defaultParams, ...(lab.simulation.params as Partial<MagMatterParams>) };
type R = Record<string, number>;

function at(set: Record<string, unknown>, from: { state: MagMatterState; params: MagMatterParams } = { state: magMatterModel.initialize(BASE), params: BASE }) {
  let state = from.state;
  const params = { ...from.params };
  for (const [k, v] of Object.entries(set)) if (!STATE_KEYS.has(k)) (params as Record<string, unknown>)[k] = v;
  for (const [k, v] of Object.entries(set)) if (STATE_KEYS.has(k)) state = magMatterModel.setVariable(state, k, v as number, params);
  return { state, params, r: magMatterModel.derive(state, params) as unknown as R };
}
const shown = (r: R, mode: string) => lab.activities.explain.filter((e) => !e.when || evaluateCondition(e.when, { results: r, mode })).map((e) => e.id);
const DEG = Math.PI / 180;

/** Every string in a value, recursively. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

describe('phy12-05 probes: the lab', () => {
  it('every Watch step says what the model shows', () => {
    let s = at({});
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps[0]!.bProbe).toBeCloseTo(25, 9); // (μ₀/4π)·2·1/0.2³ T = 25 µT
    expect(steps[0]!.along).toBe(1);
    expect(steps[1]!.bProbe).toBeCloseTo(12.5, 9);
    expect(steps[1]!.along).toBe(-1);
    expect(steps[2]!.bProbe).toBeCloseTo(25 / 8, 9); // "about 3.1 µT"
    expect(steps[2]!.r).toBe(40);
    expect(steps[3]!.netFlux).toBe(0);
    expect(steps[4]!.theta).toBeCloseTo(60 * DEG, 12);
    expect(steps[4]!.torque).toBeCloseTo(0.05 * Math.sin(60 * DEG), 12);
    expect(steps[5]!.torque).toBe(0);
    expect(steps[5]!.energy).toBeCloseTo(-0.05, 12);
    expect(steps[5]!.equilibrium).toBe(1);
    expect(steps[6]!.kind).toBe(0);
    expect(steps[6]!.magnetisation).toBeLessThan(0);
    expect(steps[6]!.pull).toBe(-1);
    expect(steps[7]!.kind).toBe(1);
    expect(steps[7]!.magnetisation).toBeGreaterThan(0);
    expect(steps[8]!.kind).toBe(2);
    expect(steps[8]!.magnetisation).toBeGreaterThan(100 * steps[8]!.hField!);
    expect(steps[9]!.temperature).toBe(1200);
    expect(steps[9]!.kind).toBe(1);
  });

  it('every Predict explanation gives the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r, at({ [p.variable]: p.to }, given).r] as const;
    };
    const [a, b] = run('double-r');
    expect(roundSig(a.bProbe!, 3)).toBe(29.6);
    expect(roundSig(b.bProbe!, 3)).toBe(3.7);
    expect(b.bProbe! / a.bProbe!).toBeCloseTo(1 / 8, 12);
    const [u0, u180] = run('turn-round');
    expect(u0.energy).toBeCloseTo(-0.04, 12);
    expect(u180.energy).toBeCloseTo(0.04, 12);
    expect(u180.work).toBeCloseTo(0.08, 12);
    const [cold, warm] = run('warm-oxygen');
    expect(warm.chi! / cold.chi!).toBeCloseTo(0.5, 12);
  });

  it('every Challenge goal is reachable with its controls and its success line is true', () => {
    const goal = (id: string) => lab.activities.challenges.find((c) => c.id === id)!.goal;
    for (const deg of [30, 150]) {
      const r = at({ theta: deg * DEG }).r;
      expect(evaluateCondition(goal('half-torque'), { results: r, mode: 'torque' }), `${deg}°`).toBe(true);
    }
    const eq = at({ probe: 'equator', moment: 2, r: 20 }).r;
    expect(evaluateCondition(goal('equator-25'), { results: eq, mode: 'dipole' })).toBe(true);
    expect(eq.bAxis).toBeCloseTo(50, 9);
  });

  it('every Observe target can be reached', () => {
    const reach: Record<string, Record<string, unknown>> = {
      'strong-spot': { probe: 'axis', r: 10 },
      stable: { theta: 0 },
      unstable: { theta: Math.PI },
      'pushed-out': { material: 'bismuth' },
      'iron-hot': { material: 'iron', temperature: 1050 },
    };
    for (const o of lab.activities.observe) expect(evaluateCondition(o.condition, { results: at(reach[o.id]!).r }), o.id).toBe(true);
  });

  it('the torque cards: one at every dial angle, and only “No torque” where sin θ is nil', () => {
    for (let d = 0; d <= 180; d++) {
      const r = at({ theta: d * DEG }).r;
      const ids = shown(r, 'torque');
      expect(ids.length, `${d}°`).toBe(1);
      if (ids[0] === 'balanced') {
        expect(d === 0 || d === 180, `${d}°`).toBe(true);
        expect(r.equilibrium).not.toBe(0);
      } else {
        expect(ids[0]).toBe('turning');
        expect(r.torque).toBeGreaterThan(0);
        expect(r.work).toBeCloseTo(r.moment! * r.field! * 1e-3 * (1 - Math.cos(d * DEG)), 12);
      }
    }
  });

  it('the materials cards: one at every reachable setting, each saying only what the model shows', () => {
    const below = (material: string, current: number, curie: number) => at({ material, current, temperature: Math.floor((curie - 1) / 10) * 10 }).r;
    for (const material of MAGMATTER_MATERIAL_ORDER) {
      for (let T = 100; T <= 1500; T += 10) {
        for (let k = 0; k <= 40; k++) {
          const current = k * 0.05;
          const r = at({ material, current, temperature: T }).r;
          const ids = shown(r, 'materials');
          expect(ids.length, `${material} ${T} K ${current} A: ${ids}`).toBe(1);
          const H = r.hField!;
          const M = r.magnetisation!;
          switch (ids[0]) {
            case 'ferro':
              expect(r.kind).toBe(2);
              expect(M, `${material} ${T} K: M far larger than H`).toBeGreaterThan(5 * H);
              expect(T).toBeLessThan(r.curieTemp!);
              break;
            case 'weak':
              expect(r.hasCurie).toBe(0);
              expect(Math.abs(M), `${material}: M tiny beside H`).toBeLessThan(1e-3 * H);
              break;
            case 'hot-ferro': {
              expect(T).toBeGreaterThanOrEqual(r.curieTemp!);
              const cold = below(material, current, r.curieTemp!);
              expect(cold.kind).toBe(2);
              expect(r.chi!, `${material} ${T} K: χ far less than below T_c`).toBeLessThan(0.1 * cold.chi!);
              break;
            }
            case 'off':
              expect(current).toBe(0);
              expect(M).toBe(0);
              break;
            default:
              throw new Error(`unexpected card ${ids[0]}`);
          }
        }
      }
    }
  });

  it('stand-in readouts carry their unavailable rules where the model reports a placeholder', () => {
    const q = (result: string) => lab.quantities.find((x) => x.result === result)!;
    const off = (result: string, r: R) => (q(result).unavailable ?? []).some((u) => evaluateCondition(u.when, { results: r }));
    const coldIronNoCurrent = at({ material: 'iron', current: 0, temperature: 300 }).r;
    expect(off('chi', coldIronNoCurrent)).toBe(true);
    expect(off('muR', coldIronNoCurrent)).toBe(true);
    expect(off('chi', at({ material: 'iron', current: 1, temperature: 300 }).r)).toBe(false);
    expect(off('chi', at({ material: 'iron', current: 0, temperature: 1200 }).r), 'χ = C/(T − T_c) is a real value above T_c').toBe(false);
    expect(off('curieTemp', at({ material: 'bismuth' }).r)).toBe(true);
    expect(off('curieTemp', at({ material: 'nickel' }).r)).toBe(false);
  });

  it('no lab text quotes the model’s illustrative χ, Curie or Earth data, or the absent topics', () => {
    const MODEL = [1.66e-5, 9.8e-6, 2.6e-5, 2.3e-5, 2.1e-6, 600, 5000, 631, 1043, 4.9e5, 1.7e6, 7.5e-6];
    for (const text of strings(lab)) {
      for (const x of nums(text)) expect(MODEL.some((v) => Math.abs(Math.abs(x) - v) <= 1e-9 * v), `"${text}" quotes ${x}`).toBe(false);
      expect(text, text).not.toMatch(/Thiruvananthapuram|Chennai|Mumbai|Delhi|Srinagar|hysteresis|retentivity|coercivity|declination|\bdip\b/i);
    }
  });
});
