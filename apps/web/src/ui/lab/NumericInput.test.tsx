import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NumericInput } from './VariablePanel';

afterEach(cleanup);

function setup(value = 3.456) {
  const onCommit = vi.fn();
  const view = render(<NumericInput label="Load in ohms" value={value} digits={1} min={0} max={20} suffix="Ω" onCommit={onCommit} />);
  const input = screen.getByRole('textbox', { name: 'Load in ohms' }) as HTMLInputElement;
  return { onCommit, input, view };
}

describe('the lab number field', () => {
  it('Escape restores the committed value and commits nothing', () => {
    const { onCommit, input } = setup();
    act(() => input.focus());
    fireEvent.change(input, { target: { value: '9' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    act(() => input.blur());
    expect(onCommit).not.toHaveBeenCalled();
    expect(input.value).toBe('3.5');
  });

  it('tabbing through without typing commits nothing (a dragged value is not rounded)', () => {
    const { onCommit, input } = setup();
    act(() => input.focus());
    act(() => input.blur());
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('typing the same text back commits nothing', () => {
    const { onCommit, input } = setup();
    act(() => input.focus());
    fireEvent.change(input, { target: { value: '3.' } });
    fireEvent.change(input, { target: { value: '3.5' } });
    act(() => input.blur());
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('a changed draft commits on blur and on Enter, clamped to the range', () => {
    const { onCommit, input } = setup();
    act(() => input.focus());
    fireEvent.change(input, { target: { value: '7.25' } });
    act(() => input.blur());
    expect(onCommit).toHaveBeenLastCalledWith(7.25);
    act(() => input.focus());
    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    act(() => input.blur());
    expect(onCommit).toHaveBeenLastCalledWith(20);
    expect(onCommit).toHaveBeenCalledTimes(2);
  });

  it('an unreadable draft commits nothing and shows the value again', () => {
    const { onCommit, input } = setup();
    act(() => input.focus());
    fireEvent.change(input, { target: { value: 'abc' } });
    act(() => input.blur());
    expect(onCommit).not.toHaveBeenCalled();
    expect(input.value).toBe('3.5');
  });
});
