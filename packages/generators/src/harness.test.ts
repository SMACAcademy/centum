import type { NumericQuestion, Question } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { buildQuestion, type Template } from './api';
import { mcqFromErrors } from './errors';
import { runHarness } from './harness';
import { makeRng } from './rng';

type Body = Omit<NumericQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;

/** A correct v = d/t template; `edit` breaks one thing for a rule test. */
function speed(edit: (b: Body, seed: number) => Body | null = (b) => b, extra: Partial<Template> = {}): Template {
  return {
    id: 'phy12-99.speed',
    chapterId: 'phy12-99',
    conceptId: 'speed',
    kind: 'numeric',
    difficulty: 'easy',
    learningStage: 'foundation',
    exams: ['cbse11'],
    version: 1,
    marks: 1,
    generate(rng, ctx) {
      const d = rng.step(100, 900, 50);
      const t = rng.pick([4, 5, 8, 10, 20, 25]);
      const v = d / t;
      const body: Body = {
        prompt: `A cyclist covers ${d} m in ${t} s at a steady speed. What is the speed?`,
        conventions: ['Give the answer in m/s.'],
        hints: ['Speed is distance divided by time.'],
        working: [{ title: 'Use v = d/t', text: `$v = ${d}/${t}$` }],
        explanation: 'Steady speed means equal distance in each second.',
        answer: v,
        display: String(v),
        unit: 'm/s',
        errors: [{ value: t / d, mistake: 'Divided time by distance', why: 'Speed is distance per time, not time per distance.', misconceptionId: 'speed-inverted' }],
      };
      return edit(body, ctx.seed);
    },
    verify: (q) => q.kind === 'numeric' && Math.abs(q.answer - Number(/covers (\d+) m/.exec(q.prompt)?.[1]) / Number(/in (\d+) s/.exec(q.prompt)?.[1])) < 1e-9,
    ...extra,
  } as Template;
}

/** A correct MCQ whose options come from mcqFromErrors. */
function speedMcq(edit: (o: { options: { id: string; text: string }[]; answer: string }) => void = () => undefined): Template {
  return {
    ...speed(),
    id: 'phy12-99.speed-mcq',
    kind: 'mcq',
    generate(rng) {
      const d = rng.step(100, 900, 50);
      const t = rng.pick([4, 5, 8, 10]);
      const v = d / t;
      const built = mcqFromErrors(rng, `${v} m/s`, [
        { value: `${t / d} m/s`, mistake: 'Divided time by distance', why: 'Speed is distance per time.', misconceptionId: 'speed-inverted', key: true },
        { value: `${d * t} m/s`, mistake: 'Multiplied', why: 'Distance times time is not a speed.', misconceptionId: 'speed-product' },
        { value: `${d + t} m/s`, mistake: 'Added', why: 'Adding metres to seconds has no meaning.', misconceptionId: 'speed-sum' },
        { value: `${2 * v} m/s`, mistake: 'Doubled', why: 'Nothing in the question doubles the speed.', misconceptionId: 'speed-double' },
      ]);
      edit(built);
      return {
        prompt: `A runner covers ${d} m in ${t} s. What is the speed?`,
        conventions: [],
        hints: ['Distance over time.'],
        working: [{ title: 'Divide', text: `$${d}/${t}$` }],
        explanation: 'Speed is distance per unit time.',
        ...built,
      };
    },
    verify: (q) => q.kind === 'mcq' && q.options.some((o) => o.id === q.answer),
  } as Template;
}

function rules(t: Template, seeds = 60): string[] {
  return [...new Set(runHarness([t], { seeds }).issues.map((i) => i.rule))];
}

describe('rng and building', () => {
  it('makeRng is deterministic: the same seed string gives the same numbers; another differs', () => {
    const a = makeRng('x');
    const b = makeRng('x');
    const c = makeRng('y');
    const first = [a.next(), a.next(), a.next(), a.next(), a.next()];
    expect([b.next(), b.next(), b.next(), b.next(), b.next()]).toEqual(first);
    expect(c.next()).not.toBe(first[0]);
  });

  it('buildQuestion gives the same question for the same seed and the id gen:<id>:<version>:<seed>', () => {
    const t = speed();
    const one = buildQuestion(t, 7).question;
    expect(buildQuestion(t, 7).question).toEqual(one);
    expect(one.id).toBe('gen:phy12-99.speed:1:7');
    expect(one.chapterId).toBe('phy12-99');
  });
});

describe('runHarness', () => {
  it('a well-made numeric template and a well-made MCQ template pass with no issues', () => {
    expect(runHarness([speed(), speedMcq()], { seeds: 300 }).issues).toEqual([]);
  });

  const broken: [string, Template][] = [
    ['verify', speed(undefined, { verify: () => false })],
    ['stable-id', speed((b) => ({ ...b, prompt: `${b.prompt} ${Math.random()}` }))],
    ['text:leak', speed((b) => ({ ...b, prompt: `${b.prompt} undefined` }))],
    ['text:placeholder', speed((b) => ({ ...b, prompt: `${b.prompt} {{d}}` }))],
    ['text:double-space', speed((b) => ({ ...b, prompt: b.prompt.replace(' ', '  ') }))],
    ['text:pronoun', speed((b) => ({ ...b, prompt: `${b.prompt} He rides fast.` }))],
    ['hints', speed((b) => ({ ...b, hints: [] }))],
    ['working', speed((b) => ({ ...b, working: [] }))],
    ['reject-rate', speed((b, seed) => (seed % 2 === 0 ? null : b))],
    ['rounding-boundary', speed((b) => ({ ...b, sigFigs: 3, exact: 2.745, answer: 2.74, display: '2.74' }))],
    ['unit-missing', speed((b) => ({ ...b, unit: '' }))],
    ['misconception-missing', speed((b) => ({ ...b, errors: [{ ...b.errors[0]!, misconceptionId: '' }] }))],
  ];

  it.each(broken)('reports %s', (rule, template) => {
    expect(rules(template)).toContain(rule);
  });

  it('reports text:denylist', () => {
    const issues = runHarness([speed()], { seeds: 5, denylist: ['cyclist'] }).issues;
    expect(issues.map((i) => i.rule)).toContain('text:denylist');
  });

  it('reports options-distinct and answer-present', () => {
    expect(rules(speedMcq((o) => (o.options[1]!.text = o.options[0]!.text)))).toContain('options-distinct');
    expect(rules(speedMcq((o) => (o.answer = 'z')))).toContain('answer-present');
  });

  it('reports key-mistake-shown when no option carries the key error', () => {
    const t = speedMcq();
    const gen = t.generate;
    t.generate = (rng, ctx) => {
      const q = gen(rng, ctx) as { errors: { key?: true }[] } | null;
      if (q) q.errors = q.errors.map((e) => ({ ...e, key: undefined }));
      return q as never;
    };
    expect(rules(t)).toContain('key-mistake-shown');
  });

  it('reports option-gap for numeric options within 3% of each other', () => {
    expect(rules(speedMcq((o) => (o.options[(o.options.findIndex((x) => x.id !== o.answer))]!.text = `${parseFloat(o.options.find((x) => x.id === o.answer)!.text) * 1.01} m/s`)))).toContain('option-gap');
  });

  it('reports option-equivalent when 0.5 and 1/2 are both shown', () => {
    expect(
      rules(
        speedMcq((o) => {
          o.options[0]!.text = '0.5';
          o.options[1]!.text = '1/2';
        }),
      ),
    ).toContain('option-equivalent');
  });

  it('does not call two options equal, or too close, when their units differ (a line and a surface density, 23 Dec)', () => {
    const pair = (x: string, y: string) =>
      rules(
        speedMcq((o) => {
          o.options[0]!.text = x;
          o.options[1]!.text = y;
        }),
      );
    expect(pair('4 × 10⁻⁶ C/m', '4 × 10⁻⁶ C/m²')).not.toContain('option-equivalent');
    expect(pair('4.00 N', '4.01 J')).not.toContain('option-gap');
    // The same unit, however its power is written, is still compared.
    expect(pair('0.5 m/s²', '1/2 m/s^2')).toContain('option-equivalent');
    expect(pair('4.00 m/s²', '4.01 m/s²')).toContain('option-gap');
  });

  it('reports answer-position when the answer sits in one place more than 40% of the time', () => {
    expect(
      rules(
        speedMcq((o) => {
          const right = o.options.find((x) => x.id === o.answer)!;
          const first = o.options[0]!;
          [right.text, first.text] = [first.text, right.text];
          o.answer = 'a';
        }),
        300,
      ),
    ).toContain('answer-position');
  });

  it('reports figure-aria for a figure without a summary', () => {
    const t = speed((b) => ({
      ...b,
      figure: { type: 'graph', xLabel: 't', yLabel: 'x', xUnit: 's', yUnit: 'm', x: [0, 10], y: [0, 100], series: [{ label: 'x', points: [[0, 0], [10, 100]], style: 'solid' }], ariaSummary: '' },
    }));
    expect(rules(t)).toContain('figure-aria');
  });

  // Plan 1C Review Focus 3: a circuit figure must never print the value being asked for.
  const circuit = (label: (v: number) => string) =>
    speed((b) => ({ ...b, figure: { type: 'circuit', scene: 'cell-load', params: {}, labels: { R: label(b.answer) }, ariaSummary: 'A cell and a load.' } }));

  it('figure-reveals-answer flags a circuit label equal to the answer with the same unit, or as a bare number', () => {
    expect(rules(circuit((v) => `${v} m/s`))).toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `v = ${v} m/s`))).toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `${v}`))).toContain('figure-reveals-answer');
  });

  it('figure-reveals-answer passes a label with the same number in another unit, or a different number', () => {
    expect(rules(circuit((v) => `${v} Ω`))).not.toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `${v * 3} m/s`))).not.toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `${v} km/s`))).not.toContain('figure-reveals-answer');
  });

  // Backlog 1C: every number in a label, text-first labels, unit prefixes and the summary.
  it('figure-reveals-answer reads every number in a label, including labels that start with text', () => {
    expect(rules(circuit((v) => `6 V, ${v} m/s`))).toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `speed ${v} m/s`))).toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `G, ${v} m/s`))).toContain('figure-reveals-answer');
  });

  it('figure-reveals-answer normalises SI prefixes against the answer unit', () => {
    expect(rules(circuit((v) => `${v / 1000} km/s`))).toContain('figure-reveals-answer');
    expect(rules(circuit((v) => `${v * 1000} mm/s`))).toContain('figure-reveals-answer');
    const inMilliamps = (label: (v: number) => string) =>
      speed((b) => ({ ...b, unit: 'mA', figure: { type: 'circuit', scene: 'cell-load', params: {}, labels: { R: label(b.answer) }, ariaSummary: 'A cell and a load.' } }));
    expect(rules(inMilliamps((v) => `${v / 1000} A`))).toContain('figure-reveals-answer');
    expect(rules(inMilliamps((v) => `${v * 1000} µA`))).toContain('figure-reveals-answer');
    expect(rules(inMilliamps((v) => `${v * 1000} uA`))).toContain('figure-reveals-answer');
    expect(rules(inMilliamps((v) => `${v / 1e6} kA`))).toContain('figure-reveals-answer');
    expect(rules(inMilliamps((v) => `${v} A`))).not.toContain('figure-reveals-answer');
  });

  it('figure-reveals-answer checks the figure summary too, but not element names like R1', () => {
    const summary = (text: (v: number) => string) =>
      speed((b) => ({ ...b, figure: { type: 'circuit', scene: 'series', params: {}, labels: { R1: '2 Ω' }, ariaSummary: text(b.answer) } }));
    expect(rules(summary((v) => `A cell drives a load; the speed is ${v} m/s.`))).toContain('figure-reveals-answer');
    expect(rules(summary((v) => `A cell drives a load at ${v / 1000} km/s.`))).toContain('figure-reveals-answer');
    expect(rules(summary(() => 'R1, R2 and R3 in series across E.'))).not.toContain('figure-reveals-answer');
  });

  // Backlog 1C: generated figures get the scene and label-key checks the schema gives hand-written questions.
  const figure = (scene: string, labels: Record<string, string>) =>
    speed((b) => ({ ...b, figure: { type: 'circuit', scene, params: {}, labels, ariaSummary: 'A circuit.' } as never }));

  it('reports figure-scene for a circuit scene that does not exist', () => {
    expect(rules(figure('no-such-scene', {}))).toContain('figure-scene');
  });

  it('reports figure-label for a label key the scene does not have', () => {
    const found = rules(figure('cell-load', { E: '6 V', R1: '2 Ω' }));
    expect(found).toContain('figure-label');
    expect(found).not.toContain('figure-scene');
  });

  it('a known scene with its own label keys passes both checks', () => {
    const found = rules(figure('cell-load', { E: '6 V', r: '1 Ω', R: '2 Ω' }));
    expect(found).not.toContain('figure-scene');
    expect(found).not.toContain('figure-label');
  });
});

describe('runHarness and optics figures (plan 2A Task 2, Review Focus 2)', () => {
  const optics = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}) =>
    speed((b) => ({ ...b, figure: { type: 'optics', scene, params, labels, ariaSummary: 'An optics diagram.' } as never }));

  it('reports figure-scene for an optics scene that does not exist', () => {
    expect(rules(optics('no-such-scene', {}))).toContain('figure-scene');
  });

  it('reports figure-label for a label key the optics scene does not have', () => {
    const found = rules(optics('convex-lens', { object: 'O', C: 'C' }));
    expect(found).toContain('figure-label');
    expect(found).not.toContain('figure-scene');
  });

  it('a known optics scene with its own label keys passes both checks', () => {
    const found = rules(optics('concave-mirror', { object: 'O', F: 'F', C: 'C', u: '30 cm' }, { u: -30, f: -10 }));
    expect(found).not.toContain('figure-scene');
    expect(found).not.toContain('figure-label');
  });

  it('figure-reveals-answer flags an optics label or summary that shows the answer', () => {
    const label = (text: (v: number) => string) =>
      speed((b) => ({ ...b, figure: { type: 'optics', scene: 'ydse', params: {}, labels: { d: text(b.answer) }, ariaSummary: 'Two slits and a screen.' } }));
    expect(rules(label((v) => `${v} m/s`))).toContain('figure-reveals-answer');
    expect(rules(label((v) => `${v * 3} m/s`))).not.toContain('figure-reveals-answer');
    const summary = speed((b) => ({ ...b, figure: { type: 'optics', scene: 'ydse', params: {}, labels: {}, ariaSummary: `The speed is ${b.answer} m/s.` } }));
    expect(rules(summary)).toContain('figure-reveals-answer');
  });

  /** "Find v" for a concave mirror (f = −10 cm, object beyond F); `labels` is the figure the question shows. */
  function mirror(labels: Record<string, string>, ask: 'v' | 'm' = 'v', kind: 'numeric' | 'mcq' = 'numeric'): Template {
    return {
      ...speed(),
      id: `phy12-99.mirror-${ask}-${kind}`,
      kind,
      generate(rng) {
        const u = -rng.pick([15, 20, 25, 30, 40, 60]);
        const f = -10;
        const v = 1 / (1 / f - 1 / u);
        const answer = ask === 'v' ? v : -v / u;
        const shown = String(Number(answer.toFixed(4)));
        const common = {
          prompt: `An object stands ${-u} cm in front of a concave mirror of focal length 10 cm. Find ${ask === 'v' ? 'v' : 'the magnification'}.`,
          conventions: ['Cartesian sign convention: distances measured from the pole, positive in the direction of the incident light.'],
          hints: ['Use the mirror formula.'],
          working: [{ title: 'Mirror formula', text: '$1/v + 1/u = 1/f$' }],
          explanation: 'The image is real and in front.',
          figure: { type: 'optics' as const, scene: 'concave-mirror', params: { u, f }, labels, ariaSummary: 'A concave mirror with an object in front of it.' },
        };
        if (kind === 'numeric') return { ...common, answer, display: shown, unit: ask === 'v' ? 'cm' : '1', errors: [{ value: -answer, mistake: 'Dropped the sign', why: 'The sign gives the side.', misconceptionId: 'sign' }] };
        return {
          ...common,
          ...mcqFromErrors(rng, `${shown} cm`, [
            { value: `${String(Number((-answer).toFixed(4)))} cm`, mistake: 'Dropped the sign', why: 'The sign gives the side.', misconceptionId: 'sign', key: true },
            { value: `${String(Number((2 * answer).toFixed(4)))} cm`, mistake: 'Doubled', why: 'No.', misconceptionId: 'double' },
            { value: `${String(Number((answer / 3).toFixed(4)))} cm`, mistake: 'Thirded', why: 'No.', misconceptionId: 'third' },
          ]),
        };
      },
      verify: () => true,
    } as Template;
  }

  it('figure-reveals-answer flags a figure that draws the image when the question asks for v or m', () => {
    expect(rules(mirror({ object: 'O', F: 'F', image: 'I' }))).toContain('figure-reveals-answer');
    expect(rules(mirror({ object: 'O', F: 'F', image: 'I' }, 'm'))).toContain('figure-reveals-answer');
    expect(rules(mirror({ object: 'O', F: 'F', image: 'I' }, 'v', 'mcq'))).toContain('figure-reveals-answer');
  });

  it('a "find v" figure without the image passes', () => {
    expect(rules(mirror({ object: 'O', F: 'F', u: 'u' }))).not.toContain('figure-reveals-answer');
    expect(rules(mirror({ object: 'O', F: 'F' }, 'v', 'mcq'))).not.toContain('figure-reveals-answer');
  });

  it('reports figure-params when the lens or mirror geometry cannot be traced', () => {
    expect(rules(optics('concave-mirror', { object: 'O', image: 'I' }, { u: -30, f: 10 }))).toContain('figure-params');
    expect(rules(optics('convex-lens', { object: 'O', image: 'I' }, { u: 0, f: 10 }))).toContain('figure-params');
  });
});

describe('runHarness and charge figures (plan 2C Task 2)', () => {
  const charges = (scene: string, labels: (v: number) => Record<string, string>, summary = 'Point charges.') =>
    speed((b) => ({ ...b, figure: { type: 'charges', scene, params: {}, labels: labels(b.answer), ariaSummary: summary } as never }));

  it('reports figure-scene for a charge scene that does not exist, and figure-label for a key the scene does not have', () => {
    expect(rules(charges('hexagon', () => ({})))).toContain('figure-scene');
    const found = rules(charges('square', () => ({ q1: 'q', q5: 'q' })));
    expect(found).toContain('figure-label');
    expect(found).not.toContain('figure-scene');
  });

  it('a known charge scene with its own label keys passes both checks', () => {
    const found = rules(charges('dipole', () => ({ q1: '−q', q2: '+q', d: '2a', P: 'P', r: 'r', E0: 'E', theta: 'θ' })));
    expect(found).not.toContain('figure-scene');
    expect(found).not.toContain('figure-label');
  });

  it('figure-reveals-answer flags a charge label or summary that shows the answer, and passes given values', () => {
    expect(rules(charges('line', (v) => ({ q1: '+2 μC', q2: '−3 μC', E: `${v} m/s` })))).toContain('figure-reveals-answer');
    expect(rules(charges('line', () => ({ q1: '+2 μC', q2: '−3 μC', d12: '30 cm' })))).not.toContain('figure-reveals-answer');
    expect(rules(speed((b) => ({ ...b, figure: { type: 'charges', scene: 'triangle', params: {}, labels: {}, ariaSummary: `Three charges; the speed is ${b.answer} m/s.` } })))).toContain(
      'figure-reveals-answer',
    );
  });

  it('reads pico as a prefix (pF and pC labels against an answer in another prefix)', () => {
    const inPicofarads = speed((b) => ({ ...b, unit: 'pF', figure: { type: 'circuit', scene: 'cap-series', params: {}, labels: { C1: `${b.answer / 1000} nF` }, ariaSummary: 'Capacitors in series.' } }));
    expect(rules(inPicofarads)).toContain('figure-reveals-answer');
  });
});

describe('runHarness and level and curve figures (plan 2D Task 2)', () => {
  // The speed template with its answer read as an energy in eV, a frequency or a voltage, to test the reveal check.
  const shown = (type: 'levels' | 'curve', scene: string, labels: (v: number) => Record<string, string>, params: Record<string, number> = {}, unit = 'eV', summary = 'A figure.') =>
    speed((b) => ({ ...b, unit, figure: { type, scene, params, labels: labels(b.answer), ariaSummary: summary } as never }));

  it('reports figure-scene, figure-label and figure-params for levels figures', () => {
    expect(rules(shown('levels', 'helium', () => ({})))).toContain('figure-scene');
    expect(rules(shown('levels', 'hydrogen', () => ({ n9: 'n = 9' })))).toContain('figure-label');
    expect(rules(shown('levels', 'hydrogen', () => ({ t1: 'A' }), { t1from: 6, t1to: 1 }))).toContain('figure-params');
    const fine = rules(shown('levels', 'hydrogen', () => ({ n1: 'n = 1', n3: 'n = 3', t1: 'A' }), { t1from: 3, t1to: 1 }));
    for (const rule of ['figure-scene', 'figure-label', 'figure-params', 'figure-reveals-answer']) expect(fine).not.toContain(rule);
  });

  it('reports figure-scene, figure-label and figure-params for curve figures', () => {
    expect(rules(shown('curve', 'compton', () => ({})))).toContain('figure-scene');
    expect(rules(shown('curve', 'diode-iv', () => ({ nu0: 'ν₀' })))).toContain('figure-label');
    expect(rules(shown('curve', 'stopping-frequency', () => ({ curve2: 'B' })))).toContain('figure-params');
    const fine = rules(shown('curve', 'stopping-frequency', () => ({ x: 'ν', y: 'V₀', nu0: 'ν₀', slope: 'h/e' })));
    for (const rule of ['figure-scene', 'figure-label', 'figure-params', 'figure-reveals-answer']) expect(fine).not.toContain(rule);
  });

  it('figure-reveals-answer: a level energy, a transition label or an intercept that prints the answer is refused', () => {
    expect(rules(shown('levels', 'hydrogen', (v) => ({ E2: `−${v} eV` })))).toContain('figure-reveals-answer');
    expect(rules(shown('levels', 'hydrogen', (v) => ({ t1: `${v * 1000} meV` }), { t1from: 2, t1to: 1 }))).toContain('figure-reveals-answer');
    expect(rules(shown('curve', 'stopping-frequency', (v) => ({ intercept: `−${v} V` }), {}, 'V'))).toContain('figure-reveals-answer');
    expect(rules(shown('curve', 'photocurrent-frequency', (v) => ({ V02: `${v}` }), {}, 'V'))).toContain('figure-reveals-answer');
    expect(rules(shown('curve', 'binding-energy', () => ({ peak: 'A = 56' }), {}, 'MeV', 'BE per nucleon against A; the answer is hidden.'))).not.toContain('figure-reveals-answer');
    const deep = speed((b) => ({ ...b, unit: 'MeV', figure: { type: 'curve', scene: 'nuclear-potential', params: {}, labels: {}, ariaSummary: `The well is ${b.answer} MeV deep.` } }));
    expect(rules(deep)).toContain('figure-reveals-answer');
  });
});

describe('runHarness and maths', () => {
  it('nested TeX braces inside $…$ are not placeholders, but {{name}} in prose is', () => {
    const tex = speed((b) => ({ ...b, working: [{ title: 'Substitute', text: String.raw`$v = \dfrac{100\,\text{m}}{5\,\text{s}}$` }] }));
    expect(rules(tex)).not.toContain('text:placeholder');
    expect(rules(speed((b) => ({ ...b, explanation: 'Use {{d}} here.' })))).toContain('text:placeholder');
  });

  it('NaN inside maths is still a leak', () => {
    expect(rules(speed((b) => ({ ...b, working: [{ title: 'Answer', text: '$v = NaN$' }] })))).toContain('text:leak');
  });
});

describe('review fixes: displays and hand-written questions', () => {
  it('reports display-parses when the display does not read back to the answer', () => {
    expect(rules(speed((b) => ({ ...b, display: String.raw`$3.2 \times 10^{-4}$` })))).toContain('display-parses');
    expect(rules(speed((b) => ({ ...b, display: String(b.answer * 2) })))).toContain('display-parses');
    expect(rules(speed())).not.toContain('display-parses');
  });

  it('the pronoun rule reads prose only: helium as a nuclide or a symbol is not a pronoun (XII-13 examiner, R2-01)', async () => {
    const { checkQuestion } = await import('./harness');
    const q = buildQuestion(speed(), 4).question;
    const pronoun = (prompt: string) => checkQuestion({ ...q, prompt }).some((i) => i.rule === 'text:pronoun');
    // Symbols: in TeX maths, and in prose with a mass number, a charge or a hyphenated mass number.
    expect(pronoun(String.raw`A $^{4}_{2}\text{He}$ nucleus is an α particle.`)).toBe(false);
    expect(pronoun(String.raw`Find the Q-value of $^{2}_{1}\text{H} + ^{3}_{2}\text{He} \to ^{4}_{2}\text{He} + ^{1}_{1}\text{H}$.`)).toBe(false);
    expect(pronoun('Two ⁴He nuclei, an He²⁺ ion and He-4 gas.')).toBe(false);
    // Pronouns in prose are still found, next to maths or at the start of a sentence.
    expect(pronoun('A cyclist rides fast. He stops.')).toBe(true);
    expect(pronoun('He rides at $v = 5$ m/s.')).toBe(true);
    expect(pronoun('The speed $v$ is what she measures.')).toBe(true);
    expect(pronoun('Her speed is $5$ m/s.')).toBe(true);
  });

  it('checkQuestion applies the question rules to a single hand-written question', async () => {
    const { checkQuestion } = await import('./harness');
    const q = buildQuestion(speed(), 4).question;
    expect(checkQuestion(q)).toEqual([]);
    expect(checkQuestion({ ...q, hints: [] }).map((i) => i.rule)).toContain('hints');
  });
});

describe('the new question kinds and the case study (Phase B W2)', () => {
  const base = {
    id: 'hw:phy12-99:20',
    templateId: null,
    chapterId: 'phy12-99',
    conceptId: 'speed',
    difficulty: 'medium' as const,
    learningStage: 'entrance' as const,
    exams: ['jee-main' as const],
    marks: 4,
    prompt: 'Read and answer.',
    conventions: [],
    hints: ['Think about the totals.'],
    working: [{ title: 'Totals', text: 'Distance over time.' }],
    explanation: 'Speed is distance over time.',
  };
  const err = <V,>(value: V) => ({ value, mistake: 'Inverted the ratio', why: 'Distance goes on top.', misconceptionId: 'speed-inverted' });
  const integer: Question = { ...base, kind: 'integer', answer: 12, unit: 'm/s', errors: [err(0)] };
  const statements: Question = { ...base, kind: 'statements', statements: ['Statement one text.', 'Statement two text.'], answer: 'C', errors: [err('A' as const)] };
  const match: Question = {
    ...base,
    kind: 'match',
    listI: ['A', 'B', 'C', 'D'].map((id) => ({ id, text: `Left ${id}` })),
    listII: ['1', '2', '3', '4'].map((id) => ({ id, text: `Right ${id}` })),
    options: [
      { id: 'a', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'b', pairs: { A: '1', B: '3', C: '4', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '1', C: '2', D: '4' } },
      { id: 'd', pairs: { A: '2', B: '4', C: '1', D: '3' } },
    ],
    answer: 'a',
    errors: [err('b' as const)],
  };
  const multi: Question = { ...base, kind: 'multi', options: ['a', 'b', 'c', 'd'].map((id) => ({ id: id as 'a', text: `Claim ${id}` })), answer: ['a', 'c'], errors: [err('b' as const)] };

  it('a well-made question of each new kind passes', async () => {
    const { checkQuestion } = await import('./harness');
    for (const q of [integer, statements, match, multi]) expect(checkQuestion(q), q.kind).toEqual([]);
  });

  it('visibleStrings reads the statements, both lists, the options, the mistakes and the case study', async () => {
    const { visibleStrings } = await import('./harness');
    expect(visibleStrings(statements)).toEqual(expect.arrayContaining(['Statement one text.', 'Statement two text.', 'Inverted the ratio', 'Distance goes on top.']));
    expect(visibleStrings(match)).toEqual(expect.arrayContaining(['Left A', 'Right 4', 'Inverted the ratio']));
    expect(visibleStrings(multi)).toEqual(expect.arrayContaining(['Claim a', 'Claim d', 'Inverted the ratio']));
    expect(visibleStrings(integer)).toEqual(expect.arrayContaining(['Inverted the ratio']));
    const study = { id: 'cs', title: 'A bus ride', text: 'A bus covers 120 m in 12 s.', figure: { type: 'circuit' as const, scene: 'series', params: {}, labels: { R1: '4 Ω' }, ariaSummary: 'Three resistors.' } };
    expect(visibleStrings({ ...integer, case: study })).toEqual(expect.arrayContaining(['A bus ride', 'A bus covers 120 m in 12 s.', 'Three resistors.', '4 Ω']));
  });

  it('the prose rules cover the new text: a pronoun in a statement is found', async () => {
    const { checkQuestion } = await import('./harness');
    const q = { ...statements, statements: ['She rides at a steady speed.', 'Statement two text.'] } as Question;
    expect(checkQuestion(q).map((i) => i.rule)).toContain('text:pronoun');
  });

  it('an integer answer needs a unit, and options and list items must differ', async () => {
    const { checkQuestion } = await import('./harness');
    expect(checkQuestion({ ...integer, unit: ' ' } as Question).map((i) => i.rule)).toContain('unit-missing');
    expect(checkQuestion({ ...multi, options: multi.kind === 'multi' ? multi.options.map((o) => ({ ...o, text: 'Same' })) : [] } as Question).map((i) => i.rule)).toContain('options-distinct');
    expect(checkQuestion({ ...match, listII: match.kind === 'match' ? match.listII.map((o) => ({ ...o, text: 'Same' })) : [] } as Question).map((i) => i.rule)).toContain('options-distinct');
  });

  it('a case study’s figure is checked like a prompt figure', async () => {
    const { checkQuestion } = await import('./harness');
    const bad = { id: 'cs', title: 'T', text: 'Text.', figure: { type: 'circuit' as const, scene: 'ghost', params: {}, labels: {}, ariaSummary: 'A circuit.' } };
    expect(checkQuestion({ ...integer, case: bad }).map((i) => i.rule)).toContain('figure-scene');
    expect(checkQuestion({ ...integer, case: { ...bad, figure: { ...bad.figure, scene: 'series', ariaSummary: ' ' } } }).map((i) => i.rule)).toContain('figure-aria');
  });
});
