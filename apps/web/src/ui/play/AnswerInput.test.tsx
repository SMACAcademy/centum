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

describe('AnswerInput: the new kinds (Phase B W2 Task 3)', () => {
  const hw = (n: number) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${String(n).padStart(2, '0')}`)!;
  const checked = (question: Question, v: Response | null) => render(<AnswerInput question={question} value={v} onChange={() => {}} disabled marked />);

  it('integer: a number-pad text box named "Your answer", linked to its unit', () => {
    render(<Harness question={hw(6)} />);
    const box = screen.getByRole('textbox', { name: 'Your answer' });
    expect(box.getAttribute('inputmode')).toBe('numeric');
    const ids = (box.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(' ')).toContain('m/s');
    fireEvent.change(box, { target: { value: '5' } });
    expect(value()).toEqual({ kind: 'integer', text: '5' });
  });

  it('statements: both statements, then the four fixed options as radios', () => {
    render(<Harness question={hw(7)} />);
    expect(screen.getByText(/statement i:/i).closest('li')?.textContent).toMatch(/equal distances in equal intervals/);
    expect(screen.getByText(/statement ii:/i).closest('li')?.textContent).toMatch(/mean of the two speeds/);
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.textContent)).toEqual([
      expect.stringMatching(/Both Statement I and Statement II are true/),
      expect.stringMatching(/Both Statement I and Statement II are false/),
      expect.stringMatching(/Statement I is true, but Statement II is false/),
      expect.stringMatching(/Statement I is false, but Statement II is true/),
    ]);
    fireEvent.click(screen.getByRole('radio', { name: /statement i is true, but statement ii is false/i }));
    expect(value()).toEqual({ kind: 'statements', option: 'C' });
  });

  it('statements: after checking, the chosen and the right option are marked in words', () => {
    checked(hw(7), { kind: 'statements', option: 'A' });
    expect(screen.getByRole('radio', { name: /are true\..*your answer/i }).textContent).not.toMatch(/correct/i);
    expect(screen.getByRole('radio', { name: /statement i is true, but statement ii is false.*correct answer/i })).toBeTruthy();
  });

  it('match: a List I and List II table, then options that read like "A–2, B–4, C–1, D–3"', () => {
    render(<Harness question={hw(8)} />);
    const table = screen.getByRole('table', { name: /list i and list ii/i });
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['List I', 'List II']);
    expect(table.textContent).toMatch(/A.*100 m in 20 s/);
    expect(table.textContent).toMatch(/4.*10 m\/s/);
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label') ?? r.textContent)).toEqual([
      expect.stringContaining('A–2, B–4, C–3, D–1'),
      expect.stringContaining('A–3, B–1, C–2, D–4'),
      expect.stringContaining('A–2, B–4, C–1, D–3'),
      expect.stringContaining('A–1, B–3, C–2, D–4'),
    ]);
    fireEvent.click(screen.getByRole('radio', { name: /A–2, B–4, C–1, D–3/ }));
    expect(value()).toEqual({ kind: 'match', option: 'c' });
  });

  it('match: options are named "Option 1" to "Option 4" in words and in their accessible names, never a–d beside List I\'s A–D', () => {
    render(<Harness question={hw(8)} />);
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.textContent)).toEqual([
      expect.stringMatching(/^Option 1\b.*A–2, B–4, C–3, D–1/),
      expect.stringMatching(/^Option 2\b.*A–3, B–1, C–2, D–4/),
      expect.stringMatching(/^Option 3\b.*A–2, B–4, C–1, D–3/),
      expect.stringMatching(/^Option 4\b.*A–1, B–3, C–2, D–4/),
    ]);
    expect(screen.getByRole('radio', { name: /^Option 3\b.*A–2, B–4, C–1, D–3/ })).toBeTruthy();
    for (const r of radios) expect(r.querySelector('[aria-hidden="true"]')?.textContent ?? '').not.toMatch(/^[a-d]$/);
    fireEvent.click(screen.getByRole('radio', { name: /^Option 3\b/ }));
    // The stored id stays a–d.
    expect(value()).toEqual({ kind: 'match', option: 'c' });
  });

  it('match: after checking, options are marked in words', () => {
    checked(hw(8), { kind: 'match', option: 'b' });
    expect(screen.getByRole('radio', { name: /A–3, B–1, C–2, D–4.*your answer/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /A–2, B–4, C–1, D–3.*correct answer/i })).toBeTruthy();
  });

  it('multi: checkboxes under the note "One or more options are correct"', () => {
    render(<Harness question={hw(9)} />);
    expect(initialResponse(hw(9))).toBeNull();
    const group = screen.getByRole('group', { name: 'One or more options are correct' });
    expect(group.querySelectorAll('input[type="checkbox"]')).toHaveLength(4);
    fireEvent.click(screen.getByRole('checkbox', { name: /the first part takes 6 s/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /the whole trip takes 9 s/i }));
    expect(value()).toEqual({ kind: 'multi', options: ['a', 'c'] });
    fireEvent.click(screen.getByRole('checkbox', { name: /the first part takes 6 s/i }));
    expect(value()).toEqual({ kind: 'multi', options: ['c'] });
  });

  it('multi: after checking, each chosen, wrong or missed option is marked in words', () => {
    checked(hw(9), { kind: 'multi', options: ['a', 'b'] });
    expect(screen.getByRole('checkbox', { name: /first part takes 6 s.*your answer, correct/i })).toBeTruthy();
    const wrong = screen.getByRole('checkbox', { name: /average speed is 15 m\/s.*your answer/i });
    expect(wrong.closest('label')?.textContent).not.toMatch(/correct/i);
    expect(screen.getByRole('checkbox', { name: /whole trip takes 9 s.*correct answer/i })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: /below 15 m\/s.*correct answer/i })).toBeTruthy();
    expect(screen.getAllByRole('checkbox').every((c) => (c as HTMLInputElement).disabled)).toBe(true);
  });

  it('before checking, no new-kind option carries a mark', () => {
    render(<AnswerInput question={hw(9)} value={{ kind: 'multi', options: ['a'] }} onChange={() => {}} />);
    expect(screen.getAllByRole('checkbox').filter((c) => /answer/i.test(c.closest('label')?.textContent ?? ''))).toHaveLength(0);
    cleanup();
    render(<AnswerInput question={hw(8)} value={{ kind: 'match', option: 'a' }} onChange={() => {}} />);
    expect(screen.getAllByRole('radio').filter((r) => /answer/i.test(r.textContent ?? ''))).toHaveLength(0);
  });
});
