'use client';

import Link from 'next/link';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Card } from '@/ui/primitives/Card';

/** Practice: what exists now (Mistakes, card review) and an honest note on what is coming (master prompt §2.9). */
export function PracticePage() {
  const { active, progress } = useStore();
  const { chapters } = useChapters();
  const mine = chapters.filter((c) => c.classLevel === active?.classLevel);
  const loaded = useLoadedChapters(mine);
  const open = (progress?.mistakes ?? []).filter((m) => m.open).length;
  const due = Object.values(progress?.cards ?? {}).filter((c) => c.due <= Date.now()).length;
  const cardsLevel = mine.map((c) => loaded[c.id]?.pack.ladder.find((l) => l.kind === 'cards')).find(Boolean);

  return (
    <div className="page-stack">
      <h1>Practice</h1>
      <Card>
        <h2>Mistakes</h2>
        <p className="soft">{open === 0 ? 'Nothing to clear right now.' : `${open} to clear. Each clears when you get it right in a later session.`}</p>
        <Link className="btn btn-primary" href="/practice/mistakes/">
          Open Mistakes
        </Link>
      </Card>
      {cardsLevel && (
        <Card>
          <h2>Card review</h2>
          <p className="soft">{due > 0 ? `${due} cards are due.` : 'No cards are due; review new ones any time.'}</p>
          <Link className="btn btn-secondary" href={`/play/?level=${cardsLevel.id}`}>
            Review cards
          </Link>
        </Card>
      )}
      <Card>
        <p className="label">Coming soon</p>
        <p>Smart practice, the endless Marathon, and the daily mission and challenge arrive with more chapters.</p>
      </Card>
    </div>
  );
}
