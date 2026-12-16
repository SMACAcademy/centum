import { lineLab } from '@centum/lab/testing';
import { describe, expect, it } from 'vitest';
import { genId, isChapterId, levelId, parseGenId } from './ids';
import { PACK_RULES, validatePack } from './schema';
import { CHARGE_SCENES, CURVE_SCENES, LEVEL_SCENES, OPTICS_SCENES, type ChapterPack, type Question } from './types';

const CH = 'phy12-03';

function concept(i: number) {
  return {
    id: `c${i}`,
    title: `Concept ${i}`,
    oneLiner: 'One line.',
    buildsOn: [] as string[],
    exams: ['cbse12', 'jee-main'] as ('cbse12' | 'jee-main')[],
    depth: 'full' as const,
    ncertSection: '3.1',
    misconceptions: [{ id: `m${i}`, text: 'A usual wrong idea.' }],
  };
}

function mcq(n: number, conceptId = 'c1'): Question {
  return {
    id: `hw:${CH}:${String(n).padStart(2, '0')}`,
    templateId: null,
    chapterId: CH,
    conceptId,
    kind: 'mcq',
    difficulty: 'easy',
    learningStage: 'foundation',
    exams: ['cbse12'],
    marks: 1,
    prompt: 'Which is right?',
    conventions: [],
    hints: ['Think.'],
    working: [{ title: 'Step', text: 'Because.' }],
    explanation: 'So.',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
      { id: 'd', text: 'D' },
    ],
    answer: 'a',
    errors: [{ value: 'b', mistake: 'Mixed up', why: 'Because.', misconceptionId: 'm1', key: true }],
  };
}

function makePack(overrides: Partial<ChapterPack> = {}): ChapterPack {
  const concepts = [1, 2, 3, 4, 5].map(concept);
  return {
    chapter: { id: CH, subject: 'physics', classLevel: 'XII', number: 3, title: 'Current Electricity', summary: 'S.', unitTitle: 'U.', exams: ['cbse12'] },
    concepts,
    lessons: concepts.map((c) => ({
      conceptId: c.id,
      blocks: [
        { type: 'text', md: 'Text.' },
        { type: 'example', title: 'Example', md: 'Work.' },
        { type: 'why', md: 'Why.' },
      ],
    })),
    cards: Array.from({ length: 15 }, (_, i) => ({
      id: `${CH}.card${i + 1}`,
      conceptId: `c${(i % 5) + 1}`,
      kind: 'formula' as const,
      front: 'F',
      back: 'B',
      example: 'E',
      usualMistake: 'M',
    })),
    handwritten: [mcq(1)],
    ladder: [
      { id: levelId(CH, 1), kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
      { id: levelId(CH, 2), kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
      { id: levelId(CH, 3), kind: 'recognition', title: 'Recognise', count: 1, passMark: 0.8, source: { handwrittenIds: [`hw:${CH}:01`] } },
    ],
    glossary: [{ term: 'Current', definition: 'Rate of flow of charge.' }],
    labs: [],
    quickSheet: { formulas: [{ id: 'ohm', name: "Ohm's law", tex: 'V = IR', symbols: 'V, I, R', validity: 'Ohmic conductors', why: 'Current is proportional to voltage.' }], derivations: [], diagrams: [], traps: [] },
    syllabus: [],
    ...overrides,
  };
}

function errorsOf(pack: unknown, rules = PACK_RULES): string {
  const r = validatePack(pack, rules);
  return r.ok ? '' : r.errors.join('\n');
}

describe('ids', () => {
  it('builds and parses ids', () => {
    expect(levelId(CH, 3)).toBe('phy12-03.L03');
    expect(genId('phy12-03.ohm', 2, 17)).toBe('gen:phy12-03.ohm:2:17');
    expect(parseGenId('gen:phy12-03.ohm:2:17')).toEqual({ templateId: 'phy12-03.ohm', version: 2, seed: 17 });
    expect(parseGenId('hw:phy12-03:01')).toBeNull();
    expect(isChapterId('phy12-03')).toBe(true);
    expect(isChapterId('mat11-14')).toBe(true);
    expect(isChapterId('phy13-03')).toBe(false);
  });
});

describe('validatePack', () => {
  it('accepts a minimal valid pack', () => {
    expect(errorsOf(makePack())).toBe('');
  });

  const p = makePack();
  const cases: [string, unknown, RegExp][] = [
    ['4 concepts', { ...p, concepts: p.concepts.slice(0, 4), lessons: p.lessons.slice(0, 4) }, /concepts/],
    ['13 concepts', { ...p, concepts: Array.from({ length: 13 }, (_, i) => concept(i + 1)) }, /concepts/],
    ['14 cards', { ...p, cards: p.cards.slice(0, 14) }, /cards/],
    ['a lesson with 2 blocks', { ...p, lessons: [{ ...p.lessons[0]!, blocks: p.lessons[0]!.blocks.slice(0, 2) }, ...p.lessons.slice(1)] }, /blocks/],
    [
      'a lesson with 7 blocks',
      { ...p, lessons: [{ ...p.lessons[0]!, blocks: Array.from({ length: 7 }, () => ({ type: 'text', md: 'x' })) }, ...p.lessons.slice(1)] },
      /blocks/,
    ],
    ['a concept with no lesson', { ...p, lessons: p.lessons.slice(1) }, /no lesson/],
    ['a card pointing to an unknown concept', { ...p, cards: [{ ...p.cards[0]!, conceptId: 'nope' }, ...p.cards.slice(1)] }, /unknown concept/],
    ['a hand-written question with an unknown concept', { ...p, handwritten: [mcq(1, 'nope')] }, /unknown concept/],
    ['buildsOn an unknown concept in this chapter', { ...p, concepts: [{ ...p.concepts[0]!, buildsOn: ['ghost'] }, ...p.concepts.slice(1)] }, /buildsOn/],
    ['duplicate card ids', { ...p, cards: [...p.cards, p.cards[0]!] }, /duplicate/],
    ['ladder[0] not lesson', { ...p, ladder: [p.ladder[1]!, p.ladder[0]!, p.ladder[2]!] }, /ladder/],
    ['a level id not matching its position', { ...p, ladder: [p.ladder[0]!, p.ladder[1]!, { ...p.ladder[2]!, id: levelId(CH, 7) }] }, /L03/],
    ['passMark 0', { ...p, ladder: [p.ladder[0]!, p.ladder[1]!, { ...p.ladder[2]!, passMark: 0 }] }, /passMark/],
    ['passMark above 1', { ...p, ladder: [p.ladder[0]!, p.ladder[1]!, { ...p.ladder[2]!, passMark: 1.2 }] }, /passMark/],
    ['a bad hand-written id', { ...p, handwritten: [{ ...mcq(1), id: 'hw:phy12-03:1' }] }, /hw:/],
    ['an MCQ with 3 options', { ...p, handwritten: [{ ...mcq(1), options: (mcq(1) as { options: unknown[] }).options.slice(0, 3) }] }, /options/],
  ];

  it.each(cases)('rejects %s', (_name, pack, rule) => {
    expect(errorsOf(pack)).toMatch(rule);
  });

  it('accepts buildsOn pointing to another chapter', () => {
    expect(errorsOf(makePack({ concepts: [{ ...concept(1), buildsOn: ['phy11-03:vectors'] }, ...[2, 3, 4, 5].map(concept)] }))).toBe('');
  });

  it('rejects an order question whose answer is not a permutation of its items', () => {
    const order = {
      ...mcq(2),
      kind: 'order',
      items: [
        { id: 'x', text: 'X' },
        { id: 'y', text: 'Y' },
      ],
      answer: ['x', 'x'],
      errors: [],
    };
    delete (order as Record<string, unknown>).options;
    expect(errorsOf(makePack({ handwritten: [mcq(1), order as unknown as Question] }))).toMatch(/permutation/);
  });

  it("rejects a long question whose step marks do not sum to its marks", () => {
    const long = { ...mcq(2), kind: 'long', marks: 3, model: [{ text: 'a', marks: 1 }, { text: 'b', marks: 1 }] };
    delete (long as Record<string, unknown>).options;
    delete (long as Record<string, unknown>).answer;
    delete (long as Record<string, unknown>).errors;
    expect(errorsOf(makePack({ handwritten: [mcq(1), long as unknown as Question] }))).toMatch(/marks/);
  });

  it('accepts a figure on a long answer’s model step, and checks its scene like a prompt figure', () => {
    const long = (figure: unknown) => {
      const q = { ...mcq(2), kind: 'long', marks: 2, model: [{ text: 'Sketch', marks: 1, figure }, { text: 'b', marks: 1 }] } as Record<string, unknown>;
      delete q.options;
      delete q.answer;
      delete q.errors;
      return q as unknown as Question;
    };
    const curve = (scene: string, labels: Record<string, string>) => ({ type: 'curve', scene, params: {}, labels, ariaSummary: 'A graph.' });
    expect(errorsOf(makePack({ handwritten: [mcq(1), long(curve('photocurrent-intensity', { V0: '−V₀' }))] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [mcq(1), long(curve('photocurrent-intensity', { nu0: 'ν₀' }))] }))).toMatch(/no label nu0/);
    expect(errorsOf(makePack({ handwritten: [mcq(1), long(curve('ghost', {}))] }))).toMatch(/unknown curve scene/);
  });

  it('with relaxed rules accepts a 2-concept fixture', () => {
    const small = makePack({ concepts: [concept(1), concept(2)], cards: makePack().cards.slice(0, 3).map((c, i) => ({ ...c, conceptId: `c${(i % 2) + 1}` })) });
    small.lessons = small.lessons.slice(0, 2);
    expect(errorsOf(small, { ...PACK_RULES, minConcepts: 2, minCards: 3 })).toBe('');
  });
});

describe('AR_OPTIONS', () => {
  it('carries the CBSE 2026-27 sample-paper key, D being both false', async () => {
    const { AR_OPTIONS } = await import('./index');
    expect(Object.keys(AR_OPTIONS)).toEqual(['A', 'B', 'C', 'D']);
    expect(AR_OPTIONS.A).toMatch(/both A and R are true, and R is the correct explanation of A/i);
    expect(AR_OPTIONS.B).toMatch(/not the correct explanation/i);
    expect(AR_OPTIONS.C).toMatch(/A is true, but R is false/i);
    expect(AR_OPTIONS.D).toMatch(/both A and R are false/i);
  });
});

describe('labs, discover levels, lab blocks, storyboards, syllabus and circuit figures (plan 1C Task 2)', () => {
  const p = makePack();
  const lab = { ...lineLab(), id: `${CH}.lab.line`, conceptIds: ['c1'] };
  const discover = { id: levelId(CH, 1), kind: 'discover' as const, title: 'Discover', count: 0, passMark: 1, source: {}, labId: lab.id };
  const shifted = p.ladder.map((l, i) => ({ ...l, id: levelId(CH, i + 2) }));
  const withDiscover = makePack({ labs: [lab], ladder: [discover, ...shifted] });

  it('accepts discover, then lesson, then cards', () => {
    expect(errorsOf(withDiscover)).toBe('');
  });

  it('rejects a discover level without a labId', () => {
    const { labId: _drop, ...noLab } = discover;
    expect(errorsOf({ ...withDiscover, ladder: [noLab, ...shifted] })).toMatch(/labId/);
  });

  it('rejects a discover level naming an unknown lab', () => {
    expect(errorsOf({ ...withDiscover, ladder: [{ ...discover, labId: `${CH}.lab.ghost` }, ...shifted] })).toMatch(/unknown lab/);
  });

  it('rejects a lab block naming an unknown lab', () => {
    const lessons = [{ ...p.lessons[0]!, blocks: [...p.lessons[0]!.blocks, { type: 'lab', labId: `${CH}.lab.ghost` }] }, ...p.lessons.slice(1)];
    expect(errorsOf(makePack({ labs: [lab], lessons: lessons as ChapterPack['lessons'] }))).toMatch(/unknown lab/);
  });

  it('rejects a lab teaching an unknown concept', () => {
    expect(errorsOf(makePack({ labs: [{ ...lab, conceptIds: ['nope'] }] }))).toMatch(/unknown concept/);
  });

  it('accepts a storyboard block and rejects a duplicate storyboard id', () => {
    const board = { type: 'storyboard' as const, id: 'sb-drift', title: 'Drift', steps: [{ md: 'Step.', changed: ['v_d'], marks: 0.5 }] };
    const once = [{ ...p.lessons[0]!, blocks: [...p.lessons[0]!.blocks, board] }, ...p.lessons.slice(1)];
    expect(errorsOf(makePack({ lessons: once }))).toBe('');
    const twice = [{ ...p.lessons[0]!, blocks: [...p.lessons[0]!.blocks, board] }, { ...p.lessons[1]!, blocks: [...p.lessons[1]!.blocks, board] }, ...p.lessons.slice(2)];
    expect(errorsOf(makePack({ lessons: twice }))).toMatch(/duplicate storyboard/);
  });

  it('rejects a syllabus line covering an unknown id and accepts one covering a concept or level', () => {
    expect(errorsOf(makePack({ syllabus: [{ line: "Ohm's law", exams: ['cbse12'], covers: ['ghost'] }] }))).toMatch(/syllabus/);
    expect(errorsOf(makePack({ syllabus: [{ line: "Ohm's law", exams: ['cbse12'], covers: ['c1', levelId(CH, 3)] }] }))).toBe('');
  });

  it('accepts a circuit figure on a question', () => {
    const q = { ...mcq(1), figure: { type: 'circuit' as const, scene: 'wheatstone', params: {}, labels: { R1: '10 Ω' }, ariaSummary: 'A bridge.' } };
    expect(errorsOf(makePack({ handwritten: [q] }))).toBe('');
  });

  it('rejects a circuit figure with an unknown scene or a label for an element the scene does not have', () => {
    const q = (scene: string, labels: Record<string, string>) => ({ ...mcq(1), figure: { type: 'circuit' as const, scene, params: {}, labels, ariaSummary: 'A circuit.' } });
    expect(errorsOf(makePack({ handwritten: [q('ghost', {})] }))).toMatch(/unknown circuit scene/);
    expect(errorsOf(makePack({ handwritten: [q('wheatstone', { R9: '1 Ω' })] }))).toMatch(/no element R9/);
  });

  it('knows the AC and meter scenes and their label keys (plan 2B Task 3)', () => {
    const q = (scene: string, labels: Record<string, string>) => ({ ...mcq(1), figure: { type: 'circuit' as const, scene, params: {}, labels, ariaSummary: 'A circuit.' } });
    expect(errorsOf(makePack({ handwritten: [q('lcr-series', { V: '220 V', R: '40 Ω', L: '0.5 H', C: '20 μF', I: 'i' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('transformer', { Vp: '220 V', Np: '100', Ns: '2000', Vs: 'Vs', Ip: '10 A', Is: 'Is', R: 'load' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('galvanometer-shunt', { G: '50 Ω', S: 'S', I: '2 A', Ig: '5 mA', Is: 'Is' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('ac-l', { R: '10 Ω' })] }))).toMatch(/no element R/);
    expect(errorsOf(makePack({ handwritten: [q('galvanometer-series', { S: '1 Ω' })] }))).toMatch(/no element S/);
  });

  it('accepts an optics figure on a question (plan 2A Task 2)', () => {
    const q = { ...mcq(1), figure: { type: 'optics' as const, scene: 'concave-mirror', params: { u: -30, f: -10 }, labels: { object: 'O', F: 'F', u: '30 cm' }, ariaSummary: 'A concave mirror.' } };
    expect(errorsOf(makePack({ handwritten: [q] }))).toBe('');
  });

  it('rejects an optics figure with an unknown scene or a label key its scene does not have', () => {
    const q = (scene: string, labels: Record<string, string>) => ({ ...mcq(1), figure: { type: 'optics' as const, scene, params: {}, labels, ariaSummary: 'A lens.' } });
    expect(errorsOf(makePack({ handwritten: [q('ghost', {})] }))).toMatch(/unknown optics scene/);
    expect(errorsOf(makePack({ handwritten: [q('convex-lens', { C: 'C' })] }))).toMatch(/no label C/);
  });

  it('every optics scene names its label keys once each', () => {
    for (const [scene, keys] of Object.entries(OPTICS_SCENES)) expect(new Set(keys).size, scene).toBe(keys.length);
    expect(Object.keys(OPTICS_SCENES).sort()).toEqual(['concave-lens', 'concave-mirror', 'convex-lens', 'convex-mirror', 'prism', 'refraction-slab', 'single-slit', 'tir', 'ydse']);
  });

  it('knows the capacitor scenes and their label keys (plan 2C Task 2)', () => {
    const q = (scene: string, labels: Record<string, string>) => ({ ...mcq(1), figure: { type: 'circuit' as const, scene, params: {}, labels, ariaSummary: 'Capacitors.' } });
    expect(errorsOf(makePack({ handwritten: [q('cap-series', { C1: '2 μF', C2: '3 μF', C3: '6 μF', E: '12 V' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('cap-mixed', { C1: '4 μF', C2: '2 μF', C3: '6 μF', E: '12 V' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('cap-battery', { C: 'C', E: '100 V', S: 'S', K: 'K = 3', V: 'V' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('cap-parallel', { R1: '2 Ω' })] }))).toMatch(/no element R1/);
  });

  it('accepts a charge figure, and rejects an unknown charge scene or a label key its scene does not have', () => {
    const q = (scene: string, labels: Record<string, string>) => ({ ...mcq(1), figure: { type: 'charges' as const, scene, params: {}, labels, ariaSummary: 'Point charges.' } });
    expect(errorsOf(makePack({ handwritten: [q('triangle', { q1: '+2 μC', q2: '−2 μC', q3: '+2 μC', a: '10 cm' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('ghost', {})] }))).toMatch(/unknown charges scene/);
    expect(errorsOf(makePack({ handwritten: [q('line', { q4: 'q' })] }))).toMatch(/no label q4/);
  });

  it('accepts a figure on a worked example, so the example and the figure it names share a screen (Phase A, W4 Task 3)', () => {
    const p = makePack();
    const withExample = (example: unknown) => ({ ...p, lessons: [{ ...p.lessons[0]!, blocks: [{ type: 'text', md: 'Text.' }, example, { type: 'why', md: 'Why.' }] }, ...p.lessons.slice(1)] });
    const triangle = { type: 'charges', scene: 'triangle', params: {}, labels: { q1: '+2 μC', q2: '+2 μC', q3: '+2 μC', a: '10 cm' }, ariaSummary: 'Three charges on a triangle.' };
    expect(errorsOf(withExample({ type: 'example', title: 'Triangle', md: 'In the figure…', figure: triangle }))).toBe('');
    expect(errorsOf(withExample({ type: 'example', title: 'Triangle', md: 'In the figure…', figure: { ...triangle, type: 'sketch' } }))).not.toBe('');
  });

  it('every charge scene names its label keys once each', () => {
    for (const [scene, keys] of Object.entries(CHARGE_SCENES)) expect(new Set(keys).size, scene).toBe(keys.length);
    expect(Object.keys(CHARGE_SCENES).sort()).toEqual(['dipole', 'line', 'square', 'triangle']);
  });

  it('knows the diode scenes and their label keys (plan 2D Task 2)', () => {
    const q = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}) => ({ ...mcq(1), figure: { type: 'circuit' as const, scene, params, labels, ariaSummary: 'A diode circuit.' } });
    expect(errorsOf(makePack({ handwritten: [q('diode-forward', { E: '5 V', D: 'D', R: '1 kΩ', I: 'I', VD: '0.7 V' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('diode-reverse', { E: '5 V', R: '1 kΩ' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('half-wave', { Vin: 'AC input', D: 'D', RL: 'R_L', Vout: 'Output', X: 'X', Y: 'Y' }, { reversed: 1 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('full-wave', { A: 'A', B: 'B', CT: 'Centre tap', D1: 'D₁', D2: 'D₂', RL: 'R_L', X: 'X', Y: 'Y' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('half-wave', { D2: 'D₂' })] }))).toMatch(/no element D2/);
  });

  it('accepts a levels figure, and rejects an unknown scene, a foreign key, or a transition it cannot draw (figure-params)', () => {
    const q = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}) => ({ ...mcq(1), figure: { type: 'levels' as const, scene, params, labels, ariaSummary: 'Energy levels.' } });
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', { n1: 'n = 1', E1: '−13.6 eV', n2: 'n = 2', t1: 'A' }, { levels: 4, t1from: 3, t1to: 2 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', { ninf: 'n = ∞', t1: 'ionised' }, { t1from: 1, t1to: 0 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('custom', { E1: '−10 eV', E2: '−4 eV', E3: '−1 eV', t1: 'λ₁' }, { y1: -10, y2: -4, y3: -1, t1from: 3, t1to: 1 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('ghost', {})] }))).toMatch(/unknown levels scene/);
    expect(errorsOf(makePack({ handwritten: [q('custom', { ninf: 'n = ∞' }, { y1: 0, y2: 1 })] }))).toMatch(/no label ninf/);
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', { t1: 'A' }, { t1from: 5, t1to: 2 })] }))).toMatch(/t1.*level 5/);
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', { t1: 'A' })] }))).toMatch(/t1from/);
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', { n5: 'n = 5' }, { levels: 4 })] }))).toMatch(/level 5 is not drawn/);
    expect(errorsOf(makePack({ handwritten: [q('hydrogen', {}, { levels: 7 })] }))).toMatch(/levels/);
    expect(errorsOf(makePack({ handwritten: [q('custom', {}, { y1: 0, y3: 1 })] }))).toMatch(/y2/);
    expect(errorsOf(makePack({ handwritten: [q('custom', {}, { y1: 0, y2: 0 })] }))).toMatch(/different/);
  });

  it('accepts a curve figure, and rejects an unknown scene, a foreign key, or params it cannot draw', () => {
    const q = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}) => ({ ...mcq(1), figure: { type: 'curve' as const, scene, params, labels, ariaSummary: 'A graph.' } });
    expect(errorsOf(makePack({ handwritten: [q('stopping-frequency', { x: 'ν', y: 'V₀', nu0: 'ν₀', nu0b: 'ν₀′', intercept: '−φ₀/e' }, { nu0: 5, nu0b: 7 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('photocurrent-intensity', { V0: '−V₀', Isat1: 'I₁', Isat2: 'I₂' })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('binding-energy', { peak: 'Fe', p1: 'U' }, { A1: 238 })] }))).toBe('');
    expect(errorsOf(makePack({ handwritten: [q('ghost', {})] }))).toMatch(/unknown curve scene/);
    expect(errorsOf(makePack({ handwritten: [q('diode-iv', { V0: 'V' })] }))).toMatch(/no label V0/);
    expect(errorsOf(makePack({ handwritten: [q('stopping-frequency', { curve2: 'metal B' })] }))).toMatch(/nu0b/);
    expect(errorsOf(makePack({ handwritten: [q('binding-energy', { p1: 'U' })] }))).toMatch(/A1/);
    expect(errorsOf(makePack({ handwritten: [q('nuclear-potential', {}, { r0: -1 })] }))).toMatch(/r0/);
    expect(errorsOf(makePack({ handwritten: [q('diode-iv', {}, { Vk: 2, Vmax: 1 })] }))).toMatch(/Vmax/);
    expect(errorsOf(makePack({ handwritten: [q('photocurrent-frequency', {}, { V01: 2, V02: 2 })] }))).toMatch(/V01/);
  });

  it('every level and curve scene names its label keys once each', () => {
    for (const [scene, keys] of Object.entries({ ...LEVEL_SCENES, ...CURVE_SCENES })) expect(new Set(keys).size, scene).toBe(keys.length);
    expect(Object.keys(LEVEL_SCENES).sort()).toEqual(['custom', 'hydrogen']);
    expect(Object.keys(CURVE_SCENES).sort()).toEqual(['binding-energy', 'diode-iv', 'nuclear-potential', 'photocurrent-frequency', 'photocurrent-intensity', 'stopping-frequency']);
  });

  it('rejects a quick sheet with duplicate formula ids', () => {
    const f = p.quickSheet.formulas[0]!;
    expect(errorsOf(makePack({ quickSheet: { ...p.quickSheet, formulas: [f, f] } }))).toMatch(/duplicate formula/);
  });
});
