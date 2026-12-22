import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, MarkResult, Question } from '@centum/content-schema/lite';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Feedback, verdictText } from './Feedback';

let pack: ChapterPack;
beforeAll(async () => {
  ({ pack } = await FIXTURE_CHAPTERS[0]!.load());
});
afterEach(cleanup);

const hw = (n: number) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${String(n).padStart(2, '0')}`)!;
const wrong: MarkResult = { correct: false, score: 0, maxScore: 1 };
const answerShown = () => screen.getByText('Answer').nextElementSibling?.textContent ?? '';

describe('Feedback: the answer for each new kind (Phase B W2 Task 3)', () => {
  it('integer: the number with its unit', () => {
    render(<Feedback question={hw(6)} result={wrong} />);
    expect(answerShown()).toBe('5 m/s');
  });

  it('statements: the option letter and its fixed wording', () => {
    render(<Feedback question={hw(7)} result={wrong} />);
    expect(answerShown()).toBe('Option C: Statement I is true, but Statement II is false.');
  });

  it('match: the option and its pairs', () => {
    render(<Feedback question={hw(8)} result={wrong} />);
    expect(answerShown()).toBe('Option 3: A–2, B–4, C–1, D–3');
  });

  it('multi: every correct option', () => {
    render(<Feedback question={hw(9)} result={{ correct: false, score: 1, maxScore: 3 }} />);
    expect(answerShown()).toMatch(/\(A\) The first part takes 6 s\..*\(C\) The whole trip takes 9 s\..*\(D\) The average speed is below 15 m\/s\./);
    expect(screen.getByRole('heading', { name: /partly right: 1 of 3/i })).toBeTruthy();
  });

  it('an exam question left blank reads "Not answered", and still gives the answer and the working (Phase B W4)', () => {
    render(<Feedback question={hw(6)} result={wrong} unanswered />);
    expect(screen.getByRole('heading', { name: 'Not answered' })).toBeTruthy();
    expect(screen.queryByText(/not quite/i)).toBeNull();
    expect(answerShown()).toBe('5 m/s');
  });

  it('a multi-correct partial score reads as partly right', () => {
    expect(verdictText({ correct: false, score: 2, maxScore: 3 })).toBe('Partly right: 2 of 3');
  });

  it('writes a negative numeric answer with a minus sign, not a hyphen', () => {
    const q = { ...hw(6), kind: 'numeric', answer: -0.9, display: '-0.900', unit: 'm/s', sigFigs: 3, errors: [] } as unknown as Question;
    render(<Feedback question={q} result={wrong} />);
    expect(answerShown()).toBe('−0.900 m/s');
  });
});
