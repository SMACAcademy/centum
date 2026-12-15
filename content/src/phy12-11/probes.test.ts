import type { McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { photoelectricModel, type PhotoelectricParams, type PhotoelectricState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-11 (rulings-2-phy12-11). Each probe reads the numbers a learner sees in the printed prompt
 * with its own parser (the "Take …" sentence of constants removed first) and recomputes the answer from first
 * principles with the constants the prompt states, never with the template's code or @centum/modern-sim. Seeds start
 * after the report's 1–3, every branch a generator can take is forced to appear, wrong options are checked against
 * their named mistakes, and the Discover lab's Watch steps, predictions, challenges and cards are run on the model.
 */

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const H = 6.63e-34;
const C = 3e8;
const E = 1.6e-19;
const ME = 9.1e-31;

const SUP: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/** The numbers in a prompt, in order, after the sentence of constants is cut off. `a × 10ⁿ` is one number. */
function nums(prompt: string): number[] {
  const body = prompt.split(' Take ')[0]!;
  const t = body.replace(/(\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, a: string, b: string) => ` ${a}e${[...b].map((c) => SUP[c]).join('')} `);
  return [...t.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:e-?\d+)?/g)].map((m) => Number(m[0]));
}

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `phy12-11.${name}`);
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
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-9 * Math.abs(x));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), nq.sigFigs ?? 3), `${q.id}: on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, nq.sigFigs ?? 3));
}

/** The wrong value named `mistake` is `value` exactly, if the kit kept it (it drops values within 2% of the answer). */
function expectError(q: Question, mistake: string, value: number) {
  const nq = q as NumericQuestion;
  const e = nq.errors.find((x) => x.mistake.startsWith(mistake));
  if (!e) {
    expect(Math.abs(value - nq.exact!), `${q.id}: "${mistake}" missing though ${value} is far from the answer`).toBeLessThanOrEqual(0.02 * Math.abs(nq.exact!) + 1e-9 * Math.abs(value));
    return;
  }
  expect(Math.abs(e.value - value), `${q.id}: "${mistake}" shows ${e.value}, the mistake gives ${value}`).toBeLessThanOrEqual(1e-9 * Math.abs(value));
}

const photonEV = (nm: number) => (H * C) / (nm * 1e-9) / E;

describe('phy12-11 probes: electron emission and the photocurrent', () => {
  it('electron-volt: K = eV, with all four slips offered', () => {
    for (const q of built('electron-volt')) {
      const [V] = nums(q.prompt);
      const K = E * V!;
      expectNumeric(q, K);
      expectError(q, 'Gave V joules', V!);
      expectError(q, 'Divided by e', V! / E);
      expectError(q, 'Took the energy as 2eV', 2 * K);
      expectError(q, 'Took the energy as ½eV', K / 2);
      expect((q as NumericQuestion).errors).toHaveLength(4);
    }
  });

  it('stopping-from-kmax and kmax-from-stopping: eV₀ = K_max both ways, each slip offered', () => {
    for (const q of built('stopping-from-kmax')) {
      const [K] = nums(q.prompt);
      expectNumeric(q, K! / E);
      expectError(q, 'Took V₀ as the energy', K!);
      expectError(q, 'Multiplied by e', K! * E);
      expect((q as NumericQuestion).errors).toHaveLength(2);
    }
    const seen = new Set<number>();
    for (const q of built('kmax-from-stopping')) {
      const [V0] = nums(q.prompt);
      seen.add(V0!);
      expectNumeric(q, E * V0!);
      expectError(q, 'Gave V₀ as the energy', V0!);
      expectError(q, 'Divided by e', V0! / E);
    }
    // 1.5 V would make it the reprint's own exercise (R2-10).
    expect(seen.has(1.5)).toBe(false);
  });

  it('saturation-current: photons a second over the yield, times e, in µA', () => {
    for (const q of built('saturation-current')) {
      const [lambda, P, N] = nums(q.prompt);
      const I = ((P! * 1e-3) / ((H * C) / (lambda! * 1e-9)) / N!) * E * 1e6;
      expectNumeric(q, I);
      expectError(q, 'Took one electron for every photon', I * N!);
      expectError(q, 'Gave the current in amperes', I * 1e-6);
      expectError(q, 'Used the power in milliwatts', I * 1e3);
    }
  });

  it('photocurrent-change: both branches; V₀ never moves with intensity, the saturation current follows it', () => {
    const asked = new Set<string>();
    for (const q of built('photocurrent-change')) {
      const [lambda, phi, k] = nums(q.prompt);
      expect(photonEV(lambda!), `${q.id} emits`).toBeGreaterThan(phi!);
      if (/stopping potential/.test(q.prompt)) {
        asked.add('stopping');
        expect(chosen(q)).toBe('It stays the same');
        expect(option(q, 'Thought brighter light gives faster electrons')).toBe(`It becomes ${k} times as large`);
      } else {
        asked.add('saturation');
        expect(q.prompt).toMatch(/large positive potential/);
        expect(chosen(q)).toBe(`It becomes ${k} times as large`);
        expect(option(q, 'Squared the change')).toBe(`It becomes ${k! * k!} times as large`);
      }
    }
    expect([...asked].sort()).toEqual(['saturation', 'stopping']);
  });

  it('frequency-change: rises, falls and no emission all appear, each judged by hc/λ against φ₀', () => {
    const outcomes = new Set<string>();
    for (const q of built('frequency-change')) {
      const [before, phi, after] = nums(q.prompt);
      expect(photonEV(before!)).toBeGreaterThan(phi!);
      const E2 = photonEV(after!);
      const want = E2 < phi! ? 'No photoelectrons are emitted, however intense the light' : after! < before! ? 'It increases' : 'It decreases, but some electrons are still emitted';
      expect(chosen(q), q.prompt).toBe(want);
      outcomes.add(want.slice(0, 8));
      // The 1240/λ shortcut in the hint gives the same verdict as the stated constants.
      expect(1240 / after! < phi!, q.prompt).toBe(E2 < phi!);
    }
    expect(outcomes.size).toBe(3);
  });
});

describe('phy12-11 probes: Einstein’s equation', () => {
  it('threshold-frequency and threshold-wavelength: ν₀ = φ₀/h, λ₀ = hc/φ₀', () => {
    for (const q of built('threshold-frequency')) {
      const [phi] = nums(q.prompt);
      expectNumeric(q, (phi! * E) / H);
      expectError(q, 'Wrote ν₀ = h/φ₀', H / (phi! * E));
      expectError(q, 'Left φ₀ in electronvolts', phi! / H);
    }
    for (const q of built('threshold-wavelength')) {
      const [phi] = nums(q.prompt);
      expectNumeric(q, (H * C) / (phi! * E) / 1e-9);
      expectError(q, 'Gave λ₀ in metres', (H * C) / (phi! * E));
    }
  });

  it('kmax-from-light and stopping-potential: hν − φ₀, each above the threshold', () => {
    for (const q of built('kmax-from-light')) {
      const [lambda, phi] = nums(q.prompt);
      const K = photonEV(lambda!) - phi!;
      expect(K).toBeGreaterThanOrEqual(0.3 - 1e-9);
      expectNumeric(q, K);
      expectError(q, 'Added the work function', photonEV(lambda!) + phi!);
      expectError(q, 'Gave the whole photon energy', photonEV(lambda!));
      expectError(q, 'Gave the answer in joules', K * E);
    }
    for (const q of built('stopping-potential')) {
      const [nu, phi] = nums(q.prompt);
      const V0 = (H * nu!) / E - phi!;
      expect(V0).toBeGreaterThan(0);
      expectNumeric(q, V0);
    }
  });

  it('emission-check: below the threshold the key is “no emission”, never 0 eV; above it, hν − φ₀; both branches appear', () => {
    const branches = new Set<boolean>();
    for (const q of built('emission-check')) {
      const [lambda, phi] = nums(q.prompt);
      const K = photonEV(lambda!) - phi!;
      expect(Math.abs(K), q.prompt).toBeGreaterThanOrEqual(0.2);
      branches.add(K > 0);
      if (K > 0) {
        expect(Number(chosen(q).replace(' eV', '')), q.prompt).toBe(roundSig(K, 3));
      } else {
        expect(chosen(q)).toBe('No photoelectrons are emitted');
        expect(option(q, 'Gave zero kinetic energy')).toBe('0 eV');
      }
    }
    expect([...branches].sort()).toEqual([false, true]);
  });

  it('max-speed, work-function-from-stopping, wavelength-for-stopping and threshold-from-speed', () => {
    for (const q of built('max-speed')) {
      const [lambda, phi] = nums(q.prompt);
      const K = (photonEV(lambda!) - phi!) * E;
      const v = Math.sqrt((2 * K) / ME);
      expectNumeric(q, v);
      expectError(q, 'Left out the ½', Math.sqrt(K / ME));
      expectError(q, 'Forgot the square root', (2 * K) / ME);
    }
    for (const q of built('work-function-from-stopping')) {
      const [lambda, V0] = nums(q.prompt);
      expect(lambda).not.toBe(488);
      expectNumeric(q, photonEV(lambda!) - V0!);
    }
    for (const q of built('wavelength-for-stopping')) {
      const [phi, V0] = nums(q.prompt);
      const lambda = (H * C) / ((phi! + V0!) * E) / 1e-9;
      expectNumeric(q, lambda);
      expectError(q, 'Found the threshold wavelength', (H * C) / (phi! * E) / 1e-9);
    }
    for (const q of built('threshold-from-speed')) {
      const [nu, v] = nums(q.prompt);
      const nu0 = nu! - (0.5 * ME * v! * v!) / H;
      expectNumeric(q, nu0);
      const slip = nu! - (ME * v! * v!) / H;
      if (slip > 0) expectError(q, 'Used mv²', slip);
      else expect((q as NumericQuestion).errors.some((e) => e.mistake.startsWith('Used mv²')), q.prompt).toBe(false);
      expect(nu === 7.21e14 && v === 6e5, 'the reprint’s exercise').toBe(false);
    }
  });

  it('speed-ratio-work-function (Entrance): (E₂ − φ₀)/(E₁ − φ₀) = k², and no wrong value is a work function of zero or less', () => {
    for (const q of built('speed-ratio-work-function')) {
      const [E1, E2, , k] = nums(q.prompt);
      const phi = (k! * k! * E1! - E2!) / (k! * k! - 1);
      expectNumeric(q, phi);
      expect(phi).toBeLessThan(E1!);
      for (const e of (q as NumericQuestion).errors) expect(e.value, q.prompt).toBeGreaterThan(0);
      const slip = (k! * E1! - E2!) / (k! - 1);
      if (slip > 0) expectError(q, 'Used the speed ratio', slip);
      expect(q.exams).not.toContain('cbse12');
    }
  });
});

describe('phy12-11 probes: the V₀–ν line', () => {
  it('planck-from-slope: h = e × slope, never the reprint’s 4.12 × 10⁻¹⁵ V s', () => {
    for (const q of built('planck-from-slope')) {
      const [slope] = nums(q.prompt);
      expect(slope).not.toBe(4.12e-15);
      expectNumeric(q, slope! * E);
    }
  });

  it('two-readings: all three questions appear; each answer and each named slip comes from the two readings', () => {
    const asks = new Set<string>();
    for (const q of built('two-readings')) {
      const [nu1, V1, nu2, V2] = nums(q.prompt);
      const slope = (V2! - V1!) / (nu2! - nu1!);
      const nu0 = nu1! - V1! / slope;
      if (/Planck/.test(q.prompt)) {
        asks.add('h');
        expectNumeric(q, slope * E);
        expectError(q, 'Took the slope itself as h', slope);
        expectError(q, 'Took the line through the origin', (V2! / nu2!) * E);
      } else if (/threshold/.test(q.prompt)) {
        asks.add('threshold');
        expectNumeric(q, nu0);
        expectError(q, 'Went up the line', nu1! + V1! / slope);
      } else {
        asks.add('work');
        expectNumeric(q, slope * nu0);
        expectError(q, 'Gave φ₀ in joules', slope * nu0 * E);
        expectError(q, 'Multiplied the slope by the first reading', slope * nu1!);
        expectError(q, 'Took a stopping potential', V1!);
      }
    }
    expect([...asks].sort()).toEqual(['h', 'threshold', 'work']);
  });

  it('graph-stopping: φ₀/e = slope × ν₀; the figure labels only ν₀ and never prints the answer', () => {
    for (const q of built('graph-stopping')) {
      const [nu0, nu1, V1] = nums(q.prompt) as [number, number, number];
      const slope = V1 / (nu1 - nu0);
      const phi = slope * nu0;
      expectNumeric(q, phi);
      expectError(q, 'Read the stopping potential', V1);
      expectError(q, 'Multiplied the slope by the reading’s frequency', slope * nu1);
      const fig = (q as NumericQuestion).figure as { labels: Record<string, string>; ariaSummary: string };
      expect(Number(fig.labels.nu0), q.id).toBeCloseTo(nu0 / 1e14, 9);
      const words = Object.values(fig.labels).join(' ') + fig.ariaSummary;
      expect(words).not.toContain((q as NumericQuestion).display);
      expect(Object.keys(fig.labels)).not.toContain('intercept');
    }
  });
});

describe('phy12-11 probes: photons', () => {
  it('photon-energy-frequency, -wavelength, -momentum, -rate and photon-wavelength', () => {
    for (const q of built('photon-energy-frequency')) {
      const [nu] = nums(q.prompt);
      expect(nu, 'the reprint’s worked example').not.toBe(6e14);
      expectNumeric(q, H * nu!);
    }
    for (const q of built('photon-energy-wavelength')) {
      const [lambda] = nums(q.prompt);
      expectNumeric(q, photonEV(lambda!));
      expectError(q, 'Multiplied by e instead of dividing', ((H * C) / (lambda! * 1e-9)) * E);
      expect((q as NumericQuestion).errors).toHaveLength(3);
    }
    for (const q of built('photon-momentum')) {
      const [lambda] = nums(q.prompt);
      expectNumeric(q, H / (lambda! * 1e-9));
      expectError(q, 'Left λ in nanometres', H / lambda!);
      expect((q as NumericQuestion).errors).toHaveLength(2);
    }
    for (const q of built('photon-rate')) {
      const [P, lambda] = nums(q.prompt);
      expectNumeric(q, (P! * 1e-3 * lambda! * 1e-9) / (H * C));
    }
    for (const q of built('photon-wavelength')) {
      const [eV] = nums(q.prompt);
      expectNumeric(q, (H * C) / (eV! * E) / 1e-9);
    }
  });

  it('photon-change: all four questions appear, with the factor each law gives', () => {
    const kinds = new Set<string>();
    for (const q of built('photon-change')) {
      const [lambda, second] = nums(q.prompt);
      if (/intense/.test(q.prompt)) {
        kinds.add('brighter');
        expect(chosen(q)).toBe('It stays the same');
        expect(q.working[0]!.text).toMatch(/stays the same/);
        continue;
      }
      const k = lambda! / second!;
      if (/number of photons/.test(q.prompt)) {
        kinds.add('rate');
        expect(chosen(q)).toBe(`It falls to 1/${k} of its value`);
      } else {
        kinds.add(/momentum/.test(q.prompt) ? 'momentum' : 'energy');
        expect(chosen(q)).toBe(`It becomes ${k} times as large`);
      }
    }
    expect(kinds.size).toBe(4);
  });
});

describe('phy12-11 probes: matter waves', () => {
  it('debroglie-electron, debroglie-speed, debroglie-voltage and debroglie-kinetic', () => {
    for (const q of built('debroglie-electron')) {
      const [v] = nums(q.prompt);
      expectNumeric(q, H / (ME * v!) / 1e-9);
    }
    for (const q of built('debroglie-speed')) {
      const [nm] = nums(q.prompt);
      expectNumeric(q, H / (ME * nm! * 1e-9));
    }
    for (const q of built('debroglie-voltage')) {
      const [V] = nums(q.prompt);
      expectNumeric(q, H / Math.sqrt(2 * ME * E * V!) / 1e-9);
      expectError(q, 'Used V volts as V joules', H / Math.sqrt(2 * ME * V!) / 1e-9);
    }
    for (const q of built('debroglie-kinetic')) {
      const [eV] = nums(q.prompt);
      const lambda = H / Math.sqrt(2 * ME * eV! * E) / 1e-9;
      expectNumeric(q, lambda);
      expectError(q, 'Gave λ in metres', lambda * 1e-9);
      expect((q as NumericQuestion).errors.find((e) => e.mistake === 'Gave λ in metres')!.misconceptionId).toBe('lambda-unit-slip');
    }
  });

  it('debroglie-object: λ = h/mv with m in kg, for an object at a mass and speed it really has', () => {
    const REAL: Record<string, { g: [number, number]; v: [number, number] }> = {
      'cricket ball': { g: [150, 165], v: [10, 45] },
      'tennis ball': { g: [55, 60], v: [10, 60] },
      marble: { g: [2, 25], v: [0.5, 5] },
      pebble: { g: [5, 150], v: [2, 20] },
      'toy car': { g: [50, 500], v: [0.5, 5] },
    };
    for (const q of built('debroglie-object')) {
      const m = /^An? ([a-z ]+) of mass ([\d.]+) g moves at ([\d.]+) m\/s/.exec(q.prompt)!;
      const [, name, g, v] = [m[0], m[1]!, Number(m[2]), Number(m[3])];
      const real = REAL[name]!;
      expect(g, q.prompt).toBeGreaterThanOrEqual(real.g[0]);
      expect(g, q.prompt).toBeLessThanOrEqual(real.g[1]);
      expect(v, q.prompt).toBeGreaterThanOrEqual(real.v[0]);
      expect(v, q.prompt).toBeLessThanOrEqual(real.v[1]);
      expect(name === 'cricket ball' && g === 150 && v === 30, 'the reprint’s example').toBe(false);
      expectNumeric(q, H / ((g / 1000) * v));
    }
  });

  it('debroglie-ratio: both comparisons appear; λ ∝ 1/√(mq) through one V and 1/√m at one K', () => {
    const P: Record<string, { m: number; q: number }> = { proton: { m: 1, q: 1 }, deuteron: { m: 2, q: 1 }, 'alpha particle': { m: 4, q: 2 } };
    const how = new Set<string>();
    for (const q of built('debroglie-ratio')) {
      const m = /wavelength of the (proton|deuteron|alpha particle) to that of the (proton|deuteron|alpha particle)/.exec(q.prompt)!;
      const a = P[m[1]!]!;
      const b = P[m[2]!]!;
      const sameV = /same potential difference/.test(q.prompt);
      how.add(sameV ? 'V' : 'K');
      expectNumeric(q, sameV ? Math.sqrt((b.m * b.q) / (a.m * a.q)) : Math.sqrt(b.m / a.m));
      const why = (q as NumericQuestion).errors.find((e) => e.misconceptionId === 'ratio-not-rooted')?.why ?? '';
      if (!sameV) expect(why, q.prompt).not.toMatch(/\bV\b/);
      if (sameV) expectError(q, 'Left out the charges', Math.sqrt(b.m / a.m));
    }
    expect([...how].sort()).toEqual(['K', 'V']);
  });

  it('debroglie-change: speed, mass and momentum all appear, each giving 1/k', () => {
    const what = new Set<string>();
    for (const q of built('debroglie-change')) {
      const [k] = nums(q.prompt);
      what.add(/speed of an electron/.test(q.prompt) ? 'speed' : /times as heavy/.test(q.prompt) ? 'mass' : 'momentum');
      expect(chosen(q)).toBe(`It falls to 1/${k} of its value`);
    }
    expect(what.size).toBe(3);
  });

  it('photon-electron-energy: E/K = 2mₑcλ/h', () => {
    for (const q of built('photon-electron-energy')) {
      const [nm] = nums(q.prompt);
      const lambda = nm! * 1e-9;
      expectNumeric(q, (H * C) / lambda / ((H / lambda) ** 2 / (2 * ME)));
    }
  });

  it('light-force (Entrance): P/c absorbed and 2P/c reflected both appear', () => {
    const kinds = new Set<string>();
    for (const q of built('light-force')) {
      const [P] = nums(q.prompt);
      const reflects = /reflects/.test(q.prompt);
      kinds.add(reflects ? 'reflect' : 'absorb');
      expectNumeric(q, ((reflects ? 2 : 1) * P!) / C);
    }
    expect(kinds.size).toBe(2);
  });
});

describe('phy12-11 probes: every generated item', () => {
  it('states h, c, e and mₑ only as the reprint and the sample paper print them', () => {
    for (const t of templates) {
      for (const q of built(t.id.replace('phy12-11.', '')).slice(0, 20)) {
        const take = q.prompt.split(' Take ')[1] ?? '';
        for (const bad of [/h = 6\.6 ×/, /h = 6\.626/, /c = 3\.0/, /mₑ = 9\.11/, /e = 1\.602/]) expect(take, q.id).not.toMatch(bad);
      }
    }
  });

  it('offers no wrong value of the wrong sign, and no two wrong values a learner could not tell apart', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (const q of built(t.id.replace('phy12-11.', '')) as NumericQuestion[]) {
        const vals = q.errors.map((e) => e.value);
        for (const v of vals) expect(Math.sign(v), `${q.id}: ${v}`).toBe(Math.sign(q.exact!));
        for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) expect(Math.abs(vals[i]! - vals[j]!), q.id).toBeGreaterThan(1e-6 * Math.abs(vals[i]!));
      }
    }
  });
});

describe('phy12-11 probes: hand-written items', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:phy12-11:${String(k).padStart(2, '0')}`)!;

  it('item 20: 310 nm on 2.6 eV gives V₀ = 1.41 V', () => {
    expect(roundSig(photonEV(310) - 2.6, 3)).toBe(1.41);
  });

  it('item 21: a proton’s λ through the same V is √8 times an alpha particle’s', () => {
    expect(roundSig(Math.sqrt(8), 3)).toBe(2.83);
  });

  it('item 25 (Entrance): the key solves the speeds, and each wrong option is its mistake', () => {
    const q = hw(25) as McqQuestion;
    const text = (mistake: string) => q.options.find((o) => o.id === q.errors.find((e) => e.mistake.startsWith(mistake))!.value)!.text;
    const [E1, E2] = [4.5, 7.5];
    const phi = (4 * E1 - E2) / 3;
    expect(chosen(q)).toBe(`${phi.toFixed(1)} eV`);
    expect(text('Used the speed ratio')).toBe(`${(2 * E1 - E2).toFixed(1)} eV`);
    expect(text('Took the difference')).toBe(`${(E2 - E1).toFixed(1)} eV`);
    expect(text('Gave K_max')).toBe(`${(E1 - phi).toFixed(1)} eV`);
  });

  it('item 29 (case study): h = 6.4 × 10⁻³⁴ J s, ν₀ = 5.0 × 10¹⁴ Hz, φ₀ = 2.0 eV from the two readings', () => {
    const q = hw(29);
    expect(q.marks).toBe(4);
    expect(q.exams).toContain('cbse12');
    const slope = (1.6 - 0.8) / 2e14;
    expect(slope * E).toBeCloseTo(6.4e-34, 40);
    const nu0 = 7e14 - 0.8 / slope;
    expect(nu0).toBeCloseTo(5e14, 0);
    expect((slope * E * nu0) / E).toBeCloseTo(2.0, 9);
  });

  it('item 23 (half-reflecting surface) is Entrance, for JEE only', () => {
    expect(hw(23).exams).toEqual(['jee-main', 'jee-adv']);
    expect(hw(23).learningStage).toBe('entrance');
  });
});

describe('phy12-11 probes: the Discover lab against the photoelectric model', () => {
  const lab = pack.labs.find((l) => l.id === 'phy12-11.lab.photoelectric')!;
  const derive = (set: Partial<Record<keyof PhotoelectricState | 'frequency', number>>, metal: PhotoelectricParams['metal'] = 'cs') => {
    const p = { metal };
    let state = photoelectricModel.initialize(p);
    for (const [key, value] of Object.entries(set)) state = photoelectricModel.setVariable(state, key, value as number, p);
    return photoelectricModel.derive(state, p);
  };

  /** Runs the Watch steps in order, carrying the state, and returns the model's results after each. */
  function runWatch() {
    let params: PhotoelectricParams = { metal: 'cs' };
    let state = photoelectricModel.initialize(params);
    return lab.watch.map((step) => {
      for (const [key, value] of Object.entries(step.set ?? {})) {
        if (key === 'metal') params = { metal: value as PhotoelectricParams['metal'] };
        else state = photoelectricModel.setVariable(state, key, Number(value), params);
      }
      return photoelectricModel.derive(state, params);
    });
  }

  it('every Watch step says what the model shows', () => {
    const r = runWatch();
    expect(r[1]!.photonEnergy).toBeCloseTo(3.1, 1);
    expect(r[1]!.workFunction).toBe(2.14);
    expect(r[1]!.current).toBeGreaterThan(0);
    expect(r[2]!.current).toBeCloseTo(r[2]!.saturationCurrent, 12);
    expect(r[3]!.current / r[2]!.current).toBeCloseTo(2, 9);
    expect(r[4]!.stoppingPotential).toBeCloseTo(0.97, 2);
    expect(r[4]!.current).toBe(0);
    expect(r[5]!.stoppingPotential).toBeCloseTo(r[4]!.stoppingPotential, 12);
    expect(r[5]!.current).toBeLessThan(r[3]!.current);
    expect(r[6]!.stoppingPotential).toBeCloseTo(2.0, 1);
    expect(r[8]!.emits).toBe(0);
    expect(r[8]!.power).toBe(2);
  });

  it('every prediction’s explanation matches the model', () => {
    const p = (id: string) => lab.activities.predict.find((x) => x.id === id)!;
    const at = (id: string, value: number) => {
      const x = p(id);
      return derive({ ...(x.given as Partial<PhotoelectricState>), [x.variable]: value }, (x.given?.metal as PhotoelectricParams['metal']) ?? 'cs');
    };
    expect(at('brighter-v0', 2).stoppingPotential).toBeCloseTo(at('brighter-v0', 0.5).stoppingPotential, 12);
    expect(at('brighter-v0', 2).stoppingPotential).toBeCloseTo(0.97, 2);
    expect(at('brighter-current', 2).current / at('brighter-current', 0.5).current).toBeCloseTo(4, 9);
    expect(at('bluer-v0', 500).stoppingPotential).toBeCloseTo(0.35, 2);
    expect(at('bluer-v0', 400).stoppingPotential).toBeCloseTo(0.97, 2);
    expect(at('retarding', -0.5).current).toBeLessThan(at('retarding', 0).current);
    expect(at('retarding', -0.5).current).toBeGreaterThan(0);
  });

  it('both challenges can be met, at the wavelengths their success lines give', () => {
    const one = lab.activities.challenges.find((c) => c.id === 'one-volt')!;
    const k377 = derive({ wavelength: 377, power: 1, collector: 0 }, 'k');
    expect(evaluateCondition(one.goal, { results: k377 })).toBe(true);
    expect(evaluateCondition(one.goal, { results: derive({ wavelength: 360, power: 1 }, 'k') })).toBe(false);
    const edge = lab.activities.challenges.find((c) => c.id === 'edge')!;
    const threshold = derive({}, 'cu').thresholdWavelength;
    expect(threshold).toBeGreaterThan(267);
    expect(threshold).toBeLessThan(268);
    expect(evaluateCondition(edge.goal, { results: derive({ wavelength: 267, power: 1 }, 'cu') })).toBe(true);
    expect(evaluateCondition(edge.goal, { results: derive({ wavelength: 268, power: 1 }, 'cu') })).toBe(false);
    expect(evaluateCondition(edge.goal, { results: derive({ wavelength: 250, power: 1 }, 'cu') })).toBe(false);
  });

  it('the experiment’s insight and the exam form agree with the model', () => {
    const a = derive({ frequency: 800 });
    const b = derive({ frequency: 900 });
    expect(b.stoppingPotential - a.stoppingPotential).toBeCloseTo(0.41, 2);
    const at400 = derive({ wavelength: 400 });
    expect(at400.photonEnergy).toBeCloseTo(3.11, 2);
    expect(at400.stoppingPotential).toBeCloseTo(0.97, 2);
  });

  it('the work functions are labelled as the lab’s own, and caesium’s matches the reprint’s 2.14 eV', () => {
    const metal = lab.variables.find((v) => v.id === 'metal')!;
    expect(metal.meaning).toMatch(/this lab’s values/);
    expect(derive({}, 'cs').workFunction).toBe(2.14);
  });

  it('“What this lab simplifies” names both places the lab differs from the reprint and a real photocell', () => {
    const card = lab.activities.explain.find((c) => c.id === 'simplified')!;
    expect(card.body).toMatch(/same intensity/);
    expect(card.body).toMatch(/at 0 V/);
    expect(card.body).not.toMatch(/slightly/);
    // The model does what the card says: at a fixed power the saturation current falls as the frequency rises,
    // and it is already at saturation at 0 V.
    expect(derive({ wavelength: 300 }).saturationCurrent).toBeLessThan(derive({ wavelength: 500 }).saturationCurrent);
    expect(derive({ wavelength: 400, collector: 0 }).current).toBe(derive({ wavelength: 400, collector: 3 }).current);
  });

  it('no prediction, challenge or Watch step asks what the frequency does to the current', () => {
    for (const x of lab.activities.predict) expect(x.variable === 'wavelength' && /current/.test(x.quantity), x.id).toBe(false);
    for (const step of lab.watch) expect(step.narration, step.narration).not.toMatch(/(bluer|shorter|wavelength)[^.]*current/i);
  });
});
