import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EventPayloads, StoredEvent } from '@centum/progress-store';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { progressSummary, type ExamResultPayload, type SummaryChapter } from './summary';

const NOW = Date.UTC(2026, 11, 16, 12);
const DAY = 86_400_000;
let uid = 0;

function event(type: StoredEvent['type'], at: number, payload: Record<string, unknown>): StoredEvent {
  return { type, learnerId: 'L1', at, uid: `u${++uid}`, payload };
}

describe('progressSummary reads exam results', () => {
  it('through the store’s own exam_result payload type, not a copy, and with no cast', () => {
    expectTypeOf<ExamResultPayload>().toEqualTypeOf<EventPayloads['exam_result']>();
    const source = readFileSync(join(import.meta.dirname, 'summary.ts'), 'utf8');
    expect(source).not.toMatch(/interface ExamResultPayload/);
    expect(source).not.toMatch(/as unknown as|as string\)/);
  });
});

function attempt(at: number, o: { chapterId: string; conceptId: string; correct: boolean; ms?: number; levelId?: string; sessionId?: string; difficulty?: string }): StoredEvent {
  return event('attempt', at, {
    sessionId: o.sessionId ?? 's1',
    levelId: o.levelId ?? `${o.chapterId}.L03`,
    chapterId: o.chapterId,
    questionId: `${o.chapterId}.q${uid}`,
    templateId: null,
    conceptId: o.conceptId,
    kind: 'mcq',
    difficulty: o.difficulty ?? 'medium',
    response: { kind: 'mcq', option: 'a' },
    result: { correct: o.correct, score: o.correct ? 1 : 0, maxScore: 1 },
    hintsUsed: 0,
    ms: o.ms ?? 30_000,
  });
}

function examResult(at: number, p: Partial<ExamResultPayload> & { examId: string }): StoredEvent {
  const payload: ExamResultPayload = {
    patternId: 'jee-main-physics',
    title: 'JEE Main Physics',
    startedAt: at - 3_600_000,
    finishedAt: at,
    score: 40,
    maxScore: 100,
    budgetMs: 144_000,
    rows: [],
    ...p,
  };
  return event('exam_result', at, payload as unknown as Record<string, unknown>);
}

const CHAPTERS: SummaryChapter[] = [
  { id: 'phy12-01', title: 'Electric Charges and Fields', conceptIds: ['c1', 'c2', 'c3'] },
  { id: 'phy12-02', title: 'Electrostatic Potential', conceptIds: ['p1', 'p2'] },
];

describe('progressSummary (Phase B W3 Task 1)', () => {
  it('gives empty lists, no timing and "Not started" chapters for no events', () => {
    const s = progressSummary([], CHAPTERS, NOW);
    expect(s.answered).toBe(0);
    expect(s.accuracy).toBeNull();
    expect(s.tests).toEqual([]);
    expect(s.testTiming).toBeNull();
    expect(s.streakDays).toBe(0);
    expect(s.chapters.map((c) => [c.id, c.answered, c.accuracy, c.accuracyText])).toEqual([
      ['phy12-01', 0, null, 'Not started'],
      ['phy12-02', 0, null, 'Not started'],
    ]);
    expect(s.chapters[0]!.concepts).toEqual([{ label: 'Not started', count: 3 }]);
  });

  it('counts answers and accuracy per chapter and in all, from attempt events only', () => {
    const events = [
      attempt(NOW - 5000, { chapterId: 'phy12-01', conceptId: 'c1', correct: true }),
      attempt(NOW - 4000, { chapterId: 'phy12-01', conceptId: 'c1', correct: false }),
      attempt(NOW - 3000, { chapterId: 'phy12-01', conceptId: 'c2', correct: true }),
      attempt(NOW - 2000, { chapterId: 'phy12-01', conceptId: 'c2', correct: true }),
      // Another class's chapter is not this page's.
      attempt(NOW - 1000, { chapterId: 'phy11-01', conceptId: 'x', correct: true }),
      event('xp', NOW - 900, { amount: 500, reason: 'answer' }),
      event('level_result', NOW - 800, { sessionId: 's1', levelId: 'phy12-02.L01', chapterId: 'phy12-02', score: 5, max: 5, passed: true, stars: 3, questionIds: [] }),
    ];
    const s = progressSummary(events, CHAPTERS, NOW);
    const [one, two] = s.chapters;
    expect([one!.answered, one!.correct, one!.accuracy, one!.accuracyText]).toEqual([4, 3, 75, '75%']);
    // A passed level with no attempts is still "Not started": the page counts answers, not levels.
    expect([two!.answered, two!.accuracy, two!.accuracyText]).toEqual([0, null, 'Not started']);
    expect([s.answered, s.correct, s.accuracy]).toEqual([4, 3, 75]);
  });

  it('labels each concept by mastery, listing every label that has a concept, strongest first', () => {
    const events = [
      attempt(NOW - 10_000, { chapterId: 'phy12-01', conceptId: 'c1', correct: true }),
      // Eight right answers to complex questions reach Mastered (16, 30.7, 44.3, 56.7, 68.2, 78.7, 88.4, 97.4).
      ...Array.from({ length: 8 }, (_, i) => attempt(NOW - 9000 + i, { chapterId: 'phy12-01', conceptId: 'c3', correct: true, difficulty: 'complex' })),
    ];
    const s = progressSummary(events, CHAPTERS, NOW);
    expect(s.chapters[0]!.concepts).toEqual([
      { label: 'Mastered', count: 1 },
      { label: 'Learning', count: 1 },
      { label: 'Not started', count: 1 },
    ]);
  });

  it('lists each test newest first, with title, date and marks', () => {
    const events = [
      examResult(NOW - 2 * DAY, { examId: 'e1', title: 'JEE Main Physics', score: 52, maxScore: 100 }),
      examResult(NOW - DAY, { examId: 'e2', patternId: 'chapter:phy12-01', title: 'Chapter test: Electric Charges and Fields', score: -3, maxScore: 80 }),
      examResult(NOW - 3 * DAY, { examId: 'e3', patternId: 'neet-physics', title: 'NEET Physics', score: 120, maxScore: 180 }),
    ];
    const s = progressSummary(events, CHAPTERS, NOW);
    expect(s.tests).toEqual([
      { examId: 'e2', patternId: 'chapter:phy12-01', title: 'Chapter test: Electric Charges and Fields', finishedAt: NOW - DAY, score: -3, maxScore: 80 },
      { examId: 'e1', patternId: 'jee-main-physics', title: 'JEE Main Physics', finishedAt: NOW - 2 * DAY, score: 52, maxScore: 100 },
      { examId: 'e3', patternId: 'neet-physics', title: 'NEET Physics', finishedAt: NOW - 3 * DAY, score: 120, maxScore: 180 },
    ]);
  });

  it('lists a test once even if its result was written twice', () => {
    const events = [examResult(NOW - 1000, { examId: 'e1' }), examResult(NOW - 900, { examId: 'e1' })];
    expect(progressSummary(events, CHAPTERS, NOW).tests.map((t) => t.examId)).toEqual(['e1']);
  });

  it('times only answers given in tests, against the per-question budget of each test', () => {
    const events = [
      examResult(NOW - 2 * DAY, { examId: 'e1', budgetMs: 120_000 }),
      examResult(NOW - DAY, { examId: 'e2', budgetMs: 60_000 }),
      attempt(NOW - 2 * DAY - 10, { chapterId: 'phy12-01', conceptId: 'c1', correct: true, levelId: 'exam:jee-main-physics', sessionId: 'e1', ms: 100_000 }),
      attempt(NOW - 2 * DAY - 9, { chapterId: 'phy12-01', conceptId: 'c2', correct: false, levelId: 'exam:jee-main-physics', sessionId: 'e1', ms: 140_000 }),
      attempt(NOW - DAY - 10, { chapterId: 'phy12-02', conceptId: 'p1', correct: true, levelId: 'exam:chapter:phy12-02', sessionId: 'e2', ms: 30_000 }),
      // Untimed practice: its ms is never shown.
      attempt(NOW - 1000, { chapterId: 'phy12-01', conceptId: 'c1', correct: true, ms: 9_999_999 }),
    ];
    const s = progressSummary(events, CHAPTERS, NOW);
    expect(s.testTiming).toEqual({ answered: 3, averageMs: (100_000 + 140_000 + 30_000) / 3, budgetMs: (120_000 + 120_000 + 60_000) / 3 });
    // Test answers still count as answers.
    expect(s.answered).toBe(4);
  });

  it('gives no timing when only practice has been done', () => {
    const events = [attempt(NOW - 1000, { chapterId: 'phy12-01', conceptId: 'c1', correct: true, ms: 45_000 })];
    expect(progressSummary(events, CHAPTERS, NOW).testTiming).toBeNull();
  });

  it('gives no timing for a drill, which writes a result but no attempts', () => {
    const events = [examResult(NOW - 1000, { examId: 'd1', patternId: 'drill:phy12-01', title: 'Formula drill', budgetMs: 6000 })];
    const s = progressSummary(events, CHAPTERS, NOW);
    expect(s.tests).toHaveLength(1);
    expect(s.testTiming).toBeNull();
  });

  it('counts the streak in days, as the top bar does', () => {
    const events = [0, 1, 2].map((d) => event('level_result', NOW - d * DAY, { sessionId: `s${d}`, levelId: 'phy12-01.L01', chapterId: 'phy12-01', score: 1, max: 1, passed: true, stars: 3, questionIds: [] }));
    expect(progressSummary(events, CHAPTERS, NOW).streakDays).toBe(3);
  });
});
