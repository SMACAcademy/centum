'use client';

import type { LessonBlock } from '@centum/content-schema/lite';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { labHref } from '@/ui/lab/catalog';
import { LazyLab } from '@/ui/lab/LazyLab';
import { CheckBlock, LessonBlockView } from '@/ui/play/LessonRun';
import { conceptHref } from './conceptHref';
import './concept.css';

type Check = Extract<LessonBlock, { type: 'check' }>;

/**
 * `/learn/concept/?chapter=&concept=`: one concept on one scrolling page (root-cause panel N2; expert panel Phase D).
 * Its lesson's first lab leads, held beside the text on a laptop; every other block follows in order; the page ends in
 * a check (the lesson's own, or a hand-written MCQ of the concept). The pack comes from the chapter loaders, so a chapter
 * saved on this device opens offline. Reading here writes nothing: the lesson level still records a finished lesson.
 */
export function ConceptScreen() {
  const q = useSearchParams();
  const chapterId = q.get('chapter') ?? '';
  const conceptId = q.get('concept') ?? '';
  const { chapters, ready } = useChapters();
  const entry = chapters.find((c) => c.id === chapterId);
  const loaded = useLoadedChapters(entry ? [entry] : []);
  const pack = entry ? loaded[entry.id]?.pack : undefined;
  const index = pack ? pack.concepts.findIndex((c) => c.id === conceptId) : -1;
  const concept = pack?.concepts[index];

  if ((ready && !entry) || (pack && !concept)) {
    return (
      <div className="page-stack">
        <h1>Concept not found</h1>
        <p>This link does not match a concept in this version of Centum.</p>
        <Link className="btn btn-primary" href="/learn/">
          Go to Learn
        </Link>
      </div>
    );
  }
  if (!pack || !concept) return <p className="soft">Loading the concept…</p>;

  const blocks = pack.lessons.find((l) => l.conceptId === concept.id)?.blocks ?? [];
  const leadAt = blocks.findIndex((b) => b.type === 'lab' && pack.labs.some((l) => l.id === b.labId));
  const lead = leadAt >= 0 ? (blocks[leadAt] as Extract<LessonBlock, { type: 'lab' }>) : null;
  const spec = lead ? pack.labs.find((l) => l.id === lead.labId) : undefined;
  const body = blocks.filter((_, i) => i !== leadAt);
  const hasCheck = body.some((b) => b.type === 'check');
  const fallback = hasCheck ? undefined : pack.handwritten.find((h) => h.conceptId === concept.id && h.kind === 'mcq' && !h.case);
  const prev = pack.concepts[index - 1];
  const next = pack.concepts[index + 1];

  return (
    <div className="page-stack concept-page">
      <Link className="soft small" href={`/learn/chapter/?id=${pack.chapter.id}`}>
        <span aria-hidden="true">← </span>Back to {pack.chapter.title}
      </Link>
      <header className="concept-head">
        <p className="label">
          Chapter {pack.chapter.number} · Concept {index + 1} of {pack.concepts.length}
        </p>
        <h1>{concept.title}</h1>
      </header>
      <div className={spec ? 'concept-layout has-lab' : 'concept-layout'}>
        {spec && lead && (
          <aside className="concept-lab" aria-label={`Simulation: ${spec.title}`}>
            <Link className="small concept-lab-full" href={labHref(pack.chapter.id, spec.id, lead.mode)}>
              Open full screen
            </Link>
            <LazyLab spec={spec} initialTab="play" initialMode={lead.mode} />
          </aside>
        )}
        <div className="concept-body">
          {body.map((block, i) => (
            <LessonBlockView key={i} block={block} pack={pack} />
          ))}
          {fallback && (
            <section aria-label="Check yourself">
              <CheckBlock block={{ type: 'check', question: fallback } as Check} />
            </section>
          )}
        </div>
      </div>
      <nav className="concept-nav" aria-label="Concepts in this chapter">
        {prev ? (
          <Link className="btn btn-ghost" href={conceptHref(pack.chapter.id, prev.id)}>
            <span aria-hidden="true">← </span>Previous: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="btn btn-primary" href={conceptHref(pack.chapter.id, next.id)}>
            Next: {next.title}
            <span aria-hidden="true"> →</span>
          </Link>
        ) : (
          <Link className="btn btn-primary" href={`/learn/chapter/?id=${pack.chapter.id}`}>
            Back to the chapter
          </Link>
        )}
      </nav>
    </div>
  );
}
