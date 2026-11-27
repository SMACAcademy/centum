import type { ArQuestion, LongQuestion, McqQuestion, NumericQuestion, OrderQuestion, QuestionBase } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { mark, markLong, markNumeric, markOrder, toleranceFor } from './marking';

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
