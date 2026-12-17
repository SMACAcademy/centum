'use client';

import { CHAPTERS, type ChapterEntry } from '@centum/content';
import { useEffect, useState, useSyncExternalStore } from 'react';

/**
 * The chapters this build can show. Fixture and staged chapters are imported only inside the test-mode branch: the production
 * build inlines NEXT_PUBLIC_TEST_MODE as '', the branch is dead code, and scripts/check-no-test-code.mjs proves the
 * fixtures never reach out/.
 */
export async function loadChapters(): Promise<ChapterEntry[]> {
  if (process.env.NEXT_PUBLIC_TEST_MODE === '1') {
    const { FIXTURE_CHAPTERS } = await import('@centum/content/fixtures');
    // Staged chapters (written, not yet examined) are visible to the browser tests only, never in production.
    const { STAGED } = await import('@centum/content/staged');
    return [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id)), ...FIXTURE_CHAPTERS];
  }
  return CHAPTERS;
}

export function useChapters(): { chapters: ChapterEntry[]; ready: boolean } {
  const [state, setState] = useState<{ chapters: ChapterEntry[]; ready: boolean }>({ chapters: [], ready: false });
  useEffect(() => {
    let live = true;
    void loadChapters().then((chapters) => live && setState({ chapters, ready: true }));
    return () => {
      live = false;
    };
  }, []);
  return state;
}

/** The chapter a level or chapter id belongs to (`phy12-03.L04` → `phy12-03`). */
export function chapterIdOf(id: string): string {
  return id.split('.')[0] ?? id;
}

type LoadedChapter = Awaited<ReturnType<ChapterEntry['load']>>;

/**
 * Chapters whose code could not be loaded (offline, and not saved on this device), with their titles. The shell shows
 * them (ui/shell/ChapterLoadNotice) instead of leaving screens blank (plan 1D final review, Important 1).
 */
let failures: { id: string; title: string }[] = [];
const failureListeners = new Set<() => void>();
function setFailures(next: { id: string; title: string }[]) {
  failures = next;
  for (const listener of failureListeners) listener();
}

export function useChapterLoadFailures(): { id: string; title: string }[] {
  return useSyncExternalStore(
    (listener) => {
      failureListeners.add(listener);
      return () => failureListeners.delete(listener);
    },
    () => failures,
    () => failures,
  );
}

/** Forgets the failures of these chapters, before loading them again (a "Try again"). */
export function forgetChapterLoadFailures(ids: readonly string[]): void {
  if (failures.some((f) => ids.includes(f.id))) setFailures(failures.filter((f) => !ids.includes(f.id)));
}

/** Forgets every failure (tests). */
export function clearChapterLoadFailures(): void {
  setFailures([]);
}

/** Loads one chapter; null (and a reported failure) when its code cannot be fetched. A later success clears the report. */
export async function loadChapter(entry: ChapterEntry): Promise<LoadedChapter | null> {
  try {
    const loaded = await entry.load();
    if (failures.some((f) => f.id === entry.id)) setFailures(failures.filter((f) => f.id !== entry.id));
    return loaded;
  } catch {
    if (!failures.some((f) => f.id === entry.id)) setFailures([...failures, { id: entry.id, title: entry.title }]);
    return null;
  }
}

/** Loads the packs (and templates) of the given chapters, keyed by chapter id. A chapter that cannot load is left out. */
export function useLoadedChapters(entries: ChapterEntry[]): Record<string, LoadedChapter> {
  const [loaded, setLoaded] = useState<Record<string, LoadedChapter>>({});
  // Re-load only when the list of chapter ids changes, not on every new array.
  const key = entries.map((e) => e.id).join();
  useEffect(() => {
    let live = true;
    void Promise.all(entries.map(async (e) => [e.id, await loadChapter(e)] as const)).then(
      (pairs) => live && setLoaded(Object.fromEntries(pairs.filter((p): p is readonly [string, LoadedChapter] => p[1] !== null))),
    );
    return () => {
      live = false;
    };
  }, [key]);
  return loaded;
}
