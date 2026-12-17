import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Question } from '@centum/content-schema/lite';
import { JEE_MAIN_PHYSICS, goTo, setResponse, startAttempt, toggleMark, type Attempt } from '@centum/exam';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Palette, STATE_WORDS } from './Palette';

afterEach(cleanup);

let questions: Question[];
beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  questions = ['04', '05', '06', '07', '10', '11'].map((n) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${n}`)!);
});

/** Six questions in two sections, in each of the five states: 1 answered, 2 not answered, 3 marked, 4 answered and marked, 5–6 not visited. */
function attemptInEveryState(): Attempt {
  const items = questions.map((question, i) => ({ question, section: i < 4 ? 'Section A' : 'Section B' }));
  let a = startAttempt(JEE_MAIN_PHYSICS, items, 0);
  a = setResponse(a, questions[0]!.id, { kind: 'mcq', option: 'b' });
  a = goTo(a, 1, 1);
  a = goTo(a, 2, 2);
  a = toggleMark(a, questions[2]!.id);
  a = goTo(a, 3, 3);
  a = setResponse(a, questions[3]!.id, { kind: 'statements', option: 'C' });
  return toggleMark(a, questions[3]!.id);
}

describe('Palette (Phase B W4 Task 2)', () => {
  it('shows each question as a numbered button whose state is in words, a shape and a glyph, never colour alone', () => {
    render(<Palette attempt={attemptInEveryState()} id="p" open={false} onGo={vi.fn()} onClose={vi.fn()} />);
    const palette = screen.getByRole('region', { name: 'Question palette' });
    const buttons = within(palette).getAllByRole('button', { name: /^Question \d/ });
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Question 1, answered',
      'Question 2, not answered',
      'Question 3, marked for review',
      'Question 4, answered and marked for review, current',
      'Question 5, not visited',
      'Question 6, not visited',
    ]);
    expect(buttons[3]!.getAttribute('aria-current')).toBe('step');
    // Each state draws a different shape and glyph.
    const looks = buttons.slice(0, 5).map((b) => `${b.dataset.shape}:${b.dataset.glyph}`);
    expect(new Set(looks).size).toBe(5);
    // Sections are labelled when there is more than one.
    expect(within(palette).getByRole('heading', { name: 'Section A' })).toBeTruthy();
    expect(within(palette).getByRole('heading', { name: 'Section B' })).toBeTruthy();
  });

  it('has a legend with the five states and how many questions are in each', () => {
    render(<Palette attempt={attemptInEveryState()} id="p" open={false} onGo={vi.fn()} onClose={vi.fn()} />);
    const legend = screen.getByRole('list', { name: 'Legend' });
    const entries = within(legend).getAllByRole('listitem').map((li) => li.textContent?.replace(/\s+/g, ' ').trim());
    expect(entries).toEqual([`${STATE_WORDS.answered}: 1`, `${STATE_WORDS['not-answered']}: 1`, `${STATE_WORDS['not-visited']}: 2`, `${STATE_WORDS.marked}: 1`, `${STATE_WORDS['answered-marked']}: 1`]);
  });

  it('goes to a question when its button is pressed, and closes the phone sheet with Escape', () => {
    const onGo = vi.fn();
    const onClose = vi.fn();
    render(<Palette attempt={attemptInEveryState()} id="p" open onGo={onGo} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Question 5, not visited' }));
    expect(onGo).toHaveBeenCalledWith(4);
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Question palette' }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /close the palette/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('open as the phone sheet, it is a modal dialog: labelled, focus inside it, and Tab kept inside', () => {
    render(<Palette attempt={attemptInEveryState()} id="p" open onGo={vi.fn()} onClose={vi.fn()} />);
    const dialog = screen.getByRole('dialog', { name: 'Question palette' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.contains(document.activeElement)).toBe(true);
    const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button')];
    const first = buttons[0]!;
    const last = buttons[buttons.length - 1]!;
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
    // From the heading (focused on opening), Shift+Tab goes round to the last button too.
    screen.getByRole('heading', { name: 'Question palette' }).focus();
    fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('closed (or beside the question on a laptop), it is a plain region, not a dialog', () => {
    render(<Palette attempt={attemptInEveryState()} id="p" open={false} onGo={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('region', { name: 'Question palette' })).toBeTruthy();
  });
});
