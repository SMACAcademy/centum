import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_UPDATE_NOTICE, isNoticeVisible, updateNoticeReducer } from './updateNotice';

let announce: ((apply: () => void) => void) | undefined;
vi.mock('./register', () => ({
  registerServiceWorker: (onUpdateReady: (apply: () => void) => void) => {
    announce = onUpdateReady;
    return () => {};
  },
}));

const { UpdateStrip } = await import('./UpdateStrip');

afterEach(cleanup);

/** Plan 1D Task 4. The reducer is ported from CA_Foundation tests/unit/pwa/updateNotice.test.ts. */
describe('update notice', () => {
  it('is hidden until a new version is ready, shows when ready and hides on Later', () => {
    expect(isNoticeVisible(INITIAL_UPDATE_NOTICE)).toBe(false);
    const apply = vi.fn();
    const ready = updateNoticeReducer(INITIAL_UPDATE_NOTICE, { type: 'ready', apply });
    expect(isNoticeVisible(ready)).toBe(true);
    expect(isNoticeVisible(updateNoticeReducer(ready, { type: 'later' }))).toBe(false);
  });

  it('comes back when a newer version arrives after Later, and applies that version', () => {
    const second = vi.fn();
    let state = updateNoticeReducer(INITIAL_UPDATE_NOTICE, { type: 'ready', apply: vi.fn() });
    state = updateNoticeReducer(state, { type: 'later' });
    state = updateNoticeReducer(state, { type: 'ready', apply: second });
    expect(isNoticeVisible(state)).toBe(true);
    expect(state.apply).toBe(second);
  });
});

describe('UpdateStrip', () => {
  it('shows nothing until an update waits, then offers Reload and Later; Later hides it until the next one', () => {
    render(<UpdateStrip />);
    expect(screen.queryByText(/new version is ready/i)).toBeNull();

    const apply = vi.fn();
    act(() => announce?.(apply));
    expect(screen.getByText(/new version is ready/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(apply).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(screen.queryByText(/new version is ready/i)).toBeNull();

    act(() => announce?.(vi.fn()));
    expect(screen.getByText(/new version is ready/i)).toBeTruthy();
  });
});
