'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { labHref } from './catalog';
import { LazyLab } from './LazyLab';
import './labScreen.css';

/**
 * `/lab/?chapter=&lab=&mode=`: one simulation full width, open in Play at the chosen mode (root-cause panel S1), with
 * the way back to its chapter, the chapter's other simulations and its levels. The pack comes from the chapter loaders,
 * so a chapter saved on this device opens offline.
 */
export function LabScreen() {
  const q = useSearchParams();
  const chapterId = q.get('chapter') ?? '';
  const labId = q.get('lab') ?? '';
  const modeId = q.get('mode') ?? undefined;
  const { chapters, ready } = useChapters();
  const entry = chapters.find((c) => c.id === chapterId);
  const loaded = useLoadedChapters(entry ? [entry] : []);
  const pack = entry ? loaded[entry.id]?.pack : undefined;
  const spec = pack?.labs.find((l) => l.id === labId);

  if ((ready && !entry) || (pack && !spec)) {
    return (
      <div className="page-stack">
        <h1>Simulation not found</h1>
        <p>This link does not match a simulation in this version of Centum.</p>
        <Link className="btn btn-primary" href="/learn/">
          Go to Learn
        </Link>
      </div>
    );
  }
  if (!pack || !spec) return <p className="soft">Loading the simulation…</p>;

  const mode = spec.modes.some((m) => m.id === modeId) ? modeId : undefined;
  const others = pack.labs.filter((l) => l.id !== spec.id);
  const chapterHref = `/learn/chapter/?id=${pack.chapter.id}`;
  return (
    <div className="page-stack lab-run lab-screen">
      <Link className="soft small" href={chapterHref}>
        <span aria-hidden="true">← </span>Back to {pack.chapter.title}
      </Link>
      <header>
        <p className="label">Simulation · Chapter {pack.chapter.number}</p>
        <h1>{pack.chapter.title}</h1>
      </header>
      <LazyLab key={`${spec.id}:${mode ?? ''}`} spec={spec} initialTab="play" initialMode={mode} />
      {others.length > 0 && (
        <section className="card" aria-labelledby="lab-more-heading">
          <h2 id="lab-more-heading">More simulations in this chapter</h2>
          <ul className="lab-screen-links">
            {others.map((l) => (
              <li key={l.id}>
                <Link href={labHref(pack.chapter.id, l.id, l.defaultMode)}>{l.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav className="card" aria-labelledby="lab-levels-heading">
        <h2 id="lab-levels-heading">Levels in this chapter</h2>
        <ol className="lab-screen-links">
          {pack.ladder.map((level) => (
            <li key={level.id}>
              <Link href={`/play/?level=${level.id}`}>{level.title}</Link>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
