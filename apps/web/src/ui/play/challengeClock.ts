/**
 * The challenge countdown of the question being answered, kept on this device so a reload (or closing the tab and
 * coming back) continues it instead of starting it again (backlog 1B). One record: one challenge runs at a time.
 * A paused clock (the page was hidden, which leaving or reloading also does) resumes where it stopped; a clock saved
 * while running has lost the time since. Storage can be missing or blocked; then the clock simply starts again.
 */
const KEY = 'centum:challenge-clock';

interface SavedClock {
  sessionId: string;
  index: number;
  remainingMs: number;
  running: boolean;
  at: number;
}

export function saveClock(sessionId: string, index: number, timer: { remainingMs: number; running: boolean; lastAt: number }): void {
  const record: SavedClock = { sessionId, index, remainingMs: timer.remainingMs, running: timer.running, at: timer.lastAt };
  try {
    localStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    // No storage: the clock restarts on reload, as before.
  }
}

/** The time left on question `index` of this session, or undefined when nothing is saved for it. */
export function restoreClock(sessionId: string, index: number, now: number): number | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return undefined;
    const c = JSON.parse(raw) as Partial<SavedClock>;
    if (c.sessionId !== sessionId || c.index !== index || typeof c.remainingMs !== 'number' || typeof c.at !== 'number') return undefined;
    return c.running ? c.remainingMs - Math.max(0, now - c.at) : c.remainingMs;
  } catch {
    return undefined;
  }
}

export function clearClock(sessionId: string): void {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw && (JSON.parse(raw) as Partial<SavedClock>).sessionId === sessionId) localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
