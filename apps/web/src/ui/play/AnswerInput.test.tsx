import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack, Question, Response } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AnswerInput, initialResponse } from './AnswerInput';

let pack: ChapterPack;
let templates: Template[];
beforeAll(async () => {
  ({ pack, templates } = await FIXTURE_CHAPTERS[0]!.load());
});
afterEach(cleanup);

function Harness({ question, start }: { question: Question; start?: Response | null }) {
  const [value, setValue] = useState<Response | null>(start === undefined ? initialResponse(question) : start);
  return (
    <>
      <AnswerInput question={question} value={value} onChange={setValue} />
      <output data-testid="value">{JSON.stringify(value)}</output>
    </>
  );
}

const value = () => JSON.parse(screen.getByTestId('value').textContent ?? 'null') as Response | null;
const mcq = () => pack.handwritten.find((q) => q.id === 'hw:phy12-99:04')!;
const order = () => pack.handwritten.find((q) => q.id === 'hw:phy12-99:02')!;

describe('AnswerInput accessibility (backlog 1B)', () => {
  it('MCQ options are one tab stop: the chosen option, or the first when none is chosen', () => {
    render(<Harness question={mcq()} />);
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
    fireEvent.click(radios[2]!);
    expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1]);
  });

  it('arrow keys move through the MCQ options, choosing each, and wrap at the ends', () => {
    render(<Harness question={mcq()} />);
    const radios = () => screen.getAllByRole('radio');
    radios()[0]!.focus();
    fireEvent.keyDown(radios()[0]!, { key: 'ArrowDown' });
    expect(value()).toEqual({ kind: 'mcq', option: 'b' });
    expect(document.activeElement).toBe(radios()[1]);
    fireEvent.keyDown(radios()[1]!, { key: 'ArrowRight' });
    expect(value()).toEqual({ kind: 'mcq', option: 'c' });
    fireEvent.keyDown(radios()[2]!, { key: 'ArrowUp' });
    fireEvent.keyDown(radios()[1]!, { key: 'ArrowLeft' });
    expect(value()).toEqual({ kind: 'mcq', option: 'a' });
    fireEvent.keyDown(radios()[0]!, { key: 'ArrowUp' });
    expect(value()).toEqual({ kind: 'mcq', option: 'd' });
    expect(document.activeElement).toBe(radios()[3]);
    fireEvent.keyDown(radios()[3]!, { key: 'End' });
    fireEvent.keyDown(radios()[3]!, { key: 'Home' });
    expect(value()).toEqual({ kind: 'mcq', option: 'a' });
  });

  it('moving a step keeps focus on that step, on the other arrow once it reaches the end', () => {
    render(<Harness question={order()} start={{ kind: 'order', ids: ['formula', 'substitute', 'answer'] }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Move step 1 down' }));
    expect(value()).toEqual({ kind: 'order', ids: ['substitute', 'formula', 'answer'] });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move step 2 down' }));
    expect(document.activeElement?.closest('li')?.textContent).toMatch(/Write/);
    fireEvent.click(screen.getByRole('button', { name: 'Move step 2 down' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move step 3 up' }));
    expect(document.activeElement?.closest('li')?.textContent).toMatch(/Write/);
    fireEvent.click(screen.getByRole('button', { name: 'Move step 3 up' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move step 2 up' }));
  });

  it('links the numeric answer to its unit', () => {
    const t = templates.find((x) => x.id === 'phy12-99.speed-numeric')!;
    render(<Harness question={buildQuestion(t, 3).question} />);
    const box = screen.getByRole('textbox', { name: /your answer/i });
    const ids = (box.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(' ')).toContain('m/s');
  });
});

describe('AnswerInput after checking: right and wrong marked in words (Phase A W3 Task 1)', () => {
  const ar = () => pack.handwritten.find((q) => q.id === 'hw:phy12-99:01')!;
  const checked = (question: Question, value: Response | null) => render(<AnswerInput question={question} value={value} onChange={() => {}} disabled marked />);

  it('a wrong MCQ choice reads "Your answer" and the right option reads "Correct answer"', () => {
    checked(mcq(), { kind: 'mcq', option: 'a' });
    const wrong = screen.getByRole('radio', { name: /the distance covered/i });
    expect(wrong.textContent).toMatch(/your answer/i);
    expect(wrong.textContent).not.toMatch(/correct/i);
    expect(screen.getByRole('radio', { name: /the speed.*correct answer/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /the time taken/i }).textContent).not.toMatch(/answer/i);
  });

  it('a right MCQ choice reads "Your answer, correct"', () => {
    checked(mcq(), { kind: 'mcq', option: 'b' });
    expect(screen.getByRole('radio', { name: /the speed.*your answer, correct/i })).toBeTruthy();
    expect(screen.getAllByRole('radio').filter((r) => /answer/i.test(r.textContent ?? ''))).toHaveLength(1);
  });

  it('an AR question marks its options the same way', () => {
    checked(ar(), { kind: 'ar', option: 'B' });
    expect(screen.getByRole('radio', { name: /not the correct explanation.*your answer/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /R is the correct explanation of A\..*correct answer/i })).toBeTruthy();
  });

  it('before checking, no option carries a mark', () => {
    render(<AnswerInput question={mcq()} value={{ kind: 'mcq', option: 'a' }} onChange={() => {}} />);
    expect(screen.getAllByRole('radio').filter((r) => /answer/i.test(r.textContent ?? ''))).toHaveLength(0);
  });
});

describe('AnswerInput long answers', () => {
  const sketch: Question = {
    id: 'hw:test:long',
    templateId: null,
    chapterId: 'phy12-99',
    conceptId: 'c1',
    kind: 'long',
    difficulty: 'medium',
    learningStage: 'board',
    exams: ['cbse12'],
    marks: 2,
    prompt: 'Sketch the graph.',
    conventions: [],
    hints: [],
    working: [],
    explanation: '',
    model: [
      {
        text: 'Sketch: two curves meeting the axis at the same point.',
        marks: 1,
        figure: { type: 'curve', scene: 'photocurrent-intensity', params: {}, labels: { V0: '−V₀' }, ariaSummary: 'Two photocurrent curves with one stopping potential.' },
      },
      { text: 'What it shows.', marks: 1 },
    ],
  };

  it('suggests a writing time of about 1.8 min a mark, rounded, at least 2 (Phase A W3 Task 3)', () => {
    const withMarks = (marks: number): Question => ({ ...sketch, marks });
    const { rerender } = render(<AnswerInput question={withMarks(3)} value={initialResponse(sketch)} onChange={() => {}} />);
    expect(screen.getByText(/write it on paper \(about 5 min for 3 marks\)/i)).toBeTruthy();
    rerender(<AnswerInput question={withMarks(5)} value={initialResponse(sketch)} onChange={() => {}} />);
    expect(screen.getByText(/write it on paper \(about 9 min for 5 marks\)/i)).toBeTruthy();
    rerender(<AnswerInput question={withMarks(1)} value={initialResponse(sketch)} onChange={() => {}} />);
    expect(screen.getByText(/write it on paper \(about 2 min for 1 mark\)/i)).toBeTruthy();
  });

  it('draws a model point’s figure once the model answer is revealed, and not before', () => {
    const { rerender } = render(<AnswerInput question={sketch} value={initialResponse(sketch)} onChange={() => {}} />);
    expect(screen.queryByRole('img', { name: 'Two photocurrent curves with one stopping potential.' })).toBeNull();
    rerender(<AnswerInput question={sketch} value={initialResponse(sketch)} onChange={() => {}} revealed />);
    expect(screen.getByRole('img', { name: 'Two photocurrent curves with one stopping potential.' })).toBeTruthy();
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });
});
