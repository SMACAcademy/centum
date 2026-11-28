import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearClock, restoreClock, saveClock } from './challengeClock';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('challengeClock (backlog 1B)', () => {
  it('a paused clock resumes where it stopped; a running one has lost the time since', () => {
    saveClock('s1', 2, { remainingMs: 9_000, running: false, lastAt: 1_000 });
    expect(restoreClock('s1', 2, 50_000)).toBe(9_000);
    saveClock('s1', 2, { remainingMs: 9_000, running: true, lastAt: 1_000 });
    expect(restoreClock('s1', 2, 4_000)).toBe(6_000);
  });

  it('belongs to one question of one session, and is cleared at the end', () => {
    saveClock('s1', 2, { remainingMs: 9_000, running: false, lastAt: 1_000 });
    expect(restoreClock('s1', 3, 1_000)).toBeUndefined();
    expect(restoreClock('s2', 2, 1_000)).toBeUndefined();
    clearClock('s2');
    expect(restoreClock('s1', 2, 1_000)).toBe(9_000);
    clearClock('s1');
    expect(restoreClock('s1', 2, 1_000)).toBeUndefined();
  });

  it('blocked storage means the clock simply starts again', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveClock('s1', 0, { remainingMs: 1, running: true, lastAt: 0 })).not.toThrow();
    expect(restoreClock('s1', 0, 0)).toBeUndefined();
  });
});
