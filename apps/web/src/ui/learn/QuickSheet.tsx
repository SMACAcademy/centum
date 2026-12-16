'use client';

import type { ChapterPack } from '@centum/content-schema';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Icon } from '@/ui/primitives/Icon';
import { RichText } from '@/ui/rich/RichText';
import { ScrollMath } from '@/ui/rich/ScrollMath';
import { fullMarksItems, sheetSeen } from './fullMarks';

/** The one-page revision sheet of a chapter (master prompt §7.6): formulas, derivations, diagrams and traps. Prints on A4. */
export function QuickSheet({ pack }: { pack: ChapterPack }) {
  const story = (id: string) => pack.lessons.find((l) => l.blocks.some((b) => b.type === 'storyboard' && b.id === id));
  const lessonLevel = pack.ladder.find((l) => l.kind === 'lesson');
  return (
    <article className="quick-sheet">
      <section>
        <h2>Formulas</h2>
        <div className="sheet-formulas">
          {pack.quickSheet.formulas.map((f) => (
            <div key={f.id} className="sheet-formula">
              <h3>{f.name}</h3>
              <ScrollMath tex={f.tex} />
              <RichText as="p" className="small" text={f.symbols} />
              <p className="small">
                <strong>Valid:</strong> <RichText text={f.validity} />
              </p>
              <p className="small soft">
                <strong>Why:</strong> <RichText text={f.why} />
              </p>
            </div>
          ))}
        </div>
      </section>
      {pack.quickSheet.derivations.length > 0 && (
        <section>
          <h2>Derivations</h2>
          <ul>
            {pack.quickSheet.derivations.map((d) => (
              <li key={d.storyboardId}>
                {story(d.storyboardId) && lessonLevel ? <Link href={`/play/?level=${lessonLevel.id}`}>{d.title}</Link> : d.title}
              </li>
            ))}
          </ul>
        </section>
      )}
      {pack.quickSheet.diagrams.length > 0 && (
        <section>
          <h2>Diagrams to draw</h2>
          {pack.quickSheet.diagrams.map((d) => (
            <div key={d.title}>
              <h3>{d.title}</h3>
              <ul>
                {d.labels.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>Traps</h2>
        <ul>
          {pack.quickSheet.traps.map((t) => (
            <li key={t}>
              <RichText text={t} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

/** The Full-Marks checklist: six items ticked from progress, with glyph and words (never colour alone). */
export function FullMarksChecklist({ pack }: { pack: ChapterPack }) {
  const { progress, events } = useStore();
  if (!progress) return null;
  const items = fullMarksItems(pack, progress, events);
  return (
    <section className="card full-marks" aria-label="Full-Marks checklist">
      <h2>Full-Marks checklist</h2>
      <ul>
        {items.map((i) => (
          <li key={i.id} className={i.done ? 'done' : undefined}>
            <Icon name={i.done ? 'check' : 'cross'} size={16} /> {i.label}
            <span className="sr-only">{i.done ? ' (done)' : ' (not yet)'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** `/learn/sheet/?id=`: the quick sheet and checklist. Opening it records `sheetSeen` once. */
export function QuickSheetPage() {
  const id = useSearchParams().get('id') ?? '';
  const { active, events, write } = useStore();
  const { chapters, ready } = useChapters();
  const entry = chapters.find((c) => c.id === id);
  const loaded = useLoadedChapters(entry ? [entry] : []);
  const pack = entry ? loaded[entry.id]?.pack : undefined;
  const recorded = useRef(false);

  useEffect(() => {
    if (!pack || !active || recorded.current || sheetSeen(events, pack.chapter.id)) return;
    recorded.current = true;
    void write([{ type: 'preference_set', learnerId: active.id, at: Date.now(), payload: { sheetSeen: pack.chapter.id } }]);
  }, [pack, active, events, write]);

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
  if (!pack) return <p className="soft">Loading the quick sheet…</p>;
  return (
    <div className="page-stack">
      <header className="no-print">
        <p className="label">Quick sheet</p>
        <h1>{pack.chapter.title}</h1>
        <div className="row-wrap">
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            Print
          </button>
          <Link className="btn btn-ghost" href={`/learn/chapter/?id=${pack.chapter.id}`}>
            Back to chapter
          </Link>
        </div>
      </header>
      <h1 className="print-only">{pack.chapter.title}: quick sheet</h1>
      <QuickSheet pack={pack} />
      <div className="no-print">
        <FullMarksChecklist pack={pack} />
      </div>
    </div>
  );
}
