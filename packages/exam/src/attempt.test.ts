import type { Response } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import type { ExamItem } from './assemble';
import { counts, expired, finishAttempt, goTo, isAnswered, paletteState, resumeAttempt, setResponse, startAttempt, toggleMark, unreadableAnswer } from './attempt';
import { JEE_MAIN_PHYSICS, type ExamPattern } from './patterns';
import { loose, mcq, numeric } from './test-fixtures';

const pattern: ExamPattern = { ...JEE_MAIN_PHYSICS, minutes: 10, sections: [{ ...JEE_MAIN_PHYSICS.sections[0]!, count: 4 }] };
const items: ExamItem[] = [
  { question: mcq('q1'), section: 'Section A' },
  { question: numeric({ id: 'q2' }), section: 'Section A' },
  { question: loose('q3', 'multi', { options: [], answer: ['a', 'b'], errors: [] }), section: 'Section A' },
  { question: mcq('q4'), section: 'Section A' },
];
const T0 = 1_000_000;
const pick = (option: 'a' | 'b' | 'c' | 'd'): Response => ({ kind: 'mcq', option });

describe('the attempt', () => {
  it('starts on the first question with an absolute deadline', () => {
    const a = startAttempt(pattern, items, T0);
    expect(a).toMatchObject({ patternId: pattern.id, current: 0, responses: {}, marked: [], visited: ['q1'], timeMs: {}, startedAt: T0, shownAt: T0, endsAt: T0 + 10 * 60_000, finishedAt: null });
    expect(a.id).toContain(pattern.id);
    expect(a.items).toBe(items);
  });

  it('a short paper gets its share of the time', () => {
    expect(startAttempt(JEE_MAIN_PHYSICS, items, T0).endsAt).toBe(T0 + 4 * ((60 * 60_000) / 25));
  });

  it('adds the time on the shown question at every move, and never changes the attempt it was given', () => {
    const a0 = startAttempt(pattern, items, T0);
    const a1 = goTo(a0, 2, T0 + 5_000);
    expect(a0.current).toBe(0);
    expect(a0.timeMs).toEqual({});
    expect(a1).toMatchObject({ current: 2, shownAt: T0 + 5_000, timeMs: { q1: 5_000 }, visited: ['q1', 'q3'] });
    const a2 = goTo(a1, 0, T0 + 8_000);
    const a3 = goTo(a2, 0, T0 + 9_500);
    expect(a3.timeMs).toEqual({ q1: 6_500, q3: 3_000 });
    expect(a3.visited).toEqual(['q1', 'q3']);
  });

  it('keeps the index inside the paper', () => {
    const a = startAttempt(pattern, items, T0);
    expect(goTo(a, 99, T0).current).toBe(3);
    expect(goTo(a, -4, T0).current).toBe(0);
  });

  it('adds no time after the deadline', () => {
    const a = startAttempt(pattern, items, T0);
    const late = goTo(a, 1, a.endsAt + 3_600_000);
    expect(late.timeMs.q1).toBe(10 * 60_000);
  });

  it('sets, replaces and clears a response; an empty one clears it', () => {
    let a = startAttempt(pattern, items, T0);
    a = setResponse(a, 'q1', pick('a'));
    a = setResponse(a, 'q1', pick('b'));
    expect(a.responses.q1).toEqual(pick('b'));
    expect(setResponse(a, 'q1', null).responses).toEqual({});
    a = setResponse(a, 'q2', { kind: 'numeric', text: '12' });
    expect(setResponse(a, 'q2', { kind: 'numeric', text: '   ' }).responses.q2).toBeUndefined();
    const multi = setResponse(a, 'q3', { kind: 'multi', options: ['a'] } as unknown as Response);
    expect(multi.responses.q3).toBeDefined();
    expect(setResponse(multi, 'q3', { kind: 'multi', options: [] } as unknown as Response).responses.q3).toBeUndefined();
    expect(setResponse(a, 'q1', { kind: 'skip' }).responses.q1).toBeUndefined();
  });

  it('marks and unmarks for review', () => {
    const a = toggleMark(startAttempt(pattern, items, T0), 'q2');
    expect(a.marked).toEqual(['q2']);
    expect(toggleMark(a, 'q2').marked).toEqual([]);
  });

  it('gives each question its palette state, and counts them', () => {
    let a = startAttempt(pattern, items, T0);
    a = goTo(a, 1, T0 + 1);
    a = setResponse(a, 'q1', pick('a'));
    a = toggleMark(a, 'q1');
    a = toggleMark(a, 'q2');
    a = goTo(a, 2, T0 + 2);
    a = setResponse(a, 'q3', { kind: 'multi', options: ['a'] } as unknown as Response);
    const state = (i: number) => paletteState(a, items[i]!.question);
    expect([state(0), state(1), state(2), state(3)]).toEqual(['answered-marked', 'marked', 'answered', 'not-visited']);
    a = toggleMark(a, 'q2');
    expect(paletteState(a, items[1]!.question)).toBe('not-answered');
    expect(counts(a)).toEqual({ answered: 2, notAnswered: 1, marked: 1, notVisited: 1 });
  });

  it('a response of another kind does not count as an answer', () => {
    const a = setResponse(startAttempt(pattern, items, T0), 'q1', { kind: 'numeric', text: '3' });
    expect(isAnswered(a, items[0]!.question)).toBe(false);
  });

  it('an answer the marker cannot read is not answered, and says what to ask: integer 12.0 and 12 m, numeric 3,2', () => {
    const integer = loose('q5', 'integer', { answer: 12, unit: 'm', errors: [] });
    const paper: ExamItem[] = [...items, { question: integer, section: 'Section A' }];
    let a = startAttempt(pattern, paper, T0);
    for (const text of ['12.0', '12 m']) {
      a = setResponse(a, 'q5', { kind: 'integer', text } as unknown as Response);
      expect(isAnswered(a, integer)).toBe(false);
      expect(paletteState(a, integer)).toBe('not-visited');
      expect(unreadableAnswer(a, integer)).toEqual({ ask: 'Type a whole number, such as 12.' });
    }
    a = goTo(a, 1, T0 + 1);
    a = setResponse(a, 'q2', { kind: 'numeric', text: '3,2' });
    expect(isAnswered(a, items[1]!.question)).toBe(false);
    expect(paletteState(a, items[1]!.question)).toBe('not-answered');
    expect(unreadableAnswer(a, items[1]!.question)).toEqual({ ask: null });
    expect(counts(a)).toEqual({ answered: 0, notAnswered: 2, marked: 0, notVisited: 3 });

    a = setResponse(a, 'q2', { kind: 'numeric', text: '3.2' });
    a = setResponse(a, 'q5', { kind: 'integer', text: '12' } as unknown as Response);
    expect(isAnswered(a, items[1]!.question)).toBe(true);
    expect(unreadableAnswer(a, items[1]!.question)).toBeNull();
    expect(unreadableAnswer(a, integer)).toBeNull();
    expect(unreadableAnswer(a, items[0]!.question)).toBeNull();
    expect(counts(a).answered).toBe(2);
  });

  it('finishes with the time added; after the deadline it stops at the deadline', () => {
    const a = goTo(startAttempt(pattern, items, T0), 1, T0 + 1_000);
    const done = finishAttempt(a, T0 + 4_000);
    expect(done.finishedAt).toBe(T0 + 4_000);
    expect(done.timeMs).toEqual({ q1: 1_000, q2: 3_000 });
    const late = finishAttempt(a, a.endsAt + 86_400_000);
    expect(late.finishedAt).toBe(a.endsAt);
    expect(late.timeMs.q2).toBe(a.endsAt - (T0 + 1_000));
  });

  it('a finished attempt does not change again', () => {
    const done = finishAttempt(startAttempt(pattern, items, T0), T0 + 4_000);
    expect(finishAttempt(done, T0 + 9_000)).toBe(done);
    expect(goTo(done, 2, T0 + 9_000)).toBe(done);
    expect(setResponse(done, 'q1', pick('a'))).toBe(done);
    expect(toggleMark(done, 'q1')).toBe(done);
  });

  it('resumed after the app was closed, charges the shown question only up to the last save, then restarts its clock; the deadline stays', () => {
    let a = goTo(startAttempt(pattern, items, T0), 1, T0 + 5_000);
    // Last saved 20 s after q2 was shown; reopened 3 minutes later.
    const back = resumeAttempt(a, T0 + 25_000, T0 + 205_000);
    expect(back.timeMs).toEqual({ q1: 5_000, q2: 20_000 });
    expect(back.shownAt).toBe(T0 + 205_000);
    expect(back.endsAt).toBe(a.endsAt);
    expect(back.current).toBe(1);
    // Moving on later charges only the time since reopening.
    expect(goTo(back, 2, T0 + 215_000).timeMs).toEqual({ q1: 5_000, q2: 30_000 });
    // After the deadline nothing more is charged, and finishing stops at the deadline.
    a = resumeAttempt(a, T0 + 25_000, a.endsAt + 60_000);
    expect(finishAttempt(a, a.endsAt + 60_000)).toMatchObject({ finishedAt: a.endsAt, timeMs: { q1: 5_000, q2: 20_000 } });
    // A save time before the question was shown (or none known) charges nothing more; a finished attempt is left alone.
    expect(resumeAttempt(goTo(startAttempt(pattern, items, T0), 1, T0 + 5_000), T0, T0 + 9_000).timeMs).toEqual({ q1: 5_000 });
    const done = finishAttempt(startAttempt(pattern, items, T0), T0 + 1_000);
    expect(resumeAttempt(done, T0 + 1_000, T0 + 99_000)).toBe(done);
  });

  it('is expired from the deadline on', () => {
    const a = startAttempt(pattern, items, T0);
    expect(expired(a, a.endsAt - 1)).toBe(false);
    expect(expired(a, a.endsAt)).toBe(true);
  });

  it('survives an empty paper', () => {
    const a = startAttempt(pattern, [], T0);
    expect(a.visited).toEqual([]);
    expect(goTo(a, 3, T0 + 5).current).toBe(0);
    // No questions, no time: it ends as it starts.
    expect(finishAttempt(a, T0 + 5).finishedAt).toBe(T0);
    expect(counts(a)).toEqual({ answered: 0, notAnswered: 0, marked: 0, notVisited: 0 });
  });
});
