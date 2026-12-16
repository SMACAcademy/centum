import type { StoredEvent } from '@centum/progress-store';
import { describe, expect, it, vi } from 'vitest';
import { LEARNING_CONFIG } from './config';
import { applyAttempt, decay, masteryLabel } from './mastery';
import { deriveMistakes } from './mistakes';
import { chapterPrefixFor, deriveProgress } from './progress';
import { nextReview } from './srs';
import { addDays, deriveStreak } from './streak';
import { cardXpDue, xpForAttempt } from './xp';

const DAY = 86_400_000;
let uid = 0;
function ev(type: StoredEvent['type'], at: number, payload: Record<string, unknown>, learnerId = 'L'): StoredEvent {
  uid += 1;
  return { type, at, payload, learnerId, uid: String(uid).padStart(8, '0') };
}
function attempt(at: number, o: { sessionId: string; questionId?: string; templateId?: string | null; chapterId?: string; conceptId?: string; correct: boolean; difficulty?: string; hints?: number }) {
  return ev('attempt', at, {
    sessionId: o.sessionId,
    levelId: `${o.chapterId ?? 'phy12-99'}.L03`,
    chapterId: o.chapterId ?? 'phy12-99',
    questionId: o.questionId ?? 'q1',
    templateId: o.templateId ?? null,
    conceptId: o.conceptId ?? 'speed',
    kind: 'mcq',
    difficulty: o.difficulty ?? 'medium',
    response: { kind: 'mcq', option: 'a' },
    result: { correct: o.correct, score: o.correct ? 1 : 0, maxScore: 1 },
    hintsUsed: o.hints ?? 0,
    ms: 1000,
  });
}

describe('srs', () => {
  const now = Date.UTC(2026, 10, 28);
  it('good repeatedly gives 1, 3, 7, 14, 30, 60 days and then stays at 60', () => {
    let s = nextReview(undefined, 'good', now);
    const intervals = [s.interval];
    for (let i = 0; i < 6; i++) {
      s = nextReview(s, 'good', s.due);
      intervals.push(s.interval);
    }
    expect(intervals).toEqual([1, 3, 7, 14, 30, 60, 60]);
  });

  it('again makes the card due now with step 0', () => {
    const s = nextReview(nextReview(undefined, 'good', now), 'again', now + DAY);
    expect(s).toMatchObject({ step: 0, interval: 0, due: now + DAY });
  });

  it('a lapse at step 4 steps back to 2', () => {
    let s = nextReview(undefined, 'good', now);
    for (let i = 0; i < 4; i++) s = nextReview(s, 'good', s.due);
    expect(s.step).toBe(4);
    const lapsed = nextReview(s, 'again', s.due);
    expect(lapsed.step).toBe(2);
    expect(lapsed.due).toBe(s.due);
    expect(lapsed.lapses).toBe(1);
  });

  it('hard uses an ease of 1 for the interval', () => {
    const s = nextReview(nextReview(undefined, 'good', now), 'hard', now + DAY);
    expect(s.interval).toBe(3);
  });

  it('a lapse followed by Good restarts small: 1 day, not 3 (backlog 1B)', () => {
    const learnt = nextReview(nextReview(undefined, 'good', now), 'good', now + DAY);
    expect(learnt.interval).toBe(3);
    const lapsed = nextReview(learnt, 'again', learnt.due);
    const relearnt = nextReview(lapsed, 'good', learnt.due);
    expect(relearnt.interval).toBe(1);
    expect(relearnt.step).toBe(0);
  });

  it('after a lapse of a mature card, the next pass lands on the stepped-back rung', () => {
    let s = nextReview(undefined, 'good', now);
    for (let i = 0; i < 4; i++) s = nextReview(s, 'good', s.due);
    const relearnt = nextReview(nextReview(s, 'again', s.due), 'good', s.due);
    expect(relearnt.step).toBe(2);
  });

  it('an early review of a card that is not due leaves its schedule as it was', () => {
    const s = nextReview(nextReview(undefined, 'good', now), 'good', now + DAY);
    expect(nextReview(s, 'good', s.due - DAY)).toEqual(s);
    expect(nextReview(s, 'easy', s.due - DAY)).toEqual(s);
    expect(nextReview(s, 'hard', s.due - 1)).toEqual(s);
    // Forgetting is still a lapse, due or not.
    expect(nextReview(s, 'again', s.due - DAY).interval).toBe(0);
  });

  it('keeps ease inside [1.4, 2.8]', () => {
    let s = nextReview(undefined, 'easy', now);
    for (let i = 0; i < 20; i++) s = nextReview(s, 'easy', s.due);
    expect(s.ease).toBeLessThanOrEqual(2.8);
    let t = nextReview(undefined, 'good', now);
    for (let i = 0; i < 20; i++) t = nextReview(t, 'again', t.due);
    expect(t.ease).toBeGreaterThanOrEqual(1.4);
  });
});

describe('mastery', () => {
  it('follows the gain, hint and penalty rules', () => {
    expect(applyAttempt(0, { credit: 1, difficulty: 'medium', hintsUsed: 0 })).toBe(12);
    expect(applyAttempt(50, { credit: 0, difficulty: 'medium', hintsUsed: 0 })).toBe(40);
    expect(applyAttempt(0, { credit: 1, difficulty: 'medium', hintsUsed: 2 })).toBe(6);
  });

  it('fades after 14 days with a floor of 60% of the value', () => {
    expect(decay(80, 30)).toBe(64);
    expect(decay(80, 200)).toBe(48);
    expect(decay(80, 10)).toBe(80);
  });

  it('labels change at 40, 70 and 90; no attempts is Not started', () => {
    expect(masteryLabel(39, 3)).toBe('Learning');
    expect(masteryLabel(40, 3)).toBe('Familiar');
    expect(masteryLabel(70, 3)).toBe('Proficient');
    expect(masteryLabel(90, 3)).toBe('Mastered');
    expect(masteryLabel(0, 0)).toBe('Not started');
  });
});

describe('xp', () => {
  it('pays for correct answers, first tries, and charges for hints', () => {
    expect(xpForAttempt(true, 0, true)).toBe(15);
    expect(xpForAttempt(true, 2, false)).toBe(8);
    expect(xpForAttempt(false, 3, true)).toBe(0);
  });

  it('the first hint is free; each later hint costs xp.hint; never below 0 (Phase A Ruling 5)', () => {
    const hint = LEARNING_CONFIG.xp.hint;
    expect(xpForAttempt(true, 1, false)).toBe(xpForAttempt(true, 0, false));
    expect(xpForAttempt(true, 1, true)).toBe(xpForAttempt(true, 0, true));
    expect(xpForAttempt(true, 2, false)).toBe(xpForAttempt(true, 0, false) + hint);
    expect(xpForAttempt(true, 3, false)).toBe(xpForAttempt(true, 0, false) + 2 * hint);
    expect(xpForAttempt(true, 50, true)).toBe(0);
    expect(xpForAttempt(false, 1, false)).toBe(0);
    expect(xpForAttempt(false, 4, false)).toBe(0);
  });

  it('pays card XP once per card per day, so grading Again over and over earns nothing more (backlog 1B)', () => {
    const at = Date.UTC(2026, 10, 28, 6);
    const review = (cardId: string, when: number) => ev('card_review', when, { cardId, chapterId: 'phy12-99', grade: 'again' });
    expect(cardXpDue([], 'c1', at, 'UTC')).toBe(true);
    const log = [review('c1', at)];
    expect(cardXpDue(log, 'c1', at + 60_000, 'UTC')).toBe(false);
    expect(cardXpDue(log, 'c2', at + 60_000, 'UTC')).toBe(true);
    expect(cardXpDue(log, 'c1', at + DAY, 'UTC')).toBe(true);
  });
});

describe('deriveProgress', () => {
  const now = Date.UTC(2026, 10, 28, 12);
  it('sums XP in total and for today', () => {
    const p = deriveProgress([ev('xp', now - DAY, { amount: 10, reason: 'answer' }), ev('xp', now, { amount: 15, reason: 'answer' })], now, { tz: 'UTC' });
    expect(p.xpTotal).toBe(25);
    expect(p.xpToday).toBe(15);
  });

  it('takes level best score, stars and passed from level_result', () => {
    const p = deriveProgress(
      [
        ev('level_result', now, { sessionId: 's1', levelId: 'phy12-99.L03', chapterId: 'phy12-99', score: 2, max: 4, passed: false, stars: 0, questionIds: [] }),
        ev('level_result', now, { sessionId: 's2', levelId: 'phy12-99.L03', chapterId: 'phy12-99', score: 4, max: 4, passed: true, stars: 3, questionIds: [] }),
      ],
      now,
    );
    expect(p.levels['phy12-99.L03']).toMatchObject({ bestScore: 4, max: 4, stars: 3, passed: true, attempts: 2 });
  });

  it('raises concept mastery only from attempts, never from reading', () => {
    const reading = deriveProgress([ev('session_started', now, { sessionId: 's', levelId: 'phy12-99.L01', chapterId: 'phy12-99', seed: 's', questionIds: [] })], now);
    expect(reading.concepts['phy12-99:speed']).toBeUndefined();
    const answered = deriveProgress([attempt(now, { sessionId: 's', correct: true })], now);
    expect(answered.concepts['phy12-99:speed']).toMatchObject({ value: 12, attempts: 1 });
  });

  it('reports an open session until it has a result or is abandoned', () => {
    const start = ev('session_started', now, { sessionId: 's9', levelId: 'phy12-99.L03', chapterId: 'phy12-99', seed: 's9', questionIds: ['q1', 'q2'] });
    const open = deriveProgress([start, attempt(now, { sessionId: 's9', correct: true })], now);
    expect(open.openSession).toEqual({ sessionId: 's9', levelId: 'phy12-99.L03', questionIds: ['q1', 'q2'], answered: 1 });
    const closed = deriveProgress([start, ev('session_abandoned', now, { sessionId: 's9' })], now);
    expect(closed.openSession).toBeNull();
  });

  it('a chapter prefix limits everything except XP and streak', () => {
    const p = deriveProgress([attempt(now, { sessionId: 's', chapterId: 'phy11-03', correct: true }), ev('xp', now, { amount: 10, reason: 'answer' })], now, { chapterPrefix: 'phy12-' });
    expect(Object.keys(p.concepts)).toEqual([]);
    expect(p.xpTotal).toBe(10);
  });

  it('a day spent only on tests keeps the streak: the day each exam_result finished counts, with no XP', () => {
    const xp = (at: number) => ev('xp', at, { amount: 20, reason: 'answer' });
    // Two days of tests only; the second was submitted from Home the next morning, so its event is a day later.
    const test = (finishedAt: number, at = finishedAt) =>
      ev('exam_result', at, { examId: `exam:neet-physics:${finishedAt}`, patternId: 'neet-physics', title: 'NEET', startedAt: finishedAt - 60_000, finishedAt, score: 4, maxScore: 8, budgetMs: 60_000, rows: [] });
    const p = deriveProgress([xp(now - 3 * DAY), test(now - 2 * DAY), test(now - DAY, now), xp(now)], now, { tz: 'UTC' });
    expect(p.streak).toMatchObject({ current: 4, usedFreezeDays: [] });
    expect(p.xpTotal).toBe(40);
    expect(p.xpToday).toBe(20);
  });

  it('maps a learner to their chapter prefix', () => {
    expect(chapterPrefixFor({ subject: 'physics', classLevel: 'XII' })).toBe('phy12-');
    expect(chapterPrefixFor({ subject: 'maths', classLevel: 'XI' })).toBe('mat11-');
  });
});

describe('mistakes', () => {
  const t = Date.UTC(2026, 10, 28);
  it('a right answer in the same session leaves the mistake open', () => {
    const m = deriveMistakes([attempt(t, { sessionId: 's1', correct: false }), attempt(t + 1, { sessionId: 's1', correct: true })]);
    expect(m.mistakes.filter((x) => x.open)).toHaveLength(1);
    expect(m.corrected).toBe(0);
  });

  it('a right answer in a later session closes it and counts it', () => {
    const m = deriveMistakes([attempt(t, { sessionId: 's1', correct: false }), attempt(t + DAY, { sessionId: 's2', correct: true })]);
    expect(m.mistakes.filter((x) => x.open)).toHaveLength(0);
    expect(m.corrected).toBe(1);
  });

  it('mistake_tagged sets the tag', () => {
    const m = deriveMistakes([attempt(t, { sessionId: 's1', correct: false }), ev('mistake_tagged', t + 1, { sessionId: 's1', questionId: 'q1', tag: 'units' })]);
    expect(m.mistakes[0]?.tag).toBe('units');
  });
});

describe('streak', () => {
  const day = (d: string, xp = 10, answers = 1) => ({ day: d, xp, finishedLevel: false, answers });
  it('three counted days in a row is a 3-day streak', () => {
    expect(deriveStreak([day('2026-11-26'), day('2026-11-27'), day('2026-11-28')], '2026-11-28').current).toBe(3);
  });

  it('a missed day covered by a freeze keeps the streak', () => {
    const s = deriveStreak([day('2026-11-25'), day('2026-11-26'), day('2026-11-28')], '2026-11-28');
    expect(s.current).toBe(3);
    expect(s.usedFreezeDays).toEqual(['2026-11-27']);
  });

  it('a broken streak of 3+ days can be repaired within 3 days', () => {
    const s = deriveStreak([day('2026-11-20'), day('2026-11-21'), day('2026-11-22'), day('2026-11-28')], '2026-11-28');
    expect(s.repair).toMatchObject({ length: 3, needed: 15 });
    expect(addDays('2026-11-28', 2)).toBe('2026-11-30');
  });
});

describe('review fixes: performance', () => {
  it('derives progress for 5,000 events without building a date formatter per event', () => {
    const spy = vi.spyOn(Intl, 'DateTimeFormat');
    const now = Date.UTC(2026, 10, 28);
    const events = Array.from({ length: 5000 }, (_, i) => ev('xp', now - i * 60_000, { amount: 1, reason: 'answer' }));
    deriveProgress(events, now, { tz: 'UTC' });
    expect(spy.mock.calls.length).toBeLessThan(5);
    spy.mockRestore();
  });
});

describe('review fixes: mistakes clear by template', () => {
  const t = Date.UTC(2026, 10, 28);
  it('a generated mistake clears on a right answer to another seed of the same template in a later session', () => {
    const m = deriveMistakes([
      attempt(t, { sessionId: 's1', questionId: 'gen:T:1:5', templateId: 'T', correct: false }),
      attempt(t + DAY, { sessionId: 's2', questionId: 'gen:T:1:9', templateId: 'T', correct: true }),
    ]);
    expect(m.mistakes.filter((x) => x.open)).toHaveLength(0);
    expect(m.corrected).toBe(1);
  });

  it('a right answer to the new version of a changed template also clears it', () => {
    const m = deriveMistakes([
      attempt(t, { sessionId: 's1', questionId: 'gen:T:1:5', templateId: 'T', correct: false }),
      attempt(t + DAY, { sessionId: 's2', questionId: 'gen:T:2:7', templateId: 'T', correct: true }),
    ]);
    expect(m.corrected).toBe(1);
  });

  it('a dismissed mistake closes without counting as corrected', () => {
    const m = deriveMistakes([
      attempt(t, { sessionId: 's1', questionId: 'gen:Gone:1:5', templateId: 'Gone', correct: false }),
      ev('mistake_dismissed', t + 1, { key: 'Gone' }),
    ]);
    expect(m.mistakes.filter((x) => x.open)).toHaveLength(0);
    expect(m.corrected).toBe(0);
  });
});

describe('review fixes: open sessions per level', () => {
  it('keeps the open session of every level, not only the latest', () => {
    const now = Date.UTC(2026, 10, 28);
    const start = (sessionId: string, levelId: string, at: number) => ev('session_started', at, { sessionId, levelId, chapterId: 'phy12-99', seed: sessionId, questionIds: ['q1'] });
    const answer = (sessionId: string, at: number) => attempt(at, { sessionId, correct: true });
    const p = deriveProgress([start('S4', 'phy12-99.L04', now - 4), answer('S4', now - 3), start('S3b', 'phy12-99.L03', now - 2), answer('S3b', now - 1)], now);
    expect(p.openSession?.sessionId).toBe('S3b');
    expect(p.openSessions['phy12-99.L04']?.sessionId).toBe('S4');
    expect(p.openSessions['phy12-99.L03']?.sessionId).toBe('S3b');
  });

  it('Home’s open session skips a try with no answers (logs written by the version that started a try on opening a level)', () => {
    // Final review, re-graded Important 6: such tries made Home offer "Resume … You answered 0 of 4".
    const now = Date.UTC(2026, 10, 28);
    const start = (sessionId: string, levelId: string, at: number) => ev('session_started', at, { sessionId, levelId, chapterId: 'phy12-99', seed: sessionId, questionIds: ['q1'] });
    const p = deriveProgress([start('S4', 'phy12-99.L04', now - 3), attempt(now - 2, { sessionId: 'S4', correct: true }), start('S3', 'phy12-99.L03', now - 1)], now);
    expect(p.openSession?.sessionId).toBe('S4');
    const empty = deriveProgress([start('S3', 'phy12-99.L03', now - 1)], now);
    expect(empty.openSession).toBeNull();
    expect(empty.openSessions['phy12-99.L03']?.sessionId).toBe('S3');
  });
});
