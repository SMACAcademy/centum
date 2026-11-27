'use client';

import { CHAPTERS, type ChapterEntry } from '@centum/content';
import { useEffect, useState } from 'react';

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

/** Loads the packs (and templates) of the given chapters, keyed by chapter id. */
export function useLoadedChapters(entries: ChapterEntry[]): Record<string, Awaited<ReturnType<ChapterEntry['load']>>> {
  const [loaded, setLoaded] = useState<Record<string, Awaited<ReturnType<ChapterEntry['load']>>>>({});
  // Re-load only when the list of chapter ids changes, not on every new array.
  const key = entries.map((e) => e.id).join();
  useEffect(() => {
    let live = true;
    void Promise.all(entries.map(async (e) => [e.id, await e.load()] as const)).then((pairs) => live && setLoaded(Object.fromEntries(pairs)));
    return () => {
      live = false;
    };
  }, [key]);
  return loaded;
}
