import type { ArQuestion, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, NumericQuestion, OrderQuestion, QuestionBase, StatementsQuestion } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { mark, markInteger, markLong, markMatch, markMulti, markNumeric, markOrder, markStatements, maxScoreOf, toleranceFor } from './marking';

const base: Omit<QuestionBase, 'kind'> = {
  id: 'q',
  templateId: null,
  chapterId: 'phy12-99',
  conceptId: 'speed',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: ['cbse11'],
  marks: 1,
  prompt: 'P',
  conventions: [],
  hints: ['H'],
  working: [{ title: 'W', text: 'W' }],
  explanation: 'E',
};

const numeric = (over: Partial<NumericQuestion> = {}): NumericQuestion => ({
  ...base,
  kind: 'numeric',
  answer: 36,
  display: '36',
  unit: 'm/s',
  errors: [{ value: 0.028, mistake: 'Divided time by distance', why: 'Distance goes on top.', misconceptionId: 'speed-inverted' }],
  ...over,
});

const mcq: McqQuestion = {
  ...base,
  kind: 'mcq',
  options: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
    { id: 'c', text: 'C' },
    { id: 'd', text: 'D' },
  ],
  answer: 'b',
  errors: [{ value: 'a', mistake: 'Read the height', why: 'The slope is the speed.', misconceptionId: 'm1', key: true }],
};

const ar: ArQuestion = { ...base, kind: 'ar', assertion: 'A', reason: 'R', answer: 'A', errors: [{ value: 'B', mistake: 'Missed the link', why: 'R explains A.', misconceptionId: 'm2' }] };

const order: OrderQuestion = {
  ...base,
  kind: 'order',
  items: [
    { id: 'f', text: 'Formula' },
    { id: 's', text: 'Substitute' },
    { id: 'a', text: 'Answer' },
  ],
  answer: ['f', 's', 'a'],
  errors: [{ value: 'a', mistake: 'Answer before working', why: 'The answer comes last.', misconceptionId: 'm3' }],
};

const long: LongQuestion = { ...base, kind: 'long', marks: 5, model: [{ text: '1', marks: 2 }, { text: '2', marks: 2 }, { text: '3', marks: 1 }] };

describe('toleranceFor', () => {
  it('one in the last digit beats 1% for a short display', () => {
    expect(toleranceFor(numeric({ answer: 2.5, display: '2.5' }))).toBeCloseTo(0.1, 12);
  });
  it('1% beats one in the last digit for a large value', () => {
    expect(toleranceFor(numeric({ answer: 250, display: '250' }))).toBeCloseTo(2.5, 12);
  });
  it('reads the last digit of a display in scientific notation', () => {
    expect(toleranceFor(numeric({ answer: 3.2e-4, display: '3.2 × 10^-4' }))).toBeCloseTo(1e-5, 15);
  });
  it('an explicit absolute tolerance wins when larger', () => {
    expect(toleranceFor(numeric({ tolerance: { abs: 3 } }))).toBe(3);
  });
});

describe('markNumeric', () => {
  it('accepts a value within tolerance', () => {
    expect(markNumeric(numeric(), { kind: 'numeric', text: '36.2' })).toMatchObject({ correct: true, score: 1, maxScore: 1 });
  });

  it('marks a value outside tolerance wrong, naming the mistake whose value is close', () => {
    const r = markNumeric(numeric(), { kind: 'numeric', text: '0.028' });
    expect(r.correct).toBe(false);
    expect(r.feedback).toEqual({ mistake: 'Divided time by distance', why: 'Distance goes on top.', misconceptionId: 'speed-inverted' });
  });

  it('does not count text it cannot read', () => {
    expect(markNumeric(numeric(), { kind: 'numeric', text: '3,6' })).toEqual({ correct: false, score: 0, maxScore: 1, unreadable: true });
  });

  it('a correct value with the wrong unit is wrong when a unit must be chosen', () => {
    const r = markNumeric(numeric({ unitChoices: ['m/s', 'km/h'] }), { kind: 'numeric', text: '36', unit: 'km/h' });
    expect(r.correct).toBe(false);
    expect(r.feedback?.mistake).toBe('Wrong unit');
  });

  it('a typed unit counts as the chosen unit', () => {
    expect(markNumeric(numeric({ unitChoices: ['m/s', 'km/h'] }), { kind: 'numeric', text: '36 m/s' }).correct).toBe(true);
  });

  it.each(['36 m/s²', '36 m/s^2', '36 m/s2', '36 m / s^{2}'])('takes a typed unit however its power is written: %j', (text) => {
    expect(markNumeric(numeric({ unit: 'm/s²', unitChoices: ['m/s', 'm/s²'] }), { kind: 'numeric', text }).correct).toBe(true);
  });

  it('a typed unit that is another choice is a wrong unit; one that is no choice asks for a choice, and is not marked', () => {
    const q = numeric({ unit: 'm/s²', unitChoices: ['m/s', 'm/s²'] });
    expect(markNumeric(q, { kind: 'numeric', text: '36 m/s' }).feedback?.misconceptionId).toBe('unit');
    expect(markNumeric(q, { kind: 'numeric', text: '36 m s^-2' })).toMatchObject({ unreadable: true, ask: 'Choose a unit for your answer.' });
  });

  it('accepts more significant figures than asked but says to round', () => {
    const r = markNumeric(numeric({ sigFigs: 2 }), { kind: 'numeric', text: '36.00' });
    expect(r.correct).toBe(true);
    expect(r.feedback?.mistake).toBe('Round to 2 significant figures');
  });
});

describe('mark', () => {
  it('marks MCQ and assertion-reason answers and names the mistake', () => {
    expect(mark(mcq, { kind: 'mcq', option: 'b' })).toMatchObject({ correct: true, score: 1 });
    expect(mark(mcq, { kind: 'mcq', option: 'a' })).toMatchObject({ correct: false, score: 0, feedback: { mistake: 'Read the height', misconceptionId: 'm1' } });
    expect(mark(ar, { kind: 'ar', option: 'A' }).correct).toBe(true);
    expect(mark(ar, { kind: 'ar', option: 'B' }).feedback?.mistake).toBe('Missed the link');
  });

  it('a timeout, a skip or the wrong kind of response scores 0', () => {
    expect(mark(mcq, { kind: 'timeout' })).toMatchObject({ correct: false, score: 0, maxScore: 1 });
    expect(mark(mcq, { kind: 'skip' })).toMatchObject({ correct: false, score: 0 });
    expect(mark(mcq, { kind: 'ar', option: 'A' })).toMatchObject({ correct: false, score: 0 });
  });
});

describe('markOrder', () => {
  it('the exact order is correct and earns all marks', () => {
    expect(markOrder(order, { kind: 'order', ids: ['f', 's', 'a'] })).toMatchObject({ correct: true, score: 1 });
  });

  it('names a listed misplaced item', () => {
    const r = markOrder(order, { kind: 'order', ids: ['a', 'f', 's'] });
    expect(r).toMatchObject({ correct: false, score: 0 });
    expect(r.feedback?.mistake).toBe('Answer before working');
  });

  it('otherwise names the first step out of order', () => {
    expect(markOrder(order, { kind: 'order', ids: ['s', 'f', 'a'] }).feedback?.mistake).toBe('Step 1 is out of order');
  });
});

describe('markLong', () => {
  it('scores the ticked steps and passes at 60%', () => {
    expect(markLong(long, { kind: 'long', ticked: [0, 1] })).toMatchObject({ correct: true, score: 4, maxScore: 5 });
    expect(markLong(long, { kind: 'long', ticked: [0, 2] })).toMatchObject({ correct: true, score: 3 });
    expect(markLong(long, { kind: 'long', ticked: [2] })).toMatchObject({ correct: false, score: 1 });
  });

  it('ignores repeated or unknown step numbers', () => {
    expect(markLong(long, { kind: 'long', ticked: [0, 0, 9] }).score).toBe(2);
  });
});

describe('review fixes: tolerance from the display', () => {
  it('a display written with superscripts keeps a tight tolerance', () => {
    const q = numeric({ answer: 3.2e-4, display: '3.2 × 10⁻⁴', unit: 'A', errors: [] });
    expect(toleranceFor(q)).toBeCloseTo(1e-5, 15);
    expect(markNumeric(q, { kind: 'numeric', text: '0.05' }).correct).toBe(false);
    expect(markNumeric(q, { kind: 'numeric', text: '3.2e-4' }).correct).toBe(true);
  });

  it("names a mistake only when the answer is near that mistake's own value", () => {
    const q = numeric({ answer: 24, display: '24', errors: [{ value: 0.04, mistake: 'Divided time by distance', why: 'W', misconceptionId: 'm' }] });
    expect(markNumeric(q, { kind: 'numeric', text: '0.9' }).feedback).toBeUndefined();
    expect(markNumeric(q, { kind: 'numeric', text: '0.04' }).feedback?.mistake).toBe('Divided time by distance');
  });

  it('a correct value with no unit chosen asks for the unit instead of counting a mistake', () => {
    const r = markNumeric(numeric({ unitChoices: ['m/s', 'km/h'] }), { kind: 'numeric', text: '36', unit: '' });
    expect(r).toMatchObject({ correct: false, score: 0, unreadable: true });
  });
});

describe('the new kinds (Phase B W2 Task 2)', () => {
  const integer: IntegerQuestion = { ...base, kind: 'integer', marks: 4, answer: 12, unit: 'm/s', errors: [{ value: 6, mistake: 'Halved it', why: 'Nothing is shared.', misconceptionId: 'half' }, { value: -12, mistake: 'Lost the sign', why: 'W', misconceptionId: 'sign' }] };
  const statements: StatementsQuestion = { ...base, kind: 'statements', statements: ['I', 'II'], answer: 'C', errors: [{ value: 'A', mistake: 'Took II as true', why: 'II fails for unequal times.', misconceptionId: 'm4' }] };
  const match: MatchQuestion = {
    ...base,
    kind: 'match',
    listI: ['A', 'B', 'C', 'D'].map((id) => ({ id, text: id })),
    listII: ['1', '2', '3', '4'].map((id) => ({ id, text: id })),
    options: [
      { id: 'a', pairs: { A: '1', B: '2', C: '3', D: '4' } },
      { id: 'b', pairs: { A: '2', B: '1', C: '3', D: '4' } },
      { id: 'c', pairs: { A: '1', B: '2', C: '4', D: '3' } },
      { id: 'd', pairs: { A: '4', B: '3', C: '2', D: '1' } },
    ],
    answer: 'd',
    errors: [{ value: 'b', mistake: 'Swapped A and B', why: 'W', misconceptionId: 'm5' }],
  };
  const multi: MultiQuestion = {
    ...base,
    kind: 'multi',
    marks: 4,
    options: mcq.options,
    answer: ['a', 'c', 'd'],
    errors: [
      { value: 'b', mistake: 'Averaged the speeds', why: 'Time counts.', misconceptionId: 'm6' },
      { value: 'd', mistake: 'Missed that the average is lower', why: 'More time at the lower speed.', misconceptionId: 'm7' },
    ],
  };

  describe('markInteger', () => {
    it('is exact after trimming', () => {
      expect(markInteger(integer, { kind: 'integer', text: ' 12 ' })).toEqual({ correct: true, score: 4, maxScore: 4 });
      expect(markInteger(integer, { kind: 'integer', text: '+12' }).correct).toBe(true);
      expect(markInteger(integer, { kind: 'integer', text: '13' })).toMatchObject({ correct: false, score: 0, maxScore: 4 });
    });

    it('maps a listed wrong value to its mistake, with a typed minus sign of either kind', () => {
      expect(markInteger(integer, { kind: 'integer', text: '6' }).feedback).toEqual({ mistake: 'Halved it', why: 'Nothing is shared.', misconceptionId: 'half' });
      expect(markInteger(integer, { kind: 'integer', text: '−12' }).feedback?.mistake).toBe('Lost the sign');
      expect(markInteger(integer, { kind: 'integer', text: '-12' }).feedback?.mistake).toBe('Lost the sign');
      expect(markInteger(integer, { kind: 'integer', text: '7' }).feedback).toBeUndefined();
    });

    it('does not count text that is not a whole number, and says what to type', () => {
      for (const text of ['', '  ', '12.5', '12.0', '1e1', 'twelve', '12 m/s', '1,2']) {
        const r = markInteger(integer, { kind: 'integer', text });
        expect(r, text).toMatchObject({ correct: false, score: 0, unreadable: true });
        expect(r.ask, text).toMatch(/whole number/i);
      }
    });
  });

  it('markStatements and markMatch are choices', () => {
    expect(markStatements(statements, { kind: 'statements', option: 'C' })).toEqual({ correct: true, score: 1, maxScore: 1 });
    expect(markStatements(statements, { kind: 'statements', option: 'A' })).toMatchObject({ correct: false, score: 0, feedback: { mistake: 'Took II as true' } });
    expect(markStatements(statements, { kind: 'statements', option: 'B' }).feedback).toBeUndefined();
    expect(markMatch(match, { kind: 'match', option: 'd' })).toEqual({ correct: true, score: 1, maxScore: 1 });
    expect(markMatch(match, { kind: 'match', option: 'b' })).toMatchObject({ correct: false, score: 0, feedback: { mistake: 'Swapped A and B', misconceptionId: 'm5' } });
  });

  describe('markMulti', () => {
    it('the exact set is correct, in any order, and scores every option', () => {
      expect(markMulti(multi, { kind: 'multi', options: ['d', 'a', 'c'] })).toEqual({ correct: true, score: 3, maxScore: 3 });
    });

    it('some right options and no wrong one score one each, and are not correct', () => {
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'c'] })).toMatchObject({ correct: false, score: 2, maxScore: 3 });
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'a'] })).toMatchObject({ correct: false, score: 1, maxScore: 3 });
    });

    it('any wrong option scores 0', () => {
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'b', 'c', 'd'] })).toMatchObject({ correct: false, score: 0, maxScore: 3 });
      expect(markMulti(multi, { kind: 'multi', options: ['b'] })).toMatchObject({ correct: false, score: 0, maxScore: 3 });
    });

    it('names a chosen wrong option’s mistake first, then a missed right option’s', () => {
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'b'] }).feedback?.mistake).toBe('Averaged the speeds');
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'c'] }).feedback?.mistake).toBe('Missed that the average is lower');
      expect(markMulti(multi, { kind: 'multi', options: ['a', 'd'] }).feedback).toBeUndefined();
    });

    it('nothing chosen is not counted, and asks for a choice', () => {
      expect(markMulti(multi, { kind: 'multi', options: [] })).toMatchObject({ correct: false, score: 0, unreadable: true, ask: expect.stringMatching(/choose at least one/i) });
    });

    it('a timeout or skip scores 0 out of the same maximum', () => {
      expect(mark(multi, { kind: 'timeout' })).toEqual({ correct: false, score: 0, maxScore: 3 });
      expect(maxScoreOf(multi)).toBe(3);
      expect(maxScoreOf(integer)).toBe(4);
    });
  });

  it('mark sends each new kind to its marker, and refuses another kind of response', () => {
    expect(mark(integer, { kind: 'integer', text: '12' }).correct).toBe(true);
    expect(mark(statements, { kind: 'statements', option: 'C' }).correct).toBe(true);
    expect(mark(match, { kind: 'match', option: 'd' }).correct).toBe(true);
    expect(mark(multi, { kind: 'multi', options: ['a', 'c', 'd'] }).correct).toBe(true);
    expect(mark(integer, { kind: 'numeric', text: '12' })).toMatchObject({ correct: false, score: 0 });
    expect(mark(match, { kind: 'mcq', option: 'd' })).toMatchObject({ correct: false, score: 0 });
  });
});
