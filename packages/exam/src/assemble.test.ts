import type { ExamTag, LearningStage, Question } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { assemblePaper, examPool } from './assemble';
import { MCQ_SUFFIX, baseQuestionId } from './asMcq';
import { JEE_MAIN_PHYSICS, NEET_PHYSICS, budgetMs, chapterTestPattern, paperMs, questionCount, type ExamPattern } from './patterns';
import { loose, mcq, mcqTemplate, numeric, numericTemplate, pack, template } from './test-fixtures';

const tagged = (exams: ExamTag[], learningStage: LearningStage = 'practice') => ({ exams, learningStage });

/** n questions of a kind, tagged as given; ids `<prefix>:<i>`. */
function many(n: number, prefix: string, kind: 'mcq' | 'numeric' | 'ar' | 'integer' | 'multi' | 'statements' | 'match', over: Partial<Question> = {}): Question[] {
  return Array.from({ length: n }, (_, i) => {
    const id = `${prefix}:${i}`;
    if (kind === 'mcq') return mcq(id, over as never);
    if (kind === 'numeric') return numeric({ id, ...(over as object) });
    return loose(id, kind, over as Record<string, unknown>);
  });
}

const bigPool = (exam: ExamTag): Question[] => [
  ...many(30, 'mcq', 'mcq', tagged([exam])),
  ...many(10, 'ar', 'ar', tagged([exam])),
  ...many(10, 'st', 'statements', tagged([exam])),
  ...many(8, 'num', 'numeric', tagged([exam])),
  ...many(4, 'int', 'integer', tagged([exam])),
  ...many(4, 'multi', 'multi', tagged([exam])),
];

const ids = (items: { question: Question }[]) => items.map((i) => i.question.id);

describe('patterns', () => {
  it('count, budget and a short paper’s time', () => {
    expect(questionCount(JEE_MAIN_PHYSICS)).toBe(25);
    expect(questionCount(NEET_PHYSICS)).toBe(45);
    expect(budgetMs(JEE_MAIN_PHYSICS)).toBe((60 * 60_000) / 25);
    expect(paperMs(JEE_MAIN_PHYSICS, 25)).toBe(60 * 60_000);
    expect(paperMs(JEE_MAIN_PHYSICS, 5)).toBe(12 * 60_000);
    expect(chapterTestPattern('phy12-03', 'Current Electricity')).toMatchObject({ id: 'chapter:phy12-03', minutes: 24, exam: null });
  });
});

describe('assemblePaper', () => {
  it('JEE Main Physics gives 20 choice questions, then 5 typed ones', () => {
    const { items, short } = assemblePaper(JEE_MAIN_PHYSICS, bigPool('jee-main'), 1);
    expect(short).toBe(0);
    expect(items.filter((i) => i.section === 'Section A')).toHaveLength(20);
    expect(items.filter((i) => i.section === 'Section B')).toHaveLength(5);
    expect(items.slice(0, 20).every((i) => i.section === 'Section A')).toBe(true);
    expect(items.slice(0, 20).every((i) => ['mcq', 'ar', 'statements', 'match'].includes(i.question.kind))).toBe(true);
    expect(items.slice(20).every((i) => ['integer', 'numeric'].includes(i.question.kind))).toBe(true);
  });

  it('NEET Physics gives 45 and a chapter test gives 20, each section holding only its kinds', () => {
    const neet = assemblePaper(NEET_PHYSICS, bigPool('neet'), 2);
    expect(neet.items).toHaveLength(45);
    expect(neet.items.every((i) => ['mcq', 'ar', 'statements', 'match'].includes(i.question.kind))).toBe(true);
    const chapter = assemblePaper(chapterTestPattern('phy12-99', 'Demo'), bigPool('cbse12'), 3);
    expect(chapter.items).toHaveLength(20);
    expect(chapter.short).toBe(0);
  });

  it('never repeats a question id, a question and its MCQ twin, or a template', () => {
    const twinned = many(10, 'num', 'numeric', tagged(['jee-main'])).flatMap((q) => [q, { ...mcq(`${q.id}${MCQ_SUFFIX}`), ...tagged(['jee-main']) }]);
    const sameTemplate = many(30, 'gen', 'mcq', { ...tagged(['jee-main']), templateId: 'one-template' });
    const pool = [...twinned, ...sameTemplate, ...many(25, 'mcq', 'mcq', tagged(['jee-main'])), ...twinned];
    for (const seed of [1, 2, 3, 4, 5]) {
      for (const pattern of [JEE_MAIN_PHYSICS, chapterTestPattern('phy12-99', 'Demo')]) {
        const { items } = assemblePaper(pattern, pool, seed);
        const base = ids(items).map(baseQuestionId);
        expect(new Set(base).size).toBe(base.length);
        const templates = items.map((i) => i.question.templateId).filter((t) => t !== null);
        expect(new Set(templates).size).toBe(templates.length);
      }
    }
  });

  it('a section without asMcq takes no MCQ twins, and one with it takes them as choices', () => {
    const pool = [...many(10, 'num', 'numeric', tagged(['jee-main'])).flatMap((q) => [q, { ...mcq(`${q.id}${MCQ_SUFFIX}`), ...tagged(['jee-main']) }])];
    const { items } = assemblePaper(JEE_MAIN_PHYSICS, pool, 1);
    const a = items.filter((i) => i.section === 'Section A');
    const b = items.filter((i) => i.section === 'Section B');
    expect(a.every((i) => i.question.id.endsWith(MCQ_SUFFIX))).toBe(true);
    expect(b.every((i) => i.question.kind === 'numeric')).toBe(true);
    expect(a.length + b.length).toBe(10);
  });

  it('keeps the questions of one case study together and in order', () => {
    const study = (n: number) => mcq(`hw:phy12-99:5${n}`, { ...tagged(['jee-main']), ...({ case: { id: 'circuit', title: 'A circuit', text: 'T' } } as object) });
    const caseQs = [study(1), study(2), study(3)];
    const pool = [...many(40, 'mcq', 'mcq', tagged(['jee-main'])), ...caseQs];
    let seen = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const got = ids(assemblePaper(JEE_MAIN_PHYSICS, pool, seed).items);
      const at = got.indexOf(caseQs[0]!.id);
      if (at === -1) {
        expect(got.some((id) => id.startsWith('hw:phy12-99:5'))).toBe(false);
        continue;
      }
      seen += 1;
      expect(got.slice(at, at + 3)).toEqual(caseQs.map((q) => q.id));
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('prefers questions tagged for the exam, tops up with untagged practice or entrance questions, then runs short', () => {
    const tag = many(12, 'tag', 'mcq', tagged(['jee-main']));
    const practice = many(5, 'prac', 'mcq', tagged(['cbse12'], 'practice'));
    const entrance = many(5, 'ent', 'mcq', tagged(['cbse12'], 'entrance'));
    const foundation = many(10, 'found', 'mcq', tagged(['cbse12'], 'foundation'));
    const board = many(10, 'board', 'mcq', tagged(['cbse12'], 'board'));
    const { items, short } = assemblePaper(JEE_MAIN_PHYSICS, [...foundation, ...practice, ...board, ...tag, ...entrance], 7);
    const got = ids(items);
    expect(tag.every((q) => got.includes(q.id))).toBe(true);
    expect(got.filter((id) => id.startsWith('prac:') || id.startsWith('ent:'))).toHaveLength(8);
    expect(got.some((id) => id.startsWith('found:') || id.startsWith('board:'))).toBe(false);
    // Section B has nothing: 5 short.
    expect(short).toBe(5);

    const full = assemblePaper(JEE_MAIN_PHYSICS, [...many(10, 'p2', 'mcq', tagged(['cbse12'], 'practice')), ...tag], 7);
    expect(full.items.filter((i) => i.section === 'Section A')).toHaveLength(20);
    expect(full.short).toBe(5);
  });

  it('a tiny pool gives a shorter paper and never repeats or fails', () => {
    const { items, short } = assemblePaper(NEET_PHYSICS, many(3, 'mcq', 'mcq', tagged(['neet'])), 1);
    expect(items).toHaveLength(3);
    expect(short).toBe(42);
    expect(assemblePaper(NEET_PHYSICS, [], 1)).toEqual({ items: [], short: 45 });
  });

  it('the same seed gives the same paper; another seed another one', () => {
    const pool = bigPool('jee-main');
    expect(assemblePaper(JEE_MAIN_PHYSICS, pool, 11)).toEqual(assemblePaper(JEE_MAIN_PHYSICS, pool, 11));
    expect(ids(assemblePaper(JEE_MAIN_PHYSICS, pool, 11).items)).not.toEqual(ids(assemblePaper(JEE_MAIN_PHYSICS, pool, 12).items));
  });

  it('works for any pattern shape', () => {
    const tiny: ExamPattern = { id: 'tiny', title: 'Tiny', minutes: 2, exam: null, sections: [{ label: 'S', count: 2, kinds: ['ar'], asMcq: false, marks: { correct: 1, wrong: 0, typedWrong: 0 } }] };
    const { items } = assemblePaper(tiny, bigPool('cbse12'), 1);
    expect(items.map((i) => i.question.kind)).toEqual(['ar', 'ar']);
  });
});

describe('examPool', () => {
  const chapter = {
    pack: pack('phy12-99', [mcq('hw:phy12-99:01'), numeric({ id: 'hw:phy12-99:02' }), loose('hw:phy12-99:03', 'long'), loose('hw:phy12-99:04', 'order')]),
    templates: [numericTemplate('phy12-99.speed'), mcqTemplate('phy12-99.pick'), template('phy12-99.essay', 'long', () => ({ prompt: 'x' })), template('phy12-99.never', 'mcq', () => null)],
  };

  it('builds each template once, adds the MCQ twin of each numeric, and leaves out long and order', () => {
    const pool = examPool([chapter], 5);
    const got = pool.map((q) => q.id);
    expect(got).toContain('hw:phy12-99:01');
    expect(got).toContain('hw:phy12-99:02');
    expect(got).toContain('hw:phy12-99:02~mcq');
    expect(got.some((id) => id.startsWith('hw:phy12-99:03') || id.startsWith('hw:phy12-99:04'))).toBe(false);
    expect(pool.filter((q) => q.templateId === 'phy12-99.speed').map((q) => q.kind)).toEqual(['numeric', 'mcq']);
    expect(pool.filter((q) => q.templateId === 'phy12-99.pick')).toHaveLength(1);
    expect(pool.some((q) => q.templateId === 'phy12-99.essay' || q.templateId === 'phy12-99.never')).toBe(false);
    expect(pool.every((q) => q.kind !== 'long' && q.kind !== 'order')).toBe(true);
  });

  it('is the same for the same seed, with other seeds per template for another', () => {
    expect(examPool([chapter], 5)).toEqual(examPool([chapter], 5));
    expect(examPool([chapter], 5).map((q) => q.id)).not.toEqual(examPool([chapter], 6).map((q) => q.id));
  });
});
