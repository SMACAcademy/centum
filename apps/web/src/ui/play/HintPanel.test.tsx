import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HintPanel } from './HintPanel';

afterEach(cleanup);

const hints = ['First idea.', 'Second idea.', 'Third idea.'];

describe('HintPanel (Phase A W3 Task 2, Ruling 5)', () => {
  it('the first hint is free; the button says so', () => {
    render(<HintPanel hints={hints} shown={0} open={false} onHint={() => {}} />);
    expect(screen.getByRole('button', { name: 'Show a hint (free)' })).toBeTruthy();
  });

  it('after one hint, the next costs XP', () => {
    render(<HintPanel hints={hints} shown={1} open={false} onHint={() => {}} />);
    expect(screen.getByRole('button', { name: 'Show a hint (−2 XP)' })).toBeTruthy();
  });

  it('after a retry, which counts as a hint, the first hint costs XP too', () => {
    render(<HintPanel hints={hints} shown={0} used={1} open={false} onHint={() => {}} />);
    expect(screen.getByRole('button', { name: 'Show a hint (−2 XP)' })).toBeTruthy();
  });
});
