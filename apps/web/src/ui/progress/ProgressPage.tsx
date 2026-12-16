'use client';

import type { MasteryLabel } from '@centum/learning';
import Link from 'next/link';
import { useId, useMemo } from 'react';
import { useChapterLoadFailures, useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Ring } from '@/ui/primitives/Ring';
import { progressSummary, type ProgressSummary } from './summary';
import './progress.css';

const MASTERY_CLASS: Record<MasteryLabel, string> = {
  Mastered: 'mastered',
  Proficient: 'proficient',
  Familiar: 'familiar',
  Learning: 'learning',
  'Not started': 'not-started',
};

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** "45 s", "2 min 05 s". */
export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  if (total < 60) return `${total} s`;
  const s = total % 60;
  return `${Math.floor(total / 60)} min ${String(s).padStart(2, '0')} s`;
}

/** Marks with a true minus sign: "−3 / 80". */
const marks = (score: number, max: number) => `${score < 0 ? `−${-score}` : score} / ${max}`;

function timingLine({ averageMs, budgetMs }: NonNullable<ProgressSummary['testTiming']>): string {
  const gap = Math.round(averageMs / 1000) - Math.round(budgetMs / 1000);
  const verdict = gap > 0 ? `so you are ${formatDuration(gap * 1000)} over it.` : 'so you are within it.';
  return `In tests you take ${formatDuration(averageMs)} a question on average. The budget is ${formatDuration(budgetMs)}, ${verdict}`;
}

/**
 * Progress (plan Phase B W3): what the learner has really done, from their answers and finished tests on this device.
 * Headline figures, a table of chapters, the test history and, only once there are tests, the time per test question.
 * No XP: the panel asked for numbers a learner can trust.
 */
export function ProgressPage() {
  const { active, ready: storeReady, events } = useStore();
  const { chapters, ready } = useChapters();
  const mine = useMemo(() => chapters.filter((c) => c.classLevel === active?.classLevel && c.subject === active?.subject), [chapters, active]);
  const loaded = useLoadedChapters(mine);
  const failed = useChapterLoadFailures();
  const summary = useMemo(
    () =>
      progressSummary(
        events,
        mine.map((c) => ({ id: c.id, title: c.title, conceptIds: loaded[c.id]?.pack.concepts.map((k) => k.id) ?? [] })),
      ),
    [events, mine, loaded],
  );
  const glanceId = useId();
  const chaptersId = useId();
  const testsId = useId();

  if (!active) return null;
  const heading = <h1>Your progress</h1>;
  if (!storeReady || !ready) return <div className="page-stack">{heading}</div>;

  if (summary.answered === 0 && summary.tests.length === 0) {
    return (
      <div className="page-stack">
        {heading}
        <section className="card progress-empty" aria-labelledby={chaptersId}>
          <h2 id={chaptersId}>Nothing to show yet</h2>
          <p className="soft">
            Answer a few questions and this page fills in: how many you have answered, how many you got right, and how each chapter is going. It is built
            only from your own answers, kept on this device.
          </p>
          <Link className="btn btn-primary" href="/practice/">
            Go to Practice
          </Link>
        </section>
      </div>
    );
  }

  const stats = [
    { label: 'Questions answered', value: String(summary.answered) },
    { label: 'Accuracy', value: summary.accuracy === null ? 'Not started' : `${summary.accuracy}%`, ring: summary.accuracy },
    { label: 'Tests taken', value: String(summary.tests.length) },
    { label: 'Day streak', value: `${summary.streakDays} ${summary.streakDays === 1 ? 'day' : 'days'}` },
  ];

  return (
    <div className="page-stack progress-page">
      {heading}
      <p className="soft">Built only from your answers and tests on this device.</p>

      <section className="card progress-glance" aria-labelledby={glanceId}>
        <h2 id={glanceId} className="label">
          At a glance
        </h2>
        <ul className="progress-stats">
          {stats.map((s) => (
            <li key={s.label} className="progress-stat">
              <div>
                <p className="label">{s.label}</p>
                <p className="progress-stat-value">{s.value}</p>
              </div>
              {s.ring !== undefined && s.ring !== null && <Ring value={s.ring} size={52} stroke={7} hue="good" label="Share of your answers that were right" />}
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-labelledby={chaptersId}>
        <h2 id={chaptersId}>Chapters</h2>
        <table className="progress-table" role="table" aria-labelledby={chaptersId}>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">
                Chapter
              </th>
              <th scope="col" role="columnheader">
                Answered
              </th>
              <th scope="col" role="columnheader">
                Accuracy
              </th>
              <th scope="col" role="columnheader">
                Concepts
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {summary.chapters.map((c) => (
              <tr key={c.id} role="row">
                <th scope="row" role="rowheader">
                  {c.title}
                </th>
                <td role="cell" data-label="Answered">
                  {c.answered}
                </td>
                <td role="cell" data-label="Accuracy" className={c.accuracy === null ? 'soft' : undefined}>
                  {c.accuracyText}
                </td>
                <td role="cell" data-label="Concepts">
                  {c.concepts.length > 0 ? (
                    <ul className="mastery-list">
                      {c.concepts.map((m) => (
                        <li key={m.label} className={`mastery-chip mastery-${MASTERY_CLASS[m.label]}`}>
                          {m.count} {m.label}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="soft">{failed.some((f) => f.id === c.id) ? 'Could not load' : 'Loading'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card" aria-labelledby={testsId}>
        <h2 id={testsId}>Tests</h2>
        {summary.tests.length === 0 ? (
          <p className="soft">No tests yet. Timed tests and drills from the Exam room appear here with their marks.</p>
        ) : (
          <>
            {summary.testTiming && <p className="progress-timing">{timingLine(summary.testTiming)}</p>}
            <table className="progress-table progress-tests" role="table" aria-labelledby={testsId}>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Test
                  </th>
                  <th scope="col" role="columnheader">
                    Date
                  </th>
                  <th scope="col" role="columnheader">
                    Marks
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {summary.tests.map((t) => {
                  const date = dateFormat.format(t.finishedAt);
                  return (
                    <tr key={t.examId} role="row">
                      <th scope="row" role="rowheader">
                        <Link href={`/exam/result/?id=${encodeURIComponent(t.examId)}`} aria-label={`${t.title}, ${date}: see the analysis`}>
                          {t.title}
                        </Link>
                      </th>
                      <td role="cell" data-label="Date">
                        {date}
                      </td>
                      <td role="cell" data-label="Marks">
                        {marks(t.score, t.maxScore)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
