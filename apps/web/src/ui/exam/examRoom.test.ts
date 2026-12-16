import { JEE_MAIN_PHYSICS, NEET_PHYSICS, chapterTestPattern, type Attempt } from '@centum/exam';
import { openStore } from '@centum/progress-store';
import { afterEach, describe, expect, it } from 'vitest';
import { clearSaved, clockText, durationText, markingLines, markingShort, patternFor, questionMarks, readSaved, savedSummary, sectionalsFor, writeExamOnce, writeSaved } from './examRoom';

afterEach(() => localStorage.clear());

const chapters = [{ id: 'phy12-99', title: 'Demo chapter (test only)' }];

describe('the exam room helpers (Phase B W4)', () => {
  it('finds a pattern by id: the two sectionals and a chapter test, titled from its chapter', () => {
    expect(patternFor('jee-main-physics', chapters)).toBe(JEE_MAIN_PHYSICS);
    expect(patternFor('neet-physics', chapters)).toBe(NEET_PHYSICS);
    expect(patternFor('chapter:phy12-99', chapters)).toEqual(chapterTestPattern('phy12-99', 'Demo chapter (test only)'));
    expect(patternFor('chapter:phy12-42', chapters)).toBeNull();
    expect(patternFor('drill:phy12-99', chapters)).toBeNull();
  });

  it('offers sectionals by target: JEE, NEET, both, and both as entrance practice for a board-only learner', () => {
    expect(sectionalsFor('board-jee')).toEqual({ heading: 'Sectional tests', patterns: [JEE_MAIN_PHYSICS] });
    expect(sectionalsFor('board-neet')).toEqual({ heading: 'Sectional tests', patterns: [NEET_PHYSICS] });
    expect(sectionalsFor('board-all')).toEqual({ heading: 'Sectional tests', patterns: [JEE_MAIN_PHYSICS, NEET_PHYSICS] });
    expect(sectionalsFor('board')).toEqual({ heading: 'Entrance practice', patterns: [JEE_MAIN_PHYSICS, NEET_PHYSICS] });
  });

  it('says the marking in plain words, with a true minus sign', () => {
    expect(markingShort(JEE_MAIN_PHYSICS)).toBe('+4 right, −1 wrong');
    expect(markingLines(NEET_PHYSICS)).toEqual(['+4 for a right answer, −1 for a wrong one.']);
    expect(markingLines(JEE_MAIN_PHYSICS)).toEqual(['Section A: +4 for a right answer, −1 for a wrong one.', 'Section B: +4 for a right answer, −1 for a wrong one.']);
    const chapter = markingLines(chapterTestPattern('phy12-99', 'Demo'));
    expect(chapter[0]).toBe('+4 for a right answer, −1 for a wrong choice, and nothing lost for a wrong typed answer.');
    expect(chapter[1]).toMatch(/one or more options/i);
  });

  it('gives one question\'s marks by its kind and section', () => {
    const [a, b] = JEE_MAIN_PHYSICS.sections;
    expect(questionMarks(a!, 'mcq')).toBe('+4 right, −1 wrong');
    expect(questionMarks(b!, 'integer')).toBe('+4 right, −1 wrong');
    const chapter = chapterTestPattern('phy12-99', 'Demo').sections[0]!;
    expect(questionMarks(chapter, 'numeric')).toBe('+4 right, nothing lost if wrong');
    expect(questionMarks(chapter, 'multi')).toBe('+4 exactly right, +1 for each right option, −2 if any wrong option is ticked');
  });

  it('writes times as a clock and as words', () => {
    expect(clockText(0)).toBe('0:00');
    expect(clockText(65_400)).toBe('1:06');
    expect(clockText(3_600_000)).toBe('1:00:00');
    expect(durationText(60 * 60_000)).toBe('60 min');
    expect(durationText(13 * 60_000 + 12_000)).toBe('13 min 12 s');
    expect(durationText(45_000)).toBe('45 s');
  });

  it('keeps one saved test per learner in localStorage, and reads its summary', () => {
    const a = { id: 'exam:neet-physics:1', patternId: 'neet-physics', items: [], current: 0, responses: {}, marked: [], visited: [], timeMs: {}, startedAt: 1, shownAt: 1, endsAt: 99, finishedAt: null } as Attempt;
    writeSaved('L1', a);
    expect(localStorage.getItem('centum:exam:L1')).not.toBeNull();
    expect(readSaved('L2')).toBeNull();
    expect(savedSummary(readSaved('L1')!)).toEqual({ examId: 'exam:neet-physics:1', patternId: 'neet-physics', endsAt: 99, finished: false, timeUp: false });
    expect(savedSummary('not json')).toBeNull();
    clearSaved('L1');
    expect(readSaved('L1')).toBeNull();
  });

  it('writes a test once per examId, however often it is asked to (double submit, auto-submit racing a manual one)', async () => {
    const store = await openStore({ forceMemory: true });
    const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
    const write = async (events: Parameters<typeof store.appendEvents>[0]) => (await store.appendEvents(events), true);
    const events = [
      { type: 'exam_result' as const, payload: { examId: 'exam:x:1', patternId: 'x', title: 'X', startedAt: 1, finishedAt: 2, score: 4, maxScore: 4, budgetMs: 1, rows: [] } },
    ];
    const results = await Promise.all([writeExamOnce(store, write, learner.id, events), writeExamOnce(store, write, learner.id, events)]);
    expect(results.sort()).toEqual(['already', 'written']);
    expect(await writeExamOnce(store, write, learner.id, events)).toBe('already');
    const stored = (await store.eventsFor(learner.id)).filter((e) => e.type === 'exam_result');
    expect(stored).toHaveLength(1);
    expect(stored[0]!.learnerId).toBe(learner.id);
  });

  it('reports a failed write, and a later try writes it', async () => {
    const store = await openStore({ forceMemory: true });
    const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
    const events = [{ type: 'exam_result' as const, payload: { examId: 'exam:x:2', patternId: 'x', title: 'X', startedAt: 1, finishedAt: 2, score: 0, maxScore: 4, budgetMs: 1, rows: [] } }];
    expect(await writeExamOnce(store, async () => false, learner.id, events)).toBe('failed');
    expect(await writeExamOnce(store, async (e) => (await store.appendEvents(e), true), learner.id, events)).toBe('written');
  });
});
