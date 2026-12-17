'use client';

import { assemblePaper, chapterTestPattern, examPool, paperMs, questionCount, startAttempt, type ExamItem, type ExamPattern } from '@centum/exam';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useChapterLoadFailures, useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { DRILL_MS, MIN_DRILL_FORMULAS, formulaCards } from './drill';
import { durationText, markingLines, markingShort, patternFor, readSaved, savedSummary, sectionalsFor, writeSaved } from './examRoom';
import './exam.css';
import './exam-home.css';

interface Choice {
  pattern: ExamPattern;
  /** The chapters whose questions make the paper. */
  chapterIds: string[];
  /** The id of the button that opened it, to return focus to. */
  from: string;
}

/**
 * The exam room (plan Phase B W4 Task 1): the sectionals the learner's target asks for, a chapter test per chapter, a
 * formula drill per chapter with enough formulas, and the test in progress. A test starts only after a screen of rules
 * that gives the time of the paper actually built. Marks only: no XP here (Ruling 2).
 */
export function ExamHome() {
  const { active, ready: storeReady } = useStore();
  const router = useRouter();
  const { chapters, ready } = useChapters();
  const mine = useMemo(() => chapters.filter((c) => c.classLevel === active?.classLevel && c.subject === active?.subject), [chapters, active]);
  const loaded = useLoadedChapters(mine);
  const failed = useChapterLoadFailures();
  const loading = !ready || mine.some((c) => !loaded[c.id] && !failed.some((f) => f.id === c.id));

  const [saved, setSaved] = useState<ReturnType<typeof savedSummary>>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const text = readSaved(active.id);
    setSaved(text ? savedSummary(text) : null);
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(tick);
  }, [active]);

  const [choice, setChoice] = useState<Choice | null>(null);
  const [paper, setPaper] = useState<{ items: ExamItem[]; short: number } | null>(null);
  // The paper is built once per choice, after the rules screen shows (a sectional reads every chapter).
  useEffect(() => {
    if (!choice) return;
    setPaper(null);
    const timer = setTimeout(() => {
      const seed = Date.now();
      const sources = choice.chapterIds.map((id) => loaded[id]).filter((c) => c !== undefined);
      setPaper(assemblePaper(choice.pattern, examPool(sources, seed), seed));
    }, 0);
    return () => clearTimeout(timer);
    // `loaded` is complete before any choice can be made; a later reload of it must not rebuild the paper.
  }, [choice]);

  const confirmHeading = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<string | null>(null);
  useEffect(() => {
    if (choice) confirmHeading.current?.focus();
    else if (returnTo.current) {
      document.getElementById(returnTo.current)?.focus();
      returnTo.current = null;
    }
  }, [choice]);

  const ids = useId();
  if (!active) return null;
  const heading = <h1>Exam room</h1>;
  if (!storeReady || loading) {
    return (
      <div className="page-stack">
        {heading}
        <p className="soft" role="status">
          Loading the tests…
        </p>
      </div>
    );
  }

  const titles = mine.map((c) => ({ id: c.id, title: c.title }));
  const inProgress = saved !== null;
  const timeUp = saved !== null && (saved.finished || saved.endsAt <= now);
  // Submitted by hand, but its result could not be saved: say so, not that the time is up.
  const handedIn = saved !== null && saved.finished && !saved.timeUp;
  const savedTitle = saved ? (patternFor(saved.patternId, titles)?.title ?? 'Your test') : '';

  const resume = saved && (
    <section className="card exam-resume" aria-labelledby={`${ids}-resume`}>
      <h2 id={`${ids}-resume`}>Continue your test</h2>
      <p>
        <strong>{savedTitle}</strong>
        {handedIn
          ? '. You submitted it, but its result is not saved yet. Open it to save the result.'
          : timeUp
            ? '. Time is up, so it is submitted with the answers saved so far when you open it.'
            : `, ${durationText(saved.endsAt - now)} left.`}
      </p>
      <Link className="btn btn-primary" href="/exam/run/">
        {timeUp ? 'Continue to your result' : 'Continue the test'}
      </Link>
    </section>
  );

  if (choice) {
    const full = questionCount(choice.pattern);
    const confirmId = `${ids}-confirm`;
    return (
      <div className="page-stack">
        {heading}
        <section className="card exam-confirm" aria-labelledby={confirmId}>
          <h2 id={confirmId} ref={confirmHeading} tabIndex={-1}>
            {choice.pattern.title}
          </h2>
          {paper === null ? (
            <p className="soft" role="status">
              Building your paper…
            </p>
          ) : paper.items.length === 0 ? (
            <p>There are no questions ready for this test yet. Try another test, or practise this chapter first.</p>
          ) : (
            <>
              <dl className="exam-facts">
                <div>
                  <dt className="label">Questions</dt>
                  <dd>{paper.items.length} questions</dd>
                </div>
                <div>
                  <dt className="label">Time</dt>
                  <dd>{durationText(paperMs(choice.pattern, paper.items.length))}</dd>
                </div>
              </dl>
              {paper.short > 0 && (
                <p className="exam-note">
                  This paper has fewer questions than the full pattern ({paper.items.length} of {full}) because there aren&apos;t enough suitable questions
                  yet, so it has its share of the time.
                </p>
              )}
              <div>
                <h3 className="label">Marking</h3>
                <ul className="exam-rules">
                  {markingLines(choice.pattern).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                  <li>A question you leave blank gets 0.</li>
                </ul>
              </div>
              <div>
                <h3 className="label">Rules</h3>
                <ul className="exam-rules">
                  <li>The clock keeps running if you leave or close the app. When the time is up, the test is submitted with the answers saved so far.</li>
                  <li>No hints, and no answers are shown until you submit.</li>
                  <li>Move between questions, mark any for review, and change your answers until you submit.</li>
                </ul>
              </div>
            </>
          )}
          {inProgress && (
            <p className="exam-note">
              You have a test in progress: {savedTitle}. Finish it or submit it before you start another. <Link href="/exam/run/">Go to it</Link>
            </p>
          )}
          <div className="row-wrap">
            {!inProgress && paper !== null && paper.items.length > 0 && (
              <Button
                variant="primary"
                onClick={() => {
                  writeSaved(active.id, startAttempt(choice.pattern, paper.items, Date.now()));
                  router.push('/exam/run/');
                }}
              >
                Start the test
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                returnTo.current = choice.from;
                setChoice(null);
              }}
            >
              Back
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const { heading: sectionalHeading, patterns } = sectionalsFor(active.target);
  const allIds = mine.filter((c) => loaded[c.id]).map((c) => c.id);
  const drills = mine.filter((c) => loaded[c.id] && formulaCards(loaded[c.id]!.pack).length >= MIN_DRILL_FORMULAS);

  return (
    <div className="page-stack exam-home">
      {heading}
      <p className="soft">Timed tests marked the exam&apos;s way, with an analysis after each one.</p>
      {resume}

      <section className="card" aria-labelledby={`${ids}-sectional`}>
        <h2 id={`${ids}-sectional`}>{sectionalHeading}</h2>
        <ul className="exam-list">
          {patterns.map((p) => {
            const from = `${ids}-start-${p.id}`;
            return (
              <li key={p.id} className="exam-option">
                <div>
                  <h3>{p.title}</h3>
                  <p className="soft small">
                    {questionCount(p)} questions · {p.minutes} min · {markingShort(p)}
                  </p>
                </div>
                <Button id={from} variant="primary" aria-label={`Start the ${p.title}`} onClick={() => setChoice({ pattern: p, chapterIds: allIds, from })}>
                  Start
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card" aria-labelledby={`${ids}-chapters`}>
        <h2 id={`${ids}-chapters`}>Chapter tests</h2>
        {mine.length === 0 ? (
          <p className="soft">Chapter tests arrive with the chapters.</p>
        ) : (
          <ul className="exam-list">
            {mine.map((c) => {
              const pattern = chapterTestPattern(c.id, c.title);
              const from = `${ids}-start-${c.id}`;
              return (
                <li key={c.id} className="exam-option">
                  <div>
                    <h3>{c.title}</h3>
                    <p className="soft small">
                      {loaded[c.id] ? `Up to ${questionCount(pattern)} questions · ${pattern.minutes} min · ${markingShort(pattern)}` : 'Could not load this chapter'}
                    </p>
                  </div>
                  {loaded[c.id] && (
                    <Button id={from} aria-label={`Start the chapter test: ${c.title}`} onClick={() => setChoice({ pattern, chapterIds: [c.id], from })}>
                      Start
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card" aria-labelledby={`${ids}-drills`}>
        <h2 id={`${ids}-drills`}>Formula drills</h2>
        <p className="soft small">{DRILL_MS / 1000} seconds: pick the right formula for each prompt, as many as you can.</p>
        {drills.length === 0 ? (
          <p className="soft">No chapter has enough formulas for a drill yet.</p>
        ) : (
          <ul className="exam-list">
            {drills.map((c) => (
              <li key={c.id} className="exam-option">
                <div>
                  <h3>{c.title}</h3>
                  <p className="soft small">
                    {formulaCards(loaded[c.id]!.pack).length} formulas · {DRILL_MS / 1000} s
                  </p>
                </div>
                <Link className="btn btn-secondary" href={`/exam/drill/?chapter=${encodeURIComponent(c.id)}`} aria-label={`Start the formula drill: ${c.title}`}>
                  Start
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
