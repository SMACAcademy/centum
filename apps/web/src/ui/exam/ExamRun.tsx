'use client';

import type { Response } from '@centum/content-schema/lite';
import { analyseAttempt, counts, eventsForExam, expired, finishAttempt, goTo, loadAttempt, resumeAttempt, setResponse, toggleMark, unreadableAnswer, type Attempt } from '@centum/exam';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { forgetChapterLoadFailures, useChapterLoadFailures, useChapters, useLoadedChapters } from '@/content/chapters';
import { REMOVED_ELSEWHERE, useStore } from '@/state/StoreProvider';
import { AnswerInput } from '@/ui/play/AnswerInput';
import { QuestionView } from '@/ui/play/QuestionView';
import { UNREADABLE } from '@/ui/play/unreadable';
import { Button } from '@/ui/primitives/Button';
import { Icon } from '@/ui/primitives/Icon';
import { clearSaved, clockText, patternFor, questionMarks, readSaved, writeExamOnce, writeSaved } from './examRoom';
import { Palette } from './Palette';
import './exam.css';
import './exam-run.css';

type Phase = 'loading' | 'none' | 'broken' | 'unavailable' | 'running' | 'confirm' | 'submitting' | 'failed';

/** Polite announcements as the time runs down (plan W4 Task 2): each once, and never late for a moment already past. */
const WARNINGS = [
  { ms: 5 * 60_000, text: '5 minutes left.' },
  { ms: 60_000, text: '1 minute left.' },
];

const LOW_MS = 5 * 60_000;

/**
 * A test in progress (plan Phase B W4 Task 2). The question with its answer box (never marked, no hints), Save & next,
 * Mark for review, Clear response and the palette; a clock counting down to the saved deadline. Every change is saved
 * on this device, so a reload resumes; at the deadline, or on opening after it, the test is submitted with the answers
 * saved so far. The result is written once per examId, however the submits race.
 */
export function ExamRun() {
  // "Try again" after a chapter failed to load mounts the run afresh, so its chapters load again.
  const [tries, setTries] = useState(0);
  return <Run key={tries} onRetry={() => setTries((n) => n + 1)} />;
}

function Run({ onRetry }: { onRetry(): void }) {
  const { active, ready: storeReady, store, write } = useStore();
  const router = useRouter();
  const { chapters, ready } = useChapters();
  const mine = useMemo(() => chapters.filter((c) => c.classLevel === active?.classLevel && c.subject === active?.subject), [chapters, active]);
  const loaded = useLoadedChapters(mine);
  const failed = useChapterLoadFailures();
  const loading = !ready || mine.some((c) => !loaded[c.id] && !failed.some((f) => f.id === c.id));
  const titles = useMemo(() => mine.map((c) => ({ id: c.id, title: c.title })), [mine]);

  const [phase, setPhase] = useState<Phase>('loading');
  const [a, setA] = useState<Attempt | null>(null);
  // The learner the test belongs to; if another tab switches profile, nothing more is written.
  const [owner, setOwner] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  // Questions left out of the saved test because the content was updated since it began.
  const [removed, setRemoved] = useState(0);
  const latest = useRef<Attempt | null>(null);
  const submitting = useRef(false);
  const announced = useRef<Set<number> | null>(null);
  const moved = useRef(false);
  const confirmHeading = useRef<HTMLHeadingElement>(null);
  const paletteToggle = useRef<HTMLButtonElement>(null);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const ids = useId();

  const pattern = a ? patternFor(a.patternId, titles) : null;
  const switched = owner !== null && active?.id !== owner;

  // Open the saved test once the chapters are loaded: its questions are rebuilt from them.
  useEffect(() => {
    if (phase !== 'loading' || !storeReady || !active || loading) return;
    const text = readSaved(active.id);
    if (!text) return setPhase('none');
    // A chapter that failed to load is not a change of content: the saved test is kept for another try.
    const got = loadAttempt(
      text,
      Object.values(loaded),
      mine.filter((c) => !loaded[c.id]).map((c) => c.id),
    );
    if (!got.ok && got.reason === 'unavailable') return setPhase('unavailable');
    if (!got.ok || got.attempt.items.length === 0 || !patternFor(got.attempt.patternId, titles)) return setPhase('broken');
    // The time away is not charged to the question shown: only up to the last save (the deadline stays).
    const saved = resumeAttempt(got.attempt, got.savedAt, Date.now());
    setRemoved(got.removed);
    latest.current = saved;
    setOwner(active.id);
    setA(saved);
    setNow(Date.now());
    setPhase('running');
  }, [phase, storeReady, active, loading, loaded, titles, mine]);

  const update = useCallback((change: (cur: Attempt) => Attempt) => {
    setA((cur) => {
      const next = cur ? change(cur) : cur;
      latest.current = next;
      return next;
    });
  }, []);

  // Every change is saved at once (Ruling 1). A finished test is saved by submit itself, until its result is written.
  useEffect(() => {
    if (a && owner && !switched && a.finishedAt === null) writeSaved(owner, a);
  }, [a, owner, switched]);

  // Saved also on leaving (hidden or closed) and every 15 s while open, so a resume knows when the learner left.
  useEffect(() => {
    if (!owner || switched || (phase !== 'running' && phase !== 'confirm')) return;
    const keep = () => {
      const cur = latest.current;
      if (cur && cur.finishedAt === null) writeSaved(owner, cur);
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') keep();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', keep);
    const every = setInterval(keep, 15_000);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', keep);
      clearInterval(every);
    };
  }, [owner, switched, phase]);

  const submit = useCallback(async () => {
    const current = latest.current;
    if (!current || !store || !owner || submitting.current) return;
    const p = patternFor(current.patternId, titles);
    if (!p) return;
    submitting.current = true;
    setPhase('submitting');
    const finished = finishAttempt(current, Date.now());
    const timeUp = finished.finishedAt === finished.endsAt;
    latest.current = finished;
    setA(finished);
    writeSaved(owner, finished);
    const outcome = await writeExamOnce(store, write, owner, eventsForExam(p, finished, analyseAttempt(p, finished)));
    if (outcome === 'failed') {
      submitting.current = false;
      setPhase('failed');
      return;
    }
    clearSaved(owner);
    // fresh=1: the result page waits for the store to have the new result rather than saying there is none.
    router.replace(`/exam/result/?id=${encodeURIComponent(finished.id)}&fresh=1${timeUp ? '&timeup=1' : ''}`);
  }, [store, owner, titles, write, router]);

  // The clock: it ticks while the test is open, and the deadline submits it (also on opening after the deadline).
  const live = (phase === 'running' || phase === 'confirm') && !switched;
  useEffect(() => {
    if (!live) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [live]);
  useEffect(() => {
    if (!live || !a) return;
    if (a.finishedAt !== null || expired(a, now)) {
      void submit();
      return;
    }
    const left = a.endsAt - now;
    if (announced.current === null) {
      announced.current = new Set(WARNINGS.filter((w) => left <= w.ms).map((w) => w.ms));
      return;
    }
    for (const w of WARNINGS) {
      if (left <= w.ms && !announced.current.has(w.ms)) {
        announced.current.add(w.ms);
        setAnnouncement(w.text);
      }
    }
  }, [live, a, now, submit]);

  // Keyboard and screen-reader users keep their place: a new question takes focus at its heading, so a case study
  // above its prompt is read first.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    questionHeadingRef.current?.focus();
  }, [a?.current]);
  // Closing the phone sheet returns focus to its toggle, once the run behind it is no longer inert.
  const returnToToggle = useRef(false);
  useEffect(() => {
    if (paletteOpen || !returnToToggle.current) return;
    returnToToggle.current = false;
    paletteToggle.current?.focus();
  }, [paletteOpen]);
  useEffect(() => {
    if (phase === 'confirm') confirmHeading.current?.focus();
  }, [phase]);

  const go = (index: number) => {
    moved.current = true;
    update((cur) => goTo(cur, index, Date.now()));
    setPaletteOpen(false);
    if (phase === 'confirm') setPhase('running');
  };

  const roomHeading = <h1>Exam room</h1>;
  if (!active) return null;
  if (switched) {
    return (
      <div className="page-stack">
        {roomHeading}
        <p className="field-error" role="alert">
          {active ? 'The profile changed in another tab, so this test stopped here. It is still saved for the profile that started it.' : REMOVED_ELSEWHERE}
        </p>
      </div>
    );
  }
  if (phase === 'loading') {
    return (
      <div className="page-stack">
        {roomHeading}
        <p className="soft" role="status">
          Opening your test…
        </p>
      </div>
    );
  }
  if (phase === 'none') {
    return (
      <div className="page-stack">
        {roomHeading}
        <section className="card">
          <p>You have no test in progress.</p>
          <Link className="btn btn-primary" href="/exam/">
            Go to the exam room
          </Link>
        </section>
      </div>
    );
  }
  if (phase === 'unavailable') {
    return (
      <div className="page-stack">
        {roomHeading}
        <section className="card">
          <p className="field-error" role="alert">
            Couldn&apos;t load part of this test. Check your connection and try again.
          </p>
          <Button
            variant="primary"
            onClick={() => {
              forgetChapterLoadFailures(mine.map((c) => c.id));
              onRetry();
            }}
          >
            Try again
          </Button>
        </section>
      </div>
    );
  }
  if (phase === 'broken' || !a || !pattern) {
    return (
      <div className="page-stack">
        {roomHeading}
        <section className="card">
          <p>Your saved test could not be resumed: its questions have changed or been removed since the test began.</p>
          <Button
            variant="primary"
            onClick={() => {
              clearSaved(active.id);
              router.push('/exam/');
            }}
          >
            Choose a fresh test
          </Button>
        </section>
      </div>
    );
  }
  if (phase === 'submitting' || phase === 'failed') {
    return (
      <div className="page-stack">
        <h1>{pattern.title}</h1>
        {phase === 'submitting' ? (
          <p className="soft" role="status">
            Submitting your test…
          </p>
        ) : (
          <section className="card">
            <p className="field-error" role="alert">
              Your test could not be saved just now. Your answers are kept on this device; try again.
            </p>
            <Button variant="primary" onClick={() => void submit()}>
              Try again
            </Button>
          </section>
        )}
      </div>
    );
  }

  const left = Math.max(0, a.endsAt - now);
  const item = a.items[a.current]!;
  const q = item.question;
  const section = pattern.sections.find((s) => s.label === item.section);
  const isMarked = a.marked.includes(q.id);
  // An answer the marker cannot read is not counted: say what to type, and nothing of right or wrong.
  const problem = unreadableAnswer(a, q);
  const c = counts(a);
  const paletteId = `${ids}-palette`;
  const questionHeading = `${ids}-q`;

  return (
    <div className="exam-run">
      <p className="sr-only" role="status" aria-live="polite" data-testid="exam-announce">
        {announcement}
      </p>
      <header className="card exam-bar" inert={paletteOpen}>
        <h1>{pattern.title}</h1>
        <p className={left <= LOW_MS ? 'exam-clock low' : 'exam-clock'}>
          <span className="label">Time left</span>{' '}
          <span className="exam-clock-value" role="timer">
            {clockText(left)}
          </span>
        </p>
        <div className="exam-bar-actions">
          <button
            ref={paletteToggle}
            type="button"
            className="btn btn-secondary palette-toggle"
            aria-expanded={paletteOpen}
            aria-controls={paletteId}
            onClick={() => setPaletteOpen((open) => !open)}
          >
            <Icon name="grid" size={18} /> Question palette
          </button>
          <Button variant="primary" onClick={() => setPhase('confirm')}>
            Submit test
          </Button>
        </div>
      </header>

      {removed > 0 && (
        <p className="exam-note" role="status" inert={paletteOpen}>
          {removed === 1 ? '1 question was' : `${removed} questions were`} removed from this test because the content was updated.
        </p>
      )}
      <div className="exam-body">
        {phase === 'confirm' ? (
          <section className="card exam-submit" aria-labelledby={`${ids}-submit`} inert={paletteOpen}>
            <h2 id={`${ids}-submit`} ref={confirmHeading} tabIndex={-1}>
              Submit the test?
            </h2>
            <ul className="exam-counts">
              <li>Answered: {c.answered}</li>
              <li>Not answered: {c.notAnswered}</li>
              <li>Marked for review: {c.marked}</li>
              <li>Not visited: {c.notVisited}</li>
            </ul>
            <p>{clockText(left)} is still left. Once you submit, your answers cannot be changed.</p>
            <div className="row-wrap">
              <Button variant="primary" onClick={() => void submit()}>
                Submit now
              </Button>
              <Button variant="ghost" onClick={() => setPhase('running')}>
                Back to the test
              </Button>
            </div>
          </section>
        ) : (
          <section className="card exam-question" aria-labelledby={questionHeading} inert={paletteOpen}>
            <div className="exam-question-head">
              <h2 id={questionHeading} ref={questionHeadingRef} tabIndex={-1}>
                Question {a.current + 1} of {a.items.length}
              </h2>
              <p className="soft small">
                {pattern.sections.length > 1 ? `${item.section} · ` : ''}
                {section ? questionMarks(section, q.kind) : ''}
              </p>
            </div>
            <QuestionView key={q.id} question={q} meta={false} />
            <AnswerInput key={`${q.id}-answer`} question={q} value={a.responses[q.id] ?? null} onChange={(r: Response) => update((cur) => setResponse(cur, q.id, r))} />
            <div className="exam-ask" role="status">
              {problem && <p className="field-error">{problem.ask ?? UNREADABLE}</p>}
            </div>
            <div className="exam-actions">
              <Button variant="ghost" disabled={a.current === 0} onClick={() => go(a.current - 1)}>
                Previous
              </Button>
              <Button aria-pressed={isMarked} className={isMarked ? 'exam-mark on' : 'exam-mark'} onClick={() => update((cur) => toggleMark(cur, q.id))}>
                <Icon name="flag" size={18} /> Mark for review
              </Button>
              <Button variant="ghost" disabled={a.responses[q.id] === undefined} onClick={() => update((cur) => setResponse(cur, q.id, null))}>
                Clear response
              </Button>
              <Button variant="primary" onClick={() => go((a.current + 1) % a.items.length)}>
                Save &amp; next
              </Button>
            </div>
          </section>
        )}
        <Palette
          attempt={a}
          id={paletteId}
          open={paletteOpen}
          onGo={go}
          onClose={() => {
            returnToToggle.current = true;
            setPaletteOpen(false);
          }}
        />
      </div>
    </div>
  );
}
