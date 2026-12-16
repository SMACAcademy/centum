import type { Card, ChapterPack } from '@centum/content-schema/lite';

/** The formula drill (plan Phase B W4 Task 4): 60 seconds, from a chapter's formula cards. */

export const DRILL_MS = 60_000;

/** A drill's pattern id is `drill:<chapterId>` (the binding interfaces). */
export const DRILL_PREFIX = 'drill:';

/** A drill needs the right formula and three others from the same chapter. */
export const MIN_DRILL_FORMULAS = 4;

/** A chapter's formula cards, each back once (two cards with the same formula would make two right options). */
export function formulaCards(pack: Pick<ChapterPack, 'cards'>): Card[] {
  const seen = new Set<string>();
  return pack.cards.filter((c) => {
    if (c.kind !== 'formula' || seen.has(c.back.trim())) return false;
    seen.add(c.back.trim());
    return true;
  });
}
