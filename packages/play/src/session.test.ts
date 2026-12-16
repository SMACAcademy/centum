import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Question, Response } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { planSession } from '@centum/learning';
import { beforeAll, describe, expect, it } from 'vitest';
import { advanceCards, startCardsRun } from './cards';
import { eventsForAttempt, eventsForCardReview, eventsForCompletion, eventsForReading, eventsForStart } from './events';
import { createSession, reduce, sameAsRetry, starsFor, summary } from './session';

let pack: Awaited<ReturnType<(typeof FIXTURE_CHAPTERS)[number]['load']>>['pack'];
let templates: Template[];
beforeAll(async () => {
  ({ pack, templates } = await FIXTURE_CHAPTERS[0]!.load());
});

/** The right response for any question kind. */
function right(q: Question): Response {
  switch (q.kind) {
    case 'mcq':
      return { kind: 'mcq', option: q.answer };
    case 'ar':
      return { kind: 'ar', option: q.answer };
    case 'numeric':
      return { kind: 'numeric', text: q.display };
    case 'order':
      return { kind: 'order', ids: q.answer };
    case 'long':
      return { kind: 'long', ticked: q.model.map((_, i) => i) };
    case 'integer':
      return { kind: 'integer', text: String(q.answer) };
    case 'statements':
      return { kind: 'statements', option: q.answer };
    case 'match':
      return { kind: 'match', option: q.answer };
    case 'multi':
      return { kind: 'multi', options: q.answer };
  }
}

// Ladder positions in the demo chapter: 5 is easy practice, 6 the timed challenge.
const plan = (n: number, attempt = 1) => planSession(pack, templates, pack.ladder[n - 1]!, 'L', attempt);

describe('starsFor', () => {
  it('3 at 100%, 2 at 85% or more, 1 at the pass mark, 0 below', () => {
    expect(starsFor(10, 10, 0.7)).toBe(3);
    expect(starsFor(9, 10, 0.7)).toBe(2);
    expect(starsFor(7, 10, 0.7)).toBe(1);
    expect(starsFor(6, 10, 0.7)).toBe(0);
  });
});

describe('session', () => {
  it('answering every question right gives full marks and 3 stars', () => {
    let s = createSession(plan(5), true, 0);
    for (const q of s.plan.questions) {
      s = reduce(s, { type: 'answer', response: right(q), now: 1 });
      s = reduce(s, { type: 'next', now: 2 });
    }
    expect(s.phase).toBe('done');
    expect(summary(s)).toMatchObject({ score: 4, max: 4, passed: true, stars: 3 });
  });

  it('hints count unless the level has hints open', () => {
    let s = createSession(plan(5), true, 0);
    s = reduce(s, { type: 'hint', now: 1 });
    s = reduce(s, { type: 'answer', response: right(s.plan.questions[0]!), now: 2 });
    expect(s.attempts[0]?.hintsUsed).toBe(1);
    let open = createSession({ ...plan(5), hintsOpen: true }, true, 0);
    open = reduce(open, { type: 'hint', now: 1 });
    open = reduce(open, { type: 'answer', response: right(open.plan.questions[0]!), now: 2 });
    expect(open.attempts[0]?.hintsUsed).toBe(0);
  });

  it('a challenge countdown times out, pauses and resumes', () => {
    let s = createSession(plan(6), true, 0);
    expect(s.timer?.remainingMs).toBe(20_000);
    s = reduce(s, { type: 'pause', now: 5_000 });
    s = reduce(s, { type: 'tick', now: 60_000 });
    expect(s.attempts).toHaveLength(0);
    s = reduce(s, { type: 'resume', now: 60_000 });
    s = reduce(s, { type: 'tick', now: 80_000 });
    expect(s.attempts[0]?.response).toEqual({ kind: 'timeout' });
    expect(s.attempts[0]?.result.correct).toBe(false);
  });

  it('a resumed challenge continues its saved countdown instead of starting it again (backlog 1B)', () => {
    const s = createSession(plan(6), true, 0, [], { timerRemainingMs: 7_500 });
    expect(s.timer).toEqual({ remainingMs: 7_500, running: true, lastAt: 0 });
    // Never more than the full time, never less than nothing.
    expect(createSession(plan(6), true, 0, [], { timerRemainingMs: 99_000 }).timer?.remainingMs).toBe(20_000);
    expect(createSession(plan(6), true, 0, [], { timerRemainingMs: -5 }).timer?.remainingMs).toBe(0);
    expect(createSession(plan(6), false, 0, [], { timerRemainingMs: 7_500 }).timer).toBeNull();
  });

  it('no countdown when the timer setting is off', () => {
    expect(createSession(plan(6), false, 0).timer).toBeNull();
  });

  it('an unreadable numeric answer leaves the question unanswered', () => {
    let s = createSession(plan(6), false, 0);
    s = reduce(s, { type: 'answer', response: { kind: 'numeric', text: '3,6' }, now: 1 });
    expect(s.attempts).toHaveLength(0);
    expect(s.phase).toBe('answering');
    expect(s.unreadable).toBe(true);
  });

  it('a resumed session starts at the next unanswered question', () => {
    const p = plan(5);
    let first = createSession(p, false, 0);
    for (const q of p.questions.slice(0, 2)) {
      first = reduce(first, { type: 'answer', response: right(q), now: 1 });
      first = reduce(first, { type: 'next', now: 1 });
    }
    const resumed = createSession(p, false, 10, first.attempts);
    expect(resumed.index).toBe(2);
    expect(resumed.attempts).toHaveLength(2);
  });

  it('try a similar question is never scored', () => {
    let s = createSession(plan(5), false, 0);
    s = reduce(s, { type: 'answer', response: right(s.plan.questions[0]!), now: 1 });
    const other = plan(5, 9).questions.find((q) => q.kind === 'mcq')!;
    s = reduce(s, { type: 'try_similar', question: other, now: 2 });
    s = reduce(s, { type: 'practice_answer', response: right(other), now: 3 });
    expect(s.practice?.result?.correct).toBe(true);
    expect(s.attempts).toHaveLength(1);
  });
});

describe('events', () => {
  it('start, attempt and completion produce exactly the right events and XP', () => {
    const p = plan(5);
    expect(eventsForStart(p, 'L', 5).map((e) => e.type)).toEqual(['session_started']);
    let s = createSession(p, false, 0);
    s = reduce(s, { type: 'answer', response: right(p.questions[0]!), now: 1 });
    const attempt = eventsForAttempt(s, 'L', 0, { fixesMistake: true, firstTry: true });
    expect(attempt.map((e) => [e.type, e.payload.amount ?? null])).toEqual([
      ['attempt', null],
      ['xp', 15],
      ['xp', 14],
    ]);
    for (const q of p.questions.slice(1)) {
      s = reduce(s, { type: 'next', now: 2 });
      s = reduce(s, { type: 'answer', response: right(q), now: 3 });
    }
    s = reduce(s, { type: 'next', now: 4 });
    expect(eventsForCompletion(s, 'L', false, 5).map((e) => [e.type, e.payload.amount ?? e.payload.passed])).toEqual([
      ['level_result', true],
      ['xp', 50],
    ]);
    expect(eventsForCompletion(s, 'L', true, 5).map((e) => e.type)).toEqual(['level_result']);
  });

  it('a passed challenge pays 80 and a wrong answer pays nothing', () => {
    let s = createSession(plan(6), false, 0);
    for (const q of s.plan.questions) {
      s = reduce(s, { type: 'answer', response: right(q), now: 1 });
      s = reduce(s, { type: 'next', now: 1 });
    }
    expect(eventsForCompletion(s, 'L', false, 2).find((e) => e.type === 'xp')?.payload.amount).toBe(80);
    let w = createSession(plan(6), false, 0);
    w = reduce(w, { type: 'answer', response: { kind: 'numeric', text: '1' }, now: 1 });
    expect(eventsForAttempt(w, 'L', 0, { fixesMistake: false, firstTry: true }).map((e) => e.type)).toEqual(['attempt']);
  });

  it('reading a lesson and reviewing a card produce their events', () => {
    expect(eventsForReading('phy12-99.L01', 'phy12-99', 'L', 5, false).map((e) => e.type)).toEqual(['level_result', 'xp']);
    // A reading level already passed has nothing new to record: no second level_result (a reload) and no XP.
    expect(eventsForReading('phy12-99.L01', 'phy12-99', 'L', 5, true)).toEqual([]);
    const review = eventsForCardReview('c1', 'phy12-99', 'good', { step: 0, ease: 2.3, interval: 1, due: 9, lapses: 0 }, 'L', 5);
    expect(review.map((e) => [e.type, e.payload.amount ?? e.payload.grade])).toEqual([
      ['card_review', 'good'],
      ['xp', 2],
    ]);
    const repeat = eventsForCardReview('c1', 'phy12-99', 'again', { step: 0, ease: 2.1, interval: 0, due: 9, lapses: 1 }, 'L', 6, { xp: false });
    expect(repeat.map((e) => e.type)).toEqual(['card_review']);
  });
});

describe('cards run', () => {
  it('again puts the card back at the end; the run ends when every card is known once', () => {
    let run = startCardsRun(['a', 'b']);
    expect(run.queue).toEqual(['a', 'b']);
    run = advanceCards(run, 'again');
    expect(run.queue).toEqual(['b', 'a']);
    run = advanceCards(run, 'good');
    run = advanceCards(run, 'easy');
    expect(run.done).toBe(true);
  });
});

describe('review fixes: asking instead of counting', () => {
  it('an answer missing its unit keeps the question open and carries what to ask', () => {
    const q = { ...plan(6).questions[0]!, unitChoices: ['m/s', 'km/h'] } as Question;
    let s = createSession({ ...plan(6), questions: [q] }, false, 0);
    s = reduce(s, { type: 'answer', response: { kind: 'numeric', text: '20', unit: '' }, now: 1 });
    expect(s.attempts).toHaveLength(0);
    expect(s.ask).toBe('Choose a unit for your answer.');
  });
});

describe('one more try on early levels (Phase A W3 Task 2, Ruling 4)', () => {
  /** A one-question plan on the demo chapter's recognition level (4), or on a level of another kind. */
  const single = (q: Question, levelKind?: ReturnType<typeof plan>['levelKind']) => {
    const p = { ...plan(4), questions: [q] };
    return levelKind ? { ...p, levelKind } : p;
  };
  const slope = () => pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
  const wrongSlope: Response = { kind: 'mcq', option: 'a' };

  it('a wrong first MCQ answer on a recognition level asks again and records nothing yet', () => {
    let s = createSession(single(slope()), false, 0);
    s = reduce(s, { type: 'answer', response: wrongSlope, now: 1 });
    expect(s.phase).toBe('answering');
    expect(s.attempts).toHaveLength(0);
    expect(s.retry?.correct).toBe(false);
    expect(s.retry?.feedback?.mistake).toBe('Read the height of the line');
  });

  it('the final answer is recorded once: correct is its result, and the retry counts as one hint', () => {
    let s = createSession(single(slope()), false, 0);
    s = reduce(s, { type: 'answer', response: wrongSlope, now: 1 });
    s = reduce(s, { type: 'answer', response: right(slope()), now: 2 });
    expect(s.phase).toBe('feedback');
    expect(s.attempts).toHaveLength(1);
    expect(s.attempts[0]).toMatchObject({ result: { correct: true }, hintsUsed: 1, retried: true });
    expect(s.retry).toBeNull();
  });

  it('a second wrong answer is recorded as wrong; there is no third try', () => {
    let s = createSession(single(slope()), false, 0);
    s = reduce(s, { type: 'answer', response: wrongSlope, now: 1 });
    s = reduce(s, { type: 'answer', response: { kind: 'mcq', option: 'd' }, now: 2 });
    expect(s.phase).toBe('feedback');
    expect(s.attempts).toHaveLength(1);
    expect(s.attempts[0]?.result.correct).toBe(false);
  });

  it('sending the same wrong answer again does not use up the retry (a double tap or a held Enter; review Important 2)', () => {
    let s = createSession(single(slope()), false, 0);
    s = reduce(s, { type: 'answer', response: wrongSlope, now: 1 });
    const again = reduce(s, { type: 'answer', response: { ...wrongSlope }, now: 2 });
    expect(again.phase).toBe('answering');
    expect(again.attempts).toHaveLength(0);
    expect(sameAsRetry(again, { ...wrongSlope })).toBe(true);
    expect(sameAsRetry(again, { kind: 'mcq', option: 'd' })).toBe(false);
  });

  it('easy and guided levels retry too; medium, challenge and mixed levels do not', () => {
    for (const kind of ['easy', 'guided'] as const) {
      expect(reduce(createSession(single(slope(), kind), false, 0), { type: 'answer', response: wrongSlope, now: 1 }).phase).toBe('answering');
    }
    for (const kind of ['medium', 'challenge', 'mixed'] as const) {
      expect(reduce(createSession(single(slope(), kind), false, 0), { type: 'answer', response: wrongSlope, now: 1 }).phase).toBe('feedback');
    }
  });

  it('only MCQ, AR and numeric questions retry; ordering and long answers do not', () => {
    const order = pack.handwritten.find((q) => q.id === 'hw:phy12-99:02')!;
    const wrongOrder = reduce(createSession(single(order), false, 0), { type: 'answer', response: { kind: 'order', ids: ['answer', 'formula', 'substitute'] }, now: 1 });
    expect(wrongOrder.phase).toBe('feedback');
    const numeric = plan(6).questions[0]!;
    const wrongNumber = reduce(createSession(single(numeric), false, 0), { type: 'answer', response: { kind: 'numeric', text: '1' }, now: 1 });
    expect(wrongNumber.phase).toBe('answering');
    const ar = pack.handwritten.find((q) => q.id === 'hw:phy12-99:01')!;
    expect(reduce(createSession(single(ar), false, 0), { type: 'answer', response: { kind: 'ar', option: 'B' }, now: 1 }).phase).toBe('answering');
  });

  it('a right first answer is recorded at once, with no retry', () => {
    const s = reduce(createSession(single(slope()), false, 0), { type: 'answer', response: right(slope()), now: 1 });
    expect(s.attempts[0]).toMatchObject({ hintsUsed: 0 });
    expect(s.attempts[0]?.retried).toBeFalsy();
  });

  it('a retried attempt earns no first-try bonus; with hints too, XP is never negative (Review Focus 3)', () => {
    let s = createSession(single(slope()), false, 0);
    s = reduce(s, { type: 'answer', response: wrongSlope, now: 1 });
    s = reduce(s, { type: 'answer', response: right(slope()), now: 2 });
    const amount = (x: typeof s) => eventsForAttempt(x, 'L', 0, { fixesMistake: false, firstTry: true }).find((e) => e.type === 'xp')?.payload.amount ?? 0;
    expect(amount(s)).toBe(10);
    let hinted = createSession(single(slope()), false, 0);
    hinted = reduce(hinted, { type: 'hint', now: 1 });
    hinted = reduce(hinted, { type: 'answer', response: wrongSlope, now: 2 });
    hinted = reduce(hinted, { type: 'answer', response: right(slope()), now: 3 });
    expect(hinted.attempts[0]?.hintsUsed).toBe(2);
    expect(amount(hinted)).toBe(8);
    let lost = createSession(single(slope()), false, 0);
    lost = reduce(lost, { type: 'hint', now: 1 });
    lost = reduce(lost, { type: 'answer', response: wrongSlope, now: 2 });
    lost = reduce(lost, { type: 'answer', response: { kind: 'mcq', option: 'd' }, now: 3 });
    expect(eventsForAttempt(lost, 'L', 0, { fixesMistake: false, firstTry: true }).map((e) => e.type)).toEqual(['attempt']);
  });
});

describe('the new kinds in a session (Phase B W2 Task 2)', () => {
  const single = (q: Question, levelKind: ReturnType<typeof plan>['levelKind'] = 'recognition') => ({ ...plan(4), questions: [q], levelKind });
  const hw = (n: number) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${String(n).padStart(2, '0')}`)!;

  it('integer, statements and match answers retry once on early levels; multi-correct answers do not', () => {
    const first = (q: Question, response: Response) => reduce(createSession(single(q), false, 0), { type: 'answer', response, now: 1 });
    expect(first(hw(6), { kind: 'integer', text: '4500' }).phase).toBe('answering');
    expect(first(hw(7), { kind: 'statements', option: 'A' }).phase).toBe('answering');
    expect(first(hw(8), { kind: 'match', option: 'b' }).phase).toBe('answering');
    expect(first(hw(9), { kind: 'multi', options: ['b'] }).phase).toBe('feedback');
  });

  it('an integer answer that is not a whole number is asked again, not counted', () => {
    const s = reduce(createSession(single(hw(6), 'medium'), false, 0), { type: 'answer', response: { kind: 'integer', text: '5.5' }, now: 1 });
    expect(s.attempts).toHaveLength(0);
    expect(s.unreadable).toBe(true);
    expect(s.ask).toMatch(/whole number/i);
  });

  it('the summary counts a multi-correct question out of its number of correct options', () => {
    let s = createSession({ ...single(hw(9), 'medium'), questions: [hw(9), hw(6)] }, false, 0);
    s = reduce(s, { type: 'answer', response: { kind: 'multi', options: ['a', 'c'] }, now: 1 });
    s = reduce(s, { type: 'next', now: 2 });
    s = reduce(s, { type: 'answer', response: right(hw(6)), now: 3 });
    expect(summary(s)).toMatchObject({ score: 2 + 4, max: 3 + 4 });
  });

  it('every new kind has a challenge countdown', () => {
    for (const n of [6, 7, 8, 9]) expect(createSession(single(hw(n), 'challenge'), true, 0).timer?.remainingMs, String(n)).toBeGreaterThan(0);
  });
});
