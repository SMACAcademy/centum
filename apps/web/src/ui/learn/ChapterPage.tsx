'use client';

import type { ExamTag } from '@centum/content-schema';
import { masteryLabel, nextInChapter, testedOut } from '@centum/learning';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { labHref } from '@/ui/lab/catalog';
import { LazyLab } from '@/ui/lab/LazyLab';
import { Card } from '@/ui/primitives/Card';
import { Chip } from '@/ui/primitives/Chip';
import { Icon } from '@/ui/primitives/Icon';
import { Ring } from '@/ui/primitives/Ring';
import { chapterMastery } from './LearnPage';
import { FullMarksChecklist } from './QuickSheet';
import { conceptHref } from './conceptHref';
import './chapter.css';

const STATE_TAG = { done: 'Done', tested: 'Tested out', next: 'Next' } as const;

const EXAM_LABEL: Record<ExamTag, string> = { cbse11: 'Board', cbse12: 'Board', 'jee-main': 'JEE Main', 'jee-adv': 'JEE Adv', neet: 'NEET', cuet: 'CUET', other: 'Entrance' };

/**
 * `/learn/chapter/?id=`: the chapter header, the chapter's simulation live in Play (root-cause panel S2), the ladder of
 * levels, the Full-Marks checklist and the concept rings (mockup frame 2).
 */
export function ChapterPage() {
  const id = useSearchParams().get('id') ?? '';
  const { progress } = useStore();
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
  const out = testedOut(pack.ladder, progress.levels);
  const next = nextInChapter(pack.ladder, progress.levels);
  const checkpoint = pack.ladder.find((l) => l.kind === 'checkpoint');
  const lab = pack.labs[0];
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

      {lab && (
        <section className="chapter-sim" aria-label="Chapter simulation">
          <div className="chapter-sim-head">
            <p className="label">Play with it first</p>
            <Link className="btn btn-secondary" href={labHref(pack.chapter.id, lab.id, lab.defaultMode)}>
              Open full screen
            </Link>
          </div>
          {/* LazyLab fetches the lab's code in its own chunks after the page has drawn, so the levels never wait for it. */}
          <LazyLab key={lab.id} spec={lab} initialTab="play" />
        </section>
      )}

      <div className="row-wrap">
        <Link className="btn btn-secondary" href={`/learn/sheet/?id=${pack.chapter.id}`}>
          Quick sheet and Full-Marks checklist
        </Link>
      </div>

      <Card>
        <h2 id="ladder-heading">Ladder</h2>
        <p className="soft small">Every level is open. The order is the one we recommend.</p>
        <ol className="ladder" aria-labelledby="ladder-heading">
          {pack.ladder.map((level, i) => {
            const result = progress.levels[level.id];
            // Done, Tested out (a passed checkpoint covers it), Next (the recommended level) or nothing (Rulings 1–2).
            const state = result?.passed ? 'done' : out.has(level.id) ? 'tested' : level.id === next?.id ? 'next' : 'open';
            return (
              <li key={level.id} className={`lvl ${state}`}>
                <span className="lvl-n" aria-hidden="true">
                  {state === 'done' || state === 'tested' ? <Icon name="check" size={16} /> : i + 1}
                </span>
                <span className="lvl-body">
                  <Link href={`/play/?level=${level.id}`}>{level.title}</Link>
                  <span className="soft small block">
                    {state === 'done'
                      ? `Passed · ${'★'.repeat(result?.stars ?? 0)}`
                      : level.count > 0
                        ? `${level.count} questions · pass mark ${Math.round(level.passMark * 100)}%`
                        : 'Read and finish to pass'}
                  </span>
                </span>
                {state !== 'open' && <span className="lvl-tag">{STATE_TAG[state]}</span>}
              </li>
            );
          })}
        </ol>
        {checkpoint && (
          <p className="ladder-testout">
            <Link href={`/play/?level=${checkpoint.id}`}>Test out: take the checkpoint</Link>
            <span className="soft small block">Pass it and every question level before it counts as tested out.</span>
          </p>
        )}
      </Card>

      {/* The same six-item checklist as the quick sheet, ticked from progress (Ruling 7, master prompt §7.8). */}
      <FullMarksChecklist pack={pack} />

      <Card>
        <h2>Concepts</h2>
        <p className="soft small">Each concept on one page: the lab, the idea, an example and a check.</p>
        <ul className="concept-rings">
          {pack.concepts.map((c) => {
            const p = progress.concepts[`${pack.chapter.id}:${c.id}`];
            return (
              <li key={c.id} className="concept">
                <Ring value={p?.value ?? 0} size={40} stroke={5} hue={p?.fading ? 'warn' : 'phy'} label={`${c.title} mastery`} />
                <span>
                  <Link href={conceptHref(pack.chapter.id, c.id)}>{c.title}</Link>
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
