import { describe, expect, it } from 'vitest';
import { genId, isChapterId, levelId, parseGenId } from './ids';
import { PACK_RULES, validatePack } from './schema';
import type { ChapterPack, Question } from './types';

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
