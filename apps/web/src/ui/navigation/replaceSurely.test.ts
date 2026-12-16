import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withBase } from '@/config/basePath';
import { replaceSurely, STALLED_AFTER_MS } from './replaceSurely';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('replaceSurely: a client-side move that cannot get stuck', () => {
  it('moves with the router at once', () => {
    const router = { replace: vi.fn() };
    replaceSurely(router, '/home/', { assign: vi.fn(), where: () => '/start/' });
    expect(router.replace).toHaveBeenCalledWith('/home/');
  });

  it('loads the page in full when the router has not moved on after the wait (a stalled background request)', () => {
    const assign = vi.fn();
    replaceSurely({ replace: vi.fn() }, '/home/', { assign, where: () => '/start/' });
    vi.advanceTimersByTime(STALLED_AFTER_MS - 1);
    expect(assign).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(assign).toHaveBeenCalledWith(withBase('/home/'));
  });

  it('does nothing more when the router did move on', () => {
    const assign = vi.fn();
    let here = '/start/';
    replaceSurely({ replace: () => (here = withBase('/home/')) }, '/home/', { assign, where: () => here });
    vi.advanceTimersByTime(STALLED_AFTER_MS * 2);
    expect(assign).not.toHaveBeenCalled();
  });

  it('waits a few seconds, long enough for a slow phone to finish a normal move', () => {
    expect(STALLED_AFTER_MS).toBeGreaterThanOrEqual(3000);
    expect(STALLED_AFTER_MS).toBeLessThanOrEqual(5000);
  });
});
