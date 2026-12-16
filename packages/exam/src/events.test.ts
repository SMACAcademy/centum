import type { Response } from '@centum/content-schema';
import { deriveMistakes, deriveProgress } from '@centum/learning';
import type { StoredEvent } from '@centum/progress-store';
import { describe, expect, it } from 'vitest';
import { analyseAttempt } from './analyse';
import type { ExamItem } from './assemble';
import { numericAsMcq } from './asMcq';
import { finishAttempt, goTo, setResponse, startAttempt } from './attempt';
import { eventsForExam } from './events';
import { JEE_MAIN_PHYSICS } from './patterns';
import { mcq, numeric } from './test-fixtures';

const T0 = 9_000_000;
const twin = numericAsMcq(numeric({ id: 'gen:phy12-99.speed:1:4', templateId: 'phy12-99.speed', difficulty: 'easy' }))!;
const wrongOption = twin.options.find((o) => o.id !== twin.answer)!.id;
const items: ExamItem[] = [
  { question: mcq('hw:phy12-99:04'), section: 'Section A' },
  { question: twin, section: 'Section A' },
  { question: mcq('hw:phy12-99:05'), section: 'Section A' },
  { question: numeric({ id: 'hw:phy12-99:06' }), section: 'Section B' },
];

function finished() {
  let a = startAttempt(JEE_MAIN_PHYSICS, items, T0);
  a = setResponse(a, 'hw:phy12-99:04', { kind: 'mcq', option: 'b' });
  a = goTo(a, 1, T0 + 30_000);
  a = setResponse(a, twin.id, { kind: 'mcq', option: wrongOption } as Response);
  a = goTo(a, 3, T0 + 100_000);
  a = setResponse(a, 'hw:phy12-99:06', { kind: 'numeric', text: '10.0' });
  return finishAttempt(a, T0 + 130_000);
}

const stored = (events: { type: string; payload: Record<string, unknown> }[], at: number): StoredEvent[] =>
  events.map((e, i) => ({ ...e, learnerId: 'L1', at: at + i, uid: `u${at}-${i}` }) as StoredEvent);

describe('eventsForExam', () => {
  const a = finished();
  const analysis = analyseAttempt(JEE_MAIN_PHYSICS, a);
  const events = eventsForExam(JEE_MAIN_PHYSICS, a, analysis);

  it('writes one exam_result with every row, and an attempt for each answered question only', () => {
    expect(events.filter((e) => e.type === 'exam_result')).toHaveLength(1);
    const result = events.find((e) => e.type === 'exam_result')!;
    expect(result.payload).toMatchObject({
      examId: a.id,
      patternId: 'jee-main-physics',
      title: 'JEE Main Physics sectional',
      startedAt: T0,
      finishedAt: T0 + 130_000,
      score: 7,
      maxScore: 16,
      budgetMs: 144_000,
    });
    const rows = (result.payload as { rows: unknown[] }).rows;
    expect(rows).toEqual([
      { questionId: 'hw:phy12-99:04', templateId: null, chapterId: 'phy12-99', conceptId: 'speed', section: 'Section A', status: 'correct', marks: 4, timeMs: 30_000, response: { kind: 'mcq', option: 'b' } },
      { questionId: twin.id, templateId: 'phy12-99.speed', chapterId: 'phy12-99', conceptId: 'speed', section: 'Section A', status: 'wrong', marks: -1, timeMs: 70_000, response: { kind: 'mcq', option: wrongOption } },
      { questionId: 'hw:phy12-99:05', templateId: null, chapterId: 'phy12-99', conceptId: 'speed', section: 'Section A', status: 'unanswered', marks: 0, timeMs: 0, response: null },
      { questionId: 'hw:phy12-99:06', templateId: null, chapterId: 'phy12-99', conceptId: 'speed', section: 'Section B', status: 'correct', marks: 4, timeMs: 30_000, response: { kind: 'numeric', text: '10.0' } },
    ]);
    const attempts = events.filter((e) => e.type === 'attempt');
    expect(attempts.map((e) => e.payload.questionId)).toEqual(['hw:phy12-99:04', twin.id, 'hw:phy12-99:06']);
    const wrong = attempts[1]!.payload;
    expect(wrong).toMatchObject({
      sessionId: a.id,
      levelId: 'exam:jee-main-physics',
      chapterId: 'phy12-99',
      templateId: 'phy12-99.speed',
      conceptId: 'speed',
      kind: 'mcq',
      difficulty: 'easy',
      hintsUsed: 0,
      ms: 70_000,
      response: { kind: 'mcq', option: wrongOption },
    });
    expect(wrong.result).toMatchObject({ correct: false, score: 0, maxScore: 1 });
    expect(typeof (wrong.result as { mistakeId?: unknown }).mistakeId).toBe('string');
    expect(attempts[0]!.payload.result).toEqual({ correct: true, score: 1, maxScore: 1 });
  });

  it('gives no level and no open session to deriveProgress, but feeds mastery', () => {
    const progress = deriveProgress(stored(events, T0 + 130_000), T0 + 200_000);
    expect(progress.levels).toEqual({});
    expect(progress.openSession).toBeNull();
    expect(progress.openSessions).toEqual({});
    expect(progress.xpTotal).toBe(0);
    expect(progress.concepts['phy12-99:speed']?.attempts).toBe(3);
  });

  it('a wrong exam answer opens a mistake, cleared by a right answer to the template later', () => {
    const { mistakes } = deriveMistakes(stored(events, T0 + 130_000));
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]).toMatchObject({ key: 'phy12-99.speed', questionId: twin.id, sessionId: a.id, open: true });
    const later = stored(
      [{ type: 'attempt', payload: { sessionId: 's2', questionId: 'gen:phy12-99.speed:1:9', templateId: 'phy12-99.speed', chapterId: 'phy12-99', conceptId: 'speed', response: {}, result: { correct: true, score: 1, maxScore: 1 } } }],
      T0 + 500_000,
    );
    expect(deriveMistakes([...stored(events, T0 + 130_000), ...later]).mistakes[0]!.open).toBe(false);
  });

  it('refuses an attempt that is not finished', () => {
    const open = startAttempt(JEE_MAIN_PHYSICS, items, T0);
    expect(() => eventsForExam(JEE_MAIN_PHYSICS, open, analyseAttempt(JEE_MAIN_PHYSICS, open))).toThrow(/finished/);
  });
});
