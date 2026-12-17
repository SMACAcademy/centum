import type { Question, Response } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { advise, analyseAttempt } from './analyse';
import type { ExamItem } from './assemble';
import { finishAttempt, goTo, setResponse, startAttempt, type Attempt } from './attempt';
import { JEE_MAIN_PHYSICS, budgetMs, chapterTestPattern, type ExamPattern } from './patterns';
import { loose, mcq, numeric } from './test-fixtures';

const T0 = 5_000_000;
const pick = (option: 'a' | 'b' | 'c' | 'd'): Response => ({ kind: 'mcq', option });
const typed = (text: string): Response => ({ kind: 'numeric', text });
const ticks = (...options: string[]) => ({ kind: 'multi', options }) as unknown as Response;
const multiQ = (id: string, answer: string[]) =>
  loose(id, 'multi', {
    options: ['a', 'b', 'c', 'd'].map((o) => ({ id: o, text: o.toUpperCase() })),
    answer,
    errors: [{ value: 'd', mistake: 'Ticked D', why: 'D is false.', misconceptionId: 'tick-d' }],
  });

/** Answers each question in turn, spending `ms[i]` on it, then finishes. */
function sit(pattern: ExamPattern, items: ExamItem[], answers: (Response | null)[], ms: number[] = []): Attempt {
  let a = startAttempt(pattern, items, T0);
  let now = T0;
  items.forEach((item, i) => {
    a = goTo(a, i, now);
    now += ms[i] ?? 1_000;
    a = setResponse(a, item.question.id, answers[i] ?? null);
  });
  return finishAttempt(goTo(a, 0, now), now);
}

const A = (question: Question): ExamItem => ({ question, section: 'Section A' });
const B = (question: Question): ExamItem => ({ question, section: 'Section B' });

describe('analyseAttempt: marking (Ruling 5)', () => {
  it('choice: +4 right, −1 wrong, 0 unanswered; the MCQ twin of a numeric is a choice', () => {
    const items = [A(mcq('c1')), A(mcq('c2')), A(mcq('c3')), A(mcq('n1~mcq', { answer: 'c' }))];
    const r = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, items, [pick('b'), pick('a'), null, pick('a')]));
    expect(r.rows.map((x) => [x.status, x.marks])).toEqual([
      ['correct', 4],
      ['wrong', -1],
      ['unanswered', 0],
      ['wrong', -1],
    ]);
    expect(r).toMatchObject({ score: 2, maxScore: 16, total: 4, attempted: 3, correct: 1, wrong: 2, unanswered: 1, lost: 2, accuracy: 33 });
  });

  it('typed: −1 for a wrong one in the JEE sectional, 0 in a chapter test', () => {
    const items = [B(numeric({ id: 'n1' })), B(numeric({ id: 'n2' }))];
    const jee = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, items, [typed('10.0'), typed('20')]));
    expect(jee.rows.map((x) => [x.status, x.marks])).toEqual([
      ['correct', 4],
      ['wrong', -1],
    ]);
    const chapter = chapterTestPattern('phy12-99', 'Demo');
    const asChapter = items.map((i) => ({ ...i, section: 'Questions' }));
    const test = analyseAttempt(chapter, sit(chapter, asChapter, [typed('10.0'), typed('20')]));
    expect(test.rows.map((x) => [x.status, x.marks])).toEqual([
      ['correct', 4],
      ['wrong', 0],
    ]);
    // A wrong choice still costs a mark in a chapter test.
    expect(analyseAttempt(chapter, sit(chapter, [{ question: mcq('c1'), section: 'Questions' }], [pick('a')])).score).toBe(-1);
  });

  it('a typed answer that cannot be read counts as unanswered', () => {
    const r = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, [B(numeric({ id: 'n1' }))], [typed('ten')]));
    expect(r.rows[0]).toMatchObject({ status: 'unanswered', marks: 0 });
    expect(r.attempted).toBe(0);
  });

  it('multi-correct: +4 exactly right; +1 a right option when no wrong one is chosen; −2 for any wrong one', () => {
    const chapter = chapterTestPattern('phy12-99', 'Demo');
    const items = ['m1', 'm2', 'm3', 'm4'].map((id) => ({ question: multiQ(id, ['a', 'b', 'c']), section: 'Questions' }));
    const r = analyseAttempt(chapter, sit(chapter, items, [ticks('c', 'a', 'b'), ticks('a', 'b'), ticks('a', 'b', 'd'), ticks('d')]));
    expect(r.rows.map((x) => [x.status, x.marks])).toEqual([
      ['correct', 4],
      ['wrong', 2],
      ['wrong', -2],
      ['wrong', -2],
    ]);
    expect(r.rows.map((x) => x.result)).toEqual([
      { correct: true, score: 3, maxScore: 3 },
      { correct: false, score: 2, maxScore: 3 },
      { correct: false, score: 0, maxScore: 3, feedback: { mistake: 'Ticked D', why: 'D is false.', misconceptionId: 'tick-d' } },
      { correct: false, score: 0, maxScore: 3, feedback: { mistake: 'Ticked D', why: 'D is false.', misconceptionId: 'tick-d' } },
    ]);
    expect(r.lost).toBe(4);
  });

  it('a kind the marker cannot read is left unanswered rather than failing', () => {
    const r = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, [A(loose('x1', 'mystery'))], [{ kind: 'mystery', option: 'a' } as unknown as Response]));
    expect(r.rows[0]!.status).toBe('unanswered');
  });
});

describe('analyseAttempt: groups, time and advice', () => {
  const budget = budgetMs(JEE_MAIN_PHYSICS);

  it('groups by section and by chapter', () => {
    const items = [A(mcq('c1')), A(mcq('c2', { chapterId: 'phy12-03' })), B(numeric({ id: 'n1', chapterId: 'phy12-03' }))];
    const r = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, items, [pick('b'), pick('a'), typed('10.0')], [1_000, 2_000, 3_000]));
    expect(r.sections).toEqual([
      { key: 'Section A', count: 2, attempted: 2, correct: 1, score: 3, maxScore: 8, timeMs: 3_000 },
      { key: 'Section B', count: 1, attempted: 1, correct: 1, score: 4, maxScore: 4, timeMs: 3_000 },
    ]);
    expect(r.chapters).toEqual([
      { key: 'phy12-99', count: 1, attempted: 1, correct: 1, score: 4, maxScore: 4, timeMs: 1_000 },
      { key: 'phy12-03', count: 2, attempted: 2, correct: 1, score: 3, maxScore: 8, timeMs: 5_000 },
    ]);
    expect(r.budgetMs).toBe(budget);
    expect(r.usedMs).toBe(6_000);
    expect(r.averageMs).toBe(2_000);
  });

  it('skip next time: wrong after more than one budget; easy ones left: unanswered easy questions', () => {
    const items = [
      A(mcq('slow-wrong')),
      A(mcq('slow-right')),
      A(mcq('quick-wrong')),
      A(mcq('slower-wrong')),
      A(mcq('easy-left', { difficulty: 'easy' })),
      A(mcq('hard-left', { difficulty: 'complex' })),
      A(mcq('easy-done', { difficulty: 'easy' })),
    ];
    const r = analyseAttempt(
      JEE_MAIN_PHYSICS,
      sit(JEE_MAIN_PHYSICS, items, [pick('a'), pick('b'), pick('a'), pick('c'), null, null, pick('b')], [budget + 1, budget * 3, 1_000, budget * 2, 500, 500, 500]),
    );
    expect(r.skipNextTime.map((x) => x.question.id)).toEqual(['slower-wrong', 'slow-wrong']);
    expect(r.missedEasy.map((x) => x.question.id)).toEqual(['easy-left']);
    expect(r.advice.some((line) => line.includes('2 questions took longer'))).toBe(true);
    expect(r.advice.some((line) => line.includes('1 easy question was left unanswered'))).toBe(true);
  });

  it('a partly right multi-correct answer (wrong, with marks) is never in "Skip next time"', () => {
    const budget2 = budgetMs(chapterTestPattern('phy12-99', 'Demo'));
    const pattern = chapterTestPattern('phy12-99', 'Demo');
    const items = [multiQ('partly', ['a', 'b']), multiQ('all-wrong', ['a', 'b']), mcq('left-1'), mcq('left-2')].map((question) => ({ question, section: 'Questions' }));
    const r = analyseAttempt(pattern, sit(pattern, items, [ticks('a'), ticks('d')], [budget2 + 1, budget2 + 1, 1, 1]));
    expect(r.rows.slice(0, 2).map((x) => [x.status, x.marks, x.timeMs > budget2])).toEqual([
      ['wrong', 1, true],
      ['wrong', -2, true],
    ]);
    expect(r.skipNextTime.map((x) => x.question.id)).toEqual(['all-wrong']);
  });

  it('advice under negative marking names the marks lost when accuracy is low', () => {
    const items = [A(mcq('c1')), A(mcq('c2')), A(mcq('c3')), A(mcq('c4')), A(mcq('c5'))];
    const r = analyseAttempt(JEE_MAIN_PHYSICS, sit(JEE_MAIN_PHYSICS, items, [pick('b'), pick('a'), pick('a'), pick('c'), null]));
    expect(r.accuracy).toBe(25);
    expect(r.advice[0]).toBe('At 25% accuracy, wrong answers cost you 3 marks. Attempt fewer questions, and only ones you can solve with confidence.');
  });

  it('advice: nothing answered, high accuracy with too few attempted, and no negative marking', () => {
    const none: ExamPattern = { ...JEE_MAIN_PHYSICS, sections: JEE_MAIN_PHYSICS.sections.map((s) => ({ ...s, marks: { correct: 4, wrong: 0, typedWrong: 0 } })) };
    expect(advise({ negative: true, accuracy: 0, attempted: 0, total: 10, lost: 0, skipNextTime: 0, missedEasy: 0 })[0]).toMatch(/^Nothing was answered/);
    expect(advise({ negative: true, accuracy: 90, attempted: 5, total: 10, lost: 1, skipNextTime: 0, missedEasy: 0 })[0]).toMatch(/attempt more/);
    expect(advise({ negative: true, accuracy: 70, attempted: 9, total: 10, lost: 1, skipNextTime: 0, missedEasy: 0 })).toEqual(['70% accuracy on 9 of 10 questions.']);
    const r = analyseAttempt(none, sit(none, [A(mcq('c1')), A(mcq('c2')), A(mcq('c3'))], [pick('b'), pick('a'), null]));
    expect(r.advice[0]).toMatch(/no negative marking/i);
  });
});
