'use client';

import type { ChapterPack } from '@centum/content-schema';
import type { Progress } from '@centum/learning';
import Link from 'next/link';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { ComingSoon } from '@/ui/home/ComingSoon';
import { simulationsOf } from '@/ui/lab/catalog';
import { Card } from '@/ui/primitives/Card';
import { Ring } from '@/ui/primitives/Ring';
import { Simulations } from './Simulations';

/** A chapter's Full-Marks progress for now: the mean mastery of its concepts (unstarted concepts count as 0). */
export function chapterMastery(pack: ChapterPack, progress: Progress | null): number {
  if (pack.concepts.length === 0) return 0;
  const sum = pack.concepts.reduce((s, c) => s + (progress?.concepts[`${pack.chapter.id}:${c.id}`]?.value ?? 0), 0);
  return Math.round(sum / pack.concepts.length);
}

/**
 * Learn: the simulations first (root-cause panel S1), then the chapters that are ready, by class, each with its
 * progress ring. Honest "coming soon" when none are.
 */
export function LearnPage() {
  const { progress } = useStore();
  const { chapters, ready } = useChapters();
  const loaded = useLoadedChapters(chapters);
  if (!ready) return <p className="soft">Loading chapters…</p>;
  if (chapters.length === 0) return <ComingSoon area="learn" />;

  const byClass = (['XII', 'XI'] as const).map((cls) => ({ cls, list: chapters.filter((c) => c.classLevel === cls).sort((a, b) => a.number - b.number) }));
  const sims = simulationsOf(byClass.flatMap((g) => g.list.flatMap((c) => loaded[c.id]?.pack ?? [])));
  return (
    <div className="page-stack">
      <h1>Learn</h1>
      <Simulations sims={sims} />
      {byClass
        .filter((g) => g.list.length > 0)
        .map((g) => (
          <Card key={g.cls}>
            <h2>Class {g.cls === 'XII' ? '12' : '11'} Physics</h2>
            <ul className="chapter-list">
              {g.list.map((c) => {
                const pack = loaded[c.id]?.pack;
                return (
                  <li key={c.id}>
                    <Link className="chapter-row" href={`/learn/chapter/?id=${c.id}`}>
                      <Ring value={pack ? chapterMastery(pack, progress) : 0} size={48} stroke={6} hue="phy" label={`${c.title} progress`} />
                      <span>
                        <span className="chapter-title">{c.title}</span>
                        {pack && <span className="soft small block">{pack.chapter.summary}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
    </div>
  );
}
