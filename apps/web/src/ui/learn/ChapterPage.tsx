'use client';

import type { ExamTag } from '@centum/content-schema';
import { isUnlocked, masteryLabel } from '@centum/learning';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Card } from '@/ui/primitives/Card';
import { Chip } from '@/ui/primitives/Chip';
import { Icon } from '@/ui/primitives/Icon';
import { Ring } from '@/ui/primitives/Ring';
import { chapterMastery } from './LearnPage';

const EXAM_LABEL: Record<ExamTag, string> = { cbse11: 'Board', cbse12: 'Board', 'jee-main': 'JEE Main', 'jee-adv': 'JEE Adv', neet: 'NEET', cuet: 'CUET', other: 'Entrance' };

/** `/learn/chapter/?id=`: the chapter header, concept rings and the ladder of levels (mockup frame 2). */
export function ChapterPage() {
  const id = useSearchParams().get('id') ?? '';
  const { progress, settings } = useStore();
  const { chapters, ready } = useChapters();
  const entry = chapters.find((c) => c.id === id);
  const loaded = useLoadedChapters(entry ? [entry] : []);
  const pack = entry ? loaded[entry.id]?.pack : undefined;

  if (ready && !entry) {
    return (
      <div className="page-stack">
        <h1>Chapter not found</h1>
        <Link className="btn btn-primary" href="/learn/">
          Go to Learn
        </Link>
      </div>
    );
  }
  if (!pack || !progress) return <p className="soft">Loading the chapter…</p>;

  const exams = [...new Set(pack.chapter.exams.map((e) => EXAM_LABEL[e]))];
  return (
    <div className="page-stack">
      <header className="chapter-head">
        <Ring value={chapterMastery(pack, progress)} size={96} stroke={10} hue="phy" label="Chapter progress">
          <span className="c-ring-big">{chapterMastery(pack, progress)}</span>
        </Ring>
        <div>
          <p className="label">
            Physics · Class {pack.chapter.classLevel === 'XII' ? '12' : '11'} · Chapter {pack.chapter.number}
          </p>
          <h1>{pack.chapter.title}</h1>
          <div className="row-wrap">
            {exams.map((e) => (
              <Chip key={e} kind={e === 'Board' ? 'board' : e === 'NEET' ? 'neet' : 'jee-main'}>
                {e}
              </Chip>
            ))}
          </div>
        </div>
      </header>

      <div className="row-wrap">
        <Link className="btn btn-secondary" href={`/learn/sheet/?id=${pack.chapter.id}`}>
          Quick sheet and Full-Marks checklist
        </Link>
      </div>

      <Card>
        <h2>Ladder</h2>
        <ol className="ladder">
          {pack.ladder.map((level, i) => {
            const result = progress.levels[level.id];
            const open = isUnlocked(pack.ladder, level.id, progress.levels, settings.unlockAll);
            // An optional level (entrance form) never blocks: the lock names the nearest required level.
            const previous = pack.ladder.slice(0, i).reverse().find((l) => !l.optional);
            const state = result?.passed ? 'done' : open ? 'open' : 'locked';
            return (
              <li key={level.id} className={`lvl ${state}`}>
                <span className="lvl-n" aria-hidden="true">
                  {state === 'done' ? <Icon name="check" size={16} /> : state === 'locked' ? <Icon name="lock" size={16} /> : i + 1}
                </span>
                <span className="lvl-body">
                  {open ? <Link href={`/play/?level=${level.id}`}>{level.title}</Link> : <span>{level.title}</span>}
                  <span className="soft small block">
                    {state === 'done' && `Passed · ${'★'.repeat(result?.stars ?? 0)}`}
                    {state === 'open' && (level.count > 0 ? `${level.count} questions · pass mark ${Math.round(level.passMark * 100)}%` : 'Read and finish to pass')}
                    {state === 'locked' && `Locked: pass “${previous?.title ?? ''}” first`}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </Card>

      <Card>
        <h2>Concepts</h2>
        <ul className="concept-rings">
          {pack.concepts.map((c) => {
            const p = progress.concepts[`${pack.chapter.id}:${c.id}`];
            return (
              <li key={c.id} className="concept">
                <Ring value={p?.value ?? 0} size={40} stroke={5} hue={p?.fading ? 'warn' : 'phy'} label={`${c.title} mastery`} />
                <span>
                  {c.title}
                  <span className="soft small block">{p?.fading ? 'Fading' : masteryLabel(p?.value ?? 0, p?.attempts ?? 0)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
