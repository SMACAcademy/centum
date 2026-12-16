'use client';

import type { ChapterPack } from '@centum/content-schema/lite';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { loadChapter, useChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';
import { DRILL_MS, MIN_DRILL_FORMULAS, drillEvent, drillQuestions, formulaCards, spokenText, type DrillAnswer, type DrillQuestion } from './drill';
import { clockText, durationText, marksText, writeExamOnce, type WriteOutcome } from './examRoom';
import './exam.css';
import './exam-result.css';
import './formula-drill.css';

interface Run {
  questions: DrillQuestion[];
  startedAt: number;
  endsAt: number;
  index: number;
  shownAt: number;
  answers: DrillAnswer[];
}

interface End {
  examId: string;
  score: number;
  max: number;
  usedMs: number;
  timeUp: boolean;
  saved: WriteOutcome | null;
}

/**
 * The formula drill (plan Phase B W4 Task 4), `/exam/drill/?chapter=<chapterId>`: 60 seconds to pick the right formula
 * for each prompt from four. Each answer moves on at once; the end shows the score and the time, and writes one
 * `exam_result` (patternId `drill:<chapterId>`) and nothing else: no attempts, no XP.
 */
export function FormulaDrill({ durationMs = DRILL_MS }: { durationMs?: number }) {
  const chapterId = useSearchParams().get('chapter') ?? '';
  const { active, store, write } = useStore();
  const { chapters, ready } = useChapters();
  const [pack, setPack] = useState<ChapterPack | 'missing' | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<End | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const latest = useRef<Run | null>(null);
  const finished = useRef(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const ids = useId();

  useEffect(() => {
    if (!ready) return;
    const entry = chapters.find((c) => c.id === chapterId);
    if (!entry) return setPack('missing');
    let live = true;
    // A chapter whose code cannot load (offline, not saved) is named by the shell's ChapterLoadNotice.
    void loadChapter(entry).then((l) => live && l && setPack(l.pack));
    return () => {
      live = false;
    };
  }, [ready, chapters, chapterId]);

  const title = pack && pack !== 'missing' ? pack.chapter.title : '';
  const owner = active?.id ?? null;

  const finish = useCallback(
    (timeUp: boolean) => {
      const cur = latest.current;
      if (!cur || finished.current || !owner || !store || pack === null || pack === 'missing') return;
      finished.current = true;
      const finishedAt = Math.min(Date.now(), cur.endsAt);
      const event = drillEvent({ id: pack.chapter.id, title: pack.chapter.title }, cur.questions, cur.answers, cur.startedAt, finishedAt);
      setEnd({ examId: event.payload.examId, score: event.payload.score, max: event.payload.maxScore, usedMs: finishedAt - cur.startedAt, timeUp, saved: null });
      void writeExamOnce(store, write, owner, [event]).then((saved) => setEnd((e) => (e ? { ...e, saved } : e)));
    },
    [owner, store, write, pack],
  );

  const running = run !== null && end === null;
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (latest.current && t >= latest.current.endsAt) finish(true);
    }, 250);
    return () => clearInterval(tick);
  }, [running, finish]);

  // The prompt takes focus at each new formula, and the end its heading, for keyboard and screen-reader users.
  useEffect(() => {
    if (running) prompt.current?.focus();
  }, [running, run?.index]);
  useEffect(() => {
    if (end) doneHeading.current?.focus();
  }, [end]);

  const start = () => {
    if (pack === null || pack === 'missing') return;
    const t = Date.now();
    const next: Run = { questions: drillQuestions(formulaCards(pack), t), startedAt: t, endsAt: t + durationMs, index: 0, shownAt: t, answers: [] };
    latest.current = next;
    finished.current = false;
    setEnd(null);
    setNow(t);
    setRun(next);
  };

  const choose = (cardId: string) => {
    const cur = latest.current;
    if (!cur || finished.current) return;
    const t = Date.now();
    const q = cur.questions[cur.index]!;
    const next: Run = { ...cur, index: cur.index + 1, shownAt: t, answers: [...cur.answers, { cardId: q.card.id, chosen: cardId, timeMs: t - cur.shownAt }] };
    latest.current = next;
    setRun(next);
    if (next.index >= next.questions.length) finish(false);
  };

  if (!active) return null;
  if (pack === null) {
    return (
      <div className="page-stack">
        <h1>Formula drill</h1>
        <p className="soft" role="status">
          Loading…
        </p>
      </div>
    );
  }
  if (pack === 'missing') {
    return (
      <div className="page-stack">
        <h1>Formula drill</h1>
        <section className="card">
          <p>There is no chapter with this link. Choose a drill in the exam room.</p>
          <Link className="btn btn-secondary" href="/exam/">
            Back to the exam room
          </Link>
        </section>
      </div>
    );
  }

  const heading = <h1>Formula drill: {title}</h1>;
  const formulas = formulaCards(pack);
  const seconds = Math.round(durationMs / 1000);

  if (end) {
    return (
      <div className="page-stack drill">
        {heading}
        <section className="card" aria-labelledby={`${ids}-done`}>
          <h2 id={`${ids}-done`} ref={doneHeading} tabIndex={-1} className="drill-done">
            Drill over
          </h2>
          {end.timeUp && <p>The time is up.</p>}
          <ul className="result-stats">
            <li className="result-stat">
              <p className="label">Score</p>
              <p className="result-stat-value">{marksText(end.score, end.max)}</p>
            </li>
            <li className="result-stat">
              <p className="label">Time used</p>
              <p className="result-stat-value">{durationText(end.usedMs)}</p>
            </li>
          </ul>
          {end.saved === 'failed' && (
            <p className="field-error" role="alert">
              This drill could not be saved just now, so it will not appear in your progress.
            </p>
          )}
          <div className="row-wrap">
            {(end.saved === 'written' || end.saved === 'already') && (
              <Link className="btn btn-secondary" href={`/exam/result/?id=${encodeURIComponent(end.examId)}&fresh=1`}>
                See every formula
              </Link>
            )}
            <Button variant="primary" onClick={start}>
              Drill again
            </Button>
            <Link className="btn btn-ghost" href="/exam/">
              Back to the exam room
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!run) {
    return (
      <div className="page-stack drill">
        {heading}
        <section className="card">
          {formulas.length < MIN_DRILL_FORMULAS ? (
            <p>This chapter has too few formulas for a drill yet.</p>
          ) : (
            <>
              <p>
                {seconds} seconds and {formulas.length} formulas. Each prompt names a formula: pick it from four. Each answer moves you on at once; the
                results come at the end.
              </p>
              <div className="row-wrap">
                <Button variant="primary" onClick={start}>
                  Start the drill
                </Button>
              </div>
            </>
          )}
          <Link href="/exam/">Back to the exam room</Link>
        </section>
      </div>
    );
  }

  const q = run.questions[Math.min(run.index, run.questions.length - 1)]!;
  return (
    <div className="page-stack drill">
      {heading}
      <section className="card drill-card" aria-labelledby={`${ids}-prompt`}>
        <div className="drill-head">
          <p className="soft small">
            Formula {run.index + 1} of {run.questions.length}
          </p>
          <p className="exam-clock">
            <span className="label">Time left</span>{' '}
            <span className="exam-clock-value" role="timer">
              {clockText(run.endsAt - now)}
            </span>
          </p>
        </div>
        <h2 id={`${ids}-prompt`} ref={prompt} tabIndex={-1} className="drill-prompt" data-focus="drill-prompt" data-card-id={q.card.id}>
          <RichText text={q.card.front} />
        </h2>
        <div role="group" aria-label="Pick the formula" className="drill-options">
          {q.options.map((o) => (
            <button
              key={`${q.card.id}-${o.id}`}
              type="button"
              className="option drill-option"
              // KaTeX's MathML gives a button no name, so the formula is also given in words.
              aria-label={`${o.id.toUpperCase()}: ${spokenText(o.text)}`}
              data-card-id={o.cardId}
              onClick={() => choose(o.cardId)}
            >
              <span className="option-key" aria-hidden="true">
                {o.id.toUpperCase()}
              </span>
              <RichText text={o.text} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
