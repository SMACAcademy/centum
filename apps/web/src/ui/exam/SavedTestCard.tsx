'use client';

import { analyseAttempt, eventsForExam, finishAttempt, loadAttempt, resumeAttempt } from '@centum/exam';
import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useChapterLoadFailures, useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { clearSaved, durationText, patternFor, readSaved, savedSummary, writeExamOnce, writeSaved } from './examRoom';
import './saved-test-card.css';

type Saved = NonNullable<ReturnType<typeof savedSummary>>;

/** What became of a test that was due when Home opened: being submitted, submitted, or not yet (it can still be opened). */
type Outcome = { kind: 'submitting' } | { kind: 'submitted'; examId: string; timeUp: boolean } | { kind: 'not-saved' };

/**
 * Home's card for the test in progress (Phase B fix pass): "Continue your test" with the time left. A test whose time
 * ran out while the app was closed, or one submitted whose result was not saved, is submitted from here too, with the
 * answers saved so far, through the same write-once path as the exam page (one result per examId, however both race).
 */
export function SavedTestCard() {
  const { active, ready: storeReady, store, write } = useStore();
  const { chapters, ready } = useChapters();
  const mine = useMemo(() => chapters.filter((c) => c.classLevel === active?.classLevel && c.subject === active?.subject), [chapters, active]);
  const titles = useMemo(() => mine.map((c) => ({ id: c.id, title: c.title })), [mine]);

  const [saved, setSaved] = useState<Saved | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // Read once per learner: the learner object is renewed on every store change, and a test submitted from here has
  // already left the saved slot by then.
  const learnerId = active?.id ?? null;
  useEffect(() => {
    if (learnerId === null) return;
    const text = readSaved(learnerId);
    setSaved(text ? savedSummary(text) : null);
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(tick);
  }, [learnerId]);

  const due = saved !== null && (saved.finished || saved.endsAt <= now);
  // The questions are rebuilt (to mark the answers) only for a test that is due.
  const loaded = useLoadedChapters(due ? mine : []);
  const failed = useChapterLoadFailures();
  const loading = !ready || mine.some((c) => !loaded[c.id] && !failed.some((f) => f.id === c.id));

  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (!due || !saved || !active || !store || !storeReady || loading || started.current === saved.examId) return;
    started.current = saved.examId;
    const owner = active.id;
    const text = readSaved(owner);
    // Gone already: the exam page (here or in another tab) submitted it first.
    if (!text) return setSaved(null);
    const got = loadAttempt(
      text,
      Object.values(loaded),
      mine.filter((c) => !loaded[c.id]).map((c) => c.id),
    );
    const pattern = got.ok ? patternFor(got.attempt.patternId, titles) : null;
    // Not readable here (a chapter failed to load, or the content changed past repair): the exam page explains.
    if (!got.ok || !pattern || got.attempt.id !== saved.examId || got.attempt.items.length === 0) return setOutcome({ kind: 'not-saved' });
    // The time away is not charged to the question that was shown (resumeAttempt), then the deadline ends it.
    const finished = finishAttempt(resumeAttempt(got.attempt, got.savedAt, Date.now()), Date.now());
    writeSaved(owner, finished);
    setOutcome({ kind: 'submitting' });
    void writeExamOnce(store, write, owner, eventsForExam(pattern, finished, analyseAttempt(pattern, finished))).then((result) => {
      if (result === 'failed') return setOutcome({ kind: 'not-saved' });
      clearSaved(owner);
      setOutcome({ kind: 'submitted', examId: finished.id, timeUp: finished.finishedAt === finished.endsAt });
    });
  }, [due, saved, active, store, storeReady, loading, loaded, mine, titles, write]);

  const id = useId();
  if (!active || !saved) return null;
  const title = patternFor(saved.patternId, titles)?.title ?? 'Your test';

  if (outcome?.kind === 'submitted') {
    return (
      <section className="card span-12 saved-test" aria-labelledby={id}>
        <div>
          <h2 id={id}>Your test was submitted</h2>
          <p className="soft">
            <strong>{title}</strong>
            {outcome.timeUp ? ': its time ran out while the app was closed, so it was submitted with the answers saved so far.' : ': its result is saved now.'}
          </p>
        </div>
        <Link className="btn btn-primary" href={`/exam/result/?id=${encodeURIComponent(outcome.examId)}&fresh=1${outcome.timeUp ? '&timeup=1' : ''}`}>
          See your result
        </Link>
      </section>
    );
  }

  return (
    <section className="card span-12 saved-test" aria-labelledby={id}>
      <div>
        <h2 id={id}>Continue your test</h2>
        <p className="soft">
          <strong>{title}</strong>
          {outcome?.kind === 'submitting'
            ? '. Submitting it with the answers saved so far…'
            : due
              ? saved.finished && !saved.timeUp
                ? '. You submitted it, but its result is not saved yet. Open it to save the result.'
                : '. Its time is up; open it to submit it with the answers saved so far.'
              : `, ${durationText(saved.endsAt - now)} left.`}
        </p>
      </div>
      {outcome?.kind !== 'submitting' && (
        <Link className="btn btn-primary" href="/exam/run/">
          {due ? 'Continue to your result' : 'Continue the test'}
        </Link>
      )}
    </section>
  );
}
