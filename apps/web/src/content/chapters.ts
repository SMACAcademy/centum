'use client';

import { CHAPTERS, type ChapterEntry } from '@centum/content';
import { useEffect, useState } from 'react';

/**
 * The chapters this build can show. Fixture chapters are imported only inside the test-mode branch: the production
 * build inlines NEXT_PUBLIC_TEST_MODE as '', the branch is dead code, and scripts/check-no-test-code.mjs proves the
 * fixtures never reach out/.
 */
export async function loadChapters(): Promise<ChapterEntry[]> {
  if (process.env.NEXT_PUBLIC_TEST_MODE === '1') {
    const { FIXTURE_CHAPTERS } = await import('@centum/content/fixtures');
    return [...CHAPTERS, ...FIXTURE_CHAPTERS];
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
